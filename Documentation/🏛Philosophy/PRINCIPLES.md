# Principles: Digital Audio Peak Meters (dBFS)

- **Measured from PCM.** Bars come from `getFloatTimeDomainData` (`js/app.js:229-235`). Exception: before the audio graph exists, the page shows the slider value as if it were a level (`js/app.js:226-227`).
- **Autonomous.** One page, one script, no dependency (`index.html`, `js/app.js`).
- **Same drawing as SPOG.** The palette and renderer are carried over from the SPOG scopes (`js/app.js:16-28`).
- **Nothing leaves the browser.** No fetch and no bus. A file or microphone stays local.
