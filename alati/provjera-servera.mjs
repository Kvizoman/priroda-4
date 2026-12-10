// Provjera poslužitelja izvana (kao preglednik, javnim ključem).
// Pokretanje: node alati/provjera-servera.mjs
// Stvori igru, tri igrača odigraju svih 25 pitanja, provjerava bodovanje i zaštitu. Na kraju briše igru.
import { readFileSync } from 'node:fs';

const URL_ = 'https://grqffohspomdvmhigcfv.supabase.co';
const KLJUC = 'sb_publishable__EsTtFNpWLznn-N522oqxg_xDyHPqKM';
const izvor = JSON.parse(readFileSync(new URL('./pitanja-izvor.json', import.meta.url), 'utf8'));

let ok = 0, pad = 0;
const provjeri = (uvjet, opis) => { if (uvjet) { ok++; } else { pad++; console.log('PAD:', opis); } };
async function rpc(ime, tijelo) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${ime}`, {
    method: 'POST', headers: { apikey: KLJUC, 'Content-Type': 'application/json' }, body: JSON.stringify(tijelo ?? {}) });
  const t = await r.text();
  return { status: r.status, d: t ? JSON.parse(t) : null };
}
const cekaj = ms => new Promise(r => setTimeout(r, ms));

// 1. Tablice nisu dostupne izravno
for (const t of ['rjesenja', 'igre', 'igraci', 'odgovori']) {
  const r = await fetch(`${URL_}/rest/v1/${t}?select=*`, { headers: { apikey: KLJUC, 'Accept-Profile': 'razred' } });
  provjeri(r.status >= 400, `tablica razred.${t} ne smije biti čitljiva (status ${r.status})`);
}

// 2. Nova igra
const nova = (await rpc('razred_nova_igra')).d;
provjeri(/^\d{4}$/.test(nova.kod) && nova.ukupno === 25, 'nova igra ima kod od 4 znamenke i 25 pitanja');
const T = nova.token;

// 3. Pridruživanje
const A = (await rpc('razred_pridruzi', { p_kod: nova.kod, p_nadimak: 'Sova' })).d;
const B = (await rpc('razred_pridruzi', { p_kod: nova.kod, p_nadimak: 'Lisica' })).d;
const C = (await rpc('razred_pridruzi', { p_kod: nova.kod, p_nadimak: 'Jež' })).d;
provjeri(A.token && B.token && C.token, 'tri igrača ušla');
provjeri((await rpc('razred_pridruzi', { p_kod: nova.kod, p_nadimak: 'sova' })).d.greska, 'isti nadimak (druga velika slova) odbijen');
provjeri((await rpc('razred_pridruzi', { p_kod: '0000x', p_nadimak: 'Neki' })).d.greska, 'krivi kod odbijen');
provjeri((await rpc('razred_pridruzi', { p_kod: nova.kod, p_nadimak: 'X' })).d.greska, 'prekratak nadimak odbijen');
const Z = (await rpc('razred_pridruzi', { p_kod: nova.kod, p_nadimak: 'Uljez' })).d;
let s = (await rpc('razred_domacin', { p_token: T, p_akcija: 'izbaci', p_nadimak: 'Uljez' })).d;
provjeri(s.igraca === 3 && !s.igraci.includes('Uljez'), 'izbacivanje igrača');
provjeri((await rpc('razred_stanje_igraca', { p_token: Z.token })).d.faza === 'izbacen', 'izbačeni vidi da je izbačen');
provjeri((await rpc('razred_domacin', { p_token: crypto.randomUUID(), p_akcija: 'dalje' })).d.faza === 'nema', 'tuđi token ne upravlja igrom');

// 4. Odgovor prije početka odbijen
provjeri((await rpc('razred_odgovori', { p_token: A.token, p_br: 1, p_odgovor: 'b' })).d.greska, 'odgovor prije pitanja odbijen');

// 5. Igra: A uvijek točno, B uvijek krivo, C djelomično/ne odgovara
const krivo = p => p.tip === 'odabir' ? p.opcije.find(o => o.id !== p.rjesenje).id
  : p.tip === 'vise' ? p.opcije.filter(o => !p.rjesenje.includes(o.id)).map(o => o.id)
  : [...p.rjesenje.slice(1), p.rjesenje[0]];
let ocekA = 0;
for (let i = 0; i < izvor.length; i++) {
  const p = izvor[i], br = i + 1;
  s = (await rpc('razred_domacin', { p_token: T, p_akcija: 'dalje' })).d;
  provjeri(s.faza === 'pitanje' && s.br === br, `pitanje ${br} otvoreno`);
  const sa = (await rpc('razred_stanje_igraca', { p_token: A.token })).d;
  provjeri(sa.faza === 'pitanje' && sa.rjesenje === undefined, `pitanje ${br}: igrač ne dobiva rješenje dok traje`);
  await rpc('razred_odgovori', { p_token: A.token, p_br: br, p_odgovor: p.rjesenje });
  await rpc('razred_odgovori', { p_token: B.token, p_br: br, p_odgovor: krivo(p) });
  if (br === 4) await rpc('razred_odgovori', { p_token: C.token, p_br: br, p_odgovor: ['a', 'c'] }); // pola točno
  if (br === 7) await rpc('razred_odgovori', { p_token: C.token, p_br: br, p_odgovor: ['nizina', 'brezuljak', 'planina', 'gora'] });
  // drugi odgovor istog igrača ne mijenja ništa
  await rpc('razred_odgovori', { p_token: B.token, p_br: br, p_odgovor: p.rjesenje });
  s = (await rpc('razred_domacin', { p_token: T, p_akcija: 'zatvori' })).d;
  provjeri(s.faza === 'rjesenje' && JSON.stringify(s.rjesenje) === JSON.stringify(p.rjesenje), `pitanje ${br}: rješenje prikazano domaćinu`);
  provjeri(s.tocnih === 1, `pitanje ${br}: točno odgovorio samo jedan (dobiveno ${s.tocnih})`);
  const ra = (await rpc('razred_stanje_igraca', { p_token: A.token })).d;
  const rb = (await rpc('razred_stanje_igraca', { p_token: B.token })).d;
  provjeri(Number(ra.moj_udio) === 1 && ra.moji_bodovi >= 500 && ra.moji_bodovi <= 1000, `pitanje ${br}: A točno, ${ra.moji_bodovi} bodova`);
  provjeri(Number(rb.moj_udio) === 0 && rb.moji_bodovi === 0, `pitanje ${br}: B krivo, 0 bodova (dobiveno ${rb.moji_bodovi})`);
  ocekA += ra.moji_bodovi;
  if (br === 4 || br === 7) {
    const rc = (await rpc('razred_stanje_igraca', { p_token: C.token })).d;
    provjeri(Number(rc.moj_udio) === 0.5, `pitanje ${br}: C pola točno (udio ${rc.moj_udio})`);
  }
  if (br === 1) {
    provjeri((await rpc('razred_odgovori', { p_token: C.token, p_br: 1, p_odgovor: 'b' })).d.greska, 'odgovor nakon zatvaranja odbijen');
    provjeri(s.raspodjela.b === 1 && Object.values(s.raspodjela).reduce((a, b) => a + b, 0) === 2, 'raspodjela odgovora');
  }
}
// 6. Automatsko zatvaranje kad svi odgovore: provjereno posebno na kraćoj igri niže
s = (await rpc('razred_domacin', { p_token: T, p_akcija: 'dalje' })).d;
provjeri(s.faza === 'kraj', 'igra završila nakon 25. pitanja');
const kA = (await rpc('razred_stanje_igraca', { p_token: A.token })).d;
provjeri(kA.bodovi === ocekA, `zbroj bodova A (${kA.bodovi}) = zbroj po pitanjima (${ocekA})`);
provjeri(kA.podij[0].nadimak === 'Sova' && kA.podij.length === 3 && kA.podij[2].nadimak === 'Lisica', 'podij: Sova 1., Lisica 3.');
provjeri(s.ljestvica.length === 3 && s.ljestvica[0].bodovi === ocekA, 'ljestvica domaćina');
provjeri((await rpc('razred_pridruzi', { p_kod: nova.kod, p_nadimak: 'Kasni' })).d.greska, 'ulazak u završenu igru odbijen');

// 7. Automatsko zatvaranje: druga igra, jedan igrač
const g2 = (await rpc('razred_nova_igra')).d;
const D = (await rpc('razred_pridruzi', { p_kod: g2.kod, p_nadimak: 'Medo' })).d;
await rpc('razred_domacin', { p_token: g2.token, p_akcija: 'dalje' });
await rpc('razred_odgovori', { p_token: D.token, p_br: 1, p_odgovor: 'b' });
s = (await rpc('razred_domacin', { p_token: g2.token })).d;
provjeri(s.faza === 'rjesenje', 'pitanje se samo zatvara kad svi odgovore');

// 8. Brisanje
provjeri((await rpc('razred_domacin', { p_token: T, p_akcija: 'obrisi' })).d.faza === 'nema', 'igra obrisana');
provjeri((await rpc('razred_stanje_igraca', { p_token: A.token })).d.faza === 'nema', 'igrači obrisani s igrom');
await rpc('razred_domacin', { p_token: g2.token, p_akcija: 'obrisi' });
await rpc('razred_domacin', { p_token: nova.token, p_akcija: 'obrisi' });

console.log(`\n${ok} provjera prošlo, ${pad} palo.`);
process.exit(pad ? 1 : 0);
