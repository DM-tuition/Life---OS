# Life OS — claude.ai artifact build

The same app as the Vercel site, built as a claude.ai artifact (16 Dec 2026).
Live: https://claude.ai/artifact/BLCfA11U6Hp3Jae1mX91HL · slug `53a9b3df-d080-4a18-8780-d232164853d3`

## What differs from the root app
- `src/artifact-sync.js` replaces Supabase: each `lifeos:` localStorage key is one document in
  the artifact db collection `state` (`{ v: raw string, t: ISO }`), newest `t` wins per key.
- db collection `plan`: vault-plan entries Claude can write with `db_write` (no deploy). Each doc
  is one entry (same shape as `src/vault-plan.js`), optional `n` for order. Applied once per device.
- `src/shim.js`: in-memory localStorage if the frame refuses it; two-tap confirm banner
  (the artifact frame ignores `window.confirm`).
- Backup copies to the clipboard (downloads are blocked); restore from file still works.
- No auto-update fetch; remote data changes remount the app when idle (`main.jsx`).
- db rules: owner-only read and write. `desktop` declared: an installed desktop app gets `icon.png` via `dock.setIcon` (main.jsx).

## Rebuild and publish
Copy `artifact/src/*`, `index.html` and `vite.config.js` over a scratch copy of the repo root
(it uses the root `src/vault-plan.js`), `npm ci && npx vite build`, then publish
`dist/index.html` and `dist/assets/app.js` to the slug above with publish_files.
`src/LifeOS.jsx` here is a fork of the root one: re-apply these patches when the root app changes.
