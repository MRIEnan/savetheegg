// শব্দ: কোনো ফাইল নেই, ব্রাউজার নিজেই সুর বানায়
const Sound = (() => {
  let ac = null, on = true, noise = null;
  const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) { ac = null; } };
  function tone(f0, f1, len, vol = .15, type = 'triangle', at = 0) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  function hiss(len, vol, freq) {
    if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + len);
  }
  const FX = {
    lay: () => { tone(520, 700, .06, .05, 'square'); tone(680, 420, .09, .05, 'square', .08); },
    nail: () => tone(1900, 1300, .05, .05, 'sine'),
    catch: e => { if (e.kind === 'bad') return tone(200, 90, .3, .16, 'sawtooth'); if (e.kind === 'gold') return [660, 880, 1100, 1320].forEach((f, i) => tone(f, f, .14, .12, 'triangle', i * .06)); const f = 420 * Math.pow(1.045, Math.min(e.combo, 16)); tone(f, f * 1.5, .1, .16); },
    break: () => { hiss(.22, .5, 1700); tone(240, 70, .2, .18); }, rot: () => hiss(.18, .2, 500),
    put: () => tone(300, 360, .05, .09, 'sine'), full: () => { tone(330, 330, .09, .1, 'square'); tone(330, 330, .09, .1, 'square', .13); },
    caw: () => { tone(620, 380, .18, .1, 'sawtooth'); tone(600, 360, .2, .1, 'sawtooth', .24); }, steal: () => tone(700, 300, .25, .12, 'sawtooth'),
    meow: () => { tone(520, 820, .16, .09); tone(820, 460, .28, .09, 'triangle', .16); }, trip: () => tone(260, 120, .2, .15),
    bell: () => [0, .16, .4, .56].forEach(t => tone(2100, 1900, .14, .08, 'sine', t)), coo: () => { tone(420, 520, .18, .09, 'sine'); tone(400, 340, .26, .09, 'sine', .2); }, bump: () => tone(360, 760, .12, .12), tank: () => { tone(880, 600, .3, .13); tone(1320, 900, .2, .07, 'sine'); }, hop: () => tone(1300, 900, .06, .06, 'sine'), squeeze: () => tone(300, 240, .12, .08),
    hush: () => hiss(.35, .55, 3200), hatch: () => [1500, 1900, 1600].forEach((f, i) => tone(f, f * 1.2, .06, .09, 'sine', i * .09)), chickSave: () => tone(1500, 2100, .12, .12, 'sine'),
    call: () => { tone(500, 800, .12, .1); tone(500, 900, .14, .1, 'triangle', .16); }, sheet: () => { hiss(.2, .3, 900); [523, 784].forEach((f, i) => tone(f, f, .16, .12, 'triangle', i * .09)); }, far: () => tone(300, 220, .16, .1), tick: () => tone(660, 660, .09, .12), go: () => tone(990, 990, .25, .14),
    over: e => (e.why === 'win' ? [523, 659, 784, 1047, 1319] : [392, 330, 262]).forEach((f, i) => tone(f, f, .26, .15, 'triangle', i * .13))
  };
  return { wake, set: v => { on = v; }, play: e => { if (on && ac && ac.state === 'running' && FX[e.type]) try { FX[e.type](e); } catch (x) { /* শব্দ না বাজলেও খেলা চলবে */ } } };
})();
