import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = dirname(fileURLToPath(import.meta.url));

rmSync(join(packageDir, 'dist'), { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
execFileSync(resolveTsc(), ['-p', join(packageDir, 'tsconfig.json')], { stdio: 'inherit' });
chmodSync(join(packageDir, 'dist', 'cli.js'), 0o755);

function resolveTsc() {
  const command = process.platform === 'win32' ? 'tsc.cmd' : 'tsc';
  const local = join(packageDir, 'node_modules', '.bin', command);
  if (existsSync(local)) return local;
  return command;
}
