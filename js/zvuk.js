// Zvukovi se stvaraju u pregledniku (Web Audio), nema zvučnih datoteka.
window.Zvuk = (() => {
  let ctx = null, ukljucen = localStorage.getItem('pid4-zvuk') !== '0', glazba = null;

  function kontekst() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // Safari i Chrome traže dodir prije zvuka
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { try { kontekst(); } catch (_) {} }, { once: true }));

  function ton(frek, trajanje, { tip = 'triangle', glasnoca = .18, kasni = 0, klizi = null } = {}) {
    if (!ukljucen) return;
    const c = kontekst(), t = c.currentTime + kasni;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(frek, t);
    if (klizi) o.frequency.exponentialRampToValueAtTime(klizi, t + trajanje);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(glasnoca, t + .015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + trajanje);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + trajanje + .05);
  }
  function sum(trajanje, glasnoca = .12, kasni = 0) {
    if (!ukljucen) return;
    const c = kontekst(), t = c.currentTime + kasni;
    const b = c.createBuffer(1, c.sampleRate * trajanje, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 900; g.gain.value = glasnoca;
    s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);

  const api = {
    get ukljucen() { return ukljucen; },
    prebaci() {
      ukljucen = !ukljucen; localStorage.setItem('pid4-zvuk', ukljucen ? '1' : '0');
      if (!ukljucen) api.glazbaStop();
      return ukljucen;
    },
    tik(glasno) { ton(glasno ? 1250 : 900, .05, { tip: 'square', glasnoca: glasno ? .09 : .03 }); },
    ulaz() { ton(N(76), .12); ton(N(83), .18, { kasni: .08 }); },
    dodir() { ton(N(72), .07, { glasnoca: .1 }); },
    poslano() { ton(N(79), .1); ton(N(84), .16, { kasni: .07 }); },
    tocno() { [72, 76, 79, 84].forEach((n, i) => ton(N(n), .25, { kasni: i * .09, glasnoca: .16 })); },
    krivo() { ton(220, .45, { tip: 'sawtooth', glasnoca: .08, klizi: 140 }); },
    otkrij() { sum(.25, .1); ton(N(67), .3, { kasni: .05 }); },
    pitanje() { ton(N(64), .14); ton(N(67), .14, { kasni: .12 }); ton(N(72), .25, { kasni: .24 }); },
    bubanj(trajanje = 1.6) { for (let t = 0; t < trajanje; t += .07) sum(.06, .05 + t * .05, t); },
    fanfare() {
      const m = [[67, 0, .18], [72, .18, .18], [76, .36, .18], [79, .54, .5], [76, .95, .16], [79, 1.12, .8]];
      m.forEach(([n, k, d]) => { ton(N(n), d, { kasni: k, tip: 'square', glasnoca: .07 }); ton(N(n - 12), d, { kasni: k, glasnoca: .1 }); });
    },
    // Tiha melodija u čekaonici (pentatonika, ponavlja se)
    glazbaStart() {
      if (glazba || !ukljucen) return;
      const tonovi = [60, 62, 64, 67, 69, 72, 69, 67, 64, 62, 64, 67];
      let i = 0;
      glazba = setInterval(() => {
        const n = tonovi[i++ % tonovi.length];
        ton(N(n), .35, { glasnoca: .05 });
        if (i % 4 === 1) ton(N(n - 24), .7, { tip: 'sine', glasnoca: .06 });
      }, 330);
    },
    glazbaStop() { clearInterval(glazba); glazba = null; },
  };
  return api;
})();
