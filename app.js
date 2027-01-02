'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof ChEinkaufszollCalc !== 'undefined' ? ChEinkaufszollCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('ChEinkaufszollCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getZurichTodayIso,
  isLawReviewDue,
  fmtChfRappen,
  formatRappenForInput,
  formatMilliForInput,
  parseChfRappenStrict,
  parseMilliQtyStrict,
  parseIntStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeChEinkaufszoll,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'ch-einkaufszoll.storageOptIn';
  const OPTIN_GEN_KEY = 'ch-einkaufszoll.storageOptInGen';
  const STORAGE_V2_KEY = 'ch-einkaufszoll.state.v2';
  const STORAGE_V1_KEY = 'ch-einkaufszoll.state.v1';
  const STORAGE_MIRROR_KEY = 'ch-einkaufszoll.state.v2.mirror';
  const LANG_KEY = 'ch-einkaufszoll.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barGoodsVal', 'barAllowanceVal', 'barDutyVal', 'barVatVal',
    'vatOut', 'vatSub',
    'dutyOut', 'dutySub',
    'taxableOut', 'taxableSub',
    'allowanceOut', 'allowanceSub',
    'rowGoodsTotalOut', 'rowAllowanceOut', 'rowDutyFoodOut', 'rowDutyAlcTobOut',
    'rowVatBaseStdOut', 'rowVatBaseRedOut', 'rowVatRawOut',
    'traceRuleVal'
  ]);

  // Strict V2 schema: int types only (never unsupported string/date)
  const SCHEMA_SPEC = Object.freeze({
    totalTravelers: { type: 'int', min: 1, max: 20, default: DEFAULT_STATE.totalTravelers },
    adultTravelers17Plus: { type: 'int', min: 0, max: 20, default: DEFAULT_STATE.adultTravelers17Plus },
    combinableStdRappen: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.combinableStdRappen, v2String: true },
    combinableRedRappen: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.combinableRedRappen, v2String: true },
    singleOver150StdRappen: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.singleOver150StdRappen, v2String: true },
    singleOver150RedRappen: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.singleOver150RedRappen, v2String: true },
    meatMilliKg: { type: 'int', min: 0, max: 500000, default: DEFAULT_STATE.meatMilliKg, v2String: true },
    butterMilliKg: { type: 'int', min: 0, max: 500000, default: DEFAULT_STATE.butterMilliKg, v2String: true },
    oilMilliL: { type: 'int', min: 0, max: 500000, default: DEFAULT_STATE.oilMilliL, v2String: true },
    wineBeerMilliL: { type: 'int', min: 0, max: 500000, default: DEFAULT_STATE.wineBeerMilliL, v2String: true },
    spiritsMilliL: { type: 'int', min: 0, max: 500000, default: DEFAULT_STATE.spiritsMilliL, v2String: true },
    cigarettesPcs: { type: 'int', min: 0, max: 50000, default: DEFAULT_STATE.cigarettesPcs },
    looseTobaccoG: { type: 'int', min: 0, max: 50000, default: DEFAULT_STATE.looseTobaccoG },
    eLiquidMl: { type: 'int', min: 0, max: 50000, default: DEFAULT_STATE.eLiquidMl },
    disposableVapesPcs: { type: 'int', min: 0, max: 5000, default: DEFAULT_STATE.disposableVapesPcs }
  });
  const stateSchema = CK.createStrictStateSchema(SCHEMA_SPEC);

  function validateV2StorageStrict(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    if (!stateSchema.isValidV2(parsed)) return false;
    const payload = (parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
    const expectedKeys = Object.keys(SCHEMA_SPEC);
    const actualKeys = Object.keys(payload).filter(k => k !== 'v' && k !== 'schemaVersion');
    if (actualKeys.length !== expectedKeys.length) return false;
    for (const k of expectedKeys) {
      if (!Object.prototype.hasOwnProperty.call(payload, k)) return false;
    }
    return true;
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['de'])
    : 'de';
  let storageOptIn = false;
  let optInGen = null;
  let lastKnownV2Known = false;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let clearedV2Known = false;
  let clearedV2DuringPendingClear = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let corruptSeenRawKnown = false;
  let corruptSeenRaw = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let midnightTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function todayEvaluationDate() {
    return getZurichTodayIso(new Date());
  }

  // Safe '' fallback in t()
  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.de)) || {};
    return dict[key] ?? '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang === 'de' ? 'de-CH' : 'en';
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorage(): delete data keys FIRST; if ANY fails, return false immediately without touching OPTIN_KEY / OPTIN_GEN_KEY!
  function clearAllAppStorage() {
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    return true;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: 'blocked-write' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Known = true;
          lastKnownV2Raw = serialized;
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Known = false;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2Known = false;
    clearedV2DuringPendingClear = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || pendingClear || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function enterBootCorruptRecovery(genVal, rawVal, rawKnown) {
    storageCorruptError = true;
    corruptSeenGen = genVal;
    corruptSeenRawKnown = Boolean(rawKnown);
    corruptSeenRaw = rawKnown ? rawVal : null;
    lastKnownV2Known = Boolean(rawKnown);
    lastKnownV2Raw = rawKnown ? rawVal : null;
    storageOptIn = false;
    optInGen = genVal;
    updateStorageBanner('corrupt');
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      enterBootCorruptRecovery(null, null, false);
    } else if (optRes.value === '1') {
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      // Boot with OPTIN=1 + missing V2 or missing gen enters corrupt recovery!
      if (!genRes.ok || !rawRes.ok || !genRes.value || rawRes.value === null) {
        enterBootCorruptRecovery(genRes.ok ? genRes.value : null, rawRes.ok ? rawRes.value : null, rawRes.ok);
      } else {
        const bootGen = genRes.value;
        const langRes = safeGetStorageItem(LANG_KEY);
        if (langRes.ok && (langRes.value === 'de' || langRes.value === 'en')) {
          currentLang = langRes.value;
        }
        try {
          const parsed = JSON.parse(rawRes.value);
          if (validateV2StorageStrict(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeChEinkaufszoll(candidate, { evaluationDate: '2026-07-01' }).ok) {
              state = candidate;
              storageOptIn = true;
              optInGen = bootGen;
              lastKnownV2Known = true;
              lastKnownV2Raw = rawRes.value;
            } else {
              enterBootCorruptRecovery(bootGen, rawRes.value, true);
            }
          } else {
            enterBootCorruptRecovery(bootGen, rawRes.value, true);
          }
        } catch {
          enterBootCorruptRecovery(bootGen, rawRes.value, true);
        }
      }
    }

    // Invalid scenario hash loads DEFAULT_STATE without overwriting saved V2!
    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  // Clear stale hash (valid or invalid) on ANY user edit so URL never disagrees with live state
  function clearStaleHashOnUserAction() {
    if (activeHashError) activeHashError = null;
    if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
    }
  }

  const PRESET_BTN_MAP = [
    ['soloGroceryRun', 'presetSoloBtn'],
    ['coupleWeekend', 'presetCoupleBtn'],
    ['familyWithElectronics', 'presetFamilyBtn'],
    ['dutyFreeUnder150', 'presetDutyFreeBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState(errorField = null) {
    const syncInt = (domId, key, val) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, key) || errorField === key;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, key)) {
        inp.value = String(val);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    const syncMoney = (domId, draftKey, valRappen) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey) || errorField === draftKey;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatRappenForInput(valRappen);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    const syncQty = (domId, draftKey, valMilli) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey) || errorField === draftKey;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatMilliForInput(valMilli);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    syncInt('totalTravelersIn', 'totalTravelers', state.totalTravelers);
    syncInt('adultTravelers17PlusIn', 'adultTravelers17Plus', state.adultTravelers17Plus);
    syncMoney('combinableStdIn', 'combinableStdChf', state.combinableStdRappen);
    syncMoney('combinableRedIn', 'combinableRedChf', state.combinableRedRappen);
    syncMoney('singleOver150StdIn', 'singleOver150StdChf', state.singleOver150StdRappen);
    syncMoney('singleOver150RedIn', 'singleOver150RedChf', state.singleOver150RedRappen);
    syncQty('meatKgIn', 'meatKg', state.meatMilliKg);
    syncQty('butterKgIn', 'butterKg', state.butterMilliKg);
    syncQty('oilLIn', 'oilL', state.oilMilliL);
    syncQty('wineBeerLIn', 'wineBeerL', state.wineBeerMilliL);
    syncQty('spiritsLIn', 'spiritsL', state.spiritsMilliL);
    syncInt('cigarettesPcsIn', 'cigarettesPcs', state.cigarettesPcs);
    syncInt('looseTobaccoGIn', 'looseTobaccoG', state.looseTobaccoG);
    syncInt('eLiquidMlIn', 'eLiquidMl', state.eLiquidMl);
    syncInt('disposableVapesPcsIn', 'disposableVapesPcs', state.disposableVapesPcs);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message, errorField = null) {
    lastValidResult = null;
    syncControlsFromState(errorField);
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barGoodsFill', 'barAllowanceFill', 'barDutyFill', 'barVatFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'adults-exceed-travelers': return t('errAdultsExceed');
      case 'single-item-must-exceed-150': return t('errSingleItem150');
      case 'out-of-effective-window':
      case 'no-matching-rule-set':
      case 'date-outside-all-rulesets': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    const liveDate = todayEvaluationDate();
    lastEvaluatedDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason), res.errorField);
      return false;
    }

    syncControlsFromState(null);
    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = r => fmtChfRappen(r, currentLang);
    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.totalDueRappen);
    if (el('heroSubOut')) {
      el('heroSubOut').textContent = currentLang === 'de'
        ? `Zoll ${f(res.totalCustomsDutyRappen)} + MWST ${f(res.vatDueRappen)} · Warenwert ${f(res.totalNetGoodsRappen)}`
        : `Duty ${f(res.totalCustomsDutyRappen)} + VAT ${f(res.vatDueRappen)} · Net goods ${f(res.totalNetGoodsRappen)}`;
    }

    const pill = el('statusPill');
    const pNotice = el('policyNotice');
    if (pill) {
      if (res.totalDueRappen === 0 && !res.deMinimisWaived) {
        pill.textContent = t('statusExempt');
        pill.dataset.status = 'ok';
        if (pNotice) { pNotice.textContent = t('policyNoticeExempt'); pNotice.hidden = false; }
      } else if (res.deMinimisWaived) {
        pill.textContent = t('statusDeMinimis');
        pill.dataset.status = 'info';
        if (pNotice) { pNotice.textContent = t('policyNoticeDeMinimis'); pNotice.hidden = false; }
      } else if (!res.vatTriggered && res.totalCustomsDutyRappen > 0) {
        pill.textContent = t('statusDutyOnly');
        pill.dataset.status = 'warn';
        if (pNotice) { pNotice.textContent = t('policyNoticeDutyOnly'); pNotice.hidden = false; }
      } else {
        pill.textContent = t('statusTaxable');
        pill.dataset.status = 'warn';
        if (pNotice) { pNotice.textContent = t('policyNoticeTaxable'); pNotice.hidden = false; }
      }
    }

    const maxBar = Math.max(res.totalNetGoodsRappen, res.groupWertfreigrenzeRappen, res.totalDueRappen, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barGoodsFill')) el('barGoodsFill').style.width = pct(res.totalNetGoodsRappen);
    if (el('barAllowanceFill')) el('barAllowanceFill').style.width = pct(res.appliedAllowanceRappen);
    if (el('barDutyFill')) el('barDutyFill').style.width = pct(res.totalCustomsDutyRappen);
    if (el('barVatFill')) el('barVatFill').style.width = pct(res.vatDueRappen);

    if (el('barGoodsVal')) el('barGoodsVal').textContent = f(res.totalNetGoodsRappen);
    if (el('barAllowanceVal')) el('barAllowanceVal').textContent = f(res.appliedAllowanceRappen);
    if (el('barDutyVal')) el('barDutyVal').textContent = f(res.totalCustomsDutyRappen);
    if (el('barVatVal')) el('barVatVal').textContent = f(res.vatDueRappen);

    if (el('vatOut')) el('vatOut').textContent = f(res.vatDueRappen);
    if (el('vatSub')) {
      el('vatSub').textContent = res.deMinimisWaived
        ? (currentLang === 'de' ? `Roh ${f(res.vatRawRappen)} ≤ CHF 5.00` : `Raw ${f(res.vatRawRappen)} ≤ CHF 5.00`)
        : `8.1%: ${f(res.vatStdRappen)} · 2.6%: ${f(res.vatRedRappen)}`;
    }

    if (el('dutyOut')) el('dutyOut').textContent = f(res.totalCustomsDutyRappen);
    if (el('dutySub')) {
      el('dutySub').textContent = currentLang === 'de'
        ? `Lebensm. ${f(res.dutyReducedClassRappen)} · Alk./Tab. ${f(res.dutyStandardClassRappen)}`
        : `Food ${f(res.dutyReducedClassRappen)} · Alc./Tob. ${f(res.dutyStandardClassRappen)}`;
    }

    if (el('taxableOut')) el('taxableOut').textContent = f(res.taxableGoodsTotalRappen);
    if (el('taxableSub')) {
      el('taxableSub').textContent = `8.1%: ${f(res.taxableGoodsStdRappen)} · 2.6%: ${f(res.taxableGoodsRedRappen)}`;
    }

    if (el('allowanceOut')) el('allowanceOut').textContent = f(res.appliedAllowanceRappen);
    if (el('allowanceSub')) {
      el('allowanceSub').textContent = currentLang === 'de'
        ? `Gruppenlimite: ${f(res.groupWertfreigrenzeRappen)}`
        : `Group limit: ${f(res.groupWertfreigrenzeRappen)}`;
    }

    if (el('rowGoodsTotalOut')) el('rowGoodsTotalOut').textContent = f(res.totalNetGoodsRappen);
    if (el('rowAllowanceOut')) el('rowAllowanceOut').textContent = f(res.appliedAllowanceRappen);
    if (el('rowDutyFoodOut')) el('rowDutyFoodOut').textContent = f(res.dutyReducedClassRappen);
    if (el('rowDutyAlcTobOut')) el('rowDutyAlcTobOut').textContent = f(res.dutyStandardClassRappen);
    if (el('rowVatBaseStdOut')) el('rowVatBaseStdOut').textContent = f(res.vatBaseStdRappen);
    if (el('rowVatBaseRedOut')) el('rowVatBaseRedOut').textContent = f(res.vatBaseRedRappen);
    if (el('rowVatRawOut')) el('rowVatRawOut').textContent = f(res.vatRawRappen);
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  const bindInt = (domId, key, min, max) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, key)) {
        inp.value = String(state[key]);
      }
    });
    inp.addEventListener('input', () => {
      clearStaleHashOnUserAction();
      const raw = inp.value;
      const parsed = parseIntStrict(raw, min, max);
      if (parsed.ok) {
        delete drafts[key];
        commitState({ ...state, [key]: parsed.value });
      } else {
        drafts[key] = raw;
        render();
      }
    });
  };

  const bindMoney = (domId, draftKey, rappenKey, maxRappen) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatRappenForInput(state[rappenKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearStaleHashOnUserAction();
      const raw = inp.value;
      const parsed = parseChfRappenStrict(raw, maxRappen, { allowDecimalComma: true });
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [rappenKey]: parsed.rappen });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  const bindQty = (domId, draftKey, milliKey, maxMilli) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatMilliForInput(state[milliKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearStaleHashOnUserAction();
      const raw = inp.value;
      const parsed = parseMilliQtyStrict(raw, maxMilli, { allowDecimalComma: true });
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [milliKey]: parsed.milli });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  bindInt('totalTravelersIn', 'totalTravelers', 1, 20);
  bindInt('adultTravelers17PlusIn', 'adultTravelers17Plus', 0, 20);
  bindMoney('combinableStdIn', 'combinableStdChf', 'combinableStdRappen', 50000000);
  bindMoney('combinableRedIn', 'combinableRedChf', 'combinableRedRappen', 50000000);
  bindMoney('singleOver150StdIn', 'singleOver150StdChf', 'singleOver150StdRappen', 50000000);
  bindMoney('singleOver150RedIn', 'singleOver150RedChf', 'singleOver150RedRappen', 50000000);
  bindQty('meatKgIn', 'meatKg', 'meatMilliKg', 500000);
  bindQty('butterKgIn', 'butterKg', 'butterMilliKg', 500000);
  bindQty('oilLIn', 'oilL', 'oilMilliL', 500000);
  bindQty('wineBeerLIn', 'wineBeerL', 'wineBeerMilliL', 500000);
  bindQty('spiritsLIn', 'spiritsL', 'spiritsMilliL', 500000);
  bindInt('cigarettesPcsIn', 'cigarettesPcs', 0, 50000);
  bindInt('looseTobaccoGIn', 'looseTobaccoG', 0, 50000);
  bindInt('eLiquidMlIn', 'eLiquidMl', 0, 50000);
  bindInt('disposableVapesPcsIn', 'disposableVapesPcs', 0, 5000);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearStaleHashOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  function performReset() {
    clearStaleHashOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) showToast(t('toastReset'), { withUndo: true });
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    clearStaleHashOnUserAction();
    state = { ...toastUndoSnapshot.state };
    drafts = {};
    editingDomId = null;
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    clearStaleHashOnUserAction();
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    clearStaleHashOnUserAction();
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'de' ? 'en' : 'de';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen && !pendingClear && !storageCorruptError) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  // Accessible mobile tablist with aria-selected, tabindex, and ArrowLeft/ArrowRight keyboard navigation
  const tabBtns = [...document.querySelectorAll('.tab-btn')];
  function activateTab(btn, { focus = false } = {}) {
    const tab = btn.dataset.tab || 'result';
    const grid = document.querySelector('.workbench-grid');
    if (grid) grid.dataset.activeTab = tab;
    for (const b of tabBtns) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
    if (focus && typeof btn.focus === 'function') btn.focus();
  }
  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + tabBtns.length) % tabBtns.length;
        activateTab(tabBtns[nextIdx], { focus: true });
      }
    });
  });

  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = x => fmtChfRappen(x, currentLang);
    const rulePrefix = currentLang === 'de' ? 'Regel' : 'Rule';
    return [
      `${t('appTitle')} (2026 · CH)`,
      `${rulePrefix}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('heroLabel')}: ${f(r.totalDueRappen)}`,
      `${t('kpiVatLabel')}: ${f(r.vatDueRappen)} (8.1%: ${f(r.vatStdRappen)}, 2.6%: ${f(r.vatRedRappen)})`,
      `${t('kpiDutyLabel')}: ${f(r.totalCustomsDutyRappen)}`,
      `${t('rowGoodsTotalLabel')}: ${f(r.totalNetGoodsRappen)}`,
      `${t('kpiAllowanceLabel')}: ${f(r.appliedAllowanceRappen)} / ${f(r.groupWertfreigrenzeRappen)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_CHF', 'RuleSet', 'EvaluationDate'],
      ['Total_Net_Goods', formatRappenForInput(r.totalNetGoodsRappen), r.ruleSetId, r.evaluationDate],
      ['Group_Wertfreigrenze', formatRappenForInput(r.groupWertfreigrenzeRappen), r.ruleSetId, r.evaluationDate],
      ['Applied_Allowance', formatRappenForInput(r.appliedAllowanceRappen), r.ruleSetId, r.evaluationDate],
      ['Taxable_Goods_8_1_Pct', formatRappenForInput(r.taxableGoodsStdRappen), r.ruleSetId, r.evaluationDate],
      ['Taxable_Goods_2_6_Pct', formatRappenForInput(r.taxableGoodsRedRappen), r.ruleSetId, r.evaluationDate],
      ['Duty_Foodstuffs', formatRappenForInput(r.dutyReducedClassRappen), r.ruleSetId, r.evaluationDate],
      ['Duty_Alcohol_Tobacco', formatRappenForInput(r.dutyStandardClassRappen), r.ruleSetId, r.evaluationDate],
      ['Total_Customs_Duty', formatRappenForInput(r.totalCustomsDutyRappen), r.ruleSetId, r.evaluationDate],
      ['VAT_8_1_Pct', formatRappenForInput(r.vatStdRappen), r.ruleSetId, r.evaluationDate],
      ['VAT_2_6_Pct', formatRappenForInput(r.vatRedRappen), r.ruleSetId, r.evaluationDate],
      ['VAT_Raw_Before_CHF5_Check', formatRappenForInput(r.vatRawRappen), r.ruleSetId, r.evaluationDate],
      ['VAT_Due_After_CHF5_Check', formatRappenForInput(r.vatDueRappen), r.ruleSetId, r.evaluationDate],
      ['Total_Due_Swiss_Border', formatRappenForInput(r.totalDueRappen), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ch-einkaufszoll-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? 'https://peterkuo.github.io/ch-einkaufszoll/'
      : `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  function verifyCanClearOwnedStorage() {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      return { ok: false, reason: 'read-error' };
    }
    // Fail-closed: if storage has no gen AND no V2, clearing is a harmless no-op.
    if (!liveGenRes.value && liveV2Res.value === null) {
      return { ok: true, reason: null };
    }
    const genOk = optInGen !== null && liveGenRes.value === optInGen;
    if (!genOk) return { ok: false, reason: 'conflict' };
    if (pendingClear) {
      if (!clearedV2Known || liveV2Res.value !== clearedV2DuringPendingClear) {
        return { ok: false, reason: 'conflict' };
      }
    } else if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
      return { ok: false, reason: 'conflict' };
    }
    return { ok: true, reason: null };
  }

  // Opt-in / opt-out with 2-phase commit, fail-fast clearAllAppStorage, pendingClear write-block, and owned retry rollback
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const check = verifyCanClearOwnedStorage();
      if (!check.ok) {
        if (check.reason === 'conflict') handleCrossTabRevoke();
        else showToast(t('toastClearFailed'));
        return;
      }
      const removedOk = clearAllAppStorage();
      if (!removedOk) {
        storageOptIn = false;
        pendingClear = true;
        const postV2 = safeGetStorageItem(STORAGE_V2_KEY);
        clearedV2Known = postV2.ok;
        clearedV2DuringPendingClear = postV2.ok ? postV2.value : null;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      lastKnownV2Known = false;
      lastKnownV2Raw = null;
      pendingClear = false;
      clearedV2Known = false;
      clearedV2DuringPendingClear = null;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    if (pendingClear) {
      showToast(t('toastClearFailed'));
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    const isOwnedRetry = optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen;
    if (isOwnedRetry) {
      const prevStateRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!prevStateRes.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      if (!lastKnownV2Known || prevStateRes.value !== lastKnownV2Raw) {
        handleCrossTabRevoke();
        return;
      }
      const prevStateRaw = prevStateRes.value;
      const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
      let wroteV2 = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, nextRaw);
        wroteV2 = true;
        localStorage.setItem(LANG_KEY, currentLang);
        lastKnownV2Known = true;
        lastKnownV2Raw = nextRaw;
        storageOptIn = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        if (wroteV2) {
          try {
            if (prevStateRaw !== null) localStorage.setItem(STORAGE_V2_KEY, prevStateRaw);
            else localStorage.removeItem(STORAGE_V2_KEY);
          } catch { /* ignore */ }
        }
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastQuotaFail'));
      }
      return;
    }

    // 2-phase commit: write OPTIN_GEN_KEY, STORAGE_V2_KEY, LANG_KEY first; commit OPTIN_KEY = '1' LAST!
    const nextGen = newGenToken();
    const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(STORAGE_V2_KEY, nextRaw);
      localStorage.setItem(LANG_KEY, currentLang);
      localStorage.setItem(OPTIN_KEY, '1');
      lastKnownV2Known = true;
      lastKnownV2Raw = nextRaw;
      storageOptIn = true;
      optInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackOk = false;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackOk = clearAllAppStorage();
      }
      storageOptIn = false;
      optInGen = rollbackOk ? null : nextGen;
      if (!rollbackOk) {
        pendingClear = true;
        const postV2 = safeGetStorageItem(STORAGE_V2_KEY);
        clearedV2Known = postV2.ok;
        clearedV2DuringPendingClear = postV2.ok ? postV2.value : null;
      }
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  el('clearSavedBtn')?.addEventListener('click', () => {
    const check = verifyCanClearOwnedStorage();
    if (!check.ok) {
      if (check.reason === 'conflict') handleCrossTabRevoke();
      else showToast(t('toastClearFailed'));
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      pendingClear = true;
      const postV2 = safeGetStorageItem(STORAGE_V2_KEY);
      clearedV2Known = postV2.ok;
      clearedV2DuringPendingClear = postV2.ok ? postV2.value : null;
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Known = false;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2Known = false;
    clearedV2DuringPendingClear = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRawKnown = false;
    corruptSeenRaw = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const sameGen = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    const sameRaw = corruptSeenRawKnown && liveV2Res.value === corruptSeenRaw;
    if (sameGen && sameRaw) {
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return;
      }
    } else {
      // Sibling tab replaced storage while we were in corrupt recovery — do not wipe sibling tab's data!
      storageCorruptError = false;
      corruptSeenGen = null;
      corruptSeenRawKnown = false;
      corruptSeenRaw = null;
      handleCrossTabRevoke();
      render();
      return;
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRawKnown = false;
    corruptSeenRaw = null;
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Known = false;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2Known = false;
    clearedV2DuringPendingClear = null;
    updateStorageBanner('none');
    render();
  });

  // Listen to OPTIN_KEY, OPTIN_GEN_KEY, AND STORAGE_V2_KEY for multi-tab conflict detection
  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY || e.key === STORAGE_V2_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (storageOptIn) {
        if (!liveOptRes.ok || !liveGenRes.ok || !liveV2Res.ok ||
            liveOptRes.value !== '1' || liveGenRes.value !== optInGen ||
            (lastKnownV2Known && liveV2Res.value !== lastKnownV2Raw)) {
          handleCrossTabRevoke();
        }
      }
    }
  });

  // Safe reload gate for site.js SW updates
  window.webAppCanReload = () => {
    if (pendingClear || storageCorruptError || activeHashError) return false;
    if (!lastValidResult || !lastValidResult.ok || Object.keys(drafts).length > 0) return false;
    if (typeof location !== 'undefined' && location.hash) return false;
    if (!storageOptIn && !statesMatch(state, DEFAULT_STATE)) return false;
    return true;
  };

  window.addEventListener('beforeprint', () => {
    printDetailsState = [];
    for (const d of document.querySelectorAll('details.sub-section')) {
      printDetailsState.push([d, Boolean(d.open)]);
      d.open = true;
    }
    render();
  });
  window.addEventListener('afterprint', () => {
    if (Array.isArray(printDetailsState)) {
      for (const [d, wasOpen] of printDetailsState) d.open = wasOpen;
      printDetailsState = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  // Europe/Zurich 60s date rollover watcher (cleared on pagehide, restarted on pageshow)
  function startDateRolloverWatcher() {
    clearInterval(midnightTimer);
    midnightTimer = setInterval(() => {
      const today = todayEvaluationDate();
      if (lastEvaluatedDate && today !== lastEvaluatedDate) {
        render();
      }
    }, 60000);
  }
  startDateRolloverWatcher();
  window.addEventListener('pagehide', () => {
    clearInterval(midnightTimer);
    midnightTimer = null;
  });
  window.addEventListener('pageshow', () => {
    startDateRolloverWatcher();
    const today = todayEvaluationDate();
    if (lastEvaluatedDate && today !== lastEvaluatedDate) {
      render();
    }
  });

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      drafts = {};
      editingDomId = null;
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...h.state };
      clearAllHistory(state);
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
