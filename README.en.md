# OnlyPlay (只听)

[简体中文](README.md) ｜ English

OnlyPlay is an unofficial NetEase Cloud Music plugin for Windows and macOS. The interface is in Chinese.

I wanted to shuffle just one artist’s tracks from Liked Songs. Sometimes I also wanted to pick the first song. With OnlyPlay, I can select the artist, shuffle the results, and drag my first pick to the top. I can also start at any track by hovering over the row and clicking the play button.

It works with Liked Songs, playlists you created, and playlists you follow. Your saved playlists and likes stay intact.

## Downloads

| OnlyPlay 1.1.0 | ZIP with instructions and offline demo | Plugin only |
| --- | --- | --- |
| Windows | [Download for Windows](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0-Windows.zip) | [Windows plugin](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0.plugin) |
| macOS (beta) | [Download for Mac](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0-macOS.zip) | [Mac plugin](https://github.com/patrickliu77/OnlyPlay/releases/download/v1.1.0/OnlyPlay-1.1.0-macOS.plugin) |

[Install](#install) ｜ [Step-by-step guide](#how-to-use-onlyplay) ｜ [Full panel screenshot](docs/onlyplay.png) ｜ [All releases](https://github.com/patrickliu77/OnlyPlay/releases)

## Try it first

Extract either ZIP and open `Preview.html` in a browser. The demo uses a fictional playlist. It simulates playback without signing in, playing audio, or changing your queue.

## Install

Use the manager and plugin for your operating system. If you downloaded the ZIP, extract it once and leave the `.plugin` file intact.

### Windows

1. If you already have BetterNCM, skip to step 2. Otherwise, quit NetEase Cloud Music, install [BetterNCM Installer](https://github.com/std-microblock/BetterNCM-Installer/releases/tag/1.2.0) and reopen the player. This third-party manager modifies the desktop client’s installation directory.
2. In BetterNCM, select **打开插件文件夹** (Open plugins folder). The usual location is `C:\betterncm\plugins`.
3. Copy `OnlyPlay-1.1.0.plugin` into that folder and select **重启并重载插件** (Restart and reload plugins).

### macOS

The Mac beta targets macOS 11 or later and NetEase Cloud Music 3.x starting with 3.1.14. It uses [BetterNCM for Mac](https://github.com/OyangDer/betterncm-mac).

1. If you already use BetterNCM for Mac, start at step 2. Otherwise, read the security note below and follow the project’s instructions to install [BetterNCM for Mac](https://github.com/OyangDer/betterncm-mac/releases/tag/v0.1.9). Launch it once.
2. Quit NetEase Cloud Music with <kbd>⌘</kbd> + <kbd>Q</kbd>. In Finder, press <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>G</kbd>, paste `~/Library/Application Support/BetterNCM-mac/plugins/`, and press Return.
3. Copy `OnlyPlay-1.1.0-macOS.plugin` there. Launch **NetEaseMusic BetterNCM** (`BetterNCM.app`). Use the puzzle icon in the upper right to check that **只听** is enabled.

> BetterNCM for Mac opens a local debugging port. Other programs on the same Mac may be able to access your signed-in NetEase account. The installer adds a background login item and may replace the Dock shortcut and restart the player. Review the [manager’s security notes](https://github.com/OyangDer/betterncm-mac#安全提示) before installing.

On either platform, remove old copies of OnlyPlay before upgrading. To uninstall, move the `.plugin` file out of the plugins folder and restart the client.

## How to use OnlyPlay

The screenshots use the demo artist **晴昼**. Try starting with **长夏**, then shuffle the selection if you’d like a different order.

### Step 1. Find the 只听 button

Open **我喜欢的音乐** (Liked Songs), a playlist you created, or a playlist you follow. Click the red **只听** button in the **lower-right corner, just above the playback bar**.

To open or close the panel from the keyboard, use <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>F</kbd> on Windows or <kbd>Command</kbd> + <kbd>Option</kbd> + <kbd>F</kbd> on Mac. Press <kbd>Esc</kbd> to close it on either platform.

![The Windows shortcut Ctrl + Alt + F and an arrow pointing at the OnlyPlay button above the playback bar](docs/guide-open.png)

*The first image shows the Windows shortcut against a simplified background. The remaining screenshots come from the offline demo, which opens at step 2.*

**Can’t find the button?** Open a specific playlist, check the plugin folder, then restart with BetterNCM. On Mac, make sure you launched `BetterNCM.app`. In `Preview.html`, press <kbd>Esc</kbd> to see the button.

### Step 2. Select an artist

1. Type an artist’s name or alias in the search box **on the left**. To follow the demo, copy and paste **晴昼**.
2. Click the artist’s name below the search box, or press <kbd>Enter</kbd> to select the first match. Look for the red check mark. **播放预览** (Queue preview) on the right drops from 20 tracks to **5**.

![Arrow 1 points to the artist search field. Arrow 2 points to the selected artist 晴昼. The preview shows five matches.](docs/guide-artist.png)

Check **仅独唱** (Solo only) to narrow the demo to 3 tracks. This keeps tracks with a single credited artist, including bands credited as one act. Uncheck it to return to 5. You can also select multiple artists to include songs featuring any of them. Collaborations appear only once.

### Step 3. Play a specific track

Hover over **长夏**. The row lights up and the number **03** turns into a play button. Click it to start at **长夏**. The next song in this example is **时间切片**.

![The highlighted third row shows a play button on the left, marked with a blue arrow](docs/guide-play.png)

**Clicking that button replaces the current queue with the full preview.** The first two tracks stay in the queue. Use Previous to go back to them. Hovering alone never starts playback.

### Step 4. Pick the first track and shuffle the rest

If you want to shuffle before listening, skip the play button in step 3.

1. Click **打乱** (Shuffle) in the upper right. Click again for a different order. You need at least two tracks to shuffle.
2. In the screenshot, **长夏** is second. Click the **up arrow** on that row to move it to the top. You can also drag a row to any position. Your shuffle may give you a different order.

![Arrow 1 points to 打乱 in the upper right. Arrow 2 points to the up arrow on the second track, 长夏.](docs/guide-order.png)

The menu beside **打乱** lets you keep or reverse the playlist order, or sort by title, album, or duration. Click **×** on a track to remove it from this preview only. Click **恢复移除的 … 首** to restore all omitted tracks.

### Step 5. Play from the top or finish the current track

Check the track count and total time in the lower left. You can start with the first track or keep listening to the current song.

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

- On **Windows**, plugin loading was verified with NetEase Cloud Music **3.1.45.205680 x64** and BetterNCM **1.3.4**.
- The **Mac beta** passed [package and browser tests on macOS 15 (Intel)](https://github.com/patrickliu77/OnlyPlay/actions/runs/49388776834) with the BetterNCM for Mac **0.1.9** loader. Queue tests ran against the **3.1.15.3480** client’s front-end code with simulated tracks. Live playback with a signed-in Mac client remains unverified.

Both builds rely on internal interfaces that may change with NetEase updates. To [report an issue](https://github.com/patrickliu77/OnlyPlay/issues), include your OS, client, plugin manager, and OnlyPlay versions, plus the steps to reproduce the problem.

OnlyPlay reads the entire playlist open in the client. Reopen the panel after switching accounts or playlists. If some tracks fail to load, the panel reports how many are missing. If the order cannot be confirmed, check the player's queue before trying again.

NetEase Cloud Music supplies playlist data, track details, tags (including AI categories), and playback. OnlyPlay uses tags already available in the client. Clicking **获取分类** (Fetch categories) sends the playlist's track IDs to NetEase through the client. The plugin never asks for your password or cookies and does not send your library to the plugin author. NetEase handles subscription requirements, regional availability, and removed tracks.

[BetterNCM](https://github.com/std-microblock/chromatic/releases/tag/1.3.4) loads the plugin. OnlyPlay supplies the panel, custom SVG icons, artist matching, sorting, queue preview, and offline demo. Some controls use the browser's native appearance. The download excludes the NetEase client, BetterNCM, music files, and personal account data.

## Build from source

Run `python tools/build.py` at the repository root with Python 3.9 or later. The build writes both plugins, the offline demo, and the Windows and Mac ZIP files to `dist/`. End users do not need Python or Node.js.

Development tests use Node.js 24. On macOS, substitute `python3`, `npm`, and `npx` for the Windows commands below.

```powershell
python tools/build.py
node --test tests/*.test.cjs
npm.cmd ci --ignore-scripts
npx.cmd playwright-core install chromium
node tests/browser.cjs
```

The optional `node tests/client.cjs` test reads the local Windows 3.1.45.205680 build by default. For Mac 3.1.15.3480, set `ONLYPLAY_MAC_PACK` to the client’s `Contents/Resources/resources.pack`. These tests exercise all three playback actions with simulated tracks in memory, without connecting to a running player.

Run the [macOS package check](https://github.com/patrickliu77/OnlyPlay/actions/workflows/macos.yml) manually to check extraction and discovery in a temporary BetterNCM profile.
