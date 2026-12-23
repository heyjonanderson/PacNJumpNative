# Pac'N-Jump test list

What stands between here and a public release. A tick means it passed. This is a copy of the checklist as of 2026-12-22. Update it in a pull request as things get tested.

Vita, 3DS and Dreamcast were tested for 0.9.0 and 0.9.1, so those checks are not repeated here. 0.9.2 is a preliminary release: DS, Wii U and iPhone are basically untested. Future platforms are in the README roadmap.

**25 of 100 done, 0 problems.**

## New build page (next)

One page with a version picker. It is on the next branch, so test these after it is merged to main.

- [ ] Android: the APK from the new page installs and plays
- [ ] DS: pacnjump_full.nds downloaded from the page boots on the flashcart and plays with sound
- [ ] Wii U: the zip from the page, both items copied into wiiu/apps/, launches and finds its data
- [ ] iPhone: pick the browser option, choose the APK, and it lands in the player and imports
- [ ] Dreamcast: a CDI from the new page boots _(optional)_

## Nintendo DS (0.9.2)

Get pacnjump.nds from the DS zip on the release page. Make pnj_ds.pack on a PC from your APK: tools/make_pack.py, then tools/make_ndspack.py. Put the ROM and pnj_ds.pack in one folder, or make a one-file ROM with tools/make_ndsrom.py. Nothing here has run on a real DS yet, so this is the first real test of the port.

- [ ] The DS zip on the release page holds pacnjump.nds and README-DS.txt, and the steps in the txt work as written
- [ ] One-file ROM boots from the flashcart and finds its own data with nothing else on the card
- [ ] Flashcart ROM with pnj_ds.pack beside it boots too
- [ ] Tap with the stylus: it registers, and every menu control is reachable on the lower screen: main menu, stage select arrows, Options pages, Pause
- [ ] LOADING shows when the stage changes, the wait is short, and the stage starts clean
- [ ] Help pages are readable at the new text size
- [ ] L + Select swaps the screens and the stylus still lands where you tap
- [ ] Play a stage: no flicker, neither screen shows the other half, frame rate holds, no white edges on sprites, glow sprites look right
- [ ] Music, effects and the power-up jingle play, and the stage music carries on (not the jingle) after a power-up. Pausing silences it
- [ ] Close the lid mid-stage: it sleeps, and opening it comes back paused
- [ ] Scores and settings are still there after a power-off

## Wii U (0.9.2)

Unzip the Wii U zip from the release page. pacnjump.wuhb goes in sd:/wiiu/apps/, pnj.pack in sd:/wiiu/apps/pnj/ (make the pack with the desktop app's import). Nothing here has run on a console yet. If it says GAME DATA NOT FOUND, note the path it prints.

- [ ] The Wii U zip holds pacnjump.wuhb and README-WiiU.txt, and the steps in the txt work as written
- [ ] Icon and splash show in the Aroma menu and the game launches
- [ ] Finds pnj.pack in sd:/wiiu/apps/pnj/ without a GAME DATA NOT FOUND screen
- [ ] GamePad: D-pad and left stick steer, A confirms, B goes back, Plus pauses
- [ ] GamePad touch taps the menus and steers in play, and lands where you touch
- [ ] TV and GamePad both show the field, nothing stretched or cut off
- [ ] Music, effects and the power-up jingle play
- [ ] Settings and scores are still there after quitting and relaunching
- [ ] Quit in the main and pause menus, and the Home button, all return to the Wii U menu cleanly
- [ ] Pro Controller or a Wii Remote, if you have one _(optional)_

## Tilt steering (0.9.2)

Options > Controls > TILT. The values came from the original APK. It has only run on a PC with faked readings.

- [ ] LG G8: tilting steers, the TILT button turns it on and off, and the setting persists
- [ ] LG G8: the dead zone and sensitivity feel like the original
- [ ] Vita: tilting steers and the setting persists
- [ ] Vita in TATE mode: tilt follows the rotated screen
- [ ] Wii U: with TILT on, tilting the GamePad steers. If it steers backwards, TILT FLIPPED fixes it, and tell me so I change the default

## Music and 3DS audio (0.9.2)

Stage music picks up where it left off after a power-up and after a pause. The 3DS build now pins a newer OpenDSP.

- [ ] Desktop: stage music carries on after the power-up jingle instead of restarting
- [ ] Desktop: pause and unpause resumes the music from the same place
- [ ] Desktop: pause, then die: the music starts over
- [ ] 3DS: the next build installs, plays with sound, and pause and power-up resume the music

## Matches the original (0.9.2) (desktop, Android, web)

From a tester's YouTube comment. Compare against the original game on the LG G8 if you still have it installed. The fixes are in every build, so any one will do.

- [ ] The title screen is silent until you tap. The first tap plays the decide sound and starts the menu music, and the music stays on in the menus
- [ ] As each letter of the logo lands on the title screen there is a short chomp, 11 in all (10 letters and the TM)
- [ ] Ring platforms (the circles of platforms that orbit higher up) point outward from the middle of the ring, not sideways. Check a few stages
- [ ] Spinning things turn the way they do in the original: enemies that spin, pickups, the title bird
- [ ] Landing on a platform plays the jump sound every time, and Mappy platforms add the second sound
- [ ] Ring platforms still hold you up where they are drawn (the collision was left alone on purpose, so tell me if you fall through or stand on air)

## Browser build (iPhone and iPad) (0.9.2)

The play page, heyjonanderson.github.io/PacNJumpNative/play.html. It has never run on an iPhone. Use Safari, then try Add to Home Screen.

- [ ] Pick the APK from Files or AirDrop: the pack builds on the phone, the log shows, and Play appears
- [ ] Tap Play: the game fills the screen, touch steers, and the menus respond to taps
- [ ] One tap on Play turns sound on and it stays on
- [ ] With the ringer switch on silent, the game still has sound
- [ ] Switch to another app, come back, and the sound resumes, or comes back after one tap
- [ ] Add to Home Screen first, then choose the APK inside it: it opens fullscreen, works with no connection, and still has the game data after a few days
- [ ] Options > Controls > TILT asks for motion permission, and tilting steers
- [ ] Desktop browser: keyboard and a game controller work _(optional)_

## Gate for 0.9.2 (release)

A preliminary release. Everything on main is built and green. Tag v0.9.2 on main, and the release jobs attach the files.

- [x] Every CI workflow is green on main (Desktop, 3DS, Vita, DS, Dreamcast, Pages). WiiU runs on next, which is the same commit _(Claude)_ Note: Desktop, 3DS, Vita, Dreamcast and Pages green on main 25709de. DS and WiiU green on next, same commit. 21867d5 (roadmap row) is README-only, so no workflow ran.
- [ ] Read RELEASE_NOTES.md once: the preliminary line, the DS, Wii U and iPhone caveats, and the table links _(Jon)_
- [ ] The live site, its Android APK builder, and play.html all load after the main deploy _(Jon)_
- [x] Tag v0.9.2 on main _(Jon)_ Note: v0.9.2 on 4acd313
- [x] The release page has seven files: Windows, macOS, Linux, 3DS, Vita, Wii U and DS _(Jon)_
- [x] The release jobs' game-data checks passed on every file _(Claude)_ Note: Release jobs green for v0.9.2
- [ ] Download the Windows zip from the release page into a fresh folder and play a stage _(Jon)_
- [ ] Send the desktop builds and the web link to a few friends and collect what breaks _(Jon)_

## Windows (desktop)

- [x] Fresh start with no pack: drag the APK on, progress loader shows, game starts, jingle plays
- [x] Options hub: Sound, Video and Controls all open and Back returns to the hub
- [x] Sound: music and SFX toggles and volume work, and persist after a restart
- [x] Video > FULLSCREEN goes fullscreen and comes back with no repaint glitch
- [x] Video > SCREEN and SCALE apply and persist
- [x] Controls: TOUCH UI auto/on/off, pad row, SNAPPY, KEYS rebinding (Esc cancels a rebind)
- [x] Save file and pnj.pack sit next to the exe

## Android (LG G8)

Build the APK on the live site. It has no game data, so pick your own APK in the app.

- [x] Build the APK on the live site, install it, and play it
- [x] Launches, portrait stays locked, tapping opens the file picker
- [x] Import from the picker works, and opening an .apk with the app (VIEW intent) works
- [x] Touch controls, pause, and the back button behave
- [x] Audio works and survives app switching and resume
- [x] Options hub shows only Sound and Controls, nothing clipped
- [x] No crash after import, rotation, or lock and unlock
- [ ] Bluetooth pad, if you have one _(optional)_

## Mac (desktop)

- [ ] Universal ad-hoc build opens through the Open Anyway steps in System Settings > Privacy & Security (right-click > Open no longer works on macOS 15 and later) Note: retest with the Open Anyway steps
- [x] Data goes to the per-user folder and import works
- [x] Fullscreen, audio, and the jingle (native AAC decode)
- [ ] HDR on an HDR-capable display (Metal) _(optional)_

## HDR (desktop)

Your HDR OLED. The main checks passed.

- [x] Video > HDR toggles on and off live with no restart, status line shows ACTIVE with your peak, setting persists
- [x] Menus look normal, glow only shows in gameplay (Pac-Man trail, ghost glow)
- [x] Stage background is not boosted
- [x] Tate orientation plus HDR
- [x] Non-HDR display says SDR OUTPUT or NO HDR DISPLAY FOUND and nothing breaks
- [ ] Flip HDR in Windows Settings while running, and drag the window to a non-HDR monitor _(optional)_

## ROG Ally (desktop)

The original Ally. Its panel has no HDR, so the SDR fallback is covered above.

- [ ] Gamepad menus and gameplay. Face buttons are positional now, so check confirm and cancel feel right
- [ ] Fullscreen toggle works
- [ ] Touchscreen with TOUCH UI on auto
- [ ] Controller hot-plug

## Steam Deck (a friend)

Not a release blocker. Uses the Linux tar.gz. In Desktop Mode, drop the APK on the window (or run it with --import) so the pack sits next to the program. Then add it to Steam as a non-Steam game for Game Mode.

- [ ] Desktop Mode: the tar.gz launches, dropping the APK imports, and the jingle plays
- [ ] Added as a non-Steam game: Game Mode launches it fullscreen on its own and finds the pack
- [ ] Deck buttons: D-pad and stick steer, A confirms, B goes back, Start pauses, menu highlight follows the pad
- [ ] Touchscreen steers in play and taps menus, with TOUCH UI on auto
- [ ] Video > SCALE: INT SCALE keeps the dots sharp at 1280x800 with bars on the sides
- [ ] Music and effects play, and survive suspend and resume
- [ ] Quit from the title screen returns to Game Mode cleanly
- [ ] Deck OLED only: Video > HDR status line is sensible and nothing looks washed out _(optional)_

## Linux desktop (a friend)

No Linux machine on the desk, and CI only proves it builds. Hand the tar.gz to someone running Linux, or try WSL2 with WSLg (launch and audio only).

- [ ] Launches on X11 or Wayland, audio works, dropping the APK imports
- [ ] Fullscreen toggle in a real window manager

## Get the Windows exe signed (later)

SignPath Foundation turned the first application down. Pick this up once the project has some traction. Until then the exe ships unsigned and the README says so.

- [ ] Reapply to SignPath Foundation (or look at another route) once there are users, stars or downloads to point at _(Jon)_
- [ ] Wire the signing step into the Windows build so the release zip holds the signed exe _(Claude)_
- [ ] Check the exe: Properties > Digital Signatures, Defender stays quiet, VirusTotal is clean _(Jon)_
- [ ] Optional: report the old unsigned zips to Microsoft as false positives (needs your Microsoft account) _(Jon)_
