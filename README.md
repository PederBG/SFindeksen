# SF-Indeksen, kodebase

Dette er en offentlig, renset eksport av kildekoden til webappen SF-Indeksen.

## Bevisst utelatt

- rådata og normaliserte datasett
- genererte analyser, inkludert `app/data/analysis.json`
- kilde- og datainnhentingsskript
- Sites-prosjektidentitet og hostingkonfigurasjon
- lokale miljøfiler, byggfiler og avhengigheter
- nøkler, tokens og andre hemmeligheter

Applikasjonen importerer `app/data/analysis.json`. Denne filen må leveres lokalt
fra den private datapipelinen før appen kan bygges eller kjøres. Den skal ikke
committes til et offentlig repository.

## Lokal oppstart

Når den private analysefilen er lagt på plass:

```bash
npm ci
npm run dev
```

Produksjonsbygg:

```bash
npm run build
```

Nettsiden er et uoffisielt og uavhengig prosjekt basert på det offisielle
programmet for Sikkerhetsfestivalen.
