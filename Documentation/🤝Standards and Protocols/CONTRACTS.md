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
| Tone, 1000 Hz sine | `createOscillator` | `js/app.js:99-108` |
| Pink noise, 2 channels, 4 s | generated buffer | `js/app.js:112-141` |
| Microphone | `getUserMedia({audio: true})` | `js/app.js:146-160` |
| File (`audio/*`, `video/*`) | `createMediaElementSource` | `js/app.js:162-178`, `index.html:174` |

## Signal contract

| Rule | Value | Where |
|---|---|---|
| Gain | `10^(level/20)`, level -60..0, default -25 | `js/app.js:85`, `index.html:179` |
| Analysers | two, `fftSize` 1024 | `js/app.js:88-93` |
| Peak | `20*log10(max|x|)`, floor -140 dBFS | `js/app.js:208-215`, `:233-234` |
| Scale | -60..0 dBFS maps to 0..1 | `js/app.js:34` |
| Hold fall | 0.008 per frame | `js/app.js:35-36` |
| Colours | green, yellow at 0.7 (-18 dBFS), red at 0 | `js/app.js:49-57` |

The drawing function is `drawMetersReal(cv, dbL, dbR, peakState)` (`js/app.js:29`). It is not exported.

## Files and commands

`npm test` runs `test/smoke.test.mjs`: manifest fields and file presence only.

## What is not here

No HTTP route, port, environment variable, storage key, `postMessage`, MQTT traffic, shared contract from `/contracts`, or `describe()` call of the softapp SDK.

## External standards

dBFS as a sample-peak scale. The code claims no meter standard and keeps none (no IEC 60268-10 or -18 ballistics).
