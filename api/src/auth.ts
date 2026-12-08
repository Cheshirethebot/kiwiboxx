import { scrypt, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

const scryptP = promisify(scrypt) as (p: string, s: Buffer, len: number, o: object) => Promise<Buffer>;
const P = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

/** scrypt$N$r$p$salt$hash (base64url) */
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const h = await scryptP(pw.normalize('NFKC'), salt, 32, P);
  return ['scrypt', P.N, P.r, P.p, salt.toString('base64url'), h.toString('base64url')].join('$');
}
export async function checkPassword(pw: string, stored: string): Promise<boolean> {
  const [kind, N, r, p, salt, hash] = stored.split('$');
  if (kind !== 'scrypt') return false;
  const want = Buffer.from(hash, 'base64url');
  const got = await scryptP(pw.normalize('NFKC'), Buffer.from(salt, 'base64url'), want.length,
    { N: Number(N), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 });
  return got.length === want.length && timingSafeEqual(got, want);
}
/** A random token for the cookie / reset link, and the hash that goes in the database. */
export function newToken() { const t = randomBytes(32).toString('base64url'); return { token: t, hash: sha(t) }; }
export function sha(t: string) { return createHash('sha256').update(t).digest(); }

/** Simple in-memory limiter: at most `max` hits per `windowMs` for one key. */
const hits = new Map<string, number[]>();
export function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now(), list = (hits.get(key) || []).filter(t => now - t < windowMs);
  list.push(now); hits.set(key, list);
  if (hits.size > 50000) hits.clear();
  return list.length > max;
}
