import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { header, ok, info, err } from '../ui.js';

export function runBytesFormat(args) {
  const bytes = parseFloat(args[0]);
  if (Number.isNaN(bytes) || bytes < 0) err('Usage: avnora bytes:format <bytes>');
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  console.log(`${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`);
}

export function runIpGeo(args) {
  const ip = args[0];
  if (!ip) err('Usage: avnora ip:check <ip>');
  const ver = net.isIP(ip);
  if (!ver) err(`Invalid IP address: ${ip}`);
  const isPrivate =
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip);
  header(`IP Check · ${ip}`);
  info(`Version: IPv${ver}`);
  info(`Scope:   ${isPrivate ? 'Private / Loopback' : 'Public'}\n`);
}

export function runCronExplain(args) {
  const expr = (args[0] || '').trim();
  const parts = expr.split(/\s+/);
  if (parts.length !== 5) err('Usage: avnora cron:explain "*/5 * * * *"');
  const labels = ['Minute', 'Hour', 'Day of Month', 'Month', 'Day of Week'];
  const describe = (p) => (p === '*' ? 'every' : p.startsWith('*/') ? `every ${p.slice(2)}` : p);
  header(`Cron · ${expr}`);
  parts.forEach((p, i) => info(`${labels[i].padEnd(14)} ${describe(p)}`));
  console.log('');
}

export function runMarkdownToc(args) {
  const file = args[0];
  if (!file) err('Usage: avnora markdown:toc <file.md>');
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) err(`File not found: ${file}`);
  header(`Markdown TOC · ${file}`);
  for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
    const m = /^(#{1,3})\s+(.+)$/.exec(line.trim());
    if (!m) continue;
    const indent = '  '.repeat(m[1].length - 1);
    const title = m[2].trim();
    const anchor = title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
    console.log(`${indent}- [${title}](#${anchor})`);
  }
  console.log('');
}

export function runAliasProject() {
  header('Global Link Setup');
  ok('To use `avnora` globally from any folder:');
  info('cd d:\\Antigravity\\Avnora\\avnoracli && npm link\n');
}
