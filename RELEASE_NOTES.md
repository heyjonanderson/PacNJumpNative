# Pac'N-Jump native 0.9.4 (preliminary)

**This is a hotfix, and still a preliminary release.** If you have an earlier Linux version, or the DS or Wii U version of 0.9.2, replace it with this one. The Nintendo DS version, the Wii U version, and the iPhone and iPad browser build are basically untested. The DS and Wii U builds have never run on a console, and the browser build has never run on an iPhone. Expect rough edges, and please report what you find.

A port of Pac'N-Jump (Namco, 2011), a mobile game that was pulled from the Android and iOS app stores. Portable C99 core with an SDL3 shell. All 8 stages, menus, help and achievements are in.

The release has none of the original game's art, sound or level data. You bring your own copy of the original Android APK (`com.namcobandaigames.pacnjump_and.apk`) and the game builds its data file from it, on the device or in your browser. If you misplaced your APK, someone on the INTERNET may have ARCHIVED it.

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

## What is new in 0.9.4

- Linux: it now starts on older systems, from about 2022 on. Every earlier Linux download needed the newest distros (glibc 2.43) and would not start on anything else, which likely includes the Steam Deck.
- Nothing else changed. If you have 0.9.3 on another platform, you do not need this one.

## What was new in 0.9.3

- One build page for Android, the browser, DS, Wii U, and Dreamcast. Pick a version, drop your APK on it, and download the result. The DS and Wii U versions no longer need a PC program or any Python tools.
- DS: the stylus works, the stage music comes back after a power-up instead of the jingle looping, pausing silences the music, the two screens should no longer flicker or trade halves, and closing the lid sleeps the console.
- Wii U: the picture is no longer stretched, the Quit buttons work, and you can steer by tilting the GamePad (Options > Controls > TILT). If it steers backwards, use TILT FLIPPED.
- iPhone and iPad: the setup steps now put Add to Home Screen first, because the Home Screen app does not share data with Safari. Sound starts more reliably, and the screen stays on while you play.
- Menus no longer freeze after you leave the app and come back.
- Windows: dropping your APK on a game that already has its data works.
- The save file is only written when something changed.

## What was new in 0.9.2

- Wii U port (Aroma). The TV and the GamePad show the same picture, and the GamePad touch screen works like a phone screen.
- Nintendo DS port. Every menu control is on the touch screen, L + Select swaps the two screens, and a one-file ROM can carry its own game data. The download is the ROM only. The game data has to be cut down from your APK with a few Python tools, and the zip's txt walks through it.
- Play in a browser, including on iPhone and iPad. The play page builds the game data from your APK, keeps it in the browser, and runs the same game as the other versions. Sound resumes after the page was in the background, and the iPhone silent switch does not mute it.
- Closer to the original on the title screen and in the air. The title is silent until you tap, then the menu music starts. Each letter of the logo chomps as it lands. Ring platforms point outward from the ring, and every spinning sprite now turns the way it does in the original.
- Tilt steering on Android and Vita (Options > Controls > TILT). It follows the screen when it is rotated.
- The stage music now carries on after a power-up and after you pause, instead of starting over.
- 3DS builds again after the sound library's upstream history was rewritten. The game itself is unchanged.

## Known limits

- Analog sticks are read as a digital direction. True analog control is planned for every version.
- The Windows exe is unsigned, so SmartScreen may warn the first time. macOS needs the Open Anyway step on first launch.
- The Help pages come from the original game, so they describe its phone controls (touch and tilt), including on the Dreamcast.
- RecompLauncher support is new. It has not been tested in the launcher yet.
- The 0.9.3 fixes were made by checking the code and in PC tests, not on the consoles. Tilt steering, the Wii U port, the DS port, and the browser build on an iPhone have not been tried on real hardware yet.
- Platforms marked untested above should work, but nobody has tried them. Reports are welcome.

