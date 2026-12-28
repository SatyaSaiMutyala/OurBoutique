#!/usr/bin/env node
/**
 * Copies shared/contract/*.ts into every app (web, user app, vendor app, admin panel) and the backend as src/contract/.
 * The apps are separate packages (Vite / Metro), so each keeps an identical copy.
 *
 *   node scripts/sync-contract.mjs          # write copies
 *   node scripts/sync-contract.mjs --check  # fail if any copy is out of date
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'shared', 'contract');
const targets = ['web/src/contract', 'mobile/user-app/src/contract', 'mobile/vendor-app/src/contract', 'admin/src/contract', 'backend/src/contract'];
const header = '/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */\n';
const check = process.argv.includes('--check');

const files = readdirSync(source).filter(f => f.endsWith('.ts'));
let stale = [];
for (const target of targets) {
  const dir = join(root, target);
  if (!check) mkdirSync(dir, { recursive: true });
  for (const file of files) {
    const expected = header + readFileSync(join(source, file), 'utf8');
    const dest = join(dir, file);
    if (check) {
      if (!existsSync(dest) || readFileSync(dest, 'utf8') !== expected) stale.push(join(target, file));
    } else {
      writeFileSync(dest, expected);
    }
  }
}
if (check && stale.length) {
  console.error(`Contract copies out of date:\n  ${stale.join('\n  ')}\nRun: node scripts/sync-contract.mjs`);
  process.exit(1);
}
console.log(check ? 'Contract copies are up to date.' : `Synced ${files.length} files to ${targets.length} apps.`);
