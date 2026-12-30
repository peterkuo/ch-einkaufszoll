import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getZurichTodayIso,
  isValidIsoCalendarDate,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtChfRappen,
  formatRappenForInput,
  formatMilliForInput,
  parseChfRappenStrict,
  parseMilliQtyStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeChEinkaufszoll
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, static traceRuleVal = —, accessible mobile tabs, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="de-CH"[^>]*\bdata-region="CH"/);
  assert.match(page, /<dialog id="helpDialog"[^>]*aria-labelledby="helpDialogTitle"/);
  assert.match(page, /<strong id="helpDialogTitle"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /role="tablist"/);
  assert.match(page, /role="tab"[^>]*aria-controls="panelResult"/);
  assert.match(page, /id="panelResult"[^>]*role="tabpanel"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width:\s*960px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual de + en dictionary completeness (data-text, data-aria-label, SW update keys)', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['de', 'en']);
  const deKeys = Object.keys(messages.de).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, deKeys);
  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const reqKey of ['checking', 'latest', 'updated', 'updateFailed']) {
      assert.ok(dict[reqKey]?.trim(), `Missing ${lang}.${reqKey}`);
    }
    for (const field of deKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('de-CH'), 'de');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['fr-CH']), 'de');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeChEinkaufszoll AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['statutory-scenario', 'boundary'].includes(c.kind), c.id);
    assert.ok(Array.isArray(c.sourceRefs) && c.sourceRefs.length > 0, c.id);
    assert.ok(Array.isArray(c.derivation) && c.derivation.length > 0, c.id);

    const res = computeChEinkaufszoll(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeChEinkaufszoll failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer cross-field guards, calendar date validation, major CHF JS number consistency & strict parsers', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'adults exceed total travelers', patch: { totalTravelers: '2', adultTravelers17Plus: '3' }, errField: 'adultTravelers17Plus' },
    { name: 'singleOver150StdChf = 150.00', patch: { singleOver150StdChf: '150.00' }, errField: 'singleOver150StdChf' },
    { name: 'singleOver150RedChf = 120.00', patch: { singleOver150RedChf: '120.00' }, errField: 'singleOver150RedChf' }
  ];
  for (const c of contradictions) {
    const r = computeChEinkaufszoll(c.patch, { evaluationDate: '2026-07-01' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-07-01' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  // Real calendar date validation via Date.UTC rejects 2026-02-30
  assert.equal(isValidIsoCalendarDate('2026-02-30'), false);
  assert.equal(isValidIsoCalendarDate('2026-02-28'), true);
  assert.equal(computeChEinkaufszoll({}, { evaluationDate: '2026-02-30' }).ok, false);
  assert.equal(computeChEinkaufszoll({}, { evaluationDate: '2027-01-01' }).ok, false);

  // Accept major CHF JS number consistently with descriptor
  const numRes = computeChEinkaufszoll({ combinableStdChf: 150.05, combinableRedChf: 0, meatKg: 0 }, { evaluationDate: '2026-07-01' });
  assert.equal(numRes.ok, true);
  assert.equal(numRes.vatDueRappen, 1215);
  assert.equal(parseChfRappenStrict(-0.001).ok, false, 'Negative rejected before rounding');
  assert.equal(parseMilliQtyStrict(-0.0001).ok, false, 'Negative qty rejected before rounding');
  assert.equal(parseChfRappenStrict('123,45', 50000000, { allowDecimalComma: true }).rappen, 12345);
  assert.equal(parseMilliQtyStrict('1,001', 500000, { allowDecimalComma: true }).milli, 1001);

  // Conflicting & invalid keys rejected
  assert.equal(computeChEinkaufszoll({ combinableStdChf: '100.00', combinableStdRappen: 10000 }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(computeChEinkaufszoll({ unknownField: 1 }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(computeChEinkaufszoll({ [Symbol('x')]: 1 }, { evaluationDate: '2026-07-01' }).ok, false);
});

test('Scenario hash (#preset=default, invalid #bad=1, #&, #fb=% URIError-safe, duplicate params), formatters & directory names', () => {
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '#preset=default');
  assert.deepEqual(parseScenarioHash('#preset=default'), DEFAULT_STATE);

  const custom = { ...DEFAULT_STATE, totalTravelers: 3, adultTravelers17Plus: 2, singleOver150StdRappen: 45000 };
  const h = encodeScenarioHash(custom);
  assert.deepEqual(parseScenarioHash(h), custom);

  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#&').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#fb=%').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#n=2&n=3').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#n=1&a=2').status, 'invalid');

  assert.equal(fmtChfRappen(120520, 'de'), "CHF\u00A01'205.20");
  assert.equal(fmtChfRappen(120520, 'en'), 'CHF\u00A01,205.20');
  assert.equal(formatRappenForInput(2052), '20.52');
  assert.equal(formatMilliForInput(1001), '1.001');
  assert.equal(typeof getZurichTodayIso(new Date('2026-07-01T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T12:00:00Z')), true);
  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { meatKg: 'abc' }, { evaluationDate: '2026-07-01' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('V2 storage lifecycle, multi-tab conflicts, pendingClear, corrupt recovery, hashchange, reload gate, sw.js & site.js', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', nowIso = '2026-07-01T12:00:00Z', failSetKey = null, failRemoveKey = null, failGetKey = null, shareRejectName = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    let currentNow = new Date(nowIso);
    let throwSetKey = failSetKey;
    let throwRemoveKey = failRemoveKey;
    let throwGetKey = failGetKey;
    let clipboardWrites = 0;
    let lastCopied = '';
    let replaceStateCalls = 0;

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemoveKey && (throwRemoveKey === '*' || k === throwRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    const loc = { protocol: 'https:', origin: 'https://example.test', pathname: '/ch-einkaufszoll/', search: '', hash: initialHash };
    const ctx = {
      Date: FakeDate,
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: fn => { void fn; return 1; },
      clearTimeout: () => {},
      setInterval: fn => { void fn; return 1; },
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-ch-1111-2222-3333' },
      location: loc,
      history: {
        state: null,
        replaceState: (_s, _t, url) => {
          replaceStateCalls++;
          loc.hash = url.includes('#') ? url.slice(url.indexOf('#')) : '';
        }
      },
      navigator: {
        languages: ['de-CH'],
        clipboard: { writeText: async txt => { clipboardWrites++; lastCopied = txt; } },
        share: shareRejectName ? async () => { const e = new Error('abort'); e.name = shareRejectName; throw e; } : undefined
      },
      localStorage,
      document: {
        documentElement: { lang: 'de' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: {
        print: () => {},
        addEventListener: (ev, fn) => {
          if (!winListeners.has(ev)) winListeners.set(ev, []);
          winListeners.get(ev).push(fn);
        }
      },
      messages,
      detectLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      ChEinkaufszollCalc: require('../calc.js')
    };
    runInNewContext(read('app.js'), ctx);
    return {
      store, nodes, makeEl, ctx, winListeners,
      setFailSetKey: k => { throwSetKey = k; },
      setFailRemoveKey: k => { throwRemoveKey = k; },
      setFailGetKey: k => { throwGetKey = k; },
      getClipboardWrites: () => clipboardWrites,
      getLastCopied: () => lastCopied,
      getReplaceStateCalls: () => replaceStateCalls
    };
  }

  // 1. Real V2 save -> reload -> restore -> recompute
  const s1 = bootApp();
  assert.equal(s1.ctx.window.webAppCanReload(), true, 'Clean default state can reload');
  s1.makeEl('presetFamilyBtn').click();
  assert.equal(s1.makeEl('heroTotalOut').textContent, 'CHF\u00A039.05');
  assert.equal(s1.ctx.window.webAppCanReload(), false, 'Unsaved dirty state must block reload');
  s1.makeEl('saveLocalBtn').click();
  assert.equal(s1.store.get('ch-einkaufszoll.storageOptIn'), '1');
  assert.equal(s1.ctx.window.webAppCanReload(), true, 'Saved clean state can reload');

  const savedSnapshot = Object.fromEntries(s1.store.entries());
  const s2 = bootApp({ initialStorage: savedSnapshot });
  assert.equal(s2.makeEl('heroTotalOut').textContent, 'CHF\u00A039.05');

  // 2. Boot with OPTIN=1 + missing V2 or {} enters corrupt recovery
  const sMissingV2 = bootApp({ initialStorage: { 'ch-einkaufszoll.storageOptIn': '1', 'ch-einkaufszoll.storageOptInGen': 'g1' } });
  assert.equal(sMissingV2.makeEl('heroTotalOut').textContent, '—');
  assert.equal(sMissingV2.makeEl('storageBanner').hidden, false);

  const sEmptyObjV2 = bootApp({ initialStorage: { 'ch-einkaufszoll.storageOptIn': '1', 'ch-einkaufszoll.storageOptInGen': 'g1', 'ch-einkaufszoll.state.v2': '{}' } });
  assert.equal(sEmptyObjV2.makeEl('heroTotalOut').textContent, '—');
  assert.equal(sEmptyObjV2.makeEl('storageBanner').hidden, false);

  // 3. Corrupt-recovery corruptSeenRaw conflict check does NOT wipe sibling tab's fresh V2
  sEmptyObjV2.store.set('ch-einkaufszoll.state.v2', savedSnapshot['ch-einkaufszoll.state.v2']);
  sEmptyObjV2.makeEl('recoverStorageBtn').click();
  assert.equal(sEmptyObjV2.store.get('ch-einkaufszoll.state.v2'), savedSnapshot['ch-einkaufszoll.state.v2'], 'Must not wipe sibling tab fresh V2');

  // 4. Invalid hash preserves saved V2 & clears drafts/history on hashchange
  const sBadHash = bootApp({ initialStorage: savedSnapshot, initialHash: '#bad=1' });
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '—');
  assert.equal(sBadHash.store.get('ch-einkaufszoll.state.v2'), savedSnapshot['ch-einkaufszoll.state.v2']);
  assert.equal(sBadHash.ctx.window.webAppCanReload(), false);

  // 5. Fail-Fast clearAllAppStorage + pendingClear write-block + retry
  const sFailClear = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'ch-einkaufszoll.state.v2' });
  sFailClear.makeEl('saveLocalBtn').click();
  assert.equal(sFailClear.store.get('ch-einkaufszoll.storageOptIn'), '1');
  assert.equal(sFailClear.ctx.window.webAppCanReload(), false, 'pendingClear must block reload');
  sFailClear.setFailRemoveKey(null);
  sFailClear.makeEl('clearSavedBtn').click();
  assert.equal(sFailClear.store.size, 0);

  // 6. STORAGE_V2_KEY storage listener triggers cross-tab revoke
  const sListen = bootApp({ initialStorage: savedSnapshot });
  sListen.store.set('ch-einkaufszoll.state.v2', '{"v":2,"data":"sibling"}');
  for (const fn of sListen.winListeners.get('storage') || []) fn({ key: 'ch-einkaufszoll.state.v2' });
  assert.equal(sListen.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false');

  // 7. Stale hash cleared on user edit; AbortError silent; file:// canonical URL
  const sStaleHash = bootApp({ initialHash: '#n=2' });
  assert.equal(sStaleHash.ctx.window.webAppCanReload(), false, 'Active hash blocks reload');
  sStaleHash.makeEl('presetSoloBtn').click();
  assert.ok(sStaleHash.getReplaceStateCalls() >= 1, 'User edit clears stale hash');

  const sAbort = bootApp({ shareRejectName: 'AbortError' });
  sAbort.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sAbort.getClipboardWrites(), 0);

  const sFileShare = bootApp();
  sFileShare.ctx.location.protocol = 'file:';
  sFileShare.ctx.location.origin = 'null';
  sFileShare.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sFileShare.getLastCopied(), 'https://peterkuo.github.io/ch-einkaufszoll/');

  // 8. sw.js checkAndUpdate() preserves remoteRelease, checks isCacheComplete, NEVER deletes nextCache on failure, returns null if priming fails
  {
    const swSrc = read('sw.js');
    assert.match(swSrc, /const CACHE_PREFIX = 'ch-einkaufszoll-'/);
    assert.match(swSrc, /caches\.open\(CACHE\)\.then\(cache => cache\.match\(event\.request\)\)/);
    assert.doesNotMatch(swSrc, /addAll\(ASSETS\)\)\.then\(\(\) => self\.skipWaiting/);

    let deletedCaches = [];
    const swListeners = new Map();
    const swCtx = {
      RELEASE: 'v1',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        open: async () => ({
          addAll: async () => { throw new Error('CacheQuotaExceeded'); },
          match: async () => undefined
        }),
        keys: async () => [],
        delete: async k => { deletedCaches.push(k); return true; }
      },
      fetch: async () => ({ ok: true, text: async () => "const RELEASE = 'v2';\n" }),
      URL, Number, Promise
    };
    runInNewContext(swSrc, swCtx);
    let posted = 'unset';
    let pending = null;
    swListeners.get('message')({
      data: 'check-and-update',
      ports: [{ postMessage: v => { posted = v; } }],
      waitUntil: p => { pending = p; }
    });
    await pending;
    assert.equal(posted, null, 'checkAndUpdate() must return null when priming fails');
    assert.equal(deletedCaches.length, 0, 'checkAndUpdate() must NEVER delete nextCache on failure');
  }

  // 9. P1-01 / P2-02: Missing-V2 same-generation sibling write/clear conflict (null -> non-null caught!)
  {
    const sMissingConflict = bootApp({
      initialStorage: { 'ch-einkaufszoll.storageOptIn': '1', 'ch-einkaufszoll.storageOptInGen': 'g-same' }
    });
    assert.equal(sMissingConflict.makeEl('heroTotalOut').textContent, '—');
    // Sibling tab writes valid V2 under same generation while this tab saw V2 === null
    sMissingConflict.store.set('ch-einkaufszoll.state.v2', savedSnapshot['ch-einkaufszoll.state.v2']);
    sMissingConflict.makeEl('clearSavedBtn').click();
    assert.equal(
      sMissingConflict.store.get('ch-einkaufszoll.state.v2'),
      savedSnapshot['ch-einkaufszoll.state.v2'],
      'P1-01: Clear Saved must NOT wipe sibling V2 when this tab saw V2 as absent (null -> non-null)'
    );

    // Fail-closed: boot read failure (lastKnownV2Known === false) must block Clear Saved from deleting sibling's newly written V2
    const sBootReadFail = bootApp({
      initialStorage: { 'ch-einkaufszoll.storageOptIn': '1', 'ch-einkaufszoll.storageOptInGen': 'g-read-fail' },
      failGetKey: 'ch-einkaufszoll.state.v2'
    });
    assert.equal(sBootReadFail.makeEl('heroTotalOut').textContent, '—');
    sBootReadFail.setFailGetKey(null);
    sBootReadFail.store.set('ch-einkaufszoll.state.v2', savedSnapshot['ch-einkaufszoll.state.v2']);
    sBootReadFail.makeEl('clearSavedBtn').click();
    assert.equal(
      sBootReadFail.store.get('ch-einkaufszoll.state.v2'),
      savedSnapshot['ch-einkaufszoll.state.v2'],
      'R2 P1-01: Unknown baseline (boot V2 read failure) must fail-closed and preserve sibling V2 on Clear Saved'
    );
  }

  // 10. P1-02 / P2-02: Valid hashchange resets Undo/Redo & toast undo and does NOT overwrite saved V2
  {
    const sHashIso = bootApp({ initialStorage: savedSnapshot });
    const v2Before = sHashIso.store.get('ch-einkaufszoll.state.v2');
    sHashIso.makeEl('resetBtn').click(); // populates toastUndoSnapshot + undo history
    assert.equal(sHashIso.makeEl('undoBtn').hidden, false);
    assert.equal(sHashIso.makeEl('undoStepBtn').disabled, false);
    const v2AfterReset = sHashIso.store.get('ch-einkaufszoll.state.v2');
    sHashIso.ctx.location.hash = '#n=2&a=2&cs=360.00&cr=0.00&mt=0.000&bt=0.000&ol=0.000&wn=0.000';
    for (const fn of sHashIso.winListeners.get('hashchange') || []) fn();
    assert.equal(sHashIso.makeEl('heroTotalOut').textContent, 'CHF\u00A017.01');
    assert.equal(sHashIso.makeEl('undoStepBtn').disabled, true, 'P1-02: Valid hashchange must clear Undo stack');
    assert.equal(sHashIso.makeEl('redoStepBtn').disabled, true, 'P1-02: Valid hashchange must clear Redo stack');
    assert.equal(sHashIso.makeEl('undoBtn').hidden, true, 'P1-02: Valid hashchange must clear toast undo');
    assert.equal(sHashIso.store.get('ch-einkaufszoll.state.v2'), v2AfterReset, 'P1-02: Valid hashchange must NOT persist hash to localStorage');
    assert.ok(v2Before);
  }

  // 11. P1-04 / P2-01: download.js aligns to ch-einkaufszoll-${RELEASE} cache and binds Blob URL
  {
    const releaseStr = read('version.js').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || 'v001';
    const offlineLink = { href: 'https://example.test/ch-einkaufszoll/offline.html' };
    const openedNames = [];
    let createdBlob = null;
    const dlCtx = {
      RELEASE: releaseStr,
      window: { addEventListener: () => {} },
      document: {
        getElementById: id => (id === 'offline' ? offlineLink : null),
        addEventListener: () => {}
      },
      navigator: {
        serviceWorker: {
          ready: Promise.resolve({ scope: 'https://example.test/ch-einkaufszoll/' }),
          addEventListener: () => {}
        }
      },
      caches: {
        open: async name => {
          openedNames.push(name);
          return {
            match: async () => ({
              ok: true,
              blob: async () => ({ text: async () => `<!doctype html><script>const RELEASE = '${releaseStr}';</script>` })
            })
          };
        }
      },
      URL: {
        createObjectURL: blob => { createdBlob = blob; return 'blob:ch-einkaufszoll-offline'; }
      },
      Promise
    };
    dlCtx.window.caches = dlCtx.caches;
    runInNewContext(read('download.js'), dlCtx);
    await new Promise(r => setTimeout(r, 20));
    assert.deepEqual(openedNames, [`ch-einkaufszoll-${releaseStr}`]);
    assert.ok(createdBlob);
    assert.equal(offlineLink.href, 'blob:ch-einkaufszoll-offline');
  }

  // 12. P1-03 / P2-01: 4-mode behavioral simulation of site.js (target, installing, early, other) with de-CH lang
  for (const mode of ['target', 'installing', 'early', 'other']) {
    let reloaded = false;
    const statusEl = { dataset: {}, textContent: '', after: () => {} };
    const btnEl = { hidden: true, disabled: false, onclick: null };
    const swCtrlListeners = [];
    const activeW = {
      state: 'activated',
      postMessage: (msg, ports) => {
        if (msg === 'check-and-update' && ports?.[0]) ports[0].postMessage(2);
      }
    };
    let currentController = activeW;
    const targetW = {
      state: mode === 'installing' ? 'installing' : 'installed',
      _listeners: [],
      addEventListener(ev, fn) { if (ev === 'statechange') this._listeners.push(fn); },
      removeEventListener(ev, fn) { this._listeners = this._listeners.filter(x => x !== fn); },
      postMessage(msg) {
        if (msg && msg.type === 'SKIP_WAITING') {
          currentController = mode === 'other' ? { state: 'activated', other: true } : targetW;
          for (const fn of [...swCtrlListeners]) fn();
        }
      }
    };
    const reg = {
      active: activeW,
      waiting: mode === 'target' || mode === 'other' ? targetW : null,
      installing: mode === 'installing' ? targetW : null,
      async update() {
        if (mode === 'early') {
          const earlyW = { state: 'activated', early: true };
          reg.active = earlyW;
          currentController = earlyW;
          for (const fn of [...swCtrlListeners]) fn();
        } else if (mode === 'installing') {
          setTimeout(() => {
            targetW.state = 'installed';
            for (const fn of [...targetW._listeners]) fn();
          }, 5);
        }
      }
    };
    const FakeMC = class {
      constructor() {
        this.port1 = { onmessage: null, close: () => {} };
        this.port2 = { postMessage: d => this.port1.onmessage?.({ data: d }) };
      }
    };
    const siteCtx = {
      RELEASE: 'v1',
      messages,
      MessageChannel: FakeMC,
      setTimeout, clearTimeout,
      matchMedia: () => ({ matches: true }),
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/ch-einkaufszoll/', search: '', href: 'https://example.test/ch-einkaufszoll/', reload: () => { reloaded = true; } },
      history: { state: null, replaceState: () => {} },
      navigator: {
        standalone: true,
        onLine: false,
        serviceWorker: {
          get controller() { return currentController; },
          ready: Promise.resolve(reg),
          register: () => Promise.resolve(reg),
          addEventListener: (ev, fn) => { if (ev === 'controllerchange') swCtrlListeners.push(fn); },
          removeEventListener: (ev, fn) => {
            const idx = swCtrlListeners.indexOf(fn);
            if (idx !== -1) swCtrlListeners.splice(idx, 1);
          }
        }
      },
      document: {
        documentElement: { lang: 'de-CH' },
        visibilityState: 'visible',
        readyState: 'complete',
        getElementById: id => (id === 'update' ? btnEl : (id === 'updateStatus' ? statusEl : null)),
        querySelector: sel => (sel === 'dialog' ? { open: true } : null),
        addEventListener: () => {}
      },
      globalThis: { webAppCanReload: () => true },
      window: { top: null, self: null },
      URL, URLSearchParams, Number, Boolean, Error, Promise, console
    };
    siteCtx.window.top = siteCtx.window;
    siteCtx.window.self = siteCtx.window;
    runInNewContext(read('site.js'), siteCtx);
    await btnEl.onclick();
    if (mode === 'other') {
      assert.equal(statusEl.dataset.text, 'updateFailed', 'other controller must report updateFailed');
      assert.equal(reloaded, false, 'other controller must NOT reload');
    } else {
      assert.equal(statusEl.dataset.text, 'updated', `${mode} mode must report updated`);
      assert.ok(statusEl.textContent.length > 0, 'de-CH lang must resolve German message');
      assert.equal(reloaded, true, `${mode} mode must reload after controllerchange`);
    }
  }

  // 13. P1-04: sw.js serves version.js & offline.html from active release CACHE when offline
  {
    const swListeners = new Map();
    const cachedVersionRes = { ok: true, body: "const RELEASE = 'v001';\n" };
    const cachedOfflineRes = { ok: true, body: '<!doctype html>' };
    const swCtx = {
      RELEASE: 'v001',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        open: async () => ({
          match: async req => {
            if (req.url.endsWith('/version.js')) return cachedVersionRes;
            if (req.url.endsWith('/offline.html')) return cachedOfflineRes;
            return undefined;
          }
        })
      },
      fetch: async () => { throw new Error('Offline'); },
      URL, Promise
    };
    runInNewContext(read('sw.js'), swCtx);
    const fetchHandler = swListeners.get('fetch');
    for (const [p, expectedRes] of [['/ch-einkaufszoll/version.js', cachedVersionRes], ['/ch-einkaufszoll/offline.html', cachedOfflineRes]]) {
      let responded = null;
      fetchHandler({
        request: { method: 'GET', url: `https://peterkuo.github.io${p}` },
        respondWith: pr => { responded = pr; }
      });
      assert.ok(responded, `sw.js must intercept ${p}`);
      assert.equal(await responded, expectedRes, `sw.js must serve cached ${p} offline`);
    }
  }
});
