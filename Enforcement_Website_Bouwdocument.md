# Enforcement B.V. — Website: Content & Bouwdocument (definitief)

**Doel:** één compleet bronbestand voor de nieuwe website. Bevat alle teksten, de sectie-opbouw per pagina, het designsysteem en de resterende aandachtspunten. Bedoeld als input voor Claude Code / VS Code (Next.js). Dit document vervangt de eerdere losse teksten.

**Conventie:** `[[TODO: …]]` = nog aan te leveren/aan te vullen. Alle overige tekst is definitief en mag 1-op-1 worden overgenomen.

> ⚠️ **Adreswijziging:** het bedrijf zit niet meer in Oude-Tonge. Nieuw adres = **Emmalaan 5A, 3247 AE Dirksland**. Overal gebruiken (ook de huidige live site moet nog worden aangepast).

---

# 1. Uitgangspunten

- **Bedrijf:** Enforcement B.V. — onafhankelijk adviesbureau, opgericht in 2012.
- **Specialismen:** veiligheid, asbest, sloop, chroom-6. Aangevuld met projectmanagement en kwaliteitssystemen.
- **Kernboodschap:** onafhankelijk (adviseert, saneert/sloopt niet zelf), veiligheidskundig onderbouwd (MVK-gediplomeerd), van inventarisatie tot oplevering.
- **Werkgebied:** landelijk NL + België, afhankelijk van de opdracht.
- **Doelgroep:** alle klanten — corporaties, aannemers, sloopbedrijven, gemeenten, vastgoedeigenaren, particulieren.
- **Toon:** zakelijk, deskundig, toegankelijk, no-nonsense.

---

# 2. Designsysteem

Zie ook het aparte bestand **Enforcement_Brand_Guidelines.pdf**.

### 2.1 Kleuren (tokens)

| Rol | Naam | HEX |
|-----|------|-----|
| Primair | Limoengroen | `#7CB324` |
| Primair | Donkerblauw | `#000064` |
| Tint | Groen licht | `#9CCB4E` |
| Tint | Blauw licht | `#3D3D82` |
| Shade | Groen donker | `#5E8A18` |
| Shade | Blauw diep | `#00003C` |
| Neutraal | Wit | `#FFFFFF` |
| Neutraal | Lichtgrijs | `#EDEEF2` |

Suggestie: donkerblauw voor koppen/vlakken, limoengroen als accent (knoppen, iconen, highlights), lichtgrijs voor secties/afwisseling.

### 2.2 Typografie
- **Koppen / display:** Montserrat (700–800).
- **Bodytekst:** Open Sans (400–600).
- **Accent / labels:** Roboto Mono (optioneel).

### 2.3 Logo-gebruik
- Lichte achtergrond: kleurenlogo (navy + groen).
- Donkerblauwe of groene achtergrond: witte logoversie.
- Vrijruimte rondom logo = hoogte van het oogmerk.
- Oogmerk (los) bruikbaar als favicon / klein merkelement.

### 2.4 Iconografie & knoppen
- Line-icons, groene lijn, afgeronde hoeken.
- **Primaire knop:** groene vulling `#7CB324`, navy tekst.
- **Secundaire knop:** transparant met groene rand.

### 2.5 Assets & bestanden
Zie het aparte bestand **Enforcement_Assets.zip** (map `assets/`).
- **Eigenaarsfoto:** `assets/team/eigenaar.png` — transparante PNG, achtergrond verwijderd.
- **Klantlogo's:** `assets/logos/01_damen-naval.png` … `14_labee-group.png` (volgorde = projecten).
- **Dienst-pictogrammen:** `assets/pictogrammen/{navy|groen}/{asbest,sloop,chroom-6,veiligheid,projectmanagement}.png` (origineel zwart ook aanwezig).

| Dienst | Pictogram |
|--------|-----------|
| Asbest | `asbest.png` |
| Sloop | `sloop.png` |
| Chroom-6 | `chroom-6.png` |
| Veiligheid | `veiligheid.png` |
| Projectmanagement | `projectmanagement.png` |
| Kwaliteitssystemen | *(nog geen eigen pictogram — hergebruiken of toevoegen)* |

---

# 3. Sitemap & navigatie

```
Home
Diensten
 ├─ Asbest
 ├─ Sloop
 ├─ Chroom-6
 ├─ Veiligheid
 ├─ Projectmanagement
 └─ Kwaliteitssystemen
Over ons
Projecten
Contact
```

**Hoofdmenu:** Home · Diensten (dropdown) · Over ons · Projecten · Contact
**Let op (fix t.o.v. huidige site):** koppel elk diensticoon aan de júíste subpagina — nu verwijzen "Sloop" en "Chroom-6" naar elkaars pagina.

---

# 4. Globale elementen

### 4.1 Header
- Logo links (kleur op witte header).
- Menu rechts met dropdown onder "Diensten".
- Optioneel: groene `Contact`-knop rechts.
- Sticky bij scrollen.

### 4.2 Footer
- **Enforcement B.V.** — adviseur in veiligheid, asbest, sloop & chroom-6
- Emmalaan 5A, 3247 AE Dirksland
- 06 - 105 46 718 · info@enforcement-bv.nl
- KvK 56007531 · BTW NL8519.41.060.B01
- Snelkoppelingen: Home · Diensten · Over ons · Projecten · Contact
- Copyright © 2026 Enforcement B.V.

---

# 5. Pagina's

## 5.1 HOME

**Sectie 1 — Hero**
- Kop: **Uw adviseur in veiligheid, asbest, sloop en chroom-6**
- Subkop: Onafhankelijk, deskundig en volgens de geldende regelgeving. Enforcement begeleidt u van inventarisatie tot oplevering — met veiligheid en kwaliteit voorop.
- Knoppen: `Onze diensten` · `Neem contact op`

**Sectie 2 — Introductie**
> Bij werkzaamheden aan gebouwen en constructies komt u al snel in aanraking met asbest, chroom-6 of complexe sloop. Stuk voor stuk onderwerpen met strenge regels, gezondheidsrisico's en de nodige administratieve verplichtingen.
>
> Enforcement is uw onafhankelijke adviseur op dit vlak. Wij inventariseren, onderzoeken en adviseren — en houden tijdens de uitvoering toezicht op veiligheid en kwaliteit. Omdat wij zelf niet saneren of slopen, is ons advies altijd zuiver: uw belang, de veiligheid en de regelgeving staan voorop, niets anders.

**Sectie 3 — Waarom Enforcement (4 USP-kaarten)**
- **Onafhankelijk** — Wij hebben geen belang bij de uitvoering. Ons advies is objectief en uitsluitend gericht op veiligheid, kwaliteit en naleving van de regels.
- **Veiligheidskundig onderbouwd** — Ons advies is opgesteld door een MVK-gediplomeerd veiligheidskundige. Veiligheid is geen bijzaak, maar het uitgangspunt.
- **Van A tot Z ontzorgd** — Van eerste inventarisatie tot eindcontrole en oplevering: één aanspreekpunt dat het hele traject bewaakt.
- **Ervaren sinds 2012** — Ruime ervaring bij toonaangevende opdrachtgevers in industrie, infra en vastgoed.

**Sectie 4 — Diensten (6 kaarten, linkt naar subpagina's)**
Asbest · Sloop · Chroom-6 · Veiligheid · Projectmanagement · Kwaliteitssystemen
Intro-zin: *Enforcement biedt ondersteuning en advies op de gebieden waar de meeste risico's en verplichtingen samenkomen.*

**Sectie 5 — Opdrachtgevers (logo-slider)**
Doorlopende balk met de 14 klantlogo's uit `assets/logos/` (volgorde 01 → 14). Suggestie: grijstinten met kleur-op-hover voor een rustige balk.

**Sectie 6 — Werkgebied**
> Wij werken landelijk in Nederland en ook in België. Waar de opdracht is, zijn wij.

**Sectie 7 — CTA-blok**
- Kop: Benieuwd wat wij voor uw project kunnen betekenen?
- Knop: `Neem contact op`

---

## 5.2 DIENSTEN (overzichtspagina)

**Kop:** Onze diensten
**Intro:** Enforcement biedt ondersteuning en advies op de gebieden waar de meeste risico's en verplichtingen samenkomen. Drie specialismen vormen de kern — asbest, sloop en chroom-6 — aangevuld met veiligheidskundig advies, projectmanagement en kwaliteitssystemen.
**Layout:** grid met 6 dienstkaarten (icoon + titel + 1 regel + "Lees meer").

---

## 5.3 DIENST — ASBEST

**Kop:** Asbest — inventarisatie, toezicht & advies

**Intro:** Voordat er gesloopt, verbouwd of gerenoveerd wordt, moet duidelijk zijn of er asbest aanwezig is. Enforcement onderzoekt, adviseert en houdt toezicht — van inventarisatie tot een aantoonbaar veilige uitvoering.

**Wat wij doen:**
- Asbestonderzoek en risicobeoordeling, inclusief risicoclassificatie en advies over de veilige aanpak.
- Opstellen van werkplannen en Plan van Aanpak asbest.
- Toezicht en begeleiding tijdens de sanering (als onderdeel van directievoering), zodat het werk conform het rapport en de regels verloopt.
- Validatieonderzoek en werkplekatmosfeermetingen.

**Toezicht, eindbeoordeling & LAVS:**
- Enforcement voert met name toezicht uit, als onderdeel van directievoering.
- Eindbeoordelingen in **risicoklasse 1** mogen en kunnen wij uitvoeren.
- Eindbeoordelingen in **risicoklasse 2 en 2A** mogen uitsluitend door geaccrediteerde eindinspectie-instellingen worden uitgevoerd. Enforcement is dat niet, maar begeleidt hierin door dit vooraf met zo'n instelling af te stemmen.
- Namens opdrachtgevers verzorgen wij de **LAVS-registraties**.

**Resultaat:** een betrouwbaar beeld van de asbestsituatie en een veilige, conforme uitvoering.
**CTA:** `Vraag asbestadvies aan`

---

## 5.4 DIENST — SLOOP

**Kop:** Sloop — advies & begeleiding

**Intro:** Slopen is meer dan afbreken. Er komen meldingen, veiligheidsplannen, afvalstromen en omgevingshinder bij kijken. Enforcement zorgt dat een sloopproject veilig, ordelijk en volgens de regels verloopt — bij industriële, civiele en infrasloop.

**Wat wij doen:**
- Sloopadvies en het opstellen van werkplannen.
- Sloopveiligheidsplannen en BLVC-plannen.
- Project-RI&E's en MS-Project-planningen.
- Ondersteuning bij de sloopmelding en bijbehorende verplichtingen.
- Toezicht en directievoering tijdens de uitvoering.

**Resultaat:** een sloopproject zonder verrassingen — veilig, aantoonbaar conform en met beheerste kosten.
**CTA:** `Bespreek uw sloopproject`

---

## 5.5 DIENST — CHROOM-6

**Kop:** Chroom-6 — onderzoek & advies

**Intro:** Chroom-6 zit vaak verborgen in oude verf- en conserveringslagen op staal en andere constructies. Bij bewerking komen schadelijke stoffen vrij. Enforcement brengt de risico's in kaart en adviseert over een veilige aanpak.

**Wat wij doen:**
- Onderzoek naar de aanwezigheid van chroom-6 in coatings en constructies.
- Blootstellings- en risicobeoordeling voor medewerkers en omgeving.
- Advies over beheersmaatregelen en veilige werkwijzen; begeleiding bij chroom-6-saneringen.
- **Euralbepalingen / euraltoetsen** voor de correcte afvoer van (schroot met) chroom-6-houdende verftoepassingen.

**Resultaat:** duidelijkheid over de risico's en een concreet plan om veilig en verantwoord te werken.
**CTA:** `Laat chroom-6 onderzoeken`

---

## 5.6 DIENST — VEILIGHEID

**Kop:** Veiligheidskundig advies

**Intro:** Veiligheid loopt als rode draad door alles wat we doen. Met een MVK-gediplomeerd veiligheidskundige adviseren en ondersteunen we over de volle breedte — van plan tot uitvoering.

**Opstellen van:**
- Bedrijfs-RI&E's en project-RI&E's
- VGM-werkplannen
- Sloopveiligheidsplannen
- BLVC-plannen
- Plan van Aanpak asbest of chroom-6
- Toolbox(en)
- TRA (Taak Risico Analyse)
- RAMS (Reliability, Availability, Maintainability & Safety)

**Uitvoeren van:**
- Toezicht en begeleiding; toezichtrondes namens directievoering
- Werkplekinspecties sloop, asbest of chroom-6
- Interne kantooraudit asbest of chroom-6
- Quickscan asbest of chroom-6
- Deskresearch en onderzoek asbest of chroom-6
- Validatieonderzoek asbest
- Cursus asbestherkenning en chroom-6
- Begeleiding bij trillingsmetingen

Daarnaast fungeert Enforcement als **kennis- en adviesbank** voor veiligheid, asbest, chroom-6 en sloop.
**CTA:** `Neem contact op`

---

## 5.7 DIENST — PROJECTMANAGEMENT

**Kop:** Projectmanagement & directievoering

**Intro:** Naast de specialismen bewaakt Enforcement ook het bredere project: planning, kwaliteit, veiligheid en de communicatie tussen alle betrokken partijen. Door snel te schakelen binnen ons netwerk blijft u een stap voor in de engineering en werken we tijdens de uitvoering preventief. Ontstaan er onverwachte situaties, dan ondersteunen wij met incidentonderzoek en advies om stilstand en kosten te beperken.
**CTA:** `Bespreek uw project`

---

## 5.8 DIENST — KWALITEITSSYSTEMEN

**Kop:** Kwaliteitssystemen

**Intro:** Goede systemen maken kwaliteit en veiligheid aantoonbaar en herhaalbaar. Enforcement heeft zelf geen procescertificaat (zoals ISO, VCA of asbest), maar helpt partijen wél op weg naar en binnen hun kwaliteits- en managementsystemen.

**Wat wij doen:**
- Begeleiding bij het opzetten en verbeteren van kwaliteits- en managementsystemen.
- Uitvoeren van interne audits (o.a. interne kantooraudits asbest en chroom-6).
- Advisering richting certificering, zodat u aantoonbaar en structureel voldoet aan de gestelde eisen.

**CTA:** `Neem contact op`

---

## 5.9 OVER ONS

**Kop:** Over Enforcement — sinds 2012

**Tekst:**
> Enforcement B.V. is opgericht in 2012, met als doel het bevoegd gezag te ondersteunen bij een veilige en adequate vorm van toezicht op asbestprojecten. Door de jaren heen is de focus verschoven naar het begeleiden en adviseren van asbestverwijderings- en sloopbedrijven, en later ook eigenaren van gebouwen.
>
> Met de ontwikkelingen in de markt — met name op het gebied van ARBO-veiligheid en de aanwezigheid van chroom-6 in verftoepassingen — is ook op dat vlak expertise ontstaan. Wij begeleiden marktpartijen bij het onderzoeken en adviseren van chroom-6 en bij het bepalen van de juiste euralcodes voor de afvoer van schroot met chroom-6-houdende verftoepassingen.
>
> Enforcement bestaat uit een team van deskundigen dat brede advisering, begeleiding en aansturing uit handen neemt op het gebied van veiligheid, asbest, chroom-6, sloop en andere milieuzaken. Door snel en adequaat te schakelen binnen ons netwerk, helpen we partijen een stap voor te blijven in de engineering en werken we tijdens de uitvoering op preventief niveau.
>
> Ontstaan er onverwachte of ongewenste situaties tijdens de werkzaamheden, dan ondersteunt Enforcement met incidentonderzoeken, advies over het minimaliseren van stilstand en kosten, en optimalisatie van de efficiëntie en continuïteit van het bedrijfsproces.

**Werkwijze (4 stappen):**
1. **Kennismaking & intake** — We bespreken uw project, de risico's en uw wensen. U krijgt snel een helder beeld van wat er nodig is.
2. **Onderzoek & rapportage** — We voeren de inventarisatie of het onderzoek uit en leggen de resultaten vast in een begrijpelijk rapport met concreet advies.
3. **Advies & voorbereiding** — We vertalen de bevindingen naar een veilige, uitvoerbare aanpak en helpen bij de benodigde meldingen en verplichtingen.
4. **Begeleiding & oplevering** — Tijdens de uitvoering houden we toezicht op veiligheid en kwaliteit, tot een aantoonbaar correcte oplevering.

**Portret:** gebruik `assets/team/eigenaar.png` (transparante PNG) — bijvoorbeeld naast de tekst of als sfeerbeeld. De uitgestoken hand leent zich ook goed voor de hero of een contact-CTA.

*(Team wordt op bedrijfsniveau gepresenteerd; geen individuele namen, tenzij later anders aangeleverd.)*

---

## 5.10 PROJECTEN

**Kop:** Projecten & referenties
**Intro:** Wij werken voor toonaangevende opdrachtgevers in industrie, infra, zorg en vastgoed. Een greep uit onze projecten en klanten.

**Opdrachtgevers (logo-slider, doorlopend):** logo's in `assets/logos/`, in deze volgorde:
Damen Naval · Schiphol · Bottelier · Erasmus MC · Intermaris · Lek Sloopwerken · MSO Group · RD Metals · Sagro · Struijk · Van Groningen Sloopwerken · Vlasman · Jan Knijnenburg · Labee Group
*(Soludem: geen logo → alleen als tekstuele projectkaart hieronder.)*

**Uitgelichte projecten (kaarten):**

- **Damen Naval** — *Adviseur & projectleider asbest en chroom-6, gebouwbeheer Vlissingen.*
- **Schiphol** (via sloopaannemer Lek Sloopwerken) — *Adviseur asbest en chroom-6.* Begeleiding en aansturing van de asbestsanering en validatie van de LS-putten bij het groot onderhoud van de Buitenveldertbaan. Daarnaast diverse werkplannen en chroom-6-plannen opgesteld voor de sloopaannemer.
- **Bottelier** — *Veiligheidskundige & adviseur asbest.* Begeleiding van complexe industriële sloopprojecten op het gebied van veiligheid en asbest.
- **Erasmus MC** — *Adviseur chroom-6.* Begeleiding chroom-6 bij de renovatie van het leidingwerk in de leidingtunnels.
- **Intermaris** — *Adviseur asbest en chroom-6 op beleidsniveau.* Opstellen van beleidsstukken en sturing op wijzigingen in wet- en regelgeving.
- **Lek Sloopwerken** — *Projectbegeleiding, veiligheidskundige & adviseur asbest en chroom-6.* Opstellen van diverse plannen (werkplannen, sloopveiligheidsplannen, BLVC-plannen, MS-Project-planningen, project-RI&E's) voor industriële, civiele en infrasloop.
- **MSO Group** — *Projectbegeleiding, veiligheidskundige & adviseur asbest en chroom-6.* Diverse plannen én onderzoeken asbest en chroom-6 inclusief euralbepalingen, voor industriële, civiele en infrasloop.
- **RD Metals** — *Adviseur chroom-6, asbest en duurzaamheid; begeleiding KAM.* Uitvoeren van chroom-6- en asbestonderzoeken, begeleiden van chroom-6-saneringen en advisering op de KAM.
- **Sagro** — *Adviseur chroom-6, asbest en veiligheid.* Opstellen van diverse plannen, onderzoeken asbest en chroom-6 inclusief euralbepalingen, en bedrijfs-RI&E's voor de entiteiten binnen Sagro Holding.
- **Soludem** — *Samenwerking met HVK'er.* Validatie-onderzoek, ondersteuning bij afwijkende werkmethoden en toezicht op sloopprojecten.
- **Struijk Sloop- en Grondwerken Nederland BV** — *Adviseur chroom-6, asbest en veiligheid.* Opstellen van diverse plannen en bedrijfs-RI&E.
- **Van Groningen Sloopwerken** — *Adviseur chroom-6 en asbest.* Uitvoeren van chroom-6-euraltoetsen en onderzoeken.
- **Vlasman** — *Adviseur chroom-6 en asbest.* Validatieonderzoek en werkplekatmosfeermetingen.
- **Jan Knijnenburg** — *Adviseur chroom-6 en asbest.* Uitvoeren van chroom-6-euraltoetsen en onderzoeken.
- **Labee Group** — *QHSE-adviseur.*

Layout: logo-slider bovenaan + grid van projectkaarten. Optioneel: klantquote.

---

## 5.11 CONTACT

**Kop:** Neem contact op
**Tekst:** Heeft u een project waarbij veiligheid, asbest, sloop of chroom-6 een rol speelt? Of wilt u even sparren over de beste aanpak? Neem gerust contact op — we denken graag met u mee.

**Contactgegevens:**
- Telefoon: 06 - 105 46 718
- WhatsApp: 06 - 105 46 718
- E-mail: info@enforcement-bv.nl
- Adres: Emmalaan 5A, 3247 AE Dirksland
- **Bereikbaarheid:** 24/7 bereikbaar. Wij werken niet met vaste openingstijden; op zondag alleen voor incidenten en spoed.
- **Doorlooptijd:** afhankelijk van de prioriteit kunnen we een aanvraag vaak binnen een week inregelen.

**Contactformulier (velden):** Naam · Bedrijf · E-mail · Telefoon · Onderwerp · Bericht · [Verzenden]
**Extra:** Google Maps-kaart met locatie Emmalaan 5A, 3247 AE Dirksland.

---

# 6. Herbruikbare componenten
- **USP-kaart** — icoon + titel + korte tekst.
- **Dienstkaart** — icoon + titel + 1 regel + "Lees meer".
- **Stappen-component** — genummerde werkwijze.
- **CTA-blok** — kop + knop (groen of navy vlak).
- **Logo-slider** — doorlopende opdrachtgeversbalk.
- **Projectkaart** — klant + rol/plaats + omschrijving.
- **FAQ-item** — accordion.
- **Contactformulier** — met validatie.

---

# 7. FAQ (Home of Contact)
- **Voeren jullie zelf de sanering of sloop uit?** — Nee. Wij adviseren en houden toezicht, maar voeren zelf geen saneringen of sloop uit. Juist daardoor is ons advies volledig onafhankelijk.
- **In welke regio zijn jullie actief?** — Landelijk in Nederland en ook in België; afhankelijk van de opdracht.
- **Zijn jullie snel bereikbaar?** — Ja, wij zijn 24/7 bereikbaar. Afhankelijk van de prioriteit kunnen we een aanvraag vaak binnen een week inregelen.
- **Wanneer is een asbestinventarisatie verplicht?** — In veel gevallen is asbestonderzoek verplicht vóór sloop of renovatie van bouwwerken die vóór 1994 zijn gebouwd. Wij bepalen graag voor uw specifieke situatie wat nodig is.
- **Voeren jullie eindbeoordelingen uit?** — In risicoklasse 1 wel. Eindbeoordelingen in risicoklasse 2 en 2A mogen alleen door geaccrediteerde eindinspectie-instellingen; daarin kunnen wij begeleiden.

---

# 8. SEO / meta
- **Home-titel:** Enforcement B.V. | Onafhankelijk adviesbureau veiligheid, asbest, sloop & chroom-6
- **Meta-omschrijving:** Onafhankelijk advies en begeleiding bij asbest, sloop, chroom-6 en veiligheid. Deskundig, MVK-gediplomeerd en conform de regelgeving. Actief in NL en België sinds 2012.
- **Kernwoorden:** asbestonderzoek, asbestadvies, sloopbegeleiding, chroom-6 onderzoek, euralbepaling, veiligheidskundig advies, adviesbureau asbest
- Per dienstpagina eigen title + meta (patroon: `{Dienst} | Enforcement B.V.`).

---

# 9. Technische richtlijnen (suggestie)
- **Stack:** Next.js (App Router), Tailwind CSS. Kleuren/fonts als tokens uit §2.
- **Routes:** `/`, `/diensten`, `/diensten/asbest`, `/diensten/sloop`, `/diensten/chroom-6`, `/diensten/veiligheid`, `/diensten/projectmanagement`, `/diensten/kwaliteitssystemen`, `/over-ons`, `/projecten`, `/contact`.
- **Responsive:** mobile-first; menu klapt in tot hamburger.
- **Toegankelijkheid:** voldoende contrast (navy voor bodytekst i.p.v. groen op wit), alt-teksten, focus states, semantische headings.
- **Prestatie:** logo/iconen als SVG; afbeeldingen via `next/image`.
- **Contactformulier:** server action of mailservice; spambescherming.
- **Favicon:** het oogmerk.

---

# 10. Resterende aandachtspunten
1. **Bottelier-logo** staat op een zwarte achtergrond — evt. een transparante/lichte variant maken voor de logobalk.
2. **Kwaliteitssystemen-pictogram** — nog geen eigen icoon; hergebruiken of toevoegen.
3. **Adres live site** — de huidige WordPress-site aanpassen naar Emmalaan 5A, Dirksland.
4. **Fix diensticonen** — Sloop/Chroom-6 verwijzen op de huidige site naar elkaars pagina.
5. **Optioneel** — klantquote voor extra vertrouwen.
