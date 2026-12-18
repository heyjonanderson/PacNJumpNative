Pac'N-Jump (native port) for the Nintendo DS

This has none of the original game's art or sound. The game data is cut down for the DS from your own copy
of the original Pac'N-Jump Android APK (com.namcobandaigames.pacnjump_and.apk).

Very little testing: this has only run in a PC test harness and has not been tried on a DS yet, so expect
rough edges. You need a DS, DS Lite or DSi with a flashcart that runs homebrew ROMs.

Making the game data (on a PC)
  The DS cannot read an APK, so make the data on a PC first.
  1. Get the repo: github.com/heyjonanderson/PacNJumpNative (Code > Download ZIP), unzip it, and open a terminal
     in that folder. You need Python 3, gcc and ffmpeg, plus: pip install numpy pillow
  2. python3 tools/make_pack.py your.apk
     python3 tools/make_ndspack.py pnj.pack -o pnj_ds.pack

Where things go (pick one)
  A. Copy pacnjump.nds and pnj_ds.pack to the same folder on the flashcart's SD card. The game also looks for
     pnj_ds.pack in /pacnjump/ and at the top of the card.
  B. Make one file that carries its own data, and copy that:
       python3 tools/make_ndsrom.py pacnjump.nds pnj_ds.pack pacnjump_full.nds
     Put it in the top folder, or in /pacnjump, /nds, /roms, /games or /homebrew.

Then start the ROM from the flashcart menu. Everything is on the touch screen. L + Select swaps the two screens.
Scores and settings are saved in the folder the data was found in.
