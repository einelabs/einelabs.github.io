#!/usr/bin/env node
/**
 * Switch the wording that depends on in-app deletion availability.
 * Usage: node scripts/set-activation-state.js before|after
 * It rewrites the marked passages in the deletion and privacy pages and
 * scripts/activation-state.json. It does not commit, push or publish anything.
 */
const fs = require('fs');
const path = require('path');
const { render, states } = require('./activation-states');

const root = path.resolve(__dirname, '..');
const target = process.argv[2];
if (!states[target]) {
  console.error('usage: node scripts/set-activation-state.js before|after');
  process.exit(2);
}

const pages = {
  'delete-account/index.html': 'fi',
  'en/delete-account/index.html': 'en',
  'privacy/index.html': 'fi',
  'en/privacy/index.html': 'en',
};

for (const [rel, lang] of Object.entries(pages)) {
  const file = path.join(root, rel);
  const before = fs.readFileSync(file, 'utf8');
  const after = render(before, lang, target);
  if (after !== before) fs.writeFileSync(file, after);
  console.log((after === before ? 'unchanged ' : 'rewritten ') + rel);
}
fs.writeFileSync(path.join(root, 'scripts', 'activation-state.json'), JSON.stringify({ state: target }, null, 2) + '\n');
console.log('scripts/activation-state.json: ' + target);
