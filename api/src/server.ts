// Our dates API for thekiwiboxx.com: accounts, the dates a couple unlocked by scanning, their photo, story and ticks.
// Plain node:http + pg. Everything it needs is in .env, the database and PHOTO_DIR (see README.md).
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFileSync, mkdirSync, writeFileSync, rmSync, createReadStream, existsSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { config } from './config.ts';
import { q, pool, migrate } from './db.ts';
import { hashPassword, checkPassword, newToken, sha, limited } from './auth.ts';

type Date1 = { n: number; path: string; title: string; photo: string | null; lang?: string };
const manifest = JSON.parse(readFileSync(new URL('../dates.json', import.meta.url), 'utf8')) as { total: number; dates: Date1[] };
const byPath = new Map(manifest.dates.map(d => [d.path, d]));
const byN = new Map(manifest.dates.filter(d => d.lang !== 'de').map(d => [d.n, d]));
const COOKIE = 'kb_session';
const MAX_JSON = 64 * 1024, MAX_PHOTO = 4 * 1024 * 1024, MAX_STATE = 32 * 1024;

class HttpError extends Error {
  status: number; code: string;
  constructor(status: number, code: string, msg: string) { super(msg); this.status = status; this.code = code; }
}
const bad = (code: string, msg: string, status = 400) => new HttpError(status, code, msg);

// ---------- small helpers ----------
function ip(req: IncomingMessage) {
  const f = config.trustProxy ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '';
  return f || req.socket.remoteAddress || '?';
}
function cookies(req: IncomingMessage) {
  const out: Record<string, string> = {};
  for (const p of String(req.headers.cookie || '').split(';')) { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); }
  return out;
}
function setSession(res: ServerResponse, token: string | null) {
  const parts = [`${COOKIE}=${token ? encodeURIComponent(token) : ''}`, 'Path=/', 'HttpOnly', 'SameSite=Lax',
    `Max-Age=${token ? config.sessionDays * 86400 : 0}`];
  if (config.cookieSecure) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}
async function body(req: IncomingMessage, max: number): Promise<Buffer> {
  const chunks: Buffer[] = []; let size = 0;
  for await (const c of req) { size += (c as Buffer).length; if (size > max) throw bad('too_large', 'That is too large.', 413); chunks.push(c as Buffer); }
  return Buffer.concat(chunks);
}
async function json(req: IncomingMessage): Promise<any> {
  if (!String(req.headers['content-type'] || '').includes('application/json')) throw bad('json', 'Send JSON.', 415);
  const b = await body(req, MAX_JSON);
  try { return b.length ? JSON.parse(b.toString('utf8')) : {}; } catch { throw bad('json', 'Send JSON.'); }
}
function send(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

function cleanUser(body: any, needPassword: boolean) {
  const name = str(body.name, 80), email = str(body.email, 254).toLowerCase(), phone = str(body.phone, 30);
  if (!name) throw bad('name', 'Please tell us your name.');
  if (!EMAIL.test(email)) throw bad('email', 'Please check your email address.');
  if (phone && !/^[+()0-9 .\-\/]{5,30}$/.test(phone)) throw bad('phone', 'Please check the phone number (digits, +, spaces).');
  const password = typeof body.password === 'string' ? body.password : '';
  if (needPassword && password.length < 8) throw bad('password', 'Choose a password with at least 8 characters.');
  if (password.length > 200) throw bad('password', 'That password is too long.');
  return { name, email, phone: phone || null, password };
}

// ---------- sessions ----------
type User = { id: string; email: string; name: string; phone: string | null; news_ok: boolean };
async function currentUser(req: IncomingMessage): Promise<User | null> {
  const t = cookies(req)[COOKIE]; if (!t) return null;
  const r = await q<User>(`UPDATE sessions s SET last_seen = now() FROM users u
    WHERE s.token_hash = $1 AND s.expires_at > now() AND u.id = s.user_id
    RETURNING u.id, u.email, u.name, u.phone, u.news_ok`, [sha(t)]);
  return r[0] || null;
}
async function need(req: IncomingMessage) { const u = await currentUser(req); if (!u) throw bad('login', 'Please log in.', 401); return u; }
async function startSession(res: ServerResponse, userId: string) {
  const { token, hash } = newToken();
  await q(`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + ($3 || ' days')::interval)`, [hash, userId, String(config.sessionDays)]);
  await q('UPDATE users SET last_login_at = now() WHERE id = $1', [userId]);
  setSession(res, token);
}

// ---------- dates ----------
function dateOut(r: any) {
  const d = byPath.get(r.path) || byN.get(r.n);
  return {
    n: r.n, path: r.path, title: d?.title || `Date ${r.n}`, stock_photo: d?.photo || null,
    unlocked_at: r.unlocked_at, story_title: r.story_title || '', story: r.story || '', story_at: r.story_at,
    photo_url: r.photo_key ? `/v1/photos/${r.n}/${r.photo_key}` : null, photo_at: r.photo_at, state_at: r.state_at,
  };
}
async function unlock(userId: string, path: string) {
  const d = byPath.get(path); if (!d) return null;
  const r = await q(`INSERT INTO user_dates (user_id, n, path) VALUES ($1, $2, $3)
    ON CONFLICT (user_id, n) DO UPDATE SET path = EXCLUDED.path RETURNING *`, [userId, d.n, d.path]);
  return r[0];
}
async function myDate(userId: string, n: number) {
  const r = await q('SELECT * FROM user_dates WHERE user_id = $1 AND n = $2', [userId, n]);
  if (!r[0]) throw bad('locked', 'Scan this date first.', 404);
  return r[0];
}
function photoType(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length > 12 && b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}
const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const userDir = (id: string) => join(config.photoDir, String(id));

// ---------- routes ----------
async function route(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || '/', 'http://x');
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const m = req.method || 'GET';
  let mm: RegExpMatchArray | null;

  if (p === '/health') { await q('SELECT 1'); return send(res, 200, { ok: true, dates: manifest.dates.length }); }

  // Every change must come from one of our pages (the cookie is SameSite=Lax; this closes the rest).
  if (m !== 'GET' && m !== 'HEAD') {
    const o = String(req.headers.origin || '');
    if (!config.origins.includes(o)) throw bad('origin', 'Not allowed from this page.', 403);
  }

  if (p === '/v1/register' && m === 'POST') {
    const b = await json(req);
    if (limited('reg:' + ip(req), 10, 3600e3)) throw bad('slow', 'Too many tries. Please wait a bit.', 429);
    const u = cleanUser(b, true);
    if (b.privacy !== true) throw bad('privacy', 'Please accept the privacy notice.');
    const hash = await hashPassword(u.password);
    const r = await q<{ id: string }>(`INSERT INTO users (email, name, phone, pass_hash, news_ok, privacy_ok_at)
      VALUES ($1, $2, $3, $4, $5, now()) ON CONFLICT ((lower(email))) DO NOTHING RETURNING id`,
      [u.email, u.name, u.phone, hash, b.news === true]);
    if (!r[0]) throw bad('exists', 'There is already an account with this email. Log in instead.', 409);
    await startSession(res, r[0].id);
    const paths: string[] = Array.isArray(b.paths) ? b.paths.slice(0, 60) : [];
    for (const path of paths) if (typeof path === 'string') await unlock(r[0].id, path);
    return send(res, 201, await me(r[0].id));
  }

  if (p === '/v1/login' && m === 'POST') {
    const b = await json(req);
    const email = str(b.email, 254).toLowerCase(), pw = typeof b.password === 'string' ? b.password : '';
    if (limited('login:' + ip(req), 30, 900e3) || limited('login:' + email, 10, 900e3)) throw bad('slow', 'Too many tries. Please wait 15 minutes.', 429);
    const r = await q<{ id: string; pass_hash: string }>('SELECT id, pass_hash FROM users WHERE lower(email) = $1', [email]);
    const ok = r[0] ? await checkPassword(pw, r[0].pass_hash) : (await hashPassword('x'), false);
    if (!ok) throw bad('wrong', 'Email or password is not right.', 401);
    await startSession(res, r[0].id);
    const paths: string[] = Array.isArray(b.paths) ? b.paths.slice(0, 60) : [];
    for (const path of paths) if (typeof path === 'string') await unlock(r[0].id, path);
    return send(res, 200, await me(r[0].id));
  }

  if (p === '/v1/logout' && m === 'POST') {
    const t = cookies(req)[COOKIE]; if (t) await q('DELETE FROM sessions WHERE token_hash = $1', [sha(t)]);
    setSession(res, null); return send(res, 200, { ok: true });
  }

  if (p === '/v1/password/forgot' && m === 'POST') {
    const b = await json(req), email = str(b.email, 254).toLowerCase();
    if (!config.mailWebhookUrl) throw bad('no_mail', 'Password reset by email is not switched on yet. Please write to us.', 503);
    if (limited('forgot:' + ip(req), 10, 3600e3) || limited('forgot:' + email, 3, 3600e3)) throw bad('slow', 'Too many tries. Please wait a bit.', 429);
    const r = await q<{ id: string; name: string; email: string }>('SELECT id, name, email FROM users WHERE lower(email) = $1', [email]);
    if (r[0]) {
      const { token, hash } = newToken();
      await q(`INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')`, [hash, r[0].id]);
      // the link goes back to the site the request came from (thekiwiboxx.com or kiwiboxx.de), in its language
      const o = String(req.headers.origin || '');
      const site = config.origins.includes(o) ? o.replace('://www.', '://') : config.siteUrl;
      const de = /(^|\.)kiwiboxx\.de$/.test(new URL(site).hostname);
      const link = `${site}${de ? '/unsere-dates/reset/' : '/our-dates/reset/'}#t=${token}`;
      const subject = de ? 'Dein neues Passwort für Unsere Dates' : 'Your new Our dates password';
      const text = de
        ? `Hallo ${r[0].name},\n\nÖffne diesen Link innerhalb einer Stunde, um ein neues Passwort für Unsere Dates zu wählen:\n${link}\n\nWenn du das nicht angefordert hast, ignoriere diese E-Mail.\n\nKiwiboxx`
        : `Hi ${r[0].name},\n\nOpen this link within one hour to choose a new password for Our dates:\n${link}\n\nIf you didn't ask for this, ignore this email.\n\nKiwiboxx`;
      const html = de
        ? `<p>Hallo ${esc(r[0].name)},</p><p>öffne diesen Link innerhalb einer Stunde, um ein neues Passwort für <b>Unsere Dates</b> zu wählen:</p><p><a href="${link}">Neues Passwort wählen</a></p><p>Wenn du das nicht angefordert hast, ignoriere diese E-Mail.</p><p>Kiwiboxx</p>`
        : `<p>Hi ${esc(r[0].name)},</p><p>Open this link within one hour to choose a new password for <b>Our dates</b>:</p><p><a href="${link}">Choose a new password</a></p><p>If you didn't ask for this, ignore this email.</p><p>Kiwiboxx</p>`;
      try {
        await fetch(config.mailWebhookUrl, { method: 'POST', headers: { 'content-type': 'application/json', ...(config.mailWebhookSecret ? { 'x-webhook-secret': config.mailWebhookSecret } : {}) },
          body: JSON.stringify({ to: r[0].email, name: r[0].name, subject, text, html, link }), signal: AbortSignal.timeout(15000) });
      } catch (e) { console.error('mail webhook failed', (e as Error).message); }
    }
    return send(res, 200, { ok: true }); // same answer whether or not the email has an account
  }

  if (p === '/v1/password/reset' && m === 'POST') {
    const b = await json(req), token = str(b.token, 100), pw = typeof b.password === 'string' ? b.password : '';
    if (pw.length < 8) throw bad('password', 'Choose a password with at least 8 characters.');
    if (limited('reset:' + ip(req), 20, 3600e3)) throw bad('slow', 'Too many tries. Please wait a bit.', 429);
    const r = await q<{ user_id: string }>(`UPDATE password_resets SET used_at = now()
      WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING user_id`, [sha(token)]);
    if (!r[0]) throw bad('expired', 'This link has expired or was used already. Ask for a new one.', 400);
    await q('UPDATE users SET pass_hash = $2 WHERE id = $1', [r[0].user_id, await hashPassword(pw)]);
    await q('DELETE FROM sessions WHERE user_id = $1', [r[0].user_id]);
    await startSession(res, r[0].user_id);
    return send(res, 200, await me(r[0].user_id));
  }

  if (p === '/v1/me' && m === 'GET') {
    const u = await currentUser(req);
    return send(res, 200, u ? await me(u.id) : { user: null, total: manifest.total });
  }
  if (p === '/v1/me' && m === 'PATCH') {
    const u = await need(req), b = await json(req);
    const c = cleanUser({ name: b.name ?? u.name, email: u.email, phone: b.phone ?? u.phone ?? '' }, false);
    await q('UPDATE users SET name = $2, phone = $3, news_ok = $4 WHERE id = $1', [u.id, c.name, c.phone, typeof b.news === 'boolean' ? b.news : u.news_ok]);
    return send(res, 200, await me(u.id));
  }
  if (p === '/v1/me' && m === 'DELETE') {
    const u = await need(req), b = await json(req);
    const r = await q<{ pass_hash: string }>('SELECT pass_hash FROM users WHERE id = $1', [u.id]);
    if (!(await checkPassword(typeof b.password === 'string' ? b.password : '', r[0].pass_hash))) throw bad('wrong', 'That password is not right.', 401);
    await q('DELETE FROM users WHERE id = $1', [u.id]);
    rmSync(userDir(u.id), { recursive: true, force: true });
    setSession(res, null); return send(res, 200, { ok: true });
  }

  if (p === '/v1/dates' && m === 'POST') {           // unlock: called by a date page when a logged-in visitor opens it
    const u = await need(req), b = await json(req);
    const paths: string[] = Array.isArray(b.paths) ? b.paths.slice(0, 60) : [b.path];
    let last = null;
    for (const path of paths) if (typeof path === 'string') last = (await unlock(u.id, path)) || last;
    if (!last && paths.length === 1) throw bad('unknown', 'This is not a Kiwiboxx date page.', 404);
    return send(res, 200, { date: last ? dateOut(last) : null });
  }

  if ((mm = p.match(/^\/v1\/dates\/(\d{1,3})$/)) && m === 'GET') {
    const u = await need(req), r = await myDate(u.id, Number(mm[1]));
    return send(res, 200, { date: dateOut(r), state: r.state });
  }
  if ((mm = p.match(/^\/v1\/dates\/(\d{1,3})\/story$/)) && m === 'PUT') {
    const u = await need(req), b = await json(req), n = Number(mm[1]); await myDate(u.id, n);
    const r = await q(`UPDATE user_dates SET story_title = $3, story = $4, story_at = now() WHERE user_id = $1 AND n = $2 RETURNING *`,
      [u.id, n, str(b.title, 120) || null, str(b.story, 5000) || null]);
    return send(res, 200, { date: dateOut(r[0]) });
  }
  if ((mm = p.match(/^\/v1\/dates\/(\d{1,3})\/state$/)) && m === 'PUT') {
    const u = await need(req), n = Number(mm[1]); await myDate(u.id, n);
    const raw = await body(req, MAX_STATE);
    let state: unknown; try { state = JSON.parse(raw.toString('utf8')).state; } catch { throw bad('json', 'Send JSON.'); }
    if (state === null || typeof state !== 'object') throw bad('state', 'Send the page state.');
    await q('UPDATE user_dates SET state = $3, state_at = now() WHERE user_id = $1 AND n = $2', [u.id, n, JSON.stringify(state)]);
    return send(res, 200, { ok: true });
  }
  if ((mm = p.match(/^\/v1\/dates\/(\d{1,3})\/photo$/)) && m === 'PUT') {
    const u = await need(req), n = Number(mm[1]), r = await myDate(u.id, n);
    if (limited('photo:' + u.id, 60, 3600e3)) throw bad('slow', 'Too many uploads. Please wait a bit.', 429);
    const b = await body(req, MAX_PHOTO), kind = photoType(b);
    if (!kind) throw bad('photo', 'Please choose a JPG, PNG or WebP photo.', 415);
    const key = `${n}-${randomBytes(9).toString('base64url')}.${kind}`;
    mkdirSync(userDir(u.id), { recursive: true });
    writeFileSync(join(userDir(u.id), key), b);
    const up = await q(`UPDATE user_dates SET photo_key = $3, photo_at = now() WHERE user_id = $1 AND n = $2 RETURNING *`, [u.id, n, key]);
    if (r.photo_key) rmSync(join(userDir(u.id), r.photo_key), { force: true });
    return send(res, 200, { date: dateOut(up[0]) });
  }
  if ((mm = p.match(/^\/v1\/dates\/(\d{1,3})\/photo$/)) && m === 'DELETE') {
    const u = await need(req), n = Number(mm[1]), r = await myDate(u.id, n);
    if (r.photo_key) rmSync(join(userDir(u.id), r.photo_key), { force: true });
    const up = await q(`UPDATE user_dates SET photo_key = NULL, photo_at = NULL WHERE user_id = $1 AND n = $2 RETURNING *`, [u.id, n]);
    return send(res, 200, { date: dateOut(up[0]) });
  }
  if ((mm = p.match(/^\/v1\/photos\/(\d{1,3})\/([A-Za-z0-9_-]+\.(jpg|png|webp))$/)) && m === 'GET') {
    const u = await need(req), r = await myDate(u.id, Number(mm[1]));
    if (r.photo_key !== mm[2]) throw bad('photo', 'No such photo.', 404);
    const f = join(userDir(u.id), mm[2]); if (!existsSync(f)) throw bad('photo', 'No such photo.', 404);
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME[mm[3]]);
    res.setHeader('Cache-Control', 'private, max-age=31536000, immutable'); // the name changes with every upload
    createReadStream(f).pipe(res); return;
  }

  throw bad('not_found', 'Not found.', 404);
}

async function me(userId: string) {
  const u = (await q('SELECT id, name, email, phone, news_ok, created_at FROM users WHERE id = $1', [userId]))[0];
  const ds = await q('SELECT * FROM user_dates WHERE user_id = $1 ORDER BY n', [userId]);
  return { user: { name: u.name, email: u.email, phone: u.phone || '', news: u.news_ok, since: u.created_at }, total: manifest.total, dates: ds.map(dateOut) };
}
function esc(s: string) { return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!)); }

// ---------- server ----------
export const server = createServer(async (req, res) => {
  const o = String(req.headers.origin || '');
  if (config.origins.includes(o)) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    res.setHeader('Access-Control-Max-Age', '86400');
    res.statusCode = 204; return res.end();
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try { await route(req, res); }
  catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.code, message: e.message });
    console.error(e); send(res, 500, { error: 'server', message: 'Something went wrong. Please try again.' });
  }
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await migrate();
  mkdirSync(config.photoDir, { recursive: true });
  setInterval(() => { q(`DELETE FROM sessions WHERE expires_at < now(); DELETE FROM password_resets WHERE expires_at < now() - interval '1 day'`).catch(() => {}); }, 6 * 3600e3).unref();
  server.listen(config.port, config.host, () => console.log(`Our dates API on ${config.host}:${config.port}, ${manifest.dates.length} dates`));
  const stop = () => server.close(() => pool.end().then(() => process.exit(0)));
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
}
