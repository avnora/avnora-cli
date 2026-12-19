import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dns from 'node:dns/promises';
import { header, ok, info, err } from '../ui.js';

export function runSysInfo() {
  header('System Information');
  info(`Hostname:   ${os.hostname()}`);
  info(`OS:         ${os.type()} ${os.release()} (${os.arch()})`);
  info(`CPUs:       ${os.cpus().length} cores`);
  info(`Memory:     ${(os.freemem() / 1073741824).toFixed(2)} GB free / ${(os.totalmem() / 1073741824).toFixed(2)} GB total`);
  info(`Uptime:     ${Math.floor(os.uptime() / 3600)}h ${Math.floor((os.uptime() % 3600) / 60)}m\n`);
}

export function runNetIp() {
  header('Network Interfaces');
  const nets = os.networkInterfaces();
  for (const [name, addrs] of Object.entries(nets)) {
    for (const addr of addrs || []) {
      if (!addr.internal) {
        info(`${name.padEnd(18)} ${addr.family.padEnd(5)} ${addr.address}`);
      }
    }
  }
  console.log('');
}

export async function runDnsLookup(args) {
  const host = args[0];
  if (!host) err('Usage: avnora dns:lookup <domain>');
  header(`DNS Lookup · ${host}`);
  try {
    const a = await dns.resolve4(host).catch(() => []);
    const aaaa = await dns.resolve6(host).catch(() => []);
    const mx = await dns.resolveMx(host).catch(() => []);
    info(`A:    ${a.length ? a.join(', ') : 'none'}`);
    info(`AAAA: ${aaaa.length ? aaaa.join(', ') : 'none'}`);
    info(`MX:   ${mx.length ? mx.map((m) => `${m.exchange}(${m.priority})`).join(', ') : 'none'}\n`);
  } catch (e) {
    err(`DNS lookup failed: ${e.message}`);
  }
}

export function runTimeNow() {
  const now = new Date();
  header('Current Time');
  info(`Local: ${now.toString()}`);
  info(`UTC:   ${now.toISOString()}`);
  info(`Epoch: ${Math.floor(now.getTime() / 1000)}\n`);
}

export function runTimeParse(args) {
  const input = args[0];
  if (!input) err('Usage: avnora time:parse <epoch_or_iso>');
  const d = /^\d+$/.test(input)
    ? new Date(input.length <= 10 ? parseInt(input, 10) * 1000 : parseInt(input, 10))
    : new Date(input);
  if (Number.isNaN(d.getTime())) err(`Invalid date/epoch: ${input}`);
  header('Parsed Timestamp');
  info(`UTC:   ${d.toISOString()}`);
  info(`Local: ${d.toString()}`);
  info(`Epoch: ${Math.floor(d.getTime() / 1000)}\n`);
}

export function runDiskUsage(args) {
  const root = path.resolve(process.cwd(), args[0] || '.');
  if (!fs.existsSync(root)) err(`Directory not found: ${root}`);
  let files = 0;
  let bytes = 0;
  const skip = new Set(['vendor', 'node_modules', '.git']);
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else {
        files++;
        bytes += fs.statSync(p).size;
      }
    }
  }
  walk(root);
  header('Disk Usage');
  ok(`${files} files · ${(bytes / 1024).toFixed(2)} KB (${(bytes / 1048576).toFixed(2)} MB)\n`);
}
