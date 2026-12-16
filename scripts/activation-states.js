'use strict';
/**
 * Wording that depends on whether in-app account deletion is available.
 *
 * Each page marks the affected passages with
 *   <!--activation:NAME--> ... <!--/activation:NAME-->
 * and the text between the markers comes from the table below. The single
 * current state is stored in scripts/activation-state.json. Run
 *   node scripts/set-activation-state.js before|after
 * to rewrite every marked passage and the state file in one step.
 * scripts/check-site.js fails when a page disagrees with the stored state.
 *
 * "before": the web request path (email) is described as available, and the
 *           in-app path is stated as not yet available.
 * "after":  the in-app path is described as available as well.
 */

const MARKER = /^([ \t]*)<!--activation:([a-z-]+)-->\n[\s\S]*?^[ \t]*<!--\/activation:\2-->/gm;

const emailFi = [
  '<li>',
  '  Sähköpostilla: lähetä viesti osoitteeseen <a href="mailto:support@einelabs.com?subject=Eine-tilin%20poisto">support@einelabs.com</a> samasta osoitteesta, jolla kirjaudut Eineen. Aiheeksi "Eine-tilin poisto". Älä kirjoita viestiin muita tietoja.',
  '</li>',
];
const emailEn = [
  '<li>',
  '  By email: write to <a href="mailto:support@einelabs.com?subject=Eine%20account%20deletion">support@einelabs.com</a> from the address you use to sign in to Eine. Use the subject "Eine account deletion". Do not put other information in the message.',
  '</li>',
];

const states = {
  before: {
    fi: {
      'deletion-request': [
        '<p>Poistoa pyydetään sähköpostilla. Sovellusta ei tarvitse asentaa uudelleen. Sovelluksen sisäinen poistopyyntö ei ole vielä käytettävissä.</p>',
        '<ul>',
        ...emailFi.map((l) => '  ' + l),
        '</ul>',
      ],
      'deletion-required': [
        '<ul>',
        '  <li>Sähköpostipyynnössä viesti kirjautumisosoitteesta, aihe "Eine-tilin poisto" ja vastaus samasta osoitteesta lyhyellä tunnisteella, jonka Eine lähettää.</li>',
        '</ul>',
      ],
      'privacy-rights': [
        '<li>pyytää suojatun profiilin poistoa sähköpostilla. Sovelluksen sisäinen poistopyyntö ei ole vielä käytettävissä. Katso <a href="../delete-account/">Tilin poistaminen</a>.</li>',
      ],
      'privacy-retention': [
        'Poistoa pyydetään sähköpostilla. Sovelluksen sisäinen poistopyyntö ei ole vielä käytettävissä.',
      ],
    },
    en: {
      'deletion-request': [
        '<p>Deletion is requested by email. You do not need to reinstall the app. Requesting deletion inside the app is not available yet.</p>',
        '<ul>',
        ...emailEn.map((l) => '  ' + l),
        '</ul>',
      ],
      'deletion-required': [
        '<ul>',
        '  <li>For an email request, a message from the sign-in address, the subject "Eine account deletion", and a reply from the same address with the short phrase Eine sends.</li>',
        '</ul>',
      ],
      'privacy-rights': [
        '<li>request deletion of the protected profile by email. Requesting deletion inside the app is not available yet. See <a href="../delete-account/">Account deletion</a>.</li>',
      ],
      'privacy-retention': [
        'Deletion is requested by email. Requesting deletion inside the app is not available yet.',
      ],
    },
  },
  after: {
    fi: {
      'deletion-request': [
        '<p>Poistoa voi pyytää kummalla tahansa tavalla. Sovellusta ei tarvitse asentaa uudelleen.</p>',
        '<ul>',
        ...emailFi.map((l) => '  ' + l),
        '  <li>',
        '    Sovelluksessa: Asetukset, Hallinnoi tiliä, Poistopyyntö. Pyyntö lähtee kirjautuneelta tililtä, ja se vahvistetaan sovelluksessa ennen lähettämistä.',
        '  </li>',
        '</ul>',
      ],
      'deletion-required': [
        '<ul>',
        '  <li>Sovelluspyynnössä kirjautuminen omalle tilille ja pyynnön vahvistus.</li>',
        '  <li>Sähköpostipyynnössä viesti kirjautumisosoitteesta, aihe "Eine-tilin poisto" ja vastaus samasta osoitteesta lyhyellä tunnisteella, jonka Eine lähettää.</li>',
        '</ul>',
      ],
      'privacy-rights': [
        '<li>pyytää suojatun profiilin poistoa sähköpostilla tai sovelluksessa. Katso <a href="../delete-account/">Tilin poistaminen</a>.</li>',
      ],
      'privacy-retention': [
        'Poistoa voi pyytää sähköpostilla ja sovelluksessa.',
      ],
    },
    en: {
      'deletion-request': [
        '<p>A request can be made in either way. You do not need to reinstall the app.</p>',
        '<ul>',
        ...emailEn.map((l) => '  ' + l),
        '  <li>',
        '    In the app: Settings, Manage account, Deletion request. The request comes from the signed-in account, and you confirm it in the app before it is sent.',
        '  </li>',
        '</ul>',
      ],
      'deletion-required': [
        '<ul>',
        '  <li>For an in-app request, sign-in to your own account and confirmation of the request.</li>',
        '  <li>For an email request, a message from the sign-in address, the subject "Eine account deletion", and a reply from the same address with the short phrase Eine sends.</li>',
        '</ul>',
      ],
      'privacy-rights': [
        '<li>request deletion of the protected profile by email or in the app. See <a href="../delete-account/">Account deletion</a>.</li>',
      ],
      'privacy-retention': [
        'Deletion can be requested by email and in the app.',
      ],
    },
  },
};

const regionNames = Object.keys(states.before.fi);

function render(html, lang, state) {
  const table = states[state] && states[state][lang];
  if (!table) throw new Error('unknown state or language: ' + state + '/' + lang);
  return html.replace(MARKER, (whole, indent, name) => {
    const lines = table[name];
    if (!lines) throw new Error('no wording for region ' + name + ' in ' + state + '/' + lang);
    const body = lines.map((l) => indent + l).join('\n');
    return indent + '<!--activation:' + name + '-->\n' + body + '\n' + indent + '<!--/activation:' + name + '-->';
  });
}

function regionsOf(html) {
  const found = [];
  const re = new RegExp(MARKER.source, 'gm');
  let match;
  while ((match = re.exec(html))) found.push(match[2]);
  return found;
}

module.exports = { states, regionNames, render, regionsOf };
