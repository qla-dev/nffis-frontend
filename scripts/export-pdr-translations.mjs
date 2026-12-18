import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inventory } from './localization-inventory.mjs';
const target = new URL('../../nffis-backend/resources/lang/pdr.json', import.meta.url);
const backendManifest = new URL('../../nffis-backend/composer.json', import.meta.url);
const text = JSON.stringify(inventory(fileURLToPath(new URL('..', import.meta.url))), null, 2) + '\n';
if (process.argv.includes('--check')) {
  // A standalone frontend deployment (such as cPanel) has no Laravel checkout.
  // The frontend catalogue has already been checked by check-translation-keys.
  if (!fs.existsSync(backendManifest) && !fs.existsSync(target)) {
    console.log('Standalone frontend: backend translation catalogue is not present.');
    process.exit(0);
  }
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== text) {
    console.error('Backend PDR translations are stale. Run npm run i18n:export.');
    process.exitCode = 1;
  }
} else {
  fs.mkdirSync(new URL('.', target), { recursive: true });
  fs.writeFileSync(target, text);
  console.log('Updated backend PDR translations.');
}
