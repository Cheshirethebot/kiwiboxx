# Our dates API (api.thekiwiboxx.com)

Accounts for the Date Night pages: a couple registers (name, email, optional phone, password), every date page they
open is saved as "unlocked", and per date they can keep their own photo, a "How it went" story and their ticks.
The pages in `public/` call it from the browser (`public/assets/account.js`); everything else on the site stays static.

**Portable by design.** The whole service is this folder + a Postgres database + a photo folder + `.env`.
To move it: copy the database (`pg_dump`/`pg_restore`), the photo folder and `.env` to the new place, run the
container there, and point `api.thekiwiboxx.com` at it (or change `API` in `public/assets/account.js`).

| Setting | What it is |
|---|---|
| `DATABASE_URL` | Its own Postgres database and login (nothing else lives there) |
| `PHOTO_DIR` | Folder for uploaded photos, one sub-folder per account |
| `ALLOWED_ORIGINS` | Pages allowed to use it (cookies + changes are refused from anywhere else) |
| `SITE_URL` | Used in the password-reset link |
| `MAIL_WEBHOOK_URL`, `MAIL_WEBHOOK_SECRET` | Optional: where forgot-password emails are handed over (an n8n webhook). Unset = reset by email is off |

**What it keeps** (see `migrations/`): users (name, email, phone, password hash, newsletter yes/no, when they accepted the
privacy notice), sessions (only a hash of the cookie), unlocked dates with story, ticks and photo file name, reset links (1 hour).
Passwords: scrypt. Cookie: `kb_session`, HttpOnly, Secure, SameSite=Lax. Deleting the account removes its rows and photos.

**Which dates exist** comes from `dates.json` (made by `python3 tools/make_dates_manifest.py` from `public/dn/`):
only those addresses can be unlocked. Run it again after adding a date page and redeploy.

**Endpoints** (JSON): `POST /v1/register`, `POST /v1/login`, `POST /v1/logout`, `POST /v1/password/forgot`,
`POST /v1/password/reset`, `GET|PATCH|DELETE /v1/me`, `POST /v1/dates` (unlock), `GET /v1/dates/:n`,
`PUT /v1/dates/:n/story`, `PUT /v1/dates/:n/state`, `PUT|DELETE /v1/dates/:n/photo` (raw image body, max 4 MB),
`GET /v1/photos/:n/:file`, `GET /health`.

**Run locally**: `npm install`, then `DATABASE_URL=... COOKIE_SECURE=0 ALLOWED_ORIGINS=http://localhost:8080 npm start`.
**Tests**: `TEST_DATABASE_URL=postgres://.../a_throwaway_db npm test` (drops and recreates its tables).
Node 22.18+ runs the TypeScript directly (type stripping): only erasable syntax, local imports end in `.ts`.
