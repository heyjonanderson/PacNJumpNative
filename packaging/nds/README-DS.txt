Pac'N-Jump (native port) for the Nintendo DS

This has no in-game assets in it, only the icon (from art by BetterWinds). The game data is cut
down for the DS from your own copy of the original Pac'N-Jump Android APK (com.namcobandaigames.pacnjump_and.apk).

Very little testing: this has only run in a PC test harness and has not been tried on a DS yet, so expect
rough edges. You need a DS, DS Lite or DSi with a flashcart that runs homebrew ROMs.

The easy way (on a computer)
  1. Open https://heyjonanderson.github.io/PacNJumpNative/#ds , pick Nintendo DS, and drop your APK on the page.
  2. Download pacnjump_full.nds. It is the game with your data inside, so you do not need the ROM in this zip.
  3. Copy it to the flashcart's SD card: the top folder, or /pacnjump, /nds, /roms, /games or /homebrew.

By hand, without the page
  1. Get the repo: github.com/heyjonanderson/PacNJumpNative (Code > Download ZIP), unzip it, and open a terminal
     in that folder. You need Python 3 and ffmpeg, plus: pip install numpy pillow
  2. python3 tools/make_pack.py your.apk
     python3 tools/make_ndspack.py pnj.pack -o pnj_ds.pack
  3. Copy pacnjump.nds and pnj_ds.pack to the same folder on the flashcart's SD card. The game also looks for
     pnj_ds.pack in /pacnjump/ and at the top of the card. Or make one file:
       python3 tools/make_ndsrom.py pacnjump.nds pnj_ds.pack pacnjump_full.nds

Then start the ROM from the flashcart menu. Everything is on the touch screen. L + Select swaps the two screens.
Scores and settings are saved in the folder the data was found in.
