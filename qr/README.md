# QR short links: go.thekiwiboxx.com/<code>

`redirects.csv` decides where each printed short link goes. Edit it and push to `main`: the server picks it up
within ~2 minutes.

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

## Germany: go.kiwiboxx.de/<code> (since 9 Dec 2026)

German QR codes use their own table, `redirects-de.csv`, with the same format. A `url` that starts with `/` is a path
on **kiwiboxx.de** (`/dn/5-abc123/` → https://kiwiboxx.de/dn/5-abc123/). Unknown codes go to https://kiwiboxx.de/dn/,
`go.kiwiboxx.de/` itself to the German home page. The Logivault Linux server reads the table within ~2 minutes of a
push to `main` (if Caddy refuses a new table, the old one stays live). Printed German codes stay in the table for good.
QR images: `python3 tools/make_qr.py <from> <to> --ecc H --upper` with the go.kiwiboxx.de address (see the tool's help).
