# Thalam user guide

This guide walks through every screen and every setting in Thalam, in plain language. Words from Karnatik music and from audio are explained the first time they appear, and there is a [glossary](#glossary) at the end.

Thalam has four tabs along the bottom (or the side, on a wide screen): **Thaalam**, **Tanpura**, **Tuner** and **Settings**. Every choice you make is saved on your device, so the app opens the way you left it.

- [1. Thaalam tab](#1-thaalam-tab)
- [2. Tanpura tab](#2-tanpura-tab)
- [3. Tuner tab](#3-tuner-tab)
- [4. Settings tab](#4-settings-tab)
- [5. Installing and using offline](#5-installing-and-using-offline)
- [6. Troubleshooting](#6-troubleshooting)
- [Glossary](#glossary)

---

## 1. Thaalam tab

<img src="images/screenshots/thaalam.png" width="300" align="right" alt="Thaalam tab">

The thaalam keeper shows and sounds the rhythmic cycle, the way you would keep it with your hands while singing.

### Common / Suladi switch

At the top you choose how to pick a thaalam.

| Option | What it does |
|---|---|
| **Common** | A short list of the thaalams most people use, ready to go. |
| **Suladi** | The full system of 7 Suladi thaalams combined with any of 5 jaathis, which gives all 35 thaalams. |

### Thaalam (Common mode)

| Thaalam | Beats | How it is counted |
|---|---|---|
| Adi | 8 | Clap and 3 finger counts, then clap + wave, clap + wave (I4 O O) |
| Adi, 2 kalai | 16 | Adi with every action held for 2 beats |
| Rupakam | 6 | Clap + wave, then clap and 3 finger counts (O I4) |
| Misra Chapu | 7 | Groups of 3 + 2 + 2, starting with a wave |
| Khanda Chapu | 5 | Groups of 2 + 3 |
| Tisra Chapu | 3 | Groups of 1 + 2 |
| Sankeerna Chapu | 9 | Groups of 4 + 5 |
| Khanda Ata | 14 | Two laghus of 5 and two drutams |
| Misra Jhampa | 10 | Laghu of 7, anudrutam, drutam |
| Tisra Triputa | 7 | Laghu of 3 and two drutams |
| Chatusra Eka | 4 | A single laghu of 4 |
| Chatusra Dhruva | 14 | Laghu, drutam, laghu, laghu (each laghu 4) |
| Chatusra Matya | 10 | Laghu, drutam, laghu |
| Khanda Triputa | 9 | Laghu of 5 and two drutams |

Chapu thaalams are counted in groups rather than with finger counts, so the app plays a clap (or wave) at the start of each group and silent beats in between.

### Thaalam and Jaathi (Suladi mode)

- **Thaalam** picks the shape of the cycle: Dhruva, Matya, Rupaka, Jhampa, Triputa, Ata or Eka. Each is a fixed pattern of parts called angas.
- **Jaathi** sets how long each laghu is: Tisra 3, Chatusra 4, Khanda 5, Misra 7 or Sankeerna 9.

The three kinds of anga are:

| Symbol | Name | Hand action | Beats |
|---|---|---|---|
| I | Laghu | A clap, then finger counts from the little finger | Equal to the jaathi (3, 4, 5, 7 or 9) |
| O | Drutam | A clap, then a wave | 2 |
| U | Anudrutam | A single clap | 1 |

For example, Triputa is I O O. With Chatusra jaathi that is 4 + 2 + 2 = 8 beats, which is Adi thaalam.

### Nadai

**Nadai** is how many small pulses fit inside each beat: Tisra 3, Chatusra 4, Khanda 5, Misra 7 or Sankeerna 9. The row of dots under the progress bar lights up through these pulses on every beat, so you can see the subdivision.

### Kalai

**Kalai** stretches the thaalam. At **1** each hand action takes one beat. At **2** each action is held for two beats, so the cycle is twice as long (this is how Adi thaalam 2 kalai is kept for slow pieces). The control hides itself for chapu thaalams and for entries that already fix the kalai.

### Student mode

When **Student mode** is on, the app plays a soft extra click on every nadai pulse, not just on the main beats. It is meant for practice, when you want to hear exactly where the subdivisions fall.

### The hand animation

The panel shows two 3D hands seen from the side. The left hand rests palm up, and the right hand swings from the elbow:

- **Clap**: the right hand comes down onto the left palm.
- **Wave**: the right hand lands palm up (turned over).
- **Finger counts**: the right hand faces you and folds fingers one by one, starting from the little finger.

The text under the hands names the current action (Clap, Wave, Ring finger, and so on). You can make the hands bigger or smaller under **Settings → Hand size**. On older phones or browsers without 3D graphics (WebGL), the app automatically shows a flat drawn version of the same two hands instead.

### Beat readout

- **Big number**: the current beat (aksharam) out of the total in the cycle, for example 3 / 8.
- **Avartanam**: how many full cycles you have completed since pressing Start.
- **Structure line**: the thaalam written in symbols, for example `I4 O O · 8 beats`.

### Progress bar

One box per beat, grouped by anga. The current beat is filled in orange, finished beats are dimmed, claps have an orange underline and waves a blue one.

### Tempo

- **− / +** change the speed by one BPM (beats per minute).
- **Tap**: tap it in time two or more times and the app sets the tempo to the average gap between your taps. Taps more than 2.5 seconds apart start a fresh count.
- **Slider**: drag for big changes. The range is 20 to 300 BPM.

### Count-in

Plays a few clicks before the thaalam starts so you can come in on time. Choose **Off**, **2 beats**, **4 beats** or **1 avartanam** (one click for every beat of the cycle). The count shows as a large number while it runs.

### Stop after

Stops automatically after **1, 2, 4, 8 or 16** avartanams. **Never** keeps going until you press Stop. Useful for timed practice.

### Start / Stop

Starts or stops the thaalam. If you change the thaalam, jaathi, nadai or kalai while it is playing, it restarts cleanly from the first beat (sam).

<br clear="right">

---

## 2. Tanpura tab

<img src="images/screenshots/tanpura.png" width="300" align="right" alt="Tanpura tab">

The tanpura is the drone instrument that keeps the tonic (Sa) sounding while you sing or play. Thalam synthesises the sound live, so there are no recordings to download.

### Shruti (− / +)

The **shruti** is your Sa, the base note everything is tuned to. The **−** and **+** buttons move it one semitone at a time. Under the note name you see:

- the **kattai** number, the traditional way of naming a shruti (1 kattai = C, 1½ = C♯, 2 = D, and so on up to 7 = B);
- the exact frequency in **Hz** (vibrations per second).

Changing the shruti here also changes it in the Tuner, and the other way round.

### Fine tune

Nudges the shruti up or down by up to **50 cents** (a cent is one hundredth of a semitone). Use it to match a harmonium, a recording or another instrument that is slightly off standard pitch.

### The strings

The four strings move when they are plucked. **Tap a string** to pluck it yourself, even while the tanpura is stopped. The labels show what each string is tuned to: the first string, then Sa, Sa, and low Sa (the ↓ arrow means the lower octave).

### First string

The first string's note. **Pa** is the usual choice. Pick **Ma** for ragas that leave out Pa, **Ni** for some special ragas, or **Sa** for a pure Sa drone.

### Octave

Moves the whole tanpura **Low**, **Medium** or **High**. Medium puts Sa around the third octave (C3 = 130.8 Hz at 1 kattai), which suits most male voices. High suits most female voices and instruments.

### Cycle speed

How long one full round of four plucks takes, from 2 to 9 seconds. Lower numbers pluck faster.

### Jivari (buzz)

**Jivari** is the buzzing, shimmering quality a real tanpura gets from its curved bridge and the thread under the strings. Turn it up for a brighter, buzzier sound, or down for a softer, rounder one.

### Volume and Reverb

**Volume** sets the loudness. **Reverb** adds the echo of a room. A little reverb makes the drone sound fuller; a lot makes it sound like a hall.

### Single / Dual

**Single** plays one tanpura. **Dual** plays two tanpuras with offset plucking, one panned left and one right, for a richer, continuous drone (best with headphones).

### Start tanpura

Starts or stops the drone. You can keep it running while you use the Thaalam tab.

<br clear="right">

---

## 3. Tuner tab

<img src="images/screenshots/tuner.png" width="300" align="right" alt="Tuner tab">

The tuner listens through the microphone and tells you which swara you are singing or playing, and how far off it is. It needs microphone permission, and it only works when the app is installed (APK) or opened from a proper web address (https). It does not work inside a preview window.

### Sa (shruti)

Your tonic, as a note name and kattai. Every swara is measured relative to this Sa. It is shared with the Tanpura tab.

### Scale

Limits the tuner to the swaras of one raga, so it snaps to the note you actually mean. Choices:

| Scale | Swaras |
|---|---|
| All 12 swarasthanas | every position |
| Shankarabharanam | S R2 G3 M1 P D2 N3 |
| Kalyani | S R2 G3 M2 P D2 N3 |
| Kharaharapriya | S R2 G2 M1 P D2 N2 |
| Mayamalavagowla | S R1 G3 M1 P D1 N3 |
| Harikambhoji | S R2 G3 M1 P D2 N2 |
| Natabhairavi | S R2 G2 M1 P D1 N2 |
| Hanumatodi | S R1 G2 M1 P D1 N2 |
| Mohanam | S R2 G3 P D2 |
| Hamsadhwani | S R2 G3 P N3 |
| Hindolam | S G2 M1 D1 N2 |
| Shuddha Saveri | S R2 M1 P D2 |
| Abhogi | S R2 G2 M1 D2 |

Swaras outside the chosen raga are greyed out on the wheel.

### Tune to

- **Nearest swara**: the tuner judges you against whichever swara in the scale you are closest to.
- **A specific swara** (for example Pa): the tuner always judges you against that one, which is handy when tuning a single string or practising one note.

### The guidance banner

The large banner tells you what to do in words:

- **✓ In tune on Pa**: you are within 5 cents of the target.
- **↑ Go higher** (blue): you are flat, so tighten the string or sing up. It says *just slightly*, *a little* or *much* depending on how far off you are, and gives the exact number of cents.
- **↓ Go lower** (red): you are sharp, so loosen the string or sing down.

See an example in [images/tuner-guidance.png](images/tuner-guidance.png).

### Swara wheel

The 12 swarasthanas arranged in a circle, with Sa at the top. The swara you are hitting lights up, coloured green when in tune, blue when flat and red when sharp. Sa and Pa are highlighted in gold because they never change between ragas.

### Readout

- **Swara name** in your chosen language (Settings → Swara language).
- **Western note name** underneath (for example G♯3).
- **Frequency** in Hz.
- **Sthayi**: which octave you are in. Mandra is the lower octave, Madhya the middle and Tara the upper one.

### Cents gauge

A needle on a bar from 50 cents flat (left) to 50 cents sharp (right). The green zone in the middle is "in tune".

### Play Sa drone with tuner

Plays a steady Sa while the tuner runs, so you can hear the reference as you tune.

### Start tuner

Starts listening. The first time, your phone or browser will ask for microphone access. If you said no by mistake, see [Troubleshooting](#6-troubleshooting).

<br clear="right">

---

## 4. Settings tab

<img src="images/screenshots/settings.png" width="300" align="right" alt="Settings tab">

### Thaalam sound

| Setting | What it does |
|---|---|
| **Click sound** | The sound of each beat: **Woodblock**, **Beep**, **Clave**, **Soft drum** or **Silent** (visual only, for quiet practice or watching the hands). |
| **Click pitch** | Raises or lowers the click by up to 12 semitones (one octave) either way, so it does not clash with your shruti. |
| **Click volume** | Loudness of the clicks, separate from the tanpura volume. |
| **Accent the sam** | Makes the first beat of each cycle (the sam) a stronger, higher click, so you always know where the cycle starts. |
| **Click on finger counts** | When off, finger counts are silent and only claps and waves click, which is closer to how a thaalam is kept traditionally. |
| **Vibrate on beats (phones)** | The phone gives a short buzz on every beat and a longer one on sam. Works on Android, not on iPhones or laptops. |
| **Flash screen on sam** | Briefly flashes the screen on the first beat of every cycle. Handy on stage or with sound off. |

### Display

| Setting | What it does |
|---|---|
| **Swara language** | How swaras are written in the tuner: English (Sa Ri Ga), Tamil, Telugu, Kannada, Malayalam, Devanagari, or Western note names (C D E). |
| **Hand size** | Makes the hand animation smaller or larger (0.7× to 1.6×). |
| **Tuner reference A4** | The pitch the tuner treats as the note A above middle C. The standard is 440 Hz. Change it (430 to 450 Hz) only if your harmonium or ensemble is tuned to a different standard. This also shifts the tanpura. |
| **Keep screen on while playing** | Stops the screen from going dark while the thaalam, tanpura or tuner is running. |

### Install app

This button appears only in browsers that support installing (Chrome, Edge, Android). Tap it to add Thalam to your home screen or desktop as its own app.

<br clear="right">

---

## 5. Installing and using offline

**Android phone (APK).** Open the [latest release](https://github.com/Achyu249/thalam-app/releases/tag/latest) on your phone and download `Thalam.apk`. Open it, and when Android asks, allow installing apps from your browser or file manager. The APK is not on the Play Store, so Android shows a warning; that is normal for apps installed this way.

**Laptop or any phone (web app).** Open the web version (link in the [README](../README.md)) in Chrome or Edge and choose **Install** from the address bar or Settings → Install app. On an iPhone, open it in Safari, tap Share, then **Add to Home Screen**.

**Offline.** After the first time it loads, the web app keeps a copy of itself, so it works without internet. The APK always works offline.

---

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| No sound | Tap Start again (browsers need a tap before playing sound), check the phone is not on silent, and check Click volume / Volume. |
| Tuner says the microphone is blocked | Allow the microphone for Thalam in your phone's app settings, or click the lock icon in the browser's address bar and allow the microphone. |
| Tuner shows nothing | Make sure you opened the real app or web link, not a preview. Sing or play a steady, clear note close to the phone. |
| Clicks drift or stutter | Close other heavy apps. Keep screen on helps, because some phones slow apps down when the screen dims. |
| Changes in settings do not appear | Settings save instantly. If the web app looks outdated, reload it once while online. |

---

## Glossary

| Word | Meaning |
|---|---|
| **Thaalam (tala)** | The rhythmic cycle of a piece, kept with claps, waves and finger counts. |
| **Aksharam** | One beat of the thaalam. |
| **Avartanam** | One full cycle of the thaalam. |
| **Sam** | The first beat of the cycle, where everything comes together. |
| **Anga** | A part of a thaalam: laghu, drutam or anudrutam. |
| **Laghu (I)** | A clap followed by finger counts; its length depends on the jaathi. |
| **Drutam (O)** | A clap followed by a wave; 2 beats. |
| **Anudrutam (U)** | A single clap; 1 beat. |
| **Jaathi** | The number that sets a laghu's length: 3, 4, 5, 7 or 9. |
| **Suladi thaalams** | The classical system of 7 thaalams × 5 jaathis = 35 thaalams. |
| **Chapu** | Folk-derived thaalams counted in groups, such as Misra Chapu (3+2+2). |
| **Nadai (gati)** | How many pulses fit in one beat. |
| **Kalai** | How many beats each hand action is held for. |
| **BPM** | Beats per minute, the tempo. |
| **Tanpura** | A four-string drone instrument that sounds the shruti continuously. |
| **Shruti** | The tonic pitch (your Sa). |
| **Kattai** | The traditional number for a shruti, from harmonium keys (1 kattai = C). |
| **Jivari** | The buzzing brightness of a tanpura's tone. |
| **Swara / swarasthana** | A note of the scale (Sa Ri Ga Ma Pa Da Ni) and its exact position; there are 12 positions. |
| **Raga** | A melodic framework that uses a specific set of swaras. |
| **Sthayi** | Octave: mandra (low), madhya (middle), tara (high). |
| **Hz (hertz)** | Vibrations per second; a higher number is a higher pitch. |
| **Semitone** | The smallest step on a keyboard, one twelfth of an octave. |
| **Cent** | One hundredth of a semitone, used to measure how far off a note is. |
| **Flat / sharp** | Slightly too low / slightly too high. |
| **A4** | The note A above middle C, the reference for all tuning (440 Hz by default). |
| **Reverb** | Simulated room echo. |
| **APK** | The install file for an Android app. |
| **PWA (web app)** | A website that can be installed and used offline like an app. |
