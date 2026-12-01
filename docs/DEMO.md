# QorePass — 3-minute demo video script

Target length **~3:00**. Record at **1920×1080**, dark UI, with header **LIVE**
badge and QoreX on **qorechain-diana**.

---

## 1. Hook (0:00–0:15, ~15s)

**On screen:** Home `/` — hero “Prove you're ready before Q-Day.”

**Say:** “QorePass is a quantum-readiness passport on QoreChain testnet. It scans
what your account exposes on-chain today, wraps it in a compact hybrid-signed claim,
and lets anyone verify that claim from a transaction hash alone.”

---

## 2. Scan (0:15–1:00, ~45s)

**On screen:** `/scan` — paste `qor104gaa3jgq3fe4h6xl0hgk9fpu934lzw6wu64q2` (or connect QoreX).

**Say:** “Scan reads live REST data through our dev proxy — funding, whether a
post-quantum key is registered, ML-DSA-87, and proof of possession. You get a score,
a grade, and plain-language checks. Nothing is trusted off-chain except what the
chain returns.”

**Action:** Run scan; briefly highlight score, grade, and one passing PQC check.

---

## 3. Mint with QoreX (1:00–1:45, ~45s)

**On screen:** `/mint` — Connect QoreX → prepared memo & hash → **Sign with QoreX**.

**Say:** “Mint prepares a passport payload and a memo under 256 bytes. QoreX adds
the hybrid ML-DSA layer and broadcasts a small self-transfer. That transaction hash
is the portable passport.”

**Action:** Approve in QoreX; show success tx hash; open passport page link.

---

## 4. Verify (1:45–2:15, ~30s)

**On screen:** `/verify/<txHash>` or Verify tab.

**Say:** “Anyone can verify from the hash alone: we parse the memo, recompute the
SHAKE-256 digest, and optionally compare today’s chain state to what was claimed.
Valid means cryptographically consistent — not an independent guarantee forever.”

**Action:** Show VALID + `currentState` comparisons.

---

## 5. Attack Lab (2:15–2:45, ~30s)

**On screen:** `/attack-lab`.

**Say:** “Attack Lab is an educational simulation — harvest-now-decrypt-later and
why hybrid migration matters. It is labeled as simulation, not a live exploit.”

**Action:** Run one interactive step; emphasize disclaimer text on screen.

---

## 6. Close (2:45–3:00, ~15s)

**On screen:** Home or GitHub README — kits: `@qorechain/sdk`, `@qorechain/pqc`, QoreX.

**Say:** “QorePass is MIT-licensed, open source, and built for the Quantum Pass
bounty. Links to repo, explorer tx, and docs are on the project page. Build before
Q-Day.”

---

## B-roll checklist

- [ ] QoreX network set to **testnet / qorechain-diana**
- [ ] `.env` has `VITE_USE_MOCKS=false`
- [ ] Explorer: [hybrid tx D77DA7F6…](https://explore.qore.network/tx/D77DA7F6AD34AF57C6F82B5F9B829A8792FCF3EF597F845B03052A3ABA804902)
- [ ] Optional: terminal `npm test` green flash