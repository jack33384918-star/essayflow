/* ==========================================================================
   墨韵写作 (EssayFlow) - 英语语音朗读引擎 (Web Speech API)
   支持：英音/美音切换、语速调节、单句点读、全文连读高亮、单句循环
   ========================================================================== */
(function (global) {
  'use strict';

  var EssayFlow = (global.EssayFlow = global.EssayFlow || {});
  var synth = global.speechSynthesis || null;

  var voices = [];
  var isPlaying = false;
  var currentSentenceId = null;
  var queue = [];
  var queueIdx = 0;
  var loopSingle = false;
  var activeConfig = {
    lang: 'en-US',
    rate: 0.95,
    onSentenceStart: null,
    onStateChange: null
  };

  function isSupported() {
    return !!(synth && typeof global.SpeechSynthesisUtterance === 'function');
  }

  function loadVoices() {
    if (!synth) return [];
    voices = synth.getVoices() || [];
    return voices;
  }

  if (synth && typeof synth.onvoiceschanged !== 'undefined') {
    synth.onvoiceschanged = loadVoices;
  }
  loadVoices();

  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    var target = (lang || 'en-US').toLowerCase();
    var exact = voices.find(function (v) {
      return v.lang && v.lang.toLowerCase() === target && /natural|google|microsoft|samantha|daniel|aria|jenny/i.test(v.name);
    });
    if (exact) return exact;
    var matchLang = voices.find(function (v) {
      return v.lang && v.lang.toLowerCase() === target;
    });
    if (matchLang) return matchLang;
    var prefix = target.split('-')[0];
    return voices.find(function (v) {
      return v.lang && v.lang.toLowerCase().indexOf(prefix) === 0;
    }) || null;
  }

  function emitState() {
    if (typeof activeConfig.onStateChange === 'function') {
      activeConfig.onStateChange({
        isPlaying: isPlaying,
        currentSentenceId: currentSentenceId,
        loopSingle: loopSingle
      });
    }
  }

  function stop() {
    isPlaying = false;
    currentSentenceId = null;
    queue = [];
    queueIdx = 0;
    if (synth) {
      try { synth.cancel(); } catch (e) {}
    }
    emitState();
  }

  function speakCurrentQueueItem() {
    if (!isSupported() || !isPlaying || queueIdx >= queue.length) {
      isPlaying = false;
      currentSentenceId = null;
      emitState();
      return;
    }

    var item = queue[queueIdx];
    currentSentenceId = item.id || null;
    if (typeof activeConfig.onSentenceStart === 'function') {
      activeConfig.onSentenceStart(currentSentenceId);
    }
    emitState();

    var utter = new global.SpeechSynthesisUtterance(item.text);
    utter.lang = activeConfig.lang || 'en-US';
    utter.rate = activeConfig.rate || 0.95;
    var chosen = pickVoice(utter.lang);
    if (chosen) utter.voice = chosen;

    utter.onend = function () {
      if (!isPlaying) return;
      if (loopSingle && queue.length === 1) {
        speakCurrentQueueItem();
        return;
      }
      queueIdx++;
      if (queueIdx < queue.length) {
        speakCurrentQueueItem();
      } else {
        isPlaying = false;
        currentSentenceId = null;
        if (typeof activeConfig.onSentenceStart === 'function') {
          activeConfig.onSentenceStart(null);
        }
        emitState();
      }
    };

    utter.onerror = function (ev) {
      if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
      isPlaying = false;
      currentSentenceId = null;
      emitState();
    };

    try {
      synth.cancel();
      synth.speak(utter);
    } catch (e) {
      isPlaying = false;
      emitState();
    }
  }

  function speakWord(text, lang) {
    if (!isSupported() || !text) return false;
    stop();
    var utter = new global.SpeechSynthesisUtterance(text);
    utter.lang = lang || activeConfig.lang || 'en-US';
    utter.rate = 0.92;
    var chosen = pickVoice(utter.lang);
    if (chosen) utter.voice = chosen;
    try {
      synth.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }

  function playSentences(items, options) {
    if (!isSupported()) return false;
    stop();
    if (!items || !items.length) return false;
    activeConfig = Object.assign({}, activeConfig, options || {});
    queue = items.slice();
    queueIdx = 0;
    isPlaying = true;
    speakCurrentQueueItem();
    return true;
  }

  function setLoopSingle(flag) {
    loopSingle = !!flag;
    emitState();
  }

  function configure(options) {
    activeConfig = Object.assign({}, activeConfig, options || {});
  }

  function getStatus() {
    return {
      supported: isSupported(),
      isPlaying: isPlaying,
      currentSentenceId: currentSentenceId,
      loopSingle: loopSingle,
      lang: activeConfig.lang,
      rate: activeConfig.rate
    };
  }

  EssayFlow.TTS = {
    isSupported: isSupported,
    speakWord: speakWord,
    playSentences: playSentences,
    stop: stop,
    setLoopSingle: setLoopSingle,
    configure: configure,
    getStatus: getStatus
  };
})(window);
