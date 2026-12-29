# LED Banner

A lightweight, ad-free scrolling sign for your phone. Type a message and tap **Show**. Save your usual messages for later or swipe through them live.

## 1. Open LED Banner

Open [LED Banner](https://apps.justhalf.page/led/) in your browser. You can use it immediately or add it to your phone.

### Copy or save an image

Open **Advanced → Export PNG** to preview the whole message as a still image. Choose **Copy Image** to paste it into another app or **Save Image** to download `LED-Banner.png`. You can still save the file if your browser blocks clipboard access.

### Keep the lights in place

Choose **LED** or **Square**, then turn on **Advanced → LED & glow → Fixed grid**. The text moves in whole rows or columns as different lights turn on. Leave it off for smooth scrolling. You can hide the unlit dots or squares separately with **Show unlit LEDs**.

Fixed grid skips redraws between steps, which can help on slower TV browsers. For fewer redraws, try **One colour** with **Animation** set to **Off** under **Colours & effects**.

### Colour part of a message

Open **Advanced → Colours & effects → Colour part of the text**. **Pick range** opens first on every device. Click a character once for a single letter or symbol, or click the first and last characters of a phrase in either order. On a computer you can also drag across the character buttons or switch to **Highlight** to select text normally.

To colour both hearts in **♥ Namehere ♥** with a TV pointer, click the first heart, **Add range**, then the last heart. Choose a colour and press **Apply colour**. Selecting both hearts without **Add range** includes the name. Switch between methods without losing your selection, or use the × on a selection to remove it. Editing the message resets individual colours.

## 2. Install on your phone

### Android

1. Open [LED Banner](https://apps.justhalf.page/led/) in **Chrome**. If you’re in another app, choose **Open in Chrome** first.
2. Tap the gear in the top right, then **Install LED Banner** if offered.
3. If the button is missing, use Chrome’s **⋮ → Install and create shortcut → Install**. Some versions show **Add to Home screen → Install app**. Choose the app installation for an editor without the address bar.

### iPhone

1. Open [LED Banner](https://apps.justhalf.page/led/) in **Safari**.
2. Tap **Share** in the toolbar or page menu, then **Add to Home Screen**. If it’s missing, scroll down to **Edit Actions** and add it.
3. Turn on **Open as Web App** if shown, then tap **Add**.

On either phone, tap the new app icon while online. Tap the gear and wait for **Ready offline** before disconnecting. To change what opens at startup, tap the house icon and choose **When opening LED Banner**.

## 3. Five-minute phone check

Use two obvious test messages so you can see whether the app picks the right one.

| Test | Steps and expected result |
| --- | --- |
| Editor and keyboard | Type **GATE 1**, dismiss the keyboard, tap **Neon**, then choose a typeface under **Font & layout**. The preview changes and the keyboard stays closed. |
| Text colours | Try the two hearts above. Check both after reopening. Switch to **Highlight**, click inside the name and use the arrow keys and Shift to select letters. The caret should stay where you place it. |
| Favourite | Tap **Save**, switch on **Use for Show favourite** and tap **Save banner**. Use the × in the message field to start a fresh message. Save **GATE 2** in a different colour. Both signs should appear under **Saved**. |
| System bars | Open the installed app and a browser tab. Check the editor in each orientation your phone allows. On Android, check the clock and navigation buttons. Tap **Show**, then tap the sign to reveal controls. Both system bars should stay hidden if fullscreen is supported. Tap **Edit** or **Back** to restore the editor. |
| Camera cutout | Try **Auto**, **Landscape** and **Portrait**. For each, hold the phone upright, upside down and on each side. Check that only the background crosses the camera strip, even with glowing text, LED dots and controls. Also flip the phone 180° between the two landscape positions. |
| Manual playback | Open **Saved → Playlist**. Tap **GATE 1** and **GATE 2** in that order under **Add a saved banner**. Set both durations to 2 seconds. Turn **Auto-advance** off. Tap **Play playlist** and turn the phone sideways. GATE 1 should keep scrolling after 5 seconds. Swipe left to switch once. |
| Timed playback | Tap the live sign and switch **Auto** on. The saved durations should take effect. Tap again to reveal the controls and turn **Auto** off. **Loop playlist** separately sets whether the sequence wraps at the ends. |
| Startup and shortcuts | Try **Show last**, **Show favourite** and **Play playlist** from the house icon and, if available, the installed app shortcuts. When **Tap to show** appears, wait longer than the first playlist entry. It should start on the first sign when tapped. **Back to editor** cancels without changing **Show last**. |
| Offline launch | After seeing **Ready offline**, enable airplane mode and ensure Wi-Fi is off. Close the app from Recents. Reopen from the icon and switch banners. Repeat after a reboot for a stronger check. Reconnect afterwards. |
| Receive text | In another app, select **Welcome home!** and choose **Share → LED Banner**. The text should open for review in the editor, even if you configured a different startup action. Tap **Show** when ready. If your browser or launcher lacks this integration, paste the text into the editor. |
| Backup | In **Settings → Backup & restore**, tap **Export backup**. Verify the JSON file is in Downloads. Choose **Import backup** and select the file to review it. Tap **Cancel** to leave your data unchanged. To test restoring, change a test message and import the file again, then choose **Replace data**. |

For an extended test, run a playlist for 30 minutes. Check screen timeout, smoothness, battery use and readability. To compare launch times, film a cold launch and measure from the tap to the first readable sign. Opening the editor and opening a saved sign are separate tests.

## Live controls

- The installed editor uses the normal app window. **Show** requests fullscreen and hides both system bars where supported. **Edit** or **Back** returns to the editor. A system swipe can briefly reveal the bars. If fullscreen is unavailable, the sign fills the available window.
- **Settings → Banner orientation** rotates the sign and its controls together. **Auto** follows the screen. **Landscape** keeps the sign wide and **Portrait** keeps it tall. All three leave phone rotation under your control.
- The background fills the display. LED Banner keeps text, lights and controls clear of the safe areas your browser reports. If the camera still covers the sign, open **Settings → Camera cutout**, select the camera edge with the phone upright and adjust **Minimum clearance**. The correction follows rotation and stays on this device.
- If a shortcut or startup action needs a tap to enter fullscreen, **Tap to show** starts playback and the playlist timer together.
- Tap the sign to show or hide controls. Tap the lock to avoid accidental changes. Hold **Unlock** to return.
- Swipe left or right along the banner to change messages. Swipe up or down on the left to dim the banner, or on the right to adjust speed. Pinch to resize. Pause before dragging the text.
- Adjust actual screen brightness on the phone. The web app can dim its own content. Screen wake and fullscreen depend on the browser and battery settings.
- **Show last** uses the last displayed sign, including a playlist entry. **Show favourite** uses one designated saved banner. To change it, hold a saved banner or use the house icon. There is no Android Quick Settings tile.

## Storage and updates

Banners, draft, history, styles, playlists and preferences are stored locally in this browser. Other devices start empty. The previous downloadable HTML mockup has separate storage. Browser data can be cleared or evicted. Keep an exported backup before clearing data, changing browsers or moving the site. Backups are readable JSON files. Import replaces the current data after confirmation.

For future releases, upload the updated files to the same location. Open the app online. If **Update & reopen** appears under Settings, use it after finishing a live display. Otherwise close all old tabs and app windows and reopen. Check **Ready offline** and the version in Settings. Anyone editing the source should bump VERSION in both app.js and sw.js on each release, and update the asset list in sw.js if files change.

If installation fails, open the app directly in Chrome on Android or Safari on iPhone. If offline preparation fails, reconnect and tap **Retry offline setup**. Do not clear site data as a first troubleshooting step.

[Chrome installation help](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en) · [Safari installation help](https://support.apple.com/guide/iphone/iphea86e5236/ios)

## Link preview

Send the published URL in a new message to check the preview. The title, description and image are in index.html. The preview image is separate from the offline cache. If you move the app, change the absolute page and image URLs in the head of index.html.

## Header artwork

The amber LED mark is paired with the word Banner drawn as SVG paths. This title requires no network or font file. Upload the led folder inside the Useful Apps repository, keeping it at /led/. All saved data uses the same keys.
