import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '..', 'bin', 'avnora.js');
const AVNORAPHP_DIR = path.resolve(__dirname, '..', '..', 'avnoraphp');

test('avnora help prints ecosystem commands', () => {
  const res = spawnSync('node', [BIN, 'help'], { encoding: 'utf8' });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /new \| projects/);
  assert.match(res.stdout, /doctor/);
});

test('avnora about prints runtime info', () => {
  const res = spawnSync('node', [BIN, 'about'], { encoding: 'utf8' });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /AvnoraCLI v1\.0\.0/);
});

test('avnora doctor checks tools', () => {
  const res = spawnSync('node', [BIN, 'doctor'], { encoding: 'utf8' });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /Environment Doctor/);
  assert.match(res.stdout, /Node\.js/);
});

test('avnora new scaffolds AvnoraPHP project with generated APP_KEY', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoracli-test-'));
  try {
    const res = spawnSync('node', [BIN, 'new', 'demo-php', '--template=php'], {
      cwd: tmp,
      encoding: 'utf8',
    });
    assert.equal(res.status, 0);
    const envPath = path.join(tmp, 'demo-php', '.env');
    assert.ok(fs.existsSync(envPath));
    const env = fs.readFileSync(envPath, 'utf8');
    assert.match(env, /APP_KEY=[A-Za-z0-9+/=]{20,}/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('avnora forwards project commands inside avnoraphp directory', () => {
  const res = spawnSync('node', [BIN, 'security:audit'], {
    cwd: AVNORAPHP_DIR,
    encoding: 'utf8',
  });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /10\/10 layers verified/);
});

test('avnora status and completions work', () => {
  const st = spawnSync('node', [BIN, 'status'], { cwd: AVNORAPHP_DIR, encoding: 'utf8' });
  assert.equal(st.status, 0);
  assert.match(st.stdout, /AvnoraPHP Framework/);

  const comp = spawnSync('node', [BIN, 'completions', 'powershell'], { encoding: 'utf8' });
  assert.equal(comp.status, 0);
  assert.match(comp.stdout, /Register-ArgumentCompleter/);
});

test('env, crypto, and uuid commands work', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoracli-env-'));
  try {
    fs.writeFileSync(path.join(tmp, '.env.example'), 'APP_NAME=\nAPP_KEY=\n');
    fs.writeFileSync(path.join(tmp, '.env'), 'APP_NAME=Avnora\n');

    const setRes = spawnSync('node', [BIN, 'env:set', 'APP_KEY', 'secret123'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(setRes.status, 0);

    const getRes = spawnSync('node', [BIN, 'env:get', 'APP_KEY'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(getRes.stdout.trim(), 'secret123');

    const chkRes = spawnSync('node', [BIN, 'env:check'], { cwd: tmp, encoding: 'utf8' });
    assert.match(chkRes.stdout, /All keys from \.env\.example are present/);

    const hashRes = spawnSync('node', [BIN, 'hash', 'avnora'], { encoding: 'utf8' });
    assert.match(hashRes.stdout, /SHA-256:/);

    const b64e = spawnSync('node', [BIN, 'b64:encode', 'avnora'], { encoding: 'utf8' });
    const b64d = spawnSync('node', [BIN, 'b64:decode', b64e.stdout.trim()], { encoding: 'utf8' });
    assert.equal(b64d.stdout.trim(), 'avnora');

    const uuidRes = spawnSync('node', [BIN, 'uuid', '2'], { encoding: 'utf8' });
    assert.equal(uuidRes.stdout.trim().split(/\r?\n/).length, 2);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('workspace and scaffold commands work', () => {
  const proj = spawnSync('node', [BIN, 'projects'], { encoding: 'utf8' });
  assert.equal(proj.status, 0);
  assert.match(proj.stdout, /avnoraphp/);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoracli-scaf-'));
  try {
    assert.equal(spawnSync('node', [BIN, 'init:gitignore'], { cwd: tmp }).status, 0);
    assert.equal(spawnSync('node', [BIN, 'init:editorconfig'], { cwd: tmp }).status, 0);
    assert.equal(spawnSync('node', [BIN, 'init:readme'], { cwd: tmp }).status, 0);
    assert.equal(spawnSync('node', [BIN, 'license', 'mit'], { cwd: tmp }).status, 0);
    assert.ok(fs.existsSync(path.join(tmp, 'LICENSE')));
    assert.ok(fs.existsSync(path.join(tmp, '.gitignore')));

    const jsonFile = path.join(tmp, 'data.json');
    fs.writeFileSync(jsonFile, '{"a":1,"b":2}');
    assert.equal(spawnSync('node', [BIN, 'json:format', 'data.json'], { cwd: tmp }).status, 0);
    assert.match(fs.readFileSync(jsonFile, 'utf8'), /\n  "a": 1,/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('data, security, dev, and system commands work', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoracli-more-'));
  try {
    const csvPath = path.join(tmp, 'users.csv');
    fs.writeFileSync(csvPath, 'id,name\n1,Imran\n');
    const c2j = spawnSync('node', [BIN, 'csv:to-json', 'users.csv'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(c2j.status, 0);
    assert.match(c2j.stdout, /"Imran"/);

    const jsonPath = path.join(tmp, 'users.json');
    fs.writeFileSync(jsonPath, c2j.stdout);
    assert.equal(spawnSync('node', [BIN, 'json:validate', 'users.json'], { cwd: tmp }).status, 0);
    assert.equal(spawnSync('node', [BIN, 'json:minify', 'users.json'], { cwd: tmp }).status, 0);
    assert.equal(spawnSync('node', [BIN, 'file:checksum', 'users.json'], { cwd: tmp }).status, 0);

    const sig = spawnSync('node', [BIN, 'hmac:sign', 'key', 'hello'], { encoding: 'utf8' }).stdout.trim();
    assert.equal(spawnSync('node', [BIN, 'hmac:verify', 'key', 'hello', sig]).status, 0);

    assert.equal(spawnSync('node', [BIN, 'slug', 'Hello Avnora World!'], { encoding: 'utf8' }).stdout.trim(), 'hello-avnora-world');
    assert.equal(spawnSync('node', [BIN, 'case:convert', 'camel', 'hello_avnora_world'], { encoding: 'utf8' }).stdout.trim(), 'helloAvnoraWorld');
    assert.equal(spawnSync('node', [BIN, 'color:hex2rgb', '#9764E1'], { encoding: 'utf8' }).stdout.trim(), 'rgb(151, 100, 225)');

    const sys = spawnSync('node', [BIN, 'sys:info'], { encoding: 'utf8' });
    assert.equal(sys.status, 0);
    assert.match(sys.stdout, /Hostname:/);

    const idx = spawnSync('node', [BIN, 'history:cmds'], { encoding: 'utf8' });
    assert.equal(idx.status, 0);
    assert.match(idx.stdout, /AvnoraCLI Command Index/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('sql, ci, and converter commands work', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'avnoracli-sql-'));
  try {
    assert.equal(spawnSync('node', [BIN, 'bytes:format', '1048576'], { encoding: 'utf8' }).stdout.trim(), '1.00 MB');
    assert.match(spawnSync('node', [BIN, 'ip:check', '127.0.0.1'], { encoding: 'utf8' }).stdout, /Private \/ Loopback/);
    assert.match(spawnSync('node', [BIN, 'cron:explain', '*/5 * * * *'], { encoding: 'utf8' }).stdout, /every 5/);

    assert.equal(spawnSync('node', [BIN, 'ci:github'], { cwd: tmp }).status, 0);
    assert.equal(spawnSync('node', [BIN, 'docker:ignore'], { cwd: tmp }).status, 0);
    assert.ok(fs.existsSync(path.join(tmp, '.github', 'workflows', 'ci.yml')));
    assert.ok(fs.existsSync(path.join(tmp, '.dockerignore')));

    fs.writeFileSync(path.join(tmp, 'sample.md'), '# Title\n## Section One\n');
    const toc = spawnSync('node', [BIN, 'markdown:toc', 'sample.md'], { cwd: tmp, encoding: 'utf8' });
    assert.match(toc.stdout, /- \[Section One\]\(#section-one\)/);

    const dbTables = spawnSync('node', [BIN, 'db:tables'], { cwd: AVNORAPHP_DIR, encoding: 'utf8' });
    assert.equal(dbTables.status, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
