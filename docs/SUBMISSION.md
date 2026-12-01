# Quantum Pass bounty — submission packet

## Repository

- **GitHub:** https://github.com/Yash-Karakoti/qorepass
- **License:** MIT (`LICENSE`, `package.json`)
- **AI disclosure:** [AI_USAGE.md](../AI_USAGE.md)

## Kits (detectable in repo)

| Kit | Location |
| --- | -------- |
| `@qorechain/sdk` | `package.json` → `src/core/*`, `scripts/*` |
| `@qorechain/pqc` | `package.json` → `src/core/passport.ts` |
| QoreX | `src/lib/wallet.ts`, `src/lib/qorex-provider.ts` |
| `cosmjs-types` | `src/lib/wallet.ts` (MsgSend encode) |

## On-chain proof (testnet)

| | |
| --- | --- |
| Chain | `qorechain-diana` |
| Account | `qor104gaa3jgq3fe4h6xl0hgk9fpu934lzw6wu64q2` |
| Hybrid passport tx | `D77DA7F6AD34AF57C6F82B5F9B829A8792FCF3EF597F845B03052A3ABA804902` |
| Explorer | https://explore.qore.network/tx/D77DA7F6AD34AF57C6F82B5F9B829A8792FCF3EF597F845B03052A3ABA804902 |
| Verify path | `/verify/D77DA7F6AD34AF57C6F82B5F9B829A8792FCF3EF597F845B03052A3ABA804902` |

## Demo assets

- **Screenshots:** [docs/screenshots/](screenshots/)
- **Video script:** [DEMO.md](DEMO.md)
- **API contract:** [API.md](API.md)

## Deploy (live demo URL for build.qorechain.io)

```sh
npm ci
cp .env.example .env   # keep VITE_USE_MOCKS=false
npm run build
```

Ship `dist/client/` with `/lcd` → `https://api-testnet.qore.host` (see `vercel.json` / `netlify.toml`).

**Vercel:** repo `vercel.json` sets `outputDirectory: dist/client` and `framework: null` — do not use the TanStack Start SSR preset (it 404s). Env: `VITE_USE_MOCKS=false`, `VITE_QORE_REST_URL=/lcd`.

Suggested env on host: `VITE_USE_MOCKS=false`, `VITE_QORE_REST_URL=/lcd`.

## Quality gates (last run)

```sh
npm run lint   # 0 errors
npm test       # 14 tests
npm run build  # dist/client + prerender
```

## build.qorechain.io form (checklist)

- [x] Open-source repo with README + MIT
- [x] Uses `@qorechain/sdk`, `@qorechain/pqc`, QoreX integration documented
- [x] Hybrid tx on Diana with passport memo
- [x] Verify flow from tx hash only
- [ ] **Live demo URL** (deploy `dist/client/`)
- [ ] **~3 min demo video** (script in `docs/DEMO.md`)
- [ ] Project page links: repo, explorer tx, demo URL, video