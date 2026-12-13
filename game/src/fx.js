// Feel: floating damage numbers, screen shake, hit flashes and tiny
// WebAudio sounds (synthesised, no audio files, starts on first click).

let audioCtx = null;
export function unlockAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}

export function playTone(freq, dur = 0.09, type = "triangle", gain = 0.05) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, audioCtx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

export const sfx = {
  card: () => playTone(520, 0.07, "triangle", 0.04),
  hit: () => { playTone(160, 0.12, "square", 0.05); playTone(90, 0.16, "sine", 0.07); },
  block: () => playTone(300, 0.1, "sine", 0.05),
  burn: () => playTone(880, 0.14, "sawtooth", 0.025),
  heal: () => { playTone(523, 0.12); setTimeout(() => playTone(784, 0.16), 90); },
  coin: () => { playTone(988, 0.08); setTimeout(() => playTone(1319, 0.14), 70); },
  hurt: () => playTone(110, 0.2, "square", 0.06),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 0.22), i * 130)),
};

export function floatNumber(layer, x, y, text, cls = "") {
  const el = document.createElement("div");
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function shakeStage(stage) {
  stage.classList.remove("shake");
  void stage.offsetWidth;
  stage.classList.add("shake");
}

export function flashElement(el) {
  if (!el) return;
  el.classList.remove("hit-flash");
  void el.offsetWidth;
  el.classList.add("hit-flash");
}
