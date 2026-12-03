/* ==========================================================================
   墨韵写作 (EssayFlow) - 页面视图与弹窗渲染层
   ========================================================================== */
(function (global) {
  'use strict';

  var EssayFlow = (global.EssayFlow = global.EssayFlow || {});

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightVocabHtml(text, vocabList) {
    var safe = esc(text);
    if (!vocabList || !vocabList.length) return safe;
    var sorted = vocabList.slice().sort(function (a, b) {
      return (b.word || '').length - (a.word || '').length;
    });
    var placeholders = [];
    sorted.forEach(function (v) {
      if (!v.word) return;
      var re = new RegExp('\\b(' + escapeRegex(esc(v.word)) + ')\\b', 'gi');
      safe = safe.replace(re, function (m) {
        var idx = placeholders.length;
        placeholders.push(
          '<span class="vocab-highlight" data-action="open-vocab" data-word="' +
            esc(v.word) + '">' + m + '</span>'
        );
        return '@@VOCAB_' + idx + '@@';
      });
    });
    return safe.replace(/@@VOCAB_(\d+)@@/g, function (_, i) {
      return placeholders[Number(i)] || '';
    });
  }

  function getNavItems(dueCount) {
    return [
      { id: 'library', label: '范文库', short: '范文', icon: 'M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25' },
      { id: 'study', label: '沉浸背诵', short: '背诵', icon: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z' },
      { id: 'dictation', label: '默写检验', short: '默写', icon: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z' },
      { id: 'vocab', label: '高频词句本', short: '词句', icon: 'M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z' },
      { id: 'stats', label: '统计与复习', short: '统计', badge: dueCount || 0, icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z' }
    ];
  }

  function renderNav(activeView, dueCount) {
    var items = getNavItems(dueCount);
    var desktopHtml = items.map(function (it) {
      var active = it.id === activeView;
      var cls = active
        ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-semibold'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-200';
      return (
        '<button data-nav="' + it.id + '" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-colors ' + cls + '">' +
        '<span class="flex items-center gap-3">' +
        '<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="' + it.icon + '"/></svg>' +
        '<span>' + it.label + '</span></span>' +
        (it.badge > 0 ? '<span class="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">' + it.badge + '</span>' : '') +
        '</button>'
      );
    }).join('');

    var mobileHtml = items.map(function (it) {
      var active = it.id === activeView;
      var cls = active ? 'text-brand-600 dark:text-brand-400 font-semibold' : 'text-slate-500 dark:text-slate-400';
      return (
        '<button data-nav="' + it.id + '" class="relative flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[11px] gap-0.5 ' + cls + '">' +
        '<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="' + it.icon + '"/></svg>' +
        '<span>' + it.short + '</span>' +
        (it.badge > 0 ? '<span class="absolute top-0.5 right-1 w-2 h-2 rounded-full bg-amber-500"></span>' : '') +
        '</button>'
      );
    }).join('');

    return { desktop: desktopHtml, mobile: mobileHtml };
  }

  function statusBadgeHtml(status, isDue) {
    if (isDue) {
      return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">待复习</span>';
    }
    if (status === 'mastered') {
      return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">已掌握</span>';
    }
    if (status === 'learning') {
      return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">背诵中</span>';
    }
    return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">未开始</span>';
  }

  function renderLibrary(ctx) {
    var Store = EssayFlow.Store;
    var cats = EssayFlow.Data.CATEGORIES;
    var state = Store.getState();
    var today = Store.getTodayKey();
    var filter = ctx.libraryFilter;

    var all = Store.getAllEssays();
    var filtered = all.filter(function (e) {
      var p = Store.getProgress(e.id);
      if (filter.category !== 'all' && e.category !== filter.category) return false;
      if (filter.groupId && (p.groupIds || []).indexOf(filter.groupId) === -1) return false;
      if (filter.status === 'fav' && !p.favorite) return false;
      if (filter.status === 'mastered' && p.status !== 'mastered') return false;
      if (filter.status === 'learning' && p.status !== 'learning') return false;
      if (filter.status === 'due' && !(p.nextReview && p.nextReview <= today && p.status !== 'new')) return false;
      if (filter.search) {
        var q = filter.search.toLowerCase();
        var hay = (e.title + ' ' + e.titleZh + ' ' + (e.tags || []).join(' ') + ' ' + (e.genre || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var dueCount = Store.getDueReviewEssays().length;
    var masteredCount = all.filter(function (e) { return Store.getProgress(e.id).status === 'mastered'; }).length;

    var catBtns = cats.map(function (c) {
      var act = filter.category === c.id;
      return '<button data-action="filter-cat" data-val="' + c.id + '" class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ' +
        (act ? 'bg-brand-600 text-white shadow-xs' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800') +
        '">' + esc(c.label) + '</button>';
    }).join('');

    var grpBtns = '<button data-action="filter-group" data-val="" class="px-2.5 py-1 rounded-md text-xs ' +
      (!filter.groupId ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 font-medium' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800') + '">全部分组</button>' +
      state.groups.map(function (g) {
        var act = filter.groupId === g.id;
        return '<button data-action="filter-group" data-val="' + esc(g.id) + '" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs ' +
          (act ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800') +
          '"><span class="w-2 h-2 rounded-full" style="background:' + esc(g.color) + '"></span>' + esc(g.name) + '</button>';
      }).join('');

    var cardsHtml = filtered.length ? filtered.map(function (e) {
      var p = Store.getProgress(e.id);
      var words = Store.countEssayWords(e);
      var isDue = !!(p.nextReview && p.nextReview <= today && p.status !== 'new');
      var isCustom = e.category === 'custom';
      return (
        '<article class="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-md transition-all flex flex-col justify-between">' +
        '<div>' +
          '<div class="flex items-center justify-between gap-2 mb-2.5">' +
            '<div class="flex items-center gap-1.5 flex-wrap">' +
              '<span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">' + esc(e.categoryLabel || '自定义') + '</span>' +
              '<span class="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">' + esc(e.scoreTag || e.genre || '范文') + '</span>' +
              statusBadgeHtml(p.status, isDue) +
            '</div>' +
            '<button data-action="toggle-fav" data-id="' + esc(e.id) + '" class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400" title="收藏">' +
              '<svg class="w-4 h-4 ' + (p.favorite ? 'text-amber-400 fill-amber-400' : '') + '" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"/></svg>' +
            '</button>' +
          '</div>' +
          '<h3 class="font-bold text-slate-900 dark:text-white text-base leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors cursor-pointer" data-action="open-study" data-id="' + esc(e.id) + '">' + esc(e.title) + '</h3>' +
          '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">' + esc(e.titleZh) + '</p>' +
          '<p class="text-xs text-slate-500 dark:text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">' + esc(e.summary || '') + '</p>' +
        '</div>' +
        '<div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">' +
          '<div class="flex items-center justify-between text-[11px] text-slate-400 mb-3">' +
            '<span>约 ' + words + ' 词 · ' + (e.paragraphs ? e.paragraphs.length : 0) + ' 段</span>' +
            '<span>' + (p.bestScore !== null ? '最高默写 ' + p.bestScore + '%' : '尚未默写') + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            '<button data-action="open-study" data-id="' + esc(e.id) + '" class="flex-1 py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors">开始背诵</button>' +
            '<button data-action="open-dictation" data-id="' + esc(e.id) + '" class="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors">去默写</button>' +
            '<button data-action="open-edit-modal" data-id="' + esc(e.id) + '" class="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-brand-50 dark:bg-slate-800 dark:hover:bg-brand-900/30 text-slate-600 dark:text-slate-300 hover:text-brand-600 text-xs font-medium transition-colors" title="编辑范文与分组">编辑</button>' +
            '<button data-action="delete-custom" data-id="' + esc(e.id) + '" class="py-2 px-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-xs transition-colors" title="删除此篇范文">删</button>' +
          '</div>' +
        '</div></article>'
      );
    }).join('') : '<div class="col-span-full text-center py-14 text-slate-400 text-sm bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">没有符合筛选条件的范文，试试切换分类或导入一篇自定义作文吧。</div>';

    return (
      '<section class="space-y-5">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
          '<div>' +
            '<h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">高分范文库</h1>' +
            '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">共 ' + all.length + ' 篇范文 · 已掌握 ' + masteredCount + ' 篇' + (dueCount ? ' · <span class="text-amber-600 dark:text-amber-400 font-medium">' + dueCount + ' 篇今日待复习</span>' : '') + '</p>' +
          '</div>' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            (Store.hasBuiltinModifications() ? '<button data-action="restore-builtins" class="px-3 py-2 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-100">恢复默认范文</button>' : '') +
            '<button data-action="open-group-modal" class="px-3.5 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200">分组管理</button>' +
            '<button data-action="open-import-modal" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white shadow-xs">+ 导入自定义作文</button>' +
          '</div>' +
        '</div>' +
        '<div class="flex flex-col md:flex-row gap-3">' +
          '<input id="library-search" type="search" value="' + esc(filter.search) + '" placeholder="搜索标题、主题标签或体裁..." class="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" />' +
          '<select id="library-status-select" class="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200">' +
            '<option value="all"' + (filter.status === 'all' ? ' selected' : '') + '>全部状态</option>' +
            '<option value="due"' + (filter.status === 'due' ? ' selected' : '') + '>今日待复习</option>' +
            '<option value="learning"' + (filter.status === 'learning' ? ' selected' : '') + '>背诵中</option>' +
            '<option value="mastered"' + (filter.status === 'mastered' ? ' selected' : '') + '>已掌握</option>' +
            '<option value="fav"' + (filter.status === 'fav' ? ' selected' : '') + '>我的收藏</option>' +
          '</select>' +
        '</div>' +
        '<div class="flex flex-wrap gap-2">' + catBtns + '</div>' +
        '<div class="flex items-center gap-1.5 flex-wrap text-xs">' + grpBtns + '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">' + cardsHtml + '</div>' +
      '</section>'
    );
  }

  function renderStudy(ctx) {
    var Store = EssayFlow.Store;
    var Dict = EssayFlow.Dictation;
    var tts = EssayFlow.TTS.getStatus();
    var essay = Store.getEssayById(ctx.currentEssayId) || Store.getAllEssays()[0];
    if (!essay) return '<div class="text-center py-16 text-slate-400">暂无范文，请先导入一篇作文。</div>';

    var prog = Store.getProgress(essay.id);
    var st = ctx.study;
    var words = Store.countEssayWords(essay);
    var maskOptions = [
      { id: 'none', label: '原文精读' },
      { id: 'full', label: '全遮盖' },
      { id: 'fade', label: '半透明淡化' },
      { id: 'initials', label: '首字母提示' }
    ];

    var maskBtns = maskOptions.map(function (m) {
      var act = st.maskMode === m.id;
      return '<button data-action="set-mask" data-val="' + m.id + '" class="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ' +
        (act ? 'bg-brand-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700') +
        '">' + m.label + '</button>';
    }).join('');

    var parasHtml = (essay.paragraphs || []).map(function (para, pIdx) {
      var sentsHtml = (para.sentences || []).map(function (s) {
        var isRevealed = !!st.revealed[s.id];
        var isMasked = st.maskMode !== 'none' && !isRevealed;
        var isSpeaking = tts.isPlaying && tts.currentSentenceId === s.id;
        var isGolden = Store.isSentenceSaved(essay.id, s.id);

        var enContent = '';
        if (isMasked && st.maskMode === 'initials') {
          enContent = '<span class="mask-initials">' + esc(Dict.toInitialsHint(s.en)) + '</span>';
        } else {
          var rawEn = st.showVocab && !isMasked
            ? highlightVocabHtml(s.en, essay.vocabulary)
            : esc(s.en);
          if (isMasked && st.maskMode === 'full') {
            enContent = '<span class="mask-full px-1">' + rawEn + '</span>';
          } else if (isMasked && st.maskMode === 'fade') {
            enContent = '<span class="mask-fade">' + rawEn + '</span>';
          } else {
            enContent = rawEn;
          }
        }

        var rowCls = 'mask-sentence p-3.5 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700/80 ' +
          (isRevealed && st.maskMode !== 'none' ? 'mask-revealed ' : '') +
          (isSpeaking ? 'tts-active-sentence ' : '');

        return (
          '<div class="' + rowCls + '" data-action="toggle-reveal" data-sid="' + esc(s.id) + '">' +
            '<div class="flex items-start justify-between gap-3">' +
              '<div class="flex-1 min-w-0">' +
                (st.zhMode !== 'zh-only'
                  ? '<p class="essay-en-text text-[15.5px] sm:text-base text-slate-800 dark:text-slate-100">' + enContent + '</p>'
                  : '') +
                (st.zhMode !== 'en-only' && s.zh
                  ? '<p class="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">' + esc(s.zh) + '</p>'
                  : '') +
                (s.note && !isMasked
                  ? '<p class="text-[11px] text-brand-600 dark:text-brand-400 mt-1.5 bg-brand-50/70 dark:bg-brand-900/20 px-2.5 py-1 rounded-lg inline-block">提分亮点：' + esc(s.note) + '</p>'
                  : '') +
              '</div>' +
              '<div class="flex items-center gap-1 shrink-0 pt-0.5">' +
                '<button data-action="speak-sentence" data-sid="' + esc(s.id) + '" class="p-1.5 rounded-lg text-slate-400 hover:text-accent-600 hover:bg-accent-50 dark:hover:bg-slate-800" title="朗读此句">' +
                  '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"/></svg>' +
                '</button>' +
                '<button data-action="toggle-golden" data-sid="' + esc(s.id) + '" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ' + (isGolden ? 'text-amber-500' : 'text-slate-400') + '" title="' + (isGolden ? '取消收藏金句' : '收藏为金句') + '">' +
                  '<svg class="w-4 h-4 ' + (isGolden ? 'fill-amber-400' : '') + '" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2">' +
          '<div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">' +
            '<span class="text-xs font-semibold text-brand-600 dark:text-brand-400">' + esc(para.roleZh || ('第 ' + (pIdx + 1) + ' 段')) + '</span>' +
            '<span class="text-[11px] uppercase tracking-wider text-slate-400 font-mono">' + esc(para.role || '') + '</span>' +
          '</div>' +
          '<div class="space-y-1">' + sentsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    var tipsHtml = (essay.writingTips || []).map(function (t) {
      return '<li class="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"><span class="text-brand-500 font-bold mt-0.5">•</span><span>' + esc(t) + '</span></li>';
    }).join('');

    var vocabChips = (essay.vocabulary || []).map(function (v) {
      var saved = Store.isVocabSaved(v.word);
      return '<button data-action="open-vocab" data-word="' + esc(v.word) + '" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ' +
        (saved ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/30 dark:border-brand-700 dark:text-brand-300' : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 hover:border-brand-400') +
        '"><span class="font-semibold">' + esc(v.word) + '</span><span class="text-[11px] opacity-75">' + esc(v.meaning) + '</span></button>';
    }).join('');

    var rates = [0.75, 0.9, 0.95, 1.1, 1.25];
    var rateOpts = rates.map(function (r) {
      return '<option value="' + r + '"' + (Number(st.ttsRate) === r ? ' selected' : '') + '>' + r + 'x 语速</option>';
    }).join('');

    return (
      '<section class="space-y-5">' +
        '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-2 text-xs text-slate-400 mb-1">' +
              '<button data-nav="library" class="hover:text-brand-600">← 返回范文库</button>' +
              '<span>/</span><span>' + esc(essay.categoryLabel || '范文') + '</span><span>·</span><span>约 ' + words + ' 词</span>' +
            '</div>' +
            '<h1 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">' + esc(essay.title) + '</h1>' +
            '<p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">' + esc(essay.titleZh) + '</p>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            '<button data-action="open-edit-modal" data-id="' + esc(essay.id) + '" class="px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700">编辑范文</button>' +
            '<button data-action="toggle-mastered" data-id="' + esc(essay.id) + '" class="px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ' +
              (prog.status === 'mastered' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-700') +
            '">' + (prog.status === 'mastered' ? '✓ 已掌握' : '标记已掌握') + '</button>' +
            '<button data-action="open-dictation" data-id="' + esc(essay.id) + '" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white">去默写检验 →</button>' +
          '</div>' +
        '</div>' +

        '<div class="sticky top-14 lg:top-3 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap items-center gap-1.5">' + maskBtns + '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              (st.maskMode !== 'none'
                ? '<button data-action="reveal-all" class="px-2.5 py-1.5 rounded-lg text-xs bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">全部展开</button>' +
                  '<button data-action="hide-all" class="px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">重新遮盖</button>'
                : '') +
              '<select id="study-zh-mode" class="px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">' +
                '<option value="both"' + (st.zhMode === 'both' ? ' selected' : '') + '>双语对照</option>' +
                '<option value="en-only"' + (st.zhMode === 'en-only' ? ' selected' : '') + '>仅看英文</option>' +
                '<option value="zh-only"' + (st.zhMode === 'zh-only' ? ' selected' : '') + '>仅看中文（中译英）</option>' +
              '</select>' +
              '<button data-action="toggle-vocab-hl" class="px-2.5 py-1.5 rounded-lg text-xs font-medium ' +
                (st.showVocab ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500') +
              '">词汇高亮: ' + (st.showVocab ? '开' : '关') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">' +
            '<div class="flex items-center gap-2">' +
              '<button data-action="' + (tts.isPlaying ? 'tts-stop' : 'tts-play-all') + '" class="px-3 py-1.5 rounded-lg font-semibold ' +
                (tts.isPlaying ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-accent-600 hover:bg-accent-500 text-white') +
              '">' + (tts.isPlaying ? '■ 停止朗读' : '▶ 朗读全文') + '</button>' +
              '<select id="study-tts-accent" class="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">' +
                '<option value="en-US"' + (st.ttsAccent === 'en-US' ? ' selected' : '') + '>美音 US</option>' +
                '<option value="en-GB"' + (st.ttsAccent === 'en-GB' ? ' selected' : '') + '>英音 UK</option>' +
              '</select>' +
              '<select id="study-tts-rate" class="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">' + rateOpts + '</select>' +
              '<button data-action="tts-toggle-loop" class="px-2.5 py-1.5 rounded-lg ' +
                (tts.loopSingle ? 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300 font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-500') +
              '">单句循环</button>' +
            '</div>' +
            '<span class="text-[11px] text-slate-400">提示：遮盖模式下点击任意句子可单独揭晓</span>' +
          '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-5">' +
          '<div class="lg:col-span-2 space-y-4">' + parasHtml + '</div>' +
          '<aside class="space-y-4">' +
            (tipsHtml ? '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2.5"><h3 class="text-sm font-bold text-slate-900 dark:text-white">结构拆解与提分点评</h3><ul class="space-y-2">' + tipsHtml + '</ul></div>' : '') +
            '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">' +
              '<h3 class="text-sm font-bold text-slate-900 dark:text-white">本篇高频词汇（点击查释义）</h3>' +
              '<div class="flex flex-wrap gap-2">' + (vocabChips || '<span class="text-xs text-slate-400">暂无标注词汇</span>') + '</div>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</section>'
    );
  }

  function renderDictation(ctx) {
    var Store = EssayFlow.Store;
    var all = Store.getAllEssays();
    var essay = Store.getEssayById(ctx.currentEssayId) || all[0];
    if (!essay) return '<div class="text-center py-16 text-slate-400">暂无范文可默写。</div>';

    var d = ctx.dictation;
    var essayOpts = all.map(function (e) {
      return '<option value="' + esc(e.id) + '"' + (e.id === essay.id ? ' selected' : '') + '>' + esc(e.titleZh) + ' (' + esc(e.categoryLabel || '自定义') + ')</option>';
    }).join('');

    var bodyHtml = '';
    if (d.mode === 'cloze') {
      var ex = d.clozeExercise;
      var grade = d.clozeGrade;
      var diffBtns = [
        { id: 'vocab', label: '重点词汇挖空' },
        { id: 'medium', label: '适中挖空 (30%)' },
        { id: 'hard', label: '进阶挑战 (50%)' }
      ].map(function (lv) {
        var act = d.clozeLevel === lv.id;
        return '<button data-action="set-cloze-level" data-val="' + lv.id + '" class="px-2.5 py-1.5 rounded-lg text-xs font-medium ' +
          (act ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">' + lv.label + '</button>';
      }).join('');

      var parasHtml = (ex ? ex.paragraphs : []).map(function (p) {
        var sentsHtml = p.sentences.map(function (s) {
          var line = s.tokens.map(function (tk) {
            if (tk.type === 'text') return esc(tk.value);
            var val = (d.clozeAnswers && d.clozeAnswers[tk.id]) || '';
            var res = grade && grade.results ? grade.results[tk.id] : null;
            var statusCls = res ? (res.correct ? 'is-correct' : 'is-wrong') : '';
            var widthCh = Math.max(5, Math.min(18, tk.length + 2));
            var ph = d.showInitialHint ? (tk.answer[0] + '…') : '';
            var correction = (res && !res.correct)
              ? '<span class="inline-block ml-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 text-xs font-mono">' + esc(res.expected) + '</span>'
              : '';
            return '<input type="text" autocomplete="off" spellcheck="false" data-blank-id="' + esc(tk.id) + '" value="' + esc(val) + '" placeholder="' + esc(ph) + '" style="width:' + widthCh + 'ch" class="cloze-input text-sm ' + statusCls + '" />' + correction;
          }).join('');

          return (
            '<div class="py-2">' +
              '<p class="essay-en-text text-[15.5px] leading-loose text-slate-800 dark:text-slate-100">' + line + '</p>' +
              (d.showZh && s.zh ? '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">' + esc(s.zh) + '</p>' : '') +
            '</div>'
          );
        }).join('');
        return '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2"><div class="text-xs font-semibold text-brand-600 dark:text-brand-400 pb-1.5 border-b border-slate-100 dark:border-slate-800">' + esc(p.roleZh) + '</div>' + sentsHtml + '</div>';
      }).join('');

      var resultBanner = grade ? (
        '<div class="rounded-2xl p-4 border ' + (grade.accuracy >= 85 ? 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800' : 'bg-amber-50/80 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800') + ' flex flex-wrap items-center justify-between gap-3">' +
          '<div>' +
            '<div class="text-sm font-bold text-slate-900 dark:text-white">批改完成 · 正确率 <span class="text-lg text-brand-600 dark:text-brand-400">' + grade.accuracy + '%</span>（' + grade.correctCount + ' / ' + grade.totalCount + '）</div>' +
            '<div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">' + (grade.accuracy >= 85 ? '太棒了！本篇已自动更新为「已掌握」并计入复习计划。' : '建议对照绿色标准答案订正错词，再巩固一遍。') + '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            (grade.wrongWords.length ? '<button data-action="save-wrong-vocab" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-400">错词加入生词本 (' + grade.wrongWords.length + ')</button>' : '') +
            '<button data-action="reset-cloze" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-600 text-white">重新填空</button>' +
          '</div>' +
        '</div>'
      ) : '';

      bodyHtml =
        '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap items-center gap-1.5">' + diffBtns + '</div>' +
          '<div class="flex flex-wrap items-center gap-2 text-xs">' +
            '<button data-action="toggle-dict-hint" class="px-2.5 py-1.5 rounded-lg ' + (d.showInitialHint ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500') + '">首字母提示: ' + (d.showInitialHint ? '开' : '关') + '</button>' +
            '<button data-action="toggle-dict-zh" class="px-2.5 py-1.5 rounded-lg ' + (d.showZh ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500') + '">中文提示: ' + (d.showZh ? '开' : '关') + '</button>' +
            '<button data-action="grade-cloze" class="px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold">提交批改</button>' +
          '</div>' +
        '</div>' +
        resultBanner +
        '<div class="space-y-4">' + parasHtml + '</div>';
    } else {
      var fullZh = (essay.paragraphs || []).map(function (p, idx) {
        var txt = (p.sentences || []).map(function (s) { return s.zh || ''; }).filter(Boolean).join('');
        return '<p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"><span class="font-semibold text-brand-600 dark:text-brand-400">第 ' + (idx + 1) + ' 段：</span>' + esc(txt || '（本段无中文译文，可点击上方听写）') + '</p>';
      }).join('');

      var diffHtml = '';
      if (d.fullGrade) {
        var fg = d.fullGrade;
        var tokensHtml = fg.diff.map(function (tk) {
          if (tk.type === 'match') return '<span class="text-emerald-700 dark:text-emerald-400">' + esc(tk.word) + '</span>';
          if (tk.type === 'missing') return '<span class="px-1 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-semibold" title="漏写或拼错">' + esc(tk.word) + '</span>';
          return '<span class="line-through text-rose-500 dark:text-rose-400 opacity-80" title="多写或拼错">' + esc(tk.word) + '</span>';
        }).join(' ');
        diffHtml =
          '<div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="text-sm font-bold text-slate-900 dark:text-white">逐词比对结果 · 匹配度 <span class="text-lg text-brand-600 dark:text-brand-400">' + fg.accuracy + '%</span>（命中 ' + fg.matchedCount + ' / ' + fg.expectedCount + ' 词）</div>' +
              '<div class="flex items-center gap-3 text-[11px]"><span class="text-emerald-600">● 正确</span><span class="text-amber-600">■ 漏写/应为</span><span class="text-rose-500 line-through">多写/误拼</span></div>' +
            '</div>' +
            '<div class="essay-en-text text-sm leading-relaxed p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">' + tokensHtml + '</div>' +
            (fg.wrongWords.length ? '<button data-action="save-wrong-vocab" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">将漏写/错词加入生词本 (' + fg.wrongWords.length + ')</button>' : '') +
          '</div>';
      }

      bodyHtml =
        '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">' +
          '<div class="flex items-center justify-between">' +
            '<span class="text-xs font-semibold text-slate-700 dark:text-slate-200">中文译文参考（中译英盲打）</span>' +
            '<button data-action="tts-play-all" class="px-2.5 py-1 rounded-lg text-xs bg-accent-50 text-accent-600 dark:bg-accent-900/30 dark:text-accent-300 font-medium">▶ 听写朗读全文</button>' +
          '</div>' +
          '<div class="space-y-1.5">' + fullZh + '</div>' +
        '</div>' +
        '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">' +
          '<textarea id="dictation-full-input" rows="8" placeholder="在此输入或默写整篇英文范文，完成后点击「逐词比对批改」..." class="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm essay-en-text focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500">' + esc(d.fullInput || '') + '</textarea>' +
          '<div class="flex items-center justify-between">' +
            '<span class="text-xs text-slate-400">支持忽略大小写与标点差异，精准标注漏词与错词</span>' +
            '<div class="flex items-center gap-2">' +
              '<button data-action="clear-full-dict" class="px-3.5 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">清空</button>' +
              '<button data-action="grade-full" class="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white">逐词比对批改</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        diffHtml;
    }

    return (
      '<section class="space-y-5">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
          '<div>' +
            '<h1 class="text-2xl font-bold text-slate-900 dark:text-white">默写检验</h1>' +
            '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">通过关键词挖空或整篇盲打巩固记忆，正确率 ≥ 85% 自动标记掌握</p>' +
          '</div>' +
          '<select id="dictation-essay-select" class="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 max-w-xs">' + essayOpts + '</select>' +
        '</div>' +
        '<div class="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">' +
          '<button data-action="set-dict-mode" data-val="cloze" class="px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ' + (d.mode === 'cloze' ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs' : 'text-slate-600 dark:text-slate-400') + '">关键词挖空默写</button>' +
          '<button data-action="set-dict-mode" data-val="full" class="px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ' + (d.mode === 'full' ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs' : 'text-slate-600 dark:text-slate-400') + '">整篇盲打比对</button>' +
        '</div>' +
        bodyHtml +
      '</section>'
    );
  }

  function renderVocab(ctx) {
    var state = EssayFlow.Store.getState();
    var vState = ctx.vocab;
    var vocabList = state.vocabBook || [];
    var goldenList = state.goldenSentences || [];

    var tabContent = '';
    if (vState.tab === 'words') {
      var list = vocabList.filter(function (v) {
        if (vState.filter === 'unmastered') return !v.mastered;
        if (vState.filter === 'mastered') return !!v.mastered;
        return true;
      });
      var cards = list.length ? list.map(function (v) {
        return (
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3">' +
            '<div>' +
              '<div class="flex items-start justify-between gap-2">' +
                '<div>' +
                  '<div class="flex items-center gap-2">' +
                    '<span class="font-bold text-base text-slate-900 dark:text-white ' + (vState.hideEn ? 'mask-full px-1.5 cursor-pointer' : '') + '" data-action="peek-vocab-card">' + esc(v.word) + '</span>' +
                    (v.pos ? '<span class="text-[11px] font-mono text-brand-600 dark:text-brand-400">' + esc(v.pos) + '</span>' : '') +
                  '</div>' +
                  (v.phonetic ? '<div class="text-[11px] text-slate-400 font-mono mt-0.5">' + esc(v.phonetic) + '</div>' : '') +
                '</div>' +
                '<button data-action="speak-word" data-word="' + esc(v.word) + '" class="p-1.5 rounded-lg text-slate-400 hover:text-accent-600 hover:bg-slate-100 dark:hover:bg-slate-800" title="发音">🔊</button>' +
              '</div>' +
              '<p class="text-sm text-slate-700 dark:text-slate-200 mt-2 ' + (vState.hideZh ? 'mask-full px-1.5 inline-block cursor-pointer' : '') + '" data-action="peek-vocab-card">' + esc(v.meaning) + '</p>' +
              (v.usage ? '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 rounded-lg">' + esc(v.usage) + '</p>' : '') +
            '</div>' +
            '<div class="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">' +
              '<button data-action="toggle-vocab-mastered" data-id="' + esc(v.id) + '" class="px-2.5 py-1 rounded-lg font-medium ' +
                (v.mastered ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300') +
              '">' + (v.mastered ? '✓ 已掌握' : '标记掌握') + '</button>' +
              '<div class="flex items-center gap-2">' +
                (v.essayId ? '<button data-action="open-study" data-id="' + esc(v.essayId) + '" class="text-brand-600 dark:text-brand-400 hover:underline">原范文</button>' : '') +
                '<button data-action="remove-vocab" data-id="' + esc(v.id) + '" class="text-rose-500 hover:underline">移出</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('') : '<div class="col-span-full text-center py-12 text-slate-400 text-sm bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">生词本为空，可在背诵时点击高亮词或默写后一键加入。</div>';

      tabContent =
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5 text-xs">' +
            '<button data-action="set-vocab-filter" data-val="all" class="px-3 py-1.5 rounded-lg ' + (vState.filter === 'all' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300') + '">全部 (' + vocabList.length + ')</button>' +
            '<button data-action="set-vocab-filter" data-val="unmastered" class="px-3 py-1.5 rounded-lg ' + (vState.filter === 'unmastered' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300') + '">待巩固</button>' +
            '<button data-action="set-vocab-filter" data-val="mastered" class="px-3 py-1.5 rounded-lg ' + (vState.filter === 'mastered' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300') + '">已掌握</button>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 text-xs">' +
            '<button data-action="toggle-vocab-hide-en" class="px-2.5 py-1.5 rounded-lg ' + (vState.hideEn ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">遮住英文自测</button>' +
            '<button data-action="toggle-vocab-hide-zh" class="px-2.5 py-1.5 rounded-lg ' + (vState.hideZh ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">遮住释义自测</button>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">' + cards + '</div>';
    } else {
      var gCards = goldenList.length ? goldenList.map(function (g) {
        return (
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-2">' +
            '<div class="flex items-start justify-between gap-3">' +
              '<p class="essay-en-text text-base font-medium text-slate-900 dark:text-white">' + esc(g.en) + '</p>' +
              '<button data-action="speak-word" data-word="' + esc(g.en) + '" class="p-1.5 rounded-lg text-slate-400 hover:text-accent-600 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0" title="朗读金句">🔊</button>' +
            '</div>' +
            (g.zh ? '<p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">' + esc(g.zh) + '</p>' : '') +
            (g.note ? '<p class="text-xs text-brand-600 dark:text-brand-400 bg-brand-50/70 dark:bg-brand-900/20 px-2.5 py-1 rounded-lg inline-block">' + esc(g.note) + '</p>' : '') +
            '<div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">' +
              '<span>出处：' + esc(g.essayTitle || '范文') + '</span>' +
              '<div class="flex items-center gap-3">' +
                '<button data-action="open-study" data-id="' + esc(g.essayId) + '" class="text-brand-600 dark:text-brand-400 hover:underline">回到原篇</button>' +
                '<button data-action="remove-golden" data-id="' + esc(g.id) + '" class="text-rose-500 hover:underline">删除</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('') : '<div class="text-center py-12 text-slate-400 text-sm bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">还没有收藏金句，在沉浸背诵中点击句子右侧书签即可收藏。</div>';
      tabContent = '<div class="space-y-3">' + gCards + '</div>';
    }

    return (
      '<section class="space-y-5">' +
        '<div>' +
          '<h1 class="text-2xl font-bold text-slate-900 dark:text-white">高频词句本</h1>' +
          '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">沉淀高分表达、难词与万能金句，考前快速翻阅自测</p>' +
        '</div>' +
        '<div class="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">' +
          '<button data-action="set-vocab-tab" data-val="words" class="px-4 py-1.5 rounded-lg text-xs font-semibold ' + (vState.tab === 'words' ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs' : 'text-slate-600 dark:text-slate-400') + '">高频词与短语 (' + vocabList.length + ')</button>' +
          '<button data-action="set-vocab-tab" data-val="golden" class="px-4 py-1.5 rounded-lg text-xs font-semibold ' + (vState.tab === 'golden' ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs' : 'text-slate-600 dark:text-slate-400') + '">收藏金句库 (' + goldenList.length + ')</button>' +
        '</div>' +
        tabContent +
      '</section>'
    );
  }

  function renderStats() {
    var Store = EssayFlow.Store;
    var state = Store.getState();
    var all = Store.getAllEssays();
    var mastered = all.filter(function (e) { return Store.getProgress(e.id).status === 'mastered'; }).length;
    var pct = all.length ? Math.round((mastered / all.length) * 100) : 0;
    var radius = 36;
    var circ = 2 * Math.PI * radius;
    var offset = circ - (pct / 100) * circ;

    var hist = state.dictationHistory || [];
    var avgAcc = hist.length
      ? Math.round(hist.reduce(function (sum, h) { return sum + (h.accuracy || 0); }, 0) / hist.length)
      : 0;
    var dueList = Store.getDueReviewEssays();
    var days7 = Store.getLast7DaysActivity();
    var maxMin = Math.max(10, Math.max.apply(null, days7.map(function (d) { return d.minutes; })));

    var barsHtml = days7.map(function (d) {
      var h = Math.max(6, Math.round((d.minutes / maxMin) * 100));
      return (
        '<div class="flex-1 flex flex-col items-center gap-1.5">' +
          '<span class="text-[11px] text-slate-400 tabular-nums">' + d.minutes + 'm</span>' +
          '<div class="w-full max-w-[36px] h-28 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-end overflow-hidden p-1">' +
            '<div class="w-full rounded-lg bg-gradient-to-t from-brand-600 to-accent-500 transition-all" style="height:' + h + '%"></div>' +
          '</div>' +
          '<span class="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">' + esc(d.label) + '</span>' +
        '</div>'
      );
    }).join('');

    var dueHtml = dueList.length ? dueList.map(function (e) {
      var p = Store.getProgress(e.id);
      return (
        '<div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/60">' +
          '<div class="min-w-0">' +
            '<div class="text-sm font-semibold text-slate-900 dark:text-white truncate">' + esc(e.titleZh) + '</div>' +
            '<div class="text-[11px] text-slate-500 dark:text-slate-400">上次学习：' + esc(p.lastStudied || '-') + ' · 复习阶段 #' + ((p.reviewStage || 0) + 1) + '</div>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
            '<button data-action="open-study" data-id="' + esc(e.id) + '" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-600 text-white">去复习</button>' +
            '<button data-action="complete-review" data-id="' + esc(e.id) + '" class="px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">已复习</button>' +
          '</div>' +
        '</div>'
      );
    }).join('') : '<div class="text-xs text-slate-400 py-6 text-center">今日艾宾浩斯待复习任务已全部清空！</div>';

    var histHtml = hist.slice(0, 10).map(function (h) {
      var dt = new Date(h.timestamp);
      var timeStr = (dt.getMonth() + 1) + '/' + dt.getDate() + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
      return (
        '<tr class="border-t border-slate-100 dark:border-slate-800 text-xs">' +
          '<td class="py-2.5 pr-3 font-medium text-slate-800 dark:text-slate-200">' + esc(h.essayTitle || h.essayId) + '</td>' +
          '<td class="py-2.5 px-2 text-slate-500">' + (h.mode === 'cloze' ? '填空默写' : '整篇盲打') + '</td>' +
          '<td class="py-2.5 px-2"><span class="px-2 py-0.5 rounded-full font-semibold ' + (h.accuracy >= 85 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300') + '">' + h.accuracy + '%</span></td>' +
          '<td class="py-2.5 pl-2 text-right text-slate-400 tabular-nums">' + timeStr + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<section class="space-y-5">' +
        '<div>' +
          '<h1 class="text-2xl font-bold text-slate-900 dark:text-white">学习统计与复习计划</h1>' +
          '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">基于艾宾浩斯遗忘曲线（1/2/4/7/15/30 天）自动排期提醒</p>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-4">' +
            '<svg class="w-20 h-20 -rotate-90 shrink-0" viewBox="0 0 88 88">' +
              '<circle cx="44" cy="44" r="' + radius + '" stroke="currentColor" stroke-width="7" fill="none" class="text-slate-100 dark:text-slate-800"/>' +
              '<circle cx="44" cy="44" r="' + radius + '" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '" class="text-brand-600 dark:text-brand-400 ring-progress"/>' +
            '</svg>' +
            '<div><div class="text-xs text-slate-400">范文掌握度</div><div class="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">' + pct + '%</div><div class="text-[11px] text-slate-500">' + mastered + ' / ' + all.length + ' 篇已掌握</div></div>' +
          '</div>' +
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-center"><div class="text-xs text-slate-400">今日专注 / 累计时长</div><div class="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">' + Store.getTodayMinutes() + ' <span class="text-sm font-normal text-slate-400">分钟</span></div><div class="text-[11px] text-slate-500 mt-1">累计学习 ' + Store.getTotalMinutes() + ' 分钟</div></div>' +
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-center"><div class="text-xs text-slate-400">连续打卡</div><div class="text-2xl font-bold text-brand-600 dark:text-brand-400 tabular-nums mt-1">' + Store.getStreakDays() + ' <span class="text-sm font-normal">天</span></div><div class="text-[11px] text-slate-500 mt-1">保持每日背诵节奏</div></div>' +
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-center"><div class="text-xs text-slate-400">平均默写正确率</div><div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">' + (hist.length ? avgAcc + '%' : '--') + '</div><div class="text-[11px] text-slate-500 mt-1">累计完成 ' + hist.length + ' 次默写</div></div>' +
        '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-5">' +
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"><h3 class="text-sm font-bold text-slate-900 dark:text-white">今日待复习队列 (' + dueList.length + ')</h3><div class="space-y-2.5">' + dueHtml + '</div></div>' +
          '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"><h3 class="text-sm font-bold text-slate-900 dark:text-white">近 7 天专注趋势</h3><div class="flex items-end gap-2 pt-2">' + barsHtml + '</div></div>' +
        '</div>' +
        '<div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">' +
          '<h3 class="text-sm font-bold text-slate-900 dark:text-white">最近默写成绩记录</h3>' +
          (hist.length ? '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="text-[11px] text-slate-400"><th class="pb-2">范文</th><th class="pb-2 px-2">模式</th><th class="pb-2 px-2">正确率</th><th class="pb-2 text-right">时间</th></tr></thead><tbody>' + histHtml + '</tbody></table></div>' : '<div class="text-xs text-slate-400 py-4 text-center">尚无默写记录，去「默写检验」完成第一次测试吧！</div>') +
        '</div>' +
      '</section>'
    );
  }

  function modalFrame(title, bodyHtml, footerHtml) {
    return (
      '<div class="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">' +
        '<h3 class="font-bold text-base text-slate-900 dark:text-white">' + esc(title) + '</h3>' +
        '<button data-action="close-modal" class="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">✕</button>' +
      '</div>' +
      '<div class="p-5 overflow-y-auto custom-scrollbar space-y-4">' + bodyHtml + '</div>' +
      (footerHtml ? '<div class="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50/70 dark:bg-slate-900/70">' + footerHtml + '</div>' : '')
    );
  }

  function renderImportModal() {
    var body =
      '<form id="form-import-essay" class="space-y-3.5">' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">英文标题 *</label><input name="title" required placeholder="e.g. The Power of Self-Discipline" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">中文标题 *</label><input name="titleZh" required placeholder="例如：自律的力量" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">体裁/标签</label><input name="genre" placeholder="议论文 / 书信 / 雅思..." class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">重点词汇（选填，每行 词: 释义）</label><input name="vocab" placeholder="discipline: 自律, persistence: 坚持" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
        '</div>' +
        '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">英文正文 *（空行分段，系统自动按句拆解）</label><textarea name="enText" required rows="5" placeholder="Paste your English essay here..." class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm essay-en-text"></textarea></div>' +
        '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">中文译文（选填，按空行对应分段）</label><textarea name="zhText" rows="4" placeholder="粘贴对应中文译文..." class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"></textarea></div>' +
      '</form>';
    var footer =
      '<button data-action="close-modal" class="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800">取消</button>' +
      '<button type="submit" form="form-import-essay" class="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white">保存并开始背诵</button>';
    return modalFrame('导入自定义英语范文', body, footer);
  }

  function renderGroupModal() {
    var Store = EssayFlow.Store;
    var groups = Store.getState().groups || [];
    var essays = Store.getAllEssays();
    var listHtml = groups.map(function (g) {
      var count = essays.filter(function (e) {
        return (Store.getProgress(e.id).groupIds || []).indexOf(g.id) >= 0;
      }).length;
      return (
        '<div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">' +
          '<div class="flex items-center gap-2.5"><span class="w-3 h-3 rounded-full" style="background:' + esc(g.color) + '"></span><span class="text-sm font-medium text-slate-800 dark:text-slate-100">' + esc(g.name) + '</span><span class="text-xs text-slate-400">(' + count + ' 篇)</span></div>' +
          '<button data-action="delete-group" data-id="' + esc(g.id) + '" class="text-xs text-rose-500 hover:underline">删除</button>' +
        '</div>'
      );
    }).join('');

    var body =
      '<form id="form-add-group" class="flex items-center gap-2">' +
        '<input name="name" required placeholder="输入新分组名称，如：考前冲刺" class="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/>' +
        '<input name="color" type="color" value="#4f46e5" class="w-10 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"/>' +
        '<button type="submit" class="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 text-white">新建</button>' +
      '</form>' +
      '<div class="space-y-2">' + (listHtml || '<p class="text-xs text-slate-400 text-center py-4">暂无分组</p>') + '</div>';
    return modalFrame('自定义分组管理', body, '<button data-action="close-modal" class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900">完成</button>');
  }

  function renderDataModal() {
    var cfg = EssayFlow.Store.getCloudConfig();
    var lastSync = cfg.lastSyncAt
      ? new Date(cfg.lastSyncAt).toLocaleString('zh-CN', { hour12: false })
      : '尚未同步';
    var body =
      '<div class="p-4 rounded-2xl bg-brand-50/70 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 space-y-3">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<div class="text-sm font-bold text-slate-900 dark:text-white">☁️ GitHub 免费云同步（跨设备）</div>' +
          '<a href="https://github.com/settings/tokens/new?scopes=gist&description=EssayFlow%20Sync" target="_blank" rel="noopener" class="text-xs text-brand-600 dark:text-brand-400 underline font-medium">一键生成 Token →</a>' +
        '</div>' +
        '<p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">使用你的 GitHub 私有 Gist 存储数据（仅自己可见）。填入勾选了 <code class="font-mono">gist</code> 权限的 Token，换设备时填入同一个 Token 点「拉取」即可自动找回全部范文与进度。</p>' +
        '<input id="input-cloud-token" type="password" value="' + esc(cfg.token || '') + '" placeholder="粘贴 GitHub Token（ghp_...）仅保存在本机浏览器" class="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono"/>' +
        '<label class="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">' +
          '<input id="toggle-cloud-autosync" type="checkbox"' + (cfg.autoSync !== false ? ' checked' : '') + ' class="accent-brand-600"/>' +
          '<span>开启全自动同步（打开网页自动拉取最新数据，修改后自动后台上传）</span>' +
        '</label>' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<span id="cloud-sync-status" class="text-[11px] text-slate-500 dark:text-slate-400">上次同步：' + esc(lastSync) + '</span>' +
          '<div class="flex items-center gap-2">' +
            '<button data-action="cloud-pull" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-400">⬇ 从云端拉取</button>' +
            '<button data-action="cloud-push" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white">⬆ 上传到云端</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="space-y-2">' +
        '<div class="text-xs font-semibold text-slate-500 dark:text-slate-400">本地文件备份</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<button data-action="export-json" class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand-400 text-left space-y-1">' +
            '<div class="text-sm font-bold text-slate-900 dark:text-white">⬇ 导出备份 (.json)</div>' +
            '<div class="text-xs text-slate-500">下载全部学习记录与自定义作文</div>' +
          '</button>' +
          '<label class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand-400 text-left space-y-1 cursor-pointer">' +
            '<div class="text-sm font-bold text-slate-900 dark:text-white">⬆ 导入备份 (.json)</div>' +
            '<div class="text-xs text-slate-500">从本地 JSON 备份恢复数据</div>' +
            '<input id="input-import-json" type="file" accept=".json,application/json" class="hidden"/>' +
          '</label>' +
        '</div>' +
      '</div>' +
      '<div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">' +
        '<span class="text-xs text-slate-400">需要重新开始？</span>' +
        '<button data-action="reset-all-data" class="px-3 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 font-medium">重置所有本地数据</button>' +
      '</div>';
    return modalFrame('云同步与数据备份', body, '<button data-action="close-modal" class="px-4 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">关闭</button>');
  }

  function renderVocabModal(vocab, essay) {
    var saved = EssayFlow.Store.isVocabSaved(vocab.word);
    var body =
      '<div class="space-y-3">' +
        '<div class="flex items-center justify-between">' +
          '<div>' +
            '<div class="text-2xl font-bold text-slate-900 dark:text-white">' + esc(vocab.word) + '</div>' +
            '<div class="text-xs text-slate-400 font-mono mt-0.5">' + esc(vocab.pos || '') + ' ' + esc(vocab.phonetic || '') + '</div>' +
          '</div>' +
          '<button data-action="speak-word" data-word="' + esc(vocab.word) + '" class="px-3 py-2 rounded-xl bg-accent-50 text-accent-600 dark:bg-accent-900/30 dark:text-accent-300 text-xs font-semibold">🔊 听发音</button>' +
        '</div>' +
        '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1.5">' +
          '<div class="text-xs text-slate-400">核心释义</div>' +
          '<div class="text-sm font-medium text-slate-800 dark:text-slate-100">' + esc(vocab.meaning || '高分写作高频表达') + '</div>' +
        '</div>' +
        (vocab.usage ? '<div class="p-3.5 rounded-xl bg-brand-50/70 dark:bg-brand-900/20 space-y-1"><div class="text-xs text-brand-600 dark:text-brand-400 font-semibold">写作搭配与用法</div><div class="text-sm text-slate-700 dark:text-slate-200">' + esc(vocab.usage) + '</div></div>' : '') +
      '</div>';
    var footer =
      '<button data-action="close-modal" class="px-4 py-2 rounded-xl text-xs font-medium text-slate-500">关闭</button>' +
      '<button data-action="toggle-vocab-from-modal" data-word="' + esc(vocab.word) + '" data-essay-id="' + esc(essay ? essay.id : '') + '" class="px-4 py-2 rounded-xl text-xs font-semibold ' +
        (saved ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-brand-600 hover:bg-brand-700 text-white') +
      '">' + (saved ? '移出生词本' : '+ 加入生词本') + '</button>';
    return modalFrame('高频词汇精解', body, footer);
  }

  function renderEditEssayModal(essay) {
    var Store = EssayFlow.Store;
    var cats = EssayFlow.Data.CATEGORIES.filter(function (c) { return c.id !== 'all'; });
    var prog = Store.getProgress(essay.id);
    var groups = Store.getState().groups || [];

    var enText = (essay.paragraphs || []).map(function (p) {
      return (p.sentences || []).map(function (s) { return s.en || ''; }).join(' ');
    }).join('\n\n');
    var zhText = (essay.paragraphs || []).map(function (p) {
      return (p.sentences || []).map(function (s) { return s.zh || ''; }).join('');
    }).join('\n\n');
    var vocabText = (essay.vocabulary || []).map(function (v) {
      return v.word + ': ' + (v.meaning || '');
    }).join('\n');
    var tipsText = (essay.writingTips || []).join('\n');

    var catOpts = cats.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (essay.category === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>';
    }).join('');

    var groupChecks = groups.map(function (g) {
      var checked = (prog.groupIds || []).indexOf(g.id) >= 0;
      return '<label class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ' +
        (checked ? 'bg-brand-50 border-brand-300 text-brand-700 dark:bg-brand-900/30 dark:border-brand-700 dark:text-brand-300' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300') +
        '"><input type="checkbox" name="groupIds" value="' + esc(g.id) + '"' + (checked ? ' checked' : '') + ' class="accent-brand-600"/>' + esc(g.name) + '</label>';
    }).join('');

    var body =
      '<form id="form-edit-essay" data-essay-id="' + esc(essay.id) + '" class="space-y-3.5">' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">英文标题 *</label><input name="title" required value="' + esc(essay.title) + '" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">中文标题 *</label><input name="titleZh" required value="' + esc(essay.titleZh) + '" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">考试分类</label><select name="category" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">' + catOpts + '</select></div>' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">体裁/标签</label><input name="genre" value="' + esc(essay.genre || '') + '" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">分数/亮点标签</label><input name="scoreTag" value="' + esc(essay.scoreTag || '') + '" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
        '</div>' +
        (groups.length ? '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">所属分组</label><div class="flex flex-wrap gap-2">' + groupChecks + '</div></div>' : '') +
        '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">简介摘要</label><input name="summary" value="' + esc(essay.summary || '') + '" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"/></div>' +
        '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">英文正文 *（空行分段，系统自动按句拆解）</label><textarea name="enText" required rows="5" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm essay-en-text">' + esc(enText) + '</textarea></div>' +
        '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">中文译文（空行对应分段）</label><textarea name="zhText" rows="4" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">' + esc(zhText) + '</textarea></div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">重点词汇（每行 词: 释义）</label><textarea name="vocab" rows="3" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono">' + esc(vocabText) + '</textarea></div>' +
          '<div><label class="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">写作提分点评（每行一条）</label><textarea name="tips" rows="3" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">' + esc(tipsText) + '</textarea></div>' +
        '</div>' +
      '</form>';
    var footer =
      '<button data-action="close-modal" class="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800">取消</button>' +
      '<button type="submit" form="form-edit-essay" class="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white">保存修改</button>';
    return modalFrame('编辑范文', body, footer);
  }

  EssayFlow.Views = {
    renderNav: renderNav,
    renderLibrary: renderLibrary,
    renderStudy: renderStudy,
    renderDictation: renderDictation,
    renderVocab: renderVocab,
    renderStats: renderStats,
    renderImportModal: renderImportModal,
    renderEditEssayModal: renderEditEssayModal,
    renderGroupModal: renderGroupModal,
    renderDataModal: renderDataModal,
    renderVocabModal: renderVocabModal
  };
})(window);
