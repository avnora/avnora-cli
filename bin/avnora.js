#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { header, ok, info, err, c } from '../src/ui.js';
import { runDoctor } from '../src/commands/doctor.js';
import { runNew } from '../src/commands/new.js';
import { runEnvCheck, runEnvDiff, runEnvGet, runEnvSet, runSecretGen, runUuid } from '../src/commands/env.js';
import { runHash, runJwtDecode, runB64Encode, runB64Decode, runPorts, runHttpPing } from '../src/commands/crypto.js';
import { runProjects, runTree, runLoc, runTodo, runClean, runOpen } from '../src/commands/workspace.js';
import { runGitSummary, runGitBranches, runGitUndo, runChangelog, runReleaseTag, runLicense } from '../src/commands/git.js';
import { runInitReadme, runInitGitignore, runInitEditorconfig, runJsonFormat, runBench, runAlias } from '../src/commands/scaffold.js';
import { runJsonMinify, runJsonValidate, runCsvToJson, runJsonToCsv, runUrlEncode, runUrlDecode } from '../src/commands/data.js';
import { runPassGen, runPassStrength, runHmacSign, runHmacVerify, runFileChecksum, runSslCheck } from '../src/commands/security.js';
import { runSysInfo, runNetIp, runDnsLookup, runTimeNow, runTimeParse, runDiskUsage } from '../src/commands/system.js';
import { runRegexTest, runSlug, runCaseConvert, runHex2Rgb, runLorem, runDiffFiles } from '../src/commands/dev.js';
import { runPkgScripts, runPkgOutdated, runWatch, runServeStatic, runHttpHeaders, runHistoryCmds } from '../src/commands/project.js';
import { runDbTables, runDbSchema, runDbCount, runDbQuery, runDbBackup } from '../src/commands/sql.js';
import { runCiGithub, runDockerIgnore, runVersionBump, runLogTail, runLogErrors } from '../src/commands/ci.js';
import { runBytesFormat, runIpGeo, runCronExplain, runMarkdownToc, runAliasProject } from '../src/commands/convert.js';

const args = process.argv.slice(2);
const command = args[0] || 'help';
const rest = args.slice(1);

function isAvnoraPhpProject(cwd) {
  return fs.existsSync(path.join(cwd, 'avnora')) && fs.existsSync(path.join(cwd, 'composer.json'));
}

function isAvnoraMobileProject(cwd) {
  return fs.existsSync(path.join(cwd, 'avnora')) && fs.existsSync(path.join(cwd, 'avnora.config.json'));
}

function isAvnoraJsProject(cwd) {
  return fs.existsSync(path.join(cwd, 'avnora')) && fs.existsSync(path.join(cwd, 'package.json')) && !fs.existsSync(path.join(cwd, 'avnora.config.json'));
}

function isAvnoraPyProject(cwd) {
  return fs.existsSync(path.join(cwd, 'avnora.py'));
}

function isAvnoraGoProject(cwd) {
  return fs.existsSync(path.join(cwd, 'go.mod')) && fs.existsSync(path.join(cwd, 'main.go'));
}

function runStatus() {
  const cwd = process.cwd();
  header('Project Status');
  let type = 'Unknown / Workspace Root';
  if (isAvnoraPhpProject(cwd)) type = 'AvnoraPHP Framework';
  else if (fs.existsSync(path.join(cwd, 'avnora.config.json'))) type = 'AvnoraJS App';

  const branchRes = spawnSync('git rev-parse --abbrev-ref HEAD', { cwd, shell: true, encoding: 'utf8' });
  const branch = branchRes.status === 0 ? branchRes.stdout.trim() : 'not a git repo';

  ok(`Detected: ${type}`);
  info(`Directory: ${cwd}`);
  info(`Git Branch: ${branch}\n`);
}

function printHelp() {
  header("CLI v1.0.0 — Engineering What's Next.");
  console.log('  Usage: avnora <command> [args]\n');
  console.log(`  ${c.accent('Ecosystem & Projects:')}`);
  console.log('    new | projects | status | doctor | test:all | tree | loc | todo | clean | open | disk:usage\n');
  console.log(`  ${c.accent('Environment & Security:')}`);
  console.log('    env:check | env:diff | env:get | env:set | secret:gen | uuid');
  console.log('    pass:gen | pass:strength | hmac:sign | hmac:verify | file:checksum | ssl:check\n');
  console.log(`  ${c.accent('Data, Text & Code:')}`);
  console.log('    json:format | json:minify | json:validate | csv:to-json | json:to-csv');
  console.log('    hash | jwt:decode | b64:encode|decode | url:encode|decode | regex:test | slug | case:convert | color:hex2rgb | lorem | diff:files\n');
  console.log(`  ${c.accent('Network, System & Packages:')}`);
  console.log('    ports | http:ping | http:headers | bench | dns:lookup | net:ip | sys:info | time:now | time:parse');
  console.log('    pkg:scripts | pkg:outdated | watch | serve:static\n');
  console.log(`  ${c.accent('Database, CI & Logs:')}`);
  console.log('    db:tables | db:schema | db:count | db:query | db:backup');
  console.log('    ci:github | docker:ignore | version:bump | log:tail | log:errors');
  console.log('    bytes:format | ip:check | cron:explain | markdown:toc | alias:global\n');
  console.log(`  ${c.accent('Git, Files & Shell:')}`);
  console.log('    git:summary | git:branches | git:undo | changelog | release:tag | license');
  console.log('    init:readme | init:gitignore | init:editorconfig | completions | alias | history:cmds | about | help');
  console.log('    Inside a AvnoraPHP folder, commands like `serve`, `migrate`, `test` forward to `php avnora`.\n');
}

const handlers = {
  new: () => runNew(rest),
  doctor: () => runDoctor(),
  status: () => runStatus(),
  'env:check': () => runEnvCheck(),
  'env:diff': () => runEnvDiff(),
  'env:get': () => runEnvGet(rest),
  'env:set': () => runEnvSet(rest),
  'secret:gen': () => runSecretGen(rest),
  uuid: () => runUuid(rest),
  hash: () => runHash(rest),
  'jwt:decode': () => runJwtDecode(rest),
  'b64:encode': () => runB64Encode(rest),
  'b64:decode': () => runB64Decode(rest),
  ports: () => runPorts(rest),
  'http:ping': () => runHttpPing(rest),
  'http:headers': () => runHttpHeaders(rest),
  projects: () => runProjects(),
  tree: () => runTree(rest),
  loc: () => runLoc(),
  todo: () => runTodo(),
  clean: () => runClean(),
  open: () => runOpen(rest),
  'git:summary': () => runGitSummary(),
  'git:branches': () => runGitBranches(),
  'git:undo': () => runGitUndo(),
  changelog: () => runChangelog(),
  'release:tag': () => runReleaseTag(rest),
  license: () => runLicense(rest),
  'init:readme': () => runInitReadme(),
  'init:gitignore': () => runInitGitignore(),
  'init:editorconfig': () => runInitEditorconfig(),
  'json:format': () => runJsonFormat(rest),
  'json:minify': () => runJsonMinify(rest),
  'json:validate': () => runJsonValidate(rest),
  'csv:to-json': () => runCsvToJson(rest),
  'json:to-csv': () => runJsonToCsv(rest),
  'url:encode': () => runUrlEncode(rest),
  'url:decode': () => runUrlDecode(rest),
  'pass:gen': () => runPassGen(rest),
  'pass:strength': () => runPassStrength(rest),
  'hmac:sign': () => runHmacSign(rest),
  'hmac:verify': () => runHmacVerify(rest),
  'file:checksum': () => runFileChecksum(rest),
  'ssl:check': () => runSslCheck(rest),
  'sys:info': () => runSysInfo(),
  'net:ip': () => runNetIp(),
  'dns:lookup': () => runDnsLookup(rest),
  'time:now': () => runTimeNow(),
  'time:parse': () => runTimeParse(rest),
  'disk:usage': () => runDiskUsage(rest),
  'regex:test': () => runRegexTest(rest),
  slug: () => runSlug(rest),
  'case:convert': () => runCaseConvert(rest),
  'color:hex2rgb': () => runHex2Rgb(rest),
  lorem: () => runLorem(rest),
  'diff:files': () => runDiffFiles(rest),
  'pkg:scripts': () => runPkgScripts(),
  'pkg:outdated': () => runPkgOutdated(),
  watch: () => runWatch(rest),
  'serve:static': () => runServeStatic(rest),
  bench: () => runBench(rest),
  alias: () => runAlias(),
  'db:tables': () => runDbTables(rest),
  'db:schema': () => runDbSchema(rest),
  'db:count': () => runDbCount(rest),
  'db:query': () => runDbQuery(rest),
  'db:backup': () => runDbBackup(rest),
  'ci:github': () => runCiGithub(),
  'docker:ignore': () => runDockerIgnore(),
  'version:bump': () => runVersionBump(rest),
  'log:tail': () => runLogTail(rest),
  'log:errors': () => runLogErrors(),
  'bytes:format': () => runBytesFormat(rest),
  'ip:check': () => runIpGeo(rest),
  'cron:explain': () => runCronExplain(rest),
  'markdown:toc': () => runMarkdownToc(rest),
  'alias:global': () => runAliasProject(),
  about: () => {
    header('AvnoraCLI v1.0.0');
    console.log(`  Tagline:      Engineering What's Next.`);
    console.log(`  Node.js:      ${process.version}`);
    console.log(`  Platform:     ${process.platform} (${process.arch})`);
    console.log(`  Working Dir:  ${process.cwd()}\n`);
  },
  'test:all': () => {
    const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', '..');
    const suites = [
      ['AvnoraPHP', 'php avnora test', path.join(root, 'avnoraphp')],
      ['AvnoraMobile', 'npm test', path.join(root, 'avnoramobile')],
      ['AvnoraJS', 'npm test', path.join(root, 'avnorajs')],
      ['AvnoraUI', 'npm test', path.join(root, 'avnoraui')],
      ['AvnoraGo', 'go test ./...', path.join(root, 'avnorago')],
      ['AvnoraPy', 'python avnora.py test', path.join(root, 'avnorapy')],
    ];
    header('AVNORA Ecosystem Test Runner');
    let failed = 0;
    for (const [name, cmd, dir] of suites) {
      if (!fs.existsSync(dir)) continue;
      const res = spawnSync(cmd, { cwd: dir, shell: true, encoding: 'utf8' });
      if (res.status === 0) ok(`${name.padEnd(14)} PASS`);
      else {
        failed++;
        console.log(`  ${c.red('[FAIL]')} ${name}`);
      }
    }
    console.log('');
    if (failed > 0) err(`${failed} ecosystem suite(s) failed.`);
    ok('All ecosystem test suites passed.\n');
  },
  'ecosystem:status': () => {
    const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', '..');
    const manifestPath = path.join(root, 'ecosystem.json');
    if (!fs.existsSync(manifestPath)) err('ecosystem.json not found.');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    header(`${manifest.name} Ecosystem Matrix`);
    for (const p of manifest.projects) {
      const exists = fs.existsSync(path.join(root, p.dir));
      const tag = exists ? c.green('[READY]') : c.yellow('[MISS] ');
      console.log(`  ${tag} ${p.name.padEnd(14)} ${p.language.padEnd(26)} ${c.dim(p.testCmd)}`);
    }
    console.log('');
  },
  help: () => printHelp(),
  '--help': () => printHelp(),
  '-h': () => printHelp(),
};

handlers['history:cmds'] = () => runHistoryCmds(Object.keys(handlers).filter((k) => !k.startsWith('-')));
handlers.completions = () => {
  const shell = (rest[0] || 'bash').toLowerCase();
  const cmds = Object.keys(handlers).filter((k) => !k.startsWith('-')).join(' ');
  if (shell === 'powershell') {
    console.log(`Register-ArgumentCompleter -Native -CommandName avnora -ScriptBlock {\n  param($word, $ast, $pos)\n  '${cmds}'.Split(' ') | Where-Object { $_ -like "$word*" }\n}`);
    return;
  }
  console.log(`_avnora_complete() { COMPREPLY=( $(compgen -W "${cmds}" -- "\${COMP_WORDS[COMP_CWORD]}") ); }\ncomplete -F _avnora_complete avnora`);
};

if (handlers[command]) {
  await handlers[command]();
} else if (isAvnoraPhpProject(process.cwd())) {
  const res = spawnSync('php', ['avnora', ...args], { stdio: 'inherit' });
  process.exit(res.status ?? 0);
} else if (isAvnoraMobileProject(process.cwd()) || isAvnoraJsProject(process.cwd())) {
  const res = spawnSync('node', ['avnora', ...args], { stdio: 'inherit' });
  process.exit(res.status ?? 0);
} else if (isAvnoraPyProject(process.cwd())) {
  const res = spawnSync('python', ['avnora.py', ...args], { stdio: 'inherit' });
  process.exit(res.status ?? 0);
} else if (isAvnoraGoProject(process.cwd())) {
  const res = spawnSync('go', ['run', '.', ...args], { stdio: 'inherit' });
  process.exit(res.status ?? 0);
} else {
  header('Unknown Command');
  info(`Run 'avnora help' to see available global commands.`);
  err(`Command '${command}' not found (and current directory is not a AvnoraPHP project).`);
}
