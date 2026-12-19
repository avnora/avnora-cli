import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { header, ok, info, err } from '../ui.js';

function resolveDb(arg) {
  const candidate = arg ? path.resolve(process.cwd(), arg) : path.resolve(process.cwd(), 'storage/db/database.sqlite');
  if (!fs.existsSync(candidate)) err(`SQLite database not found: ${candidate}`);
  return candidate;
}

function runPhpSqlite(dbPath, phpCode, extraArgs = []) {
  const res = spawnSync('php', ['-r', phpCode, dbPath, ...extraArgs], { encoding: 'utf8' });
  if (res.status !== 0) {
    err(res.stderr.trim() || res.stdout.trim() || 'SQLite query failed.');
  }
  return res.stdout.trim();
}

export function runDbTables(args) {
  const db = resolveDb(args[0]);
  const out = runPhpSqlite(
    db,
    '$pdo = new PDO("sqlite:" . $argv[1]); echo json_encode($pdo->query("SELECT name FROM sqlite_master WHERE type=\'table\' AND name NOT LIKE \'sqlite_%\' ORDER BY name")->fetchAll(PDO::FETCH_COLUMN));'
  );
  const tables = JSON.parse(out || '[]');
  header(`SQLite Tables · ${path.basename(db)}`);
  if (tables.length === 0) info('No tables found.\n');
  else {
    for (const t of tables) info(t);
    console.log('');
  }
}

export function runDbSchema(args) {
  const table = args[0];
  if (!table || !/^[a-zA-Z0-9_]+$/.test(table)) err('Usage: avnora db:schema <table> [db_path]');
  const db = resolveDb(args[1]);
  const out = runPhpSqlite(
    db,
    `$pdo = new PDO("sqlite:" . $argv[1]); echo json_encode($pdo->query("PRAGMA table_info(${table})")->fetchAll(PDO::FETCH_ASSOC));`
  );
  const cols = JSON.parse(out || '[]');
  header(`Table Schema · ${table}`);
  if (cols.length === 0) err(`Table '${table}' not found.`);
  for (const c of cols) {
    console.log(`  ${String(c.name).padEnd(22)} ${String(c.type || 'TEXT').padEnd(14)} ${c.pk ? 'PK' : ''}`);
  }
  console.log('');
}

export function runDbCount(args) {
  const table = args[0];
  if (!table || !/^[a-zA-Z0-9_]+$/.test(table)) err('Usage: avnora db:count <table> [db_path]');
  const db = resolveDb(args[1]);
  const out = runPhpSqlite(
    db,
    `$pdo = new PDO("sqlite:" . $argv[1]); echo $pdo->query("SELECT COUNT(*) FROM ${table}")->fetchColumn();`
  );
  header(`Row Count · ${table}`);
  ok(`${out} row(s)\n`);
}

export function runDbQuery(args) {
  const sql = args[0];
  if (!sql || !/^\s*select\b/i.test(sql)) err('Usage: avnora db:query "SELECT ..." [db_path] (SELECT only)');
  const db = resolveDb(args[1]);
  const out = runPhpSqlite(
    db,
    '$pdo = new PDO("sqlite:" . $argv[1]); $stmt = $pdo->query($argv[2]); echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC), JSON_PRETTY_PRINT);',
    [sql]
  );
  console.log(out);
}

export function runDbBackup(args) {
  const db = resolveDb(null);
  const outDir = path.resolve(process.cwd(), args[0] || 'storage/backups');
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = path.join(outDir, `database-${stamp}.sqlite`);
  fs.copyFileSync(db, dest);
  header('SQLite Backup');
  ok(`Backed up to ${path.relative(process.cwd(), dest)}\n`);
}
