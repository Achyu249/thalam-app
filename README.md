# Thalam

**A thaalam keeper, tanpura and tuner for Karnatik musicians.** It runs on Android as an app (APK), and on any laptop or phone as an installable web app that works offline.

<p>
<img src="docs/images/screenshots/thaalam.png" width="200" alt="Thaalam keeper">
<img src="docs/images/screenshots/tanpura.png" width="200" alt="Tanpura">
<img src="docs/images/screenshots/tuner.png" width="200" alt="Tuner">
<img src="docs/images/screenshots/settings.png" width="200" alt="Settings">
</p>

## Get it

| Where | How |
|---|---|
| **Android** | Download [**Thalam.apk**](https://github.com/Achyu249/thalam-app/releases/download/latest/Thalam.apk) on your phone, open it, and allow the install when Android asks. |
| **Laptop / iPhone / any browser** | Open **[achyu249.github.io/thalam-app](https://achyu249.github.io/thalam-app/)** and choose *Install* (Chrome, Edge) or *Share → Add to Home Screen* (Safari). |
| **Older versions** | Every version has its own APK on the [Releases page](https://github.com/Achyu249/thalam-app/releases). See [docs/VERSIONS.md](docs/VERSIONS.md). |

## What it does

**Thaalam keeper**
- 14 common thaalams (Adi, Rupakam, the four chapus, Khanda Ata, Misra Jhampa and more) and all 35 Suladi thaalams (7 thaalams × 5 jaathis)
- Nadai 3, 4, 5, 7 or 9 with pulse dots, 1 or 2 kalai, and a student mode that clicks every pulse
- 3D hand animation for claps, waves and finger counts
- Beat counter, avartanam (cycle) counter, colour-coded progress bar
- Tap tempo, 20–300 BPM, count-in, and auto-stop after N cycles

**Tanpura**
- Live-synthesised drone, single or dual (stereo), with animated strings you can pluck
- Shruti in kattai, fine tune to ±50 cents, Pa / Ma / Ni / Sa first string, 3 octaves
- Cycle speed, jivari (buzz), volume and reverb

**Tuner**
- Microphone pitch detection with a swara wheel, note, frequency and sthayi
- Choose your Sa, a raga scale (13 options) and a target swara
- Plain-language guidance: *Go higher*, *Go lower*, *In tune*, with the cents off
- Swara names in English, Tamil, Telugu, Kannada, Malayalam, Devanagari or Western

**Settings**
- 5 click sounds, click pitch and volume, accent on sam, silent finger counts
- Vibrate on beats, flash on sam, hand size, A4 reference, keep screen on

📖 **Every screen and setting is explained, with a glossary of terms, in the [User guide](docs/GUIDE.md).**

## Project layout

| Folder | What is in it |
|---|---|
| `www/` | The whole app: plain HTML, CSS and JavaScript using the Web Audio API. No build step needed. |
| `hand3d/` | Source of the 3D hands (Three.js). It is bundled into `www/hand3d.js` with esbuild. |
| `android/` | A small Android wrapper that shows `www/` in a WebView and asks for microphone permission. |
| `docs/` | User guide, version history, screenshots and the hand-animation design history. |
| `.github/workflows/` | Automatic builds: the APK on every push, the web app on GitHub Pages, and per-version APKs. |

## Running and building it yourself

**Web app.** Serve the `www/` folder over HTTP and open it, for example:

```sh
cd www && python3 -m http.server 8000
# then open http://localhost:8000
```

The tuner needs the microphone, which browsers only allow on `https://` or `localhost`.

**3D hands.** After editing `hand3d/src/hand3d.js`:

```sh
cd hand3d && npm install && npm run build
```

**APK.** Pushing to `main` builds `Thalam.apk` with GitHub Actions and publishes it to the [latest release](https://github.com/Achyu249/thalam-app/releases/tag/latest). To build locally you need JDK 17, Gradle 8.11 and the Android SDK:

```sh
mkdir -p web-assets && cp -r www web-assets/www
cd android && echo "sdk.dir=$ANDROID_HOME" > local.properties && gradle assembleDebug
```

The APK is a debug build, signed with a debug key, which is fine for installing directly but not for the Play Store.

## Credits

Built with Claude Code for Ach. Feature set inspired by the Thrayam iOS app; all code, design and artwork here are original.
