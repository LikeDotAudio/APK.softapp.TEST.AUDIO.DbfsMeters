# Contracts: TEST.AUDIO.DbfsMeters

## Launcher manifest (`display.json`)

| Field | Value |
|---|---|
| `name` | `Digital Audio Peak Meters (dBFS)` |
| `group` / `subGroup` | `Test & Measurement` / `Audio Scopes` |
| `app` | `APK:Softapps/TEST/TEST.AUDIO.DbfsMeters/index.html` |
| `topic` | `APK.audio/Test/DbfsMeters` |
| `autostart` | `false` |

WEB.OsApi in the monorepo reads it (`PODS/POD.THIN/WEB.OsApi/SRC/osapi/apps.py:83`, `:118`). The `topic` is a declaration only: the code holds no MQTT client.

## Browser inputs

| Input | Call | Where |
|---|---|---|
| Tone, 1000 Hz sine | `createOscillator` | `js/app.js:98-110` |
| Pink noise, 2 channels, 4 s | generated buffer | `js/app.js:112-143` |
| Microphone | `getUserMedia({audio: true})` | `js/app.js:145-160` |
| File (`audio/*`, `video/*`) | `createMediaElementSource` | `js/app.js:162-179`, `index.html:174` |

## Signal contract

| Rule | Value | Where |
|---|---|---|
| Gain | `10^(level/20)`, level -60..0, default -25 | `js/app.js:85`, `index.html:179` |
| Analysers | two, `fftSize` 1024 | `js/app.js:88-93` |
| Peak | `20*log10(max|x|)`, floor -140 dBFS | `js/app.js:208-215`, `:233-234` |
| Scale | -60..0 dBFS maps to 0..1 | `js/app.js:34` |
| Hold fall | 0.008 per frame | `js/app.js:35-36` |
| Colours | green, yellow at 0.7 (-18 dBFS), red at 0 | `js/app.js:51-54` |

The drawing function is `drawMetersReal(cv, dbL, dbR, peakState)` (`js/app.js:29`). It is not exported.

## Files and commands

`npm test` runs `test/smoke.test.mjs`: manifest fields and file presence only.

## What is not here

No HTTP route, port, environment variable, storage key, `postMessage`, MQTT traffic, shared contract from `/contracts`, or `describe()` call of the softapp SDK.

## External standards

dBFS as a sample-peak scale. The code claims no meter standard and keeps none (no IEC 60268-10 or -18 ballistics).

## Behaviour the other rows do not show

- The audio graph ends at the two analysers. It never connects to the speakers, so no source is audible (`js/app.js:87-93`).
- The level slider is the master gain of every source, the microphone and a file included, so it also moves their readings (`js/app.js:84-85`, `:191-197`).
- The first pointer press anywhere starts the tone (`js/app.js:246-248`). Before it, the meters show the slider level.
- A microphone refusal shows `alert("Microphone access unavailable: ...")`.
- **Reset Peaks** (`#btnReset`) zeroes the held peaks. `#btnClose` has no handler.
- Element ids the script needs: `meterCanvas`, `valL`, `valR`, `btnTone`, `btnPink`, `btnMic`, `fileIn`, `levelSlider`, `levelVal`, `btnReset` (`js/app.js:4-14`).
- The numeric peak readout floor is -140; the bar floor is -60.
- `package.json`: `test-audio-dbfsmeters`, `type: module`, no dependencies.

## Audit coverage

Line-by-line audit, 2026-12-24.

Files read: `index.html`, `js/app.js`, `display.json`, `package.json`, `test/smoke.test.mjs`, `README.md`.

First-party files not read: none. The repository holds no vendored code. Other `Documentation/` pages are not part of this audit.
