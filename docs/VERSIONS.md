# Versions and design history

Every version of Thalam is kept in this repository. Each one has a git tag, a downloadable source zip, and its own APK on the [Releases page](https://github.com/Achyu249/thalam-app/releases).

| Version | Date | What changed | Download |
|---|---|---|---|
| **v1.2.0** (current) | 5 Dec 2026 | Tuner: choose your Sa (shruti), a raga scale and a target swara; big "Go higher / Go lower / In tune" banner. | [APK](https://github.com/Achyu249/thalam-app/releases/tag/v1.2.0) |
| **v1.1.0** | 5 Dec 2026 | Thaalam hands rebuilt in 3D (Three.js): side view on a cream panel, left hand flat, right hand swings from the elbow and faces you for finger counts. | [APK](https://github.com/Achyu249/thalam-app/releases/tag/v1.1.0) |
| **v1.0.0** | 5 Dec 2026 | First release: thaalam keeper (common + all 35 Suladi thaalams, nadai, kalai, student mode, count-in, tap tempo), tanpura (single/dual, jivari, fine tune) and tuner (swara wheel in 7 scripts). Simple 2D hand. | [APK](https://github.com/Achyu249/thalam-app/releases/tag/v1.0.0) |
| **latest** | rolling | Rebuilt automatically from `main` on every change. | [APK](https://github.com/Achyu249/thalam-app/releases/tag/latest) |

To get the code for any version, open its tag on GitHub and choose **Code → Download ZIP**, or run `git checkout v1.1.0`.

## Hand animation: every variation we tried

The thaalam hand went through seven designs before the 3D one shipped. Only the shipped designs have code in the history above; the in-between experiments were previews, recorded here as images so you can compare them.

| # | Design | Preview | Outcome |
|---|---|---|---|
| 1 | Realistic drawn hand on a lap (nails, knuckles, palm lines) | <img src="images/hand-animation-history/hand-poses.png" width="360"> | Too uncanny ("creepy") |
| 2 | Clean cartoon hand with a kurta cuff | <img src="images/hand-animation-history/hand-animation.gif" width="120"> | Not the right style |
| 3 | Thin, flat coral hand and forearm | <img src="images/hand-animation-history/hand-animation-thin.gif" width="160"> | Hard to read during practice |
| 4 | Two slim 2D hands, right hand pivoting at the wrist onto the left palm | <img src="images/hand-animation-history/hand-animation-two-hands.gif" width="160"> | Looked "cheap and 2D". Kept as the fallback for phones without 3D. |
| 5 | First 3D hands (Three.js), seen from above | <img src="images/hand-animation-history/hand-animation-3d.gif" width="160"> | Motion lagged on clap and wave |
| 6 | 3D, side view, swinging from the elbow | <img src="images/hand-animation-history/hand-animation-3d-side.gif" width="160"> | Finger counts hard to see |
| 7 | **3D, side view, main hand facing forward** | <img src="images/hand-animation-history/hand-animation-3d-forward.gif" width="160"> | **Shipped in v1.1.0** |

## Tuner guidance (v1.2.0)

<img src="images/tuner-guidance.png" width="320" alt="Tuner telling the user to go lower">
