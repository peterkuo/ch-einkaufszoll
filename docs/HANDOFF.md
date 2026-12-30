# HANDOFF — `ch-einkaufszoll`

- **App**: `ch-einkaufszoll` — Switzerland 2026 Cross-Border Shopping Duty & Swiss VAT Calculator (`M10`, `calculator-kit v1.1.0`, Bilingual `de-CH` + `en`)
- **Primary Law Spec**: [docs/LAW-SPEC.md](LAW-SPEC.md) (`R0-VERIFIED`, Codex R0 session `01a2c800-3ecf-7331-92e8-02ff43125216`)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`confirmed`)
- **Oracles**: [tools/oracles/index.json](../tools/oracles/index.json) (32 independent hand-calculated cases covering CHF 150 cliff, CHF 5.00 vs 5.01 Bagatellgrenze, BAZG multi-person cases, QuickZoll 2026-06-02 `0.1 kg` / `0.1 L` ceiling rounding, meat `>10 kg` tier, age 17+ rule, and mixed tobacco proportional quotas)
- **Status**: Built and verified locally; pending final review & commit.

## Codex R3 Final Verdict
- Verdict: **PASS (100/100)** — 0 P0 / 0 P1 / 0 P2
- Session: `01a2c800-3ecf-7331-92e8-02ff43125216`
- Status: Local commit complete, registered in catalog, lock released; queued for GH Publisher.

