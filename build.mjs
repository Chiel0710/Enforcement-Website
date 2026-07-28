// Static site generator for Enforcement B.V.
// Reads content defined below and writes plain .html files, served as-is by serve.mjs.
// Bilingual: every page is generated once for NL (site root) and once for EN (/en/ prefix).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const LANGS = ['nl', 'en'];

/* ------------------------------------------------------------------ */
/* Shared data                                                         */
/* ------------------------------------------------------------------ */

const SITE = {
  name: 'Enforcement B.V.',
  phone: '06 - 105 46 718',
  phoneHref: 'tel:+31610546718',
  whatsappHref: 'https://wa.me/31610546718',
  email: 'mv@enforcement-bv.nl',
  address: 'Emmalaan 5A, 3247 AE Dirksland',
  streetAddress: 'Emmalaan 5A',
  postalCode: '3247 AE',
  addressLocality: 'Dirksland',
  kvk: 'KvK 56007531',
  btw: 'BTW NL8519.41.060.B01',
};

// Placeholder production domain — update once the site has a real domain.
const SITE_URL = 'https://www.enforcement-bv.nl';

// Maps an NL-canonical path (e.g. '/diensten/asbest.html', or '/' for home)
// to the actual path for the given language. NL stays at the root; EN mirrors
// the same structure under /en/.
function urlFor(lang, nlPath) {
  if (lang === 'nl') return nlPath;
  return nlPath === '/' ? '/en/index.html' : `/en${nlPath}`;
}

const SERVICES = [
  {
    slug: 'asbest',
    icon: 'asbest.png',
    title: { nl: 'Asbest', en: 'Asbestos' },
    teaser: {
      nl: 'Inventarisatie, toezicht en advies rond asbest bij sloop, verbouw en renovatie.',
      en: 'Surveys, supervision and advice on asbestos during demolition, renovation and refurbishment.',
    },
  },
  {
    slug: 'sloop',
    icon: 'sloop.png',
    title: { nl: 'Sloop', en: 'Demolition' },
    teaser: {
      nl: 'Advies en begeleiding bij industriële, civiele en infrasloop.',
      en: 'Advice and guidance for industrial, civil and infrastructure demolition.',
    },
  },
  {
    slug: 'chroom-6',
    icon: 'chroom-6.png',
    title: { nl: 'Chroom-6', en: 'Chromium-6' },
    teaser: {
      nl: 'Onderzoek en advies bij chroom-6 in verf- en conserveringslagen.',
      en: 'Research and advice on chromium-6 in paint and protective coatings.',
    },
  },
  {
    slug: 'veiligheid',
    icon: 'veiligheid.png',
    title: { nl: 'Veiligheid', en: 'Safety' },
    teaser: {
      nl: 'Veiligheidskundig advies door een MVK-gediplomeerd veiligheidskundige.',
      en: 'Safety consultancy from a certified safety expert (MVK-qualified).',
    },
  },
  {
    slug: 'projectmanagement',
    icon: 'projectmanagement.png',
    title: { nl: 'Projectmanagement', en: 'Project management' },
    teaser: {
      nl: 'Bewaking van planning, kwaliteit, veiligheid en communicatie binnen uw project.',
      en: 'Oversight of planning, quality, safety and communication within your project.',
    },
  },
  {
    slug: 'kwaliteitssystemen',
    icon: null, // uses the custom badge-check icon, see serviceIconMarkup()
    title: { nl: 'Kwaliteitssystemen', en: 'Quality systems' },
    teaser: {
      nl: 'Begeleiding bij het opzetten en verbeteren van kwaliteits- en managementsystemen.',
      en: 'Guidance in setting up and improving quality and management systems.',
    },
  },
];

const LOGOS = [
  { file: '01_damen-naval.png', alt: 'Damen Naval' },
  { file: '02_schiphol.png', alt: 'Schiphol' },
  { file: '03_bottelier.png', alt: 'Bottelier' },
  { file: '04_erasmus-mc.png', alt: 'Erasmus MC' },
  { file: '05_intermaris.png', alt: 'Intermaris' },
  { file: '06_lek-sloopwerken.png', alt: 'Lek Sloopwerken' },
  { file: '07_mso-group.png', alt: 'MSO Group' },
  { file: '08_rd-metals.png', alt: 'RD Metals' },
  { file: '09_sagro.png', alt: 'Sagro' },
  { file: '10_struijk.png', alt: 'Struijk Sloop- en Grondwerken' },
  { file: '11_van-groningen.png', alt: 'Van Groningen Sloopwerken' },
  { file: '12_vlasman.png', alt: 'Vlasman' },
  { file: '13_jan-knijnenburg.png', alt: 'Jan Knijnenburg' },
  { file: '14_labee-group.png', alt: 'Labee Group' },
];

const PROJECTS = [
  {
    client: 'Damen Naval',
    logo: '01_damen-naval.png',
    role: {
      nl: 'Adviseur & projectleider asbest en chroom-6, gebouwbeheer Vlissingen.',
      en: 'Asbestos and chromium-6 consultant & project leader, facility management in Vlissingen.',
    },
  },
  {
    client: 'Schiphol',
    logo: '02_schiphol.png',
    sub: { nl: '(via sloopaannemer Lek Sloopwerken)', en: '(via demolition contractor Lek Sloopwerken)' },
    role: {
      nl: 'Adviseur asbest en chroom-6. Begeleiding en aansturing van de asbestsanering en validatie van de LS-putten bij het groot onderhoud van de Buitenveldertbaan. Daarnaast diverse werkplannen en chroom-6-plannen opgesteld voor de sloopaannemer.',
      en: 'Asbestos and chromium-6 consultant. Guidance and management of the asbestos remediation and validation of the LS shafts during major maintenance of the Buitenveldertbaan runway. Also prepared various work plans and chromium-6 plans for the demolition contractor.',
    },
  },
  {
    client: 'Bottelier',
    logo: '03_bottelier.png',
    role: {
      nl: 'Veiligheidskundige & adviseur asbest. Begeleiding van complexe industriële sloopprojecten op het gebied van veiligheid en asbest.',
      en: 'Safety expert & asbestos consultant. Guidance on safety and asbestos for complex industrial demolition projects.',
    },
  },
  {
    client: 'Erasmus MC',
    logo: '04_erasmus-mc.png',
    role: {
      nl: 'Adviseur chroom-6. Begeleiding chroom-6 bij de renovatie van het leidingwerk in de leidingtunnels.',
      en: 'Chromium-6 consultant. Chromium-6 guidance during the renovation of piping in the utility tunnels.',
    },
  },
  {
    client: 'Intermaris',
    logo: '05_intermaris.png',
    role: {
      nl: 'Adviseur asbest en chroom-6 op beleidsniveau. Opstellen van beleidsstukken en sturing op wijzigingen in wet- en regelgeving.',
      en: 'Asbestos and chromium-6 consultant at policy level. Drafting policy documents and tracking changes in laws and regulations.',
    },
  },
  {
    client: 'Lek Sloopwerken',
    logo: '06_lek-sloopwerken.png',
    role: {
      nl: "Projectbegeleiding, veiligheidskundige & adviseur asbest en chroom-6. Opstellen van diverse plannen (werkplannen, sloopveiligheidsplannen, BLVC-plannen, MS-Project-planningen, project-RI&E's) voor industriële, civiele en infrasloop.",
      en: 'Project guidance, safety expert & asbestos/chromium-6 consultant. Drafting various plans (work plans, demolition safety plans, BLVC plans, MS Project schedules, project risk assessments) for industrial, civil and infrastructure demolition.',
    },
  },
  {
    client: 'MSO Group',
    logo: '07_mso-group.png',
    role: {
      nl: 'Projectbegeleiding, veiligheidskundige & adviseur asbest en chroom-6. Diverse plannen én onderzoeken asbest en chroom-6 inclusief euralbepalingen, voor industriële, civiele en infrasloop.',
      en: 'Project guidance, safety expert & asbestos/chromium-6 consultant. Various plans and asbestos/chromium-6 surveys, including Eural waste classification, for industrial, civil and infrastructure demolition.',
    },
  },
  {
    client: 'RD Metals',
    logo: '08_rd-metals.png',
    role: {
      nl: 'Adviseur chroom-6, asbest en duurzaamheid; begeleiding KAM. Uitvoeren van chroom-6- en asbestonderzoeken, begeleiden van chroom-6-saneringen en advisering op de KAM.',
      en: 'Chromium-6, asbestos and sustainability consultant; QHSE guidance. Carrying out chromium-6 and asbestos surveys, guiding chromium-6 remediations, and QHSE advice.',
    },
  },
  {
    client: 'Sagro',
    logo: '09_sagro.png',
    role: {
      nl: "Adviseur chroom-6, asbest en veiligheid. Opstellen van diverse plannen, onderzoeken asbest en chroom-6 inclusief euralbepalingen, en bedrijfs-RI&E's voor de entiteiten binnen Sagro Holding.",
      en: 'Chromium-6, asbestos and safety consultant. Drafting various plans, asbestos/chromium-6 surveys including Eural waste classification, and company risk assessments for the entities within Sagro Holding.',
    },
  },
  {
    client: 'Soludem',
    noLogo: true,
    role: {
      nl: "Samenwerking met HVK'er. Validatie-onderzoek, ondersteuning bij afwijkende werkmethoden en toezicht op sloopprojecten.",
      en: 'Collaboration with a higher safety expert (HVK). Validation research, support with non-standard work methods, and supervision of demolition projects.',
    },
  },
  {
    client: 'Struijk Sloop- en Grondwerken Nederland BV',
    logo: '10_struijk.png',
    role: {
      nl: 'Adviseur chroom-6, asbest en veiligheid. Opstellen van diverse plannen en bedrijfs-RI&E.',
      en: 'Chromium-6, asbestos and safety consultant. Drafting various plans and company risk assessments.',
    },
  },
  {
    client: 'Van Groningen Sloopwerken',
    logo: '11_van-groningen.png',
    role: {
      nl: 'Adviseur chroom-6 en asbest. Uitvoeren van chroom-6-euraltoetsen en onderzoeken.',
      en: 'Chromium-6 and asbestos consultant. Carrying out chromium-6 Eural assessments and surveys.',
    },
  },
  {
    client: 'Vlasman',
    logo: '12_vlasman.png',
    role: {
      nl: 'Adviseur chroom-6 en asbest. Validatieonderzoek en werkplekatmosfeermetingen.',
      en: 'Chromium-6 and asbestos consultant. Validation research and workplace air quality measurements.',
    },
  },
  {
    client: 'Jan Knijnenburg',
    logo: '13_jan-knijnenburg.png',
    role: {
      nl: 'Adviseur chroom-6 en asbest. Uitvoeren van chroom-6-euraltoetsen en onderzoeken.',
      en: 'Chromium-6 and asbestos consultant. Carrying out chromium-6 Eural assessments and surveys.',
    },
  },
  {
    client: 'Labee Group',
    logo: '14_labee-group.png',
    role: { nl: 'QHSE-adviseur.', en: 'QHSE consultant.' },
  },
];

const FAQS = [
  {
    q: { nl: 'Voeren jullie zelf de sanering of sloop uit?', en: 'Do you carry out the remediation or demolition yourselves?' },
    a: {
      nl: 'Nee. Wij adviseren en houden toezicht, maar voeren zelf geen saneringen of sloop uit. Juist daardoor is ons advies volledig onafhankelijk.',
      en: "No. We advise and supervise, but don't carry out remediation or demolition ourselves. That's exactly what keeps our advice fully independent.",
    },
  },
  {
    q: { nl: 'In welke regio zijn jullie actief?', en: 'Which regions do you work in?' },
    a: {
      nl: 'Landelijk in Nederland en ook in België; afhankelijk van de opdracht.',
      en: 'Nationwide in the Netherlands, and in Belgium as well, depending on the project.',
    },
  },
  {
    q: { nl: 'Zijn jullie snel bereikbaar?', en: 'Are you quick to respond?' },
    a: {
      nl: 'Ja, wij zijn 24/7 bereikbaar. Afhankelijk van de prioriteit kunnen we een aanvraag vaak binnen een week inregelen.',
      en: "Yes, we're reachable 24/7. Depending on priority, we can often schedule a request within a week.",
    },
  },
  {
    q: { nl: 'Wanneer is een asbestinventarisatie verplicht?', en: 'When is an asbestos survey mandatory?' },
    a: {
      nl: 'In veel gevallen is asbestonderzoek verplicht vóór sloop of renovatie van bouwwerken die vóór 1994 zijn gebouwd. Wij bepalen graag voor uw specifieke situatie wat nodig is.',
      en: "In many cases, an asbestos survey is required before demolishing or renovating buildings constructed before 1994. We're happy to determine exactly what's needed for your specific situation.",
    },
  },
  {
    q: { nl: 'Voeren jullie eindbeoordelingen uit?', en: 'Do you carry out final assessments?' },
    a: {
      nl: 'In risicoklasse 1 wel. Eindbeoordelingen in risicoklasse 2 en 2A mogen alleen door geaccrediteerde eindinspectie-instellingen; daarin kunnen wij begeleiden.',
      en: 'For risk class 1, yes. Final assessments in risk classes 2 and 2A may only be carried out by accredited final inspection bodies; we can guide you through that process.',
    },
  },
];

/* ------------------------------------------------------------------ */
/* Icons / favicon                                                     */
/* ------------------------------------------------------------------ */

const FAVICON_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60'><path d='M5 30C20 8 80 8 95 30C80 52 20 52 5 30Z' fill='none' stroke='%23000064' stroke-width='9' stroke-linecap='round' stroke-linejoin='round'/><circle cx='50' cy='30' r='13' fill='%237CB324'/></svg>`;
const FAVICON_HREF = `data:image/svg+xml,${FAVICON_SVG}`;

const iconCheck = `<svg class="w-5 h-5 text-green shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>`;
const iconChevronDown = `<svg class="w-3.5 h-3.5 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>`;

// Certified/quality-system badge — redrawn as a stroke-based line icon so it
// matches the rest of the site's pictogram style instead of a flat black glyph.
const BADGE_CHECK_PATH =
  'M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z';

// Renders a service's icon: the shared pictogram PNG for most services, or the
// inline badge-check SVG (in the same navy/green line-icon system) for
// Kwaliteitssystemen, which has no dedicated pictogram asset.
function serviceIconMarkup(service, variant) {
  if (!service.icon) {
    const colorClass = variant === 'navy' ? 'text-navy' : 'text-greentint';
    return `<svg class="w-8 h-8 ${colorClass}" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="${BADGE_CHECK_PATH}"/></svg>`;
  }
  return `<img src="/assets/pictogrammen/${variant}/${service.icon}" alt="" class="w-8 h-8 object-contain">`;
}

// Small flag icons for the language switcher.
const FLAG_NL = `<svg viewBox="0 0 30 20" class="w-full h-full"><rect width="30" height="20" fill="#21468B"/><rect width="30" height="13.34" fill="#FFFFFF"/><rect width="30" height="6.67" fill="#AE1C28"/></svg>`;
const FLAG_GB = `<svg viewBox="0 0 30 20" class="w-full h-full"><defs><clipPath id="gbClip"><rect width="30" height="20"/></clipPath></defs><g clip-path="url(#gbClip)"><rect width="30" height="20" fill="#00247D"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" stroke-width="6"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#CF142B" stroke-width="2.4"/><path d="M15,0 V20 M0,10 H30" stroke="#FFFFFF" stroke-width="8"/><path d="M15,0 V20 M0,10 H30" stroke="#CF142B" stroke-width="4.8"/></g></svg>`;

/* ------------------------------------------------------------------ */
/* Head / Header / Footer / shared blocks                              */
/* ------------------------------------------------------------------ */

function localBusinessJsonLd(lang) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: SITE.name,
    description:
      lang === 'en'
        ? 'Independent consultancy for safety, asbestos, demolition and chromium-6.'
        : 'Onafhankelijk adviesbureau voor veiligheid, asbest, sloop en chroom-6.',
    url: `${SITE_URL}${urlFor(lang, '/')}`,
    inLanguage: lang,
    telephone: SITE.phoneHref.replace('tel:', ''),
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.streetAddress,
      postalCode: SITE.postalCode,
      addressLocality: SITE.addressLocality,
      addressCountry: 'NL',
    },
    areaServed: ['NL', 'BE'],
    foundingDate: '2012',
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
  });
}

function head(title, description, lang, nlPath) {
  const canonical = `${SITE_URL}${urlFor(lang, nlPath)}`;
  const hreflangNl = `${SITE_URL}${urlFor('nl', nlPath)}`;
  const hreflangEn = `${SITE_URL}${urlFor('en', nlPath)}`;
  const ogImage = `${SITE_URL}/brand_assets/Enforcement-Logo-Kleur-1-1024x256.png`;
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="nl" href="${hreflangNl}">
<link rel="alternate" hreflang="en" href="${hreflangEn}">
<link rel="alternate" hreflang="x-default" href="${hreflangNl}">
<link rel="icon" href="${FAVICON_HREF}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Open+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:locale" content="${lang === 'en' ? 'en_GB' : 'nl_NL'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${ogImage}">

<script src="https://cdn.tailwindcss.com"><\/script>
<script src="/assets/tailwind-config.js"><\/script>
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">${localBusinessJsonLd(lang)}<\/script>`;
}

function navLink(href, label, active, extra = '') {
  const isActive = active ? 'is-active text-navy' : 'text-navy/80';
  return `<a href="${href}" class="link-underline hover:text-green ${isActive} ${extra}">${label}</a>`;
}

function languageSwitcher(lang, nlPath, extraClass = '') {
  const nlHref = urlFor('nl', nlPath);
  const enHref = urlFor('en', nlPath);
  const flagBtn = (href, flagSvg, code, isActive, label) => `<a href="${href}" aria-label="${label}" class="w-7 h-5 rounded-[3px] overflow-hidden border ${isActive ? 'border-green ring-2 ring-green/40' : 'border-navy/15 opacity-60 hover:opacity-100'} transition-all">${flagSvg}</a>`;
  return `<div class="flex items-center gap-2 ${extraClass}">
    ${flagBtn(nlHref, FLAG_NL, 'nl', lang === 'nl', 'Nederlands')}
    ${flagBtn(enHref, FLAG_GB, 'en', lang === 'en', 'English')}
  </div>`;
}

function header(lang, activeKey, nlPath) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);

  const dropdown = SERVICES.map(
    (s) => `<a href="${dHref(`/diensten/${s.slug}.html`)}" class="block px-5 py-2.5 font-body text-[13px] text-navy/80 hover:bg-offwhite hover:text-green transition-colors">${s.title[lang]}</a>`
  ).join('\n');

  const mobileServices = SERVICES.map(
    (s) => `<a href="${dHref(`/diensten/${s.slug}.html`)}" class="block py-2 pl-4 font-body text-[13px] text-navy/70 hover:text-green">${s.title[lang]}</a>`
  ).join('\n');

  return `<header id="site-header" class="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-navy/10 transition-shadow">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8 h-[80px] flex items-center justify-between">
    <a href="${dHref('/')}" class="shrink-0" aria-label="Enforcement B.V. — home">
      <img src="/brand_assets/Enforcement-Logo-Kleur-1-1024x256.png" alt="Enforcement B.V." class="h-9 lg:h-10 w-auto">
    </a>

    <nav class="hidden lg:flex items-center gap-8 font-display font-700 text-[13px] uppercase tracking-wide">
      ${navLink(dHref('/'), t('Home', 'Home'), activeKey === 'home')}
      <div class="relative group py-2 -my-2">
        <button class="flex items-center gap-1.5 ${activeKey === 'diensten' ? 'text-navy' : 'text-navy/80'} hover:text-green transition-colors">${t('Diensten', 'Services')} ${iconChevronDown}</button>
        <div class="absolute left-1/2 -translate-x-1/2 top-full pt-3 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200">
          <div class="bg-white rounded-md shadow-xl border border-navy/10 py-2 w-60">
            <a href="${dHref('/diensten/index.html')}" class="block px-5 py-2.5 font-display font-700 text-[12px] uppercase text-green border-b border-navy/5 mb-1">${t('Alle diensten', 'All services')}</a>
            ${dropdown}
          </div>
        </div>
      </div>
      ${navLink(dHref('/over-ons.html'), t('Over ons', 'About us'), activeKey === 'over-ons')}
      ${navLink(dHref('/projecten.html'), t('Projecten', 'Projects'), activeKey === 'projecten')}
    </nav>

    <div class="flex items-center gap-3">
      <a href="${dHref('/contact.html')}" class="btn hidden sm:inline-block bg-green hover:bg-greenshade text-white font-display font-800 text-[12px] uppercase tracking-wide px-5 py-3 rounded ${activeKey === 'contact' ? 'ring-2 ring-offset-2 ring-navy/30' : ''}">${t('Contact', 'Contact')}</a>
      ${languageSwitcher(lang, nlPath, 'hidden sm:flex')}
      <button id="menu-toggle" aria-expanded="false" aria-controls="mobile-nav" class="lg:hidden text-navy p-2 -mr-2" aria-label="Menu openen">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>

  <div id="mobile-nav" class="lg:hidden max-h-0 overflow-hidden bg-white border-t border-navy/10">
    <div class="px-5 py-4 flex flex-col gap-1 font-display font-700 text-[13px] uppercase tracking-wide text-navy">
      <a href="${dHref('/')}" class="py-2">${t('Home', 'Home')}</a>
      <a href="${dHref('/diensten/index.html')}" class="py-2">${t('Diensten', 'Services')}</a>
      <div class="pb-1">${mobileServices}</div>
      <a href="${dHref('/over-ons.html')}" class="py-2">${t('Over ons', 'About us')}</a>
      <a href="${dHref('/projecten.html')}" class="py-2">${t('Projecten', 'Projects')}</a>
      <a href="${dHref('/contact.html')}" class="py-2">${t('Contact', 'Contact')}</a>
      ${languageSwitcher(lang, nlPath, 'pt-3 mt-2 border-t border-navy/10')}
    </div>
  </div>
</header>`;
}

function footer(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);
  const quickLinks = [
    [dHref('/'), t('Home', 'Home')],
    [dHref('/diensten/index.html'), t('Diensten', 'Services')],
    [dHref('/over-ons.html'), t('Over ons', 'About us')],
    [dHref('/projecten.html'), t('Projecten', 'Projects')],
    [dHref('/contact.html'), t('Contact', 'Contact')],
  ]
    .map(([href, label]) => `<li><a href="${href}" class="hover:text-green transition-colors">${label}</a></li>`)
    .join('\n');

  return `<footer class="bg-navydeep text-white pt-16">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-white/10">
    <div class="lg:col-span-2">
      <div class="bg-white rounded-md inline-block px-3 py-2">
        <img src="/brand_assets/Enforcement-Logo-Kleur-1-1024x256.png" alt="Enforcement B.V." class="h-9 w-auto">
      </div>
      <p class="font-body text-[14px] leading-[1.8] text-white/60 mt-5 max-w-sm">${t(
        `${SITE.name} is uw onafhankelijke adviseur in veiligheid, asbest, sloop en chroom-6.`,
        `${SITE.name} is your independent advisor in safety, asbestos, demolition and chromium-6.`
      )}</p>
    </div>
    <div>
      <p class="font-display font-800 text-[12px] uppercase tracking-wide text-greentint mb-4">${t('Snelkoppelingen', 'Quick links')}</p>
      <ul class="space-y-2.5 font-body text-[14px] text-white/70">
        ${quickLinks}
      </ul>
    </div>
    <div>
      <p class="font-display font-800 text-[12px] uppercase tracking-wide text-greentint mb-4">${t('Contact', 'Contact')}</p>
      <ul class="space-y-2.5 font-body text-[14px] text-white/70">
        <li>${SITE.address}</li>
        <li><a href="${SITE.phoneHref}" class="hover:text-green transition-colors">${SITE.phone}</a></li>
        <li><a href="mailto:${SITE.email}" class="hover:text-green transition-colors">${SITE.email}</a></li>
        <li class="pt-2 text-white/40 text-[13px]">${SITE.kvk}<br>${SITE.btw}</li>
      </ul>
    </div>
  </div>
  <div class="py-6 text-center text-[12px] text-white/40 font-body">&copy; 2026 ${SITE.name} &mdash; ${t('Alle rechten voorbehouden.', 'All rights reserved.')}</div>
</footer>
<script src="/assets/site.js"><\/script>`;
}

function logoSlider({ eyebrow, heading, bg = 'bg-white' }) {
  const renderLogo = (l) => `<div class="shrink-0 h-14 px-5 flex items-center justify-center rounded">
        <img src="/assets/logos/${l.file}" alt="${l.alt}" class="max-h-8 lg:max-h-9 w-auto object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
      </div>`;
  const track = [...LOGOS, ...LOGOS].map(renderLogo).join('\n');

  return `<section class="${bg} py-14 lg:py-20 overflow-hidden">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8 text-center mb-10">
    <p class="eyebrow font-display font-700 text-[12px] text-greenshade uppercase mb-3">${eyebrow}</p>
    <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[26px] sm:text-[32px] leading-[1.15] max-w-2xl mx-auto">${heading}</h2>
  </div>
  <div class="marquee-wrap relative">
    <div class="pointer-events-none absolute inset-y-0 left-0 w-16 lg:w-32 bg-gradient-to-r ${bg === 'bg-white' ? 'from-white' : 'from-offwhite'} to-transparent z-10"></div>
    <div class="pointer-events-none absolute inset-y-0 right-0 w-16 lg:w-32 bg-gradient-to-l ${bg === 'bg-white' ? 'from-white' : 'from-offwhite'} to-transparent z-10"></div>
    <div class="marquee-track flex items-center gap-6 w-max">
      ${track}
    </div>
  </div>
</section>`;
}

function ctaBlock(heading, buttonText, buttonHref) {
  return `<section class="relative bg-navy py-14 lg:py-16 overflow-hidden">
  <div class="absolute inset-0 bg-gradient-to-br from-navydeep via-navy to-bluetint/60"></div>
  <div class="relative max-w-[1200px] mx-auto px-5 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-7 text-center lg:text-left">
    <h2 class="font-display font-900 uppercase tracking-tightish text-white text-[24px] sm:text-[30px] leading-[1.15] max-w-xl">${heading}</h2>
    <a href="${buttonHref}" class="btn shrink-0 bg-green hover:bg-greenshade text-white font-display font-800 text-[13px] uppercase tracking-wide px-8 py-4 rounded">${buttonText}</a>
  </div>
</section>`;
}

// Wraps each word of `text` in a .word-animate span with a staggered
// animation-delay, so it cascades into view word-by-word on page load
// (pure CSS — no JS dependency). Returns the next free delay so callers
// can chain multiple phrases into one continuous cascade.
function wordSpans(text, startDelay, step = 90, extraClass = '') {
  const words = text.trim().split(/\s+/);
  const html = words
    .map((w, i) => `<span class="word-animate ${extraClass}" style="animation-delay:${startDelay + i * step}ms">${w}</span>`)
    .join(' ');
  return { html, nextDelay: startDelay + words.length * step };
}

function pageHero(eyebrow, title, subtitle) {
  return `<section class="relative bg-navydeep overflow-hidden">
  <div class="absolute inset-0">
    <div class="absolute inset-0 bg-gradient-to-b from-navydeep via-navydeep to-navy"></div>
    <svg class="absolute -right-20 -top-16 w-[420px] h-[420px] opacity-[0.06]" viewBox="0 0 200 100" fill="none">
      <path d="M10 55C40 15 160 15 190 55C160 95 40 95 10 55Z" stroke="#9CCB4E" stroke-width="5" fill="none"/>
      <circle cx="100" cy="55" r="15" fill="#9CCB4E"/>
    </svg>
  </div>
  <div class="relative max-w-[1200px] mx-auto px-5 lg:px-8 pt-16 pb-16 lg:pt-20 lg:pb-20 text-center">
    <p class="eyebrow font-display font-700 text-[12px] text-greentint uppercase mb-4">${eyebrow}</p>
    <h1 class="font-display font-900 uppercase tracking-tightish text-white text-[32px] sm:text-[44px] lg:text-[52px] leading-[1.08] max-w-3xl mx-auto">${title}</h1>
    ${subtitle ? `<p class="font-body text-[15px] lg:text-[17px] leading-[1.8] text-offwhite/80 max-w-2xl mx-auto mt-6">${subtitle}</p>` : ''}
  </div>
</section>`;
}

function breadcrumb(label, lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  return `<div class="bg-offwhite border-b border-navy/5">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8 py-4">
    <a href="${urlFor(lang, '/diensten/index.html')}" class="font-display font-700 text-[12px] uppercase tracking-wide text-navy/60 hover:text-green transition-colors">&larr; ${t('Alle diensten', 'All services')}</a>
    <span class="mx-2 text-navy/30">/</span>
    <span class="font-display font-700 text-[12px] uppercase tracking-wide text-green">${label}</span>
  </div>
</div>`;
}

function faqAccordion(lang) {
  const items = FAQS.map(
    (f) => `<div class="border-b border-navy/10">
      <button data-accordion-trigger aria-expanded="false" class="w-full flex items-center justify-between gap-4 py-5 text-left font-display font-700 text-[15px] text-navy hover:text-green transition-colors">
        <span>${f.q[lang]}</span>
        <svg data-accordion-icon class="w-4 h-4 shrink-0 text-green" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 5v14M5 12h14"/></svg>
      </button>
      <div class="accordion-panel">
        <p class="font-body text-[14px] leading-[1.8] pb-5 pr-8">${f.a[lang]}</p>
      </div>
    </div>`
  ).join('\n');
  return `<div class="max-w-[760px] mx-auto">${items}</div>`;
}

/* ------------------------------------------------------------------ */
/* Page shell                                                          */
/* ------------------------------------------------------------------ */

function page({ title, description, active, body, bodyClass = '', lang, path: nlPath = '/' }) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
${head(title, description, lang, nlPath)}
</head>
<body class="bg-white ${bodyClass}">
${header(lang, active, nlPath)}
${body}
${footer(lang)}
<div id="cursor-spotlight" aria-hidden="true"></div>
</body>
</html>
`;
}

function write(relPath, html) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
  console.log('wrote', relPath);
}

/* ------------------------------------------------------------------ */
/* HOME                                                                 */
/* ------------------------------------------------------------------ */

function homePage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);

  const usps = [
    {
      title: t('Onafhankelijk', 'Independent'),
      text: t(
        'Wij hebben geen belang bij de uitvoering. Ons advies is objectief en uitsluitend gericht op veiligheid, kwaliteit en naleving van de regels.',
        'We have no stake in the execution. Our advice is objective and focused solely on safety, quality and regulatory compliance.'
      ),
      icon: `<svg class="w-6 h-6 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v18M5 8l-3 8a4 4 0 008 0l-3-8m14 0l-3 8a4 4 0 008 0l-3-8M5 8h4M15 8h4M9 8L12 3l3 5"/></svg>`,
    },
    {
      title: t('Veiligheidskundig onderbouwd', 'Grounded in safety expertise'),
      text: t(
        'Ons advies is opgesteld door een MVK-gediplomeerd veiligheidskundige. Veiligheid is geen bijzaak, maar het uitgangspunt.',
        "Our advice is prepared by a certified safety expert (MVK-qualified). Safety isn't an afterthought — it's the starting point."
      ),
      icon: `<svg class="w-6 h-6 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.5 12l1.8 1.8L15 10"/></svg>`,
    },
    {
      title: t('Van A tot Z ontzorgd', 'Fully unburdened, start to finish'),
      text: t(
        'Van eerste inventarisatie tot eindcontrole en oplevering: één aanspreekpunt dat het hele traject bewaakt.',
        'From the initial survey to the final check and handover: one point of contact overseeing the entire process.'
      ),
      icon: `<svg class="w-6 h-6 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6M9 8h1M5 21h14a2 2 0 002-2V7l-5-5H5a2 2 0 00-2 2v15a2 2 0 002 2z"/></svg>`,
    },
    {
      title: t('Ervaren sinds 2012', 'Experienced since 2012'),
      text: t(
        'Ruime ervaring bij toonaangevende opdrachtgevers in industrie, infra en vastgoed.',
        'Extensive experience with leading clients in industry, infrastructure and real estate.'
      ),
      icon: `<svg class="w-6 h-6 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2" stroke-width="2"/><path stroke-linecap="round" stroke-width="2" d="M16 3v4M8 3v4M3 10h18"/><path stroke-linecap="round" stroke-width="2" d="M8 14l2.5 2.5L16 11"/></svg>`,
    },
  ];

  const uspCards = usps
    .map(
      (u) => `<div class="card-hover bg-white border border-navy/10 rounded-md p-8">
        <div class="w-14 h-14 rounded-full bg-offwhite border-2 border-green flex items-center justify-center mb-5">${u.icon}</div>
        <h3 class="font-display font-800 uppercase text-[15px] tracking-wide text-navy">${u.title}</h3>
        <p class="font-body text-[14px] leading-[1.7] mt-3">${u.text}</p>
      </div>`
    )
    .join('\n');

  const serviceCards = SERVICES.map(
    (s) => `<a href="${dHref(`/diensten/${s.slug}.html`)}" class="card-hover group bg-white border border-navy/10 rounded-md p-8 text-center flex flex-col items-center">
      <div class="w-16 h-16 rounded-full bg-offwhite border-2 border-green flex items-center justify-center mb-5">
        ${serviceIconMarkup(s, 'navy')}
      </div>
      <h3 class="font-display font-800 uppercase text-[15px] tracking-wide text-navy">${s.title[lang]}</h3>
      <p class="font-body text-[14px] leading-[1.7] mt-3">${s.teaser[lang]}</p>
      <span class="font-display font-700 text-[12px] uppercase tracking-wide text-green mt-5 link-underline">${t('Lees meer', 'Read more')}</span>
    </a>`
  ).join('\n');

  const body = `
<section class="relative bg-navydeep overflow-hidden">
  <div class="absolute inset-0">
    <div class="absolute inset-0 bg-gradient-to-b from-navydeep via-navydeep to-navy"></div>
    <svg class="absolute -right-24 -top-16 w-[480px] h-[480px] opacity-[0.07]" viewBox="0 0 200 100" fill="none">
      <path d="M10 55C40 15 160 15 190 55C160 95 40 95 10 55Z" stroke="#9CCB4E" stroke-width="5" fill="none"/>
      <circle cx="100" cy="55" r="16" fill="#9CCB4E"/>
    </svg>
  </div>
  <div class="relative max-w-[1200px] mx-auto px-5 lg:px-8 pt-20 pb-20 lg:pt-28 lg:pb-28 text-center">
    ${(() => {
      let d = 300;
      const eyebrow = wordSpans(
        t('Adviesbureau &middot; Asbest &middot; Sloop &middot; Chroom-6', 'Consultancy &middot; Asbestos &middot; Demolition &middot; Chromium-6'),
        d,
        70
      );
      d = eyebrow.nextDelay + 150;
      const line1 = wordSpans(t('Uw adviseur in', 'Your advisor in'), d, 90);
      d = line1.nextDelay + 60;
      const line2 = wordSpans(t('veiligheid, asbest, sloop', 'safety, asbestos, demolition'), d, 90, 'text-green');
      d = line2.nextDelay + 60;
      const line3 = wordSpans(t('en chroom-6', 'and chromium-6'), d, 90);
      d = line3.nextDelay + 250;
      const subtitle = wordSpans(
        t(
          'Onafhankelijk, deskundig en volgens de geldende regelgeving. Enforcement begeleidt u van inventarisatie tot oplevering &mdash; met veiligheid en kwaliteit voorop.',
          'Independent, expert and fully compliant with current regulations. Enforcement guides you from initial survey to completion &mdash; with safety and quality always front and centre.'
        ),
        d,
        45
      );
      d = subtitle.nextDelay + 200;
      const buttonsDelay = d;
      return `
    <p class="eyebrow font-display font-700 text-[12px] text-greentint uppercase mb-4">${eyebrow.html}</p>
    <h1 class="font-display font-900 uppercase tracking-tightish text-white text-[36px] sm:text-[50px] lg:text-[62px] leading-[1.05] max-w-4xl mx-auto">
      ${line1.html} ${line2.html} ${line3.html}
    </h1>
    <p class="font-body text-[15px] lg:text-[17px] leading-[1.8] text-offwhite/80 max-w-2xl mx-auto mt-6">
      ${subtitle.html}
    </p>
    <div class="word-animate flex flex-col sm:flex-row items-center justify-center gap-4 mt-9" style="animation-delay:${buttonsDelay}ms">
      <a href="${dHref('/diensten/index.html')}" class="btn w-full sm:w-auto bg-green hover:bg-greenshade text-white font-display font-800 text-[13px] uppercase tracking-wide px-8 py-4 rounded shadow-[0_12px_30px_-10px_rgba(124,179,36,0.6)]">${t('Onze diensten', 'Our services')}</a>
      <a href="${dHref('/contact.html')}" class="btn w-full sm:w-auto border-2 border-white/70 hover:border-green hover:text-green text-white font-display font-800 text-[13px] uppercase tracking-wide px-8 py-4 rounded">${t('Neem contact op', 'Get in touch')}</a>
    </div>`;
    })()}
  </div>
</section>

<section class="bg-white py-16 lg:py-24">
  <div class="max-w-[820px] mx-auto px-5 lg:px-8 text-center">
    <p class="font-body text-[15px] leading-[1.9]">
      ${t(
        "Bij werkzaamheden aan gebouwen en constructies komt u al snel in aanraking met asbest, chroom-6 of complexe sloop. Stuk voor stuk onderwerpen met strenge regels, gezondheidsrisico&#39;s en de nodige administratieve verplichtingen.",
        'Work on buildings and structures quickly brings you into contact with asbestos, chromium-6 or complex demolition. Each of these comes with strict regulations, health risks and its own administrative obligations.'
      )}
    </p>
    <p class="font-body text-[15px] leading-[1.9] mt-5">
      ${t(
        'Enforcement is uw onafhankelijke adviseur op dit vlak. Wij inventariseren, onderzoeken en adviseren &mdash; en houden tijdens de uitvoering toezicht op veiligheid en kwaliteit. Omdat wij zelf niet saneren of slopen, is ons advies altijd zuiver: uw belang, de veiligheid en de regelgeving staan voorop, niets anders.',
        'Enforcement is your independent advisor in this field. We survey, investigate and advise &mdash; and supervise safety and quality throughout execution. Because we never carry out remediation or demolition ourselves, our advice is always unbiased: your interests, safety and compliance come first, nothing else.'
      )}
    </p>
  </div>
</section>

<section class="bg-offwhite py-16 lg:py-24">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8">
    <div class="text-center max-w-[700px] mx-auto mb-12">
      <p class="eyebrow font-display font-700 text-[12px] text-greenshade uppercase mb-3">${t('Waarom Enforcement', 'Why Enforcement')}</p>
      <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[28px] sm:text-[36px] leading-[1.1]">${t('Zuiver advies, zonder ander belang', 'Unbiased advice, no other interest')}</h2>
    </div>
    <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      ${uspCards}
    </div>
  </div>
</section>

<section id="diensten" class="bg-white py-16 lg:py-24">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8">
    <div class="text-center max-w-[700px] mx-auto mb-12">
      <p class="eyebrow font-display font-700 text-[12px] text-greenshade uppercase mb-3">${t('Onze diensten', 'Our services')}</p>
      <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[28px] sm:text-[36px] leading-[1.1]">${t('Advies op elk raakvlak', 'Advice at every touchpoint')}</h2>
      <p class="font-body text-[15px] leading-[1.8] mt-5">${t(
        "Enforcement biedt ondersteuning en advies op de gebieden waar de meeste risico&#39;s en verplichtingen samenkomen.",
        'Enforcement offers support and advice in the areas where the most risks and obligations come together.'
      )}</p>
    </div>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      ${serviceCards}
    </div>
  </div>
</section>

${logoSlider({ eyebrow: t('Opdrachtgevers', 'Clients'), heading: t('Enforcement werkt trots samen met', 'Enforcement proudly works with'), bg: 'bg-offwhite' })}

<section class="bg-navydeep py-14">
  <div class="max-w-[760px] mx-auto px-5 lg:px-8 text-center">
    <svg class="w-9 h-9 text-green mx-auto mb-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8zm0 11a3 3 0 110-6 3 3 0 010 6z"/></svg>
    <p class="font-display font-800 uppercase tracking-tightish text-white text-[20px] sm:text-[24px] leading-[1.4]">${t('Wij werken landelijk in Nederland en ook in Belgi&euml;.', 'We work nationwide in the Netherlands, and in Belgium as well.')}</p>
    <p class="font-body text-[14px] text-white/60 mt-2">${t('Waar de opdracht is, zijn wij.', "Wherever the project is, we're there.")}</p>
  </div>
</section>

${ctaBlock(t('Benieuwd wat wij voor uw project kunnen betekenen?', 'Curious what we can do for your project?'), t('Neem contact op', 'Get in touch'), dHref('/contact.html'))}
`;

  return page({
    title: t(
      'Enforcement B.V. | Onafhankelijk adviesbureau veiligheid, asbest, sloop & chroom-6',
      'Enforcement B.V. | Independent consultancy for safety, asbestos, demolition & chromium-6'
    ),
    description: t(
      'Onafhankelijk advies en begeleiding bij asbest, sloop, chroom-6 en veiligheid. Deskundig, MVK-gediplomeerd en conform de regelgeving. Actief in NL en België sinds 2012.',
      'Independent advice and guidance on asbestos, demolition, chromium-6 and safety. Expert, MVK-qualified and fully compliant. Active in the Netherlands and Belgium since 2012.'
    ),
    active: 'home',
    lang,
    path: '/',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* DIENSTEN — overview                                                  */
/* ------------------------------------------------------------------ */

function dienstenIndexPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);

  const serviceCards = SERVICES.map(
    (s) => `<a href="${dHref(`/diensten/${s.slug}.html`)}" class="card-hover group bg-white border border-navy/10 rounded-md p-8 text-center flex flex-col items-center">
      <div class="w-16 h-16 rounded-full bg-offwhite border-2 border-green flex items-center justify-center mb-5">
        ${serviceIconMarkup(s, 'navy')}
      </div>
      <h3 class="font-display font-800 uppercase text-[15px] tracking-wide text-navy">${s.title[lang]}</h3>
      <p class="font-body text-[14px] leading-[1.7] mt-3">${s.teaser[lang]}</p>
      <span class="font-display font-700 text-[12px] uppercase tracking-wide text-green mt-5 link-underline">${t('Lees meer', 'Read more')}</span>
    </a>`
  ).join('\n');

  const body = `
${pageHero(
  t('Diensten', 'Services'),
  t('Onze diensten', 'Our services'),
  t(
    'Enforcement biedt ondersteuning en advies op de gebieden waar de meeste risico&rsquo;s en verplichtingen samenkomen. Drie specialismen vormen de kern &mdash; asbest, sloop en chroom-6 &mdash; aangevuld met veiligheidskundig advies, projectmanagement en kwaliteitssystemen.',
    'Enforcement offers support and advice in the areas where the most risks and obligations come together. Three specialisms form the core &mdash; asbestos, demolition and chromium-6 &mdash; complemented by safety consultancy, project management and quality systems.'
  )
)}

<section class="bg-white py-16 lg:py-24">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8">
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      ${serviceCards}
    </div>
  </div>
</section>

${ctaBlock(t('Benieuwd wat wij voor uw project kunnen betekenen?', 'Curious what we can do for your project?'), t('Neem contact op', 'Get in touch'), dHref('/contact.html'))}
`;

  return page({
    title: t('Diensten | Enforcement B.V.', 'Services | Enforcement B.V.'),
    description: t(
      'Advies en begeleiding op het gebied van asbest, sloop, chroom-6, veiligheid, projectmanagement en kwaliteitssystemen.',
      'Advice and guidance on asbestos, demolition, chromium-6, safety, project management and quality systems.'
    ),
    active: 'diensten',
    lang,
    path: '/diensten/index.html',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* DIENST subpages                                                     */
/* ------------------------------------------------------------------ */

function serviceIconBanner(service) {
  return `<div class="w-16 h-16 rounded-full bg-white/10 border-2 border-greentint flex items-center justify-center mx-auto mb-6">
    ${serviceIconMarkup(service, 'groen')}
  </div>`;
}

function listBlock(items) {
  return `<ul class="space-y-4">
    ${items.map((i) => `<li class="flex items-start gap-3">${iconCheck}<span class="font-body text-[15px] leading-[1.8]">${i}</span></li>`).join('\n')}
  </ul>`;
}

function resultaatBox(label, text) {
  return `<div class="bg-offwhite border-l-4 border-green rounded-r-md px-7 py-6">
    <p class="font-display font-800 uppercase text-[12px] tracking-wide text-navy mb-2">${label}</p>
    <p class="font-body text-[15px] leading-[1.8]">${text}</p>
  </div>`;
}

function servicePage({ slug, title, intro, ctaLabel, main, lang }) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);
  const service = SERVICES.find((s) => s.slug === slug);

  const body = `
<section class="relative bg-navydeep overflow-hidden">
  <div class="absolute inset-0 bg-gradient-to-b from-navydeep via-navydeep to-navy"></div>
  <div class="relative max-w-[900px] mx-auto px-5 lg:px-8 pt-16 pb-16 lg:pt-20 lg:pb-20 text-center">
    ${serviceIconBanner(service)}
    <p class="eyebrow font-display font-700 text-[12px] text-greentint uppercase mb-4">${t('Dienst', 'Service')}</p>
    <h1 class="font-display font-900 uppercase tracking-tightish text-white text-[30px] sm:text-[42px] leading-[1.1]">${title}</h1>
    <p class="font-body text-[15px] lg:text-[17px] leading-[1.8] text-offwhite/80 max-w-2xl mx-auto mt-6">${intro}</p>
  </div>
</section>
${breadcrumb(service.title[lang], lang)}

<section class="bg-white py-16 lg:py-24">
  <div class="max-w-[820px] mx-auto px-5 lg:px-8">
    ${main}
  </div>
</section>

${ctaBlock(t('Benieuwd wat wij voor uw project kunnen betekenen?', 'Curious what we can do for your project?'), ctaLabel, dHref('/contact.html'))}
`;

  return page({
    title: `${title.split(' — ')[0]} | Enforcement B.V.`,
    description: intro.replace(/<[^>]+>/g, '').slice(0, 155),
    active: 'diensten',
    lang,
    path: `/diensten/${slug}.html`,
    body,
  });
}

function asbestPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const main = `
  <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[22px] mb-6">${t('Wat wij doen', 'What we do')}</h2>
  ${listBlock(
    t(
      [
        'Asbestonderzoek en risicobeoordeling, inclusief risicoclassificatie en advies over de veilige aanpak.',
        'Opstellen van werkplannen en Plan van Aanpak asbest.',
        'Toezicht en begeleiding tijdens de sanering (als onderdeel van directievoering), zodat het werk conform het rapport en de regels verloopt.',
        'Validatieonderzoek en werkplekatmosfeermetingen.',
      ],
      [
        'Asbestos surveys and risk assessments, including risk classification and advice on a safe approach.',
        'Drafting work plans and asbestos action plans.',
        'Supervision and guidance during remediation (as part of project supervision), ensuring the work follows the report and regulations.',
        'Validation research and workplace air quality measurements.',
      ]
    )
  )}

  <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[22px] mt-12 mb-6">${t('Toezicht, eindbeoordeling &amp; LAVS', 'Supervision, final assessment &amp; LAVS')}</h2>
  <div class="space-y-4 font-body text-[15px] leading-[1.8]">
    <p>${t('Enforcement voert met name toezicht uit, als onderdeel van directievoering.', 'Enforcement primarily carries out supervision, as part of project oversight.')}</p>
    <p>${t(
      'Eindbeoordelingen in <strong class="text-navy">risicoklasse 1</strong> mogen en kunnen wij uitvoeren.',
      'We are permitted to, and do, carry out final assessments in <strong class="text-navy">risk class 1</strong>.'
    )}</p>
    <p>${t(
      "Eindbeoordelingen in <strong class=\"text-navy\">risicoklasse 2 en 2A</strong> mogen uitsluitend door geaccrediteerde eindinspectie-instellingen worden uitgevoerd. Enforcement is dat niet, maar begeleidt hierin door dit vooraf met zo&#39;n instelling af te stemmen.",
      'Final assessments in <strong class="text-navy">risk classes 2 and 2A</strong> may only be carried out by accredited final inspection bodies. Enforcement is not one, but we guide the process by coordinating with such a body in advance.'
    )}</p>
    <p>${t(
      'Namens opdrachtgevers verzorgen wij de <strong class="text-navy">LAVS-registraties</strong>.',
      'On behalf of clients, we handle the <strong class="text-navy">LAVS registrations</strong> (the Dutch national asbestos tracking system).'
    )}</p>
  </div>

  <div class="mt-12">
    ${resultaatBox(
      t('Resultaat', 'Result'),
      t(
        'Een betrouwbaar beeld van de asbestsituatie en een veilige, conforme uitvoering.',
        'A reliable picture of the asbestos situation and a safe, compliant execution.'
      )
    )}
  </div>`;

  return servicePage({
    slug: 'asbest',
    title: t('Asbest &mdash; inventarisatie, toezicht &amp; advies', 'Asbestos &mdash; surveys, supervision &amp; advice'),
    intro: t(
      'Voordat er gesloopt, verbouwd of gerenoveerd wordt, moet duidelijk zijn of er asbest aanwezig is. Enforcement onderzoekt, adviseert en houdt toezicht &mdash; van inventarisatie tot een aantoonbaar veilige uitvoering.',
      'Before demolition, renovation or refurbishment begins, it must be clear whether asbestos is present. Enforcement investigates, advises and supervises &mdash; from initial survey to a demonstrably safe execution.'
    ),
    ctaLabel: t('Vraag asbestadvies aan', 'Request asbestos advice'),
    main,
    lang,
  });
}

function sloopPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const main = `
  <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[22px] mb-6">${t('Wat wij doen', 'What we do')}</h2>
  ${listBlock(
    t(
      [
        'Sloopadvies en het opstellen van werkplannen.',
        'Sloopveiligheidsplannen en BLVC-plannen.',
        "Project-RI&E's en MS-Project-planningen.",
        'Ondersteuning bij de sloopmelding en bijbehorende verplichtingen.',
        'Toezicht en directievoering tijdens de uitvoering.',
      ],
      [
        'Demolition advice and drafting of work plans.',
        'Demolition safety plans and BLVC (site logistics &amp; accessibility) plans.',
        'Project risk assessments (RI&amp;E) and MS Project schedules.',
        'Support with the demolition notification and related obligations.',
        'Supervision and project direction during execution.',
      ]
    )
  )}
  <div class="mt-12">
    ${resultaatBox(
      t('Resultaat', 'Result'),
      t(
        'Een sloopproject zonder verrassingen &mdash; veilig, aantoonbaar conform en met beheerste kosten.',
        'A demolition project without surprises &mdash; safe, demonstrably compliant and with costs under control.'
      )
    )}
  </div>`;

  return servicePage({
    slug: 'sloop',
    title: t('Sloop &mdash; advies &amp; begeleiding', 'Demolition &mdash; advice &amp; guidance'),
    intro: t(
      'Slopen is meer dan afbreken. Er komen meldingen, veiligheidsplannen, afvalstromen en omgevingshinder bij kijken. Enforcement zorgt dat een sloopproject veilig, ordelijk en volgens de regels verloopt &mdash; bij industriële, civiele en infrasloop.',
      'Demolition is more than just tearing down. It involves notifications, safety plans, waste streams and nuisance to the surroundings. Enforcement makes sure a demolition project runs safely, in an orderly way and according to the rules &mdash; for industrial, civil and infrastructure demolition.'
    ),
    ctaLabel: t('Bespreek uw sloopproject', 'Discuss your demolition project'),
    main,
    lang,
  });
}

function chroom6Page(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const main = `
  <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[22px] mb-6">${t('Wat wij doen', 'What we do')}</h2>
  ${listBlock(
    t(
      [
        'Onderzoek naar de aanwezigheid van chroom-6 in coatings en constructies.',
        'Blootstellings- en risicobeoordeling voor medewerkers en omgeving.',
        'Advies over beheersmaatregelen en veilige werkwijzen; begeleiding bij chroom-6-saneringen.',
        'Euralbepalingen / euraltoetsen voor de correcte afvoer van (schroot met) chroom-6-houdende verftoepassingen.',
      ],
      [
        'Research into the presence of chromium-6 in coatings and structures.',
        'Exposure and risk assessment for workers and the surroundings.',
        'Advice on control measures and safe working methods; guidance during chromium-6 remediations.',
        'Eural waste classifications / assessments for the correct disposal of (scrap containing) chromium-6-based paint applications.',
      ]
    )
  )}
  <div class="mt-12">
    ${resultaatBox(
      t('Resultaat', 'Result'),
      t(
        "Duidelijkheid over de risico&#39;s en een concreet plan om veilig en verantwoord te werken.",
        'Clarity on the risks and a concrete plan to work safely and responsibly.'
      )
    )}
  </div>`;

  return servicePage({
    slug: 'chroom-6',
    title: t('Chroom-6 &mdash; onderzoek &amp; advies', 'Chromium-6 &mdash; research &amp; advice'),
    intro: t(
      'Chroom-6 zit vaak verborgen in oude verf- en conserveringslagen op staal en andere constructies. Bij bewerking komen schadelijke stoffen vrij. Enforcement brengt de risico&#39;s in kaart en adviseert over een veilige aanpak.',
      'Chromium-6 is often hidden in old paint and protective coatings on steel and other structures. Working on these releases harmful substances. Enforcement maps out the risks and advises on a safe approach.'
    ),
    ctaLabel: t('Laat chroom-6 onderzoeken', 'Have chromium-6 investigated'),
    main,
    lang,
  });
}

function veiligheidPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const main = `
  <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[22px] mb-6">${t('Opstellen van', 'Drafting')}</h2>
  ${listBlock(
    t(
      [
        "Bedrijfs-RI&E's en project-RI&E's",
        'VGM-werkplannen',
        'Sloopveiligheidsplannen',
        'BLVC-plannen',
        'Plan van Aanpak asbest of chroom-6',
        'Toolbox(en)',
        'TRA (Taak Risico Analyse)',
        'RAMS (Reliability, Availability, Maintainability &amp; Safety)',
      ],
      [
        'Company and project risk assessments (RI&amp;E)',
        'Health, safety &amp; environment (VGM) work plans',
        'Demolition safety plans',
        'BLVC (site logistics &amp; accessibility) plans',
        'Asbestos or chromium-6 action plans',
        'Toolbox meetings',
        'TRA (Task Risk Analysis)',
        'RAMS (Reliability, Availability, Maintainability &amp; Safety)',
      ]
    )
  )}

  <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[22px] mt-12 mb-6">${t('Uitvoeren van', 'Carrying out')}</h2>
  ${listBlock(
    t(
      [
        'Toezicht en begeleiding; toezichtrondes namens directievoering',
        'Werkplekinspecties sloop, asbest of chroom-6',
        'Interne kantooraudit asbest of chroom-6',
        'Quickscan asbest of chroom-6',
        'Deskresearch en onderzoek asbest of chroom-6',
        'Validatieonderzoek asbest',
        'Cursus asbestherkenning en chroom-6',
        'Begeleiding bij trillingsmetingen',
      ],
      [
        'Supervision and guidance; site inspection rounds on behalf of project management',
        'Workplace inspections for demolition, asbestos or chromium-6',
        'Internal office audits for asbestos or chromium-6',
        'Quick scans for asbestos or chromium-6',
        'Desk research and investigation into asbestos or chromium-6',
        'Asbestos validation research',
        'Asbestos recognition and chromium-6 training courses',
        'Guidance with vibration measurements',
      ]
    )
  )}

  <p class="font-body text-[15px] leading-[1.8] mt-10">${t(
    'Daarnaast fungeert Enforcement als <strong class="text-navy">kennis- en adviesbank</strong> voor veiligheid, asbest, chroom-6 en sloop.',
    'Enforcement also acts as a <strong class="text-navy">knowledge and advisory resource</strong> for safety, asbestos, chromium-6 and demolition.'
  )}</p>`;

  return servicePage({
    slug: 'veiligheid',
    title: t('Veiligheidskundig advies', 'Safety consultancy'),
    intro: t(
      'Veiligheid loopt als rode draad door alles wat we doen. Met een MVK-gediplomeerd veiligheidskundige adviseren en ondersteunen we over de volle breedte &mdash; van plan tot uitvoering.',
      'Safety runs through everything we do. With a certified safety expert (MVK-qualified) on the team, we advise and support across the full breadth &mdash; from planning to execution.'
    ),
    ctaLabel: t('Neem contact op', 'Get in touch'),
    main,
    lang,
  });
}

function projectmanagementPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const main = `
  <p class="font-body text-[15px] leading-[1.9]">${t(
    'Naast de specialismen bewaakt Enforcement ook het bredere project: planning, kwaliteit, veiligheid en de communicatie tussen alle betrokken partijen. Door snel te schakelen binnen ons netwerk blijft u een stap voor in de engineering en werken we tijdens de uitvoering preventief. Ontstaan er onverwachte situaties, dan ondersteunen wij met incidentonderzoek en advies om stilstand en kosten te beperken.',
    'Beyond our specialisms, Enforcement also oversees the wider project: planning, quality, safety and communication between all parties involved. By acting quickly within our network, you stay a step ahead in engineering, and we work preventively during execution. If unexpected situations arise, we support you with incident investigation and advice to limit downtime and costs.'
  )}</p>`;

  return servicePage({
    slug: 'projectmanagement',
    title: t('Projectmanagement &amp; directievoering', 'Project management &amp; site supervision'),
    intro: t(
      'Enforcement bewaakt het bredere project rond veiligheid, asbest, sloop en chroom-6 &mdash; van planning tot uitvoering.',
      'Enforcement oversees the broader project around safety, asbestos, demolition and chromium-6 &mdash; from planning to execution.'
    ),
    ctaLabel: t('Bespreek uw project', 'Discuss your project'),
    main,
    lang,
  });
}

function kwaliteitssystemenPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const main = `
  <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[22px] mb-6">${t('Wat wij doen', 'What we do')}</h2>
  ${listBlock(
    t(
      [
        'Begeleiding bij het opzetten en verbeteren van kwaliteits- en managementsystemen.',
        'Uitvoeren van interne audits (o.a. interne kantooraudits asbest en chroom-6).',
        'Advisering richting certificering, zodat u aantoonbaar en structureel voldoet aan de gestelde eisen.',
      ],
      [
        'Guidance in setting up and improving quality and management systems.',
        'Carrying out internal audits (including internal office audits for asbestos and chromium-6).',
        'Advice on working towards certification, so you demonstrably and structurally meet the requirements.',
      ]
    )
  )}`;

  return servicePage({
    slug: 'kwaliteitssystemen',
    title: t('Kwaliteitssystemen', 'Quality systems'),
    intro: t(
      'Goede systemen maken kwaliteit en veiligheid aantoonbaar en herhaalbaar. Enforcement heeft zelf geen procescertificaat (zoals ISO, VCA of asbest), maar helpt partijen w&eacute;l op weg naar en binnen hun kwaliteits- en managementsystemen.',
      "Good systems make quality and safety demonstrable and repeatable. Enforcement doesn't hold a process certification itself (such as ISO, VCA or asbestos), but does help organisations on their way to, and within, their quality and management systems."
    ),
    ctaLabel: t('Neem contact op', 'Get in touch'),
    main,
    lang,
  });
}

/* ------------------------------------------------------------------ */
/* OVER ONS                                                             */
/* ------------------------------------------------------------------ */

function overOnsPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);

  const steps = t(
    [
      ['Kennismaking & intake', 'We bespreken uw project, de risico&#39;s en uw wensen. U krijgt snel een helder beeld van wat er nodig is.'],
      ['Onderzoek & rapportage', 'We voeren de inventarisatie of het onderzoek uit en leggen de resultaten vast in een begrijpelijk rapport met concreet advies.'],
      ['Advies & voorbereiding', 'We vertalen de bevindingen naar een veilige, uitvoerbare aanpak en helpen bij de benodigde meldingen en verplichtingen.'],
      ['Begeleiding & oplevering', 'Tijdens de uitvoering houden we toezicht op veiligheid en kwaliteit, tot een aantoonbaar correcte oplevering.'],
    ],
    [
      ['Introduction & intake', "We discuss your project, the risks and your wishes. You'll quickly get a clear picture of what's needed."],
      ['Research & reporting', 'We carry out the survey or investigation and record the results in a clear report with concrete advice.'],
      ['Advice & preparation', 'We translate the findings into a safe, workable approach and help with the required notifications and obligations.'],
      ['Guidance & handover', 'During execution, we supervise safety and quality, through to a demonstrably correct handover.'],
    ]
  );

  const stepsHtml = steps
    .map(
      ([title, desc], i) => `<div class="flex gap-5">
        <div class="shrink-0 w-11 h-11 rounded-full bg-navy text-white font-display font-800 text-[15px] flex items-center justify-center">${String(i + 1).padStart(2, '0')}</div>
        <div>
          <h3 class="font-display font-800 uppercase text-[15px] tracking-wide text-navy">${title}</h3>
          <p class="font-body text-[14px] leading-[1.7] mt-2">${desc}</p>
        </div>
      </div>`
    )
    .join('\n');

  const body = `
${pageHero(t('Over Enforcement', 'About Enforcement'), t('Over Enforcement &mdash; sinds 2012', 'About Enforcement &mdash; since 2012'))}

<section class="bg-white py-16 lg:py-24">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8 grid lg:grid-cols-2 gap-14 items-start">
    <div class="space-y-5 font-body text-[15px] leading-[1.9] order-2 lg:order-1">
      <p>${t(
        'Enforcement B.V. is opgericht in 2012, met als doel het bevoegd gezag te ondersteunen bij een veilige en adequate vorm van toezicht op asbestprojecten. Door de jaren heen is de focus verschoven naar het begeleiden en adviseren van asbestverwijderings- en sloopbedrijven, en later ook eigenaren van gebouwen.',
        'Enforcement B.V. was founded in 2012 to support local authorities with safe and adequate supervision of asbestos projects. Over the years, our focus shifted towards guiding and advising asbestos removal and demolition companies, and later building owners as well.'
      )}</p>
      <p>${t(
        'Met de ontwikkelingen in de markt &mdash; met name op het gebied van ARBO-veiligheid en de aanwezigheid van chroom-6 in verftoepassingen &mdash; is ook op dat vlak expertise ontstaan. Wij begeleiden marktpartijen bij het onderzoeken en adviseren van chroom-6 en bij het bepalen van de juiste euralcodes voor de afvoer van schroot met chroom-6-houdende verftoepassingen.',
        'As the market evolved &mdash; particularly around occupational health and safety (ARBO) and the presence of chromium-6 in paint applications &mdash; we built up expertise in that area too. We guide organisations in researching and advising on chromium-6, and in determining the correct Eural codes for disposing of scrap containing chromium-6-based paint applications.'
      )}</p>
      <p>${t(
        'Enforcement bestaat uit een team van deskundigen dat brede advisering, begeleiding en aansturing uit handen neemt op het gebied van veiligheid, asbest, chroom-6, sloop en andere milieuzaken. Door snel en adequaat te schakelen binnen ons netwerk, helpen we partijen een stap voor te blijven in de engineering en werken we tijdens de uitvoering op preventief niveau.',
        'Enforcement consists of a team of experts who take broad advisory, guidance and management work off your hands in the areas of safety, asbestos, chromium-6, demolition and other environmental matters. By responding quickly and effectively within our network, we help organisations stay a step ahead in engineering, and we work preventively during execution.'
      )}</p>
      <p>${t(
        'Ontstaan er onverwachte of ongewenste situaties tijdens de werkzaamheden, dan ondersteunt Enforcement met incidentonderzoeken, advies over het minimaliseren van stilstand en kosten, en optimalisatie van de effici&euml;ntie en continu&iuml;teit van het bedrijfsproces.',
        'If unexpected or undesirable situations arise during the work, Enforcement provides support through incident investigations, advice on minimising downtime and costs, and optimising the efficiency and continuity of your business process.'
      )}</p>
    </div>
    <div class="order-1 lg:order-2 lg:sticky lg:top-28">
      <div class="relative rounded-md bg-gradient-to-br from-offwhite to-white border border-navy/10 overflow-hidden">
        <svg class="absolute -left-10 -bottom-10 w-56 h-56 opacity-[0.08]" viewBox="0 0 200 100" fill="none"><path d="M10 55C40 15 160 15 190 55C160 95 40 95 10 55Z" stroke="#000064" stroke-width="5" fill="none"/><circle cx="100" cy="55" r="15" fill="#000064"/></svg>
        <img src="/assets/team/eigenaar.png" alt="${t('Eigenaar van Enforcement B.V.', 'Owner of Enforcement B.V.')}" class="relative w-full h-auto max-h-[520px] object-contain object-bottom mx-auto">
      </div>
    </div>
  </div>
</section>

<section class="bg-offwhite py-16 lg:py-24">
  <div class="max-w-[820px] mx-auto px-5 lg:px-8">
    <div class="text-center mb-14">
      <p class="eyebrow font-display font-700 text-[12px] text-greenshade uppercase mb-3">${t('Werkwijze', 'Our approach')}</p>
      <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[28px] sm:text-[36px] leading-[1.1]">${t('Hoe wij te werk gaan', 'How we work')}</h2>
    </div>
    <div class="space-y-10">
      ${stepsHtml}
    </div>
  </div>
</section>

${ctaBlock(t('Benieuwd wat wij voor uw project kunnen betekenen?', 'Curious what we can do for your project?'), t('Neem contact op', 'Get in touch'), dHref('/contact.html'))}
`;

  return page({
    title: t('Over ons | Enforcement B.V.', 'About us | Enforcement B.V.'),
    description: t(
      'Enforcement B.V. is opgericht in 2012 als onafhankelijk adviesbureau voor veiligheid, asbest, sloop en chroom-6.',
      'Enforcement B.V. was founded in 2012 as an independent consultancy for safety, asbestos, demolition and chromium-6.'
    ),
    active: 'over-ons',
    lang,
    path: '/over-ons.html',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* PROJECTEN                                                            */
/* ------------------------------------------------------------------ */

function projectenPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);

  const cards = PROJECTS.map((p) => {
    const logo = p.noLogo
      ? `<div class="h-12 flex items-center"><span class="font-display font-900 uppercase text-[22px] tracking-tightish text-navy">${p.client}</span></div>`
      : `<div class="h-12 flex items-center"><img src="/assets/logos/${p.logo}" alt="${p.client}" class="max-h-9 w-auto object-contain"></div>`;
    return `<div class="card-hover bg-white border border-navy/10 rounded-md p-7 flex flex-col">
      ${logo}
      ${p.noLogo ? '' : `<h3 class="font-display font-800 uppercase text-[15px] tracking-wide text-navy mt-5">${p.client}</h3>`}
      ${p.sub ? `<p class="font-body text-[12px] text-navy/40 mt-0.5">${p.sub[lang]}</p>` : ''}
      <p class="font-body text-[14px] leading-[1.7] mt-3">${p.role[lang]}</p>
    </div>`;
  }).join('\n');

  const body = `
${pageHero(
  t('Projecten', 'Projects'),
  t('Projecten &amp; referenties', 'Projects &amp; references'),
  t(
    'Wij werken voor toonaangevende opdrachtgevers in industrie, infra, zorg en vastgoed. Een greep uit onze projecten en klanten.',
    'We work for leading clients in industry, infrastructure, healthcare and real estate. A selection of our projects and clients.'
  )
)}

${logoSlider({ eyebrow: t('Opdrachtgevers', 'Clients'), heading: t('Een greep uit onze opdrachtgevers', 'A selection of our clients'), bg: 'bg-white' })}

<section class="bg-offwhite py-16 lg:py-24">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8">
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      ${cards}
    </div>
  </div>
</section>

${ctaBlock(t('Benieuwd wat wij voor uw project kunnen betekenen?', 'Curious what we can do for your project?'), t('Neem contact op', 'Get in touch'), dHref('/contact.html'))}
`;

  return page({
    title: t('Projecten | Enforcement B.V.', 'Projects | Enforcement B.V.'),
    description: t(
      'Een overzicht van opdrachtgevers en projecten van Enforcement B.V. op het gebied van asbest, sloop, chroom-6 en veiligheid.',
      "An overview of Enforcement B.V.'s clients and projects in asbestos, demolition, chromium-6 and safety."
    ),
    active: 'projecten',
    lang,
    path: '/projecten.html',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* CONTACT                                                              */
/* ------------------------------------------------------------------ */

function contactPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(SITE.address)}&output=embed`;

  const body = `
${pageHero(
  t('Contact', 'Contact'),
  t('Neem contact op', 'Get in touch'),
  t(
    'Heeft u een project waarbij veiligheid, asbest, sloop of chroom-6 een rol speelt? Of wilt u even sparren over de beste aanpak? Neem gerust contact op &mdash; we denken graag met u mee.',
    "Do you have a project involving safety, asbestos, demolition or chromium-6? Or would you like to talk through the best approach? Feel free to get in touch &mdash; we're happy to think along with you."
  )
)}

<section class="bg-white py-16 lg:py-24">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8 grid lg:grid-cols-5 gap-12">

    <div class="lg:col-span-2 space-y-8">
      <div>
        <p class="font-display font-800 text-[12px] uppercase tracking-wide text-greenshade mb-4">${t('Contactgegevens', 'Contact details')}</p>
        <ul class="space-y-4 font-body text-[15px]">
          <li class="flex items-start gap-3">
            <svg class="w-5 h-5 text-green shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.7 5.1 6.5 6.5l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.3 1.1L6.6 10.8z"/></svg>
            <span><a href="${SITE.phoneHref}" class="text-navy hover:text-green transition-colors">${SITE.phone}</a></span>
          </li>
          <li class="flex items-start gap-3">
            <svg class="w-5 h-5 text-green shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.1.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.2-.1.2-.3.3-.4.1-.2 0-.4 0-.5C11 9 10.5 7.8 10.3 7.3c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.2-.3-.2-.6-.4z"/><path d="M12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.7 1.5 5.3L2 22l4.8-1.5c1.5.9 3.3 1.4 5.2 1.4 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18c-1.7 0-3.3-.5-4.7-1.3l-.3-.2-3.5 1.1 1.1-3.4-.2-.3C3.5 14.5 3 13.3 3 12c0-5 4-9 9-9s9 4 9 9-4 9-9 9z"/></svg>
            <span><a href="${SITE.whatsappHref}" target="_blank" rel="noopener" class="text-navy hover:text-green transition-colors">WhatsApp: ${SITE.phone}</a></span>
          </li>
          <li class="flex items-start gap-3">
            <svg class="w-5 h-5 text-green shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M2 4h20v16H2V4zm2 2v.01L12 12l8-5.99V6H4zm16 2.24l-7.4 5.55a1 1 0 01-1.2 0L4 8.24V18h16V8.24z"/></svg>
            <span><a href="mailto:${SITE.email}" class="text-navy hover:text-green transition-colors">${SITE.email}</a></span>
          </li>
          <li class="flex items-start gap-3">
            <svg class="w-5 h-5 text-green shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8zm0 11a3 3 0 110-6 3 3 0 010 6z"/></svg>
            <span class="text-navy">${SITE.address}</span>
          </li>
        </ul>
      </div>

      <div class="bg-offwhite border-l-4 border-green rounded-r-md px-6 py-5">
        <p class="font-display font-800 uppercase text-[12px] tracking-wide text-navy mb-1.5">${t('Bereikbaarheid', 'Availability')}</p>
        <p class="font-body text-[14px] leading-[1.7]">${t(
          '24/7 bereikbaar. Wij werken niet met vaste openingstijden; op zondag alleen voor incidenten en spoed.',
          "Available 24/7. We don't work fixed office hours; on Sundays we're only available for incidents and emergencies."
        )}</p>
      </div>
      <div class="bg-offwhite border-l-4 border-green rounded-r-md px-6 py-5">
        <p class="font-display font-800 uppercase text-[12px] tracking-wide text-navy mb-1.5">${t('Doorlooptijd', 'Turnaround time')}</p>
        <p class="font-body text-[14px] leading-[1.7]">${t(
          'Afhankelijk van de prioriteit kunnen we een aanvraag vaak binnen een week inregelen.',
          'Depending on priority, we can often schedule a request within a week.'
        )}</p>
      </div>

      <div class="rounded-md overflow-hidden border border-navy/10 h-64">
        <iframe src="${mapSrc}" class="w-full h-full border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="${t('Kaart met locatie', 'Map showing the location')} ${SITE.address}"></iframe>
      </div>
    </div>

    <form id="contact-form" class="lg:col-span-3 bg-offwhite rounded-md p-8 lg:p-10 space-y-4" novalidate>
      <div class="grid sm:grid-cols-2 gap-4">
        <input type="text" name="name" placeholder="${t('Naam', 'Name')}" required class="w-full bg-white border border-navy/15 rounded px-4 py-3.5 text-navy placeholder-navy/40 font-body text-[14px] focus:outline-none focus:border-green focus-visible:outline-2 focus-visible:outline-green">
        <input type="text" name="company" placeholder="${t('Bedrijf', 'Company')}" class="w-full bg-white border border-navy/15 rounded px-4 py-3.5 text-navy placeholder-navy/40 font-body text-[14px] focus:outline-none focus:border-green focus-visible:outline-2 focus-visible:outline-green">
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <input type="email" name="email" placeholder="${t('E-mailadres', 'Email address')}" required class="w-full bg-white border border-navy/15 rounded px-4 py-3.5 text-navy placeholder-navy/40 font-body text-[14px] focus:outline-none focus:border-green focus-visible:outline-2 focus-visible:outline-green">
        <input type="tel" name="phone" placeholder="${t('Telefoon', 'Phone')}" class="w-full bg-white border border-navy/15 rounded px-4 py-3.5 text-navy placeholder-navy/40 font-body text-[14px] focus:outline-none focus:border-green focus-visible:outline-2 focus-visible:outline-green">
      </div>
      <select name="subject" class="w-full bg-white border border-navy/15 rounded px-4 py-3.5 text-navy/70 font-body text-[14px] focus:outline-none focus:border-green focus-visible:outline-2 focus-visible:outline-green">
        <option value="">${t('Onderwerp', 'Subject')}</option>
        ${SERVICES.map((s) => `<option>${s.title[lang]}</option>`).join('')}
        <option>${t('Anders', 'Other')}</option>
      </select>
      <textarea name="message" placeholder="${t('Bericht', 'Message')}" rows="5" required class="w-full bg-white border border-navy/15 rounded px-4 py-3.5 text-navy placeholder-navy/40 font-body text-[14px] focus:outline-none focus:border-green focus-visible:outline-2 focus-visible:outline-green"></textarea>
      <div class="absolute -left-[9999px]" aria-hidden="true">
        <label for="contact-website">${t('Laat dit veld leeg', 'Leave this field blank')}</label>
        <input type="text" id="contact-website" name="website" tabindex="-1" autocomplete="off">
      </div>
      <div id="contact-form-status" class="hidden text-[14px] font-body rounded px-4 py-3" role="status" aria-live="polite"></div>
      <button type="submit" class="btn w-full sm:w-auto bg-green hover:bg-greenshade text-white font-display font-800 text-[13px] uppercase tracking-wide px-8 py-4 rounded disabled:opacity-60 disabled:cursor-not-allowed">${t('Verzenden', 'Send')}</button>
    </form>
  </div>
</section>

<section class="bg-offwhite py-16 lg:py-24">
  <div class="max-w-[1200px] mx-auto px-5 lg:px-8">
    <div class="text-center max-w-[700px] mx-auto mb-12">
      <p class="eyebrow font-display font-700 text-[12px] text-greenshade uppercase mb-3">${t('Veelgestelde vragen', 'Frequently asked questions')}</p>
      <h2 class="font-display font-900 uppercase tracking-tightish text-navy text-[28px] sm:text-[36px] leading-[1.1]">${t('Vragen? Het antwoord staat er vaak al', 'Questions? The answer might already be here')}</h2>
    </div>
    ${faqAccordion(lang)}
  </div>
</section>
`;

  return page({
    title: t('Contact | Enforcement B.V.', 'Contact | Enforcement B.V.'),
    description: t(
      'Neem contact op met Enforcement B.V. voor onafhankelijk advies over veiligheid, asbest, sloop en chroom-6.',
      'Get in touch with Enforcement B.V. for independent advice on safety, asbestos, demolition and chromium-6.'
    ),
    active: 'contact',
    lang,
    path: '/contact.html',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* 404                                                                   */
/* ------------------------------------------------------------------ */

function notFoundPage(lang) {
  const t = (nl, en) => (lang === 'en' ? en : nl);
  const dHref = (p) => urlFor(lang, p);

  const body = `
<section class="relative bg-navydeep overflow-hidden">
  <div class="absolute inset-0 bg-gradient-to-b from-navydeep via-navydeep to-navy"></div>
  <svg class="absolute -right-20 -top-16 w-[420px] h-[420px] opacity-[0.06]" viewBox="0 0 200 100" fill="none">
    <path d="M10 55C40 15 160 15 190 55C160 95 40 95 10 55Z" stroke="#9CCB4E" stroke-width="5" fill="none"/>
    <circle cx="100" cy="55" r="15" fill="#9CCB4E"/>
  </svg>
  <div class="relative max-w-[720px] mx-auto px-5 lg:px-8 pt-24 pb-24 lg:pt-32 lg:pb-32 text-center">
    <p class="eyebrow font-display font-700 text-[12px] text-greentint uppercase mb-4">${t('Foutcode 404', 'Error 404')}</p>
    <h1 class="font-display font-900 uppercase tracking-tightish text-white text-[38px] sm:text-[52px] leading-[1.05]">${t('Pagina niet gevonden', 'Page not found')}</h1>
    <p class="font-body text-[15px] lg:text-[17px] leading-[1.8] text-offwhite/80 max-w-xl mx-auto mt-6">
      ${t(
        'De pagina die u zoekt bestaat niet (meer) of is verplaatst. Gebruik het menu of een van de links hieronder om verder te gaan.',
        "The page you're looking for doesn't exist (anymore) or has been moved. Use the menu or one of the links below to continue."
      )}
    </p>
    <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mt-9">
      <a href="${dHref('/')}" class="btn w-full sm:w-auto bg-green hover:bg-greenshade text-white font-display font-800 text-[13px] uppercase tracking-wide px-8 py-4 rounded">${t('Naar de homepage', 'Back to homepage')}</a>
      <a href="${dHref('/contact.html')}" class="btn w-full sm:w-auto border-2 border-white/70 hover:border-green hover:text-green text-white font-display font-800 text-[13px] uppercase tracking-wide px-8 py-4 rounded">${t('Neem contact op', 'Get in touch')}</a>
    </div>
  </div>
</section>

<section class="bg-white py-16">
  <div class="max-w-[900px] mx-auto px-5 lg:px-8 grid sm:grid-cols-3 gap-6 text-center">
    <a href="${dHref('/diensten/index.html')}" class="card-hover bg-offwhite border border-navy/10 rounded-md p-6 font-display font-800 uppercase text-[13px] tracking-wide text-navy">${t('Diensten', 'Services')}</a>
    <a href="${dHref('/over-ons.html')}" class="card-hover bg-offwhite border border-navy/10 rounded-md p-6 font-display font-800 uppercase text-[13px] tracking-wide text-navy">${t('Over ons', 'About us')}</a>
    <a href="${dHref('/projecten.html')}" class="card-hover bg-offwhite border border-navy/10 rounded-md p-6 font-display font-800 uppercase text-[13px] tracking-wide text-navy">${t('Projecten', 'Projects')}</a>
  </div>
</section>
`;

  return page({
    title: t('Pagina niet gevonden | Enforcement B.V.', 'Page not found | Enforcement B.V.'),
    description: t(
      'Deze pagina bestaat niet (meer). Ga terug naar de homepage van Enforcement B.V.',
      "This page doesn't exist (anymore). Go back to the Enforcement B.V. homepage."
    ),
    active: '',
    lang,
    path: '/404.html',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* robots.txt / sitemap.xml                                            */
/* ------------------------------------------------------------------ */

const SITEMAP_PATHS = [
  '/',
  '/diensten/index.html',
  ...SERVICES.map((s) => `/diensten/${s.slug}.html`),
  '/over-ons.html',
  '/projecten.html',
  '/contact.html',
];

function robotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

function sitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];
  for (const nlPath of SITEMAP_PATHS) {
    const nlUrl = `${SITE_URL}${urlFor('nl', nlPath)}`;
    const enUrl = `${SITE_URL}${urlFor('en', nlPath)}`;
    const alternates = `    <xhtml:link rel="alternate" hreflang="nl" href="${nlUrl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>`;
    urls.push(`  <url>
    <loc>${nlUrl}</loc>
${alternates}
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
  </url>`);
    urls.push(`  <url>
    <loc>${enUrl}</loc>
${alternates}
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
  </url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

/* ------------------------------------------------------------------ */
/* Write everything                                                     */
/* ------------------------------------------------------------------ */

for (const lang of LANGS) {
  const prefix = lang === 'en' ? 'en/' : '';
  write(`${prefix}index.html`, homePage(lang));
  write(`${prefix}diensten/index.html`, dienstenIndexPage(lang));
  write(`${prefix}diensten/asbest.html`, asbestPage(lang));
  write(`${prefix}diensten/sloop.html`, sloopPage(lang));
  write(`${prefix}diensten/chroom-6.html`, chroom6Page(lang));
  write(`${prefix}diensten/veiligheid.html`, veiligheidPage(lang));
  write(`${prefix}diensten/projectmanagement.html`, projectmanagementPage(lang));
  write(`${prefix}diensten/kwaliteitssystemen.html`, kwaliteitssystemenPage(lang));
  write(`${prefix}over-ons.html`, overOnsPage(lang));
  write(`${prefix}projecten.html`, projectenPage(lang));
  write(`${prefix}contact.html`, contactPage(lang));
  write(`${prefix}404.html`, notFoundPage(lang));
}
write('robots.txt', robotsTxt());
write('sitemap.xml', sitemapXml());

console.log(`\nDone. ${LANGS.length * 11} pages generated (NL + EN).`);
