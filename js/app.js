// Kviz uživo: učiteljica (projektor) i učenici (mobiteli). Stanje se dohvaća s poslužitelja svake sekunde.
const SUPABASE_URL = 'https://grqffohspomdvmhigcfv.supabase.co';
const SUPABASE_KLJUC = 'sb_publishable__EsTtFNpWLznn-N522oqxg_xDyHPqKM'; // javni ključ; baza dopušta samo razred_* funkcije
const ADRESA_UCENIK = 'kvizoman.github.io/priroda-4';
const P = window.PITANJA;
const app = document.getElementById('app');
const SLOVA = 'ABCDEF';

async function rpc(ime, tijelo = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${ime}`, {
    method: 'POST', headers: { apikey: SUPABASE_KLJUC, 'Content-Type': 'application/json' }, body: JSON.stringify(tijelo) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `Poslužitelj je vratio grešku ${r.status}.`);
  return r.json();
}
function h(oznaka, atr = {}, ...djeca) {
  const e = document.createElement(oznaka);
  for (const [k, v] of Object.entries(atr)) {
    if (k === 'klasa') e.className = v;
    else if (k.startsWith('na')) e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const d of djeca.flat()) if (d != null && d !== false) e.append(d.nodeType ? d : String(d));
  return e;
}
function bodovaRijec(n) {
  const z = n % 10, zz = n % 100;
  if (z === 1 && zz !== 11) return `${n} bod`;
  if (z >= 2 && z <= 4 && (zz < 12 || zz > 14)) return `${n} boda`;
  return `${n} bodova`;
}
window.bodovaRijec = bodovaRijec;
const ponovi = (fn, ms) => { let t; const k = async () => { try { await fn(); } catch (e) { console.warn(e); } t = setTimeout(k, ms); }; k(); return () => clearTimeout(t); };

function zvukGumb() {
  const b = h('button', { klasa: 'zvuk-gumb', 'aria-label': 'Uključi ili isključi zvuk', title: 'Zvuk' }, Zvuk.ukljucen ? '🔊' : '🔇');
  b.onclick = () => { b.textContent = Zvuk.prebaci() ? '🔊' : '🔇'; };
  return b;
}

// ---------- Prikaz pitanja (zajedničko za projektor i mobitel) ----------
function prikazPitanja(p, { otkrij = false, odabrano = null } = {}) {
  const pr = p.prikaz;
  if (p.tip === 'redom' && !p.unos) return null;
  if (p.unos === 'karta') return Crtezi.karta('biraj', { odabrano, rjesenje: otkrij || null });
  if (!pr) return null;
  if (pr.vrsta === 'karta') return Crtezi.karta(pr.mod, { otkrij: !!otkrij });
  if (pr.vrsta === 'slika') return h('img', { klasa: 'foto', src: pr.src, alt: 'Fotografija krajolika' });
  if (pr.vrsta === 'znak') return h('div', { klasa: 'znak', role: 'img', 'aria-label': 'Znak recikliranja' }, '♻️');
  return null;
}

// Gumbi opcija. stanje: { odabrano:Set, rjesenje, raspodjela, naKlik, zakljucano }
function opcijeEl(p, st = {}) {
  const sliKovne = p.opcije.some(o => o.slika);
  const tf = p.opcije.length === 2 && p.tip === 'odabir';
  const wrap = h('div', { klasa: 'opcije' + (sliKovne ? ' slikovne' : '') + (tf ? ' tf' : '') });
  const tocni = st.rjesenje == null ? null : new Set([].concat(st.rjesenje));
  p.opcije.forEach((o, i) => {
    let b;
    if (o.slika) {
      b = h('button', { klasa: 'opcija sa-slikom', type: 'button' }, h('img', { src: o.slika, alt: o.t }), h('span', { klasa: 'ime' }, o.t));
    } else {
      b = h('button', { klasa: `opcija ${p.tip === 'redom' ? 'neutralna' : 'b' + i}`, type: 'button', style: o.boja ? `background:${o.boja};color:${o.boja === '#f0c43f' ? 'var(--tinta)' : 'white'}` : null }, o.boja ? null : h('span', { klasa: 'slovo', 'aria-hidden': 'true' }, SLOVA[i]), h('span', {}, o.t));
    }
    if (st.raspodjela) b.append(h('span', { klasa: 'kolko' }, st.raspodjela[o.id] || 0));
    if (st.odabrano?.has(o.id)) b.classList.add('odabrana');
    if (tocni) b.classList.add(tocni.has(o.id) ? 'pogodak' : 'promasaj');
    if (st.naKlik && !st.zakljucano) b.onclick = () => st.naKlik(o.id);
    else b.disabled = !st.naKlik ? false : true;
    if (!st.naKlik) b.tabIndex = -1;
    wrap.append(b);
  });
  return wrap;
}

// Redoslijed: mjesta (upute) i što je na njima. raspored: niz id-ova; rjesenje: niz ili null
function mjestaEl(p, raspored, rjesenje) {
  const wrap = h('div', { klasa: 'mjesta' });
  const poId = Object.fromEntries(p.opcije.map(o => [o.id, o]));
  p.upute.forEach((u, i) => {
    const id = rjesenje ? rjesenje[i] : raspored[i];
    const utor = h('div', { klasa: 'utor' + (id ? ' pun' : '') });
    if (id) {
      const o = poId[id];
      if (o.boja) utor.append(h('span', { klasa: 'uzorak', style: `background:${o.boja}` }));
      utor.append(o.t);
    }
    const red = h('div', { klasa: 'mjesto' }, h('span', { klasa: 'uputa' }, u), utor);
    if (!rjesenje && i === raspored.length) red.classList.add('sad');
    if (rjesenje) red.classList.add(!raspored || raspored[i] === rjesenje[i] ? 'tocno-mj' : 'krivo-mj');
    wrap.append(red);
  });
  return wrap;
}

// Brijeg: oznake iz rasporeda (id točke -> uputa)
function brijegEl(p, raspored, naKlik) {
  const oznake = {};
  (raspored || []).forEach((id, i) => { if (id) oznake[id] = p.upute[i]; });
  return Crtezi.brijeg({ oznake, naKlik });
}

// ============================================================
// UČITELJICA
// ============================================================
let domacin = { token: localStorage.getItem('pid4-domacin'), stop: null, zadnje: null, prikazano: null };

async function pokreniDomacina() {
  if (!domacin.token) {
    try {
      const d = await rpc('razred_nova_igra');
      domacin.token = d.token; localStorage.setItem('pid4-domacin', d.token);
    } catch (e) { return prikaziGresku(e.message); }
  }
  domacin.stop?.();
  domacin.stop = ponovi(osvjeziDomacina, 1000);
}

async function akcija(a, nadimak) {
  const s = await rpc('razred_domacin', { p_token: domacin.token, p_akcija: a, p_nadimak: nadimak ?? null });
  crtajDomacina(s);
}
async function osvjeziDomacina() {
  const s = await rpc('razred_domacin', { p_token: domacin.token });
  crtajDomacina(s);
}

function crtajDomacina(s) {
  if (s.faza === 'nema') {
    localStorage.removeItem('pid4-domacin'); domacin.token = null; domacin.stop?.();
    return naslovna();
  }
  const kljuc = `${s.faza}-${s.br}`;
  const novi = domacin.prikazano !== kljuc;
  domacin.prikazano = kljuc;
  if (s.faza === 'cekanje') return cekaonica(s, novi);
  Zvuk.glazbaStop();
  if (s.faza === 'pitanje') return pitanjeDomacin(s, novi);
  if (s.faza === 'rjesenje') return rjesenjeDomacin(s, novi);
  if (s.faza === 'kraj') return tronDomacin(s, novi);
}

let zadnjiBrojIgraca = 0;
function cekaonica(s, novi) {
  if (novi) {
    app.replaceChildren(
      h('main', { klasa: 'cekaonica' },
        h('section', { klasa: 'ulaz' },
          h('h1', {}, 'Moj zavičaj i moja županija'),
          h('ol', {},
            h('li', {}, 'Skeniraj QR kod ili otvori ', h('span', { klasa: 'adresa' }, ADRESA_UCENIK)),
            h('li', {}, 'Upiši broj igre i svoj nadimak.')),
          h('div', { klasa: 'kod-kutija' },
            h('img', { src: 'qr.svg', alt: 'QR kod adrese kviza' }),
            h('div', {}, h('div', { klasa: 'kod-oznaka' }, 'Broj igre'), h('div', { klasa: 'kod', id: 'kod' }, s.kod)))),
        h('section', { klasa: 'igraci-ploca' },
          h('h2', {}, 'U igri', h('span', { klasa: 'broj', id: 'broj' }, '0')),
          h('div', { klasa: 'cipovi', id: 'cipovi' }),
          h('div', { klasa: 'kontrole' },
            h('button', { klasa: 'gumb', id: 'pocni', naClick: () => { Zvuk.pitanje(); akcija('dalje'); } }, 'Počni kviz'),
            h('button', { klasa: 'gumb sekundarni mali', naClick: () => Zvuk.glazbaStart() }, 'Pusti glazbu'),
            h('button', { klasa: 'gumb sekundarni mali', naClick: zavrsiIgru }, 'Odustani')))),
      zvukGumb());
    zadnjiBrojIgraca = 0;
  }
  document.getElementById('broj').textContent = s.igraca;
  document.getElementById('pocni').disabled = s.igraca === 0;
  const cip = document.getElementById('cipovi');
  const ima = [...cip.children].map(c => c.dataset.ime);
  if (novi || JSON.stringify(ima) !== JSON.stringify(s.igraci)) {
    cip.replaceChildren(...(s.igraci.length ? s.igraci.map(n => h('button', {
      klasa: 'cip', 'data-ime': n, title: 'Dodirni za uklanjanje neprimjerenog nadimka',
      naClick: () => { if (confirm(`Ukloniti igrača "${n}" iz igre?`)) akcija('izbaci', n); } }, n))
      : [h('p', { klasa: 'prazno' }, 'Čekamo prve igrače…')]));
    if (s.igraca > zadnjiBrojIgraca) Zvuk.ulaz();
    zadnjiBrojIgraca = s.igraca;
  }
}

function satEl() {
  return h('div', { klasa: 'sat', id: 'sat' },
    (() => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 100 100');
      s.innerHTML = '<circle class="pozadina" cx="50" cy="50" r="42"/><circle class="luk" cx="50" cy="50" r="42" stroke-dasharray="263.9" stroke-dashoffset="0"/>'; return s; })(),
    h('b', {}, ''));
}
let tikalo = null;
function pokreniSat(rokLokalno, ukupnoMs, naTik) {
  clearInterval(tikalo);
  let zadnjaSek = null;
  const tik = () => {
    const ost = Math.max(0, rokLokalno - performance.now());
    const sek = Math.ceil(ost / 1000);
    naTik(ost, sek, ukupnoMs);
    if (sek !== zadnjaSek && ost > 0) { Zvuk.tik(sek <= 5); zadnjaSek = sek; }
    if (ost <= 0) clearInterval(tikalo);
  };
  tik(); tikalo = setInterval(tik, 200);
}
function crtajSat(ost, sek, ukupno) {
  const sat = document.getElementById('sat'); if (!sat) return;
  sat.querySelector('b').textContent = sek;
  sat.querySelector('.luk').setAttribute('stroke-dashoffset', 263.9 * (1 - ost / ukupno));
  sat.classList.toggle('zuri', sek <= 5);
}

function okvirPitanja(p, s, srednje, dno) {
  const prikaz = srednje.prikaz;
  return h('main', { klasa: 'ekran-pitanja' },
    h('div', { klasa: 'traka' },
      h('span', {}, h('b', {}, `Pitanje ${s.br}`), ` od ${s.ukupno}`),
      h('span', { klasa: 'tema' }, p.tema),
      h('span', { klasa: 'razmak' }),
      h('span', { klasa: 'brojac-odg', id: 'odg' }, `Odgovorilo: ${s.odgovorilo} od ${s.igraca}`),
      srednje.sat || null),
    h('div', {}, h('div', { klasa: 'tekst-pitanja' }, p.pitanje), p.napomena ? h('div', { klasa: 'napomena' }, p.napomena) : null),
    h('div', { klasa: 'sadrzaj' + (prikaz ? ' s-prikazom' : '') }, prikaz ? h('div', { klasa: 'prikaz' }, prikaz) : null, srednje.desno),
    dno);
}

function desnoZaTip(p, st) {
  // st: { rjesenje, raspodjela }
  if (p.unos === 'karta') {
    if (!st.rjesenje) return h('p', { klasa: 'napomena' }, 'Učenici dodiruju kartu na svojim mobitelima.');
    const tocne = p.opcije.filter(o => st.rjesenje.includes(o.id)).map(o => ({ ...o, t: o.t + ' županija' }));
    return opcijeEl({ ...p, opcije: tocne }, { rjesenje: st.rjesenje });
  }
  if (p.tip === 'redom' && p.unos === 'brijeg') return mjestaEl(p, st.rjesenje ? null : [], st.rjesenje || null);
  if (p.tip === 'redom') return st.rjesenje ? h('div') : opcijeEl(p, {});
  return opcijeEl(p, st);
}

function pitanjeDomacin(s, novi) {
  const p = P[s.br - 1];
  if (novi) {
    Zvuk.pitanje();
    const prikaz = p.unos === 'brijeg' ? brijegEl(p, []) : p.tip === 'redom' ? mjestaEl(p, [], null) : prikazPitanja(p);
    app.replaceChildren(okvirPitanja(p, s, { prikaz, sat: satEl(), desno: desnoZaTip(p, {}) },
      h('div', { klasa: 'dno' }, h('span'), h('button', { klasa: 'gumb sekundarni', naClick: () => akcija('zatvori') }, 'Prikaži rješenje'))), zvukGumb());
    pokreniSat(performance.now() + s.preostalo_ms, p.vrijeme * 1000, crtajSat);
  }
  const o = document.getElementById('odg'); if (o) o.textContent = `Odgovorilo: ${s.odgovorilo} od ${s.igraca}`;
}

function rjesenjeDomacin(s, novi) {
  if (!novi) return;
  clearInterval(tikalo);
  Zvuk.otkrij();
  const p = P[s.br - 1];
  const prikaz = p.unos === 'brijeg' ? brijegEl(p, s.rjesenje) : p.tip === 'redom' ? mjestaEl(p, null, s.rjesenje)
    : prikazPitanja(p, { otkrij: p.unos === 'karta' ? s.rjesenje : true });
  const desno = desnoZaTip(p, { rjesenje: s.rjesenje, raspodjela: p.tip === 'odabir' ? s.raspodjela : null });
  const zadnje = s.br >= s.ukupno;
  app.replaceChildren(okvirPitanja(p, s, { prikaz, desno },
    h('div', { klasa: 'dno' },
      h('div', { klasa: 'objasnjenje' }, s.objasnjenje, h('div', { klasa: 'napomena' }, `Sve točno: ${s.tocnih} od ${s.igraca}`)),
      h('div', { klasa: 'mala-ljestvica' }, h('h3', {}, 'Vodi'),
        h('ol', {}, s.ljestvica.slice(0, 5).map(r => h('li', {}, r.nadimak, h('span', {}, r.bodovi))))),
      h('button', { klasa: 'gumb', naClick: () => akcija('dalje') }, zadnje ? 'Na tron!' : 'Sljedeće pitanje'))), zvukGumb());
  document.getElementById('odg').textContent = `Odgovorilo: ${s.odgovorilo} od ${s.igraca}`;
}

function tronDomacin(s, novi) {
  if (!novi) return;
  domacin.stop?.();
  const podij = s.ljestvica.filter(r => r.mjesto <= 3);
  const tronDiv = h('div', { klasa: 'tron' }, Crtezi.tron(podij));
  const lista = h('div', { klasa: 'cijela-lista skriveno' }, s.ljestvica.map(r => h('div', {}, `${r.mjesto}. ${r.nadimak} (${r.bodovi})`)));
  app.replaceChildren(
    h('main', { klasa: 'tron-ekran' },
      tronDiv,
      h('div', { klasa: 'tron-dno' },
        h('button', { klasa: 'gumb sekundarni mali', naClick: () => lista.classList.toggle('skriveno') }, 'Cijela ljestvica'),
        h('button', { klasa: 'gumb mali', naClick: zavrsiIgru }, 'Završi i obriši igru'))),
    lista, zvukGumb());
  otkrijTron(tronDiv);
}

function otkrijTron(tronDiv) {
  const svg = tronDiv.querySelector('svg');
  const pokazi = m => {
    svg.querySelector(`.stup[data-mjesto="${m}"]`)?.classList.add('vidljiv');
    setTimeout(() => svg.querySelector(`.vrh-tekst[data-mjesto="${m}"]`)?.classList.add('vidljiv'), 600);
  };
  Zvuk.bubanj(1.2);
  setTimeout(() => { pokazi(3); Zvuk.ulaz(); }, 1300);
  setTimeout(() => { pokazi(2); Zvuk.ulaz(); }, 3000);
  setTimeout(() => Zvuk.bubanj(1.8), 4400);
  setTimeout(() => { pokazi(1); Zvuk.fanfare(); konfeti(); }, 6300);
}

function konfeti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = h('canvas', { klasa: 'konfeti' }); document.body.append(c);
  const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const boje = ['#4f9d4a', '#f0c43f', '#9a5b34', '#2b7bc0', '#c2577a'];
  const d = Array.from({ length: 180 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .6,
    v: 2 + Math.random() * 3.5, a: Math.random() * 6, w: .05 + Math.random() * .1, s: 6 + Math.random() * 8, b: boje[Math.random() * 5 | 0] }));
  const t0 = performance.now();
  (function f(t) {
    x.clearRect(0, 0, c.width, c.height);
    for (const k of d) { k.y += k.v; k.a += k.w; k.x += Math.sin(k.a) * 1.5;
      x.save(); x.translate(k.x, k.y); x.rotate(k.a); x.fillStyle = k.b; x.fillRect(-k.s / 2, -k.s / 4, k.s, k.s / 2); x.restore(); }
    if (t - t0 < 7000) requestAnimationFrame(f); else c.remove();
  })(t0);
}

async function zavrsiIgru() {
  if (!confirm('Završiti i obrisati ovu igru? Nadimci i bodovi bit će obrisani.')) return;
  domacin.stop?.();
  await rpc('razred_domacin', { p_token: domacin.token, p_akcija: 'obrisi' }).catch(() => {});
  localStorage.removeItem('pid4-domacin'); domacin.token = null; domacin.prikazano = null;
  Zvuk.glazbaStop();
  naslovna();
}

// ============================================================
// UČENIK
// ============================================================
let ucenik = { token: localStorage.getItem('pid4-igrac'), stop: null, prikazano: null, odgovor: null, poslano: null, zadnjiBodovi: 0 };

function ulazUcenika(greska = '', kod = '') {
  ucenik.stop?.();
  const kodPolje = h('input', { inputmode: 'numeric', autocomplete: 'off', maxlength: 4, pattern: '[0-9]*', value: kod, 'aria-label': 'Broj igre' });
  const nadPolje = h('input', { autocomplete: 'off', maxlength: 14, 'aria-label': 'Nadimak', autocapitalize: 'words' });
  const gr = h('p', { klasa: 'greska', role: 'alert' }, greska);
  const gumb = h('button', { klasa: 'gumb', type: 'submit' }, 'Uđi u igru');
  const forma = h('form', {},
    h('label', { klasa: 'polje' }, h('span', {}, 'Broj igre'), kodPolje),
    h('label', { klasa: 'polje' }, h('span', {}, 'Tvoj nadimak'), nadPolje,
      h('small', {}, 'Upiši nadimak, ne pravo ime i prezime.')),
    gr, gumb);
  forma.onsubmit = async e => {
    e.preventDefault(); gumb.disabled = true; gr.textContent = '';
    try {
      const d = await rpc('razred_pridruzi', { p_kod: kodPolje.value.trim(), p_nadimak: nadPolje.value });
      if (d.greska) { gr.textContent = d.greska; gumb.disabled = false; return; }
      ucenik.token = d.token; localStorage.setItem('pid4-igrac', d.token);
      Zvuk.ulaz(); pokreniUcenika();
    } catch (err) { gr.textContent = 'Nema veze s poslužiteljem. Provjeri internet i pokušaj ponovno.'; gumb.disabled = false; }
  };
  app.replaceChildren(h('main', { klasa: 'mob' },
    h('div', { klasa: 'legenda', 'aria-hidden': 'true' }, ['--nizina', '--brezuljci', '--planine', '--more'].map(b => h('span', { style: `background:var(${b})` }))),
    h('h1', {}, 'Moj zavičaj'), h('p', {}, 'Kviz za ponavljanje'), forma), zvukGumb());
  (kod ? nadPolje : kodPolje).focus();
}

function pokreniUcenika() {
  ucenik.stop?.();
  ucenik.stop = ponovi(async () => crtajUcenika(await rpc('razred_stanje_igraca', { p_token: ucenik.token })), 1000);
}

function crtajUcenika(s) {
  if (s.faza === 'nema' || s.faza === 'izbacen') {
    localStorage.removeItem('pid4-igrac'); ucenik.token = null; ucenik.stop?.();
    return ulazUcenika(s.faza === 'izbacen' ? 'Učiteljica te uklonila iz igre. Uđi ponovno s drugim nadimkom.' : 'Igra je završena ili obrisana.');
  }
  const kljuc = `${s.faza}-${s.br}-${s.odgovorio || ucenik.poslano === s.br}`;
  if (ucenik.prikazano === kljuc && s.faza !== 'cekanje') return;
  ucenik.prikazano = kljuc;
  const traka = h('div', { klasa: 'mob-traka' }, h('span', {}, h('b', {}, s.nadimak)), h('span', {}, h('b', {}, bodovaRijec(s.bodovi))));
  if (s.faza === 'cekanje') {
    return app.replaceChildren(h('main', { klasa: 'mob' }, traka,
      h('div', { klasa: 'sredina' }, h('div', { klasa: 'veliko' }, '⛰️'), h('h2', {}, 'U igri si!'),
        h('p', {}, `Čekamo da učiteljica pokrene kviz. Igrača: ${s.igraca}.`))), zvukGumb());
  }
  if (s.faza === 'pitanje') {
    if (s.odgovorio || ucenik.poslano === s.br) {
      clearInterval(tikalo);
      return app.replaceChildren(h('main', { klasa: 'mob' }, traka,
        h('div', { klasa: 'sredina' }, h('div', { klasa: 'veliko' }, '📨'), h('h2', {}, 'Odgovor je poslan.'), h('p', {}, 'Čekamo ostale.'))), zvukGumb());
    }
    return pitanjeUcenik(s, traka);
  }
  if (s.faza === 'rjesenje') return rjesenjeUcenik(s, traka);
  if (s.faza === 'kraj') { ucenik.stop?.(); return krajUcenik(s, traka); }
}

function pitanjeUcenik(s, traka) {
  const p = P[s.br - 1];
  ucenik.odgovor = p.tip === 'odabir' ? null : [];
  const vrpca = h('div', { klasa: 'vrpca' }, h('div', { style: 'width:100%' }));
  const tijelo = h('div', {});
  const posalji = h('button', { klasa: 'gumb posalji', disabled: true }, 'Pošalji odgovor');
  const salji = async odg => {
    posalji.disabled = true;
    ucenik.poslano = s.br; Zvuk.poslano();
    clearInterval(tikalo);
    app.replaceChildren(h('main', { klasa: 'mob' }, traka,
      h('div', { klasa: 'sredina' }, h('div', { klasa: 'veliko' }, '📨'), h('h2', {}, 'Odgovor je poslan.'), h('p', {}, 'Čekamo ostale.'))), zvukGumb());
    try {
      const d = await rpc('razred_odgovori', { p_token: ucenik.token, p_br: s.br, p_odgovor: odg });
      if (d.greska) app.querySelector('.sredina p').textContent = d.greska;
    } catch (_) { ucenik.poslano = null; ucenik.prikazano = null; }
  };
  posalji.onclick = () => salji(ucenik.odgovor);

  const crtaj = () => {
    const dio = [];
    if (p.tip === 'odabir') {
      const pr = prikazPitanja(p); if (pr) dio.push(h('div', { klasa: 'prikaz' }, pr));
      dio.push(opcijeEl(p, { naKlik: id => { Zvuk.dodir(); salji(id); } }));
    } else if (p.tip === 'vise') {
      const sel = new Set(ucenik.odgovor);
      const prekidac = id => { Zvuk.dodir(); sel.has(id) ? sel.delete(id) : sel.add(id); ucenik.odgovor = [...sel]; crtaj(); };
      if (p.unos === 'karta') dio.push(h('div', { klasa: 'prikaz' }, Crtezi.karta('biraj', { odabrano: sel, naKlik: prekidac })));
      else { const pr = prikazPitanja(p); if (pr) dio.push(h('div', { klasa: 'prikaz' }, pr)); dio.push(opcijeEl(p, { odabrano: sel, naKlik: prekidac })); }
      posalji.disabled = sel.size === 0;
      if (p.unos === 'karta') dio.push(h('p', { klasa: 'napomena' }, sel.size ? `Odabrano: ${sel.size}` : 'Dodirni područja na karti.'));
    } else {
      const r = ucenik.odgovor;
      const dodaj = id => {
        Zvuk.dodir();
        const i = r.indexOf(id);
        if (i >= 0) r.splice(i, 1); else if (r.length < p.upute.length) r.push(id);
        crtaj();
      };
      dio.push(mjestaEl(p, r, null));
      if (p.unos === 'brijeg') dio.push(h('div', { klasa: 'prikaz' }, brijegEl(p, r, dodaj)));
      else {
        const op = opcijeEl(p, { naKlik: dodaj });
        [...op.children].forEach((b, i) => { if (r.includes(p.opcije[i].id)) b.classList.add('iskoristena'); });
        dio.push(op);
      }
      dio.push(h('p', { klasa: 'napomena' }, r.length < p.upute.length ? `Sada dodirni: ${p.upute[r.length]}` : 'Sve je popunjeno. Dodirni nešto ponovno ako želiš promijeniti.'));
      posalji.disabled = r.length < p.upute.length;
    }
    if (p.tip !== 'odabir') dio.push(posalji);
    tijelo.replaceChildren(...dio);
  };
  crtaj();
  app.replaceChildren(h('main', { klasa: 'mob' }, traka, vrpca,
    h('div', {}, h('div', { klasa: 'tekst-pitanja' }, p.pitanje), p.napomena ? h('div', { klasa: 'napomena' }, p.napomena) : null), tijelo), zvukGumb());
  const ukupno = p.vrijeme * 1000;
  pokreniSat(performance.now() + s.preostalo_ms, ukupno, (ost, sek) => {
    vrpca.firstChild.style.width = (100 * ost / ukupno) + '%';
    vrpca.classList.toggle('zuri', sek <= 5);
  });
}

function rjesenjeUcenik(s, traka) {
  clearInterval(tikalo);
  const p = P[s.br - 1];
  const u = Number(s.moj_udio);
  const klasa = u === 1 ? 'da' : u > 0 ? 'pola' : 'ne';
  const naslov = s.moj_odgovor == null ? 'Vrijeme je isteklo' : u === 1 ? 'Točno!' : u > 0 ? 'Djelomično točno' : 'Netočno';
  u === 1 ? Zvuk.tocno() : Zvuk.krivo();
  const dio = [h('div', { klasa: 'ishod ' + klasa }, h('div', { klasa: 'veliko' }, naslov), h('div', { klasa: 'bodovi' }, '+' + bodovaRijec(s.moji_bodovi)))];
  if (p.tip === 'odabir') dio.push(opcijeEl(p, { rjesenje: s.rjesenje, odabrano: new Set(s.moj_odgovor ? [s.moj_odgovor] : []) }));
  else if (p.unos === 'karta') dio.push(h('div', { klasa: 'prikaz' }, Crtezi.karta('biraj', { odabrano: new Set(s.moj_odgovor || []), rjesenje: s.rjesenje })));
  else if (p.tip === 'vise') dio.push(opcijeEl(p, { rjesenje: s.rjesenje, odabrano: new Set(s.moj_odgovor || []) }));
  else dio.push(mjestaEl(p, s.moj_odgovor || [], s.rjesenje));
  dio.push(h('div', { klasa: 'objasnjenje' }, s.objasnjenje));
  dio.push(h('p', { klasa: 'mjesto-info' }, `Trenutno si ${s.mjesto}. od ${s.igraca}.`));
  app.replaceChildren(h('main', { klasa: 'mob' }, traka, ...dio), zvukGumb());
}

function krajUcenik(s, traka) {
  const naTronu = s.mjesto <= 3;
  const ikona = { 1: '👑', 2: '🥈', 3: '🥉' }[s.mjesto] || '⛰️';
  setTimeout(() => naTronu ? Zvuk.fanfare() : Zvuk.tocno(), 300);
  app.replaceChildren(h('main', { klasa: 'mob' }, traka,
    h('div', { klasa: 'sredina' },
      h('div', { klasa: 'krunica' }, ikona),
      h('h1', {}, naTronu ? `Na tronu si! ${s.mjesto}. mjesto` : `Tvoje mjesto: ${s.mjesto}.`),
      h('p', { klasa: 'mjesto-info' }, `Ukupno: ${bodovaRijec(s.bodovi)}.`),
      h('p', {}, 'Pogledaj tron na ploči.'),
      h('div', { klasa: 'mjesto-info' }, s.podij.map(r => h('div', {}, `${{ 1: '🥇', 2: '🥈', 3: '🥉' }[r.mjesto]} ${r.nadimak} (${r.bodovi})`))))), zvukGumb());
  localStorage.removeItem('pid4-igrac');
}

// ============================================================
function prikaziGresku(poruka) {
  app.replaceChildren(h('main', { klasa: 'naslovna' }, h('div', {},
    h('h2', {}, 'Nešto nije u redu'), h('p', {}, poruka),
    h('button', { klasa: 'gumb', naClick: () => location.reload() }, 'Pokušaj ponovno'))));
}

function naslovna() {
  history.replaceState(null, '', location.pathname);
  app.replaceChildren(h('main', { klasa: 'naslovna' }, h('div', {},
    h('div', { klasa: 'legenda', 'aria-hidden': 'true' }, ['--nizina', '--brezuljci', '--planine', '--more'].map(b => h('span', { style: `background:var(${b})` }))),
    h('h1', {}, 'Moj zavičaj'),
    h('p', { klasa: 'podnaslov' }, 'Kviz za ponavljanje prirode i društva, 4. razred'),
    h('div', { klasa: 'izbor' },
      h('button', { klasa: 'gumb', naClick: () => { history.replaceState(null, '', '?u'); ulazUcenika(); } }, 'Igram na mobitelu'),
      h('button', { klasa: 'gumb sekundarni', naClick: () => { history.replaceState(null, '', '?ucitelj'); pokreniDomacina(); } }, 'Pokrećem igru za razred')),
    h('p', { klasa: 'napomena', style: 'margin-top:2em' }, h('a', { href: 'zasluge.html', style: 'color:inherit' }, 'Zasluge za fotografije i kartu')))));
}

// Početak
const q = new URLSearchParams(location.search);
if (q.has('ucitelj') && domacin.token) pokreniDomacina();
else if (q.has('ucitelj')) pokreniDomacina();
else if (ucenik.token && (q.has('u') || q.has('kod'))) pokreniUcenika();
else if (q.has('u') || q.has('kod')) ulazUcenika('', q.get('kod') || '');
else if (domacin.token) pokreniDomacina();
else if (ucenik.token) pokreniUcenika();
else naslovna();
