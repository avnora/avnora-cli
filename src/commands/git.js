import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { header, ok, info, warn, err } from '../ui.js';

function git(cmd) {
  return spawnSync(`git ${cmd}`, { cwd: process.cwd(), shell: true, encoding: 'utf8' });
}

export function runGitSummary() {
  header('Git Summary');
  const branch = git('rev-parse --abbrev-ref HEAD');
  if (branch.status !== 0) err('Not a git repository.');
  const status = git('status --porcelain');
  const dirty = status.stdout.trim() ? status.stdout.trim().split(/\r?\n/).length : 0;
  info(`Branch: ${branch.stdout.trim()} | Dirty files: ${dirty}`);
  const log = git('log -n 5 --oneline');
  if (log.stdout.trim()) {
    console.log('');
    for (const line of log.stdout.trim().split(/\r?\n/)) {
      console.log(`  ${line}`);
    }
  }
  console.log('');
}

export function runGitBranches() {
  header('Git Branches');
  const res = git('branch');
  if (res.status !== 0) err('Not a git repository.');
  console.log(res.stdout.trimEnd() + '\n');
}

export function runGitUndo() {
  header('Git Soft Undo');
  const res = git('reset --soft HEAD~1');
  if (res.status !== 0) err(res.stderr.trim() || 'Nothing to undo.');
  ok('Soft-reset last commit (changes kept staged).\n');
}

export function runChangelog() {
  header('Changelog Generator');
  const res = git('log -n 20 --pretty=format:"- %s (%h)"');
  if (res.status !== 0) err('Not a git repository.');
  console.log('## Unreleased\n');
  console.log(res.stdout.trim() + '\n');
}

export function runReleaseTag(args) {
  const version = args[0];
  if (!version || !/^v?\d+\.\d+\.\d+$/.test(version)) {
    err('Usage: avnora release:tag v1.0.0');
  }
  const tag = version.startsWith('v') ? version : `v${version}`;
  const res = git(`tag -a ${tag} -m "Release ${tag}"`);
  if (res.status !== 0) err(res.stderr.trim() || 'Failed to create tag.');
  header('Release Tag');
  ok(`Created git tag ${tag}\n`);
}

export function runLicense(args) {
  const type = (args[0] || 'mit').toLowerCase();
  const year = new Date().getFullYear();
  const content =
    type === 'apache'
      ? `Apache License 2.0\nCopyright ${year} AVNORA\n`
      : `MIT License\n\nCopyright (c) ${year} AVNORA\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.\n`;
  fs.writeFileSync(path.join(process.cwd(), 'LICENSE'), content, 'utf8');
  header('License Generator');
  ok(`Generated ${type.toUpperCase()} LICENSE.\n`);
}
