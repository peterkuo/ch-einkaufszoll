# `ch-einkaufszoll` — Workspace Instructions

- Switzerland 2026 Cross-Border Shopping (*Reiseverkehr / Einkaufstourismus*) Duty-Free Allowance (`CHF 150`) & Swiss Import VAT (`8.1%` / `2.6%`) + `QuickZoll` *Freimengen* Calculator (`M10`, `calculator-kit v1.1.0`).
- Read [docs/LAW-SPEC.md](docs/LAW-SPEC.md) and [docs/HANDOFF.md](docs/HANDOFF.md) before modifying calculation rules.
- Keep `tools/calculator-kit/descriptor.json` and `calc-descriptor.js` byte-aligned; all monetary arithmetic must remain exact `BigInt` Rappen / milli-units (zero IEEE-754 floats).
- After edits, run `node tools/offline.mjs`, `node --test tools/verify.mjs`, and `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs ch-einkaufszoll --smoke --require-law-spec`.
