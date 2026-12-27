import { execFileSync } from 'node:child_process';
import { copyFileSync, lstatSync, mkdirSync, readFileSync, symlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const hookSource = resolve(repoRoot, 'scripts/hooks/pre-commit');
const gitHooksPath = execFileSync('git', ['rev-parse', '--git-path', 'hooks'], {
  cwd: repoRoot,
  encoding: 'utf8',
}).trim();
const hooksDirectory = resolve(repoRoot, gitHooksPath);
const hookDestination = resolve(hooksDirectory, 'pre-commit');

mkdirSync(hooksDirectory, { recursive: true });

console.log('🪝 Installing Git hooks…');

let hookAlreadyExists = true;
try {
  lstatSync(hookDestination);
} catch (error) {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') {
    throw error;
  }
  hookAlreadyExists = false;
}

if (hookAlreadyExists && process.platform === 'win32') {
  // windows installs a copy, so it has to be refreshed when the source changes
  if (readFileSync(hookDestination, 'utf8') === readFileSync(hookSource, 'utf8')) {
    console.log('  ✓ pre-commit already up to date, skipping.');
  } else {
    copyFileSync(hookSource, hookDestination);
    console.log('  ✓ Updated stale pre-commit');
  }
} else if (hookAlreadyExists) {
  console.log('  ✓ pre-commit already exists, skipping.');
} else {
  if (process.platform === 'win32') {
    // windows symlink creation requires dev mode or uac
    copyFileSync(hookSource, hookDestination);
  } else {
    symlinkSync(hookSource, hookDestination);
  }

  console.log('  ✓ Installed pre-commit');
}

console.log('Done.');
