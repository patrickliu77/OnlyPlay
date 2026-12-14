# OnlyPlay (只听)

[简体中文](README.md) ｜ English

Want to hear just one artist from your liked songs? Pick the artist, shuffle the matches, then drag your favorite track to the top. Preview the whole queue before you play it. Your saved playlist and likes stay intact.

**[Download for Windows](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.0.1/OnlyPlay-1.0.1-Windows.zip)** ｜ [Plugin only](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.0.1/OnlyPlay-1.0.1.plugin) ｜ [All releases](https://github.com/patrickliu77/OnlyPlay/releases)

![The offline demo shows five matches for 晴昼 in a playlist of twenty songs, with controls for changing the order](docs/onlyplay.png)

## Try it first

Extract the Windows ZIP and open `Preview.html` in a browser. The demo uses a fictional playlist. It works offline without signing in, playing audio, or touching your queue. Select 晴昼, then check 仅独唱 to narrow five tracks down to three.

## Install

OnlyPlay is an unofficial plugin for NetEase Cloud Music on Windows. It was tested with **NetEase Cloud Music 3.1.45.205680 x64** and **BetterNCM 1.3.4**. Client updates may change the internal interfaces it uses. The plugin interface is in Chinese.

1. If you already use BetterNCM, skip to step 2. Otherwise, quit NetEase Cloud Music, install the plugin manager from the [BetterNCM Installer release](https://github.com/std-microblock/BetterNCM-Installer/releases/tag/1.2.0), and reopen the player. This third-party manager modifies the desktop client's installation directory.
2. In BetterNCM, select **打开插件文件夹** (Open plugins folder). The default location is usually `C:\betterncm\plugins`.
3. Copy `OnlyPlay-1.0.1.plugin` into that folder. Keep the file intact and leave its extension unchanged. When upgrading, move any previous `OnlyPlay.plugin` or `OnlyPlay-*.plugin` out of the folder first.
4. Select **重启并重载插件** (Restart and reload plugins). Open Liked Songs, a playlist you created, or one you follow. Click **只听** in the lower right or press **Ctrl + Alt + F**. Press **Esc** to close the panel.

To uninstall, move the `.plugin` file out of the plugins folder and restart the client. You can uninstall BetterNCM separately.

## Build a queue

- **Choose artists.** Search by name or alias, then click a match or press Enter to select the first result. Select several artists to include any track featuring at least one of them. Collaborations appear once. **仅独唱** keeps tracks credited to one artist, including bands listed as a single act.
- **Narrow the selection.** Search by track or album on the right, or open **语种 / 曲风** (Language / Genre). A track must match every category you select. Available tags vary by playlist and account.
- **Set the order.** Keep or reverse the playlist order, sort by title, album, or duration, or click **打乱** to reshuffle. Drag tracks or use the arrows for fine adjustments. Click × to omit a track from this preview, then **恢复移除** to bring omitted tracks back.

| Button | What happens |
| --- | --- |
| **接下来播** (Play next) | Inserts the preview after the current track, skipping that track if it also appears in your selection. An empty queue may start playing immediately. |
| **替换并播放** (Replace and play) | Replaces the current queue and starts at the top of the preview. |

To keep the preview order, OnlyPlay switches shuffle or repeat-one to sequential playback when needed. Play next preserves repeat-all. Closing the panel leaves the resulting playback mode in place.

## Data and compatibility

OnlyPlay reads the entire playlist open in the client. Reopen the panel after switching accounts or playlists. If some tracks fail to load, the panel reports how many are missing. If the order cannot be confirmed, check the player's queue before trying again.

NetEase Cloud Music supplies playlist data, track details, tags (including AI categories), and playback. OnlyPlay uses tags already available in the client. Clicking **获取分类** (Fetch categories) sends the playlist's track IDs to NetEase through the client. The plugin never asks for your password or cookies and does not send your library to the plugin author. NetEase handles subscription requirements, regional availability, and removed tracks.

[BetterNCM](https://github.com/std-microblock/chromatic/releases/tag/1.3.4) loads the plugin. OnlyPlay supplies the panel, custom SVG icons, artist matching, sorting, queue preview, and offline demo. Some controls use the browser's native appearance. The download excludes the NetEase client, BetterNCM, music files, and personal account data.

## Build from source

Run `python tools/build.py` at the repository root with Python 3.9 or later. The build writes the plugin, offline demo, and Windows ZIP to `dist/`. End users do not need Python or Node.js.

Development tests use Node.js 24. Build the plugin first and install Chromium for the browser checks.

```powershell
python tools/build.py
node --test tests/*.test.cjs
npm.cmd ci --ignore-scripts
npx.cmd playwright-core install chromium
node tests/browser.cjs
```

The optional `node tests/client.cjs` check requires a specific local frontend build of 3.1.45.205680. It runs the client's queue logic in memory with synthetic tracks, without connecting to the active player. Live checks covered loading the plugin, reading all three playlist types, filtering, and sorting. Both queue actions were tested in isolation.
