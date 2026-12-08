-- Our dates: accounts, the dates each couple unlocked, their photo, story and ticks.
CREATE TABLE users (
  id            bigserial PRIMARY KEY,
  email         text NOT NULL,
  name          text NOT NULL,
  phone         text,
  pass_hash     text NOT NULL,
  news_ok       boolean NOT NULL DEFAULT false,   -- asked separately, never pre-ticked
  privacy_ok_at timestamptz NOT NULL,             -- when they accepted the privacy notice
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);
CREATE UNIQUE INDEX users_email ON users (lower(email));

CREATE TABLE sessions (
  token_hash bytea PRIMARY KEY,                    -- sha256 of the cookie value; the value itself is never stored
  user_id    bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_seen  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user ON sessions (user_id);

CREATE TABLE user_dates (
  user_id     bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  n           int    NOT NULL,                     -- date number in the book
  path        text   NOT NULL,                     -- /dn/<n>-<code>/ (checked against dates.json)
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  story_title text,
  story       text,
  story_at    timestamptz,
  state       jsonb,                               -- the page's ticks and progress (same JSON as on the phone)
  state_at    timestamptz,
  photo_key   text,                                -- file name in PHOTO_DIR/<user_id>/
  photo_at    timestamptz,
  PRIMARY KEY (user_id, n)
);

CREATE TABLE password_resets (
  token_hash bytea PRIMARY KEY,
  user_id    bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);

