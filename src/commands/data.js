import fs from 'node:fs';
import path from 'node:path';
import { header, ok, info, err } from '../ui.js';

export function runJsonMinify(args) {
  const file = args[0];
  if (!file) err('Usage: avnora json:minify <file.json>');
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) err(`File not found: ${file}`);
  const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
  const min = JSON.stringify(parsed);
  fs.writeFileSync(full, min, 'utf8');
  header('JSON Minifier');
  ok(`Minified ${file} (${min.length} bytes)\n`);
}

export function runJsonValidate(args) {
  const file = args[0];
  if (!file) err('Usage: avnora json:validate <file.json>');
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) err(`File not found: ${file}`);
  try {
    const raw = fs.readFileSync(full, 'utf8');
    const parsed = JSON.parse(raw);
    const kind = Array.isArray(parsed) ? `Array(${parsed.length})` : `Object(${Object.keys(parsed || {}).length} keys)`;
    header('JSON Validator');
    ok(`Valid JSON — ${kind}, ${raw.length} bytes\n`);
  } catch (e) {
    err(`Invalid JSON in ${file}: ${e.message}`);
  }
}

export function runCsvToJson(args) {
  const file = args[0];
  if (!file) err('Usage: avnora csv:to-json <file.csv>');
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) err(`File not found: ${file}`);
  const lines = fs.readFileSync(full, 'utf8').trim().split(/\r?\n/);
  if (lines.length === 0) err('CSV file is empty.');
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(',');
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (cols[i] ?? '').trim();
    });
    return obj;
  });
  console.log(JSON.stringify(rows, null, 2));
}

export function runJsonToCsv(args) {
  const file = args[0];
  if (!file) err('Usage: avnora json:to-csv <file.json>');
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) err(`File not found: ${file}`);
  const rows = JSON.parse(fs.readFileSync(full, 'utf8'));
  if (!Array.isArray(rows) || rows.length === 0) err('JSON must be a non-empty array of objects.');
  const headers = Object.keys(rows[0]);
  console.log(headers.join(','));
  for (const r of rows) {
    console.log(headers.map((h) => String(r[h] ?? '').replace(/,/g, ' ')).join(','));
  }
}

export function runUrlEncode(args) {
  const text = args.join(' ');
  if (!text) err('Usage: avnora url:encode <text>');
  console.log(encodeURIComponent(text));
}

export function runUrlDecode(args) {
  const text = args.join(' ');
  if (!text) err('Usage: avnora url:decode <encoded>');
  console.log(decodeURIComponent(text));
}
