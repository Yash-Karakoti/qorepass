# QorePass

**Prove you're ready before Q-Day.** QorePass is a quantum-readiness passport for
[ QoreChain](https://docs.qorechain.io) **testnet** (`qorechain-diana`, EVM chain
id **9800**). It scans on-chain signals for an account, builds a compact signed
claim, and lets anyone verify that claim later from the transaction hash alone.

TypeScript (strict), [MIT](LICENSE). Chain logic lives in `src/core` and is
called from the browser through `src/lib/api.ts` — **no separate backend**.

---

## Why it matters

Harvest-now-decrypt-later attacks mean today’s classical signatures may not protect
data once cryptographically relevant quantum computers exist. QoreChain’s native
lane supports **hybrid signatures**: classical **secp256k1** plus post-quantum
**ML-DSA-87** (FIPS 204). QorePass makes that readiness **measurable** (scan),
**portable** (on-chain memo under 256 bytes), and **verifiable** (tx hash only).

---

## Screenshots

Screenshots from the production build (`npm run preview`, mock-free styling). Re-capture
after UI changes if needed.

| Screen | File (add your capture) |
| ------ | ----------------------- |
| Home | `docs/screenshots/home.png` |
| Readiness scan | `docs/screenshots/scan.png` |
| Mint / QoreX signing | `docs/screenshots/mint.png` |
| Verify passport | `docs/screenshots/verify.png` |
| Attack Lab | `docs/screenshots/attack-lab.png` |

```markdown
![QorePass home](docs/screenshots/home.png)
![Readiness scan](docs/screenshots/scan.png)
![Mint with QoreX](docs/screenshots/mint.png)
![Verify](docs/screenshots/verify.png)
![Attack Lab](docs/screenshots/attack-lab.png)
```

---

## Architecture

```text
Browser (TanStack Start SPA)
  ├── src/routes/*          UI: scan, mint, verify, passport, attack-lab
  ├── src/lib/api.ts        Live vs mock switch (VITE_USE_MOCKS)
  ├── src/lib/wallet.ts     QoreX window.qorex.native (or mock mode)
  └── src/core/*            Scan, passport hash, verify (no HTTP server)

Dev:  /lcd  →  Vite proxy  →  QORE_REST_PROXY_TARGET (testnet REST)
Prod: static host rewrites /lcd → api-testnet.qore.host (vercel.json / netlify.toml)
```

| Layer | Role |
| ----- | ---- |
| `src/core` | Weighted scan, SHAKE-256 passport, memo encoding, tx verify |
| `src/lib/api-live.ts` | Wraps core for pages (`scanAddress`, `verifyTx`, …) |
| `src/lib/mock.ts` | Fixtures when `VITE_USE_MOCKS=true` |
| `scripts/hybrid-demo.ts` | Node-only hybrid mint proof (optional CLI) |

Programmatic contract: [docs/API.md](docs/API.md).

---

## QoreChain kits & integrations

| Kit / integration | Declared in `package.json` | Used in |
| ----------------- | -------------------------- | ------- |
| **[@qorechain/sdk](https://www.npmjs.com/package/@qorechain/sdk)** | `dependencies` | `src/core/*`, `src/lib/validation.ts`, `scripts/*` — REST/RPC, txs, PQC registration, bech32 |
| **[@qorechain/pqc](https://www.npmjs.com/package/@qorechain/pqc)** | `dependencies` | `src/core/passport.ts` — SHAKE-256 passport hash |
| **[QoreX](https://docs.qorechain.io/qorex/dapp-integration/)** (wallet) | Browser extension (not an npm package) | `src/lib/wallet.ts`, `src/lib/qorex-provider.ts` — `enable`, `getKey`, `signAndBroadcast` on `qorechain-diana` |
| **cosmjs-types** | `dependencies` | `src/lib/wallet.ts` — encode `MsgSend` for QoreX broadcast |
| **zod** | `dependencies` | `src/lib/validation.ts` — address + tx hash parsing |

---

## Prerequisites

- **Node.js ≥ 20**
- **QoreX** ([Chrome extension](https://chromewebstore.google.com/detail/qorex/cflpnggbnnifibblifgbeobogdpfjpcg)) for mint signing in live mode
- Testnet endpoints (defaults in [.env.example](.env.example))

---

## Setup & run

```sh
git clone https://github.com/Yash-Karakoti/qorepass.git
cd qorepass
npm install
cp .env.example .env
# Edit .env: VITE_USE_MOCKS=false for live testnet; set DEMO_MNEMONIC only for scripts
npm run dev          # http://localhost:5173
```

| Command | Purpose |
| ------- | ------- |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit + API contract tests |
| `npm run build` | Production SPA (`dist/client/`) |
| `npm run preview` | Preview build (includes `/lcd` proxy) |
| `npm run lint` | ESLint |
| `npm run demo:keygen` | Print throwaway testnet mnemonic + address (stdout only) |
| `npm run demo:hybrid` | Hybrid self-transfer + passport memo via SDK (Node) |

### Environment variables

| Variable | Used by | Purpose |
| -------- | ------- | ------- |
| `VITE_USE_MOCKS` | Browser | `false` (default) = live chain + QoreX; `true` = fixtures |
| `VITE_QORE_REST_URL` | Browser | REST base (`/lcd` → proxy) |
| `QORE_REST_PROXY_TARGET` | Vite dev/preview | Upstream REST for `/lcd` |
| `VITE_QORE_EVM_RPC_URL` | Browser | EVM JSON-RPC |
| `QORE_REST_URL` | Node scripts | Direct REST |
| `QORE_RPC_URL` | Node scripts | Comet RPC for signing |
| `DEMO_MNEMONIC` | Node scripts only | Testnet mnemonic — **never** `VITE_` |

---

## On-chain proof (testnet)

| Field | Value |
| ----- | ----- |
| Network | `qorechain-diana` (EVM **9800**) |
| Demo account | [`qor104gaa3jgq3fe4h6xl0hgk9fpu934lzw6wu64q2`](https://explore.qore.network/address/qor104gaa3jgq3fe4h6xl0hgk9fpu934lzw6wu64q2) |
| Hybrid passport tx | [`D77DA7F6AD34AF57C6F82B5F9B829A8792FCF3EF597F845B03052A3ABA804902`](https://explore.qore.network/tx/D77DA7F6AD34AF57C6F82B5F9B829A8792FCF3EF597F845B03052A3ABA804902) |
| Signature tier | Hybrid **secp256k1 + ML-DSA-87** (`pqc_layer_count: 1`) |
| Memo (this tx) | `qorepass:v1:100:A:15:1796158230:5927875569ec7e993c6919cd800bb24c92ca6c7fa5ae3570eab25496cde6962e` |
| Memo format | `qorepass:v1:<score>:<grade>:<bitmask>:<unixTime>:<hexhash>` |

**Quick verify in the app:** `/verify/D77DA7F6AD34AF57C6F82B5F9B829A8792FCF3EF597F845B03052A3ABA804902`

---

## How to verify a passport

1. Open **Verify** (or `/verify/<txHash>`).
2. Paste the **64-character hex** transaction hash (upper or lower case; `0x` optional).
3. The app loads the tx on testnet, parses the **QorePass memo**, recomputes the
   **SHAKE-256** hash, and compares **claimed checks** to **current chain state**
   (funding, PQC registration, ML-DSA-87, possession).
4. **VALID** means the memo is internally consistent and was signed by the claimed
   account — not that conditions still hold today; read `currentState.allMatch`.

CLI alternative: `npm run demo:hybrid` documents the same memo rules; see
[AI_USAGE.md](AI_USAGE.md) for build notes.

---

## Production hosting

The public REST API has **no CORS**. Ship `dist/client/` behind rewrites:

- **Vercel** — [vercel.json](vercel.json)
- **Netlify** — [netlify.toml](netlify.toml)

Set `VITE_QORE_REST_URL=/lcd` in the deploy environment.

---

## Repo map

| Path | Purpose |
| ---- | ------- |
| `src/core/` | Chain engine |
| `src/lib/api.ts` | Public API façade |
| `docs/API.md` | Function reference |
| `docs/DEMO.md` | 3-minute demo video script |
| `docs/SUBMISSION.md` | Bounty checklist + on-chain proof summary |
| `AI_USAGE.md` | AI tooling disclosure (fest requirement) |
| `LICENSE` | MIT |

---

## Links

- [QoreChain docs](https://docs.qorechain.io)
- [Build on QoreChain](https://build.qorechain.io)
- [QoreX dApp integration](https://docs.qorechain.io/qorex/dapp-integration/)