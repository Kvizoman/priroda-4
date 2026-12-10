# Moj zavičaj, kviz uživo za 4. razred

Kviz za ponavljanje prirode i društva. Učiteljica pokreće igru na projektoru, učenici igraju na mobitelima, a na kraju se prikazuje tron s tri prva mjesta.

## Kako se igra
1. Učiteljica otvori https://kvizoman.github.io/priroda-4/?ucitelj (ili naslovnu i "Pokrećem igru za razred"). Na ekranu se pojavi broj igre i QR kod.
2. Učenici skeniraju QR kod ili otvore kvizoman.github.io/priroda-4, upišu broj igre i nadimak (ne pravo ime).
3. Neprimjeren nadimak uklanja se dodirom na njega u čekaonici.
4. "Počni kviz". Pitanje se samo zatvara kad svi odgovore ili istekne vrijeme. "Prikaži rješenje" ga zatvara odmah.
5. Nakon 25. pitanja: "Na tron!". Na kraju "Završi i obriši igru" briše nadimke i bodove. Igre starije od 6 sati brišu se same.

Bodovi: točan odgovor 500 do 1000 (brži više). Kod pitanja s više odgovora i redoslijeda dobiva se dio bodova za djelomično točan odgovor.

## Datoteke
- `index.html`, `css/`, `js/`, `slike/`, `font/`, `qr.svg`, `izohipse.svg`, `zasluge.html`: stranica.
- `js/pitanja.js`: generirano, bez rješenja.
- `alati/napravi.py`: iz `alati/pitanja-izvor.json` (samo lokalno, s rješenjima) gradi `js/pitanja.js`, `js/karta.js`, `supabase/0002_rjesenja.sql` i `qr.svg`.
- `alati/provjera-servera.mjs`: odigra cijelu igru preko poslužitelja i provjeri bodovanje (`node alati/provjera-servera.mjs`).
- `supabase/0001_razred.sql`: shema `razred` i funkcije u Supabaseu.

## Izmjena pitanja
1. Uredi `alati/pitanja-izvor.json`.
2. `python alati/napravi.py`
3. Sadržaj `supabase/0002_rjesenja.sql` izvrši u Supabaseu (SQL editor).
4. Objavi stranicu (git push).
