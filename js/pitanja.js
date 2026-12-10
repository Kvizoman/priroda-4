// Generirano iz alati/pitanja-izvor.json (python alati/napravi.py). Ne uređivati ručno.
window.PITANJA = [
 {
  "tip": "odabir",
  "vrijeme": 25,
  "tema": "Moja županija",
  "pitanje": "Od čega se sastoji Bosna i Hercegovina?",
  "prikaz": {
   "vrsta": "karta",
   "mod": "entiteti"
  },
  "opcije": [
   {
    "id": "a",
    "t": "od deset županija i Distrikta Brčko"
   },
   {
    "id": "b",
    "t": "od dva entiteta (Federacija BiH i Republika Srpska) i Distrikta Brčko"
   },
   {
    "id": "c",
    "t": "od tri entiteta"
   },
   {
    "id": "d",
    "t": "od dviju država"
   }
  ],
  "br": 1
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Moja županija",
  "pitanje": "Koliko županija ima Federacija Bosne i Hercegovine?",
  "prikaz": {
   "vrsta": "karta",
   "mod": "zupanije"
  },
  "opcije": [
   {
    "id": "a",
    "t": "8"
   },
   {
    "id": "b",
    "t": "12"
   },
   {
    "id": "c",
    "t": "10"
   },
   {
    "id": "d",
    "t": "21"
   }
  ],
  "br": 2
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Moja županija",
  "pitanje": "Na karti je označena naša županija. Kako se zove?",
  "prikaz": {
   "vrsta": "karta",
   "mod": "zzh"
  },
  "opcije": [
   {
    "id": "a",
    "t": "Hercegovačko-neretvanska"
   },
   {
    "id": "b",
    "t": "Zapadnohercegovačka"
   },
   {
    "id": "c",
    "t": "Hercegbosanska"
   },
   {
    "id": "d",
    "t": "Županija Sarajevo"
   }
  ],
  "br": 3
 },
 {
  "tip": "vise",
  "vrijeme": 30,
  "tema": "Moja županija",
  "pitanje": "Dodirni sve gradove i općine Zapadnohercegovačke županije.",
  "napomena": "Točna su četiri odgovora.",
  "opcije": [
   {
    "id": "a",
    "t": "Široki Brijeg"
   },
   {
    "id": "b",
    "t": "Mostar"
   },
   {
    "id": "c",
    "t": "Grude"
   },
   {
    "id": "d",
    "t": "Ljubuški"
   },
   {
    "id": "e",
    "t": "Livno"
   },
   {
    "id": "f",
    "t": "Posušje"
   }
  ],
  "br": 4
 },
 {
  "tip": "vise",
  "vrijeme": 30,
  "tema": "Moja županija",
  "unos": "karta",
  "pitanje": "Dodirni na karti dvije županije koje graniče s našom.",
  "napomena": "Naša županija je označena zvjezdicom.",
  "opcije": [
   {
    "id": "usk",
    "t": "Unsko-sanska"
   },
   {
    "id": "pos",
    "t": "Posavska"
   },
   {
    "id": "tk",
    "t": "Tuzlanska"
   },
   {
    "id": "zdk",
    "t": "Zeničko-dobojska"
   },
   {
    "id": "bpk",
    "t": "Bosansko-podrinjska"
   },
   {
    "id": "sbk",
    "t": "Srednjobosanska"
   },
   {
    "id": "hnz",
    "t": "Hercegovačko-neretvanska"
   },
   {
    "id": "ks",
    "t": "Županija Sarajevo"
   },
   {
    "id": "hbz",
    "t": "Hercegbosanska"
   },
   {
    "id": "rs",
    "t": "Republika Srpska"
   },
   {
    "id": "brcko",
    "t": "Distrikt Brčko"
   }
  ],
  "br": 5
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Moja županija",
  "pitanje": "Koji je grad središte naše županije?",
  "opcije": [
   {
    "id": "a",
    "t": "Grude"
   },
   {
    "id": "b",
    "t": "Mostar"
   },
   {
    "id": "c",
    "t": "Ljubuški"
   },
   {
    "id": "d",
    "t": "Široki Brijeg"
   }
  ],
  "br": 6
 },
 {
  "tip": "redom",
  "vrijeme": 30,
  "tema": "Izgled zavičaja",
  "pitanje": "Poredaj od najnižeg prema najvišem.",
  "upute": [
   "1. najniže",
   "2.",
   "3.",
   "4. najviše"
  ],
  "opcije": [
   {
    "id": "gora",
    "t": "gora",
    "ikona": "gora"
   },
   {
    "id": "nizina",
    "t": "nizina",
    "ikona": "nizina"
   },
   {
    "id": "planina",
    "t": "planina",
    "ikona": "planina"
   },
   {
    "id": "brezuljak",
    "t": "brežuljak",
    "ikona": "brezuljak"
   }
  ],
  "br": 7
 },
 {
  "tip": "redom",
  "vrijeme": 30,
  "tema": "Izgled zavičaja",
  "unos": "brijeg",
  "pitanje": "Dodirni na crtežu redom: vrh, padinu, podnožje.",
  "upute": [
   "vrh",
   "padina",
   "podnožje"
  ],
  "opcije": [
   {
    "id": "p",
    "t": "srednja točka"
   },
   {
    "id": "v",
    "t": "gornja točka"
   },
   {
    "id": "d",
    "t": "donja točka"
   }
  ],
  "br": 8
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Izgled zavičaja",
  "pitanje": "Kako zovemo manje ravne udubljene površine okružene gorama i planinama?",
  "opcije": [
   {
    "id": "a",
    "t": "doline"
   },
   {
    "id": "b",
    "t": "kotline"
   },
   {
    "id": "c",
    "t": "padine"
   },
   {
    "id": "d",
    "t": "nizine"
   }
  ],
  "br": 9
 },
 {
  "tip": "redom",
  "vrijeme": 30,
  "tema": "Izgled zavičaja",
  "unos": "boje",
  "pitanje": "Kojom bojom se na geografskoj karti označava?",
  "upute": [
   "nizina",
   "brežuljci",
   "gore i planine",
   "more"
  ],
  "opcije": [
   {
    "id": "smeda",
    "t": "smeđa",
    "boja": "#9a5b34"
   },
   {
    "id": "plava",
    "t": "plava",
    "boja": "#2b7bc0"
   },
   {
    "id": "zelena",
    "t": "zelena",
    "boja": "#4f9d4a"
   },
   {
    "id": "zuta",
    "t": "žuta",
    "boja": "#f0c43f"
   }
  ],
  "br": 10
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Zavičaji",
  "pitanje": "Koji je ovo zavičaj?",
  "prikaz": {
   "vrsta": "slika",
   "src": "slike/brezuljci.jpg"
  },
  "opcije": [
   {
    "id": "a",
    "t": "nizinski"
   },
   {
    "id": "b",
    "t": "brežuljkasti"
   },
   {
    "id": "c",
    "t": "gorski i planinski"
   },
   {
    "id": "d",
    "t": "primorski"
   }
  ],
  "br": 11
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Zavičaji",
  "pitanje": "Koji je ovo zavičaj?",
  "prikaz": {
   "vrsta": "slika",
   "src": "slike/primorje.jpg"
  },
  "opcije": [
   {
    "id": "a",
    "t": "nizinski"
   },
   {
    "id": "b",
    "t": "brežuljkasti"
   },
   {
    "id": "c",
    "t": "gorski i planinski"
   },
   {
    "id": "d",
    "t": "primorski"
   }
  ],
  "br": 12
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Zavičaji",
  "pitanje": "Koji je ovo zavičaj?",
  "prikaz": {
   "vrsta": "slika",
   "src": "slike/nizina.jpg"
  },
  "opcije": [
   {
    "id": "a",
    "t": "nizinski"
   },
   {
    "id": "b",
    "t": "brežuljkasti"
   },
   {
    "id": "c",
    "t": "gorski i planinski"
   },
   {
    "id": "d",
    "t": "primorski"
   }
  ],
  "br": 13
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Zavičaji",
  "pitanje": "Koji je ovo zavičaj?",
  "prikaz": {
   "vrsta": "slika",
   "src": "slike/planine.jpg"
  },
  "opcije": [
   {
    "id": "a",
    "t": "nizinski"
   },
   {
    "id": "b",
    "t": "brežuljkasti"
   },
   {
    "id": "c",
    "t": "gorski i planinski"
   },
   {
    "id": "d",
    "t": "primorski"
   }
  ],
  "br": 14
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Nizinski zavičaj",
  "pitanje": "U kojem dijelu Bosne i Hercegovine je nizinski zavičaj?",
  "opcije": [
   {
    "id": "a",
    "t": "na jugu"
   },
   {
    "id": "b",
    "t": "na sjeveru"
   },
   {
    "id": "c",
    "t": "na zapadu"
   },
   {
    "id": "d",
    "t": "na istoku"
   }
  ],
  "br": 15
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Nizinski zavičaj",
  "pitanje": "Što se najviše uzgaja na oranicama nizinskog zavičaja?",
  "opcije": [
   {
    "id": "a",
    "t": "masline i smokve"
   },
   {
    "id": "b",
    "t": "krumpir i zelje"
   },
   {
    "id": "c",
    "t": "pšenica i kukuruz"
   },
   {
    "id": "d",
    "t": "limuni i naranče"
   }
  ],
  "br": 16
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Brežuljkasti zavičaj",
  "pitanje": "Gdje su u brežuljkastom zavičaju najčešće voćnjaci i vinogradi?",
  "opcije": [
   {
    "id": "a",
    "t": "na osunčanim stranama brežuljaka"
   },
   {
    "id": "b",
    "t": "na vrhovima planina"
   },
   {
    "id": "c",
    "t": "u sjeni gustih šuma"
   },
   {
    "id": "d",
    "t": "na golim stijenama"
   }
  ],
  "br": 17
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Gorski i planinski zavičaj",
  "pitanje": "Koji zavičaj zauzima najveći dio Bosne i Hercegovine?",
  "opcije": [
   {
    "id": "a",
    "t": "nizinski"
   },
   {
    "id": "b",
    "t": "primorski"
   },
   {
    "id": "c",
    "t": "brežuljkasti"
   },
   {
    "id": "d",
    "t": "gorski i planinski"
   }
  ],
  "br": 18
 },
 {
  "tip": "odabir",
  "vrijeme": 15,
  "tema": "Primorski zavičaj",
  "pitanje": "Bura je vjetar koji puše s kopna prema moru.",
  "opcije": [
   {
    "id": "t",
    "t": "Točno"
   },
   {
    "id": "n",
    "t": "Netočno"
   }
  ],
  "br": 19
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Primorski zavičaj",
  "pitanje": "Koje voće uspijeva u primorskom zavičaju?",
  "opcije": [
   {
    "id": "a",
    "t": "jabuke, kruške i šljive"
   },
   {
    "id": "b",
    "t": "masline, smokve i mandarine"
   },
   {
    "id": "c",
    "t": "pšenica i kukuruz"
   },
   {
    "id": "d",
    "t": "krumpir i zelje"
   }
  ],
  "br": 20
 },
 {
  "tip": "odabir",
  "vrijeme": 15,
  "tema": "Primorski zavičaj",
  "pitanje": "Uz koje more je primorski zavičaj naše domovine?",
  "opcije": [
   {
    "id": "a",
    "t": "Crno more"
   },
   {
    "id": "b",
    "t": "Panonsko more"
   },
   {
    "id": "c",
    "t": "Jadransko more"
   },
   {
    "id": "d",
    "t": "Sjeverno more"
   }
  ],
  "br": 21
 },
 {
  "tip": "odabir",
  "vrijeme": 15,
  "tema": "Kvaliteta okoliša",
  "pitanje": "Kad skupljamo stari papir, štedimo:",
  "opcije": [
   {
    "id": "a",
    "t": "vodu"
   },
   {
    "id": "b",
    "t": "drveće"
   },
   {
    "id": "c",
    "t": "struju"
   },
   {
    "id": "d",
    "t": "naftu"
   }
  ],
  "br": 22
 },
 {
  "tip": "odabir",
  "vrijeme": 15,
  "tema": "Kvaliteta okoliša",
  "pitanje": "Što znači ovaj znak na ambalaži?",
  "prikaz": {
   "vrsta": "znak"
  },
  "opcije": [
   {
    "id": "a",
    "t": "Opasno, ne diraj!"
   },
   {
    "id": "b",
    "t": "Zabranjeno bacati."
   },
   {
    "id": "c",
    "t": "Proizvod se može preraditi."
   },
   {
    "id": "d",
    "t": "Otrovno."
   }
  ],
  "br": 23
 },
 {
  "tip": "odabir",
  "vrijeme": 20,
  "tema": "Kvaliteta okoliša",
  "pitanje": "Kamo odlažemo stare baterije, boje i lijekove?",
  "opcije": [
   {
    "id": "a",
    "t": "u kantu za kućno smeće"
   },
   {
    "id": "b",
    "t": "zakopamo ih u vrtu"
   },
   {
    "id": "c",
    "t": "u posebne spremnike za opasni otpad"
   },
   {
    "id": "d",
    "t": "u rijeku"
   }
  ],
  "br": 24
 },
 {
  "tip": "vise",
  "vrijeme": 30,
  "tema": "Kvaliteta okoliša",
  "pitanje": "Dodirni sve zaštićene biljke i životinje.",
  "napomena": "Točna su četiri odgovora.",
  "opcije": [
   {
    "id": "visibaba",
    "t": "visibaba",
    "slika": "slike/visibaba.jpg"
   },
   {
    "id": "kokos",
    "t": "kokoš",
    "slika": "slike/kokos.jpg"
   },
   {
    "id": "vuk",
    "t": "vuk",
    "slika": "slike/vuk.jpg"
   },
   {
    "id": "safran",
    "t": "šafran",
    "slika": "slike/safran.jpg"
   },
   {
    "id": "krava",
    "t": "krava",
    "slika": "slike/krava.jpg"
   },
   {
    "id": "orao",
    "t": "orao",
    "slika": "slike/orao.jpg"
   }
  ],
  "br": 25
 }
];
