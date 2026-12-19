import crypto from 'node:crypto';
import net from 'node:net';
import { header, ok, info, warn, err } from '../ui.js';

export function runHash(args) {
  const text = args.join(' ');
  if (!text) err('Usage: avnora hash <text>');
  header('Cryptographic Digest');
  info(`SHA-256: ${crypto.createHash('sha256').update(text).digest('hex')}`);
  info(`SHA-512: ${crypto.createHash('sha512').update(text).digest('hex')}\n`);
}

export function runJwtDecode(args) {
  const token = args[0];
  if (!token || token.split('.').length < 2) err('Usage: avnora jwt:decode <token>');
  const [hdr, pay] = token.split('.');
  const decode = (s) => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));
  header('JWT Inspector');
  console.log('  Header: ', JSON.stringify(decode(hdr)));
  const payload = decode(pay);
  console.log('  Payload:', JSON.stringify(payload));
  if (payload.exp) {
    const expired = Date.now() / 1000 > payload.exp;
    expired ? warn('Token is EXPIRED.') : ok('Token expiration is valid.');
  }
  console.log('');
}

export function runB64Encode(args) {
  const text = args.join(' ');
  if (!text) err('Usage: avnora b64:encode <text>');
  console.log(Buffer.from(text, 'utf8').toString('base64'));
}

export function runB64Decode(args) {
  const text = args.join(' ');
  if (!text) err('Usage: avnora b64:decode <base64>');
  console.log(Buffer.from(text, 'base64').toString('utf8'));
}

export function runPorts(args) {
  const port = parseInt(args[0] || '7272', 10);
  header(`Port Check · :${port}`);
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', () => {
      warn(`Port ${port} is currently IN USE.`);
      console.log('');
      resolve();
    });
    srv.once('listening', () => {
      srv.close(() => {
        ok(`Port ${port} is FREE.`);
        console.log('');
        resolve();
      });
    });
    srv.listen(port, '127.0.0.1');
  });
}

export async function runHttpPing(args) {
  const url = args[0];
  if (!url) err('Usage: avnora http:ping <url>');
  header(`HTTP Ping · ${url}`);
  const start = performance.now();
  try {
    const res = await fetch(url);
    const ms = (performance.now() - start).toFixed(2);
    res.ok ? ok(`HTTP ${res.status} (${ms} ms)`) : warn(`HTTP ${res.status} (${ms} ms)`);
  } catch (e) {
    err(`Request failed: ${e.message}`);
  }
  console.log('');
}
