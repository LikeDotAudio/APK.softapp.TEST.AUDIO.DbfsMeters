// TEST.AUDIO.DbfsMeters — Standalone Digital Audio Peak-Hold Meters (dBFS)
// Replicates SPOG drawMetersReal from scopes-audio.ts with full standalone Web Audio API.

const canvas = document.getElementById('meterCanvas');
const ctx = canvas.getContext('2d');
const valL = document.getElementById('valL');
const valR = document.getElementById('valR');
const btnTone = document.getElementById('btnTone');
const btnPink = document.getElementById('btnPink');
const btnMic = document.getElementById('btnMic');
const fileIn = document.getElementById('fileIn');
const levelSlider = document.getElementById('levelSlider');
const levelVal = document.getElementById('levelVal');
const btnReset = document.getElementById('btnReset');

// ── Palette Constants (from SPOG domain/palette.ts) ──
const PAL = {
  blue09: '#0c1322',   // Meter well background
  green44: '#19c54b',  // Bottom normal zone (< -18 dBFS)
  yellow56: '#e6e23a', // Intermediate headroom zone (-18 to -3 dBFS)
  red62: '#ff3b3b',    // Top overload zone (-3 to 0 dBFS)
  white: '#ffffff',    // Floating peak indicator line
  sky84: '#bcd3ee',    // Readout label typography
};

// ── Exact Rendering Engine from scopes-audio.ts ──
const peak = { l: 0, r: 0 };

function drawMetersReal(cv, dbL, dbR, peakState) {
  const W = cv.width, H = cv.height;
  if (W < 8 || H < 8) return;
  ctx.clearRect(0, 0, W, H);

  const norm = (db) => Math.max(0, Math.min(1, (db + 60) / 60));
  peakState.l = Math.max(norm(dbL), peakState.l - 0.008);
  peakState.r = Math.max(norm(dbR), peakState.r - 0.008);

  const bars = [
    [norm(dbL), peakState.l, dbL, 'L'],
    [norm(dbR), peakState.r, dbR, 'R'],
  ];

  bars.forEach((m, i) => {
    const bw = W / 2 - 14, x = i * (W / 2) + 8;

    // Dark well
    ctx.fillStyle = PAL.blue09;
    ctx.fillRect(x, 8, bw, H - 30);

    // Gradient bar
    const g = ctx.createLinearGradient(0, H - 22, 0, 8);
    g.addColorStop(0, PAL.green44);
    g.addColorStop(0.7, PAL.yellow56);
    g.addColorStop(1, PAL.red62);

    ctx.fillStyle = g;
    ctx.fillRect(x, 8 + (H - 30) * (1 - m[0]), bw, (H - 30) * m[0]);

    // White floating peak indicator
    ctx.fillStyle = PAL.white;
    ctx.fillRect(x, 8 + (H - 30) * (1 - m[1]), bw, 2);

    // Channel label and dBFS numeric display
    ctx.fillStyle = PAL.sky84;
    ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Courier New", monospace';
    const textVal = isFinite(m[2]) ? m[2].toFixed(0) : '-140';
    ctx.fillText(`${m[3]} ${textVal}`, x + 4, H - 8);
  });
}

// ── Web Audio API Engine & Signal Generator ──
let audioCtx = null;
let masterGain = null;
let analyserL = null;
let analyserR = null;
let currentSource = null;
let targetDb = -25;

function initAudio() {
  if (audioCtx) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContext();

  masterGain = audioCtx.createGain();
  masterGain.gain.value = Math.pow(10, targetDb / 20);

  const splitter = audioCtx.createChannelSplitter(2);
  analyserL = audioCtx.createAnalyser();
  analyserR = audioCtx.createAnalyser();
  analyserL.fftSize = 1024;
  analyserR.fftSize = 1024;

  masterGain.connect(splitter);
  splitter.connect(analyserL, 0);
  splitter.connect(analyserR, 1);
}

function setTone() {
  initAudio();
  if (currentSource) { try { currentSource.stop(); } catch(e){} currentSource.disconnect(); }

  const osc = audioCtx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 1000;
  osc.connect(masterGain);
  osc.start();
  currentSource = osc;

  updateToolbar('tone');
}

function setPinkNoise() {
  initAudio();
  if (currentSource) { try { currentSource.stop(); } catch(e){} currentSource.disconnect(); }

  // Generate 4 seconds of stereo pink noise buffer
  const bufferSize = audioCtx.sampleRate * 4;
  const noiseBuffer = audioCtx.createBuffer(2, bufferSize, audioCtx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = noiseBuffer.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  noise.connect(masterGain);
  noise.start();
  currentSource = noise;

  updateToolbar('pink');
}

async function setMic() {
  initAudio();
  if (currentSource) { try { currentSource.stop(); } catch(e){} currentSource.disconnect(); }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    const micSource = audioCtx.createMediaStreamSource(stream);
    micSource.connect(masterGain);
    currentSource = {
      stop: () => stream.getTracks().forEach(t => t.stop()),
      disconnect: () => micSource.disconnect()
    };
    updateToolbar('mic');
  } catch (err) {
    alert("Microphone access unavailable: " + err.message);
  }
}

fileIn.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  initAudio();
  if (currentSource) { try { currentSource.stop(); } catch(e){} currentSource.disconnect(); }

  const url = URL.createObjectURL(file);
  const audio = new Audio(url);
  audio.loop = true;
  await audio.play();
  const fileSource = audioCtx.createMediaElementSource(audio);
  fileSource.connect(masterGain);
  currentSource = {
    stop: () => { audio.pause(); URL.revokeObjectURL(url); },
    disconnect: () => fileSource.disconnect()
  };
  updateToolbar('file');
});

function updateToolbar(active) {
  btnTone.classList.toggle('on', active === 'tone');
  btnPink.classList.toggle('on', active === 'pink');
  btnMic.classList.toggle('on', active === 'mic');
}

btnTone.addEventListener('click', setTone);
btnPink.addEventListener('click', setPinkNoise);
btnMic.addEventListener('click', setMic);

levelSlider.addEventListener('input', () => {
  targetDb = parseFloat(levelSlider.value);
  levelVal.textContent = `${targetDb} dBFS`;
  if (masterGain) {
    masterGain.gain.value = Math.pow(10, targetDb / 20);
  }
});

btnReset.addEventListener('click', () => {
  peak.l = 0;
  peak.r = 0;
});

// ── Peak Metering & Render Loop ──
const bufL = new Float32Array(512);
const bufR = new Float32Array(512);

function calcPeak(buf) {
  let max = 0;
  for (let i = 0; i < buf.length; i++) {
    const abs = Math.abs(buf[i]);
    if (abs > max) max = abs;
  }
  return max > 0 ? 20 * Math.log10(max) : -140;
}

function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(100, rect.width * dpr);
  canvas.height = Math.max(120, rect.height * dpr);
}
window.addEventListener('resize', resize);
resize();

function loop() {
  let dbL = targetDb;
  let dbR = targetDb;

  if (analyserL && analyserR) {
    analyserL.getFloatTimeDomainData(bufL);
    analyserR.getFloatTimeDomainData(bufR);
    dbL = Math.max(-140, calcPeak(bufL));
    dbR = Math.max(-140, calcPeak(bufR));
  }

  drawMetersReal(canvas, dbL, dbR, peak);

  valL.textContent = isFinite(dbL) ? dbL.toFixed(1) : '-140';
  valR.textContent = isFinite(dbR) ? dbR.toFixed(1) : '-140';

  requestAnimationFrame(loop);
}

// Start tone on first click
window.addEventListener('pointerdown', () => {
  if (!audioCtx) setTone();
}, { once: true });

requestAnimationFrame(loop);
