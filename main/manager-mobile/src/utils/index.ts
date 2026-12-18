import smCrypto from 'sm-crypto'
import { pages, subPackages } from '@/pages.json'

import { isMpWeixin } from './platform'
import { ensureSecureRandomReady } from './secure-random'

/**
 * Get the sm2 module (ensuring the cryptographically secure random source is ready).
 *
 * sm-crypto >= 0.5.0 (fixing CVE-2026-73567) requires crypto.getRandomValues.
 * Environments such as mini programs lack this API. A pnpm patch (patches/sm-crypto@0.5.8.patch)
 * defers sm-crypto entropy pool initialization until random bytes are first requested, while
 * secure-random.ts provides the shim. Therefore, mini programs must await this method before
 * the first sm2 call to warm the random byte pool with wx.getRandomValues. Browsers, Node, and
 * other environments with native globalThis.crypto are ready immediately.
 */
async function getSm2(): Promise<typeof smCrypto.sm2> {
  await ensureSecureRandomReady()
  return smCrypto.sm2
}

/**
 * Storage key for the runtime server address override
 */
export const SERVER_BASE_URL_OVERRIDE_KEY = 'server_base_url_override'

/**
 * Set, clear, or get the runtime server address override
 */
export function setServerBaseUrlOverride(url: string) {
  uni.setStorageSync(SERVER_BASE_URL_OVERRIDE_KEY, url)
}

export function clearServerBaseUrlOverride() {
  uni.removeStorageSync(SERVER_BASE_URL_OVERRIDE_KEY)
}

export function getServerBaseUrlOverride(): string | null {
  const value = uni.getStorageSync(SERVER_BASE_URL_OVERRIDE_KEY)
  return value || null
}

export function getLastPage() {
  // getCurrentPages() always has at least one element, so no additional check is needed.
  // const lastPage = getCurrentPages().at(-1)
  // The above fails when building on older Android versions, so use this approach instead.
  // (It still failed even after adding src/interceptions/prototype.ts.)
  const pages = getCurrentPages()
  return pages[pages.length - 1]
}

/**
 * Get the current page route path and redirectPath.
 * For example, path: '/pages/login/index'
 * redirectPath: '/pages/demo/base/route-interceptor'
 */
export function currRoute() {
  const lastPage = getLastPage()
  const currRoute = (lastPage as any).$page
  // console.log('lastPage.$page:', currRoute)
  // console.log('lastPage.$page.fullpath:', currRoute.fullPath)
  // console.log('lastPage.$page.options:', currRoute.options)
  // console.log('lastPage.options:', (lastPage as any).options)
  // Testing across platforms showed that only fullPath is reliable.
  const { fullPath } = currRoute as { fullPath: string }
  // console.log(fullPath)
  // e.g. /pages/login/index?redirect=%2Fpages%2Fdemo%2Fbase%2Froute-interceptor (mini program)
  // e.g. /pages/login/index?redirect=%2Fpages%2Froute-interceptor%2Findex%3Fname%3Dfeige%26age%3D30 (H5)
  return getUrlObj(fullPath)
}

function ensureDecodeURIComponent(url: string) {
  if (url.startsWith('%')) {
    return ensureDecodeURIComponent(decodeURIComponent(url))
  }
  return url
}
/**
 * Parse the URL to get the path and query.
 * For example, input: /pages/login/index?redirect=%2Fpages%2Fdemo%2Fbase%2Froute-interceptor
 * Output: {path: /pages/login/index, query: {redirect: /pages/demo/base/route-interceptor}}
 */
export function getUrlObj(url: string) {
  const [path, queryStr] = url.split('?')
  // console.log(path, queryStr)

  if (!queryStr) {
    return {
      path,
      query: {},
    }
  }
  const query: Record<string, string> = {}
  queryStr.split('&').forEach((item) => {
    const [key, value] = item.split('=')
    // console.log(key, value)
    query[key] = ensureDecodeURIComponent(value) // Decode consistently to support H5 and WeChat.
  })
  return { path, query }
}
/**
 * Get all pages that require login, including pages in the main package and subpackages.
 * This is designed to be generic: pass a key to filter by, defaulting to needLogin for route-block.
 * If no key is provided, all pages are returned; otherwise, pages are filtered by that key.
 */
export function getAllPages(key = 'needLogin') {
  // Handle the main package.
  const mainPages = pages
    .filter(page => !key || page[key])
    .map(page => ({
      ...page,
      path: `/${page.path}`,
    }))

  // Handle subpackages.
  const subPages: any[] = []
  subPackages.forEach((subPageObj) => {
    // console.log(subPageObj)
    const { root } = subPageObj

    subPageObj.pages
      .filter(page => !key || page[key])
      .forEach((page: { path: string } & Record<string, any>) => {
        subPages.push({
          ...page,
          path: `/${root}/${page.path}`,
        })
      })
  })
  const result = [...mainPages, ...subPages]
  // console.log(`getAllPages by ${key} result: `, result)
  return result
}

/**
 * Get all pages that require login, including pages in the main package and subpackages.
 * Return only the path array.
 */
export const getNeedLoginPages = (): string[] => getAllPages('needLogin').map(page => page.path)

/**
 * Get all pages that require login, including pages in the main package and subpackages.
 * Return only the path array.
 */
export const needLoginPages: string[] = getAllPages('needLogin').map(page => page.path)

/**
 * Determine the baseUrl for the current WeChat mini program environment.
 */
export function getEnvBaseUrl() {
  // Prefer the user-configured override if one exists.
  const override = getServerBaseUrlOverride()
  if (override)
    return override

  // Request base URL (defaults to the environment configuration).
  let baseUrl = import.meta.env.VITE_SERVER_BASEURL

  // # Set different upload URLs for develop, trial, and release environments in WeChat mini programs if needed.
  const VITE_SERVER_BASEURL__WEIXIN_DEVELOP = 'https://ukw0y1.laf.run'
  const VITE_SERVER_BASEURL__WEIXIN_TRIAL = 'https://ukw0y1.laf.run'
  const VITE_SERVER_BASEURL__WEIXIN_RELEASE = 'https://ukw0y1.laf.run'

  // Differentiate WeChat mini program environments.
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUrl = VITE_SERVER_BASEURL__WEIXIN_DEVELOP || baseUrl
        break
      case 'trial':
        baseUrl = VITE_SERVER_BASEURL__WEIXIN_TRIAL || baseUrl
        break
      case 'release':
        baseUrl = VITE_SERVER_BASEURL__WEIXIN_RELEASE || baseUrl
        break
    }
  }

  return baseUrl
}

/**
 * Determine the UPLOAD_BASEURL for the current WeChat mini program environment.
 */
export function getEnvBaseUploadUrl() {
  // Request base URL.
  let baseUploadUrl = import.meta.env.VITE_UPLOAD_BASEURL

  const VITE_UPLOAD_BASEURL__WEIXIN_DEVELOP = 'https://ukw0y1.laf.run/upload'
  const VITE_UPLOAD_BASEURL__WEIXIN_TRIAL = 'https://ukw0y1.laf.run/upload'
  const VITE_UPLOAD_BASEURL__WEIXIN_RELEASE = 'https://ukw0y1.laf.run/upload'

  // Differentiate WeChat mini program environments.
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUploadUrl = VITE_UPLOAD_BASEURL__WEIXIN_DEVELOP || baseUploadUrl
        break
      case 'trial':
        baseUploadUrl = VITE_UPLOAD_BASEURL__WEIXIN_TRIAL || baseUploadUrl
        break
      case 'release':
        baseUploadUrl = VITE_UPLOAD_BASEURL__WEIXIN_RELEASE || baseUploadUrl
        break
    }
  }

  return baseUploadUrl
}

/**
 * Generate an SM2 key pair (hexadecimal format).
 * @returns {Promise<object>} Object containing the public and private keys
 */
export async function generateSm2KeyPairHex() {
  // Generate an SM2 key pair with the sm-crypto library.
  const sm2 = await getSm2()
  const keypair = sm2.generateKeyPairHex()

  return {
    publicKey: keypair.publicKey,
    privateKey: keypair.privateKey,
    clientPublicKey: keypair.publicKey, // Client public key
    clientPrivateKey: keypair.privateKey, // Client private key
  }
}

/**
 * Encrypt with an SM2 public key.
 * @param {string} publicKey Public key (hexadecimal format)
 * @param {string} plainText Plaintext
 * @returns {Promise<string>} Encrypted ciphertext (hexadecimal format)
 */
export async function sm2Encrypt(publicKey: string, plainText: string): Promise<string> {
  if (!publicKey) {
    throw new Error('Public key cannot be null or undefined')
  }

  if (!plainText) {
    throw new Error('Plaintext cannot be empty')
  }

  const sm2 = await getSm2()
  // Encrypt with SM2; add the 04 prefix to indicate an uncompressed public key.
  const encrypted = sm2.doEncrypt(plainText, publicKey, 1)
  // Convert to hexadecimal format (matching the backend by adding the 04 prefix).
  const result = `04${encrypted}`

  return result
}

/**
 * Decrypt with an SM2 private key.
 * @param {string} privateKey Private key (hexadecimal format)
 * @param {string} cipherText Ciphertext (hexadecimal format)
 * @returns {Promise<string>} Decrypted plaintext (currently unused in this project, kept for future use)
 */
export async function sm2Decrypt(privateKey: string, cipherText: string): Promise<string> {
  const sm2 = await getSm2()
  // Remove the 04 prefix (matching the backend).
  const dataWithoutPrefix = cipherText.startsWith('04') ? cipherText.substring(2) : cipherText
  // Decrypt with SM2.
  return sm2.doDecrypt(dataWithoutPrefix, privateKey, 1)
}

type AnyFunction = (...args: any[]) => any

interface DebouncedFunction extends AnyFunction {
  cancel: () => void
}

/**
 * Debounce function.
 * @param fn Function to debounce
 * @param delay Delay in milliseconds, defaults to 500 ms
 * @param immediate Whether to execute immediately, defaults to false
 * @returns Debounced function
 */
export function debounce<T extends AnyFunction>(
  fn: T,
  delay = 500,
  immediate = false,
): DebouncedFunction {
  let timer: ReturnType<typeof setTimeout> | null = null

  const debounced = function (this: any, ...args: Parameters<T>) {
    if (timer) {
      clearTimeout(timer)
    }

    if (immediate && !timer) {
      fn.apply(this, args)
    }

    timer = setTimeout(() => {
      if (!immediate) {
        fn.apply(this, args)
      }
      timer = null
    }, delay)
  } as DebouncedFunction

  debounced.cancel = () => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  return debounced
}

type DeepCloneTarget = string | number | boolean | null | undefined | object

/**
 * Deep clone method.
 * @param target Target to clone
 * @returns Cloned object
 */
export function deepClone<T extends DeepCloneTarget>(target: T): T {
  if (target === null || typeof target !== 'object') {
    return target
  }

  if (target instanceof Date) {
    return new Date(target.getTime()) as any
  }

  if (Array.isArray(target)) {
    return target.map(item => deepClone(item)) as any
  }

  if (target instanceof Object) {
    const clonedObj = {} as T
    for (const key in target) {
      if (Object.prototype.hasOwnProperty.call(target, key)) {
        (clonedObj as any)[key] = deepClone((target as any)[key])
      }
    }
    return clonedObj
  }

  return target
}
