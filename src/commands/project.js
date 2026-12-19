import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { header, ok, info, warn, err } from '../ui.js';

export function runPkgScripts() {
  const cwd = process.cwd();
  header('Project Scripts');
  for (const file of ['package.json', 'composer.json']) {
    const p = path.join(cwd, file);
    if (!fs.existsSync(p)) continue;
    const json = JSON.parse(fs.readFileSync(p, 'utf8'));
    const scripts = json.scripts || {};
    info(`${file}:`);
    const keys = Object.keys(scripts);
    if (keys.length === 0) console.log('    (none)');
    for (const k of keys) console.log(`    ${k.padEnd(22)} ${JSON.stringify(scripts[k])}`);
  }
  console.log('');
}

export function runPkgOutdated() {
  const cwd = process.cwd();
  header('Outdated Dependencies');
  if (fs.existsSync(path.join(cwd, 'composer.json'))) {
    spawnSync('composer outdated', { cwd, shell: true, stdio: 'inherit' });
  } else if (fs.existsSync(path.join(cwd, 'package.json'))) {
    spawnSync('npm outdated', { cwd, shell: true, stdio: 'inherit' });
  } else {
    warn('No package.json or composer.json found.\n');
  }
}

export function runWatch(args) {
  const cmd = args.join(' ');
  if (!cmd) err('Usage: avnora watch "<command>"');
  header(`File Watcher · ${cmd}`);
  info('Watching current directory for changes (Ctrl+C to stop)...\n');
  let timer = null;
  fs.watch(process.cwd(), { recursive: true }, (_event, filename) => {
    if (!filename || /node_modules|vendor|\.git|tmp/.test(filename)) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      info(`Change detected in ${filename} — running: ${cmd}`);
      spawnSync(cmd, { cwd: process.cwd(), shell: true, stdio: 'inherit' });
    }, 250);
  });
}

export function runServeStatic(args) {
  const port = parseInt(args[0] || '8080', 10) || 8080;
  const dir = path.resolve(process.cwd(), args[1] || '.');
  const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    let target = path.join(dir, reqPath === '/' ? 'index.html' : reqPath);
    if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404);
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream' });
    fs.createReadStream(target).pipe(res);
  });
  server.listen(port, '127.0.0.1', () => {
    header('Static File Server');
    ok(`Serving ${dir} on http://localhost:${port}`);
    info('Press Ctrl+C to stop.\n');
  });
}

export async function runHttpHeaders(args) {
  const url = args[0];
  if (!url) err('Usage: avnora http:headers <url>');
  header(`HTTP Headers · ${url}`);
  try {
    const res = await fetch(url, { method: 'HEAD' });
    info(`Status: ${res.status}`);
    for (const [k, v] of res.headers.entries()) {
      console.log(`  ${k}: ${v}`);
    }
    console.log('');
  } catch (e) {
    err(`Request failed: ${e.message}`);
  }
}

export function runHistoryCmds(commandNames) {
  header(`AvnoraCLI Command Index (${commandNames.length} commands)`);
  console.log('  ' + commandNames.sort().join(', ') + '\n');
}
