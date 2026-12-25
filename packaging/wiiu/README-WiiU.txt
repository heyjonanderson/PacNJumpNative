Pac'N-Jump (native port) for the Wii U

This has no in-game assets in it, only the icon and splash art (by BetterWinds). It builds
the rest from your own copy of the original Pac'N-Jump Android APK (com.namcobandaigames.pacnjump_and.apk).

You need a Wii U with Aroma. Basically untested: it has never run on a console, so expect rough edges.

The easy way (on a computer)
  1. Open https://heyjonanderson.github.io/PacNJumpNative/#wiiu , pick Wii U, and drop your APK on the page.
  2. Download pacnjump-wiiu.zip, unzip it, and copy pacnjump.wuhb and the pnj folder into sd:/wiiu/apps/.

By hand, with the wuhb in this zip
  1. pacnjump.wuhb  Copy it to sd:/wiiu/apps/ on the SD card.
  2. pnj.pack       The Wii U cannot import an APK, so make this on a PC: run the Windows, macOS or Linux build of
                    Pac'N-Jump and drop your APK on its window (or run it with --import your.apk). That writes
                    pnj.pack next to the program. Make the folder sd:/wiiu/apps/pnj/ and copy pnj.pack into it.

Then start Pac'N-Jump from the Aroma menu.

Your settings and scores (pnj.sav) are kept next to pnj.pack.
The TV and the GamePad show the same picture. The GamePad touch screen works like a phone screen.
Controls: D-pad or left stick to steer, A to confirm, B to go back, Plus to pause.
Tilt: turn TILT on in Options > Controls to steer by tilting the GamePad. TILT FLIPPED reverses it.
