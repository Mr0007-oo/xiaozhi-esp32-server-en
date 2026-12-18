/**
 * Tab bar state; storageSync ensures the correct tab bar page is shown after a browser refresh.
 * Use simple reactive state instead of global Pinia state.
 */
export const tabbarStore = reactive({
  curIdx: uni.getStorageSync('app-tabbar-index') || 0,
  setCurIdx(idx: number) {
    this.curIdx = idx
    uni.setStorageSync('app-tabbar-index', idx)
  },
})
