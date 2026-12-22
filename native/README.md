# 从源码构建数电宝典

**从本仓库构建得到的是精简版。** 想使用课本原页、完整题目解析和历年试卷，请从[项目首页](../README.md#快速下载)选择对应平台的完整版。

两个平台都把仓库根目录下的 `web/` 作为离线站点。先在浏览器打开 `web/mainpage.html` 检查内容。打包时整个 `web/` 都会装进应用，请只放准备发布的资料，确保其中没有个人数据或密钥。源码版安卓开屏使用系统粗体。完整版配套资料、商业字体及开发者的签名材料未随源码提供。

以下命令在 Windows PowerShell 的仓库根目录运行，使用 Python 3.11 或更新版本。先将示例路径换成本机的实际路径。

## 安卓

准备 JDK 17、Android SDK Platform 35 和 Build Tools 35.0.1。安装 SDK 时选中这两个版本。`ANDROID_HOME` 指向同时包含 `platforms` 和 `build-tools` 的 SDK 根目录。

```powershell
$env:JAVA_HOME = 'D:\Tools\jdk-17'
$env:ANDROID_HOME = 'D:\Tools\Android\Sdk'
python -X utf8 native/android/build.py
```

脚本编译 Java 和资源，打包网页，检查 APK 对齐及内置文件，输出 `native/android/build/数电宝典-v1.2.0-Android-unsigned.apk`。这个文件还需要签名才能安装。

已有自己的签名文件时，可以用 Android SDK 的 `apksigner`。把签名文件放在仓库外，通过终端提示输入口令。以下命令只引用你已有的签名文件。

```powershell
$signer = Join-Path $env:ANDROID_HOME 'build-tools\35.0.1\apksigner.bat'
$apk = 'native/android/build/数电宝典-v1.2.0-Android'
& $signer sign --ks 'D:\Private\my-release.jks' --out "$apk.apk" "$apk-unsigned.apk"
& $signer verify --verbose "$apk.apk"
```

应用包名为 `cn.study.circuits`，最低 Android 8.0。自己签名的版本不能覆盖使用原作者签名的正式版。建议用单独的模拟器测试，避免影响手机里已有的学习记录。签名文件、密码和签名后的 APK 都不要提交到 Git。

## Windows x64

准备以下工具，放在仓库外。

- [Electron 45.8.2](https://github.com/electron/electron/releases/tag/v45.8.2) 的 `electron-v45.8.2-win32-x64.zip`，保留压缩包。
- [rcedit 4.0.1](https://www.npmjs.com/package/rcedit/v/4.0.1) 中的 `bin/rcedit-x64.exe`。
- NSIS 3 的 Windows 构建工具，`--nsis` 指向包含 `makensis.exe` 的目录。装有 Unicode 版 WinShell 插件时，脚本还会为快捷方式设置应用标识。

```powershell
python -X utf8 native/windows/build.py --electron 'D:\Tools\electron-v45.8.2-win32-x64.zip' --rcedit 'D:\Tools\rcedit-x64.exe' --nsis 'D:\Tools\NSIS'
```

输出文件为 `native/windows/build/数电宝典-v1.2.0-Windows-x64-Setup.exe`。脚本会核对 Electron 和 rcedit 的 SHA-256，并按安装文件清单生成卸载脚本。自编版本沿用正式版的安装目录和用户数据目录，请在单独的测试账户或虚拟机中验证。

## 更新版本号

网页版本写在 `web/mainpage.html`。同步修改 `android/src/main/AndroidManifest.xml` 中的 `versionName` 和 `windows/setup.nsi` 中的 `RELEASE`，发布安卓新版时还要增加 `versionCode`。打包脚本会把版本号带入文件名。
