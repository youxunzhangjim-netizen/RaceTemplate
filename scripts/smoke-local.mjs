import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const server = spawn(process.execPath, [resolve(root, 'node_modules/vite/bin/vite.js')], {
  cwd: root,
  detached: process.platform !== 'win32',
  stdio: ['ignore', 'pipe', 'pipe'],
});
let recentOutput = '';
let stopped = false;
const stripAnsi = (s) => s.replace(/\u001b\[[0-9;]*m/g, '');

function cleanup() {
  if (stopped || !server.pid) return;
  stopped = true;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    try { process.kill(-server.pid, 'SIGTERM'); }
    catch (error) { if (error.code !== 'ESRCH') console.error('Server cleanup:', error.message); }
  }
}

process.on('SIGINT', () => { cleanup(); process.exit(130); });
process.on('SIGTERM', () => { cleanup(); process.exit(143); });

try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error('Local server did not become ready within 45 seconds.')), 45000);
    const output = (chunk) => {
      recentOutput = (recentOutput + stripAnsi(chunk.toString())).slice(-12000);
      if (recentOutput.includes('http://localhost:5173/')) {
        clearTimeout(timeout);
        resolveReady();
      }
    };
    server.stdout.on('data', output);
    server.stderr.on('data', output);
    server.once('error', (error) => { clearTimeout(timeout); reject(error); });
    server.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Local server exited before readiness (${code}).`)); });
  });
  console.log('Started the local Worker on http://localhost:5173 for integration checks.');
  const smoke = spawn(process.execPath, [resolve(root, 'scripts/smoke-http.mjs')], { cwd: root, stdio: 'inherit' });
  const code = await new Promise((resolveCode, reject) => {
    smoke.once('error', reject);
    smoke.once('exit', (status) => resolveCode(status ?? 1));
  });
  process.exitCode = code;
  if (code !== 0) console.error('Local server output:', recentOutput);
} catch (error) {
  console.error(error.message);
  console.error('Local server output:', recentOutput);
  process.exitCode = 1;
} finally {
  cleanup();
}
