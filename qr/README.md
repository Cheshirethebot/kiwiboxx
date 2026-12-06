# QR short links: go.thekiwiboxx.com/<code>

`redirects.csv` decides where each printed short link goes. Edit it and push to `main`: the server picks it up
within ~2 minutes (same as the website).

```
code,url
dn1,/dn/1-abc123/
dn2,https://thekiwiboxx.com/dn/2-def456/
```

- **code**: letters, digits, `-` or `_`, starting with a letter or digit, up to 64 characters. Case does not matter
  (`DN1` = `dn1`); a trailing slash is fine.
- **url**: a path on thekiwiboxx.com (`/dn/1-abc123/`) or a full `https://` address. No spaces, quotes or `{ }`.
- Unknown codes go to https://thekiwiboxx.com/dn/; `go.thekiwiboxx.com/` itself goes to the home page.
- Redirects are temporary (302), so a code can be pointed somewhere else at any time. Printed codes must stay in
  the table for good.
- A bad row is skipped (the other rows still work). If Caddy refuses the whole table, the previous one stays live.
- The `test` row (→ home page) was used to check the setup; delete it whenever you like.

## Scan counter

Each scan is logged without IP address, browser or any other visitor data: only time, code and result.
Counts per code (total, last 7 days, last 30 days, last scan day) are at the private address the owner sent you
(`https://go.thekiwiboxx.com/_stats-….json`, updated every 2 minutes). Codes are counted from the day the counter
started (6 Dec 2026).
