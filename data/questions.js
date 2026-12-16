/**
 * BNU Money Smart Challenge — Bilingual Question Bank (English & HK Traditional Chinese)
 * Source: Uni_Quiz_Draft.docx (University of Macau Open Day)
 */

window.BNU_QUIZ_DATA = {
  meta: {
    maxScore: 18,
    defaultDurationSeconds: 300,
    tieBreakerDurationSeconds: 30
  },

  i18n: {
    en: {
      brandPill: 'UM Open Day',
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
      rulesBtn: 'Rules',
      organiserBtn: 'Organiser',
      langToggle: '繁體中文',

      introKicker: 'BNU Quiz Challenge',
      introTitle: 'MONEY SMART CHALLENGE',
      introTagline: 'Think Fast. Spend Smart. Win Big!',
      chipRounds: (r, q) => `${r} ${r === 1 ? 'Round' : 'Rounds'} • ${q} Qs`,
      chipTimer: (m) => `${m}:00 Timer`,
      chipPrize: 'Win Headphones',
      playNow: 'Play Now',

      checkinEyebrow: 'Quick Check-In',
      checkinTitle: 'Ready to Play?',
      checkinSub: 'Enter your name and the last 3 characters of your ID.',
      labelName: 'Your Name',
      placeholderName: 'e.g., Alex Chan',
      labelId3: 'ID Last 3 Characters',
      consentText: "I'm a UM Open Day student, this is my only attempt, and I accept the rules.",
      backBtn: 'Back',
      startGameBtn: 'Start Game!',

      errName: 'Please enter your name.',
      errId3: 'Please enter all 3 of the last characters of your ID.',
      errConsent: 'Please confirm your eligibility and accept the rules to start.',
      errDup: (name, id3) =>
        `<strong>One Attempt Per Player:</strong> An entry for <strong>${name}</strong> (ID •••${id3}) has already been recorded. Please ask BNU booth staff if you need help.`,

      letsGo: "Let's Go!",
      startRound: (code) => `Start ${code}`,
      roundMeta: (cnt, pts) => `${cnt} ${cnt === 1 ? 'question' : 'questions'} • ${pts} pts total`,
      questionOf: (n, total) => `Question ${n} of ${total}`,
      ptLabel: (pts) => `+${pts} ${pts === 1 ? 'PT' : 'PTS'}`,
      quizHint: 'Tap your answer to lock it in.',
      nextQ: 'Next Question',
      finishBtn: 'Finish Challenge!',

      completeTitle: 'Challenge Complete!',
      completeTitleTimeout: "Time's Up — Locked In!",
      completeSub: 'Awesome job! Your answers and verified completion time are locked in.',
      completeSubTimeout: 'Your time limit ended and all answered questions were automatically saved.',
      metricPlayer: 'Player',
      metricId3: 'ID Last 3',
      metricTime: 'Verified Time',
      metricScore: 'Score',
      completeNotice: 'Answers stay secret during the challenge! Winners will be announced at the <strong>BNU booth after 16:00</strong>.',
      nextPlayer: 'Next Player',

      adminEyebrow: 'BNU Staff Only',
      adminTitle: 'Organiser Dashboard',
      backToGame: 'Back to Game',
      tabLeaderboard: 'Leaderboard',
      tabTiebreaker: 'Tie-Breaker',
      tabAnswerKey: 'Questions & Answers',
      tabSettings: 'Settings',
      statPlayers: 'Players',
      statTopScore: 'Top Score',
      statFastest: 'Fastest Time',
      statAvgScore: 'Avg Score',
      tieAlert: '<strong>Top-Score &amp; Time Tie Detected:</strong> Open the <strong>Tie-Breaker</strong> tab to run the 30-second booth challenge.',
      exportCsv: 'Export CSV',
      backupJson: 'Backup JSON',
      clearAll: 'Clear All',
      noPlayers: 'No players recorded yet.',
      colRank: 'Rank',
      colPlayer: 'Player',
      colId3: 'ID Last 3',
      colScore: 'Score',
      colRounds: 'R1/R2/R3',
      colTime: 'Verified Time',
      colStatus: 'Status',
      colActions: 'Actions',
      statusVerified: 'Verified',
      statusPending: 'Pending',
      statusDq: 'DQ',
      actInspect: 'Inspect',
      actVerify: 'Verify',
      actUnverify: 'Unverify',
      actDq: 'DQ',
      actRestore: 'Restore',
      actEdit: 'Edit',
      actDelete: 'Delete',

      bankMain: 'Main Quiz',
      bankTie: 'Tie-Breakers',
      bankSummaryMain: (cnt, maxPts) => `${cnt} Qs • Max ${maxPts} pts`,
      bankSummaryTie: (cnt) => `${cnt} Tie-Breaker Qs`,
      addQuestion: '+ Add Question',
      exportBank: 'Export Bank',
      importBank: 'Import Bank',
      resetBank: 'Reset Defaults',
      colTopicPrompt: 'Topic & Question',
      colCorrectAns: 'Correct Answer',
      colPts: 'Pts',
      edNewTitle: 'Add New Question',
      edEditTitle: (id) => `Edit Question (${id})`,
      edRoundLabel: 'Round',
      edPointsLabel: 'Points',
      edCorrectLabel: 'Correct Answer',
      edTitleLabel: 'Topic / Title',
      edPromptLabel: 'Question Text',
      edOptionsLabel: 'Answer Choices (A – D)',
      edCalcLabel: 'Calculation / Staff Note (Tie-Breaker)',
      edSaveBtn: 'Save Question',
      edErrRequired: 'Please enter the question text and all 4 answer choices (A–D).',
      confirmDeleteQ: (id) => `Delete question ${id}?`,
      errMinOneQ: 'At least 1 question is required.',
      confirmResetBank: 'Reset all main quiz and tie-breaker questions back to the official BNU defaults?',
      importSuccess: (qCnt, tbCnt) => `Imported ${qCnt} quiz questions and ${tbCnt} tie-breakers!`,
      importErr: 'Invalid question bank JSON file.',

      tbProcedure: '<strong>Tie-Breaker Procedure:</strong> Present the question to all tied finalists at the BNU booth, allow <strong>30 seconds</strong> to answer, and eliminate incorrect responders (if all miss, continue without elimination).',
      tbStart: 'Start 30s',
      tbPause: 'Pause',
      tbResume: 'Resume',
      tbReset: 'Reset',
      tbReveal: 'Reveal Official Answer (Staff Only)',
      tbHide: 'Hide Official Answer',
      tbKeepHidden: 'Keep hidden while finalists view the iPad.',
      tbOfficialAns: 'Official Answer:',
      tbCalc: 'Calculation:',

      setTextSizeTitle: 'Text Size (Instant Preview)',
      setTextSizeDesc: 'Adjust quiz questions, choices, and interface text size for comfortable iPad viewing.',
      sizeS: 'Small',
      sizeM: 'Normal',
      sizeL: 'Large',
      sizeXL: 'XL',
      sizePreview: 'Preview: BNU Money Smart Challenge — Think Fast. Spend Smart. Win Big!',
      filterAll: 'All Rounds',

      consentDataText:
        'By checking this box, participant agrees to submit the above information to BNU for the participation in this challenge and confirms that the submitted information is true and accurate. Should there be any incorrect input in any of the above fields or any incompatible device/system/software or network problem resulting in an unsuccessful participation, BNU is not responsible for such incident.',
      labelMobile: 'Mobile Number',
      placeholderMobile: 'e.g., 6612 3456',
      labelEmail: 'Email Address',
      placeholderEmail: 'e.g., name@um.edu.mo',
      labelWechat: 'WeChat ID',
      placeholderWechat: 'e.g., wxid_example',
      placeholderCustom: 'Enter details',
      errFieldRequired: (lbl) => `Please enter ${lbl}.`,
      errBothConsents: 'Please tick both consent checkboxes to start the challenge.',
      checkinSubDynamic: 'Fill in your details below to enter the challenge.',
      chipTimerExact: (m, s) => `${m}:${String(s).padStart(2, '0')} Timer`,

      setFieldsTitle: 'Participant Check-In Fields',
      setFieldsDesc: 'Choose which personal information fields players must fill in before starting (Name is always included).',
      fieldToggleId3: 'ID Last 3 Characters',
      fieldToggleMobile: 'Mobile Number',
      fieldToggleEmail: 'Email Address',
      fieldToggleWechat: 'WeChat ID',
      fieldToggleCustom: 'Custom Field',
      customFieldZhLabel: 'Custom Field Name (中文)',
      customFieldEnLabel: 'Custom Field Name (English)',
      customFieldReqLabel: 'Required',

      setTimeTitle: 'Quiz Time Limit',
      setTimeDesc: 'Customize minutes and seconds. Exact millisecond completion time is always recorded.',
      labelMinutes: 'Minutes',
      labelSeconds: 'Seconds',

      setDeadlineTitle: 'Competition Deadline & Ceremony Lock',
      setDeadlineDesc: 'Once this date/time passes, the game locks automatically and displays the Top 10 Prize Presentation screen.',
      deadlineEnableCheck: 'Enable automatic deadline lock',
      deadlineTimeLabel: 'Closing Date & Time',
      openCeremonyBtn: 'Prize Ceremony Screen',
      deadlinePassedBanner: 'Competition Closed — Official Results',

      setPrizesTitle: 'Prizes & Awards (Top 1 – Top 10)',
      setPrizesDesc: 'Customize how many ranks win prizes and the prize name for each rank shown on the Ceremony screen.',
      prizeCountLabel: 'Number of Winning Ranks',
      prizeRankLabel: (n) =>
        n === 1 ? '1st Place (Winner)' : n === 2 ? '2nd Place (1st Runner-Up)' : n === 3 ? '3rd Place (2nd Runner-Up)' : `${n}th Place`,

      setDeviceTitle: 'Device Label (Multi-iPad Merge)',
      setDeviceDesc: 'Tag submissions from this iPad (e.g., iPad-1, iPad-2) so merged results show which device each player used.',
      mergeDevicesBtn: 'Merge Devices JSON',
      exportDeviceBtn: 'Export Device JSON',
      mergeSummary: (files, added, crossDups) =>
        `Merged ${files} file(s): +${added} new record(s)${crossDups > 0 ? ` • ⚠️ ${crossDups} cross-device duplicate(s) flagged` : ''}.`,
      mergeErr: 'Could not read one or more selected JSON files.',
      multiDupTag: 'Multi-Device Dup',
      colDevice: 'Device',
      colInfo: 'Contact / Info',

      ceremonyEyebrow: 'BNU Money Smart Challenge • Official Results',
      ceremonyTitle: 'Prize Presentation Ceremony',
      ceremonySub: 'Congratulations to our Top 10 fastest and smartest money managers!',
      ceremonyCelebrate: 'Celebrate!',
      ceremonyNoEntries: 'No valid entries recorded yet. Use Organiser → Merge Devices JSON to combine all booth iPads.',
      ceremonyClosedNote: 'The competition deadline has passed. New attempts are now closed.',
      ceremonyTop3Title: 'Top 3 Podium',
      ceremonyRestTitle: '4th – 10th Place Rankings',
      ceremonyPrizePrefix: 'Prize:',
      rankMedal: (n) => (n === 1 ? 'Winner' : n === 2 ? 'Runner-Up' : n === 3 ? '3rd Place' : `${n}th Place`),

      setRandTitle: 'Randomize Questions & Options',
      setRandDesc: 'Shuffles questions within each round and shuffles A–D choices.',
      setRandCheck: 'Enable randomization',
      setScoreTitle: 'Show Total Score on Finish',
      setScoreDesc: 'Correct answers always stay hidden. Optionally show total score.',
      setScoreCheck: 'Show total score',
      setPinTitle: 'Organiser Staff PIN',
      setPinDesc: 'PIN to open Organiser Dashboard (default: <code>2026</code>).',
      saveSettings: 'Save Settings',
      savedMsg: 'Saved!',

      rulesTitle: 'Competition Rules',
      rulesSub: 'BNU Money Smart Challenge — University of Macau Open Day',
      rulesColElem: 'Element',
      rulesColRule: 'Rule',
      gotIt: 'Got It',
      pinTitle: 'Organiser Access',
      pinSub: 'Enter the BNU staff PIN (default: <strong>2026</strong>).',
      pinLabel: 'Staff PIN',
      pinPlaceholder: 'Enter PIN',
      pinErr: 'Incorrect PIN. Try again.',
      cancel: 'Cancel',
      unlock: 'Unlock',
      close: 'Close',
      confirmClear: (n) => `Delete all ${n} recorded players?`,
      roundWord: (r) => `Round ${r}`
    },

    'zh-HK': {
      brandPill: '澳大開放日',
      soundOn: '音效：開',
      soundOff: '音效：關',
      rulesBtn: '比賽規則',
      organiserBtn: '職員專區',
      langToggle: 'EN',

      introKicker: 'BNU 限時問答挑戰',
      introTitle: '理財智醒挑戰賽',
      introTagline: '快人一步・精明消費・贏大獎！',
      chipRounds: (r, q) => `${r} 個回合 • ${q} 條題目`,
      chipTimer: (m) => `${m}:00 限時`,
      chipPrize: '贏取耳機大獎',
      playNow: '立即挑戰',

      checkinEyebrow: '快速登記',
      checkinTitle: '準備好挑戰未？',
      checkinSub: '請輸入你的姓名及證件號碼最後 3 位字元。',
      labelName: '你的姓名',
      placeholderName: '例如：陳美玲',
      labelId3: '證件最後 3 位字元',
      consentText: '本人確認為澳門大學開放日學生、僅參加一次，並同意遵守比賽規則。',
      backBtn: '返回',
      startGameBtn: '開始挑戰！',

      errName: '請輸入你的姓名。',
      errId3: '請填寫證件號碼最後 3 位字元。',
      errConsent: '請勾選確認參加資格及同意遵守比賽規則。',
      errDup: (name, id3) =>
        `<strong>每人只限參加一次：</strong>系統已有 <strong>${name}</strong>（證件 •••${id3}）的參賽紀錄。如有疑問，請聯絡大西洋銀行攤位職員。`,

      letsGo: '即刻開始！',
      startRound: (code) => `進入${code}`,
      roundMeta: (cnt, pts) => `${cnt} 條題目 • 合共 ${pts} 分`,
      questionOf: (n, total) => `第 ${n} / ${total} 題`,
      ptLabel: (pts) => `+${pts} 分`,
      quizHint: '點擊選擇答案，確認後進入下一題。',
      nextQ: '下一題',
      finishBtn: '完成挑戰！',

      completeTitle: '挑戰完成！',
      completeTitleTimeout: '時間到 — 已自動提交！',
      completeSub: '多謝參與！你的答案同完成時間已經成功記錄。',
      completeSubTimeout: '限時已屆滿，系統已自動儲存你所有已作答的題目。',
      metricPlayer: '參賽者',
      metricId3: '證件尾 3 位',
      metricTime: '完成時間',
      metricScore: '總分',
      completeNotice: '為確保比賽公平，活動期間不會公開正確答案。得獎結果將於 <strong>16:00 後於大西洋銀行攤位</strong>核實及公佈！',
      nextPlayer: '下一位參賽者',

      adminEyebrow: '大西洋銀行內部專用',
      adminTitle: '主辦方管理後台',
      backToGame: '返回遊戲',
      tabLeaderboard: '排行榜及紀錄',
      tabTiebreaker: '加時賽',
      tabAnswerKey: '題庫及答案',
      tabSettings: '攤位設定',
      statPlayers: '總參賽人數',
      statTopScore: '最高分',
      statFastest: '最快時間',
      statAvgScore: '平均分',
      tieAlert: '<strong>出現同分同時間平手：</strong>請切換至<strong>「加時賽」</strong>分頁進行 30 秒現場決勝！',
      exportCsv: '匯出 CSV',
      backupJson: '備份 JSON',
      clearAll: '清除全部紀錄',
      noPlayers: '暫時未有參賽紀錄。',
      colRank: '排名',
      colPlayer: '參賽者',
      colId3: '證件尾 3 位',
      colScore: '分數',
      colRounds: 'R1/R2/R3',
      colTime: '完成時間',
      colStatus: '狀態',
      colActions: '操作',
      statusVerified: '已核實',
      statusPending: '待核實',
      statusDq: '取消資格',
      actInspect: '查看',
      actVerify: '核實',
      actUnverify: '取消核實',
      actDq: '取消資格',
      actRestore: '恢復',
      actEdit: '編輯',
      actDelete: '刪除',

      bankMain: '正式題庫',
      bankTie: '加時賽題庫',
      bankSummaryMain: (cnt, maxPts) => `${cnt} 條題目 • 滿分 ${maxPts} 分`,
      bankSummaryTie: (cnt) => `${cnt} 條加時題`,
      addQuestion: '+ 新增題目',
      exportBank: '匯出題庫',
      importBank: '匯入題庫',
      resetBank: '還原預設',
      colTopicPrompt: '主題及題目內容',
      colCorrectAns: '標準答案',
      colPts: '分數',
      edNewTitle: '新增題目',
      edEditTitle: (id) => `編輯題目（${id}）`,
      edRoundLabel: '所屬回合',
      edPointsLabel: '題目分數',
      edCorrectLabel: '正確答案',
      edTitleLabel: '題目主題',
      edPromptLabel: '題目內容',
      edOptionsLabel: '選項內容（A – D）',
      edCalcLabel: '計算步驟 / 職員備註（加時賽專用）',
      edSaveBtn: '儲存題目',
      edErrRequired: '請填寫題目內容及全部 4 個選項（A–D）。',
      confirmDeleteQ: (id) => `確定要刪除題目 ${id}？`,
      errMinOneQ: '題庫最少必須保留 1 條題目。',
      confirmResetBank: '確定要將正式題庫及加時賽題庫還原為 BNU 官方預設題目？',
      importSuccess: (qCnt, tbCnt) => `成功匯入 ${qCnt} 條正式題目及 ${tbCnt} 條加時題！`,
      importErr: '題庫 JSON 檔案格式不正確。',

      tbProcedure: '<strong>加時賽程序：</strong>邀請所有平手參賽者到 BNU 攤位，同時（或輪流）展示同一條加時題，限時 <strong>30 秒</strong>作答；答錯者即時淘汰（若全部答錯則不淘汰並繼續下一題）。',
      tbStart: '開始 30 秒',
      tbPause: '暫停',
      tbResume: '繼續',
      tbReset: '重設',
      tbReveal: '顯示標準答案（僅限職員）',
      tbHide: '隱藏標準答案',
      tbKeepHidden: '參賽者望住 iPad 時請保持隱藏。',
      tbOfficialAns: '標準答案：',
      tbCalc: '計算步驟：',

      setTextSizeTitle: '字體大小（即時套用）',
      setTextSizeDesc: '調整題目、選項及介面文字大小，方便不同 iPad 距離閱讀。',
      sizeS: '細',
      sizeM: '標準',
      sizeL: '大',
      sizeXL: '特大',
      sizePreview: '預覽文字：BNU 理財智醒挑戰賽 — 快人一步・精明消費・贏大獎！',
      filterAll: '全部回合',

      consentDataText:
        '參加者點擊開始即代表同意遞交上述資料予大西洋銀行以用作參與本遊戲之用並確實相關資料正確無誤。如上述資料因輸入不正確或因任何設備/系統/軟件不兼容或網絡問題而導致參加失敗，大西洋銀行概不負責任何上述衍生之問題。',
      labelMobile: '手提電話',
      placeholderMobile: '例如：6612 3456',
      labelEmail: '電郵地址',
      placeholderEmail: '例如：name@um.edu.mo',
      labelWechat: '微信號（WeChat ID）',
      placeholderWechat: '例如：wxid_example',
      placeholderCustom: '請輸入資料',
      errFieldRequired: (lbl) => `請填寫「${lbl}」。`,
      errBothConsents: '請勾選同意全部兩項條款及聲明後方可開始挑戰。',
      checkinSubDynamic: '請填寫以下參賽資料以開始挑戰。',
      chipTimerExact: (m, s) => `${m}:${String(s).padStart(2, '0')} 限時`,

      setFieldsTitle: '開始前收集之個人資料欄位',
      setFieldsDesc: '自訂參賽者開始前需填寫的資料欄位（姓名為預設必填）。',
      fieldToggleId3: '證件最後 3 位字元',
      fieldToggleMobile: '手提電話（Mobile Number）',
      fieldToggleEmail: '電郵地址（Email Address）',
      fieldToggleWechat: '微信號（WeChat ID）',
      fieldToggleCustom: '自訂欄位（Customizable Field）',
      customFieldZhLabel: '自訂欄位名稱（中文）',
      customFieldEnLabel: '自訂欄位名稱（英文）',
      customFieldReqLabel: '設為必填',

      setTimeTitle: '限時設定（分 / 秒）',
      setTimeDesc: '自由設定作答時間，系統同時精準記錄毫秒級完成時間。',
      labelMinutes: '分鐘',
      labelSeconds: '秒',

      setDeadlineTitle: '比賽截止時間及頒獎鎖定',
      setDeadlineDesc: '到達指定日期及時間後，遊戲將自動鎖定並只顯示前 10 名頒獎典禮排行榜畫面。',
      deadlineEnableCheck: '啟用截止時間自動鎖定',
      deadlineTimeLabel: '截止日期及時間',
      openCeremonyBtn: '開啟頒獎畫面',
      deadlinePassedBanner: '比賽已截止 — 官方得獎名單',

      setPrizesTitle: '獎項數量及名稱設定（第 1 – 10 名）',
      setPrizesDesc: '自訂得獎名額（1 至 10 名）及各名次獎品名稱，將即時顯示於頒獎典禮畫面。',
      prizeCountLabel: '設獎名次數量',
      prizeRankLabel: (n) =>
        n === 1 ? '冠軍（第 1 名）' : n === 2 ? '亞軍（第 2 名）' : n === 3 ? '季軍（第 3 名）' : `第 ${n} 名`,

      setDeviceTitle: '本機名稱（多部 iPad 合併用）',
      setDeviceDesc: '為此 iPad 標記名稱（例如 iPad-1、iPad-2），合併多機紀錄時一目了然。',
      mergeDevicesBtn: '合併多部裝置 JSON',
      exportDeviceBtn: '匯出本機 JSON',
      mergeSummary: (files, added, crossDups) =>
        `已合併 ${files} 個檔案：新增 ${added} 筆紀錄${crossDups > 0 ? ` • ⚠️ 偵測到 ${crossDups} 筆跨機重複參賽` : ''}。`,
      mergeErr: '無法讀取部分已選取的 JSON 檔案。',
      multiDupTag: '跨機重複',
      colDevice: '裝置',
      colInfo: '聯絡 / 資料',

      ceremonyEyebrow: 'BNU 理財智醒挑戰賽 • 官方得獎榜',
      ceremonyTitle: '頒獎典禮得獎名單',
      ceremonySub: '恭喜以下前 10 名理財智醒達人！',
      ceremonyCelebrate: '放彩紙慶祝！',
      ceremonyNoEntries: '暫時未有有效參賽紀錄。請進入「職員專區 → 合併多部裝置 JSON」匯入各部 iPad 數據。',
      ceremonyClosedNote: '比賽截止時間已過，遊戲現已停止接受新參賽。',
      ceremonyTop3Title: '三甲榮譽榜',
      ceremonyRestTitle: '第 4 至 10 名排行榜',
      ceremonyPrizePrefix: '獎品：',
      rankMedal: (n) => (n === 1 ? '冠軍' : n === 2 ? '亞軍' : n === 3 ? '季軍' : `第 ${n} 名`),

      setRandTitle: '隨機排列題目及選項',
      setRandDesc: '每個回合內隨機排列題目，並打亂 A–D 選項次序以防洩題。',
      setRandCheck: '啟用隨機排列（建議）',
      setScoreTitle: '完成後顯示總分',
      setScoreDesc: '正確答案永遠隱藏；可選擇於完成畫面顯示參賽者總分。',
      setScoreCheck: '顯示總分',
      setPinTitle: '職員管理密碼（PIN）',
      setPinDesc: '進入主辦方管理後台的密碼（預設：<code>2026</code>）。',
      saveSettings: '儲存設定',
      savedMsg: '已儲存！',

      rulesTitle: '比賽規則',
      rulesSub: 'BNU 理財智醒挑戰賽 — 澳門大學開放日',
      rulesColElem: '項目',
      rulesColRule: '規則',
      gotIt: '明白',
      pinTitle: '職員專區登入',
      pinSub: '請輸入大西洋銀行職員密碼（預設：<strong>2026</strong>）。',
      pinLabel: '職員密碼',
      pinPlaceholder: '輸入密碼',
      pinErr: '密碼不正確，請再試一次。',
      cancel: '取消',
      unlock: '解鎖',
      close: '關閉',
      confirmClear: (n) => `確定要刪除全部 ${n} 筆參賽紀錄？建議先匯出 CSV 備份。`,
      roundWord: (r) => `第 ${r} 回合`
    }
  },

  rules: {
    en: [
      { element: 'Eligibility', rule: 'Students attending the University of Macau Open Day' },
      { element: 'Participation', rule: 'One attempt per person; no external assistance' },
      { element: 'Scoring', rule: 'Round 1: 4 × 1 pt; Round 2: 4 × 2 pts; Round 3: 2 × 3 pts' },
      { element: 'Maximum score', rule: '18 points' },
      { element: 'Winner', rule: 'Highest total score' },
      { element: 'First tie breaker', rule: 'Shortest verified completion time' },
      { element: 'Second tie breaker', rule: 'Supervised additional challenge, if required' },
      { element: 'Deadline', rule: '16:00' },
      { element: 'Winner announcement', rule: 'At the BNU booth, after verification' },
      { element: 'Prize', rule: 'One set of headphones' }
    ],
    'zh-HK': [
      { element: '參加資格', rule: '出席澳門大學開放日的學生' },
      { element: '參賽方式', rule: '每人限參加一次；不可借助外力或工具' },
      { element: '計分方式', rule: '第 1 回合：4 × 1 分；第 2 回合：4 × 2 分；第 3 回合：2 × 3 分' },
      { element: '滿分', rule: '18 分' },
      { element: '勝出準則', rule: '總分最高者勝出' },
      { element: '首輪平手決勝', rule: '核實完成時間最短者勝出' },
      { element: '次輪平手決勝', rule: '如有需要，進行現場監督加時挑戰賽' },
      { element: '截止時間', rule: '16:00' },
      { element: '公佈結果', rule: '經核實後於大西洋銀行（BNU）攤位公佈' },
      { element: '獎品', rule: '耳機乙副（免費參加，毋須開戶或申請信用卡）' }
    ]
  },

  rounds: [
    {
      id: 1,
      image: './assets/round1-money-iq.png',
      themeColor: '#1D7AFC',
      pointsPerQuestion: 1,
      questionCount: 4,
      en: {
        code: 'ROUND 1',
        name: 'MONEY IQ',
        subtitle: 'Test Your Financial Knowledge',
        description: '4 questions • 1 pt each'
      },
      'zh-HK': {
        code: '第 1 回合',
        name: '理財智商',
        subtitle: '測試你的理財知識',
        description: '4 條題目 • 每題 1 分'
      }
    },
    {
      id: 2,
      image: './assets/round2-student-life.png',
      themeColor: '#E30613',
      pointsPerQuestion: 2,
      questionCount: 4,
      en: {
        code: 'ROUND 2',
        name: 'STUDENT LIFE',
        subtitle: 'Make Smart Money Decisions',
        description: '4 questions • 2 pts each'
      },
      'zh-HK': {
        code: '第 2 回合',
        name: '校園生活',
        subtitle: '作出精明消費決定',
        description: '4 條題目 • 每題 2 分'
      }
    },
    {
      id: 3,
      image: './assets/round3-quick-maths.png',
      themeColor: '#00205B',
      pointsPerQuestion: 3,
      questionCount: 2,
      en: {
        code: 'ROUND 3',
        name: 'QUICK MATHS',
        subtitle: 'Think Fast. Calculate Smart.',
        description: '2 questions • 3 pts each'
      },
      'zh-HK': {
        code: '第 3 回合',
        name: '極速心算',
        subtitle: '快人一步，精明計算！',
        description: '2 條題目 • 每題 3 分'
      }
    }
  ],

  questions: [
    {
      id: 'Q1', round: 1, points: 1, correctKey: 'B',
      en: {
        title: 'Needs vs Wants',
        prompt: 'Which of the following is generally considered a financial need rather than a want?',
        options: [
          { key: 'A', text: 'Buying the latest smartphone every year' },
          { key: 'B', text: 'Paying for essential groceries' },
          { key: 'C', text: 'Subscribing to three streaming platforms' },
          { key: 'D', text: 'Buying designer sneakers' }
        ]
      },
      'zh-HK': {
        title: '需要 vs 想要',
        prompt: '以下哪一項一般被視為理財上的「需要」（必要開支），而非「想要」？',
        options: [
          { key: 'A', text: '每年更換最新款智能手機' },
          { key: 'B', text: '購買日常必需的糧油雜貨' },
          { key: 'C', text: '同時訂閱三個串流影視平台' },
          { key: 'D', text: '購買名牌潮流波鞋' }
        ]
      }
    },
    {
      id: 'Q2', round: 1, points: 1, correctKey: 'B',
      en: {
        title: 'Credit Card Knowledge',
        prompt: 'What is generally the best way to avoid paying interest on credit card purchases, assuming the standard interest free period applies?',
        options: [
          { key: 'A', text: 'Pay only the minimum amount each month' },
          { key: 'B', text: 'Pay the full statement balance by the due date' },
          { key: 'C', text: 'Use the card only on weekends' },
          { key: 'D', text: 'Make as many transactions as possible' }
        ]
      },
      'zh-HK': {
        title: '信用卡知識',
        prompt: '假設適用標準免息還款期，以下哪種方式一般是避免支付信用卡簽賬利息的最佳做法？',
        options: [
          { key: 'A', text: '每月只繳付最低還款額' },
          { key: 'B', text: '於到期還款日或之前繳清全數結欠' },
          { key: 'C', text: '只在週末使用信用卡消費' },
          { key: 'D', text: '盡量進行更多次簽賬交易' }
        ]
      }
    },
    {
      id: 'Q3', round: 1, points: 1, correctKey: 'D',
      en: {
        title: 'Spot the Scam',
        prompt: 'You receive an SMS claiming to be from your bank, asking you to click a link and enter your online banking password. What should you do?',
        options: [
          { key: 'A', text: 'Click immediately to avoid account suspension' },
          { key: 'B', text: 'Reply to ask if the message is genuine' },
          { key: 'C', text: 'Forward the message to your friends' },
          { key: 'D', text: 'Ignore the link and contact your bank through its official channels' }
        ]
      },
      'zh-HK': {
        title: '識破騙案',
        prompt: '你收到一則聲稱來自銀行的短訊（SMS），要求你點擊連結並輸入網上銀行密碼。你應該怎樣做？',
        options: [
          { key: 'A', text: '立即點擊連結，以免戶口被凍結' },
          { key: 'B', text: '回覆短訊詢問訊息是否屬實' },
          { key: 'C', text: '將短訊轉發給朋友' },
          { key: 'D', text: '切勿點擊連結，並透過銀行官方渠道聯絡及核實' }
        ]
      }
    },
    {
      id: 'Q4', round: 1, points: 1, correctKey: 'B',
      en: {
        title: 'The Emergency Fund',
        prompt: 'Why is it generally recommended to have an emergency fund?',
        options: [
          { key: 'A', text: 'To buy luxury products whenever there is a sale' },
          { key: 'B', text: 'To cover unexpected expenses without immediately relying on borrowing' },
          { key: 'C', text: 'To guarantee investment profits' },
          { key: 'D', text: 'To avoid having a monthly budget' }
        ]
      },
      'zh-HK': {
        title: '應急基金',
        prompt: '為甚麼理財專家一般建議儲備「應急基金」？',
        options: [
          { key: 'A', text: '方便隨時趁減價購買奢侈品' },
          { key: 'B', text: '應付突如其來的開支，毋須即時依賴借貸' },
          { key: 'C', text: '保證獲得投資回報' },
          { key: 'D', text: '避免制定每月預算' }
        ]
      }
    },
    {
      id: 'Q5', round: 2, points: 2, correctKey: 'C',
      en: {
        title: 'The Student Budget',
        prompt: 'You receive MOP 3,000 per month for your expenses and spend MOP 2,400. How much could you save in one year if you save the remaining amount every month?',
        options: [
          { key: 'A', text: 'MOP 3,600' },
          { key: 'B', text: 'MOP 6,000' },
          { key: 'C', text: 'MOP 7,200' },
          { key: 'D', text: 'MOP 8,400' }
        ]
      },
      'zh-HK': {
        title: '學生預算',
        prompt: '你每月有 MOP 3,000 生活費，並花費 MOP 2,400。如果你每月都將餘額儲起來，一年後可儲蓄多少錢？',
        options: [
          { key: 'A', text: 'MOP 3,600' },
          { key: 'B', text: 'MOP 6,000' },
          { key: 'C', text: 'MOP 7,200' },
          { key: 'D', text: 'MOP 8,400' }
        ]
      }
    },
    {
      id: 'Q6', round: 2, points: 2, correctKey: 'A',
      en: {
        title: 'The Smart Shopper',
        prompt: 'You want to buy headphones costing MOP 800. Store A offers a 20% discount. Store B offers MOP 120 cashback. Which offer saves you more money, assuming both offers apply to the original price?',
        options: [
          { key: 'A', text: 'Store A' },
          { key: 'B', text: 'Store B' },
          { key: 'C', text: 'Both offers are equal' },
          { key: 'D', text: 'Neither offer saves money' }
        ]
      },
      'zh-HK': {
        title: '精明格價',
        prompt: '你想購買一副原價 MOP 800 的耳機。A 店提供 8 折優惠（20% 折扣），B 店提供 MOP 120 現金回贈。假設兩項優惠均按原價計算，哪間店可幫你慳更多錢？',
        options: [
          { key: 'A', text: 'A 店' },
          { key: 'B', text: 'B 店' },
          { key: 'C', text: '兩間店優惠相同' },
          { key: 'D', text: '兩間店都沒有慳錢' }
        ]
      }
    },
    {
      id: 'Q7', round: 2, points: 2, correctKey: 'C',
      en: {
        title: 'The Coffee Challenge',
        prompt: 'You spend MOP 35 on takeaway coffee every day. How much would you spend on coffee over 30 days?',
        options: [
          { key: 'A', text: 'MOP 700' },
          { key: 'B', text: 'MOP 900' },
          { key: 'C', text: 'MOP 1,050' },
          { key: 'D', text: 'MOP 1,200' }
        ]
      },
      'zh-HK': {
        title: '咖啡挑戰',
        prompt: '你每天花費 MOP 35 買外賣咖啡。連續 30 天後，你合共會在咖啡上花費多少錢？',
        options: [
          { key: 'A', text: 'MOP 700' },
          { key: 'B', text: 'MOP 900' },
          { key: 'C', text: 'MOP 1,050' },
          { key: 'D', text: 'MOP 1,200' }
        ]
      }
    },
    {
      id: 'Q8', round: 2, points: 2, correctKey: 'C',
      en: {
        title: 'Shopping in Hong Kong',
        prompt: 'You want to exchange MOP 2,000 into Hong Kong dollars. Counter A offers HKD 0.95 for every MOP 1. Counter B offers HKD 0.97 for every MOP 1. Assuming no fees, how many more Hong Kong dollars would you receive at Counter B? (Rates are hypothetical.)',
        options: [
          { key: 'A', text: 'HKD 20' },
          { key: 'B', text: 'HKD 30' },
          { key: 'C', text: 'HKD 40' },
          { key: 'D', text: 'HKD 50' }
        ]
      },
      'zh-HK': {
        title: '香港購物兌換',
        prompt: '你想將 MOP 2,000 兌換成港幣。A 找換店匯率為每 MOP 1 兌 HKD 0.95；B 找換店為每 MOP 1 兌 HKD 0.97。假設免手續費，你在 B 找換店會多換到多少港幣？（匯率僅作假設用途。）',
        options: [
          { key: 'A', text: 'HKD 20' },
          { key: 'B', text: 'HKD 30' },
          { key: 'C', text: 'HKD 40' },
          { key: 'D', text: 'HKD 50' }
        ]
      }
    },
    {
      id: 'Q9', round: 3, points: 3, correctKey: 'B',
      en: {
        title: 'The Savings Challenge',
        prompt: 'You deposit MOP 10,000 in a savings account offering 3% annual interest. Assuming simple interest, no withdrawals and no additional deposits, how much will you have after two years, before any taxes or fees?',
        options: [
          { key: 'A', text: 'MOP 10,300' },
          { key: 'B', text: 'MOP 10,600' },
          { key: 'C', text: 'MOP 10,609' },
          { key: 'D', text: 'MOP 13,000' }
        ]
      },
      'zh-HK': {
        title: '儲蓄挑戰',
        prompt: '你將 MOP 10,000 存入年利率 3% 的儲蓄戶口。假設按單利息計算，期間沒有提款或額外存款，在未計任何稅項或費用前，兩年後你合共會有多少錢？',
        options: [
          { key: 'A', text: 'MOP 10,300' },
          { key: 'B', text: 'MOP 10,600' },
          { key: 'C', text: 'MOP 10,609' },
          { key: 'D', text: 'MOP 13,000' }
        ]
      }
    },
    {
      id: 'Q10', round: 3, points: 3, correctKey: 'B',
      en: {
        title: 'The Final Challenge',
        prompt: 'You have MOP 5,000 for the month. You spend 30% on food, 20% on transportation and 10% on entertainment. You then save half of the remaining money. How much money do you have left to spend after setting aside your savings?',
        options: [
          { key: 'A', text: 'MOP 500' },
          { key: 'B', text: 'MOP 1,000' },
          { key: 'C', text: 'MOP 1,500' },
          { key: 'D', text: 'MOP 2,000' }
        ]
      },
      'zh-HK': {
        title: '終極挑戰',
        prompt: '你本月有 MOP 5,000 預算，其中 30% 用於膳食、20% 用於交通、10% 用於娛樂，然後將剩餘金額的一半儲起來。撥出儲蓄後，你還剩多少錢可供消費？',
        options: [
          { key: 'A', text: 'MOP 500' },
          { key: 'B', text: 'MOP 1,000' },
          { key: 'C', text: 'MOP 1,500' },
          { key: 'D', text: 'MOP 2,000' }
        ]
      }
    }
  ],

  tieBreakers: [
    {
      id: 'QT1', correctKey: 'B',
      en: {
        shortLabel: 'QT1: Cashback',
        title: 'The Cashback Challenge',
        prompt: 'You purchase an item costing MOP 1,200. The store offers a 15% discount, and your credit card gives 5% cashback on the discounted price. What is your final effective cost?',
        options: [
          { key: 'A', text: 'MOP 960' },
          { key: 'B', text: 'MOP 969' },
          { key: 'C', text: 'MOP 1,020' },
          { key: 'D', text: 'MOP 1,026' }
        ],
        calculation: '1,200 × 0.85 × 0.95 = MOP 969'
      },
      'zh-HK': {
        shortLabel: 'QT1：現金回贈',
        title: '現金回贈挑戰',
        prompt: '你購買一件原價 MOP 1,200 的商品。商店提供 85 折（15% 折扣），你的信用卡再就折實價提供 5% 現金回贈。你的最終實際支出是多少？',
        options: [
          { key: 'A', text: 'MOP 960' },
          { key: 'B', text: 'MOP 969' },
          { key: 'C', text: 'MOP 1,020' },
          { key: 'D', text: 'MOP 1,026' }
        ],
        calculation: '1,200 × 0.85 × 0.95 = MOP 969'
      }
    },
    {
      id: 'QT2', correctKey: 'B',
      en: {
        shortLabel: 'QT2: Savings Goal',
        title: 'The Savings Goal',
        prompt: 'You want to save MOP 6,000 for a holiday. You already have MOP 1,500 and can save MOP 750 every month. How many additional months will you need?',
        options: [
          { key: 'A', text: '5 months' },
          { key: 'B', text: '6 months' },
          { key: 'C', text: '7 months' },
          { key: 'D', text: '8 months' }
        ],
        calculation: '(6,000 − 1,500) ÷ 750 = 6 months'
      },
      'zh-HK': {
        shortLabel: 'QT2：儲蓄目標',
        title: '儲蓄目標',
        prompt: '你想為旅行儲蓄 MOP 6,000。你現時已有 MOP 1,500，並可每月儲蓄 MOP 750。你還需要多儲多少個月？',
        options: [
          { key: 'A', text: '5 個月' },
          { key: 'B', text: '6 個月' },
          { key: 'C', text: '7 個月' },
          { key: 'D', text: '8 個月' }
        ],
        calculation: '(6,000 − 1,500) ÷ 750 = 6 個月'
      }
    },
    {
      id: 'QT3', correctKey: 'C',
      en: {
        shortLabel: 'QT3: Investment',
        title: 'The Smart Investment',
        prompt: 'You deposit MOP 8,000 in an account paying 5% annual interest, compounded annually. Assuming no deposits, withdrawals, taxes or fees, how much will you have after two years?',
        options: [
          { key: 'A', text: 'MOP 8,400' },
          { key: 'B', text: 'MOP 8,800' },
          { key: 'C', text: 'MOP 8,820' },
          { key: 'D', text: 'MOP 9,000' }
        ],
        calculation: '8,000 × 1.05 × 1.05 = MOP 8,820'
      },
      'zh-HK': {
        shortLabel: 'QT3：精明投資',
        title: '精明投資',
        prompt: '你將 MOP 8,000 存入年利率 5%、按年複息計算的戶口。假設期間沒有額外存款、提款、稅項或費用，兩年後你合共會有多少錢？',
        options: [
          { key: 'A', text: 'MOP 8,400' },
          { key: 'B', text: 'MOP 8,800' },
          { key: 'C', text: 'MOP 8,820' },
          { key: 'D', text: 'MOP 9,000' }
        ],
        calculation: '8,000 × 1.05 × 1.05 = MOP 8,820'
      }
    }
  ]
};
