# 数电宝典 · 电子科技大学 858 数字电路复习

给准备电子科大 858 复试的同学。按曾洁、李会勇《数字逻辑设计学习指导与题解》的章次复习，遇到电路题，可以自己接线、给时钟脉冲、看波形。

## 快速下载　[查看最新版](https://github.com/Zhang-CH3/Digital-Design-858/releases/latest)

| 设备 | 下载 v1.2.0 | 怎么打开 |
| --- | --- | --- |
| Windows 10 / 11，64 位 x64 | [下载安装包 · 141 MiB](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/ShuDianBaoDian-v1.2.0-Windows-x64-Setup.exe) | 双击 `.exe`，安装后从开始菜单打开「数电宝典」 |
| 安卓 8.0 及以上 | [下载 APK · 1.63 MiB](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/ShuDianBaoDian-v1.2.0-Android.apk) | 在系统浏览器中下载，打开 `.apk` 安装 |
| 电脑免安装 | [下载离线网页版 · 0.87 MiB](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/ShuDianBaoDian-v1.2.0-Web.zip) | 完整解压，用 Edge 或 Chrome 打开 `ShuDianBaoDian/mainpage.html` |

下载后可断网使用。网页入口和 `assets` 文件夹要放在一起。

安装版与已有的「数电宝典」共用应用标识。想保留个人完整版，请直接用离线网页版。

在 [Releases](https://github.com/Zhang-CH3/Digital-Design-858/releases) 页面下载时，展开 **Assets**，按设备选 `Setup.exe`、`Android.apk` 或 `Web.zip`。`Source code` 是给开发者的源码压缩包。[下载 SHA-256 校验值](https://github.com/Zhang-CH3/Digital-Design-858/releases/download/v1.2.0/SHA256.txt)

**GitHub 版配合纸质书使用。** 8 章共 44 个知识点，提供 494 条题号索引和 150 道接线练习。课本速查显示印刷页码，包内不含教材扫描页、原题全文、题解图片和历年试卷。

![数电宝典首页，四位串行进位加法器演示 1100 + 1001 + 1 = 10110](docs/img/home.png)

## 从哪儿开始

| 想弄懂的问题 | 在哪里试 |
| --- | --- |
| 两个开关怎样才能点亮一盏灯？ | **使用说明 → 快速上手**，只拨一次开关，看看与门的输出。 |
| 卡诺图的四个角能圈在一起吗？ | **章节学习 → 2.5**，切换重叠、左右相邻和四角相邻三种圈法。[查看圈法](docs/img/kmap.png) |
| CMOS 复合门里哪条支路导通？ | **章节学习 → 3.2**，改变输入，对照上拉、下拉网络和输出。[查看电路](docs/img/cmos.png) |
| 公式里的传播延迟怎么区分？ | **公式速查**，搜索 `t_pLH` 或 `t_pHL`。 |
| 书上的某节在哪一页？ | **课本速查**，输入 `4.1.4` 查看起始页，也能输入 `69` 反查所在小节。 |

## 试一题 · 第六章例 4

用 74X163 做一个模 11 计数器。**输出到 10 时，应该立刻变成 0，还是等下一个上升沿？**

1. 打开 **信号实验室 → 自由搭建 → 课本选题**，找到第六章例 4，对照原书第 141 页。
2. 先按自己的思路接线。想直接看现象，可以点「载入参考接线」。
3. 选取时钟、清零输入和四位输出，点「单脉冲」让计数器走到 `1010`，再看下一个上升沿。74X163 同步清零，清零信号有效后，输出在上升沿变为 `0000`。
4. 点「自动判题」。接法可以不同。组合题比较输出函数，时序题按输入序列检查各时钟沿。出现差异时，可以回放到第一次出错的位置。

[查看节点波形](docs/img/waveform.png) · [接线和判题排错](docs/搭建台测试与排错.md)

## 保存进度

学习记录和电路保存在本机。换设备、换浏览器或重装前，先在 **复习记录 → 导出记录** 保存备份，再到目标设备导入。导入会替换目标设备上的记录。

## 运行源码

点仓库上方 **Code → Download ZIP**，解压后打开 `web/mainpage.html`。不需要安装 Node.js 或启动服务器。也可以用 Git 获取源码。

```bash
git clone https://github.com/Zhang-CH3/Digital-Design-858.git
```

- [网页源码](web/) 包含知识点、题号索引、仿真与判题逻辑。
- [Windows 和安卓打包说明](native/README.md) 包含工具版本与构建命令。仓库不提供发布签名密钥。
- [第三方组件与资料](THIRD_PARTY.md) 列出了公式、字体和参考书信息。

如果遇到题号、接线或波形错误，欢迎[提交反馈](https://github.com/Zhang-CH3/Digital-Design-858/issues/new)。请写清章节题号、设备、操作步骤，以及预期和实际看到的结果。

由 [infty（Zhang-CH3）](https://github.com/Zhang-CH3) 个人整理。复试范围以报考学院当年通知为准。
