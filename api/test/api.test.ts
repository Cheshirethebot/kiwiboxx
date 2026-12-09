// Run: TEST_DATABASE_URL=postgres://... npm test   (uses a throwaway database; tables are dropped first)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DB = process.env.TEST_DATABASE_URL;
if (!DB) { test('needs TEST_DATABASE_URL', { skip: true }, () => {}); }
else {
  process.env.DATABASE_URL = DB;
  process.env.PHOTO_DIR = mkdtempSync(join(tmpdir(), 'kbphotos-'));
  process.env.COOKIE_SECURE = '0';
  process.env.ALLOWED_ORIGINS = 'https://thekiwiboxx.com,https://kiwiboxx.de';
  const { pool, migrate } = await import('../src/db.ts');
  const { server } = await import('../src/server.ts');
  const dates = (await import('../dates.json', { with: { type: 'json' } })).default.dates;
  let base = '';
  before(async () => {
    await pool.query('DROP TABLE IF EXISTS password_resets, user_dates, sessions, users, schema_migrations CASCADE');
    await migrate();
    await new Promise<void>(r => server.listen(0, '127.0.0.1', () => r()));
    base = `http://127.0.0.1:${(server.address() as any).port}`;
  });
  after(async () => { server.close(); await pool.end(); });

  const O = { origin: 'https://thekiwiboxx.com' };
  async function call(path: string, opt: { method?: string; body?: unknown; raw?: Buffer; cookie?: string; origin?: string | null } = {}) {
    const h: Record<string, string> = {};
    if (opt.origin !== null) h.origin = opt.origin || O.origin;
    if (opt.cookie) h.cookie = opt.cookie;
    if (opt.body !== undefined) h['content-type'] = 'application/json';
    const r = await fetch(base + path, { method: opt.method || 'GET', headers: h, body: opt.raw ?? (opt.body !== undefined ? JSON.stringify(opt.body) : undefined) });
    const set = r.headers.get('set-cookie') || '';
    const ct = r.headers.get('content-type') || '';
    return { status: r.status, data: ct.includes('json') ? await r.json() : Buffer.from(await r.arrayBuffer()), cookie: set.split(';')[0], ct };
  }
  const en = dates.filter((d: any) => d.lang !== 'de'); const d1 = en[0], d2 = en[1];
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)]);
  let ck = '';

  test('register needs privacy consent, a valid email and an 8+ char password', async () => {
    assert.equal((await call('/v1/register', { method: 'POST', body: { name: 'Ana', email: 'ana@example.com', password: 'longenough' } })).data.error, 'privacy');
    assert.equal((await call('/v1/register', { method: 'POST', body: { name: 'Ana', email: 'nope', password: 'longenough', privacy: true } })).data.error, 'email');
    assert.equal((await call('/v1/register', { method: 'POST', body: { name: 'Ana', email: 'ana@example.com', password: 'short', privacy: true } })).data.error, 'password');
  });

  test('register saves the dates scanned before signing up and logs in', async () => {
    const r = await call('/v1/register', { method: 'POST', body: { name: 'Ana', email: 'Ana@Example.com', phone: '+49 151 1234567', password: 'longenough', privacy: true, news: false, paths: [d1.path, '/dn/99-fake/'] } });
    assert.equal(r.status, 201); ck = r.cookie; assert.match(ck, /^kb_session=/);
    assert.equal(r.data.user.email, 'ana@example.com');
    assert.deepEqual(r.data.dates.map((d: any) => d.n), [d1.n]);
    assert.equal(r.data.dates[0].title, d1.title);
  });

  test('same email cannot register twice (any case)', async () => {
    const r = await call('/v1/register', { method: 'POST', body: { name: 'X', email: 'ANA@example.com', password: 'longenough', privacy: true } });
    assert.equal(r.status, 409);
  });

  test('changes from other sites are refused', async () => {
    assert.equal((await call('/v1/dates', { method: 'POST', body: { path: d2.path }, cookie: ck, origin: 'https://evil.example' })).status, 403);
    assert.equal((await call('/v1/dates', { method: 'POST', body: { path: d2.path }, cookie: ck, origin: null })).status, 403);
  });

  test('opening a date page unlocks it; made-up addresses are refused', async () => {
    assert.equal((await call('/v1/dates', { method: 'POST', body: { path: d2.path }, cookie: ck })).data.date.n, d2.n);
    assert.equal((await call('/v1/dates', { method: 'POST', body: { path: '/dn/2-guess/' }, cookie: ck })).status, 404);
    const me = await call('/v1/me', { cookie: ck });
    assert.deepEqual(me.data.dates.map((d: any) => d.n), [d1.n, d2.n]);
  });

  test('story, ticks and photo are kept per date; locked dates refuse', async () => {
    const s = await call(`/v1/dates/${d1.n}/story`, { method: 'PUT', body: { title: 'Best night', story: 'We laughed a lot.' }, cookie: ck });
    assert.equal(s.data.date.story, 'We laughed a lot.');
    assert.equal((await call(`/v1/dates/${d1.n}/state`, { method: 'PUT', body: { state: { c1: [true, false] } }, cookie: ck })).status, 200);
    assert.deepEqual((await call(`/v1/dates/${d1.n}`, { cookie: ck })).data.state, { c1: [true, false] });
    assert.equal((await call(`/v1/dates/${en[5].n}/story`, { method: 'PUT', body: { story: 'x' }, cookie: ck })).status, 404);
    assert.equal((await call(`/v1/dates/${d1.n}/photo`, { method: 'PUT', raw: Buffer.from('not an image'), cookie: ck })).status, 415);
    const up = await call(`/v1/dates/${d1.n}/photo`, { method: 'PUT', raw: jpg, cookie: ck });
    assert.equal(up.status, 200); assert.match(up.data.date.photo_url, /^\/v1\/photos\/\d+\/.+\.jpg$/);
    const img = await call(up.data.date.photo_url, { cookie: ck });
    assert.equal(img.status, 200); assert.equal(img.ct, 'image/jpeg'); assert.ok((img.data as Buffer).equals(jpg));
    assert.equal((await call(up.data.date.photo_url)).status, 401);   // not without the cookie
  });

  test('German pages (kiwiboxx.de) unlock too and keep their German title', async () => {
    const de = dates.find((d: any) => d.lang === 'de' && d.n === 7);
    const r = await call('/v1/dates', { method: 'POST', body: { path: de.path }, cookie: ck });
    assert.equal(r.data.date.path, de.path); assert.equal(r.data.date.title, de.title);
  });

  test('another couple cannot see the photo', async () => {
    const other = await call('/v1/register', { method: 'POST', body: { name: 'Bo', email: 'bo@example.com', password: 'longenough', privacy: true, paths: [d1.path] } });
    const mine = (await call('/v1/me', { cookie: ck })).data.dates[0].photo_url;
    assert.equal((await call(mine, { cookie: other.cookie })).status, 404);
  });

  test('logout, wrong password, login again on another phone', async () => {
    assert.equal((await call('/v1/logout', { method: 'POST', body: {}, cookie: ck })).status, 200);
    assert.equal((await call('/v1/me', { cookie: ck })).data.user, null);
    assert.equal((await call('/v1/login', { method: 'POST', body: { email: 'ana@example.com', password: 'wrongwrong' } })).status, 401);
    const r = await call('/v1/login', { method: 'POST', body: { email: 'ana@example.com', password: 'longenough', paths: [en[2].path] } });
    assert.equal(r.status, 200); ck = r.cookie;
    assert.equal(r.data.dates.length, 4);
  });

  test('forgot password says it is not switched on without a mail webhook', async () => {
    assert.equal((await call('/v1/password/forgot', { method: 'POST', body: { email: 'ana@example.com' } })).status, 503);
  });

  test('deleting the account needs the password and removes everything', async () => {
    assert.equal((await call('/v1/me', { method: 'DELETE', body: { password: 'nope' }, cookie: ck })).status, 401);
    assert.equal((await call('/v1/me', { method: 'DELETE', body: { password: 'longenough' }, cookie: ck })).status, 200);
    const n = await pool.query(`SELECT count(*)::int c FROM users WHERE email = 'ana@example.com'`);
    assert.equal(n.rows[0].c, 0);
  });
}
