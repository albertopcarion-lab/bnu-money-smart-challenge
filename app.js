/**
 * BNU Money Smart Challenge — Bilingual (HK Traditional Chinese & English) iPadOS Game Engine
 * Features:
 *  - Customizable Check-In Personal Info Fields (ID Last 3, Mobile, Email, WeChat, Custom Field)
 *  - Dual Legal Consent Enforcement (Exact EN & CN BNU Disclaimer)
 *  - Customizable Quiz Timer (Minutes + Seconds) & Millisecond Precision Tracking
 *  - Multi-Device JSON Merge with Cross-Device Duplicate Detection
 *  - Competition Deadline Auto-Lock & Top-10 Prize Presentation Ceremony Screen
 *  - Customizable Prize Tiers (1–10 Ranks) & Question/Answer Editor
 */
(function () {
  'use strict';

  const DATA = window.BNU_QUIZ_DATA;
  const STORAGE_ATTEMPTS = 'bnu_money_smart_attempts_v2';
  const STORAGE_SETTINGS = 'bnu_money_smart_settings_v2';
  const STORAGE_BANK = 'bnu_money_smart_bank_v1';

  const TEXT_SCALES = [0.9, 1, 1.15, 1.3];

  const DEFAULT_PRIZES = [
    { zh: '無線耳機乙副', en: 'Wireless Headphones' },
    { zh: '亞軍精選獎品', en: 'Runner-Up Prize' },
    { zh: '季軍精選獎品', en: '3rd Place Prize' },
    { zh: '第 4 名優異獎', en: '4th Place Merit Prize' },
    { zh: '第 5 名優異獎', en: '5th Place Merit Prize' },
    { zh: '第 6 名優異獎', en: '6th Place Merit Prize' },
    { zh: '第 7 名優異獎', en: '7th Place Merit Prize' },
    { zh: '第 8 名優異獎', en: '8th Place Merit Prize' },
    { zh: '第 9 名優異獎', en: '9th Place Merit Prize' },
    { zh: '第 10 名優異獎', en: '10th Place Merit Prize' }
  ];

  const DEFAULT_FIELDS = {
    id3: true,
    mobile: false,
    email: false,
    wechat: false,
    customEnabled: false,
    customLabelZh: '學院 / 學系',
    customLabelEn: 'Faculty / Department',
    customRequired: false
  };

  const DEFAULT_SETTINGS = {
    randomize: true,
    showScore: false,
    durationSeconds: DATA.meta.defaultDurationSeconds || 300,
    pin: '2026',
    sound: true,
    lang: window.BNU_DEFAULT_LANG || 'zh-HK',
    textScale: 1,
    deviceName: 'iPad-1',
    fields: DEFAULT_FIELDS,
    deadlineEnabled: false,
    deadlineTime: '',
    prizeCount: 1,
    prizes: DEFAULT_PRIZES
  };

  const memStore = {};
  const storage = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return key in memStore ? memStore[key] : fallback;
      }
    },
    set(key, val) {
      memStore[key] = val;
      try {
        window.localStorage.setItem(key, JSON.stringify(val));
      } catch (_) {}
    }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadSettings() {
    const raw = storage.get(STORAGE_SETTINGS, {}) || {};
    const merged = Object.assign({}, deepClone(DEFAULT_SETTINGS), raw);
    merged.fields = Object.assign({}, deepClone(DEFAULT_FIELDS), raw.fields || {});
    if (!Array.isArray(merged.prizes) || merged.prizes.length < 10) {
      const base = deepClone(DEFAULT_PRIZES);
      if (Array.isArray(merged.prizes)) {
        merged.prizes.forEach((p, idx) => {
          if (idx < 10 && p) base[idx] = { zh: p.zh || base[idx].zh, en: p.en || base[idx].en };
        });
      }
      merged.prizes = base;
    }
    if (!DATA.i18n[merged.lang]) merged.lang = 'zh-HK';
    if (!TEXT_SCALES.includes(Number(merged.textScale))) merged.textScale = 1;
    merged.prizeCount = Math.max(1, Math.min(10, parseInt(merged.prizeCount, 10) || 1));
    merged.durationSeconds = Math.max(10, parseInt(merged.durationSeconds, 10) || 300);
    if (!merged.deviceName) merged.deviceName = 'iPad-1';
    return merged;
  }

  function loadBank() {
    const saved = storage.get(STORAGE_BANK, null);
    if (saved && Array.isArray(saved.questions) && saved.questions.length > 0 && Array.isArray(saved.tieBreakers)) {
      return saved;
    }
    return {
      questions: deepClone(DATA.questions),
      tieBreakers: deepClone(DATA.tieBreakers)
    };
  }

  function saveBank() {
    storage.set(STORAGE_BANK, bank);
    updateIntroChips();
  }

  let settings = loadSettings();
  let attempts = storage.get(STORAGE_ATTEMPTS, []);
  let bank = loadBank();

  let activeSession = null;
  let activeScreen = 'welcome';
  let currentRoundSplashId = 1;
  let lastCompletedRecord = null;
  let quizTimerHandle = null;
  let lastTickPerf = 0;

  // Tie-breaker state
  let tbIndex = 0;
  let tbRemainingMs = (DATA.meta.tieBreakerDurationSeconds || 30) * 1000;
  let tbRunning = false;
  let tbLastPerf = 0;
  let tbRaf = null;
  let tbAnswerVisible = false;

  // Question Editor state
  let bankViewMode = 'main';
  let bankRoundFilter = 'all';
  let editorDraft = null;

  const $ = (id) => document.getElementById(id);
  const T = () => DATA.i18n[settings.lang] || DATA.i18n['zh-HK'];

  const screens = {
    welcome: $('screen-welcome'),
    register: $('screen-register'),
    roundIntro: $('screen-round-intro'),
    quiz: $('screen-quiz'),
    complete: $('screen-complete'),
    admin: $('screen-admin'),
    ceremony: $('screen-ceremony')
  };

  // ---------------------------------------------------------------------------
  // Deadline & Dynamic Helpers
  // ---------------------------------------------------------------------------
  function isDeadlinePassed() {
    if (!settings.deadlineEnabled || !settings.deadlineTime) return false;
    const target = new Date(settings.deadlineTime).getTime();
    if (Number.isNaN(target)) return false;
    return Date.now() >= target;
  }

  function enforceDeadlineIfNeeded() {
    if (!isDeadlinePassed()) return false;
    if (activeScreen === 'admin') return true; // Organiser can stay inside admin
    if (activeSession) {
      finishQuizSession(true);
    }
    if (activeScreen !== 'ceremony') {
      openCeremonyScreen(true);
    }
    return true;
  }

  function getActiveMaxScore() {
    return bank.questions.reduce((sum, q) => sum + (Number(q.points) || 1), 0);
  }

  function getActiveRounds() {
    return DATA.rounds.filter((r) => bank.questions.some((q) => Number(q.round) === r.id));
  }

  function getLocalizedQuestion(q, lang) {
    return q[lang] || q['zh-HK'] || q.en;
  }

  function getPrizeText(rankIndexZeroBased) {
    if (rankIndexZeroBased >= settings.prizeCount) return '';
    const p = settings.prizes[rankIndexZeroBased];
    if (!p) return '';
    return settings.lang === 'zh-HK' ? (p.zh || p.en || '') : (p.en || p.zh || '');
  }

  function updateIntroChips() {
    const t = T();
    const activeRoundsCount = getActiveRounds().length;
    $('chipRounds').textContent = t.chipRounds(activeRoundsCount, bank.questions.length);

    const mins = Math.floor(settings.durationSeconds / 60);
    const secs = settings.durationSeconds % 60;
    $('welcomeTimeLimit').textContent = t.chipTimerExact(mins, secs);

    const topPrize = getPrizeText(0);
    if (settings.prizeCount > 1) {
      $('chipPrize').textContent = settings.lang === 'zh-HK'
        ? `${settings.prizeCount} 個獎項 • ${topPrize}`
        : `${settings.prizeCount} Prizes • ${topPrize}`;
    } else {
      $('chipPrize').textContent = topPrize || t.chipPrize;
    }
  }

  function applyCheckInFieldVisibility() {
    const f = settings.fields;
    $('fieldWrapId3').classList.toggle('hidden', !f.id3);
    $('fieldWrapMobile').classList.toggle('hidden', !f.mobile);
    $('fieldWrapEmail').classList.toggle('hidden', !f.email);
    $('fieldWrapWechat').classList.toggle('hidden', !f.wechat);
    $('fieldWrapCustom').classList.toggle('hidden', !f.customEnabled);

    const customLbl = settings.lang === 'zh-HK'
      ? (f.customLabelZh || f.customLabelEn || '自訂欄位')
      : (f.customLabelEn || f.customLabelZh || 'Custom Field');
    $('labelCustomField').textContent = customLbl;
  }

  // ---------------------------------------------------------------------------
  // i18n Application (Instant Live Switching)
  // ---------------------------------------------------------------------------
  function applyLanguage() {
    const t = T();
    document.documentElement.lang = settings.lang === 'zh-HK' ? 'zh-HK' : 'en';
    document.title = settings.lang === 'zh-HK' ? 'BNU 理財智醒挑戰賽' : 'BNU Money Smart Challenge';

    $('brandPill').textContent = t.brandPill;
    $('btnLangToggle').textContent = t.langToggle;
    $('btnSoundToggle').textContent = settings.sound ? t.soundOn : t.soundOff;
    $('btnRulesModal').textContent = t.rulesBtn;
    $('btnOrganiser').textContent = t.organiserBtn;

    // Intro
    $('introKicker').textContent = t.introKicker;
    $('heroHeading').textContent = t.introTitle;
    $('introTagline').textContent = t.introTagline;
    updateIntroChips();
    $('playNowLabel').textContent = t.playNow;

    // Check-in
    $('checkinEyebrow').textContent = t.checkinEyebrow;
    $('regHeading').textContent = t.checkinTitle;
    $('checkinSub').textContent = t.checkinSubDynamic;
    $('labelName').textContent = t.labelName;
    $('inputName').placeholder = t.placeholderName;
    $('labelId3').textContent = t.labelId3;
    $('labelMobile').textContent = t.labelMobile;
    $('inputMobile').placeholder = t.placeholderMobile;
    $('labelEmail').textContent = t.labelEmail;
    $('inputEmail').placeholder = t.placeholderEmail;
    $('labelWechat').textContent = t.labelWechat;
    $('inputWechat').placeholder = t.placeholderWechat;
    $('inputCustomField').placeholder = t.placeholderCustom;
    $('consentText').textContent = t.consentText;
    $('consentDataText').textContent = t.consentDataText;
    $('btnBackToWelcome').textContent = t.backBtn;
    $('startGameLabel').textContent = t.startGameBtn;
    applyCheckInFieldVisibility();

    // Quiz hint
    $('quizHint').textContent = t.quizHint;

    // Completion static labels
    $('metricPlayerLabel').textContent = t.metricPlayer;
    $('metricId3Label').textContent = t.metricId3;
    $('metricTimeLabel').textContent = t.metricTime;
    $('metricScoreLabel').textContent = t.metricScore;
    $('completeNotice').innerHTML = t.completeNotice;
    $('btnNextParticipant').textContent = t.nextPlayer;

    // Organiser static labels
    $('adminEyebrow').textContent = t.adminEyebrow;
    $('adminHeading').textContent = t.adminTitle;
    $('btnOpenCeremony').textContent = t.openCeremonyBtn;
    $('btnExitAdmin').textContent = t.backToGame;
    $('tabLeaderboard').textContent = t.tabLeaderboard;
    $('tabTiebreaker').textContent = t.tabTiebreaker;
    $('tabAnswerKey').textContent = t.tabAnswerKey;
    $('tabSettings').textContent = t.tabSettings;
    $('statPlayersLabel').textContent = t.statPlayers;
    $('statTopScoreLabel').textContent = t.statTopScore;
    $('statFastestLabel').textContent = t.statFastest;
    $('statAvgScoreLabel').textContent = t.statAvgScore;
    $('tieAlertBanner').innerHTML = t.tieAlert;
    $('btnMergeDevices').textContent = t.mergeDevicesBtn;
    $('btnExportJson').textContent = t.exportDeviceBtn;
    $('btnExportCsv').textContent = t.exportCsv;
    $('btnClearAttempts').textContent = t.clearAll;
    $('leaderboardHeadRow').innerHTML = `
      <th>${t.colRank}</th><th>${t.colPlayer}</th><th>${t.colInfo}</th><th>${t.colDevice}</th>
      <th>${t.colScore}</th><th>${t.colRounds}</th><th>${t.colTime}</th>
      <th>${t.colStatus}</th><th>${t.colActions}</th>
    `;

    // Question Bank Customizer labels
    $('btnBankMain').textContent = t.bankMain;
    $('btnBankTie').textContent = t.bankTie;
    $('btnAddQuestion').textContent = t.addQuestion;
    $('btnExportBank').textContent = t.exportBank;
    $('btnImportBank').textContent = t.importBank;
    $('btnResetBank').textContent = t.resetBank;

    // Editor modal static labels
    $('edRoundLabel').textContent = t.edRoundLabel;
    $('edPointsLabel').textContent = t.edPointsLabel;
    $('edCorrectLabel').textContent = t.edCorrectLabel;
    $('edTitleLabel').textContent = t.edTitleLabel;
    $('edPromptLabel').textContent = t.edPromptLabel;
    $('edOptionsLabel').textContent = t.edOptionsLabel;
    $('edCalcLabel').textContent = t.edCalcLabel;
    $('btnCancelQEditor').textContent = t.cancel;
    $('btnSaveQEditor').textContent = t.edSaveBtn;
    $('edRound').innerHTML = DATA.rounds
      .map((r) => `<option value="${r.id}">${escapeHtml(r[settings.lang].code)} • ${escapeHtml(r[settings.lang].name)}</option>`)
      .join('');

    // Tie-breaker static
    $('tbProcedureBox').innerHTML = t.tbProcedure;
    $('btnTbReset').textContent = t.tbReset;
    $('tbKeepHiddenNote').textContent = t.tbKeepHidden;

    // Settings labels
    $('setTextSizeTitle').textContent = t.setTextSizeTitle;
    $('setTextSizeDesc').textContent = t.setTextSizeDesc;
    $('sizeBtnS').textContent = t.sizeS;
    $('sizeBtnM').textContent = t.sizeM;
    $('sizeBtnL').textContent = t.sizeL;
    $('sizeBtnXL').textContent = t.sizeXL;
    $('textSizePreview').textContent = t.sizePreview;
    $('filterAllBtn').textContent = t.filterAll;
    $('filterR1Btn').textContent = `${DATA.rounds[0][settings.lang].code} • ${DATA.rounds[0][settings.lang].name}`;
    $('filterR2Btn').textContent = `${DATA.rounds[1][settings.lang].code} • ${DATA.rounds[1][settings.lang].name}`;
    $('filterR3Btn').textContent = `${DATA.rounds[2][settings.lang].code} • ${DATA.rounds[2][settings.lang].name}`;
    applyTextScale(settings.textScale, false);

    $('setFieldsTitle').textContent = t.setFieldsTitle;
    $('setFieldsDesc').textContent = t.setFieldsDesc;
    $('fieldToggleId3Label').textContent = t.fieldToggleId3;
    $('fieldToggleMobileLabel').textContent = t.fieldToggleMobile;
    $('fieldToggleEmailLabel').textContent = t.fieldToggleEmail;
    $('fieldToggleWechatLabel').textContent = t.fieldToggleWechat;
    $('fieldToggleCustomLabel').textContent = t.fieldToggleCustom;
    $('customFieldZhLabel').textContent = t.customFieldZhLabel;
    $('customFieldEnLabel').textContent = t.customFieldEnLabel;
    $('customFieldReqLabel').textContent = t.customFieldReqLabel;

    $('setTimeTitle').textContent = t.setTimeTitle;
    $('setTimeDesc').textContent = t.setTimeDesc;
    $('labelMinutes').textContent = t.labelMinutes;
    $('labelSeconds').textContent = t.labelSeconds;

    $('setDeadlineTitle').textContent = t.setDeadlineTitle;
    $('setDeadlineDesc').textContent = t.setDeadlineDesc;
    $('deadlineEnableLabel').textContent = t.deadlineEnableCheck;
    $('deadlineTimeLabel').textContent = t.deadlineTimeLabel;

    $('setPrizesTitle').textContent = t.setPrizesTitle;
    $('setPrizesDesc').textContent = t.setPrizesDesc;
    $('prizeCountLabel').textContent = t.prizeCountLabel;

    $('setDeviceTitle').textContent = t.setDeviceTitle;
    $('setDeviceDesc').textContent = t.setDeviceDesc;

    $('setRandTitle').textContent = t.setRandTitle;
    $('setRandDesc').textContent = t.setRandDesc;
    $('setRandCheck').textContent = t.setRandCheck;
    $('setScoreTitle').textContent = t.setScoreTitle;
    $('setScoreDesc').textContent = t.setScoreDesc;
    $('setScoreCheck').textContent = t.setScoreCheck;
    $('setPinTitle').textContent = t.setPinTitle;
    $('setPinDesc').innerHTML = t.setPinDesc;
    $('btnSaveSettings').textContent = t.saveSettings;
    $('settingsSavedMsg').textContent = t.savedMsg;

    // Ceremony static labels
    $('ceremonyEyebrow').textContent = t.ceremonyEyebrow;
    $('ceremonyHeading').textContent = t.ceremonyTitle;
    $('ceremonySub').textContent = t.ceremonySub;
    $('btnCeremonyCelebrate').textContent = t.ceremonyCelebrate;
    $('ceremonyTop3Title').textContent = t.ceremonyTop3Title;
    $('ceremonyRestTitle').textContent = t.ceremonyRestTitle;

    // Modals
    $('modalRulesTitle').textContent = t.rulesTitle;
    $('modalRulesSub').textContent = t.rulesSub;
    $('rulesHeadRow').innerHTML = `<th>${t.rulesColElem}</th><th>${t.rulesColRule}</th>`;
    $('btnCloseRulesModal').textContent = t.gotIt;
    $('modalPinTitle').textContent = t.pinTitle;
    $('modalPinSub').innerHTML = t.pinSub;
    $('pinLabel').textContent = t.pinLabel;
    $('inputPin').placeholder = t.pinPlaceholder;
    $('pinError').textContent = t.pinErr;
    $('btnCancelPin').textContent = t.cancel;
    $('btnUnlockPin').textContent = t.unlock;
    $('btnCloseDetailModal').textContent = t.close;

    // Re-render dynamic views
    renderRulesModal();
    renderQuestionBankTable();
    renderPrizesEditor();

    if (activeScreen === 'roundIntro') {
      renderRoundSplashContent(currentRoundSplashId);
    } else if (activeScreen === 'quiz' && activeSession) {
      renderCurrentQuestion(false, true);
    } else if (activeScreen === 'complete' && lastCompletedRecord) {
      renderCompletionContent(lastCompletedRecord);
    } else if (activeScreen === 'admin') {
      renderLeaderboard();
      renderTieBreaker(tbIndex, true);
    } else if (activeScreen === 'ceremony') {
      renderCeremonyScreen();
    }
  }

  function applyTextScale(scale, persist = true) {
    const val = TEXT_SCALES.includes(Number(scale)) ? Number(scale) : 1;
    settings.textScale = val;
    document.documentElement.style.setProperty('--text-scale', String(val));
    if (persist) storage.set(STORAGE_SETTINGS, settings);

    const t = T();
    const labelMap = { 0.9: t.sizeS, 1: '', 1.15: t.sizeL, 1.3: t.sizeXL };
    const suffix = labelMap[val] ? ` ${labelMap[val]}` : '';
    const quickBtn = $('btnTextSizeQuick');
    if (quickBtn) quickBtn.textContent = `Aa${suffix}`;

    document.querySelectorAll('#textSizePicker button').forEach((btn) => {
      const isAct = Number(btn.dataset.scale) === val;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-checked', String(isAct));
    });
  }

  function renderRulesModal() {
    const list = DATA.rules[settings.lang] || DATA.rules['zh-HK'];
    $('rulesModalBody').innerHTML = list
      .map((r) => `<tr><td><strong>${escapeHtml(r.element)}</strong></td><td>${escapeHtml(r.rule)}</td></tr>`)
      .join('');
  }

  // ---------------------------------------------------------------------------
  // Settings: Prize Tiers Editor & Load/Save
  // ---------------------------------------------------------------------------
  function renderPrizesEditor() {
    const t = T();
    const count = Math.max(1, Math.min(10, parseInt($('settingPrizeCount').value, 10) || settings.prizeCount || 1));
    const list = $('prizesEditorList');
    const langKey = settings.lang === 'zh-HK' ? 'zh' : 'en';

    list.innerHTML = Array.from({ length: count }, (_, idx) => {
      const rank = idx + 1;
      const prizeObj = settings.prizes[idx] || DEFAULT_PRIZES[idx];
      const val = prizeObj[langKey] || '';
      const chipCls = rank <= 3 ? `prize-rank-chip rank-${rank}` : 'prize-rank-chip';
      return `
        <div class="prize-tier-row">
          <span class="${chipCls}">${escapeHtml(t.prizeRankLabel(rank))}</span>
          <input type="text" data-prize-idx="${idx}" value="${escapeHtml(val)}" placeholder="${escapeHtml(t.prizeRankLabel(rank))}" />
        </div>
      `;
    }).join('');
  }

  function loadSettingsIntoForm() {
    const f = settings.fields;
    $('setFieldId3').checked = Boolean(f.id3);
    $('setFieldMobile').checked = Boolean(f.mobile);
    $('setFieldEmail').checked = Boolean(f.email);
    $('setFieldWechat').checked = Boolean(f.wechat);
    $('setFieldCustom').checked = Boolean(f.customEnabled);
    $('setCustomLabelZh').value = f.customLabelZh || '';
    $('setCustomLabelEn').value = f.customLabelEn || '';
    $('setCustomRequired').checked = Boolean(f.customRequired);
    $('customFieldConfigBox').classList.toggle('hidden', !f.customEnabled);

    $('settingDurationMin').value = String(Math.floor(settings.durationSeconds / 60));
    $('settingDurationSec').value = String(settings.durationSeconds % 60);

    $('settingDeadlineEnabled').checked = Boolean(settings.deadlineEnabled);
    $('settingDeadlineTime').value = settings.deadlineTime || '';

    $('settingPrizeCount').value = String(settings.prizeCount);
    renderPrizesEditor();

    $('settingDeviceName').value = settings.deviceName || 'iPad-1';
    $('settingPin').value = String(settings.pin);
    $('settingRandomize').checked = Boolean(settings.randomize);
    $('settingShowScore').checked = Boolean(settings.showScore);
    applyTextScale(settings.textScale, false);
  }

  function saveSettingsFromForm() {
    const mins = Math.max(0, Math.min(60, parseInt($('settingDurationMin').value, 10) || 0));
    const secs = Math.max(0, Math.min(59, parseInt($('settingDurationSec').value, 10) || 0));
    const totalSec = Math.max(10, mins * 60 + secs);

    const langKey = settings.lang === 'zh-HK' ? 'zh' : 'en';
    const otherKey = langKey === 'zh' ? 'en' : 'zh';
    const prizeCount = Math.max(1, Math.min(10, parseInt($('settingPrizeCount').value, 10) || 1));
    const updatedPrizes = deepClone(settings.prizes);
    document.querySelectorAll('#prizesEditorList input[data-prize-idx]').forEach((inp) => {
      const idx = Number(inp.dataset.prizeIdx);
      const val = inp.value.trim();
      if (updatedPrizes[idx]) {
        updatedPrizes[idx][langKey] = val;
        if (!updatedPrizes[idx][otherKey]) updatedPrizes[idx][otherKey] = val;
      }
    });

    settings = {
      ...settings,
      fields: {
        id3: $('setFieldId3').checked,
        mobile: $('setFieldMobile').checked,
        email: $('setFieldEmail').checked,
        wechat: $('setFieldWechat').checked,
        customEnabled: $('setFieldCustom').checked,
        customLabelZh: $('setCustomLabelZh').value.trim() || '自訂欄位',
        customLabelEn: $('setCustomLabelEn').value.trim() || 'Custom Field',
        customRequired: $('setCustomRequired').checked
      },
      durationSeconds: totalSec,
      deadlineEnabled: $('settingDeadlineEnabled').checked,
      deadlineTime: $('settingDeadlineTime').value || '',
      prizeCount,
      prizes: updatedPrizes,
      deviceName: $('settingDeviceName').value.trim() || 'iPad-1',
      randomize: $('settingRandomize').checked,
      showScore: $('settingShowScore').checked,
      pin: $('settingPin').value.trim() || '2026'
    };

    storage.set(STORAGE_SETTINGS, settings);
    applyCheckInFieldVisibility();
    updateIntroChips();
    $('settingsSavedMsg').classList.remove('hidden');
    setTimeout(() => $('settingsSavedMsg').classList.add('hidden'), 2200);
  }

  // ---------------------------------------------------------------------------
  // Prize Presentation Ceremony Screen (Top 10 Official Ranking)
  // ---------------------------------------------------------------------------
  function openCeremonyScreen(fromDeadline = false) {
    renderCeremonyScreen(fromDeadline);
    showScreen('ceremony', 'zoom');
    if (getValidRankedAttempts().length > 0) {
      playSfx('complete');
      launchConfetti();
    }
  }

  function getValidRankedAttempts() {
    return getSortedAttempts().filter((a) => a.status !== 'disqualified');
  }

  function renderCeremonyScreen(fromDeadline) {
    const t = T();
    const closed = fromDeadline || isDeadlinePassed();
    const banner = $('ceremonyClosedBanner');
    if (closed) {
      banner.textContent = t.ceremonyClosedNote;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }

    const ranked = getValidRankedAttempts().slice(0, 10);
    const emptyBox = $('ceremonyEmptyBox');
    const top3Wrap = $('ceremonyTop3Wrap');
    const restWrap = $('ceremonyRestWrap');

    if (ranked.length === 0) {
      emptyBox.textContent = t.ceremonyNoEntries;
      emptyBox.classList.remove('hidden');
      top3Wrap.classList.add('hidden');
      restWrap.classList.add('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    top3Wrap.classList.remove('hidden');

    const top3 = ranked.slice(0, 3);
    const medalStyles = ['gold', 'silver', 'bronze'];
    const medalIcons = ['🥇', '🥈', '🥉'];

    $('ceremonyPodium').innerHTML = top3
      .map((a, idx) => {
        const rank = idx + 1;
        const prize = getPrizeText(idx);
        const idTag = a.idLast3 ? `•••${escapeHtml(a.idLast3)}` : '';
        const prizeHtml = prize
          ? `<div class="podium-prize-tag">${escapeHtml(t.ceremonyPrizePrefix)} ${escapeHtml(prize)}</div>`
          : '';
        return `
          <article class="podium-card ${medalStyles[idx]}">
            <div class="podium-medal" aria-hidden="true">${medalIcons[idx]}</div>
            <div class="podium-place">${escapeHtml(t.prizeRankLabel(rank))}</div>
            <h3 class="podium-name">${escapeHtml(a.name)}</h3>
            ${idTag ? `<div class="podium-id tabular">${idTag}</div>` : ''}
            <div class="podium-stats">
              <span class="podium-stat-pill tabular">${a.totalScore} / ${a.maxScore}</span>
              <span class="podium-stat-pill tabular">${formatDurationPrecise(a.completionTimeMs)}</span>
            </div>
            ${prizeHtml}
          </article>
        `;
      })
      .join('');

    const rest = ranked.slice(3, 10);
    if (rest.length > 0) {
      restWrap.classList.remove('hidden');
      $('ceremonyRestList').innerHTML = rest
        .map((a, i) => {
          const rank = i + 4;
          const prize = getPrizeText(rank - 1);
          const idTag = a.idLast3 ? ` <span style="font-size:13px; color:var(--text-muted); font-weight:700;">•••${escapeHtml(a.idLast3)}</span>` : '';
          const prizeHtml = prize
            ? `<span class="ceremony-row-prize">${escapeHtml(prize)}</span>`
            : '<span></span>';
          return `
            <div class="ceremony-row">
              <div class="ceremony-rank-num tabular">#${rank}</div>
              <div class="ceremony-row-name">${escapeHtml(a.name)}${idTag}</div>
              ${prizeHtml}
              <div class="ceremony-row-score tabular">${a.totalScore}/${a.maxScore} • ${formatDurationPrecise(a.completionTimeMs)}</div>
            </div>
          `;
        })
        .join('');
    } else {
      restWrap.classList.add('hidden');
    }
  }

  // ---------------------------------------------------------------------------
  // Multi-Device JSON Merge & Cross-Device Duplicate Detection
  // ---------------------------------------------------------------------------
  function getPlayerMatchKeys(rec) {
    const keys = [];
    const nm = normalizeText(rec.name);
    if (nm && rec.idLast3) keys.push(`nid:${nm}::${normalizeText(rec.idLast3)}`);
    if (rec.mobile) {
      const m = String(rec.mobile).replace(/\D/g, '');
      if (m.length >= 6) keys.push(`mob:${m}`);
    }
    if (rec.email) {
      const em = String(rec.email).trim().toLowerCase();
      if (em.includes('@')) keys.push(`eml:${em}`);
    }
    if (rec.wechat) {
      const wx = String(rec.wechat).trim().toLowerCase();
      if (wx.length >= 3) keys.push(`wx:${wx}`);
    }
    return keys;
  }

  function flagCrossDeviceDuplicates() {
    // Sort chronologically so the FIRST attempt is kept clean and later repeats across devices get flagged
    const chrono = attempts
      .filter((a) => a.status !== 'disqualified')
      .slice()
      .sort((a, b) => new Date(a.submittedAt || 0).getTime() - new Date(b.submittedAt || 0).getTime());

    attempts.forEach((a) => { a.crossDeviceDup = false; });

    const seenKeys = new Map();
    let dupCount = 0;
    chrono.forEach((rec) => {
      const keys = getPlayerMatchKeys(rec);
      const matched = keys.some((k) => seenKeys.has(k));
      if (matched) {
        rec.crossDeviceDup = true;
        dupCount += 1;
      } else {
        keys.forEach((k) => seenKeys.set(k, rec.id));
      }
    });
    return dupCount;
  }

  async function handleMergeDevices(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const existingIds = new Set(attempts.map((a) => a.id));
    let addedCount = 0;
    let hadError = false;

    for (const file of files) {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.attempts) ? parsed.attempts : null;
        if (!list) { hadError = true; continue; }

        const fileDevice = parsed.deviceName || file.name.replace(/\.json$/i, '');
        list.forEach((item) => {
          if (!item || !item.name || typeof item.totalScore !== 'number') return;
          const uid = item.id || `IMP-${item.submittedAt || Date.now()}-${normalizeText(item.name)}`;
          if (existingIds.has(uid)) return;
          existingIds.add(uid);
          attempts.push({
            ...item,
            id: uid,
            deviceName: item.deviceName || fileDevice
          });
          addedCount += 1;
        });
      } catch (_) {
        hadError = true;
      }
    }

    const crossDups = flagCrossDeviceDuplicates();
    storage.set(STORAGE_ATTEMPTS, attempts);
    renderLeaderboard();

    const banner = $('mergeAlertBanner');
    banner.textContent = hadError
      ? `${T().mergeSummary(files.length, addedCount, crossDups)} (${T().mergeErr})`
      : T().mergeSummary(files.length, addedCount, crossDups);
    banner.classList.remove('hidden');
  }

  // ---------------------------------------------------------------------------
  // Backend Question & Answer Customizer (iPad Spacious Card View)
  // ---------------------------------------------------------------------------
  function renderQuestionBankTable() {
    const t = T();
    const isMain = bankViewMode === 'main';

    $('btnBankMain').classList.toggle('active', isMain);
    $('btnBankTie').classList.toggle('active', !isMain);
    $('roundFilterBar').classList.toggle('hidden', !isMain);

    document.querySelectorAll('#roundFilterBar button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.rfilter === bankRoundFilter);
    });

    if (isMain) {
      $('bankSummaryBar').textContent = t.bankSummaryMain(bank.questions.length, getActiveMaxScore());
      let list = bank.questions.slice().sort((a, b) => Number(a.round) - Number(b.round));
      if (bankRoundFilter !== 'all') {
        list = list.filter((q) => String(q.round) === bankRoundFilter);
      }

      $('answerKeyBody').innerHTML = list
        .map((q) => {
          const ql = getLocalizedQuestion(q, settings.lang);
          const roundObj = DATA.rounds.find((r) => r.id === Number(q.round)) || DATA.rounds[0];
          const rl = roundObj[settings.lang];
          const optsHtml = (ql.options || [])
            .map((opt) => {
              const isCorrect = opt.key === q.correctKey;
              return `
                <div class="q-card-opt${isCorrect ? ' is-correct' : ''}">
                  <span class="q-opt-tag">${escapeHtml(opt.key)}</span>
                  <span>${escapeHtml(opt.text)}</span>
                </div>
              `;
            })
            .join('');

          return `
            <article class="q-bank-card">
              <div class="q-card-head">
                <div class="q-card-badges">
                  <span class="q-id-pill tabular">${escapeHtml(q.id)}</span>
                  <span class="q-round-pill">${escapeHtml(rl.code)} • ${escapeHtml(rl.name)}</span>
                  <span class="q-pts-pill tabular">${t.ptLabel(q.points)}</span>
                </div>
                <div class="q-card-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-qact="edit" data-qid="${escapeHtml(q.id)}">${t.actEdit}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-qact="delete" data-qid="${escapeHtml(q.id)}">${t.actDelete}</button>
                </div>
              </div>
              <h4 class="q-card-title">${escapeHtml(ql.title)}</h4>
              <p class="q-card-prompt">${escapeHtml(ql.prompt)}</p>
              <div class="q-card-options">${optsHtml}</div>
            </article>
          `;
        })
        .join('');
    } else {
      $('bankSummaryBar').textContent = t.bankSummaryTie(bank.tieBreakers.length);
      $('answerKeyBody').innerHTML = bank.tieBreakers
        .map((q) => {
          const ql = getLocalizedQuestion(q, settings.lang);
          const optsHtml = (ql.options || [])
            .map((opt) => {
              const isCorrect = opt.key === q.correctKey;
              return `
                <div class="q-card-opt${isCorrect ? ' is-correct' : ''}">
                  <span class="q-opt-tag">${escapeHtml(opt.key)}</span>
                  <span>${escapeHtml(opt.text)}</span>
                </div>
              `;
            })
            .join('');
          const calcHtml = ql.calculation
            ? `<div class="q-card-calc">${t.tbCalc} ${escapeHtml(ql.calculation)}</div>`
            : '';

          return `
            <article class="q-bank-card">
              <div class="q-card-head">
                <div class="q-card-badges">
                  <span class="q-id-pill tabular">${escapeHtml(q.id)}</span>
                  <span class="q-round-pill">${escapeHtml(t.bankTie)}</span>
                </div>
                <div class="q-card-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-qact="edit" data-qid="${escapeHtml(q.id)}">${t.actEdit}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-qact="delete" data-qid="${escapeHtml(q.id)}">${t.actDelete}</button>
                </div>
              </div>
              <h4 class="q-card-title">${escapeHtml(ql.title)}</h4>
              <p class="q-card-prompt">${escapeHtml(ql.prompt)}</p>
              <div class="q-card-options">${optsHtml}</div>
              ${calcHtml}
            </article>
          `;
        })
        .join('');
    }
  }

  function nextQuestionId(mode) {
    const list = mode === 'main' ? bank.questions : bank.tieBreakers;
    const prefix = mode === 'main' ? 'Q' : 'QT';
    let maxNum = 0;
    list.forEach((item) => {
      const m = String(item.id).match(/\d+$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[0], 10));
    });
    return `${prefix}${maxNum + 1}`;
  }

  function openQuestionEditor(mode, qid) {
    const t = T();
    const list = mode === 'main' ? bank.questions : bank.tieBreakers;
    const existing = qid ? list.find((item) => item.id === qid) : null;

    if (existing) {
      editorDraft = {
        mode, isNew: false, id: existing.id,
        round: existing.round || 1, points: existing.points || 1,
        correctKey: existing.correctKey || 'A', draftLang: settings.lang,
        'zh-HK': deepClone(existing['zh-HK'] || existing.en),
        en: deepClone(existing.en || existing['zh-HK'])
      };
      $('qEditorTitle').textContent = t.edEditTitle(existing.id);
    } else {
      const newId = nextQuestionId(mode);
      const blankLocale = () => ({
        shortLabel: `${newId}`, title: '', prompt: '',
        options: [{ key: 'A', text: '' }, { key: 'B', text: '' }, { key: 'C', text: '' }, { key: 'D', text: '' }],
        calculation: ''
      });
      editorDraft = {
        mode, isNew: true, id: newId, round: 1, points: 1,
        correctKey: 'A', draftLang: settings.lang,
        'zh-HK': blankLocale(), en: blankLocale()
      };
      $('qEditorTitle').textContent = t.edNewTitle;
    }

    $('qEditorRoundWrap').classList.toggle('hidden', mode !== 'main');
    $('qEditorPointsWrap').classList.toggle('hidden', mode !== 'main');
    $('qEditorCalcWrap').classList.toggle('hidden', mode !== 'tie');
    $('qEditorError').classList.add('hidden');

    $('edRound').value = String(editorDraft.round);
    $('edPoints').value = String(editorDraft.points);
    updateCorrectPickerUI(editorDraft.correctKey);
    loadEditorLocaleFields(editorDraft.draftLang);

    $('modalQuestionEditor').classList.remove('hidden');
  }

  function syncCurrentEditorLocale() {
    if (!editorDraft) return;
    const loc = editorDraft[editorDraft.draftLang];
    loc.title = $('edTitle').value.trim();
    loc.prompt = $('edPrompt').value.trim();
    loc.options = [
      { key: 'A', text: $('edOptA').value.trim() },
      { key: 'B', text: $('edOptB').value.trim() },
      { key: 'C', text: $('edOptC').value.trim() },
      { key: 'D', text: $('edOptD').value.trim() }
    ];
    if (editorDraft.mode === 'tie') {
      loc.calculation = $('edCalc').value.trim();
      loc.shortLabel = loc.title ? `${editorDraft.id}：${loc.title.slice(0, 12)}` : editorDraft.id;
    }
  }

  function loadEditorLocaleFields(lang) {
    editorDraft.draftLang = lang;
    const loc = editorDraft[lang];
    document.querySelectorAll('#qEditorLangSeg button').forEach((b) => {
      b.classList.toggle('active', b.dataset.edlang === lang);
    });
    $('edTitle').value = loc.title || '';
    $('edPrompt').value = loc.prompt || '';
    const map = {};
    (loc.options || []).forEach((o) => { map[o.key] = o.text; });
    $('edOptA').value = map.A || '';
    $('edOptB').value = map.B || '';
    $('edOptC').value = map.C || '';
    $('edOptD').value = map.D || '';
    $('edCalc').value = loc.calculation || '';
  }

  function updateCorrectPickerUI(key) {
    if (editorDraft) editorDraft.correctKey = key;
    document.querySelectorAll('#edCorrectPicker button').forEach((b) => {
      b.classList.toggle('active', b.dataset.key === key);
    });
    document.querySelectorAll('[data-optbadge]').forEach((badge) => {
      badge.classList.toggle('is-correct', badge.dataset.optbadge === key);
    });
  }

  function handleSaveQuestionEditor(e) {
    e.preventDefault();
    if (!editorDraft) return;
    syncCurrentEditorLocale();

    const cur = editorDraft[editorDraft.draftLang];
    const otherLang = editorDraft.draftLang === 'zh-HK' ? 'en' : 'zh-HK';
    const other = editorDraft[otherLang];

    if (!cur.prompt || !cur.options.every((o) => o.text.length > 0)) {
      $('qEditorError').textContent = T().edErrRequired;
      $('qEditorError').classList.remove('hidden');
      return;
    }

    if (!cur.title) cur.title = editorDraft.id;
    if (!other.prompt) other.prompt = cur.prompt;
    if (!other.title) other.title = cur.title;
    other.options = other.options.map((o, idx) => ({ key: o.key, text: o.text || cur.options[idx].text }));
    if (editorDraft.mode === 'tie') {
      if (!other.calculation) other.calculation = cur.calculation;
      other.shortLabel = `${editorDraft.id}: ${other.title.slice(0, 14)}`;
      cur.shortLabel = editorDraft.draftLang === 'zh-HK'
        ? `${editorDraft.id}：${cur.title.slice(0, 10)}`
        : `${editorDraft.id}: ${cur.title.slice(0, 14)}`;
    }

    const roundVal = Math.max(1, Math.min(3, parseInt($('edRound').value, 10) || 1));
    const ptsVal = Math.max(1, Math.min(10, parseInt($('edPoints').value, 10) || 1));

    const item = editorDraft.mode === 'main'
      ? { id: editorDraft.id, round: roundVal, points: ptsVal, correctKey: editorDraft.correctKey, en: deepClone(editorDraft.en), 'zh-HK': deepClone(editorDraft['zh-HK']) }
      : { id: editorDraft.id, correctKey: editorDraft.correctKey, en: deepClone(editorDraft.en), 'zh-HK': deepClone(editorDraft['zh-HK']) };

    const list = editorDraft.mode === 'main' ? bank.questions : bank.tieBreakers;
    if (editorDraft.isNew) list.push(item);
    else {
      const idx = list.findIndex((x) => x.id === item.id);
      if (idx >= 0) list[idx] = item;
    }

    saveBank();
    renderQuestionBankTable();
    renderTieBreaker(Math.min(tbIndex, Math.max(0, bank.tieBreakers.length - 1)));
    $('modalQuestionEditor').classList.add('hidden');
    editorDraft = null;
    playSfx('tap');
  }

  function handleDeleteQuestion(qid) {
    const t = T();
    const list = bankViewMode === 'main' ? bank.questions : bank.tieBreakers;
    if (list.length <= 1) { window.alert(t.errMinOneQ); return; }
    if (!window.confirm(t.confirmDeleteQ(qid))) return;

    if (bankViewMode === 'main') bank.questions = bank.questions.filter((q) => q.id !== qid);
    else {
      bank.tieBreakers = bank.tieBreakers.filter((q) => q.id !== qid);
      tbIndex = Math.min(tbIndex, bank.tieBreakers.length - 1);
    }
    saveBank();
    renderQuestionBankTable();
    renderTieBreaker(tbIndex);
  }

  function exportQuestionBank() {
    const payload = { type: 'BNU_MONEY_SMART_QUESTION_BANK', exportedAt: new Date().toISOString(), questions: bank.questions, tieBreakers: bank.tieBreakers };
    downloadBlob(`BNU_Question_Bank_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), 'application/json');
  }

  function handleImportQuestionBank(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) throw new Error('Missing');
        bank = {
          questions: parsed.questions,
          tieBreakers: Array.isArray(parsed.tieBreakers) && parsed.tieBreakers.length > 0 ? parsed.tieBreakers : deepClone(DATA.tieBreakers)
        };
        tbIndex = 0;
        saveBank();
        renderQuestionBankTable();
        renderTieBreaker(0);
        window.alert(T().importSuccess(bank.questions.length, bank.tieBreakers.length));
      } catch (_) {
        window.alert(T().importErr);
      }
    };
    reader.readAsText(file);
  }

  // ---------------------------------------------------------------------------
  // Native iOS Directional Transitions & Sound FX
  // ---------------------------------------------------------------------------
  function showScreen(name, transition = 'push') {
    activeScreen = name;
    $('appMain').classList.toggle('align-top', name === 'admin' || name === 'ceremony');
    const animClass = transition === 'pop' ? 'ios-pop' : transition === 'zoom' ? 'ios-zoom' : 'ios-push';
    Object.keys(screens).forEach((key) => {
      const el = screens[key];
      el.classList.remove('ios-push', 'ios-pop', 'ios-zoom');
      if (key === name) {
        el.classList.remove('hidden');
        void el.offsetWidth;
        el.classList.add(animClass);
      } else {
        el.classList.add('hidden');
      }
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function playSfx(type) {
    if (!settings.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const beep = (freq, start, dur, vol = 0.07, wave = 'sine') => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(vol, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur);
      };
      if (type === 'tap') beep(520, now, 0.06, 0.06, 'triangle');
      else if (type === 'round') { beep(523.25, now, 0.12, 0.07); beep(659.25, now + 0.09, 0.16, 0.07); }
      else if (type === 'complete') { beep(523.25, now, 0.14, 0.08); beep(659.25, now + 0.1, 0.14, 0.08); beep(783.99, now + 0.2, 0.28, 0.09); }
      else if (type === 'tick') beep(700, now, 0.07, 0.06);
      else if (type === 'end') beep(440, now, 0.3, 0.08);
      setTimeout(() => ctx.close(), 650);
    } catch (_) {}
  }

  function launchConfetti() {
    const canvas = $('confettiCanvas');
    if (!canvas) return;
    canvas.classList.remove('hidden');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#00205B', '#1D7AFC', '#E30613', '#F59E0B', '#10B981'];
    const pieces = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 8 + Math.random() * 6,
      h: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 3 + Math.random() * 4.8,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.rot += p.vrot;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, 1 - elapsed / 2500);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (elapsed < 2500) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.classList.add('hidden'); }
    }
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------
  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function normalizeText(str) {
    return String(str || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  function formatCountdown(ms) {
    const clamped = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatDurationPrecise(ms) {
    const totalSec = ms / 1000;
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(2).padStart(5, '0');
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------------------------------------------------------------------------
  // Customizable Check-In & Validation
  // ---------------------------------------------------------------------------
  const idBoxes = [$('idDigit1'), $('idDigit2'), $('idDigit3')];

  function setupId3Boxes() {
    idBoxes.forEach((box, idx) => {
      box.addEventListener('input', () => {
        const clean = box.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
        box.value = clean.slice(-1);
        box.classList.toggle('filled', box.value.length > 0);
        if (box.value && idx < idBoxes.length - 1) idBoxes[idx + 1].focus();
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !box.value && idx > 0) {
          idBoxes[idx - 1].focus();
          idBoxes[idx - 1].value = '';
          idBoxes[idx - 1].classList.remove('filled');
        }
      });
      box.addEventListener('paste', (e) => {
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData).getData('text').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 3);
        text.split('').forEach((ch, i) => {
          if (idBoxes[i]) { idBoxes[i].value = ch; idBoxes[i].classList.add('filled'); }
        });
        idBoxes[Math.min(text.length, 2)].focus();
      });
    });
  }

  function getIdLast3() {
    return idBoxes.map((b) => b.value.trim().toUpperCase()).join('');
  }

  function resetRegistrationForm() {
    $('registrationForm').reset();
    idBoxes.forEach((b) => { b.value = ''; b.classList.remove('filled'); });
    $('regErrorBox').classList.add('hidden');
    $('regErrorBox').textContent = '';
    applyCheckInFieldVisibility();
  }

  function showRegError(msg) {
    const box = $('regErrorBox');
    box.innerHTML = msg;
    box.classList.remove('hidden');
  }

  function handleRegistrationSubmit(e) {
    e.preventDefault();
    if (enforceDeadlineIfNeeded()) return;

    const t = T();
    const f = settings.fields;
    const name = $('inputName').value.trim();
    const idLast3 = f.id3 ? getIdLast3() : '';
    const mobile = f.mobile ? $('inputMobile').value.trim() : '';
    const email = f.email ? $('inputEmail').value.trim() : '';
    const wechat = f.wechat ? $('inputWechat').value.trim() : '';
    const customField = f.customEnabled ? $('inputCustomField').value.trim() : '';
    const customFieldLabel = f.customEnabled
      ? (settings.lang === 'zh-HK' ? (f.customLabelZh || f.customLabelEn) : (f.customLabelEn || f.customLabelZh))
      : '';

    if (!name) { showRegError(t.errName); $('inputName').focus(); return; }
    if (f.id3 && idLast3.length < 3) {
      showRegError(t.errId3);
      const emptyBox = idBoxes.find((b) => !b.value);
      if (emptyBox) emptyBox.focus();
      return;
    }
    if (f.mobile && !mobile) { showRegError(t.errFieldRequired(t.labelMobile)); $('inputMobile').focus(); return; }
    if (f.email && !email) { showRegError(t.errFieldRequired(t.labelEmail)); $('inputEmail').focus(); return; }
    if (f.wechat && !wechat) { showRegError(t.errFieldRequired(t.labelWechat)); $('inputWechat').focus(); return; }
    if (f.customEnabled && f.customRequired && !customField) {
      showRegError(t.errFieldRequired(customFieldLabel));
      $('inputCustomField').focus();
      return;
    }

    if (!$('checkConsent').checked || !$('checkDataConsent').checked) {
      showRegError(t.errBothConsents);
      return;
    }

    // One-attempt enforcement across active fields
    const candidateKeys = getPlayerMatchKeys({ name, idLast3, mobile, email, wechat });
    const duplicate = attempts.find((a) => {
      if (a.status === 'disqualified') return false;
      const aKeys = getPlayerMatchKeys(a);
      if (candidateKeys.length > 0 && aKeys.some((k) => candidateKeys.includes(k))) return true;
      if (!f.id3 && !f.mobile && !f.email && !f.wechat && normalizeText(a.name) === normalizeText(name)) return true;
      return false;
    });

    if (duplicate) {
      showRegError(t.errDup(escapeHtml(duplicate.name), escapeHtml(duplicate.idLast3 || '—')));
      return;
    }

    playSfx('round');
    startQuizSession({ name, idLast3, mobile, email, wechat, customField, customFieldLabel });
  }

  // ---------------------------------------------------------------------------
  // Quiz Engine
  // ---------------------------------------------------------------------------
  function buildQuestionOrder() {
    const ordered = [];
    DATA.rounds.forEach((round) => {
      let roundQs = bank.questions.filter((q) => Number(q.round) === round.id);
      if (settings.randomize) roundQs = shuffleArray(roundQs);
      roundQs.forEach((q) => {
        const keyOrder = settings.randomize ? shuffleArray(['A', 'B', 'C', 'D']) : ['A', 'B', 'C', 'D'];
        ordered.push({ ...deepClone(q), keyOrder });
      });
    });
    return ordered;
  }

  function startQuizSession(participant) {
    const questionList = buildQuestionOrder();
    if (!questionList.length) return;
    activeSession = {
      id: `ATT-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      participant,
      questions: questionList,
      maxScore: questionList.reduce((sum, q) => sum + (Number(q.points) || 1), 0),
      currentIndex: 0,
      answers: {},
      selectedDisplayKey: null,
      elapsedMs: 0,
      maxDurationMs: settings.durationSeconds * 1000,
      timerPaused: true
    };
    showRoundInterstitial(Number(questionList[0].round));
  }

  function renderRoundSplashContent(roundId) {
    const t = T();
    const round = DATA.rounds.find((r) => r.id === roundId) || DATA.rounds[0];
    const rl = round[settings.lang];
    const roundQs = bank.questions.filter((q) => Number(q.round) === round.id);
    const roundPts = roundQs.reduce((s, q) => s + (Number(q.points) || 1), 0);
    const splash = $('roundSplashCard');
    splash.style.setProperty('--round-accent', round.themeColor);
    $('interstitialImg').src = round.image;
    $('interstitialImg').alt = rl.name;
    $('interstitialCode').textContent = rl.code;
    $('interstitialName').textContent = rl.name;
    $('interstitialSub').textContent = rl.subtitle;
    $('interstitialMeta').textContent = t.roundMeta(roundQs.length, roundPts);
    const isFirstRound = activeSession && activeSession.currentIndex === 0;
    $('continueRoundLabel').textContent = isFirstRound ? t.letsGo : t.startRound(rl.code);
  }

  function showRoundInterstitial(roundId) {
    pauseQuizTimer();
    currentRoundSplashId = roundId;
    renderRoundSplashContent(roundId);
    playSfx('round');
    showScreen('roundIntro', 'push');
  }

  function resumeQuizTimer() {
    if (!activeSession) return;
    activeSession.timerPaused = false;
    lastTickPerf = performance.now();
    if (quizTimerHandle) clearInterval(quizTimerHandle);
    quizTimerHandle = setInterval(() => {
      if (!activeSession || activeSession.timerPaused) return;
      const now = performance.now();
      activeSession.elapsedMs += now - lastTickPerf;
      lastTickPerf = now;
      updateTimerDisplay();
      if (activeSession.elapsedMs >= activeSession.maxDurationMs) {
        activeSession.elapsedMs = activeSession.maxDurationMs;
        finishQuizSession(true);
      }
    }, 100);
    updateTimerDisplay();
  }

  function pauseQuizTimer() {
    if (activeSession && !activeSession.timerPaused) {
      activeSession.elapsedMs += performance.now() - lastTickPerf;
      activeSession.timerPaused = true;
    }
    if (quizTimerHandle) { clearInterval(quizTimerHandle); quizTimerHandle = null; }
  }

  function updateTimerDisplay() {
    if (!activeSession) return;
    const remaining = Math.max(0, activeSession.maxDurationMs - activeSession.elapsedMs);
    $('quizTimerText').textContent = formatCountdown(remaining);
    const pill = $('quizTimer');
    pill.classList.toggle('warning', remaining <= 60000 && remaining > 20000);
    pill.classList.toggle('critical', remaining <= 20000);
  }

  function renderSegmentedProgress(currentIndex, total, accent) {
    const bar = $('segProgressBar');
    bar.style.setProperty('--round-accent', accent);
    bar.style.gridTemplateColumns = `repeat(${Math.max(1, total)}, 1fr)`;
    bar.innerHTML = Array.from({ length: total }, (_, i) => {
      const cls = i < currentIndex ? 'seg-dot done' : i === currentIndex ? 'seg-dot current' : 'seg-dot';
      return `<div class="${cls}"></div>`;
    }).join('');
  }

  function renderCurrentQuestion(isInitialFromSplash = false, keepSelection = false) {
    const t = T();
    const q = activeSession.questions[activeSession.currentIndex];
    const ql = getLocalizedQuestion(q, settings.lang);
    const round = DATA.rounds.find((r) => r.id === Number(q.round)) || DATA.rounds[0];
    const rl = round[settings.lang];
    const total = activeSession.questions.length;
    const num = activeSession.currentIndex + 1;

    $('quizHud').style.setProperty('--round-accent', round.themeColor);
    $('questionCard').style.setProperty('--round-accent', round.themeColor);

    $('hudRoundImg').src = round.image;
    $('quizRoundCode').textContent = rl.code;
    $('quizRoundName').textContent = rl.name;
    $('quizProgressLabel').textContent = t.questionOf(num, total);
    $('quizParticipantBadge').textContent = activeSession.participant.idLast3
      ? `${activeSession.participant.name} •••${activeSession.participant.idLast3}`
      : activeSession.participant.name;
    renderSegmentedProgress(activeSession.currentIndex, total, round.themeColor);

    $('questionTopic').textContent = ql.title;
    $('questionPointsTag').textContent = t.ptLabel(q.points);
    $('questionPrompt').textContent = ql.prompt;

    if (!keepSelection) activeSession.selectedDisplayKey = null;
    const nextBtn = $('btnNextQuestion');
    nextBtn.disabled = !activeSession.selectedDisplayKey;
    nextBtn.textContent = num === total ? t.finishBtn : t.nextQ;

    const letters = ['A', 'B', 'C', 'D'];
    const grid = $('optionsGrid');
    grid.innerHTML = '';
    q.keyOrder.forEach((origKey, idx) => {
      const opt = ql.options.find((o) => o.key === origKey) || { text: '' };
      const displayKey = letters[idx];
      const isSel = activeSession.selectedDisplayKey === displayKey;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn${isSel ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(isSel));
      btn.dataset.displayKey = displayKey;
      btn.dataset.origKey = origKey;
      btn.innerHTML = `<span class="option-letter">${displayKey}</span><span>${escapeHtml(opt.text)}</span>`;
      btn.addEventListener('click', () => selectOption(displayKey));
      grid.appendChild(btn);
    });

    if (isInitialFromSplash) {
      showScreen('quiz', 'push');
    } else if (!keepSelection) {
      const card = $('questionCard');
      card.classList.remove('slide-next');
      void card.offsetWidth;
      card.classList.add('slide-next');
    }
    resumeQuizTimer();
  }

  function selectOption(displayKey) {
    if (!activeSession) return;
    activeSession.selectedDisplayKey = displayKey;
    playSfx('tap');
    $('optionsGrid').querySelectorAll('.option-btn').forEach((btn) => {
      const isSel = btn.dataset.displayKey === displayKey;
      btn.classList.toggle('selected', isSel);
      btn.setAttribute('aria-checked', String(isSel));
    });
    $('btnNextQuestion').disabled = false;
  }

  function handleNextQuestion() {
    if (!activeSession || !activeSession.selectedDisplayKey) return;
    const q = activeSession.questions[activeSession.currentIndex];
    const letters = ['A', 'B', 'C', 'D'];
    const idx = letters.indexOf(activeSession.selectedDisplayKey);
    const origKey = q.keyOrder[idx];
    const ql = getLocalizedQuestion(q, settings.lang);
    const optText = (ql.options.find((o) => o.key === origKey) || { text: '' }).text;
    const isCorrect = origKey === q.correctKey;

    activeSession.answers[q.id] = {
      questionId: q.id, round: Number(q.round), origKey,
      displayKey: activeSession.selectedDisplayKey, text: optText,
      isCorrect, pointsEarned: isCorrect ? Number(q.points) : 0
    };

    const prevRound = Number(q.round);
    activeSession.currentIndex += 1;

    if (activeSession.currentIndex >= activeSession.questions.length) {
      finishQuizSession(false);
      return;
    }

    const nextQ = activeSession.questions[activeSession.currentIndex];
    if (Number(nextQ.round) !== prevRound) showRoundInterstitial(Number(nextQ.round));
    else renderCurrentQuestion(false, false);
  }

  function renderCompletionContent(record) {
    const t = T();
    $('completeHeading').textContent = record.timedOut ? t.completeTitleTimeout : t.completeTitle;
    $('completeSubText').textContent = record.timedOut ? t.completeSubTimeout : t.completeSub;
    $('completeName').textContent = record.name;
    $('completeId3').textContent = record.idLast3 ? `•••${record.idLast3}` : (record.mobile || '—');
    $('completeTime').textContent = formatDurationPrecise(record.completionTimeMs);

    if (settings.showScore) {
      $('completeScore').textContent = `${record.totalScore} / ${record.maxScore}`;
      $('completeScoreTile').classList.remove('hidden');
    } else {
      $('completeScoreTile').classList.add('hidden');
    }
  }

  function finishQuizSession(timedOut) {
    pauseQuizTimer();
    if (!activeSession) return;

    const completionTimeMs = Math.round(activeSession.elapsedMs);
    let r1 = 0, r2 = 0, r3 = 0, answeredCount = 0;

    activeSession.questions.forEach((q) => {
      const ans = activeSession.answers[q.id];
      if (ans) {
        answeredCount += 1;
        if (Number(q.round) === 1) r1 += ans.pointsEarned;
        if (Number(q.round) === 2) r2 += ans.pointsEarned;
        if (Number(q.round) === 3) r3 += ans.pointsEarned;
      }
    });

    const p = activeSession.participant;
    const record = {
      id: activeSession.id,
      submittedAt: new Date().toISOString(),
      deviceName: settings.deviceName || 'iPad-1',
      name: p.name,
      idLast3: p.idLast3 || '',
      mobile: p.mobile || '',
      email: p.email || '',
      wechat: p.wechat || '',
      customField: p.customField || '',
      customFieldLabel: p.customFieldLabel || '',
      lang: settings.lang,
      totalScore: r1 + r2 + r3,
      maxScore: activeSession.maxScore,
      roundScores: { r1, r2, r3 },
      answeredCount,
      completionTimeMs,
      timedOut: Boolean(timedOut),
      status: 'pending',
      crossDeviceDup: false,
      answers: activeSession.answers
    };

    attempts.push(record);
    flagCrossDeviceDuplicates();
    storage.set(STORAGE_ATTEMPTS, attempts);
    lastCompletedRecord = record;

    renderCompletionContent(record);
    activeSession = null;
    playSfx('complete');
    showScreen('complete', 'zoom');
    launchConfetti();
  }

  // ---------------------------------------------------------------------------
  // Organiser Dashboard
  // ---------------------------------------------------------------------------
  function getSortedAttempts() {
    return attempts.slice().sort((a, b) => {
      const aDq = a.status === 'disqualified' ? 1 : 0;
      const bDq = b.status === 'disqualified' ? 1 : 0;
      if (aDq !== bDq) return aDq - bDq;
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      return a.completionTimeMs - b.completionTimeMs;
    });
  }

  function formatPlayerInfoCell(a) {
    const parts = [];
    if (a.idLast3) parts.push(`•••${a.idLast3}`);
    if (a.mobile) parts.push(a.mobile);
    if (a.email) parts.push(a.email);
    if (a.wechat) parts.push(`WX:${a.wechat}`);
    if (a.customField) parts.push(a.customField);
    return parts.length ? parts.join(' • ') : '—';
  }

  function renderLeaderboard() {
    const t = T();
    const sorted = getSortedAttempts();
    const valid = sorted.filter((a) => a.status !== 'disqualified');

    $('statAttempts').textContent = String(attempts.length);
    if (valid.length > 0) {
      $('statTopScore').textContent = `${valid[0].totalScore} / ${valid[0].maxScore}`;
      $('statFastest').textContent = formatDurationPrecise(Math.min(...valid.map((v) => v.completionTimeMs)));
      $('statAvgScore').textContent = (valid.reduce((s, a) => s + a.totalScore, 0) / valid.length).toFixed(1);
    } else {
      $('statTopScore').textContent = '—';
      $('statFastest').textContent = '—';
      $('statAvgScore').textContent = '—';
    }

    const hasTopTie =
      valid.length >= 2 &&
      valid[0].totalScore === valid[1].totalScore &&
      Math.abs(valid[0].completionTimeMs - valid[1].completionTimeMs) < 10;
    $('tieAlertBanner').classList.toggle('hidden', !hasTopTie);

    const tbody = $('leaderboardBody');
    if (!sorted.length) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 28px; color: var(--text-muted);">${t.noPlayers}</td></tr>`;
      return;
    }

    let validRank = 0;
    tbody.innerHTML = sorted
      .map((a) => {
        const isDq = a.status === 'disqualified';
        if (!isDq) validRank += 1;
        const rankLabel = isDq ? 'DQ' : String(validRank);
        const rankClass = !isDq && validRank === 1 ? 'rank-badge top1' : 'rank-badge';
        const statusHtml =
          a.status === 'verified'
            ? `<span class="status-pill status-verified">${t.statusVerified}</span>`
            : isDq
            ? `<span class="status-pill status-dq">${t.statusDq}</span>`
            : `<span class="status-pill status-pending">${t.statusPending}</span>`;
        const dupBadge = a.crossDeviceDup && !isDq
          ? `<span class="status-pill status-dup">${escapeHtml(t.multiDupTag)}</span>`
          : '';

        return `
          <tr>
            <td class="tabular"><span class="${rankClass}">${rankLabel}</span></td>
            <td><strong>${escapeHtml(a.name)}</strong>${dupBadge}</td>
            <td style="font-size:12.5px; color:var(--text-secondary); max-width:200px;">${escapeHtml(formatPlayerInfoCell(a))}</td>
            <td><span class="device-tag">${escapeHtml(a.deviceName || 'iPad-1')}</span></td>
            <td class="tabular"><strong>${a.totalScore}</strong> / ${a.maxScore}</td>
            <td class="tabular">${a.roundScores.r1} / ${a.roundScores.r2} / ${a.roundScores.r3}</td>
            <td class="tabular">${formatDurationPrecise(a.completionTimeMs)}</td>
            <td>${statusHtml}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-ghost btn-sm" data-action="inspect" data-id="${escapeHtml(a.id)}">${t.actInspect}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="verify" data-id="${escapeHtml(a.id)}">${a.status === 'verified' ? t.actUnverify : t.actVerify}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="dq" data-id="${escapeHtml(a.id)}" style="color:var(--bnu-red);">${isDq ? t.actRestore : t.actDq}</button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderTieBreaker(idx, keepTimer = false) {
    const t = T();
    if (!bank.tieBreakers.length) return;
    if (!keepTimer) {
      tbRunning = false;
      if (tbRaf) cancelAnimationFrame(tbRaf);
      tbRemainingMs = (DATA.meta.tieBreakerDurationSeconds || 30) * 1000;
      tbAnswerVisible = false;
    }
    tbIndex = Math.max(0, Math.min(idx, bank.tieBreakers.length - 1));

    const sel = $('tbSelector');
    sel.innerHTML = bank.tieBreakers
      .map((item, i) => {
        const lbl = getLocalizedQuestion(item, settings.lang).shortLabel || item.id;
        const cls = i === tbIndex ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
        return `<button type="button" class="${cls}" data-tb="${i}">${escapeHtml(lbl)}</button>`;
      })
      .join('');

    const q = bank.tieBreakers[tbIndex];
    const ql = getLocalizedQuestion(q, settings.lang);
    $('tbCode').textContent = `${settings.lang === 'zh-HK' ? '加時賽' : 'TIE BREAKER'} • ${q.id}`;
    $('tbTitle').textContent = ql.title;
    $('tbPrompt').textContent = ql.prompt;
    $('tbOptions').innerHTML = ql.options
      .map((opt) => `<div class="option-btn" style="cursor:default;"><span class="option-letter">${escapeHtml(opt.key)}</span><span>${escapeHtml(opt.text)}</span></div>`)
      .join('');

    const co = ql.options.find((o) => o.key === q.correctKey) || ql.options[0];
    $('tbAnswerText').textContent = `${t.tbOfficialAns} ${q.correctKey}. ${co ? co.text : ''}`;
    $('tbCalcText').textContent = ql.calculation ? `${t.tbCalc} ${ql.calculation}` : '';
    $('tbAnswerBox').classList.toggle('hidden', !tbAnswerVisible);
    $('btnTbToggleAnswer').textContent = tbAnswerVisible ? t.tbHide : t.tbReveal;

    $('tbClock').textContent = `${(tbRemainingMs / 1000).toFixed(1)}s`;
    $('tbClock').classList.toggle('critical', tbRemainingMs <= 5000);
    $('btnTbStart').textContent = tbRunning ? t.tbPause : tbRemainingMs < 30000 && tbRemainingMs > 0 ? t.tbResume : t.tbStart;
  }

  function tickTbTimer() {
    if (!tbRunning) return;
    const t = T();
    const now = performance.now();
    const prevSec = Math.ceil(tbRemainingMs / 1000);
    tbRemainingMs = Math.max(0, tbRemainingMs - (now - tbLastPerf));
    tbLastPerf = now;
    const curSec = Math.ceil(tbRemainingMs / 1000);

    if (curSec !== prevSec && curSec <= 3 && curSec > 0) playSfx('tick');
    $('tbClock').textContent = `${(tbRemainingMs / 1000).toFixed(1)}s`;
    $('tbClock').classList.toggle('critical', tbRemainingMs <= 5000);

    if (tbRemainingMs <= 0) {
      tbRunning = false;
      playSfx('end');
      $('btnTbStart').textContent = t.tbStart;
      return;
    }
    tbRaf = requestAnimationFrame(tickTbTimer);
  }

  function exportCsv() {
    const cell = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const sorted = getSortedAttempts();
    let rank = 0;
    const headers = [
      'Rank', 'Submitted At', 'Device', 'Player Name', 'ID Last 3', 'Mobile', 'Email', 'WeChat ID', 'Custom Field',
      'Lang', 'Score', 'Max', 'R1', 'R2', 'R3', 'Time (ms)', 'Verified Time', 'Timed Out', 'Status', 'Cross-Device Dup',
      ...bank.questions.map((q) => q.id)
    ];
    const rows = sorted.map((a) => [
      a.status === 'disqualified' ? 'DQ' : ++rank,
      a.submittedAt, a.deviceName || 'iPad-1', a.name, a.idLast3 || '', a.mobile || '', a.email || '', a.wechat || '',
      a.customField ? `${a.customFieldLabel ? a.customFieldLabel + ': ' : ''}${a.customField}` : '',
      a.lang || 'zh-HK', a.totalScore, a.maxScore, a.roundScores.r1, a.roundScores.r2, a.roundScores.r3,
      a.completionTimeMs, formatDurationPrecise(a.completionTimeMs), a.timedOut ? 'Yes' : 'No', a.status,
      a.crossDeviceDup ? 'Yes' : 'No',
      ...bank.questions.map((q) => {
        const ans = a.answers[q.id];
        return ans ? `${ans.origKey} (+${ans.pointsEarned})` : 'NONE';
      })
    ].map(cell).join(','));

    const csv = '\uFEFF' + [headers.map(cell).join(','), ...rows].join('\r\n');
    const safeDev = String(settings.deviceName || 'iPad').replace(/[^a-zA-Z0-9_-]/g, '');
    downloadBlob(`BNU_Results_${safeDev}_${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8;');
  }

  function exportJson() {
    const safeDev = String(settings.deviceName || 'iPad').replace(/[^a-zA-Z0-9_-]/g, '');
    const payload = {
      type: 'BNU_MONEY_SMART_DEVICE_EXPORT',
      deviceName: settings.deviceName || 'iPad-1',
      exportedAt: new Date().toISOString(),
      bank,
      attempts
    };
    downloadBlob(`BNU_${safeDev}_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), 'application/json');
  }

  // ---------------------------------------------------------------------------
  // Event Binding & Init
  // ---------------------------------------------------------------------------
  function bindEvents() {
    setupId3Boxes();

    $('btnTextSizeQuick').addEventListener('click', () => {
      playSfx('tap');
      const idx = TEXT_SCALES.indexOf(Number(settings.textScale));
      applyTextScale(TEXT_SCALES[(idx + 1) % TEXT_SCALES.length], true);
    });

    $('textSizePicker').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-scale]');
      if (!btn) return;
      playSfx('tap');
      applyTextScale(Number(btn.dataset.scale), true);
    });

    $('roundFilterBar').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-rfilter]');
      if (!btn) return;
      playSfx('tap');
      bankRoundFilter = btn.dataset.rfilter;
      renderQuestionBankTable();
    });

    $('btnLangToggle').addEventListener('click', () => {
      playSfx('tap');
      settings.lang = settings.lang === 'zh-HK' ? 'en' : 'zh-HK';
      storage.set(STORAGE_SETTINGS, settings);
      applyLanguage();
    });

    $('btnSoundToggle').addEventListener('click', () => {
      settings.sound = !settings.sound;
      storage.set(STORAGE_SETTINGS, settings);
      $('btnSoundToggle').textContent = settings.sound ? T().soundOn : T().soundOff;
      if (settings.sound) playSfx('tap');
    });

    $('btnRulesModal').addEventListener('click', () => $('modalRules').classList.remove('hidden'));
    $('btnCloseRulesModal').addEventListener('click', () => $('modalRules').classList.add('hidden'));
    $('modalRules').addEventListener('click', (e) => { if (e.target === $('modalRules')) $('modalRules').classList.add('hidden'); });

    $('btnOrganiser').addEventListener('click', () => {
      $('inputPin').value = '';
      $('pinError').classList.add('hidden');
      $('modalPin').classList.remove('hidden');
      setTimeout(() => $('inputPin').focus(), 60);
    });
    $('btnCancelPin').addEventListener('click', () => $('modalPin').classList.add('hidden'));
    $('modalPin').addEventListener('click', (e) => { if (e.target === $('modalPin')) $('modalPin').classList.add('hidden'); });

    $('pinForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('inputPin').value.trim() !== String(settings.pin)) {
        $('pinError').classList.remove('hidden');
        return;
      }
      $('modalPin').classList.add('hidden');
      if (activeSession) { pauseQuizTimer(); activeSession = null; }
      $('mergeAlertBanner').classList.add('hidden');
      renderLeaderboard();
      renderQuestionBankTable();
      renderTieBreaker(tbIndex);
      loadSettingsIntoForm();
      showScreen('admin', 'push');
    });

    $('btnCloseDetailModal').addEventListener('click', () => $('modalDetail').classList.add('hidden'));
    $('modalDetail').addEventListener('click', (e) => { if (e.target === $('modalDetail')) $('modalDetail').classList.add('hidden'); });

    $('btnStartChallenge').addEventListener('click', () => {
      if (enforceDeadlineIfNeeded()) return;
      playSfx('tap');
      resetRegistrationForm();
      showScreen('register', 'push');
      setTimeout(() => $('inputName').focus(), 140);
    });

    $('btnBackToWelcome').addEventListener('click', () => {
      playSfx('tap');
      if (enforceDeadlineIfNeeded()) return;
      showScreen('welcome', 'pop');
    });

    $('registrationForm').addEventListener('submit', handleRegistrationSubmit);
    $('btnContinueRound').addEventListener('click', () => {
      playSfx('tap');
      renderCurrentQuestion(true, false);
    });
    $('btnNextQuestion').addEventListener('click', handleNextQuestion);

    $('btnNextParticipant').addEventListener('click', () => {
      playSfx('tap');
      resetRegistrationForm();
      if (enforceDeadlineIfNeeded()) return;
      showScreen('welcome', 'pop');
    });

    $('btnOpenCeremony').addEventListener('click', () => {
      tbRunning = false;
      if (tbRaf) cancelAnimationFrame(tbRaf);
      openCeremonyScreen(false);
    });

    $('btnCeremonyCelebrate').addEventListener('click', () => {
      playSfx('complete');
      launchConfetti();
    });

    $('btnExitAdmin').addEventListener('click', () => {
      tbRunning = false;
      if (tbRaf) cancelAnimationFrame(tbRaf);
      updateIntroChips();
      if (isDeadlinePassed()) {
        openCeremonyScreen(true);
      } else {
        showScreen('welcome', 'pop');
      }
    });

    document.querySelectorAll('.admin-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.admin-tab-panel').forEach((p) => p.classList.toggle('hidden', p.id !== `admin-tab-${btn.dataset.tab}`));
        if (btn.dataset.tab === 'answerkey') renderQuestionBankTable();
        if (btn.dataset.tab === 'tiebreaker') renderTieBreaker(tbIndex, true);
        if (btn.dataset.tab === 'settings') loadSettingsIntoForm();
      });
    });

    // Leaderboard & Multi-Device Merge events
    $('btnMergeDevices').addEventListener('click', () => $('inputMergeDevices').click());
    $('inputMergeDevices').addEventListener('change', handleMergeDevices);

    $('leaderboardBody').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const rec = attempts.find((a) => a.id === btn.dataset.id);
      if (!rec) return;
      if (btn.dataset.action === 'verify') {
        rec.status = rec.status === 'verified' ? 'pending' : 'verified';
        storage.set(STORAGE_ATTEMPTS, attempts);
        renderLeaderboard();
      } else if (btn.dataset.action === 'dq') {
        rec.status = rec.status === 'disqualified' ? 'pending' : 'disqualified';
        flagCrossDeviceDuplicates();
        storage.set(STORAGE_ATTEMPTS, attempts);
        renderLeaderboard();
      } else if (btn.dataset.action === 'inspect') {
        $('modalDetailTitle').textContent = `${rec.name} (${rec.deviceName || 'iPad-1'})`;
        $('modalDetailSub').textContent = `${formatPlayerInfoCell(rec)} • ${rec.totalScore}/${rec.maxScore} • ${formatDurationPrecise(rec.completionTimeMs)} (${rec.completionTimeMs} ms)`;
        $('modalDetailBody').innerHTML = bank.questions
          .map((q) => {
            const ql = getLocalizedQuestion(q, settings.lang);
            const ans = rec.answers[q.id];
            const co = ql.options.find((o) => o.key === q.correctKey);
            const selOpt = ans ? ql.options.find((o) => o.key === ans.origKey) : null;
            return `<tr><td><strong>${escapeHtml(q.id)}</strong></td><td>${escapeHtml(ql.title)}</td><td>${escapeHtml(selOpt ? `${ans.origKey}. ${selOpt.text}` : ans ? `${ans.origKey}. ${ans.text}` : '—')}</td><td>${escapeHtml(`${q.correctKey}. ${co ? co.text : ''}`)}</td><td class="tabular"><strong>${ans ? ans.pointsEarned : 0}</strong>/${q.points}</td></tr>`;
          })
          .join('');
        $('modalDetail').classList.remove('hidden');
      }
    });

    $('btnExportCsv').addEventListener('click', exportCsv);
    $('btnExportJson').addEventListener('click', exportJson);
    $('btnClearAttempts').addEventListener('click', () => {
      if (!attempts.length) return;
      if (!window.confirm(T().confirmClear(attempts.length))) return;
      attempts = [];
      storage.set(STORAGE_ATTEMPTS, attempts);
      renderLeaderboard();
    });

    // Question Bank Customizer events
    $('btnBankMain').addEventListener('click', () => { bankViewMode = 'main'; renderQuestionBankTable(); });
    $('btnBankTie').addEventListener('click', () => { bankViewMode = 'tie'; renderQuestionBankTable(); });
    $('btnAddQuestion').addEventListener('click', () => openQuestionEditor(bankViewMode, null));
    $('btnExportBank').addEventListener('click', exportQuestionBank);
    $('btnImportBank').addEventListener('click', () => $('inputImportBank').click());
    $('inputImportBank').addEventListener('change', handleImportQuestionBank);
    $('btnResetBank').addEventListener('click', () => {
      if (!window.confirm(T().confirmResetBank)) return;
      bank = { questions: deepClone(DATA.questions), tieBreakers: deepClone(DATA.tieBreakers) };
      tbIndex = 0;
      saveBank();
      renderQuestionBankTable();
      renderTieBreaker(0);
    });

    $('answerKeyBody').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-qact]');
      if (!btn) return;
      const qid = btn.dataset.qid;
      if (btn.dataset.qact === 'edit') openQuestionEditor(bankViewMode, qid);
      else if (btn.dataset.qact === 'delete') handleDeleteQuestion(qid);
    });

    // Question Editor Modal events
    $('qEditorLangSeg').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-edlang]');
      if (!btn || !editorDraft) return;
      syncCurrentEditorLocale();
      loadEditorLocaleFields(btn.dataset.edlang);
    });
    $('edCorrectPicker').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-key]');
      if (!btn) return;
      updateCorrectPickerUI(btn.dataset.key);
    });
    $('qEditorForm').addEventListener('submit', handleSaveQuestionEditor);
    $('btnCancelQEditor').addEventListener('click', () => { $('modalQuestionEditor').classList.add('hidden'); editorDraft = null; });
    $('modalQuestionEditor').addEventListener('click', (e) => { if (e.target === $('modalQuestionEditor')) { $('modalQuestionEditor').classList.add('hidden'); editorDraft = null; } });

    // Tie-Breaker selector
    $('tbSelector').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-tb]');
      if (!btn) return;
      renderTieBreaker(Number(btn.dataset.tb));
    });
    $('btnTbStart').addEventListener('click', () => {
      const t = T();
      if (tbRunning) {
        tbRunning = false;
        if (tbRaf) cancelAnimationFrame(tbRaf);
        $('btnTbStart').textContent = t.tbResume;
      } else {
        if (tbRemainingMs <= 0) tbRemainingMs = 30000;
        tbRunning = true;
        tbLastPerf = performance.now();
        $('btnTbStart').textContent = t.tbPause;
        tbRaf = requestAnimationFrame(tickTbTimer);
      }
    });
    $('btnTbReset').addEventListener('click', () => renderTieBreaker(tbIndex));
    $('btnTbToggleAnswer').addEventListener('click', () => {
      const t = T();
      tbAnswerVisible = !tbAnswerVisible;
      $('tbAnswerBox').classList.toggle('hidden', !tbAnswerVisible);
      $('btnTbToggleAnswer').textContent = tbAnswerVisible ? t.tbHide : t.tbReveal;
    });

    // Settings dynamic toggles
    $('setFieldCustom').addEventListener('change', () => {
      $('customFieldConfigBox').classList.toggle('hidden', !$('setFieldCustom').checked);
    });
    $('settingPrizeCount').addEventListener('change', renderPrizesEditor);
    $('btnSaveSettings').addEventListener('click', saveSettingsFromForm);
  }

  function init() {
    applyLanguage();
    bindEvents();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    if (isDeadlinePassed()) {
      openCeremonyScreen(true);
    } else {
      showScreen('welcome', 'zoom');
    }
    // Automatically lock & show Prize Presentation Ceremony when deadline arrives
    setInterval(enforceDeadlineIfNeeded, 15000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
