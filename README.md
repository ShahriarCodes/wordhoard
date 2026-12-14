# Wordhoard GRE vocab

A Duolingo-style GRE vocabulary app. It installs on a phone or laptop, works offline, and syncs progress through a Firebase account.

Live at https://shahriarcodes.github.io/wordhoard/ once GitHub Pages is on.

## Account sync

`cloud.js` signs in with Firebase email and password and keeps one Firestore document per person at `users/<uid>`. `firebase-config.js` holds the project settings, and `firestore.rules` holds the security rules, which must also be published in the Firebase console. With `FIREBASE_CONFIG = null` the app still works and keeps progress on the device only.

```
index.html             the app
gregmat.json           the 1,010 words from your vocab sheet (Core 120 is inside index.html)
cloud.js               Firebase sign-in and sync
firebase-config.js     Firebase project settings
firestore.rules        database security rules
manifest.webmanifest   tells phones the app's name, icon and colors
sw.js                  service worker that caches everything for offline use
icon-*.png             app icons
```

Do not double-click index.html to open it. Browsers block the word file from a `file://` page, so the sheet groups will not load. Test it locally like this instead:

```
cd wordhoard-webapp
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## 1. Put it online as a web app (about 15 minutes, free)

**GitHub Pages**
1. Make a new public repository on GitHub, for example `wordhoard`.
2. Upload every file in this folder to the repository root, then commit.
3. Go to Settings, then Pages. Under "Build and deployment", pick "Deploy from a branch", choose `main` and `/ (root)`, then Save.
4. After a minute the app is live at `https://YOUR-USERNAME.github.io/wordhoard/`.

**Netlify (no Git needed)**
Go to app.netlify.com/drop and drag this folder onto the page. You get a link right away. Make a free account if you want the link to stay up.

## 2. Install it on your Android phone (no Play Store)

1. Open your live link in Chrome on the phone.
2. Tap the three-dot menu, then "Install app" or "Add to Home screen".
3. It opens full screen from its own icon and works offline.

For personal use, stop here. It's a real app icon, it works offline and it costs nothing.

## 3. Build a real APK (only if you want one)

**Option A: Trusted Web Activity with Bubblewrap.** This wraps your hosted site in Chrome, so pronunciation and everything else work just as they do in the browser.

```
npm i -g @bubblewrap/cli
bubblewrap init --manifest=https://YOUR-LINK/manifest.webmanifest
bubblewrap build
```

You get `app-release-signed.apk`, which you can sideload, and an `.aab` file for the Play Store. Bubblewrap prints an `assetlinks.json`. To hide the browser bar, that file has to be served at `https://YOUR-DOMAIN/.well-known/assetlinks.json`, at the root of the domain. A GitHub project site cannot serve files there, so use Netlify or a `YOUR-USERNAME.github.io` user-site repository.

**Option B: Capacitor.** This bundles the files inside the APK, so nothing needs to be hosted.

```
npm init -y
npm i @capacitor/core @capacitor/cli @capacitor/android
mkdir www && cp index.html gregmat.json icon-*.png www/
npx cap init Wordhoard com.yourname.wordhoard --web-dir www
npx cap add android
npx cap open android
```

Android Studio opens. Build the APK from the Build menu. One catch: the pronunciation button may be silent, since Android's WebView often has no text-to-speech support. A plugin such as a Capacitor text-to-speech plugin fixes that.

## 4. Play Store, if you really want it

- There is a one-time $25 developer registration fee.
- New personal developer accounts must run a closed test with at least 12 testers who stay opted in for 14 days in a row before Google allows a public release.
- For a personal study tool, this is weeks of overhead that gets you nothing step 2 doesn't.

## Updating the app

App files load fresh whenever the device is online, so a normal push updates installed copies. When you change the list of files, bump `CACHE` in sw.js.

## Your progress

Sign in under Progress on each device and progress follows you. Without an account it stays on the device, and "Copy my code" and "Restore from code" move it by hand.
