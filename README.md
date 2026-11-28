# Referendum ZIURS (6. 12. 2026) — Neodvisna raziskava in razlaga

Projekt za celovito, pregledno in na podatkih temelječo razlago **Zakona o interventnih ukrepih za razvoj Slovenije (ZIURS)**, o katerem bomo odločali na zakonodajnem referendumu **6. decembra 2026**.

## Cilj projekta
1. Natančno razumeti vsak ukrep v zakonu (primerjava *prej vs. potem* vseh 10 spremenjenih zakonov in 3 začasnih ukrepov).
2. Oceniti posledice za državni proračun, ZPIZ in ZZZS na podlagi uradnih ocen in neodvisnih analiz.
3. Prikazati konkreten vpliv na vsakdanje življenje različnih skupin prebivalcev.
4. Preveriti mednarodne izkušnje držav, ki so podobne ukrepe že uvedle.
5. Izdelati in objaviti preprosto, razumljivo informativno spletno stran.

## Struktura repozitorija
- `interventni zakon za razvoj slovenije 2026.pdf` — uradno besedilo ZIURS (sprejeto v DZ 11. 5. 2026, EPA 15-X)
- `raziskava/` — 13 strukturiranih dokumentov s pravno primerjavo, proračunskimi ocenami, izračuni plač/normirancev/pokojnin/najemnin/DDV/zdravstva in mednarodnimi primerjavami
- `docs/` — statična, odzivna informativna spletna stran (HTML/CSS/JS brez zunanjih gradilnih odvisnosti)

## Lokalni ogled in objava spletne strani
- **Lokalni ogled:** odprite `docs/index.html` neposredno v brskalniku ali zaženite:
  ```bash
  python3 -m http.server 8080 --directory docs
  ```
  in obiščite `http://localhost:8080`.
- **Brezplačna objava na GitHub Pages:** potisnite repozitorij na GitHub, v nastavitvah repozitorija odprite **Settings → Pages → Source: Deploy from a branch**, izberite vejo `main` in mapo `/docs`. Stran bo v minuti javno dostopna.
