# Licensing notice

Umbra is a mix of **our own code** and **other people's projects**. Each part keeps its own licence.

## 1. Ours: GNU GPL version 2 or later

Covered by [LICENSE](LICENSE) (marked with a header in the file where a header is possible):

- `umbra-android/`: the standalone Android client (Kotlin / Compose, uses TDLib)
- `plugins-shim/`: the Python layer that runs exteraGram-style plugins
- `scripts/`: branding and build helper scripts
- `iso/`: scripts and the first-boot server of the Umbra ISO
- `.github/workflows/`: the CI workflows
- `branding/`: the Umbra logo and icons
- Our original new files that the patches add, such as `UmbraBanners.swift`, `UmbraPoppies.swift`, `UmbraPoppies.java` and `KeepKicked.java`. These are ours, **but see section 2 below.**

"Or later" matters: tweb is GPL v3, and code limited to GPL v2 only could not be combined with it.

## 2. Our code inside other projects

The `patches/` files and the files our CI adds to Ghostgram, Nekogram and tweb become part of those works when they are built. The combined build follows the licence of the whole: GPL v2 or later for the iOS and Android apps, GPL v3 for builds that contain tweb. Hunks of a patch that edit an existing upstream file stay under that file's licence.

## 3. Not ours, and not stored in this repository

CI downloads these at build time. They keep their original licences, and nothing in our LICENSE changes that:

| Project | Used for | Licence |
|---|---|---|
| Ghostgram (fork of Telegram-iOS) | iOS app base | GPL v2 |
| Nekogram (fork of Telegram for Android) | Android interface base | GPL v2 |
| tweb (Telegram Web K) | the web client inside the ISO | GPL v3 |
| TDLib | Telegram library of the standalone Android client | Boost Software License 1.0 |
| Python-Apple-support, CPython | Python inside the iOS app | BSD-style / PSF |
| Chaquopy | Python inside the Android app | MIT |
| Alpine Linux and its packages (Chromium, cage, Mesa, ...) | the ISO | each package's own licence |

Not affiliated with Telegram. Use your own `api_id` / `api_hash` from my.telegram.org.
