import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { header, ok, info, warn, err } from '../ui.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ECOSYSTEM_ROOT = path.resolve(__dirname, '..', '..', '..');

const SKIP_DIRS = new Set(['vendor', 'node_modules', 'tmp', '.git']);
const SKIP_FILES = new Set(['.env', 'composer.phar']);

function copySkeleton(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      copySkeleton(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    } else {
      if (SKIP_FILES.has(entry.name)) continue;
      if (srcDir.endsWith(`${path.sep}logs`) || srcDir.endsWith(`${path.sep}db`)) continue;
      fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    }
  }
}

function initEnv(destDir) {
  const example = path.join(destDir, '.env.example');
  const envFile = path.join(destDir, '.env');
  const key = crypto.randomBytes(32).toString('base64');

  let content = fs.existsSync(example)
    ? fs.readFileSync(example, 'utf8')
    : 'APP_NAME=AvnoraPHP\nAPP_ENV=local\nAPP_DEBUG=true\nAPP_KEY=\nDB_CONNECTION=sqlite\n';

  content = content.includes('APP_KEY=')
    ? content.replace(/APP_KEY=.*/g, `APP_KEY=${key}`)
    : `${content}\nAPP_KEY=${key}\n`;

  fs.writeFileSync(envFile, content, 'utf8');
}

export async function runNew(args) {
  header('Project Generator');

  let projectName = null;
  let template = null;
  let initGit = false;
  let installDeps = false;

  for (const arg of args) {
    if (arg.startsWith('--template=')) template = arg.split('=')[1].toLowerCase();
    else if (arg.startsWith('-t=')) template = arg.split('=')[1].toLowerCase();
    else if (arg === '--git') initGit = true;
    else if (arg === '--install') installDeps = true;
    else if (!arg.startsWith('-') && !projectName) projectName = arg;
  }

  if (!projectName && process.stdin.isTTY) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    projectName = (await rl.question('  Project name: ')).trim();
    if (!template) {
      const picked = (await rl.question('  Template [php / cap / js] (php): ')).trim().toLowerCase();
      template = picked || 'php';
    }
    rl.close();
  }

  template = template || 'php';
  if (!projectName) {
    err('Provide a project name. Example: avnora new my-app --template=php');
  }

  const targetDir = path.resolve(process.cwd(), projectName);
  if (fs.existsSync(targetDir)) {
    err(`Target directory already exists: ${projectName}`);
  }

  if (template === 'php' || template === 'avnoraphp') {
    const phpSource = path.join(ECOSYSTEM_ROOT, 'avnoraphp');
    if (fs.existsSync(phpSource)) {
      copySkeleton(phpSource, targetDir);
      initEnv(targetDir);
      ok(`Created AvnoraPHP project in ./${projectName}`);
    } else {
      err('AvnoraPHP template directory not found.');
    }
  } else if (template === 'mobile' || template === 'avnoramobile') {
    const mobileSource = path.join(ECOSYSTEM_ROOT, 'avnoramobile');
    if (fs.existsSync(mobileSource)) {
      copySkeleton(mobileSource, targetDir);
      ok(`Created AvnoraMobile project in ./${projectName}`);
    } else {
      err('AvnoraMobile template directory not found.');
    }
  } else if (template === 'js' || template === 'avnorajs') {
    const jsSource = path.join(ECOSYSTEM_ROOT, 'avnorajs');
    if (fs.existsSync(jsSource)) {
      copySkeleton(jsSource, targetDir);
      ok(`Created AvnoraJS project in ./${projectName}`);
    } else {
      err('AvnoraJS template directory not found.');
    }
  } else if (['py', 'avnorapy', 'go', 'avnorago', 'rust', 'avnorarust'].includes(template)) {
    const folder = template.startsWith('avnora') ? template : `avnora${template}`;
    const src = path.join(ECOSYSTEM_ROOT, folder);
    if (fs.existsSync(src)) {
      copySkeleton(src, targetDir);
      ok(`Created ${folder} project in ./${projectName}`);
    } else {
      err(`${folder} template directory not found.`);
    }
  } else {
    err(`Unknown template '${template}'. Supported: php, mobile, js, py, go, rust`);
  }

  if (initGit) {
    const g = spawnSync('git init && git add . && git commit -m "chore: initial AVNORA scaffold"', {
      cwd: targetDir,
      shell: true,
      encoding: 'utf8',
    });
    g.status === 0 ? ok('Initialized git repository.') : warn('Git init skipped.');
  }

  if (installDeps) {
    const cmd = template === 'php' || template === 'avnoraphp' ? 'composer install --no-interaction' : 'npm install';
    info(`Running '${cmd}'...`);
    const inst = spawnSync(cmd, { cwd: targetDir, shell: true, stdio: 'inherit' });
    inst.status === 0 ? ok('Dependencies installed.') : warn('Dependency install exited with non-zero status.');
  }

  info(`Next: cd ${projectName}${template === 'php' ? ' && php avnora serve' : ''}\n`);
}
