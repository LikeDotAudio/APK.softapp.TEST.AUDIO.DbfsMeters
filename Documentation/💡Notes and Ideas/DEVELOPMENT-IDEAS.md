# Development ideas: TEST.AUDIO.DbfsMeters

Visible in the code and history. Not a plan; roadmap items live only in the monorepo's root `roadmap.htm`.

- **One instrument, one repo.** Split from SPOG's `meter-input` bench so a meter can be a tile on its own.
- **Parity with the parent.** The renderer and palette are copied deliberately, so a fix in one can be read across.
- **A reserved topic.** `APK.audio/Test/DbfsMeters` in `display.json` suggests level telemetry on the bus. No code sends it.
- **Mono and level handling.** The splitter and the always-on gain stage are the two places where a generator-style design meets real inputs: a measurement path without gain, and up-mixing of mono, would change what the numbers mean.
