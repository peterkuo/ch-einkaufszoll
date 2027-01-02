'use strict';

const messages = {
  de: {
    appTitle: 'CH Einkaufszoll & MWST',
    regionBadge: 'CH · 2026 · CHF 150',
    langToggleLabel: 'EN',
    ariaLangToggle: 'Sprache auf Englisch wechseln',
    ariaUndo: 'Rückgängig',
    ariaRedo: 'Wiederholen',
    ariaShare: 'App-Link teilen',
    ariaHelp: 'Hilfe, Quellen und Speicher',
    ariaMobileTabs: 'Rechner-Bereiche',
    ariaPresets: 'Beispiel-Szenarien',
    tabResult: 'Ergebnis',
    tabInput: 'Eingaben',
    tabDetail: 'Details',
    heroLabel: 'Total Zoll & Schweizer MWST (2026)',
    statusExempt: 'Abgabenfrei (≤ CHF 150 & Freimengen)',
    statusDeMinimis: 'MWST erlassen (≤ CHF 5 Bagatellgrenze)',
    statusDutyOnly: 'Nur Zoll (Warenwert ≤ CHF 150)',
    statusTaxable: 'MWST- und/oder Zollpflichtig',
    statusInvalid: 'Ungültige Eingabe',
    barGoodsLabel: 'Warenwert netto',
    barAllowanceLabel: 'Wertfreigrenze',
    barDutyLabel: 'Zollabgaben',
    barVatLabel: 'Schweizer MWST',
    kpiVatLabel: 'Schweizer MWST (8.1% / 2.6%)',
    kpiDutyLabel: 'Zoll auf Mehrmengen',
    kpiTaxableLabel: 'MWST-pflichtiger Warenwert',
    kpiAllowanceLabel: 'Angerechnete Wertfreigrenze',
    compareTitle: 'Aufschlüsselung Zoll & Einfuhrsteuer (2026)',
    traceLabel: 'Aktive Regel',
    rowGoodsTotalLabel: 'Netto-Warenwert gesamt (ohne ausl. MWST)',
    rowAllowanceLabel: 'Gewährte Wertfreigrenze (CHF 150 / Pers.)',
    rowDutyFoodLabel: 'Zoll Lebensmittel (Fleisch, Butter, Öle)',
    rowDutyAlcTobLabel: 'Zoll Alkohol & Tabak (ab 17 J.)',
    rowVatBaseStdLabel: 'MWST-Basis Normalsatz 8.1% (inkl. Zoll)',
    rowVatBaseRedLabel: 'MWST-Basis Reduzierter Satz 2.6% (inkl. Zoll)',
    rowVatRawLabel: 'Berechnete MWST vor CHF-5-Prüfung',
    copySummary: 'Zusammenfassung kopieren',
    exportCsv: 'CSV exportieren',
    printBtn: 'A4 drucken',
    shareBtn: 'Teilen',
    shareIncludeLabel: 'Szenario einschliessen',
    inputsTitle: 'Reisende, Warenwert & Freimengen',
    reset: 'Zurücksetzen',
    presetSolo: 'Einkauf (1 Pers.)',
    presetCouple: 'Paar (2 Pers.)',
    presetFamily: 'Familie + Gerät >150',
    presetDutyFree: 'Zollfrei (≤ CHF 150)',
    travelersLabel: 'Anzahl Personen gesamt (inkl. Kinder)',
    adults17Label: 'Davon Personen ab 17 Jahren (Alkohol/Tabak)',
    combStdLabel: 'Waren 8.1% (je Artikel ≤ CHF 150, netto)',
    combRedLabel: 'Waren 2.6% (Lebensmittel/Bücher ≤ 150, netto)',
    singleSectionTitle: 'Einzelgegenstände über CHF 150 (nicht aufteilbar)',
    singleStdLabel: 'Einzelgegenstände > CHF 150 (8.1%, netto)',
    singleRedLabel: 'Einzelgegenstände > CHF 150 (2.6%, netto)',
    foodSectionTitle: 'Sensible Lebensmittel (QuickZoll-Aufrundung 0.1 kg/L)',
    meatLabel: 'Fleisch & Zubereitungen (>20% Fleisch = Gesamtgewicht, kg)',
    butterLabel: 'Butter & Rahm ≥15% Fett (kg / L)',
    oilLabel: 'Speiseöle, Fette, Margarine (kg / L)',
    alcTobSectionTitle: 'Alkohol & Tabak (Freimengen nur ab 17 Jahren)',
    wineLabel: 'Alkohol ≤18% Vol. (Wein, Bier, L)',
    spiritsLabel: 'Alkohol >18% Vol. (Spirituosen, L)',
    cigsLabel: 'Zigaretten / Zigarren / Erhitzer / Pods (Stk.)',
    looseTobLabel: 'Anderer Tabak / Drehtabak (g)',
    eLiquidLabel: 'Nikotinhaltiges E-Liquid (mL)',
    dispVapesLabel: 'Einweg-E-Zigaretten (Stk.)',
    policyNoticeExempt: 'Gesamtwert ≤ CHF 150 pro Person und alle Mengen innerhalb der Freimengen: Keine Abgaben fällig.',
    policyNoticeDeMinimis: 'Berechnete MWST ≤ CHF 5.00 je Veranlagungsverfügung (SR 641.204 Art. 1 Bst. d): Einfuhrsteuer wird nicht erhoben.',
    policyNoticeDutyOnly: 'Netto-Warenwert ≤ CHF 150 pro Person (keine MWST), aber Freimengen überschritten: Zollabgaben auf Mehrmengen fällig.',
    policyNoticeTaxable: 'Über CHF 150/Pers. oder Einzelgegenstand > CHF 150: MWST auf steuerbaren Warenwert plus allfällige Zollabgaben (MWSTG Art. 54 Abs. 3). QuickZoll rundet Gewichte/Volumen auf 0.1 kg/L auf.',
    errAdultsExceed: 'Personen ab 17 Jahren dürfen die Gesamtzahl der Reisenden nicht überschreiten.',
    errSingleItem150: 'Einzelgegenstände in diesem Feld müssen CHF 0.00 oder streng über CHF 150.00 betragen (Artikel ≤ CHF 150 oben erfassen).',
    errOutOfWindow: 'Das aktuelle Datum liegt ausserhalb des Geltungsfensters 2026 (2026-01-01 bis 2026-12-31).',
    errInvalidInput: 'Bitte prüfen Sie die markierten Eingaben (nur nicht-negative gültige Zahlen ohne Tausendertrennzeichen).',
    errInvalidHash: 'Der geteilte Szenario-Link ist ungültig oder unvollständig. Standardwerte wurden geladen.',
    errCorruptStorage: 'Gespeicherte lokale Daten sind beschädigt oder unvollständig. Bitte Speicher zurücksetzen.',
    lawReviewText: 'Hinweis: Das Prüffenster 2026 ist erreicht/überschritten. Bitte aktuelle BAZG-Sätze auf bazg.admin.ch prüfen.',
    storageRecoveryMsg: 'Gespeicherte Daten konnten nicht geladen werden oder sind unvollständig. Standardwerte aktiv.',
    storageRecoverBtn: 'Speicher zurücksetzen',
    storageConflictMsg: 'Ein anderer Tab hat den lokalen Speicher geändert. Speichern wurde pausiert, um Daten nicht zu überschreiben.',
    storageDismissBtn: 'Schliessen',
    errorRecovery: 'Unerwarteter Fehler. Eingaben zurücksetzen oder Seite neu laden.',
    helpTitle: 'Hilfe, Rechtsgrundlagen & Lokaler Speicher',
    closeBtn: 'Schliessen',
    saveLocalLabel: 'Eingaben in diesem Browser speichern',
    clearSavedBtn: 'Gespeicherte Daten löschen',
    sourcesTitle: 'Offizielle 2026 Rechtsgrundlagen (BAZG / Fedlex)',
    sourcesBody: 'Wertfreigrenze CHF 150/Person/Tag ab 01.01.2025 (SR 641.204 Art. 1 Bst. c, Art. 2 Abs. 1–3); Bagatellgrenze CHF 5 je Veranlagungsverfügung (Art. 1 Bst. d); MWST 8.1% / 2.6% inkl. Zoll in Bemessungsgrundlage (MWSTG SR 641.20 Art. 25, 53–55); Freimengen & Pauschalansätze (ZV SR 631.01 Art. 65, ZV-EFD SR 631.011 Anhang 1); QuickZoll-Nutzungsbedingungen vom 02.06.2026 (Aufrundung Gewicht/Volumen auf 0.1 kg/L, Zweistufen-MWST, Vortages-Devisenverkaufskurs). Hinweis: CHF-0.01-Rundung, 8.1%-Erstzuordnung bei Mehrpersonen-Mix und gierige Tabak-Quotenverteilung sind transparente Schätzkonventionen; am besetzten Zoll kann Barrundung auf 5 Rappen gelten. Gilt nur für privaten Reiseverkehr (nicht Post/Kurier).',
    updates: 'Updates & Offline-Kopie',
    updateBtn: 'Nach Update suchen',
    browserUpdates: 'Diese Web-App speichert Updates automatisch für die Offline-Nutzung.',
    checking: 'Suche nach Update…',
    latest: 'Bereits auf dem neuesten Stand.',
    updated: 'Update bereit — Seite wird neu geladen…',
    updateFailed: 'Update-Prüfung fehlgeschlagen oder derzeit nicht anwendbar.',
    offlineLink: 'Offline-HTML herunterladen',
    downloadHelp: 'Einzeldatei für Offline-Nutzung mit SHA-256 CSP (kein Internet erforderlich).',
    fixedVersion: 'Offline-Einzeldatei (feste Version ohne automatische Updates).',
    copied: 'Zusammenfassung kopiert',
    csvDownloaded: 'CSV heruntergeladen',
    shareCopied: 'Link in Zwischenablage kopiert',
    shareFailed: 'Kopieren fehlgeschlagen',
    toastReset: 'Eingaben zurückgesetzt',
    toastSavedClear: 'Lokale Daten gelöscht',
    toastSaveFailed: 'Speichern fehlgeschlagen (Speicher voll oder blockiert)',
    toastQuotaFail: 'Lokaler Speicher nicht verfügbar',
    toastClearFailed: 'Löschen fehlgeschlagen — bitte erneut versuchen',
    undoBtn: 'Rückgängig',
    author: "TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.",
    shareApp: "Diese App teilen"
  },
  en: {
    appTitle: 'Swiss Shopping Duty & VAT',
    regionBadge: 'CH · 2026 · CHF 150',
    langToggleLabel: 'DE',
    ariaLangToggle: 'Switch language to German',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help, sources and local storage',
    ariaMobileTabs: 'Calculator sections',
    ariaPresets: 'Scenario presets',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Total Swiss Duty & Import VAT (2026)',
    statusExempt: 'Duty & VAT Free (≤ CHF 150 & Quotas)',
    statusDeMinimis: 'VAT Waived (≤ CHF 5 De Minimis)',
    statusDutyOnly: 'Duty Only (Goods Value ≤ CHF 150)',
    statusTaxable: 'Swiss VAT and/or Customs Duty Due',
    statusInvalid: 'Invalid Input',
    barGoodsLabel: 'Net goods value',
    barAllowanceLabel: 'Free allowance',
    barDutyLabel: 'Customs duty',
    barVatLabel: 'Swiss VAT',
    kpiVatLabel: 'Swiss Import VAT (8.1% / 2.6%)',
    kpiDutyLabel: 'Excess-Quantity Customs Duty',
    kpiTaxableLabel: 'VAT-Taxable Goods Value',
    kpiAllowanceLabel: 'Applied Duty-Free Allowance',
    compareTitle: 'Customs Duty & Import VAT Breakdown (2026)',
    traceLabel: 'Active rule',
    rowGoodsTotalLabel: 'Total Net Goods Value (excl. foreign VAT)',
    rowAllowanceLabel: 'Applied Wertfreigrenze (CHF 150 / person)',
    rowDutyFoodLabel: 'Foodstuffs Duty (Meat, Butter, Oils)',
    rowDutyAlcTobLabel: 'Alcohol & Tobacco Duty (Age 17+)',
    rowVatBaseStdLabel: 'Standard 8.1% VAT Base (incl. duty)',
    rowVatBaseRedLabel: 'Reduced 2.6% VAT Base (incl. duty)',
    rowVatRawLabel: 'Calculated VAT Before CHF 5 Check',
    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'Travelers, Goods Value & Quotas',
    reset: 'Reset',
    presetSolo: 'Solo Run (1 pers.)',
    presetCouple: 'Couple (2 pers.)',
    presetFamily: 'Family + Item >150',
    presetDutyFree: 'Duty-Free (≤ 150)',
    travelersLabel: 'Total travelers (incl. children)',
    adults17Label: 'Travelers aged 17+ (alcohol/tobacco)',
    combStdLabel: '8.1% goods (each item ≤ CHF 150, net)',
    combRedLabel: '2.6% goods (groceries/books ≤ 150, net)',
    singleSectionTitle: 'Indivisible Single Items Over CHF 150 (Cannot Split)',
    singleStdLabel: 'Single item(s) > CHF 150 (8.1%, net)',
    singleRedLabel: 'Single item(s) > CHF 150 (2.6%, net)',
    foodSectionTitle: 'Sensitive Foodstuffs (QuickZoll 0.1 kg/L Ceiling)',
    meatLabel: 'Meat & preparations (>20% meat = full weight, kg)',
    butterLabel: 'Butter & cream ≥15% fat (kg / L)',
    oilLabel: 'Edible oils, fats & margarine (kg / L)',
    alcTobSectionTitle: 'Alcohol & Tobacco (Free Quotas Age 17+ Only)',
    wineLabel: 'Alcohol ≤18% ABV (wine, beer, L)',
    spiritsLabel: 'Alcohol >18% ABV (spirits, L)',
    cigsLabel: 'Cigarettes / cigars / heated / pods (pcs)',
    looseTobLabel: 'Other loose / rolling tobacco (g)',
    eLiquidLabel: 'Nicotine e-liquid (mL)',
    dispVapesLabel: 'Disposable e-cigarettes (pcs)',
    policyNoticeExempt: 'Total net value ≤ CHF 150 per person and all quantities within Freimengen: CHF 0.00 payable.',
    policyNoticeDeMinimis: 'Calculated VAT ≤ CHF 5.00 per assessment decision (SR 641.204 Art. 1 lit. d): Swiss import VAT is waived.',
    policyNoticeDutyOnly: 'Net goods value ≤ CHF 150 per person (0% VAT), but quantity allowances exceeded: customs duty applies.',
    policyNoticeTaxable: 'Over CHF 150/person or single item > CHF 150: Swiss VAT applies to taxable value plus excess customs duty (MWSTG Art. 54(3)). QuickZoll rounds weights/volumes up to 0.1 kg/L.',
    errAdultsExceed: 'Travelers aged 17+ cannot exceed total travelers.',
    errSingleItem150: 'Indivisible single items must be CHF 0.00 or strictly greater than CHF 150.00 (enter items ≤ CHF 150 above).',
    errOutOfWindow: 'Current date is outside the 2026 effective window (2026-01-01 to 2026-12-31).',
    errInvalidInput: 'Please check highlighted inputs (non-negative valid numbers without grouping separators).',
    errInvalidHash: 'The shared scenario link is invalid or malformed. Default values have been loaded.',
    errCorruptStorage: 'Saved browser data is corrupted or incomplete. Please reset local storage.',
    lawReviewText: 'Note: The 2026 statutory review date has been reached. Verify current BAZG rates at bazg.admin.ch.',
    storageRecoveryMsg: 'Saved data could not be read or is incomplete. Default values are active.',
    storageRecoverBtn: 'Reset storage',
    storageConflictMsg: 'Another tab modified local storage. Saving was paused to prevent overwriting data.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    helpTitle: 'Help, Legal Sources & Local Storage',
    closeBtn: 'Close',
    saveLocalLabel: 'Save inputs in this browser',
    clearSavedBtn: 'Clear saved data',
    sourcesTitle: 'Official 2026 Primary Sources (BAZG / Fedlex)',
    sourcesBody: 'CHF 150/person/day Wertfreigrenze eff. 2025-01-01 (SR 641.204 Art. 1(c), Art. 2(1)-(3)); CHF 5 per-assessment VAT de minimis (Art. 1(d)); Swiss VAT 8.1% / 2.6% with customs duty in VAT base (MWSTG SR 641.20 Art. 25, 53-55); quantity allowances & flat duties (ZV SR 631.01 Art. 65, ZV-EFD SR 631.011 Annex 1); QuickZoll Terms 2026-06-02 (0.1 kg/L ceiling rounding, dual-rate splitting, prior-business-day FX selling rate). Note: CHF 0.01 half-up rounding, 8.1%-first multi-person tie-break, and greedy tobacco quota allocation are transparent estimator conventions; staffed border cash payments may round to 5 Rappen. Applies to in-person private travel only (not postal/courier parcels).',
    updates: 'Updates & Offline Copy',
    updateBtn: 'Check for update',
    browserUpdates: 'This web app caches updates automatically for offline use.',
    checking: 'Checking for update…',
    latest: 'Already up to date.',
    updated: 'Update ready — reloading…',
    updateFailed: 'Update check failed or cannot apply right now.',
    offlineLink: 'Download offline HTML',
    downloadHelp: 'Single-file offline copy with SHA-256 CSP (no internet needed).',
    fixedVersion: 'Single-file offline copy (fixed version without automatic updates).',
    copied: 'Summary copied',
    csvDownloaded: 'CSV downloaded',
    shareCopied: 'Link copied to clipboard',
    shareFailed: 'Copy failed',
    toastReset: 'Inputs reset',
    toastSavedClear: 'Saved data cleared',
    toastSaveFailed: 'Save failed (storage full or blocked)',
    toastQuotaFail: 'Local storage unavailable',
    toastClearFailed: 'Clear failed — please retry',
    undoBtn: 'Undo',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const lower = tag.toLowerCase();
  if (lower === 'de' || lower.startsWith('de-')) return 'de';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : [list];
  for (const tag of arr) {
    const m = matchLanguage(tag);
    if (m) return m;
  }
  return 'de';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
