# 只听 OnlyPlay

简体中文 ｜ [English](README.en.md)

给网易云音乐写的一个小插件，Windows 和 macOS 都能装。

有时候打开「我喜欢的音乐」，我就想听里面某个歌手的那几首。最好能打乱了听，不过第一首嘛，我还是想自己挑。

也想过给每个歌手建个歌单。可这么一来，以后每点一次红心，还得记着往歌单里加一次。嫌麻烦，就写了「只听」。

现在选好歌手，点一下「打乱」，把想先听的那首拖到最上面就行。要是翻到一半突然想听某首，鼠标移过去，点左边的播放键就能听。自建和收藏的歌单也能用，原歌单和红心都不会变。

## 下载

| 只听 1.1.0 | 第一次用，带离线演示和安装说明 | 已装插件管理器，只下插件 |
| --- | --- | --- |
| Windows | [下载 Windows 版](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0-Windows.zip) | [Windows 插件](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0.plugin) |
| macOS（测试版） | [下载 Mac 版](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0-macOS.zip) | [Mac 插件](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0-macOS.plugin) |

[安装](#安装) ｜ [图文教程](#使用教程) ｜ [完整截图](docs/onlyplay.png) ｜ [常见问题](#常见问题) ｜ [历史版本](https://github.com/patrickliu77/OnlyPlay/releases)

## 先试一下

解压后双击 `Preview.html`，就能在浏览器里试用。里面是张虚构的歌单，不用登录，也不用装插件。点播放能看到选中了哪首歌，听不到声音是正常的。

## 安装

「只听」是第三方插件，需要通过 BetterNCM 加载。两个系统用的管理器和插件包都不同。下载了 ZIP 包就先解压一次，里面的 `.plugin` 文件直接用。

### Windows

1. 已经装好 BetterNCM 的话，从第 2 步开始。第一次装，先退出网易云音乐，下载并运行 [BetterNCM Installer](https://github.com/std-microblock/BetterNCM-Installer/releases/tag/1.2.0)，装好后再打开网易云音乐。安装时会修改客户端目录里的文件。
2. 在 BetterNCM 里点「打开插件文件夹」，一般是 `C:\betterncm\plugins`。
3. 把 `OnlyPlay-1.1.0.plugin` 放进去，回到 BetterNCM 点「重启并重载插件」。

### macOS

Mac 版需要 macOS 11 或更高版本、网易云音乐 3.1.14 及以上的 3.x 客户端，以及 [BetterNCM for Mac](https://github.com/OyangDer/betterncm-mac)。

1. 已经用上 BetterNCM for Mac 的话，从第 2 步开始。第一次装，请先读下方的安全提示，再按项目说明安装 [BetterNCM for Mac](https://github.com/OyangDer/betterncm-mac/releases/tag/v0.1.9)，启动一次。
2. 按 <kbd>⌘</kbd> + <kbd>Q</kbd> 退出网易云音乐。在访达里按 <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>G</kbd>，粘贴 `~/Library/Application Support/BetterNCM-mac/plugins/`，按回车。
3. 放入 `OnlyPlay-1.1.0-macOS.plugin`，从「网易云音乐 BetterNCM」（`BetterNCM.app`）启动。右上角的拼图按钮里可以查看「只听」是否启用。

> BetterNCM for Mac 会在本机开启调试端口，同一台 Mac 上的其他程序可能借此访问已登录的网易云账号。安装时还会添加后台登录项，可能更换 Dock 图标并重启网易云。安装前请先看[管理器的安全提示](https://github.com/OyangDer/betterncm-mac#安全提示)。

更新时记得把旧版「只听」移出插件文件夹，只留一份。卸载时移出对应的 `.plugin` 文件，重启客户端即可。

## 使用教程

拿演示歌单里的「晴昼」举个例子。今天想听他的歌，尤其是《长夏》。

### 1. 打开「只听」

打开「我喜欢的音乐」、自建歌单或收藏的歌单。看右下角，播放条上方有个红色的「只听」按钮，点它就行。

也可以用快捷键打开或收起面板。Windows 按 <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>F</kbd>，Mac 按 <kbd>Command</kbd> + <kbd>Option</kbd> + <kbd>F</kbd>。两边都可以按 <kbd>Esc</kbd> 关闭。

![Windows 歌单右下角的「只听」按钮，快捷键为 Ctrl + Alt + F](docs/guide-open.png)

*上图用 Windows 举例，歌单背景做了简化。下面几张是离线演示的截图。打开 `Preview.html` 会直接进入第 2 步。*

### 2. 选歌手

1. 在左侧搜索框输入「晴昼」。歌手别名也能搜。
2. 点一下搜索结果里的「晴昼」，或者按 <kbd>Enter</kbd> 选中第一项。名字前面出现红色对勾后，右侧「播放预览」就从 20 首变成了 5 首。

![箭头 1 指向歌手搜索框，箭头 2 指向已选中的晴昼。右侧预览共 5 首](docs/guide-artist.png)

这 5 首里有两首合唱，勾上「仅独唱」就剩 3 首。这里看的是歌手栏里有几个名字，所以只署了乐队名的歌也算独唱。

也可以同时选好几位歌手。他们参与的歌都会列出来，同一首合唱只出现一次。

### 3. 从《长夏》开始听

把鼠标移到《长夏》上，这一行会高亮，左边的序号 **03** 会变成播放键。点一下，网易云就从《长夏》开始播，下一首是《时间切片》。

![鼠标移到第三首《长夏》时，这一行高亮，箭头指向左侧出现的播放键](docs/guide-play.png)

**点播放键会用整份预览替换当前播放队列。** 图里这 5 首都会加进去。排在《长夏》前面的两首还在，按「上一首」就能回去听。只把鼠标移上去不会切歌。

### 4. 打乱顺序，再挑第一首

如果想先听《长夏》，剩下的随机播，先别点播放键。

1. 点右上角的「打乱」。对顺序不满意就再点一次。预览里至少要有两首歌才能打乱。
2. 找到《长夏》，按住这一行拖到最上面。图里它正好排第二，点一下右边的上箭头就行。

![箭头 1 指向「打乱」，箭头 2 指向《长夏》右侧的上移按钮](docs/guide-order.png)

「打乱」左边的下拉框里有歌单原序、歌单倒序，也可以按歌名、专辑或时长排序。

今天不想听哪首，点那一行最右边的 **×** 就能从预览里移除。比如移除了两首，点「恢复移除的 2 首」就能把这两首都加回来。

### 5. 从头播，还是接着播

排好以后，左下角能看到选了几首、能听多久。想马上听《长夏》，点「替换并播放」。想先听完正在播的那首，点「接下来播」。

![左下角显示 5 首共 17 分钟。箭头 A 指向「接下来播」，箭头 B 指向「替换并播放」](docs/guide-queue.png)

| 按钮 | 播放方式 |
| --- | --- |
| **A　接下来播** | 把选中的歌插到当前这首后面。听完这几首，再接着播原来队列里的歌。 |
| **B　替换并播放** | 用预览替换当前播放队列，从第一首开始播。 |

如果正在听的歌也在预览里，「接下来播」会跳过这一首，免得连听两遍。队列里的其他重复歌曲由网易云处理。队列为空时，网易云可能直接开始播放。

### 按语种、曲风筛歌

也可以在打乱之前先筛一遍语种和曲风。想从整张歌单里筛，点右上角的「重置」，跳过选歌手这一步。

1. 点右边的「语种 / 曲风」。如果看到「获取分类」，点一下获取网易云提供的标签。
2. 在下拉框里选「国语」和「流行」。晴昼的 5 首歌里，同时符合这两个条件的只有《雨停之前》。

![箭头 1 指向「语种 / 曲风」，箭头 2 指向分类下拉框。选中晴昼、国语和流行后只剩《雨停之前》](docs/guide-filters.png)

右边的搜索框可以搜歌名和专辑。点标签旁的 **×** 可以取消这个条件。

## 常见问题

**右下角没有「只听」？**

从推荐页或搜索结果点进一张歌单，按钮才会出现。还是看不到的话，先检查 `.plugin` 文件放对了没有。Windows 上点「重启并重载插件」，Mac 上确认是从 `BetterNCM.app` 启动的。如果用的是离线演示，按 <kbd>Esc</kbd> 就能看到按钮。

**点了「打乱」，为什么网易云显示的是顺序播放？**

「只听」先把歌打乱，再让网易云照着这个顺序播。如果网易云又随机了一遍，《长夏》播完，下一首就未必是你刚才排在第二的那首了。

如果你原来开着随机播放或单曲循环，插件会在加入队列时切到顺序播放。列表循环只有在点「接下来播」时才会保留。关掉面板后，播放模式不会自动切回去。

**为什么别人的歌单有 AI 分类，我的没有？**

语种、曲风和 AI 分类都来自网易云，不同账号、不同歌单能拿到的标签可能不一样。没有这些标签也能按歌手、歌名和专辑筛歌。

**歌单里有些歌没显示出来？**

「只听」会读取当前整张歌单。遇到没加载完或已失效的歌曲，面板上会显示缺了几首。切换歌单或账号后，重新打开面板就能再读一次。

**提示「未确认完整顺序」，要再点一次播放吗？**

先看一眼网易云的播放列表，确认哪些歌已经加进去了。部分歌曲可能已经下架，或受会员、地区限制。

### 问题反馈

遇到其他问题，欢迎[提个 Issue](https://github.com/patrickliu77/OnlyPlay/issues)。带上操作系统、网易云音乐、插件管理器和「只听」的版本号，再说一下在哪一步出了问题，方便我复现。

## 数据和兼容性

客户端里已有的分类标签，插件会直接读取。点「获取分类」时，插件会通过客户端把当前歌单里的歌曲 ID 发给网易云。「只听」不需要你填写密码或 Cookie，也不会把你的歌单发给我。

- Windows 上用网易云音乐 **3.1.45.205680 x64** 和 [BetterNCM 1.3.4](https://github.com/std-microblock/chromatic/releases/tag/1.3.4) 验证了插件加载。
- Mac 版目前是测试版。已在 [macOS 15（Intel）上跑过打包和界面测试](https://github.com/patrickliu77/OnlyPlay/actions/runs/49388776834)，用 BetterNCM for Mac **0.1.9** 验证了插件包。播放队列用网易云音乐 **3.1.15.3480** 的前端代码和模拟歌曲测过，还没在 Mac 客户端里登录账号实际听歌。
- 两版都用到了网易云音乐的内部接口，客户端更新后可能会失效。

BetterNCM 负责加载插件，网易云音乐提供歌单、歌曲信息和播放功能。「只听」负责筛选、排序和队列预览，面板用到了自绘 SVG 图标和浏览器原生控件。压缩包里不含网易云音乐客户端、BetterNCM、歌曲或个人账号数据。

## 从源码构建

使用插件不需要 Python 或 Node.js。自己打包的话，装好 Python 3.9 或更高版本，在项目根目录下运行这条命令即可。Mac 上把 `python` 换成 `python3`，下面的 `npm` 和 `npx` 去掉 `.cmd` 后缀。

```powershell
python tools/build.py
```

打包后，插件、离线演示和 两个系统的压缩包都在 `dist/` 目录下。

打包后就可以跑测试了。这里用的是 Node.js 24 和 Playwright 的 Chromium。

```powershell
node --test tests/*.test.cjs
npm.cmd ci --ignore-scripts
npx.cmd playwright-core install chromium
node tests/browser.cjs
```

如果本机有对应版本的网易云音乐，还可以跑 `node tests/client.cjs`。默认读取 Windows 3.1.45.205680，测试 Mac 3.1.15.3480 时把环境变量 `ONLYPLAY_MAC_PACK` 指向客户端的 `Contents/Resources/resources.pack`。测试在内存里用模拟歌曲验证「接下来播」「替换并播放」和从指定歌曲开始播放，不会改动正在听的队列。

[Mac 打包测试](https://github.com/patrickliu77/OnlyPlay/actions/workflows/macos.yml) 可以手动运行。测试用临时目录加载插件，不改动已有的 BetterNCM 设置。
