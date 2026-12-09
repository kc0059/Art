// Story-rule lint for the keypoints deck (same rules as tools/lint-deck.mjs, which reads deck/).
import { lintDeck } from './lint-deck.mjs';
import { readFileSync } from 'node:fs';
const root = new URL('../keypoints/', import.meta.url);
const { SCRIPT, SLIDES, REFS } = await import(new URL('script.js', root));
const { FACTS } = await import(new URL('facts.js', root));
const cfg = JSON.parse(readFileSync(new URL('deck.json', root), 'utf8')).lint || {};
const errs = lintDeck({ SCRIPT, SLIDES, REFS, FACTS }, cfg);
for (const e of errs) console.error('✗', e);
console.log(errs.length ? `${errs.length} problem(s)` : `lint ok: ${SCRIPT.length} scenes`);
process.exit(errs.length ? 1 : 0);
