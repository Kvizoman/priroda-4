// Karta, brijeg i tron kao SVG.
window.Crtezi = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (ime, atr = {}, djeca = []) => {
    const e = document.createElementNS(NS, ime);
    for (const [k, v] of Object.entries(atr)) e.setAttribute(k, v);
    for (const d of djeca) e.append(d);
    return e;
  };
  const FBIH = ['usk', 'pos', 'tk', 'zdk', 'bpk', 'sbk', 'hnz', 'zzh', 'ks', 'hbz'];
  const IMENA = {
    usk: 'Unsko-sanska', pos: 'Posavska', tk: 'Tuzlanska', zdk: 'Zeničko-dobojska', bpk: 'Bosansko-podrinjska',
    sbk: 'Srednjobosanska', hnz: 'Hercegovačko-neretvanska', zzh: 'Zapadnohercegovačka', ks: 'Sarajevo',
    hbz: 'Hercegbosanska', rs: 'Republika Srpska', brcko: 'Brčko'
  };
  const SARENE = { usk: '#7fb069', pos: '#e6aa68', tk: '#5d9bd1', zdk: '#c97b84', bpk: '#8e7dbe', sbk: '#e9c46a',
    hnz: '#4fa3a5', zzh: '#d1603d', ks: '#a3b18a', hbz: '#b5838d' };
  const SIVA = '#dfe8ef', SIVA_F = '#c3d5e3';

  // mod: 'entiteti' | 'zupanije' | 'zzh' | 'biraj'
  // opc: { odabrano:Set, rjesenje:[], tocno:Set, naKlik(id), otkrij:bool }
  function karta(mod, opc = {}) {
    const K = window.KARTA;
    const svg = el('svg', { viewBox: `-10 -10 ${K.w + 20} ${K.h + 20}`, class: 'karta', role: 'img',
      'aria-label': 'Karta Bosne i Hercegovine s županijama' });
    const red = [...Object.keys(K.paths)].sort((a, b) => (a === 'rs') - (b === 'rs')).reverse();
    for (const id of red) {
      let boja = SIVA, crta = 'white';
      const fb = FBIH.includes(id);
      if (mod === 'entiteti') {
        boja = fb ? '#e9a23b' : id === 'rs' ? '#6c8fc7' : '#c2577a';
        if (fb) crta = boja;
      } else if (mod === 'zupanije') {
        boja = fb ? SARENE[id] : SIVA;
      } else if (mod === 'zzh') {
        boja = id === 'zzh' ? '#d1603d' : fb ? SIVA_F : SIVA;
      } else if (mod === 'biraj') {
        boja = id === 'zzh' ? '#12324a' : fb ? '#b9d0e2' : SIVA;
        if (opc.odabrano?.has(id)) boja = '#f0c43f';
        if (opc.rjesenje) {
          if (opc.rjesenje.includes(id)) boja = '#2f8f3a';
          else if (opc.odabrano?.has(id)) boja = '#c8432f';
        }
      }
      const p = el('path', { d: K.paths[id], fill: boja, 'data-id': id });
      if (crta !== 'white') p.style.stroke = crta;
      if (mod === 'zzh' && id === 'zzh') p.classList.add('istakni');
      if (mod === 'biraj' && id !== 'zzh' && opc.naKlik) {
        p.classList.add('biraj');
        p.setAttribute('tabindex', '0');
        p.setAttribute('role', 'button');
        p.setAttribute('aria-label', 'Područje na karti');
        p.addEventListener('click', () => opc.naKlik(id));
        p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opc.naKlik(id); } });
      }
      svg.append(p);
    }
    if (mod === 'entiteti' && opc.otkrij) {
      natpis(svg, 'Federacija BiH', K.cent.sbk[0] - 20, K.cent.sbk[1] + 40, 44);
      natpis(svg, 'Republika Srpska', 330, 210, 44);
      natpis(svg, 'Distrikt Brčko', K.cent.brcko[0] + 10, K.cent.brcko[1] - 40, 34);
    }
    if (mod === 'zupanije' && opc.otkrij) {
      FBIH.forEach((id, i) => natpis(svg, String(i + 1), K.cent[id][0], K.cent[id][1], 46));
    }
    if (mod === 'zzh' && opc.otkrij) natpis(svg, 'Zapadnohercegovačka', K.cent.zzh[0] + 60, K.cent.zzh[1] + 75, 38);
    if (mod === 'biraj') {
      const [x, y] = K.cent.zzh;
      svg.append(el('path', { class: 'zvijezda', transform: `translate(${x},${y}) scale(1.6)`,
        d: 'M0,-18 L5,-6 L18,-6 L8,2 L12,15 L0,7 L-12,15 L-8,2 L-18,-6 L-5,-6Z', fill: '#f0c43f' }));
      if (opc.rjesenje) {
        natpis(svg, 'HNŽ', K.cent.hnz[0] + 45, K.cent.hnz[1] - 10, 56);
        natpis(svg, 'HBŽ', K.cent.hbz[0] - 10, K.cent.hbz[1] + 15, 56);
      }
    }
    return svg;
  }
  function natpis(svg, tekst, x, y, vel) {
    const t = el('text', { x, y, 'font-size': vel, 'text-anchor': 'middle', fill: '#12324a' });
    t.textContent = tekst; svg.append(t);
  }

  // Brijeg s tri točke: v (vrh), p (padina), d (podnožje)
  const TOCKE = { v: [395, 70], p: [560, 250], d: [728, 410] };
  function brijeg(opc = {}) {
    // opc: { oznake: {id: tekst}, naKlik(id) }
    const svg = el('svg', { viewBox: '0 0 800 470', class: 'brijeg', role: 'img', 'aria-label': 'Crtež uzvisine' });
    const defs = el('defs');
    const lg = el('linearGradient', { id: 'gBrijeg', x1: 0, y1: 0, x2: 0, y2: 1 });
    lg.append(el('stop', { offset: '0', 'stop-color': '#9a5b34' }), el('stop', { offset: '.55', 'stop-color': '#b98a4a' }),
      el('stop', { offset: '1', 'stop-color': '#4f9d4a' }));
    defs.append(lg); svg.append(defs);
    svg.append(el('path', { d: 'M0,440 L800,440 L800,470 L0,470Z', fill: '#4f9d4a' }));
    svg.append(el('path', { d: 'M40,440 C150,420 230,300 300,190 C340,120 370,70 395,62 C425,70 470,140 520,210 C600,320 680,400 790,440Z', fill: 'url(#gBrijeg)' }));
    svg.append(el('path', { d: 'M335,140 C360,95 380,66 395,62 C415,68 438,100 458,130 C440,122 428,138 410,126 C392,140 380,124 365,138 C352,128 345,142 335,140Z', fill: 'white' }));
    for (const [id, [x, y]] of Object.entries(TOCKE)) {
      const g = el('g', { class: 'tocka', 'data-id': id, tabindex: opc.naKlik ? 0 : -1, role: opc.naKlik ? 'button' : 'img', 'aria-label': 'Točka na crtežu' });
      const oznaka = opc.oznake?.[id];
      if (oznaka) g.classList.add('zauzeta');
      g.append(el('circle', { cx: x, cy: y, r: 70, style: 'fill:transparent;stroke:none' }), el('circle', { cx: x, cy: y, r: 40 }));
      const t = el('text', { x, y }); t.textContent = oznaka ? '✓' : '?'; g.append(t);
      if (opc.naKlik) {
        g.addEventListener('click', () => opc.naKlik(id));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opc.naKlik(id); } });
      }
      svg.append(g);
      if (oznaka) {
        const lijevo = id === 'v';
        const n = el('text', { class: 'natpis', x: lijevo ? x - 45 : x + 42, y: y + 10, 'text-anchor': lijevo ? 'end' : 'start' });
        if (id === 'd') { n.setAttribute('x', x); n.setAttribute('y', y - 48); n.setAttribute('text-anchor', 'middle'); }
        n.textContent = oznaka; svg.append(n);
      }
    }
    return svg;
  }

  // Tron: tri vrha. Redoslijed u SVG-u: 2. lijevo, 1. sredina, 3. desno.
  function tron(podij) {
    const svg = el('svg', { viewBox: '0 -90 1100 730', role: 'img', 'aria-label': 'Tron s tri prva mjesta' });
    const mjesta = [
      { m: 2, x: 225, v: 330, boja: '#9a5b34', snijeg: false },
      { m: 1, x: 550, v: 470, boja: '#7a4528', snijeg: true },
      { m: 3, x: 880, v: 230, boja: '#c9a13a', snijeg: false },
    ];
    svg.append(el('path', { d: 'M-200,600 L1300,600 L1300,640 L-200,640Z', fill: '#4f9d4a' }));
    for (const s of [mjesta[0], mjesta[2], mjesta[1]]) {
      const sir = 140 + s.v * .25, dno = 600, vrh = dno - s.v;
      const g = el('g', { class: 'stup', 'data-mjesto': s.m });
      g.append(el('path', { d: `M${s.x - sir},${dno} C${s.x - sir * .5},${dno - s.v * .35} ${s.x - 40},${vrh + 20} ${s.x},${vrh} C${s.x + 40},${vrh + 20} ${s.x + sir * .5},${dno - s.v * .35} ${s.x + sir},${dno}Z`, fill: s.boja }));
      if (s.snijeg) g.append(el('path', { d: `M${s.x - 62},${vrh + 85} C${s.x - 40},${vrh + 40} ${s.x - 18},${vrh + 6} ${s.x},${vrh} C${s.x + 18},${vrh + 6} ${s.x + 40},${vrh + 40} ${s.x + 62},${vrh + 85} C${s.x + 35},${vrh + 70} ${s.x + 20},${vrh + 92} ${s.x},${vrh + 76} C${s.x - 20},${vrh + 92} ${s.x - 35},${vrh + 70} ${s.x - 62},${vrh + 85}Z`, fill: 'white' }));
      const broj = el('text', { x: s.x, y: dno - 40, 'text-anchor': 'middle', 'font-size': 90, 'font-weight': 800, fill: 'rgba(255,255,255,.9)' });
      broj.textContent = s.m + '.'; g.append(broj);
      svg.append(g);
      const igraci = podij.filter(p => p.mjesto === s.m);
      const ime = igraci.map(p => p.nadimak).join(', ') || '';
      const bod = igraci[0]?.bodovi;
      const t = el('g', { class: 'vrh-tekst', 'data-mjesto': s.m });
      if (s.m === 1 && ime) { const k = el('text', { x: s.x, y: vrh - 120, 'text-anchor': 'middle', 'font-size': 80 }); k.textContent = '👑'; t.append(k); }
      const tn = el('text', { x: s.x, y: vrh - 52, 'text-anchor': 'middle', 'font-size': s.m === 1 ? 62 : 50, fill: '#12324a' });
      tn.textContent = ime; t.append(tn);
      if (bod !== undefined) { const tb = el('text', { x: s.x, y: vrh - 16, 'text-anchor': 'middle', 'font-size': 32, fill: '#4b6578' }); tb.textContent = window.bodovaRijec ? window.bodovaRijec(bod) : bod; t.append(tb); }
      svg.append(t);
    }
    return svg;
  }

  return { karta, brijeg, tron, IMENA };
})();
