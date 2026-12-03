/* ==========================================================================
   墨韵写作 (EssayFlow) - 应用主控制器与交互事件调度
   ========================================================================== */
(function (global) {
  'use strict';

  var EssayFlow = (global.EssayFlow = global.EssayFlow || {});
  var Store = EssayFlow.Store;
  var TTS = EssayFlow.TTS;
  var Dict = EssayFlow.Dictation;
  var Views = EssayFlow.Views;

  var ctx = {
    view: 'library',
    currentEssayId: null,
    libraryFilter: { category: 'all', groupId: '', status: 'all', search: '' },
    study: {
      maskMode: 'none',
      zhMode: 'both',
      showVocab: true,
      revealed: {},
      ttsAccent: 'en-US',
      ttsRate: 0.95
    },
    dictation: {
      mode: 'cloze',
      clozeLevel: 'vocab',
      clozeExercise: null,
      clozeAnswers: {},
      clozeGrade: null,
      showInitialHint: true,
      showZh: true,
      fullInput: '',
      fullGrade: null,
      startedAt: Date.now()
    },
    vocab: {
      tab: 'words',
      filter: 'all',
      hideEn: false,
      hideZh: false
    }
  };

  function $(id) { return document.getElementById(id); }

  function showToast(msg, type) {
    var root = $('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    var color = type === 'error'
      ? 'bg-rose-600 text-white'
      : type === 'success'
        ? 'bg-emerald-600 text-white'
        : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900';
    el.className = 'animate-toast-in pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium ' + color;
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 2400);
  }

  function openModal(html) {
    var root = $('modal-root');
    var box = $('modal-box');
    if (!root || !box) return;
    box.innerHTML = html;
    root.classList.remove('hidden');
    root.classList.add('flex');
  }

  function closeModal() {
    var root = $('modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.classList.remove('flex');
  }

  function syncThemeUI() {
    var isDark = Store.getTheme() === 'dark';
    var sun = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"/></svg>';
    var moon = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"/></svg>';
    document.querySelectorAll('.theme-icon').forEach(function (el) {
      el.innerHTML = isDark ? sun : moon;
    });
    document.querySelectorAll('.theme-label').forEach(function (el) {
      el.textContent = isDark ? '清爽浅色' : '护眼深色';
    });
  }

  function syncSidebarStats() {
    var timeEl = $('sidebar-today-time');
    var streakEl = $('sidebar-streak');
    if (timeEl) timeEl.textContent = Store.getTodayMinutes() + ' 分钟';
    if (streakEl) streakEl.textContent = Store.getStreakDays() + ' 天';
  }

  function ensureClozeExercise() {
    var essay = Store.getEssayById(ctx.currentEssayId) || Store.getAllEssays()[0];
    if (!essay) return;
    ctx.currentEssayId = essay.id;
    ctx.dictation.clozeExercise = Dict.buildClozeExercise(essay, ctx.dictation.clozeLevel);
    ctx.dictation.clozeAnswers = {};
    ctx.dictation.clozeGrade = null;
    ctx.dictation.startedAt = Date.now();
  }

  function renderApp() {
    var dueCount = Store.getDueReviewEssays().length;
    var nav = Views.renderNav(ctx.view, dueCount);
    var desktopNav = $('desktop-nav');
    var mobileNav = $('mobile-nav');
    if (desktopNav) desktopNav.innerHTML = nav.desktop;
    if (mobileNav) mobileNav.innerHTML = nav.mobile;

    var main = $('main-content');
    if (!main) return;
    if (ctx.view === 'library') main.innerHTML = Views.renderLibrary(ctx);
    else if (ctx.view === 'study') main.innerHTML = Views.renderStudy(ctx);
    else if (ctx.view === 'dictation') {
      if (!ctx.dictation.clozeExercise) ensureClozeExercise();
      main.innerHTML = Views.renderDictation(ctx);
    } else if (ctx.view === 'vocab') main.innerHTML = Views.renderVocab(ctx);
    else if (ctx.view === 'stats') main.innerHTML = Views.renderStats();

    syncSidebarStats();
  }

  function navigate(view, essayId) {
    TTS.stop();
    if (essayId) {
      ctx.currentEssayId = essayId;
      ctx.study.revealed = {};
      ctx.dictation.clozeExercise = null;
      ctx.dictation.fullInput = '';
      ctx.dictation.fullGrade = null;
      Store.markEssayStudied(essayId);
    } else if (!ctx.currentEssayId) {
      var first = Store.getAllEssays()[0];
      if (first) ctx.currentEssayId = first.id;
    }
    ctx.view = view;
    if (view === 'dictation' && !ctx.dictation.clozeExercise) ensureClozeExercise();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getEssaySentenceQueue(essay, singleSid) {
    var list = [];
    (essay.paragraphs || []).forEach(function (p) {
      (p.sentences || []).forEach(function (s) {
        if (!singleSid || s.id === singleSid) {
          list.push({ id: s.id, text: s.en });
        }
      });
    });
    return list;
  }

  function playEssayAudio(singleSid) {
    var essay = Store.getEssayById(ctx.currentEssayId);
    if (!essay) return;
    if (!TTS.isSupported()) {
      showToast('当前浏览器不支持语音朗读 (Web Speech API)', 'error');
      return;
    }
    var items = getEssaySentenceQueue(essay, singleSid);
    TTS.playSentences(items, {
      lang: ctx.study.ttsAccent,
      rate: Number(ctx.study.ttsRate) || 0.95,
      onSentenceStart: function () {
        if (ctx.view === 'study') renderApp();
      },
      onStateChange: function () {
        if (ctx.view === 'study') renderApp();
      }
    });
  }

  function findVocabMeta(essay, word) {
    var lower = String(word || '').toLowerCase().trim();
    var found = (essay && essay.vocabulary || []).find(function (v) {
      return v.word.toLowerCase().trim() === lower;
    });
    return found || { word: word, meaning: '写作高频词', pos: '', phonetic: '', usage: '' };
  }

  function handleAction(action, el) {
    var val = el.getAttribute('data-val');
    var id = el.getAttribute('data-id');
    var sid = el.getAttribute('data-sid');
    var word = el.getAttribute('data-word');
    var essay = Store.getEssayById(ctx.currentEssayId);

    switch (action) {
      case 'open-study': navigate('study', id); break;
      case 'open-dictation': navigate('dictation', id); break;
      case 'filter-cat': ctx.libraryFilter.category = val || 'all'; renderApp(); break;
      case 'filter-group': ctx.libraryFilter.groupId = val || ''; renderApp(); break;
      case 'toggle-fav': Store.toggleFavorite(id); renderApp(); break;
      case 'toggle-mastered':
        var p = Store.toggleMastered(id);
        showToast(p.status === 'mastered' ? '已标记为掌握，已排入复习计划' : '已切换为背诵中', 'success');
        renderApp();
        break;
      case 'complete-review':
        Store.completeReview(id);
        showToast('复习打卡成功！已推迟至下一遗忘周期', 'success');
        renderApp();
        break;
      case 'delete-custom':
        if (confirm('确定删除这篇自定义范文吗？')) {
          Store.deleteCustomEssay(id);
          if (ctx.currentEssayId === id) ctx.currentEssayId = null;
          showToast('已删除自定义范文');
          renderApp();
        }
        break;

      // Study controls
      case 'set-mask':
        ctx.study.maskMode = val || 'none';
        ctx.study.revealed = {};
        Store.updateSettings({ maskMode: ctx.study.maskMode });
        renderApp();
        break;
      case 'toggle-reveal':
        if (ctx.study.maskMode === 'none') return;
        ctx.study.revealed[sid] = !ctx.study.revealed[sid];
        renderApp();
        break;
      case 'reveal-all':
        if (essay) {
          essay.paragraphs.forEach(function (para) {
            para.sentences.forEach(function (s) { ctx.study.revealed[s.id] = true; });
          });
          renderApp();
        }
        break;
      case 'hide-all': ctx.study.revealed = {}; renderApp(); break;
      case 'toggle-vocab-hl':
        ctx.study.showVocab = !ctx.study.showVocab;
        Store.updateSettings({ showVocabHighlight: ctx.study.showVocab });
        renderApp();
        break;
      case 'tts-play-all': playEssayAudio(null); break;
      case 'tts-stop': TTS.stop(); renderApp(); break;
      case 'speak-sentence': playEssayAudio(sid); break;
      case 'tts-toggle-loop':
        TTS.setLoopSingle(!TTS.getStatus().loopSingle);
        renderApp();
        break;
      case 'toggle-golden':
        if (!essay) return;
        var foundSent = null;
        essay.paragraphs.forEach(function (para) {
          para.sentences.forEach(function (s) { if (s.id === sid) foundSent = s; });
        });
        if (foundSent) {
          var resG = Store.toggleGoldenSentence({
            essayId: essay.id, essayTitle: essay.titleZh, sentenceId: foundSent.id,
            en: foundSent.en, zh: foundSent.zh, note: foundSent.note
          });
          showToast(resG.saved ? '已收藏至金句库' : '已取消收藏金句', resG.saved ? 'success' : 'info');
          renderApp();
        }
        break;

      // Vocab modal & book
      case 'open-vocab':
        openModal(Views.renderVocabModal(findVocabMeta(essay, word), essay));
        break;
      case 'toggle-vocab-from-modal':
        var targetEssay = Store.getEssayById(el.getAttribute('data-essay-id')) || essay;
        var meta = findVocabMeta(targetEssay, word);
        var resV = Store.toggleVocabItem(Object.assign({}, meta, {
          essayId: targetEssay ? targetEssay.id : '',
          essayTitle: targetEssay ? targetEssay.titleZh : ''
        }));
        showToast(resV.saved ? '已加入生词本' : '已移出生词本', resV.saved ? 'success' : 'info');
        openModal(Views.renderVocabModal(meta, targetEssay));
        renderApp();
        break;
      case 'speak-word': TTS.speakWord(word, ctx.study.ttsAccent); break;
      case 'set-vocab-tab': ctx.vocab.tab = val; renderApp(); break;
      case 'set-vocab-filter': ctx.vocab.filter = val; renderApp(); break;
      case 'toggle-vocab-hide-en': ctx.vocab.hideEn = !ctx.vocab.hideEn; renderApp(); break;
      case 'toggle-vocab-hide-zh': ctx.vocab.hideZh = !ctx.vocab.hideZh; renderApp(); break;
      case 'peek-vocab-card': el.classList.toggle('mask-full'); break;
      case 'toggle-vocab-mastered': Store.toggleVocabMastered(id); renderApp(); break;
      case 'remove-vocab': Store.removeVocabItem(id); showToast('已移出生词本'); renderApp(); break;
      case 'remove-golden': Store.removeGoldenSentence(id); showToast('已删除金句'); renderApp(); break;

      // Dictation
      case 'set-dict-mode': ctx.dictation.mode = val; renderApp(); break;
      case 'set-cloze-level':
        ctx.dictation.clozeLevel = val;
        ensureClozeExercise();
        renderApp();
        break;
      case 'toggle-dict-hint': ctx.dictation.showInitialHint = !ctx.dictation.showInitialHint; renderApp(); break;
      case 'toggle-dict-zh': ctx.dictation.showZh = !ctx.dictation.showZh; renderApp(); break;
      case 'reset-cloze': ensureClozeExercise(); renderApp(); break;
      case 'grade-cloze':
        if (!ctx.dictation.clozeExercise || !essay) return;
        var g = Dict.gradeCloze(ctx.dictation.clozeExercise, ctx.dictation.clozeAnswers);
        ctx.dictation.clozeGrade = g;
        Store.recordDictation({
          essayId: essay.id, essayTitle: essay.titleZh, mode: 'cloze',
          accuracy: g.accuracy, correctCount: g.correctCount, totalCount: g.totalCount,
          durationSec: Math.max(1, Math.round((Date.now() - ctx.dictation.startedAt) / 1000))
        });
        showToast('填空批改完成：正确率 ' + g.accuracy + '%', g.accuracy >= 85 ? 'success' : 'info');
        renderApp();
        break;
      case 'clear-full-dict': ctx.dictation.fullInput = ''; ctx.dictation.fullGrade = null; renderApp(); break;
      case 'grade-full':
        if (!essay) return;
        var expected = essay.paragraphs.map(function (pa) {
          return pa.sentences.map(function (s) { return s.en; }).join(' ');
        }).join(' ');
        var fg = Dict.diffTexts(expected, ctx.dictation.fullInput || '');
        ctx.dictation.fullGrade = fg;
        Store.recordDictation({
          essayId: essay.id, essayTitle: essay.titleZh, mode: 'full',
          accuracy: fg.accuracy, correctCount: fg.matchedCount, totalCount: fg.expectedCount,
          durationSec: Math.max(1, Math.round((Date.now() - ctx.dictation.startedAt) / 1000))
        });
        showToast('盲打比对完成：匹配度 ' + fg.accuracy + '%', fg.accuracy >= 85 ? 'success' : 'info');
        renderApp();
        break;
      case 'save-wrong-vocab':
        var wrongList = (ctx.dictation.mode === 'cloze'
          ? (ctx.dictation.clozeGrade && ctx.dictation.clozeGrade.wrongWords)
          : (ctx.dictation.fullGrade && ctx.dictation.fullGrade.wrongWords)) || [];
        var added = 0;
        wrongList.forEach(function (w) {
          if (!Store.isVocabSaved(w)) {
            var vm = findVocabMeta(essay, w);
            Store.toggleVocabItem(Object.assign({}, vm, {
              essayId: essay ? essay.id : '', essayTitle: essay ? essay.titleZh : ''
            }));
            added++;
          }
        });
        showToast(added ? ('已将 ' + added + ' 个错词加入生词本') : '这些错词已在生词本中', 'success');
        break;

      // Modals & Data
      case 'open-import-modal': openModal(Views.renderImportModal()); break;
      case 'open-edit-modal':
        var editTarget = Store.getEssayById(id);
        if (editTarget) openModal(Views.renderEditEssayModal(editTarget));
        break;
      case 'restore-builtins':
        if (confirm('确定恢复所有内置范文到默认内容并找回已删除的内置范文吗？（自定义导入的作文不会被影响）')) {
          Store.restoreBuiltinEssays();
          showToast('已恢复默认内置范文', 'success');
          renderApp();
        }
        break;
      case 'open-group-modal': openModal(Views.renderGroupModal()); break;
      case 'delete-group':
        Store.deleteGroup(id);
        if (ctx.libraryFilter.groupId === id) ctx.libraryFilter.groupId = '';
        openModal(Views.renderGroupModal());
        renderApp();
        break;
      case 'export-json':
        var blob = new Blob([Store.exportJSON()], { type: 'application/json;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'essayflow-backup-' + Store.getTodayKey() + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('备份文件已开始下载', 'success');
        break;
      case 'cloud-push':
        var pushInp = $('input-cloud-token');
        var pushToken = pushInp ? pushInp.value : '';
        var pushSt = $('cloud-sync-status');
        if (pushSt) pushSt.textContent = '正在上传到 GitHub 云端...';
        Store.syncPushToGist(pushToken).then(function () {
          showToast('已成功上传同步到 GitHub 云端！', 'success');
          openModal(Views.renderDataModal());
        }).catch(function (err) {
          if (pushSt) pushSt.textContent = '上传失败：' + (err.message || '网络错误');
          showToast(err.message || '云端上传失败', 'error');
        });
        break;
      case 'cloud-pull':
        var pullInp = $('input-cloud-token');
        var pullToken = pullInp ? pullInp.value : '';
        var pullSt = $('cloud-sync-status');
        if (pullSt) pullSt.textContent = '正在从 GitHub 云端拉取...';
        Store.syncPullFromGist(pullToken).then(function () {
          ctx.study.revealed = {};
          ctx.dictation.clozeExercise = null;
          showToast('云端数据拉取成功！页面已更新', 'success');
          openModal(Views.renderDataModal());
          renderApp();
        }).catch(function (err) {
          if (pullSt) pullSt.textContent = '拉取失败：' + (err.message || '网络错误');
          showToast(err.message || '云端拉取失败', 'error');
        });
        break;
      case 'reset-all-data':
        if (confirm('确定清空所有本地背诵进度、生词与自定义作文吗？此操作不可撤销。')) {
          Store.resetAll();
          closeModal();
          ctx.currentEssayId = null;
          showToast('已重置为初始状态');
          renderApp();
        }
        break;
      case 'close-modal': closeModal(); break;
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        navigate(navBtn.getAttribute('data-nav'));
        return;
      }
      var actEl = e.target.closest('[data-action]');
      if (actEl) {
        e.stopPropagation();
        handleAction(actEl.getAttribute('data-action'), actEl);
        return;
      }
      if (e.target === $('modal-root')) closeModal();
    });

    document.addEventListener('input', function (e) {
      var t = e.target;
      if (t.id === 'library-search') {
        ctx.libraryFilter.search = t.value;
        var pos = t.selectionStart;
        renderApp();
        var inp = $('library-search');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      } else if (t.hasAttribute('data-blank-id')) {
        ctx.dictation.clozeAnswers[t.getAttribute('data-blank-id')] = t.value;
      } else if (t.id === 'dictation-full-input') {
        ctx.dictation.fullInput = t.value;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Enter' && e.target && e.target.hasAttribute('data-blank-id')) {
        e.preventDefault();
        var inputs = Array.from(document.querySelectorAll('[data-blank-id]'));
        var idx = inputs.indexOf(e.target);
        if (idx >= 0 && idx < inputs.length - 1) inputs[idx + 1].focus();
      }
    });

    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.id === 'library-status-select') { ctx.libraryFilter.status = t.value; renderApp(); }
      else if (t.id === 'study-zh-mode') { ctx.study.zhMode = t.value; renderApp(); }
      else if (t.id === 'study-tts-accent') {
        ctx.study.ttsAccent = t.value;
        Store.updateSettings({ ttsAccent: t.value });
        TTS.configure({ lang: t.value });
      } else if (t.id === 'study-tts-rate') {
        ctx.study.ttsRate = Number(t.value);
        Store.updateSettings({ ttsRate: ctx.study.ttsRate });
        TTS.configure({ rate: ctx.study.ttsRate });
      } else if (t.id === 'dictation-essay-select') {
        navigate('dictation', t.value);
      } else if (t.id === 'toggle-cloud-autosync') {
        Store.saveCloudConfig({ autoSync: t.checked });
        showToast(t.checked ? '已开启全自动云同步' : '已关闭全自动云同步（仍可手动上传/拉取）');
      } else if (t.id === 'input-import-json' && t.files && t.files[0]) {
        var reader = new FileReader();
        reader.onload = function () {
          try {
            Store.importJSON(reader.result);
            closeModal();
            showToast('数据导入恢复成功！', 'success');
            renderApp();
          } catch (err) {
            showToast(err.message || '导入失败，请检查文件格式', 'error');
          }
        };
        reader.readAsText(t.files[0]);
      }
    });

    document.addEventListener('submit', function (e) {
      if (e.target.id === 'form-import-essay') {
        e.preventDefault();
        var fd = new FormData(e.target);
        var title = String(fd.get('title') || '').trim();
        var titleZh = String(fd.get('titleZh') || '').trim();
        var enText = String(fd.get('enText') || '').trim();
        var zhText = String(fd.get('zhText') || '').trim();
        var genre = String(fd.get('genre') || '').trim() || '自定义范文';
        var vocabRaw = String(fd.get('vocab') || '').trim();
        var vocabList = vocabRaw ? vocabRaw.split(/[,，\n]/).map(function (item) {
          var parts = item.split(/[:：]/);
          var w = (parts[0] || '').trim();
          return w ? { word: w, meaning: (parts[1] || '重点词汇').trim(), pos: '', phonetic: '', usage: '' } : null;
        }).filter(Boolean) : [];

        var essayObj = {
          id: 'custom_' + Date.now(),
          title: title,
          titleZh: titleZh,
          category: 'custom',
          categoryLabel: '自定义',
          genre: genre,
          scoreTag: '自定义导入',
          difficulty: 3,
          tags: [genre],
          summary: '用户自定义导入范文，共自动拆解为 ' + Dict.parseImportedText(enText, zhText).length + ' 段。',
          writingTips: [],
          paragraphs: Dict.parseImportedText(enText, zhText),
          vocabulary: vocabList
        };
        Store.addCustomEssay(essayObj);
        closeModal();
        showToast('自定义范文导入成功！', 'success');
        navigate('study', essayObj.id);
      } else if (e.target.id === 'form-edit-essay') {
        e.preventDefault();
        var editId = e.target.getAttribute('data-essay-id');
        var efd = new FormData(e.target);
        var eCat = String(efd.get('category') || 'custom');
        var catObj = (EssayFlow.Data.CATEGORIES || []).find(function (c) { return c.id === eCat; });
        var eEn = String(efd.get('enText') || '').trim();
        var eZh = String(efd.get('zhText') || '').trim();
        var eVocabRaw = String(efd.get('vocab') || '').trim();
        var eVocabList = eVocabRaw ? eVocabRaw.split(/\n/).map(function (line) {
          var parts = line.split(/[:：]/);
          var w = (parts[0] || '').trim();
          return w ? { word: w, meaning: (parts.slice(1).join(':') || '重点词汇').trim(), pos: '', phonetic: '', usage: '' } : null;
        }).filter(Boolean) : [];
        var eTipsRaw = String(efd.get('tips') || '').trim();
        var eTips = eTipsRaw ? eTipsRaw.split(/\n/).map(function (t) { return t.trim(); }).filter(Boolean) : [];
        var eGroups = efd.getAll('groupIds').map(String);

        Store.updateEssay(editId, {
          title: String(efd.get('title') || '').trim(),
          titleZh: String(efd.get('titleZh') || '').trim(),
          category: eCat,
          categoryLabel: catObj ? catObj.label : '自定义',
          genre: String(efd.get('genre') || '').trim(),
          scoreTag: String(efd.get('scoreTag') || '').trim(),
          summary: String(efd.get('summary') || '').trim(),
          paragraphs: Dict.parseImportedText(eEn, eZh),
          vocabulary: eVocabList,
          writingTips: eTips
        });
        Store.updateProgress(editId, { groupIds: eGroups });
        if (ctx.currentEssayId === editId) {
          ctx.study.revealed = {};
          ctx.dictation.clozeExercise = null;
        }
        closeModal();
        showToast('范文修改已保存！', 'success');
        renderApp();
      } else if (e.target.id === 'form-add-group') {
        e.preventDefault();
        var gfd = new FormData(e.target);
        var gname = String(gfd.get('name') || '').trim();
        if (gname) {
          Store.addGroup(gname, String(gfd.get('color') || '#4f46e5'));
          openModal(Views.renderGroupModal());
          renderApp();
        }
      }
    });

    // Header / Sidebar fixed buttons
    ['btn-theme-desktop', 'btn-theme-mobile'].forEach(function (bid) {
      var b = $(bid);
      if (b) b.addEventListener('click', function () { Store.toggleTheme(); syncThemeUI(); });
    });
    ['btn-open-data-modal', 'btn-mobile-data'].forEach(function (bid) {
      var b = $(bid);
      if (b) b.addEventListener('click', function () { openModal(Views.renderDataModal()); });
    });
    var mobImp = $('btn-mobile-import-essay');
    if (mobImp) mobImp.addEventListener('click', function () { openModal(Views.renderImportModal()); });
  }

  function init() {
    var st = Store.load();
    ctx.study.ttsAccent = st.settings.ttsAccent || 'en-US';
    ctx.study.ttsRate = st.settings.ttsRate || 0.95;
    ctx.study.showVocab = st.settings.showVocabHighlight !== false;
    ctx.study.maskMode = st.settings.maskMode || 'none';
    var all = Store.getAllEssays();
    if (all.length) ctx.currentEssayId = all[0].id;

    syncThemeUI();
    bindEvents();
    renderApp();

    // 若已配置 GitHub Token 且开启全自动同步，启动时自动与云端比对并同步最新数据
    Store.syncAutoOnLoad().then(function (res) {
      if (res && res.action === 'pulled') {
        ctx.study.revealed = {};
        ctx.dictation.clozeExercise = null;
        renderApp();
        showToast('已自动从云端同步最新学习数据', 'success');
      }
    }).catch(function (err) {
      console.warn('Auto sync on load skipped:', err);
    });

    // 专注时长统计：页面处于可见状态时每 15 秒记录一次
    setInterval(function () {
      if (!document.hidden) {
        Store.addStudySeconds(15);
        syncSidebarStats();
      }
    }, 15000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
