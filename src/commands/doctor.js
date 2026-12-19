import { spawnSync } from 'node:child_process';
import { header, info, c } from '../ui.js';

function probe(cmd, args = ['--version']) {
  const fullCmd = [cmd, ...args].join(' ');
  const res = spawnSync(fullCmd, { encoding: 'utf8', shell: true });
  if (res.status !== 0 && !res.stdout) {
    return null;
  }
  const line = (res.stdout || res.stderr || '').trim().split(/\r?\n/)[0] || 'installed';
  return line;
}

export function runDoctor() {
  header('Environment Doctor');
  const checks = [
    ['PHP (AvnoraPHP)', 'php', ['-v']],
    ['Composer', 'composer', ['--version']],
    ['Node.js (AvnoraCLI/JS/Cap)', 'node', ['-v']],
    ['npm', 'npm', ['-v']],
    ['Git', 'git', ['--version']],
    ['Go (AvnoraGo)', 'go', ['version']],
    ['Docker (FrankenPHP)', 'docker', ['--version']],
    ['ADB (AvnoraCap Android)', 'adb', ['version']],
  ];

  let found = 0;
  for (const [label, bin, args] of checks) {
    const ver = probe(bin, args);
    if (ver) found++;
    const tag = ver ? c.green('[PASS]') : c.yellow('[MISS]');
    const detail = ver ? ver : 'Not found in PATH';
    console.log(`  ${label.padEnd(26)} ${tag}  ${c.dim(detail)}`);
  }

  console.log(`  ${c.dim('─'.repeat(50))}`);
  info(`${found}/${checks.length} ecosystem tools detected.\n`);
}
