# Useful Apps

Lightweight, ad-free tools for your phone by **justhalf**.

[Browse Useful Apps](https://apps.justhalf.page/) · [Open LED Banner](https://apps.justhalf.page/led/) · [Install and test LED Banner](led/README.md)

**LED Banner** turns a message into a scrolling sign. Save your favourites, swipe between messages or play a timed playlist. Open the app once while online and wait for **Ready offline** before using it without a connection.

## Publish a new GitHub Pages repository

This site consists of static files. It needs no package installation, API keys or build commands. The repository root serves the landing page. The `led/` folder contains the installable app, its icons, its own link preview and its offline service worker.

1. Sign in to **justhalf** and [create a repository](https://github.com/new) named **apps**. Choose **Public** for GitHub Free. Start with an empty repository so the included README can be used as-is.
2. Extract the ZIP on a computer. On the empty repository page, select **uploading an existing file**. Drag in the extracted contents together, including the entire `led` folder. Commit to **main**.
3. Check that `index.html`, `CNAME`, `README.md`, the icons and the `led` folder are at the repository root. Open `led` and confirm it contains a second `index.html` and an `icons` folder. The empty `.nojekyll` file tells Pages to serve the files directly. Show hidden files if needed, or create an empty file named `.nojekyll` at the repository root.
4. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, **main**, **/ (root)**, then **Save**.
5. Check **Custom domain** in the same settings. Set it to `apps.justhalf.page` if blank and save. The included `CNAME` file records the hostname. GitHub still needs the domain configured in Pages. If the hostname is currently attached to a different Pages repository, transfer it when you are ready to switch.
6. In Cloudflare, select **justhalf.page → DNS → Records**. Check for the record below. Add it only if missing. No DNS entry is needed for `/led/`.
7. Return to **Settings → Pages**. Once GitHub has verified DNS and issued the certificate, enable **Enforce HTTPS**. This can take up to 24 hours.

| Type | Name | Target | Proxy | TTL |
| --- | --- | --- | --- | --- |
| CNAME | `apps` | `justhalf.github.io` | DNS only | Auto |

GitHub recommends [verifying the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) before connecting it. If `justhalf.page` is already verified on this account, that covers `apps.justhalf.page`.

[GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## Check the deployment

- Open [the landing page](https://apps.justhalf.page/). Confirm the blue justhalf logo and the LED Banner card appear.
- On a phone, switch to **Compact** and reload. The choice should persist when browser storage is available. Choose **Standard** to return to previews.
- Tap the LED Banner card. Confirm the address ends in `/led/`, enter a message and tap **Show**. Use the [Android checklist](led/README.md) to test offline launch and shortcuts.
- The [directory preview](https://apps.justhalf.page/directory-jh.png) and [LED Banner preview](https://apps.justhalf.page/led/preview-e2.png) are separate images. Messaging apps may cache earlier previews.

Install LED Banner from the final HTTPS address. If you used a previous address, use **Settings → Backup & restore → Export backup** there first. Import the JSON from the new address. Keep backups private.

## Maintain the directory

- Phones default to **Standard**. A single app has one wide preview. Two or more apps use two columns. **Compact** shows one row per app. The browser remembers the choice under `useful-apps:mobile-layout`.
- Wider screens choose two, three or five columns according to the available width and number of apps. A lone app keeps its wide preview.
- Add each future app in a separate folder and add a sibling link with class `app` to the root page. Give each card its own destination, preview, icon, text and unique HTML and SVG IDs.
- Give every PWA its own manifest ID, start URL, scope and service worker. Use separate storage keys and cache names. The directory itself has no service worker. Clearing site data for this hostname can affect all its apps.
- Keep the hostname and the `led/` path stable across updates. If you change the domain, update the Pages settings, DNS, canonical URL and social preview metadata as well.
