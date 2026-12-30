'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-einkaufszoll",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "Switzerland",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "BAZG / Fedlex / ESTV — SR 641.204 (Art. 1 lit. c–d, Art. 2 Abs. 1–3: CHF 150 Wertfreigrenze & CHF 5 Bagatellgrenze), MWSTG SR 641.20 (Art. 25, 53–55: 8.1% / 2.6%), ZV SR 631.01 Art. 65 & ZV-EFD SR 631.011 Anhang 1, QuickZoll Terms (2026-06-02)",
    "officialUrl": "https://www.bazg.admin.ch/de/wertfreigrenze-mehrwertsteuer-einreise-150-franken",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Zurich",
    "sources": [
      "bazg.admin.ch — Mehrwertsteuer: Wertfreigrenze 150 Franken (eff. 2025-01-01, in force 2026) & Anwendungsbeispiele bei mehreren Personen (indivisible items > CHF 150, (N-1)*150 multi-person rule).",
      "bazg.admin.ch — Freimengen: Lebensmittel, Alkohol und Tabak & QuickZoll Nutzungsbedingungen (2026-06-02, p. 1: mandatory 0.1 kg / 0.1 L ceiling rounding for weight/volume goods; p. 2: prior-business-day FX selling rate; dual-rate 8.1%/2.6% splitting).",
      "fedlex.admin.ch — SR 641.204 (eli/cc/2014/231/de), MWSTG SR 641.20 (Art. 25, 53, 54 Abs. 3, 55), ZV SR 631.01 Art. 65 & ZV-EFD SR 631.011 Anhang 1."
    ],
    "exclusions": [
      "Excludes postal/courier e-commerce deliveries (ch-paket-zoll, where the CHF 150 traveler Wertfreigrenze does not apply) and commercial goods (Handelswaren).",
      "Excludes foreign VAT refund (Ausfuhrschein / Tax-Free) claim procedures, vehicles/boats/aircraft, live animals, CITES-protected wildlife/plants, prohibited non-EU/EFTA animal products, personal effects, travel provisions, and standard tank fuel."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt Rappen (CHF 0.01) with HALF_UP per-rate-class rounding before summing and testing the CHF 5.00 per-Veranlagungsverfügung de minimis threshold (transparent estimator convention; staffed cash counters may apply 5-Rappen cash rounding).",
      "Weight/volume sensitive goods (meat, butter/cream, edible oils, alcohol) apply QuickZoll's mandatory 2026-06-02 ceiling rounding to the next 0.1 kg (100 g) or 0.1 L before computing excess customs duties; piece-counted tobacco is not weight-ceiled.",
      "For multi-person mixed-rate trips (N >= 2), the (N - 1) * CHF 150.00 tax-free allowance is applied to 8.1% combinable goods first (taxpayer-favorable legal allocation convention); mixed tobacco shared quotas (250 units per adult 17+) are allocated greedily to highest duty-per-unit categories first with indivisible 10-unit blocks for disposable vapes."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ch-reiseverkehr-einkaufszoll-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "totalTravelers",
      "type": "integer",
      "min": "1",
      "max": "20",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "adultTravelers17Plus",
      "type": "integer",
      "min": "0",
      "max": "20",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "combinableStdChf",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "120.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "combinableRedChf",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "80.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "singleOver150StdChf",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "singleOver150RedChf",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "meatKg",
      "type": "decimal",
      "scale": 3,
      "min": "0",
      "max": "500000",
      "default": "1.500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "butterKg",
      "type": "decimal",
      "scale": 3,
      "min": "0",
      "max": "500000",
      "default": "0.500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "oilL",
      "type": "decimal",
      "scale": 3,
      "min": "0",
      "max": "500000",
      "default": "1.000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "wineBeerL",
      "type": "decimal",
      "scale": 3,
      "min": "0",
      "max": "500000",
      "default": "2.000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "spiritsL",
      "type": "decimal",
      "scale": 3,
      "min": "0",
      "max": "500000",
      "default": "0.000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cigarettesPcs",
      "type": "integer",
      "min": "0",
      "max": "50000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "looseTobaccoG",
      "type": "integer",
      "min": "0",
      "max": "50000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "eLiquidMl",
      "type": "integer",
      "min": "0",
      "max": "50000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "disposableVapesPcs",
      "type": "integer",
      "min": "0",
      "max": "5000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "soloGroceryRun",
      "kind": "official",
      "values": {
        "totalTravelers": "1",
        "adultTravelers17Plus": "1",
        "combinableStdChf": "120.00",
        "combinableRedChf": "80.00",
        "singleOver150StdChf": "0.00",
        "singleOver150RedChf": "0.00",
        "meatKg": "1.500",
        "butterKg": "0.500",
        "oilL": "1.000",
        "wineBeerL": "2.000",
        "spiritsL": "0.000",
        "cigarettesPcs": "0",
        "looseTobaccoG": "0",
        "eLiquidMl": "0",
        "disposableVapesPcs": "0"
      }
    },
    {
      "id": "coupleWeekend",
      "kind": "official",
      "values": {
        "totalTravelers": "2",
        "adultTravelers17Plus": "2",
        "combinableStdChf": "200.00",
        "combinableRedChf": "200.00",
        "singleOver150StdChf": "0.00",
        "singleOver150RedChf": "0.00",
        "meatKg": "2.000",
        "butterKg": "1.000",
        "oilL": "2.000",
        "wineBeerL": "6.000",
        "spiritsL": "0.000",
        "cigarettesPcs": "0",
        "looseTobaccoG": "0",
        "eLiquidMl": "0",
        "disposableVapesPcs": "0"
      }
    },
    {
      "id": "familyWithElectronics",
      "kind": "official",
      "values": {
        "totalTravelers": "3",
        "adultTravelers17Plus": "2",
        "combinableStdChf": "180.00",
        "combinableRedChf": "220.00",
        "singleOver150StdChf": "450.00",
        "singleOver150RedChf": "0.00",
        "meatKg": "3.000",
        "butterKg": "1.000",
        "oilL": "2.000",
        "wineBeerL": "4.000",
        "spiritsL": "1.000",
        "cigarettesPcs": "0",
        "looseTobaccoG": "0",
        "eLiquidMl": "0",
        "disposableVapesPcs": "0"
      }
    },
    {
      "id": "dutyFreeUnder150",
      "kind": "official",
      "values": {
        "totalTravelers": "1",
        "adultTravelers17Plus": "1",
        "combinableStdChf": "90.00",
        "combinableRedChf": "60.00",
        "singleOver150StdChf": "0.00",
        "singleOver150RedChf": "0.00",
        "meatKg": "1.000",
        "butterKg": "1.000",
        "oilL": "2.000",
        "wineBeerL": "5.000",
        "spiritsL": "1.000",
        "cigarettesPcs": "250",
        "looseTobaccoG": "0",
        "eLiquidMl": "0",
        "disposableVapesPcs": "0"
      }
    }
  ],
  "params": {
    "ch2026": {
      "wertfreigrenzeRappen": "15000",
      "vatStdPermille": "81",
      "vatRedPermille": "26",
      "vatDeMinimisRappen": "500",
      "meatFreeMilliKg": "1000",
      "meatTier1CapMilliKg": "10000",
      "meatRate1RappenPerKg": "1700",
      "meatRate2RappenPerKg": "2300",
      "butterFreeMilli": "1000",
      "butterRateRappen": "1600",
      "oilFreeMilli": "5000",
      "oilRateRappen": "200",
      "wineFreeMilliL": "5000",
      "wineRateRappen": "200",
      "spiritsFreeMilliL": "1000",
      "spiritsRateRappen": "1500",
      "tobaccoQuotaPerAdult": "250",
      "cigRateRappen": "25",
      "looseRateRappen": "10",
      "eLiquidRateRappen": "25",
      "dispVapeRateRappen": "250"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "ten",
      "op": "const",
      "value": {
        "int": "10"
      }
    },
    {
      "id": "thousand",
      "op": "const",
      "value": {
        "int": "1000"
      }
    },
    {
      "id": "adultsLeTotal",
      "op": "logic.lte",
      "args": [
        "$in.adultTravelers17Plus",
        "$in.totalTravelers"
      ]
    },
    {
      "id": "guardAdultsNum",
      "op": "logic.if",
      "args": [
        "$n.adultsLeTotal",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardAdults",
      "op": "round.clamp",
      "args": [
        "$n.guardAdultsNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "adultTravelers17Plus"
    },
    {
      "id": "singleStdEq0",
      "op": "logic.eq",
      "args": [
        "$in.singleOver150StdChf",
        "$n.zero"
      ]
    },
    {
      "id": "singleStdGt150",
      "op": "logic.gt",
      "args": [
        "$in.singleOver150StdChf",
        "$p.wertfreigrenzeRappen"
      ]
    },
    {
      "id": "guardSingleStdBool",
      "op": "logic.or",
      "args": [
        "$n.singleStdEq0",
        "$n.singleStdGt150"
      ]
    },
    {
      "id": "guardSingleStdNum",
      "op": "logic.if",
      "args": [
        "$n.guardSingleStdBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSingleStd",
      "op": "round.clamp",
      "args": [
        "$n.guardSingleStdNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "singleOver150StdChf"
    },
    {
      "id": "singleRedEq0",
      "op": "logic.eq",
      "args": [
        "$in.singleOver150RedChf",
        "$n.zero"
      ]
    },
    {
      "id": "singleRedGt150",
      "op": "logic.gt",
      "args": [
        "$in.singleOver150RedChf",
        "$p.wertfreigrenzeRappen"
      ]
    },
    {
      "id": "guardSingleRedBool",
      "op": "logic.or",
      "args": [
        "$n.singleRedEq0",
        "$n.singleRedGt150"
      ]
    },
    {
      "id": "guardSingleRedNum",
      "op": "logic.if",
      "args": [
        "$n.guardSingleRedBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSingleRed",
      "op": "round.clamp",
      "args": [
        "$n.guardSingleRedNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "singleOver150RedChf"
    },
    {
      "id": "meatCeiledMilliKg",
      "op": "round.clamp",
      "args": [
        "$in.meatKg"
      ],
      "step": "100",
      "rounding": "CEIL"
    },
    {
      "id": "meatFreeTotal",
      "op": "math.mul",
      "args": [
        "$in.totalTravelers",
        "$p.meatFreeMilliKg"
      ]
    },
    {
      "id": "meatRawDiff",
      "op": "math.sub",
      "args": [
        "$n.meatCeiledMilliKg",
        "$n.meatFreeTotal"
      ]
    },
    {
      "id": "meatExcessMilliKg",
      "op": "math.max",
      "args": [
        "$n.meatRawDiff",
        "$n.zero"
      ]
    },
    {
      "id": "meatTier1CapTotal",
      "op": "math.mul",
      "args": [
        "$in.totalTravelers",
        "$p.meatTier1CapMilliKg"
      ]
    },
    {
      "id": "meatTier1MilliKg",
      "op": "math.min",
      "args": [
        "$n.meatExcessMilliKg",
        "$n.meatTier1CapTotal"
      ]
    },
    {
      "id": "meatTier2MilliKg",
      "op": "math.sub",
      "args": [
        "$n.meatExcessMilliKg",
        "$n.meatTier1MilliKg"
      ]
    },
    {
      "id": "meatDuty1",
      "op": "math.mulDivRound",
      "args": [
        "$n.meatTier1MilliKg",
        "$p.meatRate1RappenPerKg",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "meatDuty2",
      "op": "math.mulDivRound",
      "args": [
        "$n.meatTier2MilliKg",
        "$p.meatRate2RappenPerKg",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "meatDutyRappen",
      "op": "math.add",
      "args": [
        "$n.meatDuty1",
        "$n.meatDuty2"
      ]
    },
    {
      "id": "butterCeiledMilli",
      "op": "round.clamp",
      "args": [
        "$in.butterKg"
      ],
      "step": "100",
      "rounding": "CEIL"
    },
    {
      "id": "butterFreeTotal",
      "op": "math.mul",
      "args": [
        "$in.totalTravelers",
        "$p.butterFreeMilli"
      ]
    },
    {
      "id": "butterRawDiff",
      "op": "math.sub",
      "args": [
        "$n.butterCeiledMilli",
        "$n.butterFreeTotal"
      ]
    },
    {
      "id": "butterExcessMilli",
      "op": "math.max",
      "args": [
        "$n.butterRawDiff",
        "$n.zero"
      ]
    },
    {
      "id": "butterDutyRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.butterExcessMilli",
        "$p.butterRateRappen",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oilCeiledMilli",
      "op": "round.clamp",
      "args": [
        "$in.oilL"
      ],
      "step": "100",
      "rounding": "CEIL"
    },
    {
      "id": "oilFreeTotal",
      "op": "math.mul",
      "args": [
        "$in.totalTravelers",
        "$p.oilFreeMilli"
      ]
    },
    {
      "id": "oilRawDiff",
      "op": "math.sub",
      "args": [
        "$n.oilCeiledMilli",
        "$n.oilFreeTotal"
      ]
    },
    {
      "id": "oilExcessMilli",
      "op": "math.max",
      "args": [
        "$n.oilRawDiff",
        "$n.zero"
      ]
    },
    {
      "id": "oilDutyRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.oilExcessMilli",
        "$p.oilRateRappen",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dutyMeatButter",
      "op": "math.add",
      "args": [
        "$n.meatDutyRappen",
        "$n.butterDutyRappen"
      ]
    },
    {
      "id": "dutyReducedClassRappen",
      "op": "math.add",
      "args": [
        "$n.dutyMeatButter",
        "$n.oilDutyRappen"
      ]
    },
    {
      "id": "wineCeiledMilliL",
      "op": "round.clamp",
      "args": [
        "$in.wineBeerL"
      ],
      "step": "100",
      "rounding": "CEIL"
    },
    {
      "id": "wineFreeTotal",
      "op": "math.mul",
      "args": [
        "$in.adultTravelers17Plus",
        "$p.wineFreeMilliL"
      ]
    },
    {
      "id": "wineRawDiff",
      "op": "math.sub",
      "args": [
        "$n.wineCeiledMilliL",
        "$n.wineFreeTotal"
      ]
    },
    {
      "id": "wineExcessMilliL",
      "op": "math.max",
      "args": [
        "$n.wineRawDiff",
        "$n.zero"
      ]
    },
    {
      "id": "wineDutyRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.wineExcessMilliL",
        "$p.wineRateRappen",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "spiritsCeiledMilliL",
      "op": "round.clamp",
      "args": [
        "$in.spiritsL"
      ],
      "step": "100",
      "rounding": "CEIL"
    },
    {
      "id": "spiritsFreeTotal",
      "op": "math.mul",
      "args": [
        "$in.adultTravelers17Plus",
        "$p.spiritsFreeMilliL"
      ]
    },
    {
      "id": "spiritsRawDiff",
      "op": "math.sub",
      "args": [
        "$n.spiritsCeiledMilliL",
        "$n.spiritsFreeTotal"
      ]
    },
    {
      "id": "spiritsExcessMilliL",
      "op": "math.max",
      "args": [
        "$n.spiritsRawDiff",
        "$n.zero"
      ]
    },
    {
      "id": "spiritsDutyRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.spiritsExcessMilliL",
        "$p.spiritsRateRappen",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "alcoholDutyRappen",
      "op": "math.add",
      "args": [
        "$n.wineDutyRappen",
        "$n.spiritsDutyRappen"
      ]
    },
    {
      "id": "tobQuota0",
      "op": "math.mul",
      "args": [
        "$in.adultTravelers17Plus",
        "$p.tobaccoQuotaPerAdult"
      ]
    },
    {
      "id": "maxFreeDisp",
      "op": "math.divRound",
      "args": [
        "$n.tobQuota0",
        "$n.ten"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "freeDisp",
      "op": "math.min",
      "args": [
        "$in.disposableVapesPcs",
        "$n.maxFreeDisp"
      ]
    },
    {
      "id": "usedDispUnits",
      "op": "math.mul",
      "args": [
        "$n.freeDisp",
        "$n.ten"
      ]
    },
    {
      "id": "tobQuota1",
      "op": "math.sub",
      "args": [
        "$n.tobQuota0",
        "$n.usedDispUnits"
      ]
    },
    {
      "id": "excessDisp",
      "op": "math.sub",
      "args": [
        "$in.disposableVapesPcs",
        "$n.freeDisp"
      ]
    },
    {
      "id": "freeCigs",
      "op": "math.min",
      "args": [
        "$in.cigarettesPcs",
        "$n.tobQuota1"
      ]
    },
    {
      "id": "tobQuota2",
      "op": "math.sub",
      "args": [
        "$n.tobQuota1",
        "$n.freeCigs"
      ]
    },
    {
      "id": "excessCigs",
      "op": "math.sub",
      "args": [
        "$in.cigarettesPcs",
        "$n.freeCigs"
      ]
    },
    {
      "id": "freeELiq",
      "op": "math.min",
      "args": [
        "$in.eLiquidMl",
        "$n.tobQuota2"
      ]
    },
    {
      "id": "tobQuota3",
      "op": "math.sub",
      "args": [
        "$n.tobQuota2",
        "$n.freeELiq"
      ]
    },
    {
      "id": "excessELiq",
      "op": "math.sub",
      "args": [
        "$in.eLiquidMl",
        "$n.freeELiq"
      ]
    },
    {
      "id": "freeLoose",
      "op": "math.min",
      "args": [
        "$in.looseTobaccoG",
        "$n.tobQuota3"
      ]
    },
    {
      "id": "excessLoose",
      "op": "math.sub",
      "args": [
        "$in.looseTobaccoG",
        "$n.freeLoose"
      ]
    },
    {
      "id": "dispDuty",
      "op": "math.mul",
      "args": [
        "$n.excessDisp",
        "$p.dispVapeRateRappen"
      ]
    },
    {
      "id": "cigsDuty",
      "op": "math.mul",
      "args": [
        "$n.excessCigs",
        "$p.cigRateRappen"
      ]
    },
    {
      "id": "eLiqDuty",
      "op": "math.mul",
      "args": [
        "$n.excessELiq",
        "$p.eLiquidRateRappen"
      ]
    },
    {
      "id": "looseDuty",
      "op": "math.mul",
      "args": [
        "$n.excessLoose",
        "$p.looseRateRappen"
      ]
    },
    {
      "id": "tobDutyA",
      "op": "math.add",
      "args": [
        "$n.dispDuty",
        "$n.cigsDuty"
      ]
    },
    {
      "id": "tobDutyB",
      "op": "math.add",
      "args": [
        "$n.eLiqDuty",
        "$n.looseDuty"
      ]
    },
    {
      "id": "tobaccoDutyRappen",
      "op": "math.add",
      "args": [
        "$n.tobDutyA",
        "$n.tobDutyB"
      ]
    },
    {
      "id": "dutyStandardClassRappen",
      "op": "math.add",
      "args": [
        "$n.alcoholDutyRappen",
        "$n.tobaccoDutyRappen"
      ]
    },
    {
      "id": "totalCustomsDutyRappen",
      "op": "math.add",
      "args": [
        "$n.dutyReducedClassRappen",
        "$n.dutyStandardClassRappen"
      ]
    },
    {
      "id": "combinableTotalRappen",
      "op": "math.add",
      "args": [
        "$in.combinableStdChf",
        "$in.combinableRedChf"
      ]
    },
    {
      "id": "singleTotalRappen",
      "op": "math.add",
      "args": [
        "$in.singleOver150StdChf",
        "$in.singleOver150RedChf"
      ]
    },
    {
      "id": "totalNetGoodsRappen",
      "op": "math.add",
      "args": [
        "$n.combinableTotalRappen",
        "$n.singleTotalRappen"
      ]
    },
    {
      "id": "groupWertfreigrenzeRappen",
      "op": "math.mul",
      "args": [
        "$in.totalTravelers",
        "$p.wertfreigrenzeRappen"
      ]
    },
    {
      "id": "noSingleItems",
      "op": "logic.eq",
      "args": [
        "$n.singleTotalRappen",
        "$n.zero"
      ]
    },
    {
      "id": "combWithinGroup",
      "op": "logic.lte",
      "args": [
        "$n.combinableTotalRappen",
        "$n.groupWertfreigrenzeRappen"
      ]
    },
    {
      "id": "isFullyVatExemptByWertfreigrenze",
      "op": "logic.and",
      "args": [
        "$n.noSingleItems",
        "$n.combWithinGroup"
      ]
    },
    {
      "id": "vatTriggered",
      "op": "logic.not",
      "args": [
        "$n.isFullyVatExemptByWertfreigrenze"
      ]
    },
    {
      "id": "travelersMinus1",
      "op": "math.sub",
      "args": [
        "$in.totalTravelers",
        "$n.one"
      ]
    },
    {
      "id": "freeCombinableCap",
      "op": "math.mul",
      "args": [
        "$n.travelersMinus1",
        "$p.wertfreigrenzeRappen"
      ]
    },
    {
      "id": "freeUsedStdWhenTrig",
      "op": "math.min",
      "args": [
        "$in.combinableStdChf",
        "$n.freeCombinableCap"
      ]
    },
    {
      "id": "remFreeForRed",
      "op": "math.sub",
      "args": [
        "$n.freeCombinableCap",
        "$n.freeUsedStdWhenTrig"
      ]
    },
    {
      "id": "freeUsedRedWhenTrig",
      "op": "math.min",
      "args": [
        "$in.combinableRedChf",
        "$n.remFreeForRed"
      ]
    },
    {
      "id": "appliedFreeWhenTrig",
      "op": "math.add",
      "args": [
        "$n.freeUsedStdWhenTrig",
        "$n.freeUsedRedWhenTrig"
      ]
    },
    {
      "id": "appliedAllowanceRappen",
      "op": "logic.if",
      "args": [
        "$n.vatTriggered",
        "$n.appliedFreeWhenTrig",
        "$n.combinableTotalRappen"
      ]
    },
    {
      "id": "remCombStd",
      "op": "math.sub",
      "args": [
        "$in.combinableStdChf",
        "$n.freeUsedStdWhenTrig"
      ]
    },
    {
      "id": "taxGoodsStdWhenTrig",
      "op": "math.add",
      "args": [
        "$in.singleOver150StdChf",
        "$n.remCombStd"
      ]
    },
    {
      "id": "taxableGoodsStdRappen",
      "op": "logic.if",
      "args": [
        "$n.vatTriggered",
        "$n.taxGoodsStdWhenTrig",
        "$n.zero"
      ]
    },
    {
      "id": "remCombRed",
      "op": "math.sub",
      "args": [
        "$in.combinableRedChf",
        "$n.freeUsedRedWhenTrig"
      ]
    },
    {
      "id": "taxGoodsRedWhenTrig",
      "op": "math.add",
      "args": [
        "$in.singleOver150RedChf",
        "$n.remCombRed"
      ]
    },
    {
      "id": "taxableGoodsRedRappen",
      "op": "logic.if",
      "args": [
        "$n.vatTriggered",
        "$n.taxGoodsRedWhenTrig",
        "$n.zero"
      ]
    },
    {
      "id": "taxableGoodsTotalRappen",
      "op": "math.add",
      "args": [
        "$n.taxableGoodsStdRappen",
        "$n.taxableGoodsRedRappen"
      ]
    },
    {
      "id": "vatBaseStdWhenTrig",
      "op": "math.add",
      "args": [
        "$n.taxableGoodsStdRappen",
        "$n.dutyStandardClassRappen"
      ]
    },
    {
      "id": "vatBaseStdRappen",
      "op": "logic.if",
      "args": [
        "$n.vatTriggered",
        "$n.vatBaseStdWhenTrig",
        "$n.zero"
      ]
    },
    {
      "id": "vatBaseRedWhenTrig",
      "op": "math.add",
      "args": [
        "$n.taxableGoodsRedRappen",
        "$n.dutyReducedClassRappen"
      ]
    },
    {
      "id": "vatBaseRedRappen",
      "op": "logic.if",
      "args": [
        "$n.vatTriggered",
        "$n.vatBaseRedWhenTrig",
        "$n.zero"
      ]
    },
    {
      "id": "vatStdRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.vatBaseStdRappen",
        "$p.vatStdPermille",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatRedRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.vatBaseRedRappen",
        "$p.vatRedPermille",
        "$n.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vatRawRappen",
      "op": "math.add",
      "args": [
        "$n.vatStdRappen",
        "$n.vatRedRappen"
      ]
    },
    {
      "id": "vatLe500",
      "op": "logic.lte",
      "args": [
        "$n.vatRawRappen",
        "$p.vatDeMinimisRappen"
      ]
    },
    {
      "id": "deMinimisWaived",
      "op": "logic.and",
      "args": [
        "$n.vatTriggered",
        "$n.vatLe500"
      ]
    },
    {
      "id": "vatDueRappen",
      "op": "logic.if",
      "args": [
        "$n.deMinimisWaived",
        "$n.zero",
        "$n.vatRawRappen"
      ]
    },
    {
      "id": "guardPair",
      "op": "math.mul",
      "args": [
        "$n.guardAdults",
        "$n.guardSingleStd"
      ]
    },
    {
      "id": "guardAll",
      "op": "math.mul",
      "args": [
        "$n.guardPair",
        "$n.guardSingleRed"
      ]
    },
    {
      "id": "totalDueRaw",
      "op": "math.add",
      "args": [
        "$n.totalCustomsDutyRappen",
        "$n.vatDueRappen"
      ]
    },
    {
      "id": "totalDueRappen",
      "op": "math.mul",
      "args": [
        "$n.totalDueRaw",
        "$n.guardAll"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalNetGoodsRappen",
      "ref": "$n.totalNetGoodsRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "groupWertfreigrenzeRappen",
      "ref": "$n.groupWertfreigrenzeRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "appliedAllowanceRappen",
      "ref": "$n.appliedAllowanceRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatTriggered",
      "ref": "$n.vatTriggered",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "deMinimisWaived",
      "ref": "$n.deMinimisWaived",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "taxableGoodsStdRappen",
      "ref": "$n.taxableGoodsStdRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableGoodsRedRappen",
      "ref": "$n.taxableGoodsRedRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableGoodsTotalRappen",
      "ref": "$n.taxableGoodsTotalRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "meatDutyRappen",
      "ref": "$n.meatDutyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "butterDutyRappen",
      "ref": "$n.butterDutyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "oilDutyRappen",
      "ref": "$n.oilDutyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "wineDutyRappen",
      "ref": "$n.wineDutyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "spiritsDutyRappen",
      "ref": "$n.spiritsDutyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "tobaccoDutyRappen",
      "ref": "$n.tobaccoDutyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "dutyReducedClassRappen",
      "ref": "$n.dutyReducedClassRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "dutyStandardClassRappen",
      "ref": "$n.dutyStandardClassRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalCustomsDutyRappen",
      "ref": "$n.totalCustomsDutyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatBaseStdRappen",
      "ref": "$n.vatBaseStdRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatBaseRedRappen",
      "ref": "$n.vatBaseRedRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatStdRappen",
      "ref": "$n.vatStdRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatRedRappen",
      "ref": "$n.vatRedRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatRawRappen",
      "ref": "$n.vatRawRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatDueRappen",
      "ref": "$n.vatDueRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDueRappen",
      "ref": "$n.totalDueRappen",
      "type": "money",
      "primary": true
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
