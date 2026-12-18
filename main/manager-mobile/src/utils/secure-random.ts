/**
 * Provide a crypto.getRandomValues compatibility layer for sm-crypto >= 0.5.0
 * (CSPRNG is required starting in 0.5.0; module loading throws if unsupported. See CVE-2026-73567.)
 *
 * Strategy:
 * 1. Fetch true random bytes in parallel chunks through the platform's asynchronous CSPRNG API,
 *    then place them in a synchronous buffer pool.
 *    Probe order: wx → uni → my → tt → swan → ks → qq → jd → lark → xhs.
 *    The App logic layer has no CSPRNG; the secure-random-bridge component returns bytes through
 *    renderjs (with registerRandomBridge as a fallback).
 * 2. The shim synchronously reads bytes from the pool. If the pool is insufficient, it throws
 *    rather than falling back to weak randomness (fail-closed).
 * 3. A pnpm patch (patches/sm-crypto@0.5.8.patch) defers sm-crypto entropy pool initialization
 *    until random bytes are first requested. Call ensureSecureRandomReady() before the first sm2 call.
 *
 * Platforms without a CSPRNG (such as Alipay or Baidu mini programs) will reject, as expected.
 */
const CHUNK_SIZE = 64
const CHUNK_COUNT = 8
const LOW_WATER_MARK = 128

// Mark the shim so it can be distinguished from native implementations and failed retries are not mistaken for success.
const SHIM_MARKER = Symbol('secureRandomShim')

// App bridge channel, registered when the secure-random-bridge component is mounted.
let bridgeProvider: ((length: number) => Promise<Uint8Array>) | null = null

export function registerRandomBridge(provider: (length: number) => Promise<Uint8Array>) {
  bridgeProvider = provider
}

/** Unregister only if this instance is still the current provider, avoiding removal of a later registration in a multi-page stack. */
export function unregisterRandomBridge(provider: (length: number) => Promise<Uint8Array>) {
  if (bridgeProvider === provider)
    bridgeProvider = null
}

let pool: number[] = []
let readyPromise: Promise<void> | null = null
let refillInFlight = false

function getGlobalObj(): Record<string, any> | null {
  // sm-crypto reads globalThis.crypto, so the shim must be installed on the same object.
  if (typeof globalThis !== 'undefined')
    return globalThis as unknown as Record<string, any>
  return null
}

function hasNativeGetRandomValues(): boolean {
  try {
    // Probe globalThis.crypto: Node and h5:ssr have a native CSPRNG but no window.
    const fn = getGlobalObj()?.crypto?.getRandomValues
    // Exclude the shim itself, or a failed retry could be mistaken for success.
    return typeof fn === 'function' && !(fn as any)[SHIM_MARKER]
  }
  catch {
    return false
  }
}

/**
 * Probe platform global objects for an asynchronous CSPRNG, in priority order.
 * uni.getRandomValues is declared but not implemented, so it is a fallback after wx.
 * Other platform objects are not declared in TypeScript and are probed through globalThis;
 * they will work automatically if a platform implements the same API in the future.
 */
function findRandomApi(): { name: string, api: any } | null {
  const globalObj = getGlobalObj()
  const candidates: Array<[string, any]> = [
    ['wx', typeof wx !== 'undefined' ? wx : null],
    ['uni', typeof uni !== 'undefined' ? uni : null],
    ['my', globalObj ? globalObj.my : null],
    ['tt', globalObj ? globalObj.tt : null],
    ['swan', globalObj ? globalObj.swan : null],
    ['ks', globalObj ? globalObj.ks : null],
    ['qq', globalObj ? globalObj.qq : null],
    ['jd', globalObj ? globalObj.jd : null],
    ['lark', globalObj ? globalObj.lark : null],
    ['xhs', globalObj ? globalObj.xhs : null],
  ]
  for (const [name, api] of candidates) {
    if (api && typeof api.getRandomValues === 'function')
      return { name, api }
  }
  return null
}

function fetchRandomChunk(length: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const found = findRandomApi()
    if (!found && !bridgeProvider) {
      reject(new Error(
        'This platform does not support cryptographically secure random numbers (getRandomValues), so SM2 encryption cannot be performed safely. '
        + 'Currently supported: WeChat mini programs (wx.getRandomValues), browsers, Node, '
        + 'and App (renderjs bridge; the page must mount the secure-random-bridge component). '
        + 'Other mini-program platforms are rejected fail-closed because they lack a CSPRNG API. '
        + 'To add support, extend the findRandomApi adapter chain in secure-random.ts.',
      ))
      return
    }
    if (found) {
      // Platform API errors may result in neither success nor fail being called; time out to prevent readyPromise from deadlocking.
      const timer = setTimeout(() => {
        reject(new Error(`${found.name}.getRandomValues timed out (no response after 5s)`))
      }, 5000)
      found.api.getRandomValues({
        length,
        success: (res: { randomValues: ArrayBuffer | Uint8Array | number[] }) => {
          clearTimeout(timer)
          resolve(new Uint8Array(res.randomValues))
        },
        fail: (err: unknown) => {
          clearTimeout(timer)
          reject(err instanceof Error ? err : new Error(`getRandomValues call failed: ${JSON.stringify(err)}`))
        },
      })
      return
    }
    bridgeProvider!(length).then(resolve, (err: unknown) => {
      reject(err instanceof Error ? err : new Error(`renderjs bridge random number request failed: ${String(err)}`))
    })
  })
}

async function refillPool(totalLength: number): Promise<void> {
  const chunks = await Promise.all(
    Array.from({ length: Math.ceil(totalLength / CHUNK_SIZE) }, () => fetchRandomChunk(CHUNK_SIZE)),
  )
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++)
      pool.push(chunk[i])
  }
}

function scheduleRefill() {
  if (refillInFlight)
    return
  refillInFlight = true
  refillPool(256)
    .catch((err) => {
      // A refill failure only logs a warning: it is unnoticeable while the pool has enough bytes;
      // getRandomValues throws if the pool is exhausted.
      console.warn('[secure-random] Failed to refill random byte pool', err)
    })
    .finally(() => {
      refillInFlight = false
    })
}

function createGetRandomValues<T extends ArrayBufferView>(array: T): T {
  // Copy by byte to support views such as Uint16Array and Uint32Array.
  const view = array as unknown as ArrayBufferView
  const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength)
  if (pool.length < bytes.length) {
    scheduleRefill()
    throw new Error('The secure random byte pool is not ready or has been exhausted. Wait for ensureSecureRandomReady() to complete first.')
  }
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = pool[i]
  pool = pool.slice(bytes.length)
  if (pool.length < LOW_WATER_MARK)
    scheduleRefill()
  return array
}

;(createGetRandomValues as any)[SHIM_MARKER] = true

function installShim() {
  const globalObj = getGlobalObj()
  if (!globalObj)
    throw new Error('Unable to access the global object and install the crypto.getRandomValues shim.')

  if (globalObj.crypto && typeof globalObj.crypto.getRandomValues === 'function')
    return

  if (globalObj.crypto) {
    // Add only the missing method and preserve other host crypto members; defineProperty avoids assignment failures on read-only accessors.
    Object.defineProperty(globalObj.crypto, 'getRandomValues', {
      value: createGetRandomValues,
      configurable: true,
      writable: true,
    })
  }
  else {
    globalObj.crypto = { getRandomValues: createGetRandomValues }
  }
}

/**
 * Ensure a cryptographically secure random source is available (must be awaited before the first sm2 call).
 * Environments with native support are ready immediately; otherwise, install the shim and warm the buffer pool.
 * Environments without a CSPRNG reject, and callers handle this fail-closed.
 */
export function ensureSecureRandomReady(): Promise<void> {
  if (hasNativeGetRandomValues())
    return Promise.resolve()
  if (!readyPromise) {
    readyPromise = (async () => {
      installShim()
      await refillPool(CHUNK_SIZE * CHUNK_COUNT)
    })().catch((err) => {
      // Reset after failure to allow a later retry.
      readyPromise = null
      throw err
    })
  }
  return readyPromise
}
