// # Run `pnpm upgrade` to upgrade dependencies related to `uniapp`.
// # Many unnecessary dependencies are added after the upgrade; remove them to reduce package size.
// # Just run the following command.

const { exec } = require('node:child_process')

// Define the command to run.
const dependencies = [
  '@dcloudio/uni-app-harmony',
  // TODO: If a mini program platform is not needed, remove or comment it out manually.
  '@dcloudio/uni-mp-alipay',
  '@dcloudio/uni-mp-baidu',
  '@dcloudio/uni-mp-jd',
  '@dcloudio/uni-mp-kuaishou',
  '@dcloudio/uni-mp-lark',
  '@dcloudio/uni-mp-qq',
  '@dcloudio/uni-mp-toutiao',
  '@dcloudio/uni-mp-xhs',
  '@dcloudio/uni-quickapp-webview',
  // Comment out the following for the i18n template.
  'vue-i18n',
]

// Execute the command with exec.
exec(`pnpm un ${dependencies.join(' ')}`, (error, stdout, stderr) => {
  if (error) {
    // Print the error message if an error occurs.
    console.error(`Execution error: ${error}`)
    return
  }
  // Print standard output.
  console.log(`stdout: ${stdout}`)
  // Print standard error output if present.
  console.error(`stderr: ${stderr}`)
})
