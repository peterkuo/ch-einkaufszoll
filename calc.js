'use strict';

// Single-source-of-truth adapter delegating all Switzerland 2026 Cross-Border Shopping
// (Reiseverkehr / Einkaufstourismus: CHF 150 Wertfreigrenze, 8.1%/2.6% Swiss VAT, CHF 5
// Bagatellgrenze, and QuickZoll 2026-06-02 0.1 kg/0.1 L ceiling Freimengen duties)
// exact BigInt calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const ChEinkaufszollCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const CH_2026 = DESCRIPTOR.params.ch2026;

const LAW_META = Object.freeze({
  region: 'CH',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getZurichTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getZurichTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Zurich',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isValidIsoCalendarDate(iso) {
  if (typeof iso !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function isLawReviewDue(now = new Date()) {
  const iso = getZurichTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const WERTFREIGRENZE_RAPPEN = Number(CH_2026.wertfreigrenzeRappen); // 15000 (CHF 150.00)
const VAT_DE_MINIMIS_RAPPEN = Number(CH_2026.vatDeMinimisRappen);  // 500 (CHF 5.00)
const MAX_MONEY_RAPPEN = 50000000;
const MAX_MILLI_QTY = 500000;

const DEFAULT_STATE = Object.freeze({
  totalTravelers: 1,
  adultTravelers17Plus: 1,
  combinableStdRappen: 12000,
  combinableRedRappen: 8000,
  singleOver150StdRappen: 0,
  singleOver150RedRappen: 0,
  meatMilliKg: 1500,
  butterMilliKg: 500,
  oilMilliL: 1000,
  wineBeerMilliL: 2000,
  spiritsMilliL: 0,
  cigarettesPcs: 0,
  looseTobaccoG: 0,
  eLiquidMl: 0,
  disposableVapesPcs: 0
});

const SCENARIO_PRESETS = Object.freeze({
  soloGroceryRun: Object.freeze({ ...DEFAULT_STATE }),
  coupleWeekend: Object.freeze({
    ...DEFAULT_STATE,
    totalTravelers: 2,
    adultTravelers17Plus: 2,
    combinableStdRappen: 20000,
    combinableRedRappen: 20000,
    meatMilliKg: 2000,
    butterMilliKg: 1000,
    oilMilliL: 2000,
    wineBeerMilliL: 6000,
    spiritsMilliL: 0
  }),
  familyWithElectronics: Object.freeze({
    ...DEFAULT_STATE,
    totalTravelers: 3,
    adultTravelers17Plus: 2,
    combinableStdRappen: 18000,
    combinableRedRappen: 22000,
    singleOver150StdRappen: 45000,
    singleOver150RedRappen: 0,
    meatMilliKg: 3000,
    butterMilliKg: 1000,
    oilMilliL: 2000,
    wineBeerMilliL: 4000,
    spiritsMilliL: 1000
  }),
  dutyFreeUnder150: Object.freeze({
    ...DEFAULT_STATE,
    totalTravelers: 1,
    adultTravelers17Plus: 1,
    combinableStdRappen: 9000,
    combinableRedRappen: 6000,
    meatMilliKg: 1000,
    butterMilliKg: 1000,
    oilMilliL: 2000,
    wineBeerMilliL: 5000,
    spiritsMilliL: 1000,
    cigarettesPcs: 250
  })
});

const INT_FIELDS = Object.freeze([
  { key: 'totalTravelers', min: 1, max: 20 },
  { key: 'adultTravelers17Plus', min: 0, max: 20 },
  { key: 'cigarettesPcs', min: 0, max: 50000 },
  { key: 'looseTobaccoG', min: 0, max: 50000 },
  { key: 'eLiquidMl', min: 0, max: 50000 },
  { key: 'disposableVapesPcs', min: 0, max: 5000 }
]);

const MONEY_FIELDS = Object.freeze([
  { chfKey: 'combinableStdChf', rappenKey: 'combinableStdRappen', max: MAX_MONEY_RAPPEN },
  { chfKey: 'combinableRedChf', rappenKey: 'combinableRedRappen', max: MAX_MONEY_RAPPEN },
  { chfKey: 'singleOver150StdChf', rappenKey: 'singleOver150StdRappen', max: MAX_MONEY_RAPPEN },
  { chfKey: 'singleOver150RedChf', rappenKey: 'singleOver150RedRappen', max: MAX_MONEY_RAPPEN }
]);

const QTY_FIELDS = Object.freeze([
  { unitKey: 'meatKg', milliKey: 'meatMilliKg', max: MAX_MILLI_QTY },
  { unitKey: 'butterKg', milliKey: 'butterMilliKg', max: MAX_MILLI_QTY },
  { unitKey: 'oilL', milliKey: 'oilMilliL', max: MAX_MILLI_QTY },
  { unitKey: 'wineBeerL', milliKey: 'wineBeerMilliL', max: MAX_MILLI_QTY },
  { unitKey: 'spiritsL', milliKey: 'spiritsMilliL', max: MAX_MILLI_QTY }
]);

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);
const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  ...INT_FIELDS.map(f => f.key),
  ...MONEY_FIELDS.map(f => f.chfKey),
  ...QTY_FIELDS.map(f => f.unitKey)
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);
const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...MONEY_FIELDS.map(f => f.chfKey),
  ...QTY_FIELDS.map(f => f.unitKey),
  'evaluationDate'
]);

function formatRappenForInput(rappen) {
  const n = typeof rappen === 'bigint' ? Number(rappen) : Number(rappen);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function formatMilliForInput(milli) {
  const n = typeof milli === 'bigint' ? Number(milli) : Number(milli);
  if (!Number.isSafeInteger(n) || n < 0) return '0.000';
  const whole = Math.floor(n / 1000);
  const frac = String(n % 1000).padStart(3, '0');
  return `${whole}.${frac}`;
}

function fmtChfRappen(rappen, lang = 'de') {
  const bi = typeof rappen === 'bigint' ? rappen : BigInt(Math.round(Number(rappen || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'de' ? "'" : ',';
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const sign = neg ? '−' : '';
  return `${sign}CHF\u00A0${grouped}.${frac}`;
}

// Strict CHF Rappen parser: accepts major CHF JS number consistently with descriptor, rejects negatives BEFORE rounding, accepts unambiguous decimal comma in UI.
function parseChfRappenStrict(raw, maxRappen = MAX_MONEY_RAPPEN, { allowDecimalComma = false } = {}) {
  let str;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return { ok: false, rappen: null, reason: 'not-finite' };
    if (raw < 0) return { ok: false, rappen: null, reason: 'negative-not-allowed' };
    str = String(raw);
  } else if (typeof raw === 'string') {
    str = raw;
  } else {
    return { ok: false, rappen: null, reason: 'not-string' };
  }
  const trimmed = str.trim();
  if (!trimmed) return { ok: false, rappen: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, rappen: null, reason: 'negative-not-allowed' };

  let normalized = trimmed;
  if (allowDecimalComma && /^\d+,\d{1,2}$/.test(trimmed)) {
    normalized = trimmed.replace(',', '.');
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return { ok: false, rappen: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal: '.',
    group: "'",
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(maxRappen)
  });
  if (parsed.status !== 'ok') return { ok: false, rappen: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, rappen: Number(parsed.value), reason: null };
}

function parseMilliQtyStrict(raw, maxMilli = MAX_MILLI_QTY, { allowDecimalComma = false } = {}) {
  let str;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return { ok: false, milli: null, reason: 'not-finite' };
    if (raw < 0) return { ok: false, milli: null, reason: 'negative-not-allowed' };
    str = String(raw);
  } else if (typeof raw === 'string') {
    str = raw;
  } else {
    return { ok: false, milli: null, reason: 'not-string' };
  }
  const trimmed = str.trim();
  if (!trimmed) return { ok: false, milli: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, milli: null, reason: 'negative-not-allowed' };

  let normalized = trimmed;
  if (allowDecimalComma && /^\d+,\d{1,3}$/.test(trimmed)) {
    normalized = trimmed.replace(',', '.');
  }
  if (!/^\d+(?:\.\d{1,3})?$/.test(normalized)) {
    return { ok: false, milli: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 3,
    decimal: '.',
    group: "'",
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(maxMilli)
  });
  if (parsed.status !== 'ok') return { ok: false, milli: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, milli: Number(parsed.value), reason: null };
}

function parseIntStrict(raw, min, max) {
  let str;
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw)) return { ok: false, value: null, reason: 'not-integer' };
    if (raw < 0) return { ok: false, value: null, reason: 'negative-not-allowed' };
    str = String(raw);
  } else if (typeof raw === 'string') {
    str = raw;
  } else {
    return { ok: false, value: null, reason: 'not-string' };
  }
  const trimmed = str.trim();
  if (!trimmed) return { ok: false, value: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, value: null, reason: 'negative-not-allowed' };
  if (!/^\d+$/.test(trimmed)) return { ok: false, value: null, reason: 'invalid-integer' };
  const n = Number(trimmed);
  if (!Number.isSafeInteger(n) || n < min || n > max) {
    return { ok: false, value: null, reason: 'out-of-range' };
  }
  return { ok: true, value: n, reason: null };
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

function validateCrossField(s) {
  if (s.adultTravelers17Plus > s.totalTravelers) {
    return rejectResult('adults-exceed-travelers', 'adultTravelers17Plus');
  }
  if (s.singleOver150StdRappen > 0 && s.singleOver150StdRappen <= WERTFREIGRENZE_RAPPEN) {
    return rejectResult('single-item-must-exceed-150', 'singleOver150StdChf');
  }
  if (s.singleOver150RedRappen > 0 && s.singleOver150RedRappen <= WERTFREIGRENZE_RAPPEN) {
    return rejectResult('single-item-must-exceed-150', 'singleOver150RedChf');
  }
  return null;
}

function normalizeStateRuntime(input) {
  const keyCheck = checkPlainKeysOnly(input, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return keyCheck;

  const out = { ...DEFAULT_STATE };

  for (const f of INT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input, f.key)) {
      const p = parseIntStrict(input[f.key], f.min, f.max);
      if (!p.ok) return { ok: false, errorField: f.key, reason: p.reason };
      out[f.key] = p.value;
    }
  }

  for (const mf of MONEY_FIELDS) {
    const hasChf = Object.prototype.hasOwnProperty.call(input, mf.chfKey);
    const hasRappen = Object.prototype.hasOwnProperty.call(input, mf.rappenKey);
    if (hasChf && hasRappen) {
      return { ok: false, errorField: mf.chfKey, reason: 'conflicting-money-fields' };
    }
    if (hasChf) {
      const p = parseChfRappenStrict(input[mf.chfKey], mf.max, { allowDecimalComma: false });
      if (!p.ok) return { ok: false, errorField: mf.chfKey, reason: p.reason };
      out[mf.rappenKey] = p.rappen;
    } else if (hasRappen) {
      const raw = input[mf.rappenKey];
      if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < 0 || raw > mf.max) {
        return { ok: false, errorField: mf.rappenKey, reason: 'invalid-rappen' };
      }
      out[mf.rappenKey] = raw;
    }
  }

  for (const qf of QTY_FIELDS) {
    const hasUnit = Object.prototype.hasOwnProperty.call(input, qf.unitKey);
    const hasMilli = Object.prototype.hasOwnProperty.call(input, qf.milliKey);
    if (hasUnit && hasMilli) {
      return { ok: false, errorField: qf.unitKey, reason: 'conflicting-qty-fields' };
    }
    if (hasUnit) {
      const p = parseMilliQtyStrict(input[qf.unitKey], qf.max, { allowDecimalComma: false });
      if (!p.ok) return { ok: false, errorField: qf.unitKey, reason: p.reason };
      out[qf.milliKey] = p.milli;
    } else if (hasMilli) {
      const raw = input[qf.milliKey];
      if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < 0 || raw > qf.max) {
        return { ok: false, errorField: qf.milliKey, reason: 'invalid-milli' };
      }
      out[qf.milliKey] = raw;
    }
  }

  return { ok: true, state: out, errorField: null, reason: null };
}

function stateToEngineInput(s) {
  const out = {};
  for (const f of INT_FIELDS) out[f.key] = String(s[f.key]);
  for (const mf of MONEY_FIELDS) out[mf.chfKey] = formatRappenForInput(s[mf.rappenKey]);
  for (const qf of QTY_FIELDS) out[qf.unitKey] = formatMilliForInput(s[qf.milliKey]);
  return out;
}

function computeChEinkaufszoll(input = {}, options = {}) {
  const norm = normalizeStateRuntime(input);
  if (!norm.ok) return rejectResult(norm.reason, norm.errorField);

  const s = norm.state;
  const crossErr = validateCrossField(s);
  if (crossErr) return crossErr;

  const evalDate = options.evaluationDate ?? input.evaluationDate ?? getZurichTodayIso(new Date());
  if (!isValidIsoCalendarDate(evalDate)) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const eng = kitEngine.evaluate(stateToEngineInput(s), { evaluationDate: evalDate });
  if (!eng || !eng.actionsAllowed || !eng.snapshot || !eng.snapshot.outputs) {
    const errField = eng?.errors?.[0]?.field || eng?.errorField || null;
    const reason = eng?.reason || 'engine-rejected';
    return rejectResult(reason, errField);
  }

  const o = eng.snapshot.outputs;
  const toNum = v => Number(v);

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    ruleSetId: eng.snapshot.ruleSetId,
    evaluationDate: evalDate,
    totalNetGoodsRappen: toNum(o.totalNetGoodsRappen),
    groupWertfreigrenzeRappen: toNum(o.groupWertfreigrenzeRappen),
    appliedAllowanceRappen: toNum(o.appliedAllowanceRappen),
    vatTriggered: Boolean(o.vatTriggered),
    deMinimisWaived: Boolean(o.deMinimisWaived),
    taxableGoodsStdRappen: toNum(o.taxableGoodsStdRappen),
    taxableGoodsRedRappen: toNum(o.taxableGoodsRedRappen),
    taxableGoodsTotalRappen: toNum(o.taxableGoodsTotalRappen),
    meatDutyRappen: toNum(o.meatDutyRappen),
    butterDutyRappen: toNum(o.butterDutyRappen),
    oilDutyRappen: toNum(o.oilDutyRappen),
    wineDutyRappen: toNum(o.wineDutyRappen),
    spiritsDutyRappen: toNum(o.spiritsDutyRappen),
    tobaccoDutyRappen: toNum(o.tobaccoDutyRappen),
    dutyReducedClassRappen: toNum(o.dutyReducedClassRappen),
    dutyStandardClassRappen: toNum(o.dutyStandardClassRappen),
    totalCustomsDutyRappen: toNum(o.totalCustomsDutyRappen),
    vatBaseStdRappen: toNum(o.vatBaseStdRappen),
    vatBaseRedRappen: toNum(o.vatBaseRedRappen),
    vatStdRappen: toNum(o.vatStdRappen),
    vatRedRappen: toNum(o.vatRedRappen),
    vatRawRappen: toNum(o.vatRawRappen),
    vatDueRappen: toNum(o.vatDueRappen),
    totalDueRappen: toNum(o.totalDueRappen)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const sCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!sCheck.ok) return rejectResult(sCheck.reason, sCheck.errorField);
  const dCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!dCheck.ok) return rejectResult(dCheck.reason, dCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft-input', firstKey);
  }
  return computeChEinkaufszoll(stateObj, options);
}

const HASH_MAP = Object.freeze([
  ['n', 'totalTravelers', 'int', 1, 20],
  ['a', 'adultTravelers17Plus', 'int', 0, 20],
  ['cs', 'combinableStdRappen', 'money', 0, MAX_MONEY_RAPPEN],
  ['cr', 'combinableRedRappen', 'money', 0, MAX_MONEY_RAPPEN],
  ['ss', 'singleOver150StdRappen', 'money', 0, MAX_MONEY_RAPPEN],
  ['sr', 'singleOver150RedRappen', 'money', 0, MAX_MONEY_RAPPEN],
  ['mt', 'meatMilliKg', 'qty', 0, MAX_MILLI_QTY],
  ['bt', 'butterMilliKg', 'qty', 0, MAX_MILLI_QTY],
  ['ol', 'oilMilliL', 'qty', 0, MAX_MILLI_QTY],
  ['wn', 'wineBeerMilliL', 'qty', 0, MAX_MILLI_QTY],
  ['sp', 'spiritsMilliL', 'qty', 0, MAX_MILLI_QTY],
  ['cg', 'cigarettesPcs', 'int', 0, 50000],
  ['lt', 'looseTobaccoG', 'int', 0, 50000],
  ['el', 'eLiquidMl', 'int', 0, 50000],
  ['dv', 'disposableVapesPcs', 'int', 0, 5000]
]);

function statesEqual(a, b) {
  for (const k of RUNTIME_STATE_ALLOWED_KEYS) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

function encodeScenarioHash(s) {
  if (statesEqual(s, DEFAULT_STATE)) return '#preset=default';
  const params = new URLSearchParams();
  for (const [shortKey, stateKey, kind] of HASH_MAP) {
    if (s[stateKey] === DEFAULT_STATE[stateKey]) continue;
    if (kind === 'money') params.set(shortKey, formatRappenForInput(s[stateKey]));
    else if (kind === 'qty') params.set(shortKey, formatMilliForInput(s[stateKey]));
    else params.set(shortKey, String(s[stateKey]));
  }
  const str = params.toString();
  return str ? `#${str}` : '#preset=default';
}

function parseScenarioHashStatus(hashStr) {
  if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'empty', state: null, reason: null };

  // Strict segment validation: reject empty segments (#&), malformed %-encoding (URIError), unknown or duplicate keys.
  const segments = raw.split('&');
  const byShort = new Map(HASH_MAP.map(row => [row[0], row]));
  const seen = new Set();
  const next = { ...DEFAULT_STATE };

  if (raw === 'preset=default') {
    return { status: 'valid', state: { ...DEFAULT_STATE }, reason: null };
  }

  for (const seg of segments) {
    if (!seg || !seg.includes('=')) {
      return { status: 'invalid', state: null, reason: 'malformed-hash-segment' };
    }
    const eqIdx = seg.indexOf('=');
    let k;
    let v;
    try {
      k = decodeURIComponent(seg.slice(0, eqIdx).replaceAll('+', ' '));
      v = decodeURIComponent(seg.slice(eqIdx + 1).replaceAll('+', ' '));
    } catch {
      return { status: 'invalid', state: null, reason: 'malformed-hash-uri' };
    }
    if (!byShort.has(k) || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'unknown-or-duplicate-hash-param' };
    }
    seen.add(k);
    const [, stateKey, kind, min, max] = byShort.get(k);
    if (kind === 'int') {
      const p = parseIntStrict(v, min, max);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-int' };
      next[stateKey] = p.value;
    } else if (kind === 'money') {
      const p = parseChfRappenStrict(v, max, { allowDecimalComma: false });
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-money' };
      next[stateKey] = p.rappen;
    } else {
      const p = parseMilliQtyStrict(v, max, { allowDecimalComma: false });
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-qty' };
      next[stateKey] = p.milli;
    }
  }
  if (seen.size === 0) return { status: 'empty', state: null, reason: null };
  const check = computeChEinkaufszoll(next, { evaluationDate: '2026-07-01' });
  if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(hashStr) {
  const res = parseScenarioHashStatus(hashStr);
  return res.status === 'valid' ? res.state : null;
}

const api = {
  LAW_META,
  WERTFREIGRENZE_RAPPEN,
  VAT_DE_MINIMIS_RAPPEN,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  INT_FIELDS,
  MONEY_FIELDS,
  QTY_FIELDS,
  getZurichTodayIso,
  isValidIsoCalendarDate,
  isLawReviewDue,
  fmtChfRappen,
  formatRappenForInput,
  formatMilliForInput,
  parseChfRappenStrict,
  parseMilliQtyStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeChEinkaufszoll,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = api;
return api;
})();
