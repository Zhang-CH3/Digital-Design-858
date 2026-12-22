# 数电宝典 · 电子科技大学 858 数字电路复习

给准备电子科大 858 复试的同学。按曾洁、李会勇《数字逻辑设计学习指导与题解》的章次查课本、做题、看解析，遇到电路题还能自己接线、给时钟脉冲、看波形。

## 快速下载

**三个版本都能离线使用，均含「课本速查」和「题目解析」。** 选一个适合自己设备的版本即可。

| 平台 | 完整版 v1.2.0 | 安装或打开 |
| --- | --- | --- |
| Windows 10 / 11（x64） | [下载 EXE · 308.4 MiB](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/ShuDianBaoDian-v1.2.0-Windows-x64-Setup.exe) | 双击安装包，从桌面或开始菜单打开「数电宝典」 |
| 安卓 8.0 及以上 | [下载 APK · 188.1 MiB](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/ShuDianBaoDian-v1.2.0-Android.apk) | 用系统浏览器下载，打开 APK 安装 |
| 电脑免安装 | [下载离线网页版 · 169.7 MiB](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/ShuDianBaoDian-v1.2.0-Web.zip) | 完整解压，用 Edge 或 Chrome 打开 `数字电路复习/mainpage.html` |

![数电宝典 Windows 完整版首页，四位串行进位加法器演示 1100 + 1001 + 1 = 10110](docs/img/home-full.png)

在 [Releases](https://github.com/Zhang-CH3/Digital-Design-858/releases) 页面下载时，展开 **Assets**，按设备选 `Setup.exe`、`Android.apk` 或 `Web.zip`。GitHub 自动生成的 `Source code` 和仓库的 `Code → Download ZIP` 均为精简源码，不含教材原页、完整题解和试卷。

[下载 SHA-256 校验值](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/SHA256.txt) · [查看最新版](https://github.com/Zhang-CH3/Digital-Design-858/releases/latest)

## 按课本复习

- **课本速查**　按章、节、小节翻到原书对应位置，也可以输入印刷页码。试试输入 `4.1.4`，直接跳到第 67 页的小节标题附近。默认适宽，滚轮或上下滑动可连续翻页。
- **题目解析**　共 494 道题解，含 165 道课本例题、279 条章末练习和 50 道参考试题。先独立作答，再点「查看解析」核对步骤。另有 77 道单选自测和 21 份历年试题与回忆稿及配套解析。
- **章节学习**　8 章、44 个知识点。到 2.5 试试[卡诺图的三种圈法](docs/img/kmap.png)，到 3.2 切换 [CMOS 复合门](docs/img/cmos.png)的输入，观察导通路径。在「公式速查」里搜 `t_pLH` 或 `t_pHL`，可以对照原书复习传播延迟。
- **信号实验室**　「经典示例」支持单步、调速和自动播放。「自由搭建」提供 150 道课本接线练习、参考接线和自动判题。第一次接线，可以先到「使用说明 → 快速上手」，用两个开关点亮一盏灯。

## 试一题 · 第六章例 4

用 74X163 做一个模 11 计数器。**输出到 10 时，应该立刻变成 0，还是等下一个上升沿？**

1. 在「题目解析」中找到第六章例 4。点「原书 P141」看教材，返回后展开「查看解析」核对思路。
2. 点「动手搭这道题」进入画布。可以自己接线，也可以「载入参考接线」。
3. 选取时钟、清零输入和四位输出，点「单脉冲」让计数器走到 `1010`。74X163 同步清零，清零信号有效后，输出在下一个上升沿变为 `0000`。
4. 点「自动判题」。接法可以不同，组合题比较输出函数，时序题按输入序列检查各时钟沿。出现差异时，可以回放到第一次出错的位置。

[查看节点波形](docs/img/waveform.png) · [接线和判题排错](docs/搭建台测试与排错.md)

## 保存进度与更新

学习记录和电路保存在本机。更新、换设备或清理浏览器数据前，先到 **复习记录 → 导出记录** 备份。导入会替换目标设备上的记录。

Windows 请先关闭旧版，再用同一账户运行安装包。安卓直接打开新版 APK，选择「更新」。网页版请保留入口文件和同目录的 `assets` 文件夹。

## 运行源码

仓库提供可独立运行的精简版，保留章节知识点、纸质书页码索引、题号索引、仿真、参考接线与自动判题。直接用仓库源码打包得到的也是精简版。需要阅读教材原页、查看完整题解或历年试卷，请下载上方的 **Releases 完整版**。

点 **Code → Download ZIP**，解压后打开 `web/mainpage.html`，无需安装 Node.js 或启动服务器。也可以使用 Git 获取源码。

```bash
git clone https://github.com/Zhang-CH3/Digital-Design-858.git
```

[网页源码](web/) · [Windows 和安卓打包说明](native/README.md) · [第三方组件与资料](THIRD_PARTY.md)

如果遇到题号、解析、接线或波形错误，欢迎[提交反馈](https://github.com/Zhang-CH3/Digital-Design-858/issues/new)。请写清章节题号、设备、操作步骤，以及预期和实际看到的结果。

由 [infty（Zhang-CH3）](https://github.com/Zhang-CH3) 个人整理。复试范围以报考学院当年通知为准。
