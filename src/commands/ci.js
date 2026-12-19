import fs from 'node:fs';
import path from 'node:path';
import { header, ok, info, warn, err } from '../ui.js';

export function runCiGithub() {
  const cwd = process.cwd();
  const isPhp = fs.existsSync(path.join(cwd, 'composer.json'));
  const dir = path.join(cwd, '.github', 'workflows');
  fs.mkdirSync(dir, { recursive: true });

  const yaml = isPhp
    ? `name: AvnoraPHP CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: shivammathur/setup-php@v2\n        with:\n          php-version: '8.4'\n      - run: composer install --no-interaction\n      - run: php avnora test\n      - run: php avnora security:audit\n`
    : `name: AVNORA CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: '24'\n      - run: npm test\n`;

  fs.writeFileSync(path.join(dir, 'ci.yml'), yaml, 'utf8');
  header('GitHub Actions CI');
  ok('Generated .github/workflows/ci.yml\n');
}

export function runDockerIgnore() {
  fs.writeFileSync(
    path.join(process.cwd(), '.dockerignore'),
    `.git\nvendor\nnode_modules\ntmp\n.env\nstorage/logs/*.log\nstorage/framework/cache/*\n`,
    'utf8'
  );
  header('.dockerignore Generator');
  ok('Generated .dockerignore\n');
}

export function runVersionBump(args) {
  const part = (args[0] || 'patch').toLowerCase();
  if (!['major', 'minor', 'patch'].includes(part)) err('Usage: avnora version:bump <major|minor|patch>');
  const pkgPath = path.join(process.cwd(), 'package.json');
  if (!fs.existsSync(pkgPath)) err('package.json not found in current directory.');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const [maj, min, pat] = String(pkg.version || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
  const next =
    part === 'major' ? `${maj + 1}.0.0` : part === 'minor' ? `${maj}.${min + 1}.0` : `${maj}.${min}.${pat + 1}`;
  pkg.version = next;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  header('Version Bump');
  ok(`Updated version to ${next}\n`);
}

export function runLogTail(args) {
  const count = Math.max(1, parseInt(args[0] || '25', 10) || 25);
  const logDir = path.join(process.cwd(), 'storage/logs');
  if (!fs.existsSync(logDir)) err('storage/logs directory not found.');
  const files = fs.readdirSync(logDir).filter((f) => f.endsWith('.log')).sort();
  if (files.length === 0) {
    header('Log Tail');
    info('No .log files found.\n');
    return;
  }
  const latest = files[files.length - 1];
  const lines = fs.readFileSync(path.join(logDir, latest), 'utf8').trimEnd().split(/\r?\n/);
  header(`Log Tail · ${latest} (last ${count})`);
  for (const l of lines.slice(-count)) console.log('  ' + l);
  console.log('');
}

export function runLogErrors() {
  const logDir = path.join(process.cwd(), 'storage/logs');
  if (!fs.existsSync(logDir)) err('storage/logs directory not found.');
  const files = fs.readdirSync(logDir).filter((f) => f.endsWith('.log')).sort();
  header('Log Error Filter');
  let hits = 0;
  for (const f of files) {
    for (const line of fs.readFileSync(path.join(logDir, f), 'utf8').split(/\r?\n/)) {
      if (/\b(ERROR|FATAL|CRITICAL)\b/i.test(line)) {
        hits++;
        warn(`${f}: ${line}`);
      }
    }
  }
  if (hits === 0) ok('No error entries found in logs.');
  console.log('');
}
