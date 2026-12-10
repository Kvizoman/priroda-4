-- Kviz uživo za razred (priroda i društvo, 4. razred).
-- Zasebna shema `razred`, ne dira shemu `igra` kviza "Guglaj ako smiješ".
-- Tablice su zatvorene (RLS bez pravila, bez ovlasti za anon); sve ide preko javnih RPC funkcija.

create schema if not exists razred;
revoke all on schema razred from public, anon, authenticated;

create table razred.rjesenja (
  br       int primary key,
  tip      text not null check (tip in ('odabir','vise','redom')),
  rjesenje jsonb not null,
  vrijeme  int not null check (vrijeme between 5 and 120),
  objasnjenje text not null default ''
);

create table razred.igre (
  id             uuid primary key default gen_random_uuid(),
  kod            text not null unique,
  domacin_token  uuid not null default gen_random_uuid(),
  faza           text not null default 'cekanje' check (faza in ('cekanje','pitanje','rjesenje','kraj')),
  br             int not null default 0,
  ukupno         int not null,
  pocetak        timestamptz,
  rok            timestamptz,
  stvorena       timestamptz not null default now()
);

create table razred.igraci (
  id        uuid primary key default gen_random_uuid(),
  igra      uuid not null references razred.igre(id) on delete cascade,
  token     uuid not null unique default gen_random_uuid(),
  nadimak   text not null,
  bodovi    int not null default 0,
  izbacen   boolean not null default false,
  stvoren   timestamptz not null default now()
);
create unique index igraci_nadimak on razred.igraci (igra, lower(nadimak));

create table razred.odgovori (
  igrac    uuid not null references razred.igraci(id) on delete cascade,
  igra     uuid not null references razred.igre(id) on delete cascade,
  br       int not null,
  odgovor  jsonb not null,
  udio     numeric not null,
  bodovi   int not null,
  ms       int not null,
  primary key (igrac, br)
);
create index odgovori_igra_br on razred.odgovori (igra, br);

alter table razred.rjesenja enable row level security;
alter table razred.igre     enable row level security;
alter table razred.igraci   enable row level security;
alter table razred.odgovori enable row level security;
revoke all on all tables in schema razred from public, anon, authenticated;

-- Pomoćno: bodovanje jednog odgovora (udio točnosti 0..1).
create or replace function razred._udio(p_tip text, p_rj jsonb, p_od jsonb)
returns numeric language plpgsql immutable set search_path = '' as $$
declare n int; pogodak int := 0; krivo int := 0; i int; x text;
begin
  if p_tip = 'odabir' then
    return case when p_od = p_rj then 1 else 0 end;
  elsif p_tip = 'vise' then
    if jsonb_typeof(p_od) <> 'array' then return 0; end if;
    n := jsonb_array_length(p_rj);
    for x in select distinct jsonb_array_elements_text(p_od) loop
      if p_rj ? x then pogodak := pogodak + 1; else krivo := krivo + 1; end if;
    end loop;
    return greatest(0, (pogodak - krivo)::numeric / n);
  else -- redom
    if jsonb_typeof(p_od) <> 'array' then return 0; end if;
    n := jsonb_array_length(p_rj);
    for i in 0 .. n - 1 loop
      if p_od -> i = p_rj -> i then pogodak := pogodak + 1; end if;
    end loop;
    return pogodak::numeric / n;
  end if;
end $$;

-- Pomoćno: ljestvica igre.
create or replace function razred._ljestvica(p_igra uuid, p_n int)
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('nadimak', nadimak, 'bodovi', bodovi, 'mjesto', mjesto) order by mjesto, nadimak), '[]'::jsonb)
  from (
    select nadimak, bodovi, rank() over (order by bodovi desc) as mjesto
    from razred.igraci where igra = p_igra and not izbacen
  ) t where mjesto <= p_n;
$$;

-- Pomoćno: zatvori pitanje ako je isteklo vrijeme ili su svi odgovorili.
create or replace function razred._mozda_zatvori(p_igra uuid)
returns void language plpgsql set search_path = '' as $$
declare g razred.igre; n_igraca int; n_odg int;
begin
  select * into g from razred.igre where id = p_igra for update;
  if g.faza <> 'pitanje' then return; end if;
  select count(*) into n_igraca from razred.igraci where igra = p_igra and not izbacen;
  select count(*) into n_odg from razred.odgovori o join razred.igraci i on i.id = o.igrac
    where o.igra = p_igra and o.br = g.br and not i.izbacen;
  if now() > g.rok + interval '1 second' or (n_igraca > 0 and n_odg >= n_igraca) then
    update razred.igre set faza = 'rjesenje' where id = p_igra;
  end if;
end $$;

-- Nova igra (učiteljica). Usput briše igre starije od 6 sati.
create or replace function public.razred_nova_igra()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text; g razred.igre; n int;
begin
  delete from razred.igre where stvorena < now() - interval '6 hours';
  if (select count(*) from razred.igre where stvorena > now() - interval '1 hour') >= 30 then
    raise exception 'Previše novih igara u kratkom vremenu. Pokušaj za koju minutu.';
  end if;
  select count(*) into n from razred.rjesenja;
  loop
    k := lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');
    exit when not exists (select 1 from razred.igre where kod = k);
  end loop;
  insert into razred.igre (kod, ukupno) values (k, n) returning * into g;
  return jsonb_build_object('kod', g.kod, 'token', g.domacin_token, 'ukupno', g.ukupno);
end $$;

-- Učenik ulazi u igru.
create or replace function public.razred_pridruzi(p_kod text, p_nadimak text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g razred.igre; nad text; t uuid;
begin
  select * into g from razred.igre where kod = trim(p_kod);
  if not found then return jsonb_build_object('greska', 'Igra s tim kodom ne postoji. Provjeri broj na ploči.'); end if;
  if g.faza = 'kraj' then return jsonb_build_object('greska', 'Ova igra je završila.'); end if;
  nad := regexp_replace(trim(coalesce(p_nadimak, '')), '\s+', ' ', 'g');
  if char_length(nad) < 2 or char_length(nad) > 14 then
    return jsonb_build_object('greska', 'Nadimak treba imati od 2 do 14 znakova.');
  end if;
  if (select count(*) from razred.igraci where igra = g.id) >= 40 then
    return jsonb_build_object('greska', 'Igra je puna (40 igrača).');
  end if;
  if exists (select 1 from razred.igraci where igra = g.id and lower(nadimak) = lower(nad)) then
    return jsonb_build_object('greska', 'Taj nadimak je zauzet. Odaberi drugi.');
  end if;
  insert into razred.igraci (igra, nadimak) values (g.id, nad) returning token into t;
  return jsonb_build_object('token', t, 'nadimak', nad);
end $$;

-- Stanje za učenika (poziva se svake sekunde).
create or replace function public.razred_stanje_igraca(p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare i razred.igraci; g razred.igre; o razred.odgovori; rj razred.rjesenja; mjesto int; n int; r jsonb;
begin
  select * into i from razred.igraci where token = p_token;
  if not found then return jsonb_build_object('faza', 'nema'); end if;
  if i.izbacen then return jsonb_build_object('faza', 'izbacen'); end if;
  select * into g from razred.igre where id = i.igra;
  select count(*) + 1 into mjesto from razred.igraci where igra = g.id and not izbacen and bodovi > i.bodovi;
  select count(*) into n from razred.igraci where igra = g.id and not izbacen;
  select * into o from razred.odgovori where igrac = i.id and br = g.br;
  r := jsonb_build_object('faza', g.faza, 'br', g.br, 'ukupno', g.ukupno, 'nadimak', i.nadimak,
        'bodovi', i.bodovi, 'mjesto', mjesto, 'igraca', n, 'odgovorio', o.igrac is not null);
  if g.faza = 'pitanje' then
    r := r || jsonb_build_object('preostalo_ms', greatest(0, (extract(epoch from (g.rok - now())) * 1000)::int));
  elsif g.faza = 'rjesenje' then
    select * into rj from razred.rjesenja where br = g.br;
    r := r || jsonb_build_object('rjesenje', rj.rjesenje, 'objasnjenje', rj.objasnjenje, 'moj_udio', coalesce(o.udio, 0),
          'moji_bodovi', coalesce(o.bodovi, 0), 'moj_odgovor', o.odgovor);
  elsif g.faza = 'kraj' then
    r := r || jsonb_build_object('podij', razred._ljestvica(g.id, 3));
  end if;
  return r;
end $$;

-- Učenik šalje odgovor. Vrijeme mjeri poslužitelj.
create or replace function public.razred_odgovori(p_token uuid, p_br int, p_odgovor jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare i razred.igraci; g razred.igre; rj razred.rjesenja; ms int; u numeric; b int;
begin
  select * into i from razred.igraci where token = p_token;
  if not found or i.izbacen then return jsonb_build_object('greska', 'Nisi u igri.'); end if;
  select * into g from razred.igre where id = i.igra;
  if g.faza <> 'pitanje' or g.br <> p_br or now() > g.rok + interval '1.5 seconds' then
    return jsonb_build_object('greska', 'Vrijeme za ovo pitanje je isteklo.');
  end if;
  if exists (select 1 from razred.odgovori where igrac = i.id and br = p_br) then
    return jsonb_build_object('ok', true);
  end if;
  select * into rj from razred.rjesenja where br = p_br;
  ms := least(rj.vrijeme * 1000, greatest(0, (extract(epoch from (now() - g.pocetak)) * 1000)::int));
  u := razred._udio(rj.tip, rj.rjesenje, p_odgovor);
  b := round(u * (500 + 500 * (1 - ms::numeric / (rj.vrijeme * 1000))));
  insert into razred.odgovori (igrac, igra, br, odgovor, udio, bodovi, ms) values (i.id, g.id, p_br, p_odgovor, u, b, ms);
  update razred.igraci set bodovi = bodovi + b where id = i.id;
  return jsonb_build_object('ok', true);
end $$;

-- Učiteljica: stanje i upravljanje igrom.
-- p_akcija: 'stanje' | 'dalje' | 'zatvori' | 'izbaci' (p_nadimak) | 'obrisi'
create or replace function public.razred_domacin(p_token uuid, p_akcija text default 'stanje', p_nadimak text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g razred.igre; rj razred.rjesenja; r jsonb; n int; n_odg int; rasp jsonb;
begin
  select * into g from razred.igre where domacin_token = p_token;
  if not found then return jsonb_build_object('faza', 'nema'); end if;

  if p_akcija = 'obrisi' then
    delete from razred.igre where id = g.id;
    return jsonb_build_object('faza', 'nema');
  elsif p_akcija = 'izbaci' then
    update razred.igraci set izbacen = true where igra = g.id and lower(nadimak) = lower(p_nadimak);
  elsif p_akcija = 'zatvori' and g.faza = 'pitanje' then
    update razred.igre set faza = 'rjesenje' where id = g.id;
  elsif p_akcija = 'dalje' and g.faza in ('cekanje', 'rjesenje') then
    if g.br >= g.ukupno then
      update razred.igre set faza = 'kraj' where id = g.id;
    else
      select * into rj from razred.rjesenja where br = g.br + 1;
      update razred.igre set faza = 'pitanje', br = g.br + 1, pocetak = now(),
        rok = now() + make_interval(secs => rj.vrijeme) where id = g.id;
    end if;
  end if;

  perform razred._mozda_zatvori(g.id);
  select * into g from razred.igre where id = g.id;

  select count(*) into n from razred.igraci where igra = g.id and not izbacen;
  select count(*) into n_odg from razred.odgovori o join razred.igraci i on i.id = o.igrac
    where o.igra = g.id and o.br = g.br and not i.izbacen;
  r := jsonb_build_object('kod', g.kod, 'faza', g.faza, 'br', g.br, 'ukupno', g.ukupno,
        'igraca', n, 'odgovorilo', n_odg,
        'igraci', (select coalesce(jsonb_agg(nadimak order by stvoren), '[]'::jsonb) from razred.igraci where igra = g.id and not izbacen));
  if g.faza = 'pitanje' then
    r := r || jsonb_build_object('preostalo_ms', greatest(0, (extract(epoch from (g.rok - now())) * 1000)::int));
  elsif g.faza = 'rjesenje' then
    select * into rj from razred.rjesenja where br = g.br;
    select coalesce(jsonb_object_agg(k, c), '{}'::jsonb) into rasp from (
      select o.odgovor #>> '{}' as k, count(*) as c from razred.odgovori o
      join razred.igraci i on i.id = o.igrac
      where o.igra = g.id and o.br = g.br and not i.izbacen and jsonb_typeof(o.odgovor) = 'string'
      group by 1) t;
    r := r || jsonb_build_object('rjesenje', rj.rjesenje, 'objasnjenje', rj.objasnjenje, 'raspodjela', rasp,
          'tocnih', (select count(*) from razred.odgovori o join razred.igraci i on i.id = o.igrac
                     where o.igra = g.id and o.br = g.br and o.udio = 1 and not i.izbacen),
          'ljestvica', razred._ljestvica(g.id, 5));
  elsif g.faza = 'kraj' then
    r := r || jsonb_build_object('ljestvica', razred._ljestvica(g.id, 40));
  end if;
  return r;
end $$;

revoke all on function razred._udio(text, jsonb, jsonb) from public;
revoke all on function razred._ljestvica(uuid, int) from public;
revoke all on function razred._mozda_zatvori(uuid) from public;
revoke all on function public.razred_nova_igra() from public;
revoke all on function public.razred_pridruzi(text, text) from public;
revoke all on function public.razred_stanje_igraca(uuid) from public;
revoke all on function public.razred_odgovori(uuid, int, jsonb) from public;
revoke all on function public.razred_domacin(uuid, text, text) from public;
grant execute on function public.razred_nova_igra() to anon;
grant execute on function public.razred_pridruzi(text, text) to anon;
grant execute on function public.razred_stanje_igraca(uuid) to anon;
grant execute on function public.razred_odgovori(uuid, int, jsonb) to anon;
grant execute on function public.razred_domacin(uuid, text, text) to anon;
