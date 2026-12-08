// All settings come from the environment (or ENV_FILE), so the service moves by copying .env, the database and PHOTO_DIR.
import { readFileSync } from 'node:fs';

const file = process.env.ENV_FILE;
if (file) {
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const env = (k: string, d = '') => (process.env[k] ?? d).trim();

export const config = {
  host: env('HOST', '0.0.0.0'),
  port: Number(env('PORT', '3300')),
  databaseUrl: env('DATABASE_URL'),
  photoDir: env('PHOTO_DIR', './photos'),
  // Pages allowed to call the API with the visitor's cookie (comma separated), e.g. https://thekiwiboxx.com
  origins: env('ALLOWED_ORIGINS', 'https://thekiwiboxx.com,https://www.thekiwiboxx.com').split(',').map(s => s.trim()).filter(Boolean),
  siteUrl: env('SITE_URL', 'https://thekiwiboxx.com'),
  cookieSecure: env('COOKIE_SECURE', '1') !== '0',
  trustProxy: env('TRUST_PROXY', '1') !== '0',
  sessionDays: Number(env('SESSION_DAYS', '365')),
  // Optional: forgot-password mails are handed to this webhook (n8n) as JSON {to, name, subject, text, html, link}.
  mailWebhookUrl: env('MAIL_WEBHOOK_URL'),
  mailWebhookSecret: env('MAIL_WEBHOOK_SECRET'),
};
if (!config.databaseUrl) throw new Error('DATABASE_URL is not set');
