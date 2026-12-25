# Pac'N-Jump native 0.9.5 (preliminary)

**This is still a preliminary release.** If you have a Linux version from before 0.9.4, or the DS or Wii U version of 0.9.2, replace it with this one. The Nintendo DS version, the Wii U version, and the iPhone and iPad browser build are basically untested. The DS and Wii U builds have never run on a console, and the browser build has never run on an iPhone. Expect rough edges, and please report what you find.

A port of Pac'N-Jump (Namco, 2011), a mobile game that was pulled from the Android and iOS app stores. Portable C99 core with an SDL3 shell. All 8 stages, menus, help and achievements are in.

The release has no in-game assets in it: no levels, sprites, sound, or music. The one exception is the icon and splash screen art, which uses the game's icon and title logo. You bring your own copy of the original Android APK (`com.namcobandaigames.pacnjump_and.apk`) and the game builds its data file from it, on the device or in your browser. If you misplaced your APK, someone on the INTERNET may have ARCHIVED it.

## Platforms

| Platform | How you get it | Tested |
| --- | --- | --- |
| Android | Build an APK in your browser at the project page, or import on the phone https://heyjonanderson.github.io/PacNJumpNative/ | Tested on an old LG G8 |
| Windows, macOS, Linux | Download below, drag your APK onto the game window | Built by CI. Tested on Windows w/ HDR, MacOS, and Linux VM. Steam Deck untested |
| Nintendo 3DS | Download the 3DS zip below, copy the `.cia` inside to your SD card, and install it with FBI. Copy your APK to the SD card `SD:/3ds/pacnjump/` and it imports on the console on load | Tested on Azahar and New 3DS XL, with stereo 3D. Original 3DS and 2DS untested |
| Wii U | Pick Wii U on the project page and drop your APK on it. Unzip the download and copy both items into `sd:/wiiu/apps/`, then run it from Aroma https://heyjonanderson.github.io/PacNJumpNative/#wiiu | Basically untested. Built by CI, never run on a console |
| iPhone, iPad, any browser | Open the play page https://heyjonanderson.github.io/PacNJumpNative/play.html and choose your APK. On an iPhone or iPad, add the page to your Home Screen first and choose the APK in there | Basically untested on iPhone and iPad. Built by CI and tried in desktop browsers only |
| Nintendo DS | Pick Nintendo DS on the project page, drop your APK on it, and copy the `.nds` it makes to your flashcart https://heyjonanderson.github.io/PacNJumpNative/#ds | Basically untested. Built by CI and run in a PC test harness only, never on a DS |
| Sega Dreamcast | Pick Sega Dreamcast on the project page and drop your APK on it to get a CDI https://heyjonanderson.github.io/PacNJumpNative/#dreamcast | Real console with MODE, progressive and interlaced video on CRTs. VMU saves work. Burned discs and PAL consoles untested |
| PS Vita | Download the Vita zip below, install the `.vpk` inside with VitaShell, then copy your APK into `ux0:data/jon/pnj/` | Vita3K, Real Vita |

## What is new in 0.9.5

- New LiveArea art on the Vita, made by [BetterWinds](https://github.com/BetterWinds). Thank you!
- The same art is now the splash screen and icon on the Wii U, the banner and icon on the 3DS, the icon on the DS, and the Home Screen icon for the browser version.

## Known limits

- Analog sticks are read as a digital direction. True analog control is planned for every version.
- The Windows exe is unsigned, so SmartScreen may warn the first time. macOS needs the Open Anyway step on first launch.
- The Help pages come from the original game, so they describe its phone controls (touch and tilt), including on the Dreamcast.
- RecompLauncher support is new. It has not been tested in the launcher yet.
- The 0.9.3 fixes were made by checking the code and in PC tests, not on the consoles. Tilt steering, the Wii U port, the DS port, and the browser build on an iPhone have not been tried on real hardware yet.
- Platforms marked untested above should work, but nobody has tried them. Reports are welcome.

