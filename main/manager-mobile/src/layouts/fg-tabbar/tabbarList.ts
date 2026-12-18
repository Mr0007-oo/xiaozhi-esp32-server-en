import type { TabBar } from '@uni-helper/vite-plugin-uni-pages'

type FgTabBarItem = TabBar['list'][0] & {
  icon: string
  iconType: 'uiLib' | 'unocss' | 'iconfont'
}

/**
 * Tab bar selection strategy; see tabbar.md for details.
 * 0: 'NO_TABBAR' `No tab bar`
 * 1: 'NATIVE_TABBAR' `Fully native tab bar`
 * 2: 'CUSTOM_TABBAR_WITH_CACHE' `Custom tab bar with cache`
 * 3: 'CUSTOM_TABBAR_WITHOUT_CACHE' `Custom tab bar without cache`
 *
 * Note: After changing any code in this file, rerun the build; otherwise pages.json will not be updated and errors may occur.
 */
export const TABBAR_MAP = {
  NO_TABBAR: 0,
  NATIVE_TABBAR: 1,
  CUSTOM_TABBAR_WITH_CACHE: 2,
  CUSTOM_TABBAR_WITHOUT_CACHE: 3,
}
// TODO: Switch the tab bar strategy here.
export const selectedTabbarStrategy = TABBAR_MAP.NATIVE_TABBAR

// When selectedTabbarStrategy==NATIVE_TABBAR(1), provide iconPath and selectedIconPath.
// When selectedTabbarStrategy==CUSTOM_TABBAR(2,3), provide icon and iconType.
// When selectedTabbarStrategy==NO_TABBAR(0), tabbarList has no effect.
export const tabbarList: FgTabBarItem[] = [
  {
    iconPath: 'static/tabbar/robot.png',
    selectedIconPath: 'static/tabbar/robot_activate.png',
    pagePath: 'pages/index/index',
    text: 'Home',
    icon: 'home',
    // Set iconType to uiLib when using an icon provided by the UI framework.
    iconType: 'uiLib',
  },
  {
    iconPath: 'static/tabbar/network.png',
    selectedIconPath: 'static/tabbar/network_activate.png',
    pagePath: 'pages/device-config/index',
    text: 'Network Config',
    icon: 'i-carbon-network-3',
    iconType: 'uiLib',
  },
  {
    iconPath: 'static/tabbar/system.png',
    selectedIconPath: 'static/tabbar/system_activate.png',
    pagePath: 'pages/settings/index',
    text: 'System',
    icon: 'i-carbon-settings',
    iconType: 'uiLib',
  },
]

// Tab bar caching is required for NATIVE_TABBAR(1) and CUSTOM_TABBAR_WITH_CACHE(2).
export const cacheTabbarEnable = selectedTabbarStrategy === TABBAR_MAP.NATIVE_TABBAR
  || selectedTabbarStrategy === TABBAR_MAP.CUSTOM_TABBAR_WITH_CACHE

const _tabbar: TabBar = {
  // Only WeChat mini programs support custom. It has no effect in App or H5.
  custom: selectedTabbarStrategy === TABBAR_MAP.CUSTOM_TABBAR_WITH_CACHE,
  color: '#e6e6e6',
  selectedColor: '#667dea',
  backgroundColor: '#fff',
  borderStyle: 'black',
  height: '50px',
  fontSize: '10px',
  iconWidth: '24px',
  spacing: '3px',
  list: tabbarList as unknown as TabBar['list'],
}

// Strategies 0 and 1 need bottom tab bar configuration to make use of caching.
export const tabBar = cacheTabbarEnable ? _tabbar : undefined
