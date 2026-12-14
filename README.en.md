# OnlyPlay (只听)

[简体中文](README.md) ｜ English

Want to hear just one artist from your liked songs? Pick the artist, shuffle the matches, then drag your favorite track to the top. Preview the whole queue before you play it. Your saved playlist and likes stay intact.

**[Download for Windows](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.0.1/OnlyPlay-1.0.1-Windows.zip)** ｜ [Plugin only](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.0.1/OnlyPlay-1.0.1.plugin) ｜ [All releases](https://github.com/patrickliu77/OnlyPlay/releases)

[Install](#install) ｜ **[Step-by-step guide](#how-to-use-onlyplay)** ｜ [Full panel screenshot](docs/onlyplay.png)

## Try it first

Extract the Windows ZIP and open `Preview.html` in a browser. The demo uses a fictional playlist. It works offline without signing in, playing audio, or touching your queue. Try the [walkthrough](#how-to-use-onlyplay) below. Both playback buttons simulate the action.

## Install

OnlyPlay is an unofficial plugin for NetEase Cloud Music on Windows. It was tested with **NetEase Cloud Music 3.1.45.205680 x64** and **BetterNCM 1.3.4**. Client updates may change the internal interfaces it uses. The plugin interface is in Chinese.

1. If you already use BetterNCM, skip to step 2. Otherwise, quit NetEase Cloud Music, install the plugin manager from the [BetterNCM Installer release](https://github.com/std-microblock/BetterNCM-Installer/releases/tag/1.2.0), and reopen the player. This third-party manager modifies the desktop client's installation directory.
2. In BetterNCM, select **打开插件文件夹** (Open plugins folder). The default location is usually `C:\betterncm\plugins`.
3. Copy `OnlyPlay-1.0.1.plugin` into that folder. Keep the file intact and leave its extension unchanged. When upgrading, move any previous `OnlyPlay.plugin` or `OnlyPlay-*.plugin` out of the folder first.
4. Select **重启并重载插件** (Restart and reload plugins). After the restart, open a playlist and follow the [illustrated guide](#how-to-use-onlyplay).

To uninstall, move the `.plugin` file out of the plugins folder and restart the client. You can uninstall BetterNCM separately.

## How to use OnlyPlay

**To shuffle one artist’s songs now**, open a playlist → click **只听** → search for and select the artist → click **打乱** → click **替换并播放**. To finish the current track first, choose **接下来播** at the last step.

### Step 1. Find the 只听 button

Open **我喜欢的音乐** (Liked Songs), a playlist you created, or a playlist you follow. Click the red **只听** button in the **lower-right corner, just above the playback bar**. With the NetEase window active, press <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>F</kbd> to open or close the panel. <kbd>Esc</kbd> also closes it.

![An arrow points from Ctrl + Alt + F to the red 只听 button above the playback bar on the right](docs/guide-open.png)

*The first image shows the button against a simplified playlist background. The remaining screenshots come from the offline demo.*

**Can’t find the button?** Open a specific playlist from the home page or search results. If the button still doesn’t appear, check the plugin folder and select **重启并重载插件** (Restart and reload plugins) in BetterNCM. In `Preview.html`, the panel opens at step 2. Press <kbd>Esc</kbd> to see the button.

### Step 2. Select an artist

1. Type an artist’s name or alias in the search box **on the left**. To follow the demo, copy and paste **晴昼**.
2. Click the artist’s name below the search box, or press <kbd>Enter</kbd> to select the first match. Look for the red check mark. **播放预览** (Queue preview) on the right drops from 20 tracks to **5**.

![Arrow 1 points to the artist search field. Arrow 2 points to the selected artist 晴昼. The preview shows five matches.](docs/guide-artist.png)

Check **仅独唱** (Solo only) to narrow the demo to 3 tracks. This keeps tracks with a single credited artist, including bands credited as one act. Uncheck it to return to 5. You can also select multiple artists to include songs featuring any of them. Collaborations appear only once.

### Step 3. Shuffle and move a favorite to the top

1. Click **打乱** (Shuffle) in the upper right. Click again for a different order. You need at least two tracks to shuffle.
2. In the screenshot, **长夏** is second. Click the **up arrow** on that row to move it to the top. You can also drag a row to any position. Your shuffle may give you a different order.

![Arrow 1 points to 打乱 in the upper right. Arrow 2 points to the up arrow on the second track, 长夏.](docs/guide-order.png)

The menu beside **打乱** lets you keep or reverse the playlist order, or sort by title, album, or duration. Click **×** on a track to remove it from this preview only. Click **恢复移除的 … 首** to restore all omitted tracks.

### Step 4. Choose when to play

Filtering and sorting affect only the preview. Check the track count and total time in the lower left, then **choose one** of the two buttons on the right.

![The footer shows five tracks and 17 minutes. Arrow A points to 接下来播 and arrow B points to 替换并播放.](docs/guide-queue.png)

| What you want | Click | What happens |
| --- | --- | --- |
| Finish the current track first | **A. 接下来播** (Play next) | Inserts the preview after the current track and skips that track if selected. NetEase handles duplicates in the queue. An empty queue may start playing immediately. |
| Hear only these tracks now | **B. 替换并播放** (Replace and play) | Replaces the current queue and starts with the first track in the preview. If you moved 长夏 to the top, it plays first. |

**Your saved playlist and likes stay intact.** OnlyPlay switches to sequential playback when needed to follow the preview order. Play next preserves repeat-all. Closing the panel leaves the resulting playback mode in place.

### Filter by language or genre (optional)

Add filters after choosing an artist and before shuffling. To search across the entire playlist, click **重置** (Reset) in the upper right and skip artist selection.

1. Click **语种 / 曲风** (Language / Genre) on the right. If you see **获取分类** (Fetch categories), click it to request tags from NetEase.
2. Choose a language, a genre, or both from the menus. With **晴昼** selected in the demo, **国语** (Mandarin) and **流行** (Pop) narrow the preview to one track, **雨停之前**.

![Arrow 1 opens 语种 / 曲风. Arrow 2 points to the category menus. One song by 晴昼 matches both Mandarin and Pop.](docs/guide-filters.png)

The search box on the right also filters by title or album. Click **×** on a tag to clear that filter. Languages, genres, and AI categories depend on the tags NetEase provides for each account and playlist. Artist filtering works even when tags are unavailable.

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
