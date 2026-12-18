## Mobile Control Panel (manager-mobile)
Cross-platform mobile management console built with uni-app v3, Vue 3, and Vite. Supports apps (Android and iOS) and WeChat Mini Programs.

### Platform Compatibility

| H5 | iOS | Android | WeChat Mini Program |
| -- | --- | ------- | ---------- | 
| √  | √   | √       | √          | 

Note: UI component compatibility varies slightly across platforms. Refer to the documentation for the relevant component library.

### Development Requirements
- Node >= 18
- pnpm >= 7.30 (using the `pnpm@10.x` version declared in the project is recommended)
- Optional: HBuilderX (for app debugging/builds) and WeChat DevTools (for WeChat Mini Programs)

### Quick Start
1) Configure environment variables.
   - Copy `env/.env.example` to `env/.env.development`.
   - Update the settings as needed, especially `VITE_SERVER_BASEURL`, `VITE_UNI_APPID`, and `VITE_WX_APPID`.

2) Install dependencies.

```bash
pnpm i
```

3) Develop locally with hot reload.
- H5: Run `pnpm dev:h5`, then check the IP address and port in the startup log.
- WeChat Mini Program: Run `pnpm dev:mp` or `pnpm dev:mp-weixin`, then import `dist/dev/mp-weixin` with WeChat DevTools.
- App: Import `manager-mobile` in HBuilderX, then follow the guide below to run it.

### Environment Variables and Configuration
The project stores environment files in a custom `env` directory and follows Vite naming conventions, such as `.env.development` and `.env.production`.

Key variables (partial list):
- VITE_APP_TITLE: application name (written to `manifest.config.ts`)
- VITE_UNI_APPID: uni-app application AppID (App)
- VITE_WX_APPID: WeChat Mini Program AppID (mp-weixin)
- VITE_FALLBACK_LOCALE: default language, such as `zh-Hans`
- VITE_SERVER_BASEURL: server base address (HTTP request baseURL)
- VITE_DELETE_CONSOLE: whether to remove console statements during build (`true`/`false`)
- VITE_SHOW_SOURCEMAP: whether to generate a sourcemap (disabled by default)
- VITE_LOGIN_URL: login page path for unauthenticated users (used by the route interceptor)

Example (`env/.env.development`):
```env
VITE_APP_TITLE=Xiaozhi
VITE_FALLBACK_LOCALE=zh-Hans
VITE_UNI_APPID=
VITE_WX_APPID=

VITE_SERVER_BASEURL=http://localhost:8080

VITE_DELETE_CONSOLE=false
VITE_SHOW_SOURCEMAP=false
VITE_LOGIN_URL=/pages/login/index
```

Note:
- `manifest.config.ts` reads the title, AppID, language, and other settings from `env`.

### Important Notes
⚠️ **Settings that must be changed before deployment:**

1. **Application IDs**
   - `VITE_UNI_APPID`: Create an application in the [DCloud Developer Center](https://dev.dcloud.net.cn/) and obtain its AppID.
   - `VITE_WX_APPID`: Register a Mini Program on the [WeChat Official Accounts Platform](https://mp.weixin.qq.com/) and obtain its AppID.

2. **Server address**
   - `VITE_SERVER_BASEURL`: Set this to your actual server address.

3. **Application information**
   - `VITE_APP_TITLE`: Set this to your application name.
   - Update icon assets such as `src/static/logo.png`.

4. **Other settings**
   - Check the application settings in `manifest.config.ts`.
   - Update the tab bar configuration in `src/layouts/fg-tabbar/tabbarList.ts` as needed.

### Detailed Instructions

#### 1. Get a uni-app AppID
![Generate an AppID](../../docs/images/manager-mobile/生成appid.png)
- Copy the generated AppID to the `VITE_UNI_APPID` environment variable.

#### 2. Run Locally
![Run locally](../../docs/images/manager-mobile/本地运行.png)

**Debug an app locally:**
1. Import the `manager-mobile` directory in HBuilderX.
2. Re-identify the project.
3. Connect a phone or use an emulator to debug the app.

**Resolve project recognition issues:**
![Re-identify the project](../../docs/images/manager-mobile/重新识别项目.png)

If HBuilderX does not recognize the project type correctly:
- Right-click the project root and select “Re-identify Project Type”.
- Make sure the project is recognized as a “uni-app” project.

### Routing and Authentication
- The route interception plugin `routeInterceptor` is registered in `src/main.ts`.
- Access control: Only pages configured to require login are checked (from `getNeedLoginPages` in `@/utils`).
- Login check: Uses user information from `pinia`'s `useUserStore`. Unauthenticated users are redirected to `VITE_LOGIN_URL` with a parameter to return to the original page.

### Network Requests
- Uses `alova` and `@alova/adapter-uniapp`, with the instance created in `src/http/request/alova.ts`.
- `baseURL` is read from the environment configuration (`getEnvBaseUrl`); the domain can be changed dynamically through `method.config.meta.domain`.
- Authentication: The local `token` (`uni.getStorageSync('token')`) is added to the `Authorization` header by default. If it is missing, the user is redirected to login.
- Responses: HTTP errors where `statusCode !== 200` and application errors where `code !== 0` are handled centrally. A `401` clears the token and redirects to login.

### Build and Release

**WeChat Mini Program:**
1. Make sure `VITE_WX_APPID` is configured correctly.
2. Run `pnpm build:mp`; the output is in `dist/build/mp-weixin`.
3. Import the project directory in WeChat DevTools and upload the code.
4. Submit it for review on the WeChat Official Accounts Platform.

**Android & iOS App：**

#### 3. Package and Release an App

**Step 1: Prepare the build**
![App packaging and release, step 1](../../docs/images/manager-mobile/打包发行步骤1.png)

1. Make sure `VITE_UNI_APPID` is configured correctly.
2. Run `pnpm build:app`; the output is in `dist/build/app`.
3. Import the project directory in HBuilderX.
4. In HBuilderX, select “Release” → “Native App - Cloud Packaging”.

**Step 2: Configure packaging options**
![App packaging and release, step 2](../../docs/images/manager-mobile/打包发行步骤2.png)

1. **App icon and splash screen**: Upload the app icon and splash-screen image.
2. **App version**: Set the version number and version name.
3. **Signing certificates**:
   - Android: Upload the keystore file.
   - iOS: Configure the developer certificate and provisioning profile.
4. **Package identifier**: Set the app's package name (Bundle ID).
5. **Build type**: Choose a test or release build.
6. Click “Package” to start the cloud build.

**Publish to app stores:**
- **Android**: Upload the generated APK to an Android app marketplace.
- **iOS**: Upload the generated IPA to the App Store through App Store Connect (an Apple Developer account is required).

### Project Conventions and Tooling
- Pages and subpackages: generated together by `@uni-helper/vite-plugin-uni-pages` and `pages.config.ts`; tab bar configuration is in `src/layouts/fg-tabbar/tabbarList.ts`.
- Automatic component and hook imports: see `unplugin-auto-import` and `@uni-helper/vite-plugin-uni-components` in `vite.config.ts`.
- Styling: UnoCSS and `src/style/index.scss`.
- State management: `pinia` and `pinia-plugin-persistedstate`.
- Code quality: includes `eslint`, `husky`, and `lint-staged`; formatting runs automatically before commits (`lint-staged`).

### Common Scripts
```bash
# Development
pnpm dev:mp        # Same as dev:mp-weixin

# Build
pnpm build:mp      # Same as build:mp-weixin

# Other
pnpm type-check
pnpm lint && pnpm lint:fix
```

### License
MIT
