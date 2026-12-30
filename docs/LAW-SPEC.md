# LAW-SPEC — `ch-einkaufszoll` (`Switzerland` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ch-einkaufszoll`
- **Primary Model / Region**: `M10` (L1/L2) · `CH` (`timeZone`: `Europe/Zurich`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates Swiss **in-person cross-border traveler shopping (*Reiseverkehr / Einkaufstourismus*)** import VAT (*Einfuhrsteuer*) and agricultural / alcohol / tobacco excess-quantity customs duties (*Zollabgaben für Mehrmengen*) under `SR 641.204 Art. 1 lit. c & d` and `Art. 2 Abs. 1–3` (Wertfreigrenze CHF 150, effective `2025-01-01`, in force `2026`), `MWSTG` (`SR 641.20 Art. 25, Art. 53, Art. 54, Art. 55`, VAT rates `8.1%` / `2.6%`, effective `2024-01-01`, in force `2026`), `ZV` (`SR 631.01 Art. 65` duty-free quantity allowances), `ZV-EFD` (`SR 631.011 Anhang 1` traveler flat tariff rates), and BAZG `QuickZoll` Terms (`2026-06-02` update introducing dual-rate `8.1%` / `2.6%` splitting and `0.1 kg` / `0.1 L` ceiling quantity rounding). Explicitly distinct from postal/courier e-commerce imports (`ch-paket-zoll`).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `ch-reiseverkehr-einkaufszoll-2026` (`v2026.06.02`, in-force `2026-01-01`–`2026-12-31`, `SR 641.204 Art. 1 lit. c–d & Art. 2 Abs. 1–3`, `MWSTG Art. 25, 53, 54, 55`, `ZG Art. 16 Abs. 2`, `ZV SR 631.01 Art. 65`, `ZV-EFD SR 631.011 Anhang 1`, `QuickZoll` Terms `2026-06-02`):
    - **CHF 150.00 Value-Free Allowance (*Wertfreigrenze*, `SR 641.204 Art. 1 lit. c & Art. 2 Abs. 1–3`, eff. `2025-01-01`)**: Halved from CHF 300 to **CHF 150.00 per person per calendar day** (applies to all travelers, including children) for private-use or gift goods. Evaluated on the **net value** of all imported goods (excluding foreign VAT if shown separately on receipt/invoice; QuickZoll converts foreign currency using the prior-business-day FX selling rate).
    - **Cliff Rule & Multi-Person Joint Declaration (`BAZG Anwendungsbeispiele`)**:
      - **Indivisible single items `> CHF 150.00`** (*Einzelgegenstände > CHF 150*): **Always 100% VAT-taxable** regardless of group size (`N`); cannot be split across multiple travelers.
      - **Combinable goods** (all individual items `≤ CHF 150.00`):
        - If `singleItemsOver150Total === 0` and `combinableTotal ≤ N × CHF 150.00`: **0% Swiss VAT** on all goods.
        - If `singleItemsOver150Total === 0` and `combinableTotal > N × CHF 150.00`: `(N - 1)` travelers claim their CHF 150.00 allowance (`(N - 1) × CHF 150.00` tax-free); the `N`th traveler exceeds CHF 150.00 and pays VAT on **all remaining value** (`combinableTotal - (N - 1) × CHF 150.00`). For `N = 1`, `(1 - 1) × 150 = 0`, so the **entire total** is taxed.
        - If `singleItemsOver150Total > 0`: One traveler carries the indivisible item(s) (`> CHF 150.00`, already over the cliff); the other `(N - 1)` travelers may still claim up to `(N - 1) × CHF 150.00` tax-free on combinable goods (`taxableCombinable = max(0, combinableTotal - (N - 1) × CHF 150.00)`).
    - **2026 Swiss Import VAT Rates (`MWSTG Art. 25 & Art. 55`, eff. `2024-01-01`, in force `2026`)**:
      - **Standard rate (*Normalsatz*)**: **`8.1%`** (clothing, electronics, household goods, cosmetics, alcohol, tobacco, vehicle repairs/service abroad).
      - **Reduced rate (*Reduzierter Satz*)**: **`2.6%`** (foodstuffs/groceries, non-alcoholic beverages `≤ 0.5% ABV`, books, newspapers/magazines, medicines). Dual-rate digital splitting in the `QuickZoll` app took effect on **`2026-06-02`** (previously `QuickZoll` only offered flat `8.1%`, while manned border posts always applied both statutory rates).
    - **CHF 5.00 De Minimis VAT Exemption (*Bagatellgrenze*, `SR 641.204 Art. 1 lit. d`)**: If total calculated Swiss import VAT **per assessment decision (*je Veranlagungsverfügung*)** is **`≤ CHF 5.00`**, import VAT is **not collected (`CHF 0.00`)**.
    - **2024–2026 Industrial Tariff Abolition & Sensitive-Goods Quantity Allowances (*Freimengen*, `ZV SR 631.01 Art. 65` & `ZV-EFD SR 631.011 Anhang 1`)**:
      - Industrial goods & non-sensitive foodstuffs: **`CHF 0.00` customs duty** (industrial tariff abolition eff. `2024-01-01`).
      - **QuickZoll Mandatory Quantity Ceiling Rounding (`QuickZoll Terms 2026-06-02, p. 1`)**: For all **weight/volume-based** sensitive categories (**Meat, Butter/Cream, Edible Oils/Fats, Alcohol ≤18% ABV, Alcohol >18% ABV** — NOT piece-counted tobacco), dutiable quantities are rounded **UP to the next `100 g` (`0.1 kg`) or `0.1 L`** (`ceil(milliQty / 100) * 100`) before computing excess duty!
      - **All travelers (incl. children)** per person per day:
        - **Meat & meat preparations** (gross weight; excl. wild game, fish, crustaceans, molluscs; prepared dishes with **`> 20%` by weight** of meat, sausage, or blood count their **entire product weight**): **`1 kg`** free; excess **`≤ 10 kg/person`** at **`CHF 17.00 / kg`**, excess **`> 10 kg/person`** at **`CHF 23.00 / kg`**.
        - **Butter & cream (`≥ 15%` fat)**: **`1 kg` or `1 L`** free; excess **`CHF 16.00 / kg or L`**.
        - **Edible oils, fats & margarine**: **`5 kg` or `5 L`** free; excess **`CHF 2.00 / kg or L`**.
      - **Travelers aged 17+ ONLY** per person per day:
        - **Alcohol `≤ 18% ABV`** (wine, beer, `> 0.5% ABV`): **`5 L`** free; excess **`CHF 2.00 / L`**.
        - **Alcohol `> 18% ABV`** (spirits, liqueurs): **`1 L`** free; excess **`CHF 15.00 / L`**.
        - **Tobacco products** (proportional shared quota across sub-types, `ZV Art. 65`): **`250 pcs`** cigarettes/cigars/heated tobacco/nicotine pods (excess **`CHF 0.25 / pc`**) OR **`250 g`** other tobacco (excess **`CHF 0.10 / g`**) OR **`250 mL`** nicotine e-liquid (excess **`CHF 0.25 / mL`**) OR **`25 pcs`** disposable e-cigarettes (excess **`CHF 2.50 / pc`**).
    - **Two-Stage Valuation & Customs Duties in VAT Base (`MWSTG Art. 54 Abs. 3 lit. a`, BAZG `R-69-02` & `R-69-03`)**:
      - Stage 1: Evaluate the `CHF 150.00` Wertfreigrenze on **net goods value only** (Swiss customs duties do NOT trigger the CHF 150 threshold).
      - Stage 2: Only when VAT is triggered (`Wertfreigrenze` exceeded or indivisible item `> CHF 150`), add Swiss customs duties owed on excess *Freimengen* to the VAT assessment base in their respective VAT-rate class (`2.6%` for meat/butter/oils; `8.1%` for alcohol/tobacco), then apply the `CHF 5.00` per-`Veranlagungsverfügung` de minimis check.
    - **Transparent Estimator Conventions (Non-Statutory Tie-Breaks)**:
      - **Amount rounding**: Exact `BigInt` Rappen (`CHF 0.01`, half-up) per rate class before summing and checking `≤ CHF 5.00` (transparent estimator convention; actual BAZG / QuickZoll internal rounding or manned-counter cash custom may differ by `±CHF 0.01–0.05`).
      - **Multi-person mixed-rate allowance allocation**: Applies `(N - 1) × CHF 150.00` tax-free allowance to `8.1%` combinable goods first (taxpayer-favorable legal allocation assuming travelers assign higher-rate items to tax-free travelers; official BAZG examples confirm multi-person deduction mechanics without mandating a single tie-break order).
      - **Mixed tobacco proportional quota allocation**: Allocates shared `A × 250` quota units greedily to highest duty-per-unit categories first (`CHF 0.25/u`: cigarettes/e-liquid/whole disposable vapes in indivisible `10u` blocks, then `CHF 0.10/u` loose tobacco — transparent taxpayer-favorable estimator convention; indivisible disposable vapes only consume whole `10u` quota blocks).
  - **Scope Exclusions**: Postal/courier online orders (`ch-paket-zoll`, where `CHF 150` Reiseverkehr Wertfreigrenze does NOT apply), commercial goods (*Handelswaren*, zero Wertfreigrenze), foreign VAT refund (*Ausfuhrschein / Tax-Free*) claim mechanics (foreign country's rules), vehicles/boats/aircraft, live animals & CITES-restricted wildlife/plants, prohibited/restricted goods (weapons, fireworks, narcotics, non-EU/EFTA animal products), personal effects (*persönliche Gebrauchsgegenstände*), travel provisions (*Reiseproviant*), and fuel in the vehicle's standard tank.
  - **Input Validation**: Refuse calculation on negative/non-numeric monetary values or quantities, `totalTravelers < 1` or non-integer, `adultTravelers17Plus < 0` or `adultTravelers17Plus > totalTravelers` or non-integer, `singleOver150* > 0 && singleOver150* <= 150.00` (items `≤ CHF 150.00` belong in combinable goods), or invalid calendar dates (`YYYY-MM-DD` validated via `Date.UTC`).
- **Review**: Independently researched from Swiss federal primary sources (`bazg.admin.ch`, `fedlex.admin.ch`, `estv.admin.ch`) + Codex R0 dual-audit (`01a2c800-3ecf-7331-92e8-02ff43125216`). All P0/P1/P2 findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Bundesamt für Zoll und Grenzsicherheit (BAZG) — *Mehrwertsteuer: Wertfreigrenze 150 Franken* (CHF 150 per person/day eff. `2025-01-01`, net value excl. foreign VAT, cliff rule, indivisible items `> CHF 150`, `8.1%` / `2.6%` rates) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/wertfreigrenze-mehrwertsteuer-einreise-150-franken |
| S2 | Bundesamt für Zoll und Grenzsicherheit (BAZG) — *Anwendungsbeispiele der Wertfreigrenze bei mehreren Personen* (Official 2-person and 3-person worked examples confirming taxable goods bases for combinable goods vs indivisible single items `> CHF 150`) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/anwendungsbeispiele-wertfreigrenze-mehrere-personen |
| S3 | Bundesamt für Zoll und Grenzsicherheit (BAZG) — *Freimengen: Lebensmittel, Alkohol und Tabak* (Official quantity allowances, >20% prepared-meat full-weight rule, excess flat duty rates for meat `1 kg / CHF 17 / CHF 23`, butter/cream `1 kg/L / CHF 16`, oils `5 kg/L / CHF 2`, alcohol `≤18% 5 L / CHF 2`, `>18% 1 L / CHF 15`, tobacco `250 pcs / 250 g / 250 mL / 25 disp.`, age 17+ rule) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/freimengen-lebensmittel-alkohol-tabak |
| S4 | Bundesamt für Zoll und Grenzsicherheit (BAZG) — *QuickZoll App* & *QuickZoll Nutzungsbedingungen (`2026-06-02`)* (p. 1: mandatory ceiling rounding of dutiable weights/volumes to next `100 g` / `0.1 L`; p. 2: prior-business-day FX selling rate; `2026-06-02` dual-rate `8.1%` / `2.6%` update) | `2026-06-02` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/dam/de/sd-web/wejaXT8U7hga/Quickzoll-nutzungsbedingungen%20Internet_d_20260602_MDe.pdf |
| S5 | Fedlex (`fedlex.admin.ch`) — **SR 641.204**, *Verordnung des EFD über die steuerbefreite Einfuhr von Gegenständen in kleinen Mengen, von unbedeutendem Wert oder mit geringfügigem Steuerbetrag* (**Art. 1 lit. c** & **Art. 2 Abs. 1–3** CHF 150 Wertfreigrenze eff. `2025-01-01`; **Art. 1 lit. d** CHF 5.00 per-`Veranlagungsverfügung` de minimis VAT exemption) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.fedlex.admin.ch/eli/cc/2014/231/de |
| S6 | Fedlex (`fedlex.admin.ch`) — **SR 641.20**, *Bundesgesetz über die Mehrwertsteuer (MWSTG)* (**Art. 25** & **Art. 55** `8.1%` / `2.6%` rates eff. `2024-01-01`; **Art. 53** import exemptions; **Art. 54 Abs. 1 & 3** import VAT assessment base incl. customs duties) & ESTV *MWST-Steuersätze* (https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz) | `2024-01-01` – `2026-12-31` | `in-force` | https://www.fedlex.admin.ch/eli/cc/2009/615/de |
| S7 | Fedlex (`fedlex.admin.ch`) — **SR 631.01**, *Zollverordnung (ZV)* **Art. 65** (duty-free traveler quantity allowances) & **SR 631.011**, *Zollverordnung des EFD (ZV-EFD)* **Anhang 1** (*Zolltarif für den Reiseverkehr*, https://www.fedlex.admin.ch/eli/cc/2007/251/de) | `2024-01-01` – `2026-12-31` | `in-force` | https://www.fedlex.admin.ch/eli/cc/2007/250/de |
| S8 | BAZG Administrative Directives — *R-69-02 Steuerbefreiungen (`2026-05-01`, §2.3–2.4)* & *R-69-03 Steuerbemessungsgrundlage* (https://www.bazg.admin.ch/dam/de/sd-web/mIvoM5CF7ydH/steuerbemessungsgrundlage-de.pdf) & Industrial Tariff Abolition (https://www.bazg.admin.ch/de/aufhebung-industriezolle-januar-2024) | `2024-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/dam/de/sd-web/uX3KrZEGUxVC/steuerbefreiungen-de.pdf |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

| Parameter | `2026` Statutory Value | Exact `BigInt` Rappen / Milli-Units | Statutory Basis |
|---|---|---|---|
| **Effective Window** | `2026-01-01` to `2026-12-31` | — | S1–S8 |
| **Wertfreigrenze (per person / day)** *(all ages incl. children)* | **`CHF 150.00`** *(halved from CHF 300 on `2025-01-01`)* | `15000n` | S1, S5 (`SR 641.204 Art. 1 lit. c, Art. 2 Abs. 1–3`) |
| **Swiss Standard VAT Rate (*Normalsatz*)** | **`8.1%`** *(eff. `2024-01-01`)* | `81n / 1000n` | S1, S6 (`MWSTG Art. 25, 55`) |
| **Swiss Reduced VAT Rate (*Reduzierter Satz*)** | **`2.6%`** *(foodstuffs, non-alc. drinks, books, meds)* | `26n / 1000n` | S1, S6 (`MWSTG Art. 25, 55`) |
| **Import VAT De Minimis (*Bagatellgrenze*)** | **`CHF 5.00`** *(waived if total VAT per `Veranlagungsverfügung` `≤ CHF 5.00`)* | `500n` | S5 (`SR 641.204 Art. 1 lit. d`), S8 |
| **Industrial Goods Customs Duty** | **`CHF 0.00`** *(abolished eff. `2024-01-01`)* | `0n` | S3, S8 |
| **QuickZoll Weight/Volume Ceiling Step** | **Ceil up to next `0.1 kg` (`100 g`) or `0.1 L`** *(weight/volume goods only; not piece-counted tobacco)* | `100n` milli-units | S4 (`QuickZoll Terms 2026-06-02, p. 1`) |
| **Meat & Meat Preparations** *(all ages; gross weight; >20% meat prepared meals = full weight)* | Free **`1 kg/pers`**; excess `≤10 kg/pers` **`CHF 17.00/kg`**; excess `>10 kg/pers` **`CHF 23.00/kg`** | `1700n / kg`, `2300n / kg` | S3, S7 (`ZV Art. 65`, `ZV-EFD Anhang 1`) |
| **Butter & Cream (`≥ 15%` fat)** *(all ages)* | Free **`1 kg or 1 L / pers`**; excess **`CHF 16.00 / kg or L`** | `1600n / unit` | S3, S7 |
| **Edible Oils, Fats & Margarine** *(all ages)* | Free **`5 kg or 5 L / pers`**; excess **`CHF 2.00 / kg or L`** | `200n / unit` | S3, S7 |
| **Alcohol `≤ 18% ABV`** *(age `17+` only; `>0.5% ABV`)* | Free **`5 L / adult (17+)`**; excess **`CHF 2.00 / L`** | `200n / L` | S3, S7 |
| **Alcohol `> 18% ABV` (Spirits)** *(age `17+` only)* | Free **`1 L / adult (17+)`**; excess **`CHF 15.00 / L`** | `1500n / L` | S3, S7 |
| **Tobacco — Cigarettes / Cigars / Heated / Pods** *(age `17+`)* | Free **`250 pcs / adult`**; excess **`CHF 0.25 / pc`** | `25n / pc` | S3, S7 |
| **Tobacco — Other (Rolling / Pipe)** *(age `17+`)* | Free **`250 g / adult`**; excess **`CHF 0.10 / g`** | `10n / g` | S3, S7 |
| **Tobacco — Nicotine E-Liquid / Disposable Vapes** *(age `17+`)* | Free **`250 mL`** (**`CHF 0.25/mL`**) or **`25 pcs`** (**`CHF 2.50/pc`**) *(proportional shared quota)* | `25n / mL`, `250n / pc` | S3, S7 |

### 3.2 Formula, Calculation Order & Exact BigInt Rational Rounding

All monetary arithmetic uses **exact `BigInt` integer Rappen** (`CHF 1.00 = 100n`) and **exact milli-units** (`1.000 kg/L = 1000n`) — zero IEEE-754 floats.

1. **Exact Rounding Primitives**:
   - **QuickZoll Weight/Volume Ceiling (`QuickZoll Terms 2026-06-02, p. 1`)**:
     - `ceilToDeciUnit(milliQty) = milliQty === 0n ? 0n : ((milliQty + 99n) / 100n) * 100n` (rounds any positive weight/volume UP to the next `100 g` / `0.1 L` before subtracting free allowance — note free allowances are whole integers `1 kg`/`5 L`, so ceiling total quantity and ceiling positive excess yield identical results!).
   - **Monetary Rappen Half-Up (Transparent Estimator Convention)**:
     - `roundHalfUpRappen(num, den) = (num * 2n + den) / (den * 2n)` for `num >= 0n, den > 0n` (applied per VAT rate class before summing and testing `≤ CHF 5.00`; official QuickZoll internal rounding is not publicly specified to the cent, and manned cash counters may apply Swiss 5-Rappen cash rounding).
2. **Step 1 — Excess-Quantity Customs Duties (*Freimengen*, `ZV Art. 65` & `ZV-EFD Anhang 1`)**:
   - Let `N = BigInt(totalTravelers)` (`N >= 1n`) and `A = BigInt(adultTravelers17Plus)` (`0n <= A <= N`).
   - **Meat** (`meatMilliKg`, rounded up via `meatRounded = ceilToDeciUnit(meatMilliKg)`):
     - `meatFree = N * 1000n`; `meatExcess = max(0n, meatRounded - meatFree)`.
     - `meatTier1Cap = N * 10000n` (`10 kg` excess per person).
     - `meatTier1 = min(meatExcess, meatTier1Cap)`; `meatTier2 = meatExcess - meatTier1`.
     - `meatDutyRappen = (meatTier1 * 1700n + meatTier2 * 2300n) / 1000n` (exact integer Rappen since `meatTier1`, `meatTier2` are multiples of `100n` and rates are multiples of `100n`!).
   - **Butter & Cream `≥ 15%`** (`butterRounded = ceilToDeciUnit(butterMilliUnits)`):
     - `butterExcess = max(0n, butterRounded - N * 1000n)`.
     - `butterDutyRappen = (butterExcess * 1600n) / 1000n`.
   - **Edible Oils, Fats & Margarine** (`oilRounded = ceilToDeciUnit(oilMilliUnits)`):
     - `oilExcess = max(0n, oilRounded - N * 5000n)`.
     - `oilDutyRappen = (oilExcess * 200n) / 1000n`.
   - **Foodstuffs Customs Duty Subtotal (`2.6%` VAT class)**:
     - `dutyReducedClassRappen = meatDutyRappen + butterDutyRappen + oilDutyRappen`.
   - **Alcohol `≤ 18% ABV`** (`wineBeerRounded = ceilToDeciUnit(wineBeerMilliL)`, age `17+` only):
     - `wineBeerExcess = max(0n, wineBeerRounded - A * 5000n)`.
     - `wineBeerDutyRappen = (wineBeerExcess * 200n) / 1000n`.
   - **Alcohol `> 18% ABV`** (`spiritsRounded = ceilToDeciUnit(spiritsMilliL)`, age `17+` only):
     - `spiritsExcess = max(0n, spiritsRounded - A * 1000n)`.
     - `spiritsDutyRappen = (spiritsExcess * 1500n) / 1000n`.
   - **Tobacco Products** (NOT weight-ceiled; proportional shared quota `Q = A * 250n` cigarette-equivalent units where `1 pc cig/cigar = 1u`, `1 mL e-liquid = 1u`, `1 disposable vape = 10u` [indivisible whole-piece blocks], `1 g loose = 1u`):
     - *Transparent Taxpayer-Favorable Estimator Convention*: Allocate quota `Q` greedily to highest duty-per-quota-unit categories first (`CHF 0.25/u`):
       1. Whole disposable vapes: `freeDisp = min(dispVapes, Q / 10n)`; `Q1 = Q - freeDisp * 10n`; `excessDisp = dispVapes - freeDisp`.
       2. Cigarettes/cigars/heated/pods: `freeCigs = min(cigsPcs, Q1)`; `Q2 = Q1 - freeCigs`; `excessCigs = cigsPcs - freeCigs`.
       3. Nicotine e-liquid (whole mL): `freeELiq = min(eLiquidMl, Q2)`; `Q3 = Q2 - freeELiq`; `excessELiq = eLiquidMl - freeELiq`.
       4. Loose/other tobacco (`CHF 0.10/u`, whole grams): `freeLoose = min(looseGrams, Q3)`; `excessLoose = looseGrams - freeLoose`.
     - `tobaccoDutyRappen = excessDisp * 250n + excessCigs * 25n + excessELiq * 25n + excessLoose * 10n`.
   - **Alcohol & Tobacco Customs Duty Subtotal (`8.1%` VAT class)**:
     - `dutyStandardClassRappen = wineBeerDutyRappen + spiritsDutyRappen + tobaccoDutyRappen`.
   - **Total Customs Duty**:
     - `totalCustomsDutyRappen = dutyReducedClassRappen + dutyStandardClassRappen`.
3. **Step 2 — Wertfreigrenze & Taxable Net Goods Value (`SR 641.204 Art. 1 lit. c, Art. 2 Abs. 1–3` & BAZG Multi-Person Rules)**:
   - Inputs (net of foreign VAT if shown on receipt, converted to CHF at prior-business-day FX selling rate, in CHF Rappen):
     - `combinableStdRappen`: sum of all `8.1%` items each `≤ CHF 150.00`.
     - `combinableRedRappen`: sum of all `2.6%` items each `≤ CHF 150.00`.
     - `singleOver150StdRappen`: sum of all indivisible `8.1%` items each `> CHF 150.00`.
     - `singleOver150RedRappen`: sum of all indivisible `2.6%` items each `> CHF 150.00`.
   - Let `combinableTotal = combinableStdRappen + combinableRedRappen`, `singleTotal = singleOver150StdRappen + singleOver150RedRappen`, `totalNetGoods = combinableTotal + singleTotal`.
   - **Allowance & Exemption Decision (Stage 1 — Net Goods Value Only)**:
     - `groupLimit = N * 15000n`.
     - If `singleTotal === 0n && combinableTotal <= groupLimit`:
       - **VAT-exempt (`Wertfreigrenze` not exceeded)**: `vatTriggered = false`, `appliedAllowanceRappen = combinableTotal`, `taxableGoodsStd = 0n`, `taxableGoodsRed = 0n`.
     - Else (`singleTotal > 0n` OR `combinableTotal > groupLimit`):
       - **VAT triggered**: `vatTriggered = true`.
       - `freeAllowanceForCombinable = (N - 1n) * 15000n` (for `N = 1`, `0n` — full cliff!).
       - *Transparent Taxpayer-Favorable Estimator Convention* — apply `freeAllowanceForCombinable` to `combinableStdRappen` (`8.1%`) first, then remainder to `combinableRedRappen` (`2.6%`):
         - `freeUsedStd = min(combinableStdRappen, freeAllowanceForCombinable)`.
         - `remFree = freeAllowanceForCombinable - freeUsedStd`.
         - `freeUsedRed = min(combinableRedRappen, remFree)`.
         - `appliedAllowanceRappen = freeUsedStd + freeUsedRed`.
         - `taxableGoodsStd = singleOver150StdRappen + (combinableStdRappen - freeUsedStd)`.
         - `taxableGoodsRed = singleOver150RedRappen + (combinableRedRappen - freeUsedRed)`.
4. **Step 3 — Import VAT Assessment Base, Rates & CHF 5.00 De Minimis (`MWSTG Art. 25, 54 Abs. 3, 55`, `SR 641.204 Art. 1 lit. d`)**:
   - If `!vatTriggered`:
     - `vatBaseStd = 0n`, `vatBaseRed = 0n`, `vatStdRappen = 0n`, `vatRedRappen = 0n`, `vatRawRappen = 0n`, `deMinimisWaived = false`, `vatDueRappen = 0n`.
   - Else (`vatTriggered === true`):
     - `vatBaseStd = taxableGoodsStd + dutyStandardClassRappen`.
     - `vatBaseRed = taxableGoodsRed + dutyReducedClassRappen`.
     - `vatStdRappen = roundHalfUpRappen(vatBaseStd * 81n, 1000n)`.
     - `vatRedRappen = roundHalfUpRappen(vatBaseRed * 26n, 1000n)`.
     - `vatRawRappen = vatStdRappen + vatRedRappen`.
     - **CHF 5.00 Per-`Veranlagungsverfügung` De Minimis (`SR 641.204 Art. 1 lit. d`)**:
       - If `vatRawRappen <= 500n`: `deMinimisWaived = true`, `vatDueRappen = 0n`.
       - Else: `deMinimisWaived = false`, `vatDueRappen = vatRawRappen`.
5. **Step 4 — Grand Total Payable at Swiss Border / QuickZoll**:
   - `totalDueRappen = totalCustomsDutyRappen + vatDueRappen`.

### 3.3 Eligibility, Exceptions & Exclusions

- **Private Use / Gifts Only**: The `CHF 150.00` Wertfreigrenze and *Freimengen* apply solely to goods carried in person by travelers for private use or as gifts, once per person per calendar day. Commercial goods (*Handelswaren*) receive **zero** Wertfreigrenze.
- **Net Value Excludes Foreign VAT**: If foreign VAT (e.g. 19% / 7% German MwSt or 20% / 5.5% French TVA) is shown separately on the receipt/invoice, the **net price** (excluding foreign VAT) is used for both the `CHF 150` threshold and the Swiss VAT base.
- **Prepared Foods Containing Meat**: Prepared food products (e.g., ready meals) containing **`> 20%` by weight** of meat, sausage, or blood are classified under Meat and counted at their **entire gross weight**, not just the meat fraction.
- **Excluded Items**: Personal effects (*persönliche Gebrauchsgegenstände*), ready-to-eat travel provisions (*Reiseproviant*), fuel in the vehicle's standard tank, postal/courier shipments (`ch-paket-zoll`), vehicles, live animals, CITES-protected species, and non-EU/EFTA animal products (prohibited).

---

## 4. Independent Ground-Truth Spot Checks（12 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory & QuickZoll rules BEFORE coding. Evidence levels: `[Official BAZG base + derived VAT]` where BAZG publishes the exact taxable base; `[Derived under estimator conventions]` where non-statutory tie-break conventions apply.

1. **Case 1 (Single Traveler, Exact CHF 150.00 Boundary — 0% VAT, 0 Duty)**: `totalTravelers = 1`, `adultTravelers17Plus = 1`, `combinableStd = CHF 100.00`, `combinableRed = CHF 50.00`, `meatKg = 1.0`, `wineBeerL = 5.0` → Total net goods = `CHF 150.00 ≤ CHF 150.00`; all quantities within Freimengen → `customsDuty = CHF 0.00`, `vatTriggered = false`, `vatDue = CHF 0.00`, `totalDue = CHF 0.00`.
2. **Case 2 (Single Traveler, CHF 150.05 Cliff Edge — Entire Value Taxed at 8.1%)**: `totalTravelers = 1`, `adultTravelers17Plus = 1`, `combinableStd = CHF 150.05`, no excess quantities → `CHF 150.05 > CHF 150.00`, `(1 - 1) × CHF 150 = CHF 0.00` free → `taxableGoodsStd = CHF 150.05`, `vatRaw = roundHalfUp(15005 × 81 / 1000) = CHF 12.15 > CHF 5.00` → `vatDue = CHF 12.15`, `totalDue = CHF 12.15`.
3. **Case 3 (Single Traveler, CHF 180.00 Groceries at 2.6% — Exceeds CHF 150 Cliff, Waived by CHF 5.00 Bagatellgrenze)**: `totalTravelers = 1`, `adultTravelers17Plus = 1`, `combinableRed = CHF 180.00` → `taxableGoodsRed = CHF 180.00`, `vatRaw = roundHalfUp(18000 × 26 / 1000) = CHF 4.68 ≤ CHF 5.00` → `deMinimisWaived = true`, `vatDue = CHF 0.00`, `totalDue = CHF 0.00`.
4. **Case 4 (Single Traveler, Exact CHF 5.00 vs CHF 5.01 Bagatellgrenze Boundary at 2.6%)**:
   - At `combinableRed = CHF 192.30`: `roundHalfUp(19230 × 26 / 1000) = roundHalfUp(499.98) = CHF 5.00 ≤ CHF 5.00` → `deMinimisWaived = true`, `vatDue = CHF 0.00`.
   - At `combinableRed = CHF 192.50`: `roundHalfUp(19250 × 26 / 1000) = roundHalfUp(500.50) = CHF 5.01 > CHF 5.00` → `deMinimisWaived = false`, `vatDue = CHF 5.01`, `totalDue = CHF 5.01`.
5. **Case 5 (`[Official BAZG base + derived VAT]` — 2 Travelers, 3 Items @ CHF 120 = CHF 360.00 at 8.1%)**: `totalTravelers = 2`, `adultTravelers17Plus = 2`, `combinableStd = CHF 360.00` → Official BAZG taxable base = `360.00 - 150.00 = CHF 210.00` → `vatDue = roundHalfUp(21000 × 81 / 1000) = CHF 17.01`, `totalDue = CHF 17.01`.
6. **Case 6 (`[Official BAZG base + derived VAT]` — 3 Travelers, 5 Items @ CHF 120 = CHF 600.00 + 1 Indivisible Item CHF 200.00 at 8.1%)**: `totalTravelers = 3`, `adultTravelers17Plus = 3`, `combinableStd = CHF 600.00`, `singleOver150Std = CHF 200.00` → Official BAZG taxable base = `(600 - 300) + 200 = CHF 500.00` → `vatDue = 50000 × 81 / 1000 = CHF 40.50`, `totalDue = CHF 40.50`.
7. **Case 7 (`[Official BAZG base + derived VAT]` — 3 Travelers, 2 Items @ CHF 120 = CHF 240.00 + 1 Indivisible Item CHF 200.00 at 8.1%)**: `totalTravelers = 3`, `adultTravelers17Plus = 3`, `combinableStd = CHF 240.00`, `singleOver150Std = CHF 200.00` → Official BAZG taxable base = `CHF 200.00` → `vatDue = 20000 × 81 / 1000 = CHF 16.20`, `totalDue = CHF 16.20`.
8. **Case 8 (`[Derived under estimator conventions]` — 2 Travelers Mixed 8.1% + 2.6% Goods, 8.1%-First Allocation)**: `totalTravelers = 2`, `adultTravelers17Plus = 2`, `combinableStd = CHF 200.00`, `combinableRed = CHF 200.00` → `CHF 400.00 > CHF 300.00`; `CHF 150.00` free applied to `8.1%` first → `taxableGoodsStd = CHF 50.00` (`vatStd = CHF 4.05`) + `taxableGoodsRed = CHF 200.00` (`vatRed = CHF 5.20`) → `vatDue = CHF 9.25`, `totalDue = CHF 9.25`.
9. **Case 9 (`[Derived under estimator conventions]` — 1 Adult + 1 Child `<17`, Excess Meat & Spirits, Age 17+ Rule + Customs Duty in VAT Base `MWSTG Art. 54 Abs. 3`)**: `totalTravelers = 2`, `adultTravelers17Plus = 1`, `combinableRed = CHF 250.00`, `combinableStd = CHF 120.00`, `meatKg = 3.5` (free `2.0 kg`, excess `1.5 kg × CHF 17 = CHF 25.50`), `spiritsL = 2.0` (free `1.0 L` [child gets `0 L`], excess `1.0 L × CHF 15 = CHF 15.00`) → `customsDuty = CHF 40.50`; `CHF 150.00` free applied `CHF 120.00` to `8.1%` + `CHF 30.00` to `2.6%` → `vatBaseStd = 0 + 15.00 = CHF 15.00` (`vatStd = CHF 1.22`), `vatBaseRed = 220.00 + 25.50 = CHF 245.50` (`vatRed = CHF 6.38`) → `vatDue = CHF 7.60`, `totalDue = CHF 48.10`.
10. **Case 10 (Single Traveler, Value `≤ CHF 150` + Heavy Meat Excess `> 10 kg` Tier + Butter + Cigarettes — Customs Duty Only, 0% VAT)**: `totalTravelers = 1`, `adultTravelers17Plus = 1`, `combinableRed = CHF 110.00`, `combinableStd = CHF 30.00` (total `CHF 140.00 ≤ CHF 150.00` → `vatDue = CHF 0.00`); `meatKg = 12.0` (free `1 kg`, `10 kg × CHF 17 + 1 kg × CHF 23 = CHF 193.00`), `butterKg = 1.5` (excess `0.5 kg × CHF 16 = CHF 8.00`), `cigarettesPcs = 300` (excess `50 × CHF 0.25 = CHF 12.50`) → `customsDuty = CHF 213.50`, `vatDue = CHF 0.00`, `totalDue = CHF 213.50`.
11. **Case 11 (QuickZoll `2026-06-02` Ceiling Rounding to Next `0.1 kg` / `0.1 L` — Three Mandatory Boundary Checks)**:
    - Single traveler (`totalTravelers = 1`, `adultTravelers17Plus = 1`, goods `CHF 100.00 ≤ CHF 150.00`):
      - `meatKg = 1.001` → ceils to `1.1 kg` → excess `0.1 kg × CHF 17.00 = CHF 1.70` (NOT `CHF 0.02`!).
      - `butterKg = 1.010` → ceils to `1.1 kg` → excess `0.1 kg × CHF 16.00 = CHF 1.60` (NOT `CHF 0.16`!).
      - `spiritsL = 1.010` → ceils to `1.1 L` → excess `0.1 L × CHF 15.00 = CHF 1.50` (NOT `CHF 0.15`!).
    - Combined customs duty = `1.70 + 1.60 + 1.50 = CHF 4.80`, `vatDue = CHF 0.00`, `totalDue = CHF 4.80`.
12. **Case 12 (`[Derived under estimator conventions]` — Mixed Tobacco Proportional Quota with Indivisible Disposable Vapes)**: `totalTravelers = 1`, `adultTravelers17Plus = 1`, `combinableStd = CHF 120.00` (`≤ CHF 150` → `vatDue = CHF 0.00`), `dispVapes = 20` (`20 × 10u = 200u` free, `50u` left), `cigarettesPcs = 40` (`40u` free, `10u` left), `looseTobaccoG = 60` (`10u` free, `50 g` excess × `CHF 0.10/g` = **`CHF 5.00`**) → `customsDuty = CHF 5.00`, `vatDue = CHF 0.00`, `totalDue = CHF 5.00`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c800-3ecf-7331-92e8-02ff43125216`) fixes: added QuickZoll `2026-06-02` `0.1 kg`/`0.1 L` ceiling rounding (P0-01), labeled CHF 0.01 half-up / 8.1%-first / greedy tobacco tie-breaks as transparent estimator conventions (P1-01..P1-03), added >20% prepared-meat full-weight rule (P1-04), fixed S5 `SR 641.204` ELI to `2014/231` (P1-05), added `SR 641.204 Art. 2 Abs. 1–3`, `MWSTG Art. 55`, `ZV SR 631.01 Art. 65`, prior-business-day FX selling rate, `2026-06-02` QuickZoll dual-rate effective date, and Cases 4/11/12 (P2-01..P2-03) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8 | Updated `docs/LAW-SPEC.md`, promoted to `R0-VERIFIED`; cleared for build |
