# Manual: Digital Audio Peak Meters (dBFS)

This manual uses ASD-STE100 Simplified Technical English.

## Purpose

The page shows the sample peak level of two channels in dBFS, from -60 to 0.
A white line holds each peak and then falls.

## Before you start

- Use a current browser with Web Audio.
- For **Mic In**, open the page from `localhost` or HTTPS. Permit microphone access.

WARNING: The **LEVEL** slider changes the measured level of every source, also the microphone and a file. Its start value is -25 dB.

## Start

1. Open `/APK:Softapps/TEST/TEST.AUDIO.DbfsMeters/index.html` on a portal, or serve the folder.
2. Click the page. The browser then permits audio and the 1 kHz tone starts.

Before the first click, the page shows -25 on both channels. These numbers are placeholders, not measurements.

## The screen

![The meters with the 1 kHz tone](../%F0%9F%93%B8Shots/tone.png)

The picture shows the real page in headless Chrome after a press of the tone button. The right channel reads -140. This is the present behaviour of the code (see Limits).

| Part | Function |
|---|---|
| **∿ 1kHz Tone** | Internal sine source |
| **░ Pink Noise** | Internal stereo pink noise, a 4 s loop |
| **🎤 Mic In** | Browser microphone |
| **📁 Load Audio** | An audio or video file from your computer, in a loop |
| **LEVEL** | Gain before the meters, -60 to 0 dB |
| **↺** | Clears the held peaks |
| **×** | Does nothing |
| PEAK L, PEAK R | Peak of the newest block, in dBFS |

The page does not send sound to your loudspeakers.

## Operate

1. Select one source.
2. Set **LEVEL** to 0 dB to read a microphone or a file without attenuation.
3. Read the bar, the white hold line and the number.
4. Press **↺** to clear the hold lines.

## Troubleshooting

| Problem | Cause | Action |
|---|---|---|
| Right channel shows -140 with the tone or a mono microphone | A mono source reaches only the left analyser | Use Pink Noise or a stereo file to check the right bar |
| Microphone alert appears | Permission refused, or the page is not on HTTPS or localhost | Permit the microphone, then press **Mic In** again |
| A file reads low | **LEVEL** attenuates it | Set **LEVEL** to 0 |
| Nothing moves | No click yet, or JavaScript did not run | Click the page. Serve the folder over HTTP |

## Limits

- Sample peak only. There is no true-peak oversampling.
- A mono source drives only the left bar.
- The meter reads 512 samples for each screen frame, so some samples are not examined.
- The hold line falls 0.008 of full scale for each frame. The speed depends on the display rate.
