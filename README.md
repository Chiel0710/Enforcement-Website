# Enforcement — WordPress block theme

Block theme voor [enforcement-bv.nl](https://www.enforcement-bv.nl), omgezet
vanaf de Next.js-site. Hoe u teksten, menu en foto's bewerkt staat in
[`readme.txt`](./readme.txt). Dit bestand gaat over **het thema zelf bijwerken**
en **live zetten**.

## Eerst begrijpen: wat zit in het thema en wat niet

| In het thema (deze map, onder git) | In de database van de site (niet in git) |
| --- | --- |
| Opmaak: `theme.json`, `assets/css`, `assets/js`, lettertypen, iconen | Inhoud van pagina's en berichten |
| Templates (`templates/`), header/footer (`parts/`), patronen (`patterns/`) | Menu ("Hoofdmenu"), logo, site-icoon |
| Techniek in `functions.php` | Fluent Forms-formulier en instellingen, permalinks |
| | Templates/header/footer **die in de Site-editor zijn aangepast** |

Gevolgen:

- Een thema-update verandert **nooit** de inhoud van pagina's of berichten.
- Heeft iemand een template, de header of de footer aangepast via
  *Weergave → Editor*, dan bewaart WordPress die versie in de database en
  **gaat die voor** op het bestand in het thema. Wijzigingen in dat bestand zie
  je dan pas na *Weergave → Editor → Templates → (template) → ⋮ → Reset*.
  Let op: reset gooit de handmatige aanpassingen weg. Neem ze daarom eerst over
  in het themabestand, of laat de template bewust aangepast.

## Thema bijwerken op de live site

### 1. Wijzigen en testen (lokaal)

1. Pas het thema lokaal aan (Local-site `enforcement-wp.local`).
2. Controleer de belangrijkste pagina's op desktop en mobiel, en open een paar
   pagina's in de editor: er mogen geen meldingen "Dit blok bevat onverwachte
   of ongeldige inhoud" verschijnen.
3. Verhoog het versienummer in `style.css` (`Version: 1.0.1` → `1.0.2`).
   Dat is nodig: CSS en JavaScript worden met dit nummer geladen, dus zonder
   ophoging blijven bezoekers de oude bestanden uit hun cache zien.
4. Commit:

   ```bash
   git add -A
   git commit -m "Korte omschrijving van de wijziging"
   git tag v1.0.2
   ```

### 2. Release-zip maken

Vanuit deze map:

```bash
git archive --format=zip --prefix=enforcement/ -o ../enforcement-1.0.2.zip v1.0.2
```

De zip bevat precies wat er gecommit is, in een map `enforcement/`, zonder
`.gitignore`/`.gitattributes`. Niet-gecommitte wijzigingen zitten er dus niet in.

### 3. Back-up van de live site

Maak vóór elke update een back-up van **bestanden én database** (via het
hostingpaneel of een back-upplugin). Zo kunt u altijd terug.

### 4. Uploaden (kies één manier)

**A. Via wp-admin (eenvoudigst)**

1. *Weergave → Thema's → Nieuw thema → Thema uploaden* en kies de zip.
2. WordPress ziet dat het thema al bestaat en toont een vergelijking.
   Kies de knop om **de huidige versie te vervangen door de geüploade**.

**B. Via SFTP**

1. Upload de inhoud van de zip naar `wp-content/themes/enforcement/` op de
   server en overschrijf de bestaande bestanden.
2. Bestanden die u uit het thema heeft verwijderd, moet u ook op de server
   verwijderen (SFTP doet dat niet vanzelf).

**C. Via git op de server** (alleen als de hosting SSH en git heeft)

```bash
cd wp-content/themes/enforcement
git pull
```

Hiervoor moet het thema op de server een clone zijn van een (privé) remote,
bijvoorbeeld GitHub. Zet in dat geval nooit wachtwoorden of sleutels in het thema.

### 5. Na de update

1. Leeg de cache: hostingcache, cacheplugin en eventueel CDN.
2. Bekijk Home, een dienstpagina, Projecten (test het filter), Nieuws en
   Contact (verstuur een testbericht).
3. Ziet een template, de header of de footer er niet uit zoals verwacht? Kijk
   dan of die in de Site-editor is aangepast (zie hierboven).

**Terugdraaien:** upload de vorige release-zip (`git archive … v1.0.1`) op
dezelfde manier, of zet de back-up terug.

## De allereerste keer live zetten

Bij de eerste overzetting gaat het om **de hele site** (database + uploads),
niet alleen om het thema. Gebruik daarvoor een migratieplugin of de tools van
uw hosting. Controleer daarna:

- **WordPress 7.1 of nieuwer** en **PHP 8.2+**. Het thema gebruikt het
  Icoon-blok en het Kruimelpad-blok uit WordPress 7.
- **Fluent Forms** is geïnstalleerd en actief. Het contactformulier heeft ID 3
  en de Contactpagina gebruikt `[fluentform id="3"]`. Krijgt het formulier op
  live een ander ID, pas dan die shortcode aan. Controleer onder
  *Fluent Forms → Contactformulier → Instellingen → E-mailmeldingen* dat
  meldingen naar `info@enforcement-bv.nl` gaan, en verstuur een testbericht.
- **Menu:** de header verwijst naar het navigatiemenu met ID 34
  (`parts/header.html`, `"ref":34`). Heeft het menu "Hoofdmenu" op live een
  ander ID, kies het dan opnieuw: *Weergave → Editor → Header → Navigatie-blok →
  menu kiezen*.
- **Permalinks:** *Instellingen → Permalinks → Aangepaste structuur*
  `/nieuws/%postname%/`. Eén keer op **Opslaan** klikken zorgt dat de
  bericht-URL's werken.
- **Lezen:** *Instellingen → Lezen*: statische voorpagina "Home",
  berichtenpagina "Nieuws".
- **Site-icoon en logo:** *Instellingen → Algemeen → Site-icoon* en het logo
  in de header.
- **Domein:** controleer dat interne links naar `https://www.enforcement-bv.nl`
  wijzen en niet naar `enforcement-wp.local`. Een migratieplugin vervangt dit
  meestal automatisch. Anders kan het met een zoek-en-vervang-plugin.

## Mappen

```
theme.json        kleuren, typografie, ruimtes, knopstijl
style.css         themaheader (naam, versie)
functions.php     styles/scripts laden, iconen, kruimelpad, veld fotoplek
templates/        paginasjablonen (voorpagina, pagina, bericht, nieuws, 404)
parts/            header en footer
patterns/         herbruikbare secties (+ → Patronen → Enforcement)
styles/blocks/    blokstijlen (kaart, knopvarianten)
assets/           CSS, JavaScript, lettertypen (Manrope, Inter), Lucide-iconen
```
