# Toca la tecla 🎹

A piano practice web app for a 4-year-old. The key to play lights up on a screen keyboard and the app
**waits** until she presses it on the real piano (Casio Privia PX-770 over USB-MIDI). It's "the video,
but it waits for me". The full brief is in [CLAUDE.md](CLAUDE.md).

**Live:** https://marioney.github.io/EmiPiano/ · **Tests:** https://marioney.github.io/EmiPiano/tests/

## Using it

- **Android tablet/phone:** connect the piano with a USB A-B cable + OTG adapter, open the link in
  **Chrome**, allow MIDI, then *⋮ → Add to home screen / Install*. It then opens fullscreen and works offline.
- **Computer:** Chrome or Edge, piano over USB. Without a piano you can tap the screen keys or use the
  computer keyboard (`A S D F G H J K L ; '` = Do Re Mi Fa Sol La Si Do Re Mi Fa from middle C,
  `Z X C V B N M` = the octave below).
- **No cable? Use the microphone:** in the adult settings tick *Escuchar el piano con el micrófono*
  and allow the mic. Put the tablet near the piano, then play a key and check that its name appears
  next to *Oigo*. If it misses notes, raise the sensitivity; if it reacts to noise, lower it. It works
  with an acoustic piano too. Expect it to be a little slower and less precise than the cable.
- **iPad/iPhone:** no Web MIDI in any iOS browser, so use the microphone or touch the screen.
- **Adult settings:** hold the ⚙ on the home screen for 2 seconds. It shows MIDI status, Escuchar
  tempo, whether long notes must be held, hint delay, microphone and reset stars.

## Files

| Path | What |
| --- | --- |
| `index.html`, `css/app.css` | Screens: song cards, play view, star screen, adult panel |
| `js/logic.js` | Pure game logic (wait mode, anti-mash, long-note hold, hint, Escuchar timeline). No DOM |
| `js/app.js` | Drawing, MIDI/touch/keyboard input, Escuchar playback, settings, stars |
| `js/pitch.js`, `js/mic.js` | Microphone mode: pitch detection (McLeod method) and a tracker that turns sound into note-on/off |
| `js/synth.js` | Web Audio piano sound, ported from `reference/make_video.py` |
| `data/songs.json` | The 8 songs (card order and difficulty live in `CATALOG` in `logic.js`) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline install. **Bump `VERSION` in `sw.js` on every deploy** |
| `tests/` | Logic tests: open `tests/index.html` in a browser, or `node tests/run-node.mjs` |

## Run locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. Web MIDI is allowed on localhost. The service worker is skipped on
localhost so edits show up straight away.

## Android app later

Android's WebView has **no Web MIDI**, so a plain Capacitor/WebView wrapper would lose the piano. The
route that keeps MIDI is a **Trusted Web Activity** (Bubblewrap / PWABuilder), which runs this same
site inside Chrome. Capacitor would need a native MIDI plugin.
