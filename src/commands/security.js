import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
import crypto from 'node:crypto';
import { header, ok, info, warn, err } from '../ui.js';

export function runPassGen(args) {
  const len = Math.min(128, Math.max(8, parseInt(args[0] || '20', 10) || 20));
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+';
  let pass = '';
  for (let i = 0; i < len; i++) {
    pass += chars[crypto.randomInt(0, chars.length)];
  }
  console.log(pass);
}

export function runPassStrength(args) {
  const pass = args.join(' ');
  if (!pass) err('Usage: avnora pass:strength <password>');
  let score = 0;
  if (pass.length >= 8) score++;
  if (pass.length >= 14) score++;
  if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score++;
  if (/\d/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  const label = score >= 5 ? 'Strong' : score >= 3 ? 'Moderate' : 'Weak';
  header('Password Strength');
  score >= 4 ? ok(`${label} (${score}/5)`) : warn(`${label} (${score}/5)`);
  console.log('');
}

export function runHmacSign(args) {
  const [secret, ...rest] = args;
  const text = rest.join(' ');
  if (!secret || !text) err('Usage: avnora hmac:sign <secret> <text>');
  console.log(crypto.createHmac('sha256', secret).update(text).digest('hex'));
}

export function runHmacVerify(args) {
  const [secret, text, sig] = args;
  if (!secret || !text || !sig) err('Usage: avnora hmac:verify <secret> <text> <signature>');
  const expected = crypto.createHmac('sha256', secret).update(text).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(sig, 'utf8');
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  header('HMAC Verification');
  valid ? ok('Signature is VALID.\n') : err('Signature is INVALID.');
}

export function runFileChecksum(args) {
  const file = args[0];
  if (!file) err('Usage: avnora file:checksum <file>');
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) err(`File not found: ${file}`);
  const buf = fs.readFileSync(full);
  header(`File Checksum · ${file}`);
  info(`Size:    ${buf.length} bytes`);
  info(`SHA-256: ${crypto.createHash('sha256').update(buf).digest('hex')}`);
  info(`MD5:     ${crypto.createHash('md5').update(buf).digest('hex')}\n`);
}

export function runSslCheck(args) {
  const host = args[0];
  const port = parseInt(args[1] || '443', 10) || 443;
  if (!host) err('Usage: avnora ssl:check <host> [port]');
  header(`TLS Certificate · ${host}:${port}`);
  return new Promise((resolve) => {
    const socket = tls.connect({ host, port, servername: host, timeout: 5000 }, () => {
      const cert = socket.getPeerCertificate();
      if (!cert || !cert.valid_to) {
        warn('No certificate returned.');
      } else {
        const days = Math.round((new Date(cert.valid_to).getTime() - Date.now()) / 86400000);
        info(`Subject: ${cert.subject?.CN || host}`);
        info(`Issuer:  ${cert.issuer?.O || cert.issuer?.CN || 'Unknown'}`);
        days > 14 ? ok(`Expires in ${days} days (${cert.valid_to})`) : warn(`Expires in ${days} days (${cert.valid_to})`);
      }
      socket.end();
      console.log('');
      resolve();
    });
    socket.on('error', (e) => {
      warn(`TLS check failed: ${e.message}\n`);
      resolve();
    });
  });
}
