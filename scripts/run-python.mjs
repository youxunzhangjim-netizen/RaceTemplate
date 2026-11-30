import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
if (!args.length) {
  console.error('Usage: node scripts/run-python.mjs SCRIPT [ARG ...]');
  process.exit(2);
}
const candidates = process.platform === 'win32'
  ? [['py', ['-3']], ['python', []], ['python3', []]]
  : [['python3', []], ['python', []]];
for (const [command, prefix] of candidates) {
  const probe = spawnSync(command, [...prefix, '-c', 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)'], {
    stdio: 'ignore', timeout: 5000,
  });
  if (probe.status !== 0) continue;
  const result = spawnSync(command, [...prefix, ...args], { stdio: 'inherit' });
  if (result.error) console.error(result.error.message);
  process.exit(result.status ?? 1);
}
console.error('Python 3.10+ is required. Install Python and reopen the terminal.');
process.exit(1);
