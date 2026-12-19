const useColor = process.stdout.isTTY && !process.env.NO_COLOR;

export const c = {
  bold: (s) => (useColor ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s) => (useColor ? `\x1b[90m${s}\x1b[0m` : s),
  accent: (s) => (useColor ? `\x1b[1;33m${s}\x1b[0m` : s),
  green: (s) => (useColor ? `\x1b[1;32m${s}\x1b[0m` : s),
  cyan: (s) => (useColor ? `\x1b[1;36m${s}\x1b[0m` : s),
  yellow: (s) => (useColor ? `\x1b[1;33m${s}\x1b[0m` : s),
  red: (s) => (useColor ? `\x1b[1;31m${s}\x1b[0m` : s),
};

export function header(title) {
  console.log(`\n${c.accent('AVNORA')} ${c.bold(title)}`);
  console.log(c.dim('─'.repeat(52)));
}

export function ok(msg) {
  console.log(`  ${c.green('[OK]')}   ${msg}`);
}

export function info(msg) {
  console.log(`  ${c.cyan('[INFO]')} ${msg}`);
}

export function warn(msg) {
  console.log(`  ${c.yellow('[WARN]')} ${msg}`);
}

export function err(msg, code = 1) {
  console.log(`  ${c.red('[ERR]')}  ${msg}\n`);
  process.exit(code);
}
