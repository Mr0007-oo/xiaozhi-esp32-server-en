# Tab Bar Guide

There are `4` types of `tabbar`:

- 0 `No tabbar`: Only one page entry; no `tabbar` is displayed at the bottom. Commonly used for temporary campaign pages.
- 1 `Native tabbar`: Use `switchTab` to switch tabs; `tabbar` pages are cached.
  - Advantages: The built-in native tabbar renders first and is cached.
  - Disadvantages: Only two image sets can be used to switch between selected and unselected states. To change colors, the images must be replaced (or use iconfont).
- 2 `Custom tabbar with cache`: Use `switchTab` to switch tabs; `tabbar` pages are cached. Uses a third-party UI library's `tabbar` component and hides the native `tabbar`.
  - Advantages: Configure any desired `svg icon`; changing icon colors is easy. Pages are cached, and various animations can be implemented.
  - Disadvantages: The first tabbar click may flicker.
- 3 `Custom tabbar without cache`: Use `navigateTo` to switch tabs; `tabbar` pages are not cached. Uses a third-party UI library's `tabbar` component.
  - Advantages: Configure any desired svg icon; changing icon colors is easy, and various animations can be implemented.
  - Disadvantages: The first `tabbar` click may flicker, and pages are not cached.


> Note: You must implement these effects yourself; this template does not provide them.
