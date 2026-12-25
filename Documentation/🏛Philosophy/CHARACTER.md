# Character: TEST.AUDIO.DbfsMeters

A small meter that wants to match its parent exactly, and to work with no help from anyone.

## Voice

- "Replicates SPOG drawMetersReal from scopes-audio.ts with full standalone Web Audio API." (`js/app.js:2`)
- "── Exact Rendering Engine from scopes-audio.ts ──" (`js/app.js:26`)
- To a user with no microphone: "Microphone access unavailable: " and the browser's reason (`js/app.js:158`)

## Odd choices

- The palette names are SPOG's own (`green44`, `yellow56`, `red62`, `sky84`), so the two can be compared line by line (`js/app.js:17-24`).
- The page waits for a first click to start the tone (`js/app.js:246-248`), because browsers hold audio until a gesture.
- It never connects to the loudspeaker. It is a meter, and it is silent.

## Scars

The history is three commits: scaffold, full implementation, one housekeeping push. The first scaffold drew a simulated signal; the second commit replaced it with real Web Audio.
