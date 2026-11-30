import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(root, '.dev.vars');
if (existsSync(target)) {
  console.log('Existing .dev.vars preserved. Local settings were not overwritten.');
} else {
  const example = readFileSync(resolve(root, '.env.example'), 'utf8');
  const content = example.replace(/^BETTER_AUTH_SECRET=.*$/m, `BETTER_AUTH_SECRET=${randomBytes(32).toString('hex')}`);
  writeFileSync(target, content, { flag: 'wx', mode: 0o600 });
  console.log('Created .dev.vars with a new local auth secret. Secret values are not printed.');
}
console.log('Next: npm run db:migrate:local, then npm run dev.');
