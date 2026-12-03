/* ==========================================================================
   墨韵写作 (EssayFlow) - 本地状态管理与持久化层 (localStorage)
   包含：自定义作文、分组、背诵进度与艾宾浩斯复习、生词本、金句库、默写记录、打卡统计
   ========================================================================== */
(function (global) {
  'use strict';

  var EssayFlow = (global.EssayFlow = global.EssayFlow || {});
  var STORAGE_KEY = 'essayflow_state_v1';
  var THEME_KEY = 'essayflow_theme';

  function getTodayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function addDays(dateStr, days) {
    var parts = dateStr.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function createDefaultState() {
    var today = getTodayKey();
    var defaultGroups = (EssayFlow.Data && EssayFlow.Data.DEFAULT_GROUPS)
      ? JSON.parse(JSON.stringify(EssayFlow.Data.DEFAULT_GROUPS))
      : [];
    return {
      version: 1,
      customEssays: [],
      groups: defaultGroups,
      // essayId -> { status: 'new'|'learning'|'mastered', reviewStage: 0, lastStudied: 'YYYY-MM-DD', nextReview: 'YYYY-MM-DD', studyCount: 0, bestScore: null, groupIds: [], favorite: false }
      progress: {
        essay_cet4_reading: {
          status: 'learning',
          reviewStage: 0,
          lastStudied: today,
          nextReview: today,
          studyCount: 1,
          bestScore: null,
          groupIds: ['grp_sprint', 'grp_argument'],
          favorite: true
        }
      },
      // [{ id, word, phonetic, pos, meaning, usage, essayId, essayTitle, mastered, createdAt }]
      vocabBook: [
        {
          id: 'vb_init_1',
          word: 'irreplaceable',
          phonetic: '/ˌɪrɪˈpleɪsəbl/',
          pos: 'adj.',
          meaning: '不可替代的',
          usage: 'an irreplaceable source of wisdom',
          essayId: 'essay_cet4_reading',
          essayTitle: '数字时代阅读经典的永恒价值',
          mastered: false,
          createdAt: Date.now()
        },
        {
          id: 'vb_init_2',
          word: 'catalyst',
          phonetic: '/ˈkætəlɪst/',
          pos: 'n.',
          meaning: '催化剂；促进因素',
          usage: 'serve as a catalyst for inspiration rather than a substitute',
          essayId: 'essay_cet6_ai',
          essayTitle: '平衡人工智能与人类创造力',
          mastered: false,
          createdAt: Date.now()
        }
      ],
      // [{ id, essayId, essayTitle, sentenceId, en, zh, note, createdAt }]
      goldenSentences: [
        {
          id: 'gs_init_1',
          essayId: 'essay_cet4_reading',
          essayTitle: '数字时代阅读经典的永恒价值',
          sentenceId: 's7',
          en: 'Only by embracing both modern technology and classic literature can we achieve genuine intellectual growth.',
          zh: '只有同时拥抱现代科技与经典文学，我们才能实现真正的智识成长。',
          note: '高分倒装句：Only by + doing + can we...',
          createdAt: Date.now()
        }
      ],
      // [{ id, essayId, essayTitle, mode: 'cloze'|'full', accuracy, correctCount, totalCount, durationSec, timestamp }]
      dictationHistory: [],
      // dateKey -> { seconds: number, dictations: number }
      dailyActivity: (function () {
        var obj = {};
        obj[today] = { seconds: 0, dictations: 0 };
        return obj;
      })(),
      settings: {
        ttsAccent: 'en-US',
        ttsRate: 0.95,
        showZh: true,
        showVocabHighlight: true,
        maskMode: 'none'
      }
    };
  }

  var state = null;
  var listeners = [];

  function load() {
    var def = createDefaultState();
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        state = def;
        save(false);
        return state;
      }
      var parsed = JSON.parse(raw);
      state = Object.assign({}, def, parsed);
      state.settings = Object.assign({}, def.settings, parsed.settings || {});
      state.progress = parsed.progress || {};
      state.groups = Array.isArray(parsed.groups) ? parsed.groups : def.groups;
      state.customEssays = Array.isArray(parsed.customEssays) ? parsed.customEssays : [];
      state.essayOverrides = parsed.essayOverrides && typeof parsed.essayOverrides === 'object' ? parsed.essayOverrides : {};
      state.hiddenBuiltinIds = Array.isArray(parsed.hiddenBuiltinIds) ? parsed.hiddenBuiltinIds : [];
      state.vocabBook = Array.isArray(parsed.vocabBook) ? parsed.vocabBook : [];
      state.goldenSentences = Array.isArray(parsed.goldenSentences) ? parsed.goldenSentences : [];
      state.dictationHistory = Array.isArray(parsed.dictationHistory) ? parsed.dictationHistory : [];
      state.dailyActivity = parsed.dailyActivity || def.dailyActivity;
      ensureTodayActivity();
    } catch (e) {
      console.warn('EssayFlow store load failed, resetting:', e);
      state = def;
    }
    return state;
  }

  function ensureTodayActivity() {
    var today = getTodayKey();
    if (!state.dailyActivity[today]) {
      state.dailyActivity[today] = { seconds: 0, dictations: 0 };
    }
  }

  var isImportingFromCloud = false;
  var autoPushTimer = null;

  function scheduleAutoPush() {
    var cfg = getCloudConfig();
    if (!cfg.token || cfg.autoSync === false || isImportingFromCloud) return;
    if (autoPushTimer) clearTimeout(autoPushTimer);
    autoPushTimer = setTimeout(function () {
      autoPushTimer = null;
      syncPushToGist().catch(function (err) {
        console.warn('Auto sync push failed:', err);
      });
    }, 2500);
  }

  function save(notify) {
    if (notify !== false && !isImportingFromCloud) {
      state.updatedAt = Date.now();
    }
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('EssayFlow store save failed:', e);
    }
    if (notify !== false) {
      listeners.forEach(function (fn) {
        try { fn(state); } catch (err) {}
      });
      scheduleAutoPush();
    }
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (item) { return item !== fn; });
    };
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function getAllEssays() {
    var s = getState();
    var overrides = s.essayOverrides || {};
    var hidden = s.hiddenBuiltinIds || [];
    var builtins = ((EssayFlow.Data && EssayFlow.Data.BUILTIN_ESSAYS) || [])
      .filter(function (e) { return hidden.indexOf(e.id) === -1; })
      .map(function (e) { return overrides[e.id] ? Object.assign({}, e, overrides[e.id]) : e; });
    return (s.customEssays || []).concat(builtins);
  }

  function getEssayById(id) {
    var all = getAllEssays();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function countEssayWords(essay) {
    if (!essay || !essay.paragraphs) return 0;
    var count = 0;
    essay.paragraphs.forEach(function (p) {
      (p.sentences || []).forEach(function (s) {
        var words = (s.en || '').trim().split(/\s+/).filter(Boolean);
        count += words.length;
      });
    });
    return count;
  }

  function getProgress(essayId) {
    var s = getState();
    return s.progress[essayId] || {
      status: 'new',
      reviewStage: 0,
      lastStudied: null,
      nextReview: null,
      studyCount: 0,
      bestScore: null,
      groupIds: [],
      favorite: false
    };
  }

  function updateProgress(essayId, patch) {
    var s = getState();
    var current = getProgress(essayId);
    s.progress[essayId] = Object.assign({}, current, patch);
    save();
    return s.progress[essayId];
  }

  function markEssayStudied(essayId) {
    var today = getTodayKey();
    var current = getProgress(essayId);
    var nextStatus = current.status === 'new' ? 'learning' : current.status;
    var intervals = (EssayFlow.Data && EssayFlow.Data.REVIEW_INTERVALS) || [1, 2, 4, 7, 15, 30];
    var nextReview = current.nextReview || addDays(today, intervals[0]);
    return updateProgress(essayId, {
      status: nextStatus,
      lastStudied: today,
      nextReview: nextReview,
      studyCount: (current.studyCount || 0) + 1
    });
  }

  function toggleMastered(essayId) {
    var today = getTodayKey();
    var current = getProgress(essayId);
    var intervals = (EssayFlow.Data && EssayFlow.Data.REVIEW_INTERVALS) || [1, 2, 4, 7, 15, 30];
    if (current.status === 'mastered') {
      return updateProgress(essayId, { status: 'learning' });
    }
    var stage = Math.min((current.reviewStage || 0) + 1, intervals.length - 1);
    return updateProgress(essayId, {
      status: 'mastered',
      reviewStage: stage,
      lastStudied: today,
      nextReview: addDays(today, intervals[stage])
    });
  }

  function completeReview(essayId) {
    var today = getTodayKey();
    var current = getProgress(essayId);
    var intervals = (EssayFlow.Data && EssayFlow.Data.REVIEW_INTERVALS) || [1, 2, 4, 7, 15, 30];
    var stage = Math.min((current.reviewStage || 0) + 1, intervals.length - 1);
    return updateProgress(essayId, {
      status: current.status === 'new' ? 'learning' : current.status,
      reviewStage: stage,
      lastStudied: today,
      nextReview: addDays(today, intervals[stage]),
      studyCount: (current.studyCount || 0) + 1
    });
  }

  function getDueReviewEssays() {
    var today = getTodayKey();
    return getAllEssays().filter(function (essay) {
      var p = getProgress(essay.id);
      return p.nextReview && p.nextReview <= today && p.status !== 'new';
    });
  }

  function toggleFavorite(essayId) {
    var current = getProgress(essayId);
    return updateProgress(essayId, { favorite: !current.favorite });
  }

  function toggleEssayGroup(essayId, groupId) {
    var current = getProgress(essayId);
    var list = (current.groupIds || []).slice();
    var idx = list.indexOf(groupId);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(groupId);
    return updateProgress(essayId, { groupIds: list });
  }

  function addCustomEssay(essayObj) {
    var s = getState();
    s.customEssays.unshift(essayObj);
    save();
    return essayObj;
  }

  function deleteCustomEssay(essayId) {
    var s = getState();
    var idx = (s.customEssays || []).findIndex(function (e) { return e.id === essayId; });
    if (idx >= 0) {
      s.customEssays.splice(idx, 1);
    } else {
      s.hiddenBuiltinIds = s.hiddenBuiltinIds || [];
      if (s.hiddenBuiltinIds.indexOf(essayId) === -1) s.hiddenBuiltinIds.push(essayId);
      if (s.essayOverrides) delete s.essayOverrides[essayId];
    }
    delete s.progress[essayId];
    save();
  }

  function updateEssay(essayId, patch) {
    var s = getState();
    var idx = (s.customEssays || []).findIndex(function (e) { return e.id === essayId; });
    if (idx >= 0) {
      s.customEssays[idx] = Object.assign({}, s.customEssays[idx], patch);
    } else {
      s.essayOverrides = s.essayOverrides || {};
      var base = getEssayById(essayId) || { id: essayId };
      s.essayOverrides[essayId] = Object.assign({}, base, patch);
    }
    save();
    return getEssayById(essayId);
  }

  function restoreBuiltinEssays() {
    var s = getState();
    s.essayOverrides = {};
    s.hiddenBuiltinIds = [];
    save();
  }

  function hasBuiltinModifications() {
    var s = getState();
    return (s.hiddenBuiltinIds && s.hiddenBuiltinIds.length > 0) ||
      (s.essayOverrides && Object.keys(s.essayOverrides).length > 0);
  }

  function addGroup(name, color) {
    var s = getState();
    var grp = {
      id: 'grp_' + Date.now(),
      name: name.trim(),
      color: color || '#4f46e5'
    };
    s.groups.push(grp);
    save();
    return grp;
  }

  function deleteGroup(groupId) {
    var s = getState();
    s.groups = s.groups.filter(function (g) { return g.id !== groupId; });
    Object.keys(s.progress).forEach(function (eid) {
      if (s.progress[eid].groupIds) {
        s.progress[eid].groupIds = s.progress[eid].groupIds.filter(function (id) { return id !== groupId; });
      }
    });
    save();
  }

  function isVocabSaved(word) {
    var lower = String(word || '').toLowerCase().trim();
    return getState().vocabBook.some(function (v) {
      return v.word.toLowerCase().trim() === lower;
    });
  }

  function toggleVocabItem(item) {
    var s = getState();
    var lower = String(item.word || '').toLowerCase().trim();
    var idx = -1;
    for (var i = 0; i < s.vocabBook.length; i++) {
      if (s.vocabBook[i].word.toLowerCase().trim() === lower) {
        idx = i;
        break;
      }
    }
    if (idx >= 0) {
      s.vocabBook.splice(idx, 1);
      save();
      return { saved: false };
    }
    s.vocabBook.unshift({
      id: 'vb_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      word: item.word.trim(),
      phonetic: item.phonetic || '',
      pos: item.pos || '',
      meaning: item.meaning || '（点击编辑释义）',
      usage: item.usage || '',
      essayId: item.essayId || '',
      essayTitle: item.essayTitle || '',
      mastered: false,
      createdAt: Date.now()
    });
    save();
    return { saved: true };
  }

  function toggleVocabMastered(id) {
    var s = getState();
    for (var i = 0; i < s.vocabBook.length; i++) {
      if (s.vocabBook[i].id === id) {
        s.vocabBook[i].mastered = !s.vocabBook[i].mastered;
        save();
        return s.vocabBook[i];
      }
    }
    return null;
  }

  function removeVocabItem(id) {
    var s = getState();
    s.vocabBook = s.vocabBook.filter(function (v) { return v.id !== id; });
    save();
  }

  function isSentenceSaved(essayId, sentenceId) {
    return getState().goldenSentences.some(function (g) {
      return g.essayId === essayId && g.sentenceId === sentenceId;
    });
  }

  function toggleGoldenSentence(item) {
    var s = getState();
    var idx = -1;
    for (var i = 0; i < s.goldenSentences.length; i++) {
      if (s.goldenSentences[i].essayId === item.essayId && s.goldenSentences[i].sentenceId === item.sentenceId) {
        idx = i;
        break;
      }
    }
    if (idx >= 0) {
      s.goldenSentences.splice(idx, 1);
      save();
      return { saved: false };
    }
    s.goldenSentences.unshift({
      id: 'gs_' + Date.now(),
      essayId: item.essayId,
      essayTitle: item.essayTitle,
      sentenceId: item.sentenceId,
      en: item.en,
      zh: item.zh || '',
      note: item.note || '',
      createdAt: Date.now()
    });
    save();
    return { saved: true };
  }

  function removeGoldenSentence(id) {
    var s = getState();
    s.goldenSentences = s.goldenSentences.filter(function (g) { return g.id !== id; });
    save();
  }

  function recordDictation(record) {
    var s = getState();
    ensureTodayActivity();
    var today = getTodayKey();
    var entry = Object.assign({
      id: 'dic_' + Date.now(),
      timestamp: Date.now()
    }, record);
    s.dictationHistory.unshift(entry);
    if (s.dictationHistory.length > 60) s.dictationHistory.length = 60;
    s.dailyActivity[today].dictations = (s.dailyActivity[today].dictations || 0) + 1;

    var prev = getProgress(record.essayId);
    var best = prev.bestScore === null ? record.accuracy : Math.max(prev.bestScore, record.accuracy);
    var status = prev.status;
    if (record.accuracy >= 85) status = 'mastered';
    else if (status === 'new') status = 'learning';

    var intervals = (EssayFlow.Data && EssayFlow.Data.REVIEW_INTERVALS) || [1, 2, 4, 7, 15, 30];
    var stage = record.accuracy >= 85 ? Math.min((prev.reviewStage || 0) + 1, intervals.length - 1) : (prev.reviewStage || 0);
    s.progress[record.essayId] = Object.assign({}, prev, {
      status: status,
      bestScore: best,
      lastStudied: today,
      reviewStage: stage,
      nextReview: addDays(today, intervals[stage]),
      studyCount: (prev.studyCount || 0) + 1
    });
    save();
    return entry;
  }

  function addStudySeconds(sec) {
    var s = getState();
    ensureTodayActivity();
    var today = getTodayKey();
    s.dailyActivity[today].seconds = (s.dailyActivity[today].seconds || 0) + sec;
    save(false);
  }

  function getTodayMinutes() {
    var s = getState();
    var today = getTodayKey();
    var sec = (s.dailyActivity[today] && s.dailyActivity[today].seconds) || 0;
    return Math.floor(sec / 60);
  }

  function getTotalMinutes() {
    var s = getState();
    var total = 0;
    Object.keys(s.dailyActivity || {}).forEach(function (k) {
      total += (s.dailyActivity[k].seconds || 0);
    });
    return Math.floor(total / 60);
  }

  function getStreakDays() {
    var s = getState();
    var today = getTodayKey();
    var streak = 0;
    var cursor = today;
    for (var i = 0; i < 365; i++) {
      var act = s.dailyActivity[cursor];
      if (act && (act.seconds >= 0 || act.dictations > 0)) {
        if (i === 0 || act.seconds > 0 || act.dictations > 0) {
          streak++;
          cursor = addDays(cursor, -1);
          continue;
        }
      }
      break;
    }
    return Math.max(1, streak);
  }

  function getLast7DaysActivity() {
    var s = getState();
    var today = getTodayKey();
    var list = [];
    for (var i = 6; i >= 0; i--) {
      var d = addDays(today, -i);
      var act = s.dailyActivity[d] || { seconds: 0, dictations: 0 };
      list.push({
        date: d,
        label: d.slice(5),
        minutes: Math.round((act.seconds || 0) / 60),
        dictations: act.dictations || 0
      });
    }
    return list;
  }

  function updateSettings(patch) {
    var s = getState();
    s.settings = Object.assign({}, s.settings, patch);
    save();
    return s.settings;
  }

  function exportJSON() {
    return JSON.stringify(getState(), null, 2);
  }

  function importJSON(jsonStr) {
    var parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || !parsed.progress) {
      throw new Error('数据格式无效，请确认是墨韵写作导出的 JSON 文件。');
    }
    var def = createDefaultState();
    state = Object.assign({}, def, parsed);
    ensureTodayActivity();
    save();
    return state;
  }

  function resetAll() {
    state = createDefaultState();
    save();
    return state;
  }

  function getTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }

  function toggleTheme() {
    var isDark = document.documentElement.classList.toggle('dark');
    try {
      global.localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch (e) {}
    return isDark ? 'dark' : 'light';
  }

  var CLOUD_KEY = 'essayflow_cloud_sync_v1';
  var GIST_FILENAME = 'essayflow-sync.json';

  function getCloudConfig() {
    try {
      var raw = global.localStorage.getItem(CLOUD_KEY);
      if (raw) return Object.assign({ token: '', gistId: '', lastSyncAt: null, autoSync: true }, JSON.parse(raw));
    } catch (e) {}
    return { token: '', gistId: '', lastSyncAt: null, autoSync: true };
  }

  function saveCloudConfig(patch) {
    var cfg = Object.assign(getCloudConfig(), patch || {});
    try { global.localStorage.setItem(CLOUD_KEY, JSON.stringify(cfg)); } catch (e) {}
    return cfg;
  }

  function gistHeaders(token) {
    return {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + token.trim(),
      'Content-Type': 'application/json'
    };
  }

  function findExistingSyncGist(token) {
    return fetch('https://api.github.com/gists?per_page=50', { headers: gistHeaders(token) })
      .then(function (r) {
        if (r.status === 401) throw new Error('Token 无效或已过期，请重新生成勾选 gist 权限的 Token');
        if (!r.ok) throw new Error('连接 GitHub 失败 (HTTP ' + r.status + ')');
        return r.json();
      })
      .then(function (list) {
        if (!Array.isArray(list)) return null;
        for (var i = 0; i < list.length; i++) {
          if (list[i].files && list[i].files[GIST_FILENAME]) return list[i];
        }
        return null;
      });
  }

  function syncPushToGist(tokenOverride) {
    var cfg = getCloudConfig();
    var token = (tokenOverride != null ? tokenOverride : cfg.token || '').trim();
    if (!token) return Promise.reject(new Error('请先填写 GitHub Token'));
    saveCloudConfig({ token: token });

    var filesPayload = {};
    filesPayload[GIST_FILENAME] = { content: exportJSON() };

    var findId = cfg.gistId
      ? Promise.resolve(cfg.gistId)
      : findExistingSyncGist(token).then(function (g) { return g ? g.id : ''; });

    return findId.then(function (gid) {
      var url = gid ? ('https://api.github.com/gists/' + gid) : 'https://api.github.com/gists';
      var method = gid ? 'PATCH' : 'POST';
      var body = gid
        ? { files: filesPayload }
        : { description: 'EssayFlow 墨韵写作云同步数据', public: false, files: filesPayload };
      return fetch(url, { method: method, headers: gistHeaders(token), body: JSON.stringify(body) });
    }).then(function (r) {
      if (r.status === 401) throw new Error('Token 无效或缺少 gist 权限');
      if (r.status === 404) {
        saveCloudConfig({ gistId: '' });
        throw new Error('原云端记录已删除，请再点一次「上传到云端」重新创建');
      }
      if (!r.ok) throw new Error('上传失败 (HTTP ' + r.status + ')');
      return r.json();
    }).then(function (data) {
      return saveCloudConfig({ gistId: data.id, lastSyncAt: Date.now() });
    });
  }

  function syncPullFromGist(tokenOverride) {
    var cfg = getCloudConfig();
    var token = (tokenOverride != null ? tokenOverride : cfg.token || '').trim();
    if (!token) return Promise.reject(new Error('请先填写 GitHub Token'));
    saveCloudConfig({ token: token });

    var getGist = cfg.gistId
      ? fetch('https://api.github.com/gists/' + cfg.gistId, { headers: gistHeaders(token) }).then(function (r) {
          if (r.status === 404) return findExistingSyncGist(token);
          if (r.status === 401) throw new Error('Token 无效或已过期');
          if (!r.ok) throw new Error('拉取失败 (HTTP ' + r.status + ')');
          return r.json();
        })
      : findExistingSyncGist(token).then(function (g) {
          if (!g) return null;
          return fetch('https://api.github.com/gists/' + g.id, { headers: gistHeaders(token) }).then(function (r) { return r.json(); });
        });

    return getGist.then(function (gist) {
      if (!gist || !gist.files || !gist.files[GIST_FILENAME]) {
        throw new Error('云端尚无同步记录，请先在旧设备点击「上传到云端」');
      }
      var fileObj = gist.files[GIST_FILENAME];
      var contentPromise = (fileObj.truncated && fileObj.raw_url)
        ? fetch(fileObj.raw_url).then(function (r) { return r.text(); })
        : Promise.resolve(fileObj.content);
      return contentPromise.then(function (text) {
        isImportingFromCloud = true;
        try { importJSON(text); } finally { isImportingFromCloud = false; }
        return saveCloudConfig({ gistId: gist.id, lastSyncAt: Date.now() });
      });
    });
  }

  function syncAutoOnLoad() {
    var cfg = getCloudConfig();
    if (!cfg.token || cfg.autoSync === false) {
      return Promise.resolve({ action: 'skipped' });
    }
    var token = cfg.token.trim();
    var getGist = cfg.gistId
      ? fetch('https://api.github.com/gists/' + cfg.gistId, { headers: gistHeaders(token) }).then(function (r) {
          if (r.status === 404) return findExistingSyncGist(token);
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
      : findExistingSyncGist(token).then(function (g) {
          if (!g) return null;
          return fetch('https://api.github.com/gists/' + g.id, { headers: gistHeaders(token) }).then(function (r) { return r.json(); });
        });

    return getGist.then(function (gist) {
      if (!gist || !gist.files || !gist.files[GIST_FILENAME]) {
        return syncPushToGist(token).then(function () { return { action: 'pushed' }; });
      }
      var fileObj = gist.files[GIST_FILENAME];
      var contentPromise = (fileObj.truncated && fileObj.raw_url)
        ? fetch(fileObj.raw_url).then(function (r) { return r.text(); })
        : Promise.resolve(fileObj.content);

      return contentPromise.then(function (text) {
        var remote = JSON.parse(text);
        var remoteTs = (remote && remote.updatedAt) || 0;
        var localTs = (getState().updatedAt) || 0;
        if (remoteTs > localTs) {
          isImportingFromCloud = true;
          try { importJSON(text); } finally { isImportingFromCloud = false; }
          saveCloudConfig({ gistId: gist.id, lastSyncAt: Date.now() });
          return { action: 'pulled' };
        }
        if (localTs > remoteTs) {
          return syncPushToGist(token).then(function () { return { action: 'pushed' }; });
        }
        saveCloudConfig({ gistId: gist.id, lastSyncAt: Date.now() });
        return { action: 'up-to-date' };
      });
    });
  }

  EssayFlow.Store = {
    load: load,
    getState: getState,
    subscribe: subscribe,
    getTodayKey: getTodayKey,
    getAllEssays: getAllEssays,
    getEssayById: getEssayById,
    countEssayWords: countEssayWords,
    getProgress: getProgress,
    updateProgress: updateProgress,
    markEssayStudied: markEssayStudied,
    toggleMastered: toggleMastered,
    completeReview: completeReview,
    getDueReviewEssays: getDueReviewEssays,
    toggleFavorite: toggleFavorite,
    toggleEssayGroup: toggleEssayGroup,
    addCustomEssay: addCustomEssay,
    updateEssay: updateEssay,
    deleteCustomEssay: deleteCustomEssay,
    restoreBuiltinEssays: restoreBuiltinEssays,
    hasBuiltinModifications: hasBuiltinModifications,
    addGroup: addGroup,
    deleteGroup: deleteGroup,
    isVocabSaved: isVocabSaved,
    toggleVocabItem: toggleVocabItem,
    toggleVocabMastered: toggleVocabMastered,
    removeVocabItem: removeVocabItem,
    isSentenceSaved: isSentenceSaved,
    toggleGoldenSentence: toggleGoldenSentence,
    removeGoldenSentence: removeGoldenSentence,
    recordDictation: recordDictation,
    addStudySeconds: addStudySeconds,
    getTodayMinutes: getTodayMinutes,
    getTotalMinutes: getTotalMinutes,
    getStreakDays: getStreakDays,
    getLast7DaysActivity: getLast7DaysActivity,
    updateSettings: updateSettings,
    exportJSON: exportJSON,
    importJSON: importJSON,
    getCloudConfig: getCloudConfig,
    saveCloudConfig: saveCloudConfig,
    syncPushToGist: syncPushToGist,
    syncPullFromGist: syncPullFromGist,
    syncAutoOnLoad: syncAutoOnLoad,
    resetAll: resetAll,
    getTheme: getTheme,
    toggleTheme: toggleTheme
  };
})(window);
