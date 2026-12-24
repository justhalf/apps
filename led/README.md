# LED Banner

A lightweight, ad-free scrolling sign for your phone. Type a message and tap **Show**. Save your usual messages for later or swipe through them live.

## 1. Open LED Banner

Use [apps.justhalf.page/led/](https://apps.justhalf.page/led/) after the site has been deployed. The [repository guide](../README.md) covers publishing and migration.

## 2. Install on Android

1. Open the published site in **Chrome** on your phone while online. From another app, choose **Open in Chrome** first. A local HTML file or the GitHub source view cannot install the app.
2. Tap the gear in the top right. Wait for the green **Ready offline** indicator. The app checks its cached files before showing this.
3. Tap **Install LED Banner** if offered. Otherwise use Chrome’s **⋮ → Install and create shortcut → Install**. Some versions show **Add to Home screen → Install app**. Select the installation option when offered. A plain browser shortcut may lack app actions and the Android share target.
4. Launch **LED Banner** from the app drawer or home screen. The first launch opens the editor. Change this using the house icon at the top, under **When opening LED Banner**.

## 3. Five-minute phone check

Use two obvious test messages so you can see whether the app picks the right one.

| Test | Steps and expected result |
| --- | --- |
| Editor and keyboard | Type **GATE 1**, dismiss the keyboard, tap **Neon**, then choose a typeface under **Font & layout**. The preview changes and the keyboard stays closed. |
| Favourite | Tap **Save**, switch on **Use for Show favourite** and tap **Save banner**. Use the × in the message field to start a fresh message. Save **GATE 2** in a different colour. Both signs should appear under **Saved**. |
| Fullscreen | Tap **Show**, then tap the sign and choose **Exit fullscreen** beside the lock. The sign should keep moving with the system bars visible. Tap the sign again, choose **Enter fullscreen**, then use **Edit** to return. |
| Manual playback | Open **Saved → Playlist**. Tap **GATE 1** and **GATE 2** in that order under **Add a saved banner**. Set both durations to 2 seconds. Turn **Auto-advance** off. Tap **Play playlist** and turn the phone sideways. GATE 1 should keep scrolling after 5 seconds. Swipe left to switch once. |
| Timed playback | Tap the live sign and switch **Auto** on. The saved durations should take effect. Tap again to reveal the controls and turn **Auto** off. **Loop playlist** separately sets whether the sequence wraps at the ends. |
| Startup and shortcuts | Tap the live sign, then **Back**. Tap the house icon. Try **Show last**, **Show favourite** and **Play playlist**. Choose **Show favourite** as the opening action. Close LED Banner from Recents and launch it again. GATE 1 should appear directly. Long-press the installed app icon to test the same actions if your launcher offers them. |
| Offline launch | After seeing **Ready offline**, enable airplane mode and ensure Wi-Fi is off. Close the app from Recents. Reopen from the icon and switch banners. Repeat after a reboot for a stronger check. Reconnect afterwards. |
| Receive text | In another app, select **Welcome home!** and choose **Share → LED Banner**. The text should open for review in the editor, even if you configured a different startup action. Tap **Show** when ready. If your browser or launcher lacks this integration, paste the text into the editor. |
| Backup | In **Settings → Backup & restore**, tap **Export backup**. Verify the JSON file is in Downloads. Choose **Import backup** and select the file to review it. Tap **Cancel** to leave your data unchanged. To test restoring, change a test message and import the file again, then choose **Replace data**. |

For an extended test, run a playlist for 30 minutes. Check screen timeout, smoothness, battery use and readability. To compare launch times, film a cold launch and measure from the tap to the first readable sign. Opening the editor and opening a saved sign are separate tests.

## Live controls

- The installed editor keeps the system bars visible. **Show** requests fullscreen. On a direct launch from a shortcut, tap once to enter fullscreen.
- Tap the sign, then the four corners beside the lock, to switch fullscreen on or off while the banner plays. **Edit** or **Back** returns to the editor.
- Tap the sign to show or hide controls. Tap the lock to avoid accidental changes. Hold **Unlock** to return.
- Swipe left or right along the banner to change messages. Swipe up or down on the left to dim the banner, or on the right to adjust speed. Pinch to resize. Pause before dragging the text.
- Adjust actual screen brightness on the phone. The web app can dim its own content. Screen wake and fullscreen depend on the browser and battery settings.
- **Show last** uses the last displayed sign, including a playlist entry. **Show favourite** uses one designated saved banner. To change it, hold a saved banner or use the house icon. There is no Android Quick Settings tile.

## Storage and updates

Banners, draft, history, styles, playlists and preferences are stored locally in this browser. Other devices start empty. The previous downloadable HTML mockup has separate storage. Browser data can be cleared or evicted. Keep an exported backup before clearing data, changing browsers or moving the site. Backups are readable JSON files. Import replaces the current data after confirmation.

For future releases, upload the updated files to the same location. Open the app online. If **Update & reopen** appears under Settings, use it after finishing a live display. Otherwise close all old tabs and app windows and reopen. Check **Ready offline** and the version in Settings. Anyone editing the source should bump VERSION in both app.js and sw.js on each release, and update the asset list in sw.js if files change.

If installation fails, check for missing icons, HTTPS, the correct led/ folder and a normal Chrome tab. If offline preparation fails, reconnect and tap **Retry offline setup**. Do not clear site data as a first troubleshooting step.

[GitHub upload help](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Chrome installation help](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en)

## Link preview

Send the published URL in a new message to check the preview. The title, description and image are in index.html. The preview image is separate from the offline cache. If you move the app, change the absolute page and image URLs in the head of index.html.

## Header artwork

The amber LED mark is paired with the word Banner drawn as SVG paths. This title requires no network or font file. Upload the led folder inside the Useful Apps repository, keeping it at /led/. All saved data uses the same keys.
