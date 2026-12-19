import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { header, ok, info, c } from '../ui.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ECOSYSTEM_ROOT = path.resolve(__dirname, '..', '..', '..');
const IGNORE = new Set(['vendor', 'node_modules', '.git', 'tmp']);

function walk(dir, depth, maxDepth, fn) {
  if (depth > maxDepth) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    fn(full, entry, depth);
    if (entry.isDirectory()) walk(full, depth + 1, maxDepth, fn);
  }
}

export function runProjects() {
  header('AVNORA Ecosystem Projects');
  for (const entry of fs.readdirSync(ECOSYSTEM_ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const count = fs.readdirSync(path.join(ECOSYSTEM_ROOT, entry.name)).length;
    const badge = count > 0 ? c.green('[ACTIVE]') : c.dim('[EMPTY] ');
    console.log(`  ${badge} ${entry.name.padEnd(16)} (${count} items)`);
  }
  console.log('');
}

export function runTree(args) {
  const maxDepth = Math.max(1, parseInt(args[0] || '2', 10) || 2);
  header(`Directory Tree (depth ${maxDepth})`);
  walk(process.cwd(), 1, maxDepth, (full, entry, depth) => {
    const indent = '  '.repeat(depth);
    const label = entry.isDirectory() ? c.cyan(entry.name + '/') : entry.name;
    console.log(`${indent}${label}`);
  });
  console.log('');
}

export function runLoc() {
  header('Lines of Code');
  const stats = {};
  walk(process.cwd(), 1, 10, (full, entry) => {
    if (entry.isDirectory()) return;
    const ext = path.extname(entry.name) || '(none)';
    if (!['.php', '.js', '.ts', '.css', '.html', '.md', '.json'].includes(ext)) return;
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/).length;
    stats[ext] = stats[ext] || { files: 0, lines: 0 };
    stats[ext].files++;
    stats[ext].lines += lines;
  });
  let totalLines = 0;
  for (const [ext, s] of Object.entries(stats).sort((a, b) => b[1].lines - a[1].lines)) {
    totalLines += s.lines;
    console.log(`  ${ext.padEnd(8)} ${String(s.files).padStart(4)} files   ${String(s.lines).padStart(7)} lines`);
  }
  info(`Total: ${totalLines} lines\n`);
}

export function runTodo() {
  header('TODO / FIXME Scanner');
  let hits = 0;
  walk(process.cwd(), 1, 8, (full, entry) => {
    if (entry.isDirectory()) return;
    if (!['.php', '.js', '.ts', '.css', '.html'].includes(path.extname(entry.name))) return;
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (/\b(TODO|FIXME)\b/.test(line)) {
        hits++;
        const rel = path.relative(process.cwd(), full);
        console.log(`  ${c.yellow(`${rel}:${idx + 1}`)} ${line.trim()}`);
      }
    });
  });
  if (hits === 0) ok('No TODO or FIXME comments found.');
  console.log('');
}

export function runClean() {
  header('Workspace Clean');
  const cwd = process.cwd();
  let removed = 0;
  for (const sub of ['tmp', 'storage/logs', 'storage/framework/cache']) {
    const dir = path.join(cwd, sub);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f === '.gitkeep' || f === '.htaccess') continue;
      fs.rmSync(path.join(dir, f), { recursive: true, force: true });
      removed++;
    }
  }
  ok(`Cleaned ${removed} temporary/cache item(s).\n`);
}

export function runOpen(args) {
  const target = args[0] || 'home';
  const urls = {
    home: 'http://localhost:7272/',
    docs: 'http://localhost:7272/docs',
    health: 'http://localhost:7272/health',
  };
  header('Project URLs');
  info(`${target}: ${urls[target] || target}\n`);
}
