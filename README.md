# 只听 OnlyPlay

简体中文 ｜ [English](README.en.md)

今天只想听一位歌手？打开网易云音乐的「我喜欢的音乐」，选中歌手，点一次「打乱」。你可以先看完整顺序，把想听的歌拖到最前面，再决定是接着播还是从头播。原歌单和红心都不变。

**[下载 Windows 版](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.0.1/OnlyPlay-1.0.1-Windows.zip)** ｜ [只下载插件](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.0.1/OnlyPlay-1.0.1.plugin) ｜ [全部版本](https://github.com/patrickliu77/OnlyPlay/releases)

![离线演示中选择晴昼后，20 首歌筛出了 5 首，可以在右侧查看和调整顺序](docs/onlyplay.png)

## 先试一下

解压 Windows 压缩包，双击 `Preview.html`。演示使用虚构歌单，不登录账号、不播放音频，也不会改变你的队列。试着选中「晴昼」，再勾上「仅独唱」，看看列表从 5 首变成 3 首。

## 安装

只听是 Windows 版网易云音乐的非官方插件。实机验证环境为 **网易云音乐 3.1.45.205680 x64** 和 **BetterNCM 1.3.4**。其他版本可能因客户端内部接口变化而无法使用。

1. 如果已经安装 BetterNCM，直接到第 2 步。否则先退出网易云音乐，从 [BetterNCM Installer 发布页](https://github.com/std-microblock/BetterNCM-Installer/releases/tag/1.2.0) 安装插件管理器，再启动网易云。这个第三方工具会修改客户端安装目录。
2. 打开 BetterNCM，选择「打开插件文件夹」。默认路径通常为 `C:\betterncm\plugins`。
3. 将 `OnlyPlay-1.0.1.plugin` 放入该文件夹，保留后缀，直接使用。升级时先移出旧的 `OnlyPlay.plugin` 或 `OnlyPlay-*.plugin`，只保留一份。
4. 点击「重启并重载插件」。打开红心、自建或收藏的歌曲歌单，点击右下角的「只听」，或按 **Ctrl + Alt + F**。按 **Esc** 收起。

卸载时将对应的 `.plugin` 文件移出插件文件夹并重启。BetterNCM 可单独卸载。

## 决定这次听什么

- **选歌手**　输入歌手名或别名，点选候选项，或按回车选择第一项。选多位歌手时，任意一位参与的歌曲都会出现，合唱只列一次。「仅独唱」按署名数量筛选，乐队也算一位。
- **加条件**　在右侧按歌名或专辑搜索，或点「语种 / 曲风」。跨分类的条件需要同时满足。可用标签因账号和歌单而异。
- **排顺序**　按原序、倒序、歌名、专辑或时长排列，也可以反复打乱。拖动或用上下箭头微调。歌曲旁的 × 只从本次预览移除，「恢复移除」可以撤销。

| 操作 | 对播放队列的影响 |
| --- | --- |
| 接下来播 | 把预览结果排在当前歌曲后，跳过正在播放的同一首。原队列为空时，网易云可能立即开始播放。 |
| 替换并播放 | 替换当前播放队列，从预览的第一首开始播放。 |

为保留预览顺序，插件会在必要时将随机播放或单曲循环切换到顺序播放。「接下来播」可保留列表循环。关闭面板不会恢复先前模式。

## 数据和兼容性

只听读取当前打开的整张歌单。切换歌单或账号后请重新打开面板。若曲目没有全部加载，面板会显示缺少的数量。若提示顺序未确认，请先检查实际播放列表再重试。

歌单、歌曲信息、分类标签（包括 AI 分类）和播放能力由网易云音乐提供。已有标签直接读取。点击「获取分类」时，插件通过客户端把当前歌单的歌曲 ID 发给网易云。插件不要求填写密码或 Cookie，也不会把歌单发送给作者。会员、地区和下架限制仍由网易云处理。

[BetterNCM](https://github.com/std-microblock/chromatic/releases/tag/1.3.4) 负责加载插件。只听提供筛选面板、自绘 SVG 图标、匹配和排序逻辑、队列预览以及离线演示。部分控件使用浏览器原生样式。压缩包不含网易云客户端、BetterNCM、歌曲或个人账号数据。

## 从源码构建

在项目根目录运行 `python tools/build.py`，使用 Python 3.9 或更新版本。输出位于 `dist/`，包括插件、离线预览和 Windows 压缩包。使用插件本身无需安装 Python 或 Node.js。

开发测试使用 Node.js 24。浏览器测试需要先构建插件，并安装 Playwright 使用的 Chromium。

```powershell
python tools/build.py
node --test tests/*.test.cjs
npm.cmd ci --ignore-scripts
npx.cmd playwright-core install chromium
node tests/browser.cjs
```

可选的 `node tests/client.cjs` 依赖本机 3.1.45.205680 的特定前端构建。它用模拟歌曲在内存中运行客户端的排队逻辑，不接入真实播放进程。实机验证覆盖了插件加载、三类歌单读取、分类和排序。两种入队方式在隔离测试中验证。
