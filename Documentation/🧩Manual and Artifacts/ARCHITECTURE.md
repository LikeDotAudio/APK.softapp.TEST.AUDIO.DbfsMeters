# Architecture: Digital Audio Peak Meters (dBFS)

One static page. Canvas 2D only; no WebGL, no build, no server part.

## Audio graph

`source → masterGain → ChannelSplitter(2) → analyserL / analyserR` (`js/app.js:79-97`). The graph has no connection to the output device.

Each source function stops the previous source, builds its own and marks its button (`setTone`, `setPinkNoise`, `setMic`, the file handler).

## Frame loop

`loop()` reads 512 samples from each analyser, takes the peak, draws the two bars and writes the numbers (`js/app.js:225-242`). `resize()` matches the canvas to its box and the device pixel ratio.
