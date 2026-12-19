import fs from 'node:fs';
import path from 'node:path';
import { header, ok, info, warn, err } from '../ui.js';

export function runRegexTest(args) {
  const [pattern, ...rest] = args;
  const text = rest.join(' ');
  if (!pattern || !text) err('Usage: avnora regex:test <pattern> <text>');
  const re = new RegExp(pattern, 'g');
  const matches = [...text.matchAll(re)];
  header('Regex Tester');
  if (matches.length === 0) {
    warn('No matches found.\n');
    return;
  }
  ok(`${matches.length} match(es):`);
  matches.forEach((m, i) => info(`#${i + 1}: "${m[0]}" at index ${m.index}`));
  console.log('');
}

export function runSlug(args) {
  const text = args.join(' ');
  if (!text) err('Usage: avnora slug <text>');
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  console.log(slug);
}

export function runCaseConvert(args) {
  const [to, ...rest] = args;
  const text = rest.join(' ');
  if (!to || !text) err('Usage: avnora case:convert <camel|snake|kebab|pascal|upper|lower> <text>');
  const words = text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => w.toLowerCase());

  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const out = {
    camel: words[0] + words.slice(1).map(cap).join(''),
    pascal: words.map(cap).join(''),
    snake: words.join('_'),
    kebab: words.join('-'),
    upper: text.toUpperCase(),
    lower: text.toLowerCase(),
  }[to.toLowerCase()];

  if (out === undefined) err(`Unsupported case '${to}'.`);
  console.log(out);
}

export function runHex2Rgb(args) {
  const raw = (args[0] || '').replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) err('Usage: avnora color:hex2rgb #9764E1');
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  console.log(`rgb(${r}, ${g}, ${b})`);
}

export function runLorem(args) {
  const count = Math.min(500, Math.max(1, parseInt(args[0] || '30', 10) || 30));
  const pool = 'avnora builds fast reliable software across web mobile cli cloud systems with clean architecture zero bloat strict types and modern developer tooling'.split(' ');
  const words = [];
  for (let i = 0; i < count; i++) words.push(pool[i % pool.length]);
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  console.log(words.join(' ') + '.');
}

export function runDiffFiles(args) {
  const [a, b] = args;
  if (!a || !b) err('Usage: avnora diff:files <fileA> <fileB>');
  const pa = path.resolve(process.cwd(), a);
  const pb = path.resolve(process.cwd(), b);
  if (!fs.existsSync(pa) || !fs.existsSync(pb)) err('Both files must exist.');
  const la = fs.readFileSync(pa, 'utf8').split(/\r?\n/);
  const lb = fs.readFileSync(pb, 'utf8').split(/\r?\n/);
  const max = Math.max(la.length, lb.length);
  let diffs = 0;
  header(`Diff · ${a} vs ${b}`);
  for (let i = 0; i < max; i++) {
    if (la[i] !== lb[i]) {
      diffs++;
      console.log(`  Line ${i + 1}:`);
      if (la[i] !== undefined) console.log(`    - ${la[i]}`);
      if (lb[i] !== undefined) console.log(`    + ${lb[i]}`);
    }
  }
  if (diffs === 0) ok('Files are identical.');
  console.log('');
}
