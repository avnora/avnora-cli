import fs from 'node:fs';
import path from 'node:path';
import { header, ok, info, err } from '../ui.js';

export function runInitReadme() {
  const name = path.basename(process.cwd());
  fs.writeFileSync(
    path.join(process.cwd(), 'README.md'),
    `# ${name}\n\nBuilt with **AVNORA** — *Engineering What's Next.*\n\n## Quick Start\n\n\`\`\`sh\navnora status\n\`\`\`\n`,
    'utf8'
  );
  header('README Generator');
  ok('Generated README.md\n');
}

export function runInitGitignore() {
  fs.writeFileSync(
    path.join(process.cwd(), '.gitignore'),
    `vendor/\nnode_modules/\n.env\ntmp/\nstorage/logs/*.log\nstorage/framework/cache/*\n.DS_Store\nThumbs.db\n`,
    'utf8'
  );
  header('.gitignore Generator');
  ok('Generated .gitignore\n');
}

export function runInitEditorconfig() {
  fs.writeFileSync(
    path.join(process.cwd(), '.editorconfig'),
    `root = true\n\n[*]\ncharset = utf-8\nend_of_line = lf\ninsert_final_newline = true\nindent_style = space\nindent_size = 2\n\n[*.php]\nindent_size = 4\n`,
    'utf8'
  );
  header('.editorconfig Generator');
  ok('Generated .editorconfig\n');
}

export function runJsonFormat(args) {
  const file = args[0];
  if (!file) err('Usage: avnora json:format <file.json>');
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) err(`File not found: ${file}`);
  const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
  fs.writeFileSync(full, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
  header('JSON Formatter');
  ok(`Formatted ${file}\n`);
}

export async function runBench(args) {
  const url = args[0];
  const count = Math.min(200, Math.max(1, parseInt(args[1] || '10', 10) || 10));
  if (!url) err('Usage: avnora bench <url> [count]');
  header(`HTTP Benchmark · ${count}x ${url}`);
  const times = [];
  const totalStart = performance.now();
  for (let i = 0; i < count; i++) {
    const t0 = performance.now();
    await fetch(url);
    times.push(performance.now() - t0);
  }
  const totalMs = performance.now() - totalStart;
  const min = Math.min(...times).toFixed(2);
  const max = Math.max(...times).toFixed(2);
  const avg = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2);
  const rps = ((count / totalMs) * 1000).toFixed(1);
  ok(`Requests: ${count} | RPS: ${rps}/s`);
  info(`Latency: min=${min}ms avg=${avg}ms max=${max}ms\n`);
}

export function runAlias() {
  header('Shell Aliases');
  console.log('  # PowerShell ($PROFILE)');
  console.log('  function nx { avnora @args }');
  console.log('  function nxs { avnora serve }');
  console.log('  function nxt { avnora test }\n');
  console.log('  # Bash / Zsh (~/.bashrc or ~/.zshrc)');
  console.log('  alias nx="avnora"');
  console.log('  alias nxs="avnora serve"');
  console.log('  alias nxt="avnora test"\n');
}
