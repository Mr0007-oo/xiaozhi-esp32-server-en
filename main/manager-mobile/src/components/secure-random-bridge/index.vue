<script lang="ts">
import { defineComponent } from 'vue'
// #ifdef APP-PLUS
import { ensureSecureRandomReady, registerRandomBridge, unregisterRandomBridge } from '@/utils/secure-random'
// #endif

interface BridgeItem {
  length: number
  resolve: (bytes: number[]) => void
  reject: (err: Error) => void
}

/**
 * For the App platform only (conditionally mounted with #ifdef APP-PLUS in the page):
 * The logic layer has no Web Crypto, so renderjs calls crypto.getRandomValues in the
 * view-layer WebView and returns the result through callMethod, registering it as a
 * random source for secure-random.
 */
export default defineComponent({
  data() {
    return {
      /** Trigger renderjs to fetch random bytes when changed (a new object reference ensures prop changes are detected). */
      bridgeRequest: null as { id: number, length: number } | null,
      // Used only for type checking: uni-app binds the renderjs module at compile time; it is not read at runtime.
      secureRandomRenderer: { onPropChange: () => {} } as { onPropChange: (...args: any[]) => void },
      seq: 0,
      queue: [] as BridgeItem[],
      sending: false,
      currentId: 0,
      timeoutTimer: undefined as ReturnType<typeof setTimeout> | undefined,
      provider: undefined as ((length: number) => Promise<Uint8Array>) | undefined,
    }
  },
  mounted() {
    // #ifdef APP-PLUS
    this.provider = (length: number) =>
      this.requestBytes(length).then(bytes => new Uint8Array(bytes))
    registerRandomBridge(this.provider)
    ensureSecureRandomReady().catch((e: Error) => {
      console.warn('[secure-random] Failed to warm up App random source', e)
    })
    // #endif
  },
  beforeUnmount() {
    // #ifdef APP-PLUS
    // Reject queued items and unregister; otherwise pending Promises never settle after destruction and readyPromise deadlocks.
    if (this.provider)
      unregisterRandomBridge(this.provider)
    for (const item of this.queue)
      item.reject(new Error('secure-random-bridge component was unmounted; random number request aborted'))
    this.queue = []
    this.sending = false
    // #endif
    clearTimeout(this.timeoutTimer)
  },
  methods: {
    requestBytes(length: number): Promise<number[]> {
      return new Promise((resolve, reject) => {
        this.queue.push({ length, resolve, reject })
        this.pump()
      })
    },
    /** Send serially: rapid prop changes may cause the view layer to miss intermediate states, so send one request at a time. */
    pump() {
      if (this.sending || this.queue.length === 0)
        return
      this.sending = true
      const item = this.queue[0]
      this.currentId = ++this.seq
      this.bridgeRequest = { id: this.currentId, length: item.length }
      // Timeout protection: fail closed if the view layer does not respond, avoiding a login flow that hangs indefinitely.
      clearTimeout(this.timeoutTimer)
      this.timeoutTimer = setTimeout(() => {
        this.onRandomResult({ id: this.currentId, error: 'renderjs random number request timed out' })
      }, 5000)
    },
    /** Return the result (or error) from renderjs through callMethod. */
    onRandomResult(res: { id: number, bytes?: number[], error?: string }) {
      if (res.id !== this.currentId)
        return
      clearTimeout(this.timeoutTimer)
      const item = this.queue.shift()
      this.sending = false
      if (item) {
        if (res.error)
          item.reject(new Error(res.error))
        else
          item.resolve(res.bytes || [])
      }
      this.pump()
    },
  },
})
</script>

<script module="secureRandomRenderer" lang="renderjs">
// View layer (WebView): can access crypto.getRandomValues.
export default {
  methods: {
    onPropChange(newVal, oldVal, ownerInstance, instance) {
      if (!newVal || !newVal.id || !newVal.length)
        return
      try {
        const cryptoObj = (typeof crypto !== 'undefined' && crypto)
          || (typeof window !== 'undefined' && window.crypto)
        if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function')
          throw new Error('crypto.getRandomValues is unavailable in the view layer')
        const bytes = new Uint8Array(newVal.length)
        cryptoObj.getRandomValues(bytes)
        ownerInstance.callMethod('onRandomResult', { id: newVal.id, bytes: Array.from(bytes) })
      }
      catch (e) {
        ownerInstance.callMethod('onRandomResult', {
          id: newVal.id,
          error: String((e && e.message) || e),
        })
      }
    },
  },
}
</script>

<template>
  <view
    class="secure-random-bridge"
    :prop="bridgeRequest"
    :change:prop="secureRandomRenderer.onPropChange"
  />
</template>

<style>
.secure-random-bridge {
  width: 0;
  height: 0;
  overflow: hidden;
}
</style>
