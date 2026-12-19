import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { header, ok, info, warn, err } from '../ui.js';

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
    }
  }
  return out;
}

export function runEnvCheck() {
  header('Environment Check');
  const cwd = process.cwd();
  const envPath = path.join(cwd, '.env');
  const exPath = path.join(cwd, '.env.example');
  if (!fs.existsSync(envPath)) err('.env file not found in current directory.');
  if (!fs.existsSync(exPath)) {
    ok('.env exists (no .env.example to compare against).\n');
    return;
  }
  const env = parseEnvFile(envPath);
  const ex = parseEnvFile(exPath);
  const missing = Object.keys(ex).filter((k) => !(k in env));
  if (missing.length === 0) {
    ok('All keys from .env.example are present in .env.\n');
  } else {
    for (const k of missing) warn(`Missing key in .env: ${k}`);
    console.log('');
  }
}

export function runEnvDiff() {
  header('Environment Diff');
  const cwd = process.cwd();
  const env = parseEnvFile(path.join(cwd, '.env'));
  const ex = parseEnvFile(path.join(cwd, '.env.example'));
  const onlyEnv = Object.keys(env).filter((k) => !(k in ex));
  const onlyEx = Object.keys(ex).filter((k) => !(k in env));
  info(`Only in .env: ${onlyEnv.length ? onlyEnv.join(', ') : 'none'}`);
  info(`Only in .env.example: ${onlyEx.length ? onlyEx.join(', ') : 'none'}\n`);
}

export function runEnvGet(args) {
  const key = args[0];
  if (!key) err('Usage: avnora env:get <KEY>');
  const env = parseEnvFile(path.join(process.cwd(), '.env'));
  if (!(key in env)) err(`Key '${key}' not found in .env.`);
  console.log(env[key]);
}

export function runEnvSet(args) {
  const [key, ...rest] = args;
  const val = rest.join(' ');
  if (!key) err('Usage: avnora env:set <KEY> <VALUE>');
  const envPath = path.join(process.cwd(), '.env');
  let raw = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  const regex = new RegExp(`^${key}=.*$`, 'm');
  if (regex.test(raw)) {
    raw = raw.replace(regex, `${key}=${val}`);
  } else {
    raw = raw.replace(/\s*$/, '') + (raw ? '\n' : '') + `${key}=${val}\n`;
  }
  fs.writeFileSync(envPath, raw, 'utf8');
  header('Environment Update');
  ok(`Set ${key}=${val}\n`);
}

export function runSecretGen(args) {
  const bytes = Math.max(8, parseInt(args[0] || '32', 10) || 32);
  header('Secret Generator');
  info(`Hex (${bytes * 2} chars):    ${crypto.randomBytes(bytes).toString('hex')}`);
  info(`Base64:             ${crypto.randomBytes(bytes).toString('base64')}\n`);
}

export function runUuid(args) {
  const count = Math.min(50, Math.max(1, parseInt(args[0] || '1', 10) || 1));
  for (let i = 0; i < count; i++) {
    console.log(crypto.randomUUID());
  }
}
