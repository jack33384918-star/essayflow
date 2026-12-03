/* ==========================================================================
   墨韵写作 (EssayFlow) - 遮盖提示、填空生成与逐词比对批改引擎
   ========================================================================== */
(function (global) {
  'use strict';

  var EssayFlow = (global.EssayFlow = global.EssayFlow || {});

  var STOP_WORDS = {
    a: 1, an: 1, the: 1, is: 1, are: 1, was: 1, were: 1, am: 1, be: 1, been: 1,
    to: 1, of: 1, in: 1, on: 1, at: 1, for: 1, by: 1, with: 1, as: 1, from: 1,
    and: 1, or: 1, but: 1, if: 1, that: 1, this: 1, it: 1, its: 1, we: 1, our: 1,
    us: 1, you: 1, your: 1, they: 1, their: 1, i: 1, my: 1, can: 1, will: 1,
    may: 1, not: 1, no: 1, so: 1, has: 1, have: 1, had: 1, do: 1, does: 1
  };

  /**
   * 首字母提示模式：保留首字母与标点，其余字母替换为下划线
   */
  function toInitialsHint(sentence) {
    return String(sentence || '').replace(/[A-Za-z][A-Za-z'-]*/g, function (word) {
      if (word.length <= 2) return word;
      return word[0] + '_'.repeat(Math.min(word.length - 1, 7));
    });
  }

  /**
   * 规范化单个英文词用于判分
   */
  function normalizeWord(w) {
    return String(w || '')
      .toLowerCase()
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
      .replace(/[’‘]/g, "'");
  }

  /**
   * 为整篇范文生成填空题数据结构
   * mode: 'vocab' (重点词汇) | 'medium' (约30%实词) | 'hard' (约50%实词)
   */
  function buildClozeExercise(essay, mode) {
    var blanks = [];
    var blankIdx = 0;
    var vocabWords = {};

    (essay.vocabulary || []).forEach(function (v) {
      String(v.word || '')
        .toLowerCase()
        .split(/\s+/)
        .forEach(function (part) {
          var clean = normalizeWord(part);
          if (clean.length >= 3) vocabWords[clean] = true;
        });
    });

    var paragraphs = (essay.paragraphs || []).map(function (para) {
      var sentences = (para.sentences || []).map(function (sent) {
        var tokens = [];
        var regex = /([A-Za-z]+(?:[-'][A-Za-z]+)*)|([^A-Za-z]+)/g;
        var match;
        var wordOrder = 0;

        while ((match = regex.exec(sent.en || '')) !== null) {
          if (match[1]) {
            var rawWord = match[1];
            var lower = normalizeWord(rawWord);
            var isBlank = false;

            if (mode === 'vocab') {
              isBlank = !!vocabWords[lower];
            } else if (mode === 'medium') {
              isBlank = !STOP_WORDS[lower] && rawWord.length >= 4 && (vocabWords[lower] || wordOrder % 3 === 1);
            } else {
              isBlank = !STOP_WORDS[lower] && rawWord.length >= 3 && (vocabWords[lower] || wordOrder % 2 === 0);
            }

            wordOrder++;
            if (isBlank) {
              var id = 'blank_' + blankIdx++;
              blanks.push({
                id: id,
                answer: rawWord,
                normalized: lower,
                hint: rawWord[0] + '_'.repeat(Math.max(1, rawWord.length - 1)),
                sentenceId: sent.id
              });
              tokens.push({ type: 'blank', id: id, answer: rawWord, length: rawWord.length });
            } else {
              tokens.push({ type: 'text', value: rawWord });
            }
          } else if (match[2]) {
            tokens.push({ type: 'text', value: match[2] });
          }
        }
        return { id: sent.id, zh: sent.zh, en: sent.en, tokens: tokens };
      });
      return { role: para.role, roleZh: para.roleZh, sentences: sentences };
    });

    // 若 vocab 模式下没有命中足够空位，自动兜底抽 25% 长实词
    if (blanks.length < 3 && mode === 'vocab') {
      return buildClozeExercise(essay, 'medium');
    }

    return {
      mode: mode,
      blanks: blanks,
      paragraphs: paragraphs
    };
  }

  /**
   * 批改填空默写结果
   */
  function gradeCloze(exercise, userAnswers) {
    var results = {};
    var correctCount = 0;
    var wrongWords = [];

    exercise.blanks.forEach(function (b) {
      var rawInput = (userAnswers && userAnswers[b.id]) || '';
      var isCorrect = normalizeWord(rawInput) === b.normalized;
      if (isCorrect) {
        correctCount++;
      } else {
        wrongWords.push(b.answer);
      }
      results[b.id] = {
        correct: isCorrect,
        expected: b.answer,
        actual: rawInput.trim()
      };
    });

    var total = exercise.blanks.length || 1;
    var accuracy = Math.round((correctCount / total) * 100);
    return {
      results: results,
      correctCount: correctCount,
      totalCount: exercise.blanks.length,
      accuracy: accuracy,
      wrongWords: Array.from(new Set(wrongWords))
    };
  }

  /**
   * 逐词 LCS Diff 比对（用于盲打默写判分）
   */
  function diffTexts(expectedText, actualText) {
    var expTokens = (expectedText || '').match(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g) || [];
    var actTokens = (actualText || '').match(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g) || [];

    var m = expTokens.length;
    var n = actTokens.length;
    var dp = [];
    for (var i = 0; i <= m; i++) {
      dp[i] = new Array(n + 1).fill(0);
    }

    for (var r = 1; r <= m; r++) {
      var eNorm = normalizeWord(expTokens[r - 1]);
      for (var c = 1; c <= n; c++) {
        if (eNorm === normalizeWord(actTokens[c - 1])) {
          dp[r][c] = dp[r - 1][c - 1] + 1;
        } else {
          dp[r][c] = Math.max(dp[r - 1][c], dp[r][c - 1]);
        }
      }
    }

    var diff = [];
    var ri = m;
    var ci = n;
    while (ri > 0 || ci > 0) {
      if (ri > 0 && ci > 0 && normalizeWord(expTokens[ri - 1]) === normalizeWord(actTokens[ci - 1])) {
        diff.push({ type: 'match', word: expTokens[ri - 1] });
        ri--;
        ci--;
      } else if (ci > 0 && (ri === 0 || dp[ri][ci - 1] >= dp[ri - 1][ci])) {
        diff.push({ type: 'extra', word: actTokens[ci - 1] });
        ci--;
      } else {
        diff.push({ type: 'missing', word: expTokens[ri - 1] });
        ri--;
      }
    }
    diff.reverse();

    var matchedCount = dp[m][n];
    var wrongWords = diff.filter(function (d) { return d.type === 'missing'; }).map(function (d) { return d.word; });
    var denom = Math.max(m, n, 1);
    var accuracy = m === 0 ? 0 : Math.round((matchedCount / denom) * 100);

    return {
      diff: diff,
      matchedCount: matchedCount,
      expectedCount: m,
      actualCount: n,
      accuracy: accuracy,
      wrongWords: Array.from(new Set(wrongWords))
    };
  }

  /**
   * 自定义导入作文文本解析：按空行分段，按句末标点分句
   */
  function parseImportedText(enText, zhText) {
    var enParas = String(enText || '')
      .replace(/\r\n/g, '\n')
      .split(/\n\s*\n/)
      .map(function (p) { return p.trim(); })
      .filter(Boolean);

    var zhParas = String(zhText || '')
      .replace(/\r\n/g, '\n')
      .split(/\n\s*\n/)
      .map(function (p) { return p.trim(); })
      .filter(Boolean);

    var sentCounter = 1;
    var roleNames = ['Introduction', 'Body 1', 'Body 2', 'Body 3', 'Conclusion'];

    return enParas.map(function (pText, pIdx) {
      var enSents = pText
        .replace(/\n+/g, ' ')
        .match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [pText];

      var zhParaText = zhParas[pIdx] || '';
      var zhSents = zhParaText
        ? (zhParaText.replace(/\n+/g, ' ').match(/[^。！？]+[。！？]+|[^。！？]+$/g) || [zhParaText])
        : [];

      var sentences = enSents
        .map(function (s) { return s.trim(); })
        .filter(Boolean)
        .map(function (en, sIdx) {
          return {
            id: 'cs' + sentCounter++,
            en: en,
            zh: (zhSents[sIdx] || '').trim()
          };
        });

      var role = pIdx === enParas.length - 1 && enParas.length > 1
        ? 'Conclusion'
        : (roleNames[pIdx] || ('Paragraph ' + (pIdx + 1)));

      return {
        role: role,
        roleZh: '第 ' + (pIdx + 1) + ' 段',
        sentences: sentences
      };
    });
  }

  EssayFlow.Dictation = {
    toInitialsHint: toInitialsHint,
    normalizeWord: normalizeWord,
    buildClozeExercise: buildClozeExercise,
    gradeCloze: gradeCloze,
    diffTexts: diffTexts,
    parseImportedText: parseImportedText
  };
})(window);
