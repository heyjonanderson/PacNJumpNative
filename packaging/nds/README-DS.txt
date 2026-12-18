Pac'N-Jump (native port) for the Nintendo DS

This has none of the original game's art or sound. The game data is cut down for the DS from your own copy
of the original Pac'N-Jump Android APK (com.namcobandaigames.pacnjump_and.apk).

Very little testing: this has only run in a PC test harness and has not been tried on a DS yet, so expect
rough edges. You need a DS, DS Lite or DSi with a flashcart that runs homebrew ROMs.

Making the game data (on a PC)
  The tools are in the repo (github.com/heyjonanderson/PacNJumpNative) and need Python 3 with numpy and
  Pillow, plus gcc and ffmpeg.
    python3 tools/make_pack.py your.apk
    python3 tools/make_ndspack.py pnj.pack -o pnj_ds.pack

Where things go
  Either copy pacnjump.nds and pnj_ds.pack to the same folder on the flashcart,
  or make one file that carries its own data and copy that:
    python3 tools/make_ndsrom.py pacnjump.nds pnj_ds.pack pacnjump_full.nds

Everything is on the touch screen. L + Select swaps the two screens.
