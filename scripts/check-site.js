#!/usr/bin/env node
/**
 * Lightweight static checks for the Eine website.
 * Resolves local routes, rejects tracking and secret-shaped text,
 * and keeps the Finnish and English legal drafts aligned.
 */
const fs = require('fs');
const path = require('path');
const activation = require('./activation-states');

const root = path.resolve(__dirname, '..');
const errors = [];
const warnings = [];
const strict = process.argv.includes('--strict');

const pages = [
  'index.html',
  'privacy/index.html',
  'en/privacy/index.html',
  'delete-account/index.html',
  'en/delete-account/index.html',
];

const privacyIds = [
  'controller',
  'accounts',
  'nutrition',
  'wellbeing',
  'device',
  'sync',
  'purposes',
  'lawful-basis',
  'recipients',
  'storage',
  'retention',
  'rights',
  'security',
  'version',
  'open-decisions',
];

const deletionIds = [
  'request',
  'verification',
  'required-information',
  'account',
  'records',
  'retained',
  'completion',
  'contact',
];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function read(rel) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) {
    fail('missing file ' + rel);
    return '';
  }
  return fs.readFileSync(file, 'utf8');
}

function attrs(html, name) {
  const found = [];
  const re = new RegExp('\\s' + name + '="([^"]*)"', 'g');
  let match;
  while ((match = re.exec(html))) found.push(match[1]);
  return found;
}

function ids(html) {
  return attrs(html, 'id');
}

function headingIds(html) {
  const found = [];
  const re = /<h2\s+id="([^"]+)"/g;
  let match;
  while ((match = re.exec(html))) found.push(match[1]);
  return found;
}

function sameList(label, actual, expected) {
  const left = actual.join(',');
  const right = expected.join(',');
  if (left !== right) fail(label + ' headings are ' + left + ' ; expected ' + right);
}

function localTarget(fromRel, href) {
  const bare = href.split('#')[0].split('?')[0];
  if (bare === '') return null;
  const base = path.dirname(path.join(root, fromRel));
  let target = path.normalize(path.join(base, bare));
  if (target !== root && !target.startsWith(root + path.sep)) {
    fail(fromRel + ' link escapes the site: ' + href);
    return null;
  }
  const looksDirectory = bare.endsWith('/') || bare.endsWith('.') || bare.endsWith('..');
  if (looksDirectory || (fs.existsSync(target) && fs.statSync(target).isDirectory())) {
    target = path.join(target, 'index.html');
  }
  if (!fs.existsSync(target)) {
    fail(fromRel + ' broken link ' + href + ' -> ' + path.relative(root, target));
    return target;
  }
  const fragment = href.includes('#') ? href.split('#')[1] : '';
  if (fragment && target.endsWith('.html')) {
    const targetHtml = fs.readFileSync(target, 'utf8');
    if (!ids(targetHtml).includes(fragment)) fail(fromRel + ' link ' + href + ' has no anchor #' + fragment + ' in ' + path.relative(root, target));
  }
  return target;
}

const htmlByPage = {};
for (const rel of pages) htmlByPage[rel] = read(rel);

for (const rel of pages) {
  const html = htmlByPage[rel];
  if (!html) continue;
  if (/<script[\s>]/i.test(html)) fail(rel + ' contains a script');
  if (/google-analytics|googletagmanager|gtag\(|facebook\.net|hotjar|plausible|umami|segment\.com|mixpanel/i.test(html)) {
    fail(rel + ' contains a tracking reference');
  }
  if (/AccountKey|BEGIN [A-Z ]*PRIVATE|postgres:\/\/|password\s*=|api[_-]?key/i.test(html)) {
    fail(rel + ' contains secret-shaped text');
  }
  if (/einelabs\.fi/i.test(html)) fail(rel + ' still names the non-operational .fi address');
  const emails = html.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  for (const email of emails) {
    if (email.toLowerCase() !== 'support@einelabs.com') fail(rel + ' unexpected email ' + email);
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(rel + ' must have exactly one h1');

  const hrefs = attrs(html, 'href');
  const srcs = attrs(html, 'src');
  for (const href of hrefs) {
    if (href.startsWith('mailto:') || href.startsWith('https://') || href.startsWith('http://')) continue;
    if (href.startsWith('#')) {
      const id = href.slice(1);
      if (id && !ids(html).includes(id)) fail(rel + ' missing target for ' + href);
      continue;
    }
    localTarget(rel, href);
  }
  for (const src of srcs) localTarget(rel, src);
}

const index = htmlByPage['index.html'];
if (!index.includes('<h1>Tiedä, mitä saat ruokavaliostasi.</h1>')) {
  fail('landing page headline changed');
}
if (!index.includes('href="privacy/">Tietosuojakäytäntö</a>')) fail('Finnish privacy footer link missing');
if (!index.includes('href="delete-account/">Tilin poistaminen</a>')) fail('Finnish deletion footer link missing');
if (/name="robots"\s+content="[^"]*noindex/i.test(index)) fail('landing page must stay indexable');

const legal = pages.slice(1);
const privacyPages = ['privacy/index.html', 'en/privacy/index.html'];
const deletionPages = ['delete-account/index.html', 'en/delete-account/index.html'];
for (const rel of privacyPages) {
  const html = htmlByPage[rel];
  if (!html.includes('id="draft-notice"')) fail(rel + ' missing draft notice');
  if (!html.includes('class="review-banner"')) fail(rel + ' missing review banner');
  if (!/name="robots"\s+content="noindex"/i.test(html)) fail(rel + ' legal draft must stay noindex until publication is approved');
}

for (const rel of deletionPages) {
  const html = htmlByPage[rel];
  if (html.includes('id="draft-notice"')) fail(rel + ' is publication-ready and must not carry a draft notice');
  if (html.includes('review-banner')) fail(rel + ' is publication-ready and must not carry a review banner');
  if (/name="robots"[^>]*noindex/i.test(html)) fail(rel + ' is publication-ready and must not be noindex');
  if (/\((luonnos|draft)\)/i.test(html)) fail(rel + ' title or text still marks the page as a draft');
  if (/julkaisuehdokas|publication candidate/i.test(html)) fail(rel + ' still carries a publication-candidate line');
  const notActivated = [
    /ei ole aktivoitu/i,
    /is not activated/i,
    /not activated in production/i,
    /have not been applied/i,
    /ei ole otettu käyttöön/i,
    /ei ole aktivoitu tuotannossa/i,
    /\b0022\b/,
    /\b0023\b/,
    /Google Play(hin)?\b/,
  ];
  for (const pattern of notActivated) {
    if (pattern.test(html)) fail(rel + ' contains unpublishable wording: ' + pattern);
  }
  if (!/<h1>[^<]+<\/h1>/.test(html)) fail(rel + ' h1 missing');
}

sameList('Finnish privacy', headingIds(htmlByPage['privacy/index.html']), privacyIds);
sameList('English privacy', headingIds(htmlByPage['en/privacy/index.html']), privacyIds);
sameList('Finnish deletion', headingIds(htmlByPage['delete-account/index.html']), deletionIds);
sameList('English deletion', headingIds(htmlByPage['en/delete-account/index.html']), deletionIds);

function requirePhrase(rel, phrase) {
  if (!htmlByPage[rel].includes(phrase)) fail(rel + ' missing phrase: ' + phrase);
}

requirePhrase('privacy/index.html', 'Eine Labs Oy');
requirePhrase('en/privacy/index.html', 'Eine Labs Oy');
requirePhrase('privacy/index.html', '3632515-7');
requirePhrase('en/privacy/index.html', '3632515-7');
requirePhrase('privacy/index.html', 'Jollaksentie 69 B, 00850 Helsinki');
requirePhrase('en/privacy/index.html', 'Jollaksentie 69 B, 00850 Helsinki, Finland');
requirePhrase('privacy/index.html', 'support@einelabs.com');
requirePhrase('en/privacy/index.html', 'support@einelabs.com');
requirePhrase('privacy/index.html', 'käsitellään olemassa olevalla sopimusmallilla');
requirePhrase('en/privacy/index.html', 'existing contractual model');
requirePhrase('privacy/index.html', 'ei ole nimennyt erillistä tietosuojavastaavaa');
requirePhrase('en/privacy/index.html', 'has not appointed a separate data protection officer');
requirePhrase('privacy/index.html', 'suostumusversio on 1.1');
requirePhrase('en/privacy/index.html', 'consent version in force is 1.1');
requirePhrase('delete-account/index.html', 'ei ole nimennyt erillistä tietosuojavastaavaa');
requirePhrase('en/delete-account/index.html', 'has not appointed a separate data protection officer');
requirePhrase('privacy/index.html', 'ei säilytä tällä hetkellä anonymisoitua');
requirePhrase('en/privacy/index.html', 'does not currently keep anonymous');
requirePhrase('privacy/index.html', '180');
requirePhrase('en/privacy/index.html', '180');
requirePhrase('delete-account/index.html', 'Eine-tilin poisto');
requirePhrase('en/delete-account/index.html', 'Eine account deletion');
requirePhrase('delete-account/index.html', 'henkilötunnusta');
requirePhrase('en/delete-account/index.html', 'personal identity number');
requirePhrase('delete-account/index.html', 'ei säilytä tällä hetkellä anonymisoitua');
requirePhrase('en/delete-account/index.html', 'does not currently keep anonymous');

const deletionPhrases = {
  'delete-account/index.html': [
    'Eine Labs Oy',
    'support@einelabs.com',
    'mailto:support@einelabs.com?subject=Eine-tilin%20poisto',
    '"Eine-tilin poisto"',
    'Microsoft Entra External ID',
    'päättymiskirjaus',
    'pseudonyymi kirjautumistunniste',
    'läpinäkymätön tilitunnus',
    'eikä niitä pidetä anonyymeina tietoina',
    'Poistoprosessi kattaa hyvinvointitietojen pilvitallennuksen',
    'pilvivarmuuskopiotiedoston kirjaus',
    'enintään noin 10 päivää poiston jälkeen',
    'pitää poistetun tiedoston palautettavissa 7 päivää',
    'Palautus tehdään erilliselle palvelimelle',
    'mitään ei poisteta, ja pyynnön voi lähettää uudelleen',
    'ei voida toteuttaa, koska omistusta ei voida varmentaa',
    'Eine ei säilytä anonymisoitua ravintohistoriaa tilin poiston jälkeen.',
    'Laitteen tiedot pysyvät laitteella',
    'säilyvät puhelimessa sinun omana kopionasi',
    '(vain jos suostumus on joskus annettu)',
    'enintään 30 päivän ajan, minkä jälkeen se poistetaan pysyvästi',
  ],
  'en/delete-account/index.html': [
    'Eine Labs Oy',
    'support@einelabs.com',
    'mailto:support@einelabs.com?subject=Eine%20account%20deletion',
    '"Eine account deletion"',
    'Microsoft Entra External ID',
    'retirement record',
    'pseudonymous sign-in identifier',
    'opaque internal account id',
    'are not treated as anonymous data',
    'The deletion process covers cloud storage of wellbeing data',
    'backup-file record',
    'up to about 10 days after deletion',
    'Azure Blob soft delete keeps a deleted file recoverable for 7 days',
    'A restore is made into a separate server',
    'nothing is deleted and you can send the request again',
    'cannot be fulfilled, because ownership cannot be verified',
    'Eine does not keep an anonymous nutritional history after account deletion.',
    'Data on the device stays on the device',
    'stay there as your own copy',
    '(only if consent was ever granted)',
    'for up to 30 days and is then permanently deleted',
  ],
};
for (const [rel, phrases] of Object.entries(deletionPhrases)) {
  for (const phrase of phrases) requirePhrase(rel, phrase);
}
for (const rel of deletionPages) {
  const retainedSection = (htmlByPage[rel].split('id="retained"')[1] || '').split('id="completion"')[0];
  const openEndDates = (retainedSection.match(/(Päättymispäivää ei ole vielä päätetty|No end date has been decided yet)/g) || []).length;
  if (openEndDates !== 7) {
    fail(rel + ' must state the open end date once in the introduction and once for each of the six undecided records; found ' + openEndDates);
  }
  for (const item of retainedSection.split('<li>').slice(1)) {
    if (/(Päättymispäivää ei ole vielä päätetty|No end date has been decided yet)/.test(item) && /\b\d+\s*(päivää|päivän|kuukautta|kuukauden|days?|months?)\b/i.test(item)) {
      fail(rel + ' gives a number of days or months for a record whose end date is undecided: ' + item.slice(0, 60));
    }
  }
}

const banned = [
  [/anonymisointi on käytössä/i, 'claims anonymization is in operation as a positive statement'],
  [/anonymization is active/i, 'claims anonymization is active'],
  [/anonymisation is operational/i, 'claims anonymisation is operational'],
  [/säilytämme anonymisoitu/i, 'claims Eine keeps anonymized data'],
  [/we retain anonym/i, 'claims Eine retains anonymous data'],
  [/poisto on käytettävissä sovelluksessa/i, 'claims in-app deletion is available'],
  [/deletion is available in the app/i, 'claims in-app deletion is available'],
];

for (const rel of legal) {
  for (const [pattern, why] of banned) {
    if (pattern.test(htmlByPage[rel])) fail(rel + ' ' + why);
  }
}

if (!htmlByPage['privacy/index.html'].includes('lang="fi"')) fail('Finnish privacy lang');
if (!htmlByPage['en/privacy/index.html'].includes('lang="en"')) fail('English privacy lang');
if (!htmlByPage['delete-account/index.html'].includes('lang="fi"')) fail('Finnish deletion lang');
if (!htmlByPage['en/delete-account/index.html'].includes('lang="en"')) fail('English deletion lang');


// Service commitments (PD-DEL-1) must read the same on all four legal pages.
const timeline = {
  fi: [
    'Eine vastaa ensimmäiseen viestiin 7 päivän kuluessa',
    'poisto valmiiksi 14 päivän kuluessa henkilöllisyyden varmentamisesta',
    '30 päivän kuluessa henkilöllisyyden varmentamisesta',
    'Nämä ovat Einen palvelulupauksia. Ne eivät rajoita lakisääteisiä oikeuksiasi.',
    '12 artiklan 3 kohdan mukaan',
    'enintään kahdella kuukaudella',
  ],
  en: [
    'Eine sends a first response within 7 days',
    'complete the deletion within 14 days after identity verification',
    'within 30 days after identity verification',
    "These are Eine's service commitments. They do not limit your statutory rights.",
    'Article 12(3) of the GDPR',
    'up to two further months',
  ],
};
for (const [rel, lang] of [
  ['delete-account/index.html', 'fi'],
  ['privacy/index.html', 'fi'],
  ['en/delete-account/index.html', 'en'],
  ['en/privacy/index.html', 'en'],
]) {
  for (const phrase of timeline[lang]) requirePhrase(rel, phrase);
  const numbers = (htmlByPage[rel].match(/\b(7|14|30) (päivän|days)\b/g) || []).map((m) => m.split(' ')[0]);
  for (const n of numbers) if (!['7', '14', '30'].includes(n)) fail(rel + ' unexpected timeline number ' + n);
}
for (const rel of legal) {
  if (/\b(90|12)\s*(päivää|päivän|kuukautta|kuukauden|days|months)\b/i.test(htmlByPage[rel])) {
    fail(rel + ' publishes a proposed retention period (90 days or 12 months) that is not approved');
  }
  const contradictory = [
    /Vasteaikaa ei ole päätetty/i,
    /No response time has been decided/i,
    /määräaikaa ei ole päätetty/i,
    /processing period (is|has) not (been )?decided/i,
  ];
  for (const pattern of contradictory) {
    if (pattern.test(htmlByPage[rel])) fail(rel + ' contradicts the stated processing times: ' + pattern);
  }
}

// Wording that depends on whether in-app deletion is available.
let stateFile = { state: undefined };
try {
  stateFile = JSON.parse(read('scripts/activation-state.json'));
} catch (e) {
  fail('scripts/activation-state.json is missing or invalid');
}
const activationPages = {
  'delete-account/index.html': 'fi',
  'en/delete-account/index.html': 'en',
  'privacy/index.html': 'fi',
  'en/privacy/index.html': 'en',
};
if (!['before', 'after'].includes(stateFile.state)) {
  fail('activation-state.json state must be "before" or "after"');
} else {
  for (const [rel, lang] of Object.entries(activationPages)) {
    const html = htmlByPage[rel];
    const regions = activation.regionsOf(html);
    const expected = rel.includes('delete-account')
      ? ['deletion-request', 'deletion-required']
      : ['privacy-retention', 'privacy-rights'];
    if (regions.join(',') !== expected.join(',')) fail(rel + ' activation regions are ' + regions.join(',') + ' ; expected ' + expected.join(','));
    else if (activation.render(html, lang, stateFile.state) !== html) {
      fail(rel + ' does not match activation state "' + stateFile.state + '". Run node scripts/set-activation-state.js ' + stateFile.state);
    }
    const claimsApp = /Asetukset, Hallinnoi tiliä, Poistopyyntö|Settings, Manage account, Deletion request/.test(html);
    if (stateFile.state === 'before' && claimsApp) fail(rel + ' names the in-app deletion path while the state is "before"');
    if (stateFile.state === 'after' && rel.includes('delete-account') && !claimsApp) fail(rel + ' must name the in-app deletion path in state "after"');
    if (stateFile.state === 'after' && /ei ole vielä käytettävissä|is not available yet/.test(html)) {
      fail(rel + ' still says in-app deletion is unavailable in state "after"');
    }
  }
}

// Publication checklist: unchecked items are warnings, and failures with --strict.
const checklist = read('docs/publication-checklist.md');
let section = '';
const open = [];
const done = [];
for (const line of checklist.split('\n')) {
  if (/^## /.test(line)) section = line;
  const afterOnly = /^## After\b/.test(section);
  if (afterOnly && stateFile.state !== 'after') continue;
  if (/^- \[ \] /.test(line)) open.push(line.replace(/^- \[ \] /, ''));
  if (/^- \[x\] /i.test(line)) done.push(line);
}
if (!checklist.includes('- [')) fail('docs/publication-checklist.md has no checklist items');
for (const text of open) {
  const label = text.split('. ')[0];
  if (strict) fail('publication checklist item is open: ' + label);
  else warn('publication checklist item is open: ' + label);
}

if (warnings.length) {
  for (const warning of warnings) console.warn('WARNING ' + warning);
  console.warn(warnings.length + ' publication checklist warning(s); run with --strict to treat them as failures');
}

if (errors.length) {
  for (const error of errors) console.error(error);
  console.error(errors.length + ' check(s) failed');
  process.exit(1);
}

console.log('website checks passed (' + pages.length + ' pages, activation state ' + stateFile.state + ', ' + done.length + ' checklist items done, ' + open.length + ' open)');
