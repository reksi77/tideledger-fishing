// All sound is synthesised with WebAudio: plips, the bite ding, reel clicks,
// splashes and the market coin arpeggio. No audio files, no network.

let audioContext = null;

export function ensureAudioStarted() {
  if (!audioContext && typeof window !== 'undefined' && window.AudioContext) {
    audioContext = new window.AudioContext();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function playTone(frequency, seconds, type, volume, slideTo) {
  const ctx = ensureAudioStarted();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + seconds);
}

function playSplashNoise(seconds, volume) {
  const ctx = ensureAudioStarted();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export const playCastWhoosh = () => playSplashNoise(0.35, 0.08);
export const playBobberPlip = () => playTone(520, 0.16, 'sine', 0.14, 180);
export const playNibbleTick = () => playTone(880, 0.06, 'triangle', 0.07);
export const playTrueBiteDing = () => { playTone(1180, 0.22, 'triangle', 0.18); playSplashNoise(0.25, 0.12); };
export const playHookSet = () => playTone(340, 0.18, 'square', 0.08, 620);
export const playReelClick = () => playTone(1500, 0.03, 'square', 0.03);
export const playLineSnap = () => { playTone(900, 0.25, 'sawtooth', 0.12, 120); playSplashNoise(0.4, 0.1); };
export const playLandingSplash = () => { playSplashNoise(0.6, 0.2); playTone(392, 0.3, 'triangle', 0.12); };
export function playCoinArpeggio() {
  [784, 988, 1175, 1568].forEach((note, i) => setTimeout(() => playTone(note, 0.18, 'triangle', 0.12), i * 80));
}
