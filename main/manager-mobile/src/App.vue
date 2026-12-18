<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app'
import { onMounted, watch } from 'vue'
import { usePageAuth } from '@/hooks/usePageAuth'
import { t } from '@/i18n'
import { useConfigStore } from '@/store'
import { useLangStore } from '@/store/lang'
import 'abortcontroller-polyfill/dist/abortcontroller-polyfill-only'

usePageAuth()

const configStore = useConfigStore()
const langStore = useLangStore()

onLaunch(() => {
  console.log('App Launch')
  // Get public configuration.
  configStore.fetchPublicConfig().catch((error) => {
    console.error('Failed to get public configuration:', error)
  })
})
onShow(() => {
  console.log('App Show')
  // Delay execution with setTimeout to ensure tabBar has been initialized.
  setTimeout(() => {
    updateTabBarText()
  }, 100)
})

// Dynamically update tabBar text.
function updateTabBarText() {
  try {
    // Set the Home tabBar text.
    uni.setTabBarItem({
      index: 0,
      text: t('tabBar.home'),
      success: () => {},
      fail: (err) => {
        console.log('Failed to set Home tabBar text:', err)
      },
    })

    // Set the Network Config tabBar text.
    uni.setTabBarItem({
      index: 1,
      text: t('tabBar.deviceConfig'),
      success: () => {},
      fail: (err) => {
        console.log('Failed to set Network Config tabBar text:', err)
      },
    })

    // Set the System tabBar text.
    uni.setTabBarItem({
      index: 2,
      text: t('tabBar.settings'),
      success: () => {},
      fail: (err) => {
        console.log('Failed to set System tabBar text:', err)
      },
    })
  }
  catch (error) {
    console.log('Error updating tabBar text:', error)
  }
}
// Listen for language changes.
onMounted(() => {
  // Automatically update tabBar text when the language changes.
  watch(() => langStore.currentLang, () => {
    console.log('Language changed; updating tabBar text')
    // Update tabBar text immediately after the language changes.
    updateTabBarText()
  })
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">
swiper,
scroll-view {
  flex: 1;
  height: 100%;
  overflow: hidden;
}

image {
  width: 100%;
  height: 100%;
  vertical-align: middle;
}
</style>
