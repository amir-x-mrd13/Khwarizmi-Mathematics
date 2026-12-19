(function () {
  'use strict';
  const { $, getState, saveState, getToday, todayKey, digits, STORAGE } = HarunApp;
  let session;
  try { session = JSON.parse(sessionStorage.getItem('harunActiveSession')); } catch (_) { session = null; }
  if (!session || !Array.isArray(session.questionIds) || !session.questionIds.length) { location.replace('practice.html'); return; }
  const bank = HarunBank.generateDailySet(session.day);
  const layouts = new Map((session.optionLayouts || []).map(item => [item.questionId, item]));
  const questions = session.questionIds.map(id => {
    const question = bank.find(q => q.id === id);
    if (!question) return null;
    const layout = layouts.get(id);
    return layout ? { ...question, options: layout.options.slice(), correctIndex: layout.correctIndex } : question;
  }).filter(Boolean);
  if (!questions.length) { location.replace('practice.html'); return; }

  let index = 0, chosen = null, currentAnswered = false, finished = false, timerInterval = null;
  const optionNames = ['۱', '۲', '۳', '۴'];

  // Subtle WebAudio sound effects (option 2)
  let muted = false;
  try { muted = localStorage.getItem('harunSoundMuted') === '1'; } catch (_) {}
  function playTone(kind) {
    if (muted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      if (kind === 'correct') { osc.frequency.setValueAtTime(587, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14); gain.gain.setValueAtTime(0.06, ctx.currentTime); }
      else if (kind === 'wrong') { osc.frequency.setValueAtTime(260, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(175, ctx.currentTime + 0.16); gain.gain.setValueAtTime(0.05, ctx.currentTime); }
      else { osc.frequency.setValueAtTime(520, ctx.currentTime); gain.gain.setValueAtTime(0.035, ctx.currentTime); }
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      osc.start(); osc.stop(ctx.currentTime + 0.19);
    } catch (_) {}
  }

  // Add subtle mute button to quiz-top-meta
  const metaEl = $('.quiz-top-meta');
  if (metaEl && !$('#soundToggle')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'soundToggle';
    btn.className = 'sound-toggle';
    btn.textContent = muted ? '🔇 بی‌صدا' : '🔊 صدا';
    btn.addEventListener('click', () => {
      muted = !muted;
      try { localStorage.setItem('harunSoundMuted', muted ? '1' : '0'); } catch (_) {}
      btn.textContent = muted ? '🔇 بی‌صدا' : '🔊 صدا';
    });
    metaEl.insertBefore(btn, $('#exitQuiz'));
  }

  function formatSec(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${digits(String(m).padStart(2, '0'))}:${digits(String(rem).padStart(2, '0'))}`;
  }

  function startTimer() {
    const timerEl = $('#quizTimer');
    if (!session.deadlineAt || !timerEl) return;
    timerEl.hidden = false;
    function tick() {
      const leftSec = Math.ceil((session.deadlineAt - Date.now()) / 1000);
      timerEl.textContent = `⏱ ${formatSec(leftSec)}`;
      timerEl.classList.toggle('warning', leftSec <= 60 && leftSec > 15);
      timerEl.classList.toggle('danger', leftSec <= 15);
      if (leftSec <= 0) {
        clearInterval(timerInterval);
        finish(true);
      }
    }
    tick();
    timerInterval = setInterval(tick, 500);
  }

  function render() {
    const q = questions[index]; chosen = null; currentAnswered = false;
    $('#questionCounter').textContent = `سؤال ${digits(index + 1)} از ${digits(questions.length)}`;
    $('#quizProgress').style.width = `${(index / questions.length) * 100}%`;
    $('#quizChapter').textContent = `فصل ${digits(q.chapter)} · ${q.chapterName}`;
    $('#quizDifficulty').textContent = q.difficultyName;
    $('#quizDifficulty').className = `quiz-difficulty diff-${q.difficulty}`;
    $('#questionType').textContent = q.typeName;
    $('#questionSkill').textContent = q.skill;
    $('#questionPoints').textContent = `${digits({ easy: 10, medium: 20, hard: 30 }[q.difficulty])} امتیاز`;
    $('#questionText').textContent = q.prompt;
    $('#answerFeedback').hidden = true; $('#answerFeedback').innerHTML = '';
    $('#nextQuestion').disabled = true;
    $('#nextQuestion').textContent = index === questions.length - 1 ? 'دیدن نتیجه' : 'سؤال بعدی ←';
    const grid = $('#optionsGrid'); grid.innerHTML = '';
    q.options.forEach((value, i) => {
      const button = document.createElement('button'); button.className = 'answer-option'; button.type = 'button';
      const label = document.createElement('span'); label.className = 'option-letter'; label.textContent = optionNames[i];
      const text = document.createElement('span'); text.className = 'option-value'; text.textContent = value;
      button.append(label, text); button.addEventListener('click', () => choose(i)); grid.appendChild(button);
    });
    $('#skipQuestion').disabled = false;
  }

  function choose(i) {
    if (currentAnswered || finished) return;
    currentAnswered = true; chosen = i;
    const q = questions[index], buttons = Array.from($('#optionsGrid').children), correct = i === q.correctIndex;
    playTone(correct ? 'correct' : 'wrong');
    buttons.forEach((btn, j) => { btn.disabled = true; if (j === q.correctIndex) btn.classList.add('correct'); if (j === i && !correct) btn.classList.add('incorrect'); });
    const feedback = $('#answerFeedback'); feedback.hidden = false; feedback.className = `answer-feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`;
    const title = document.createElement('b'); title.textContent = correct ? 'آفرین! پاسخ درست است.' : `پاسخ درست: ${q.answer}`;
    const explanation = document.createElement('p'); explanation.textContent = q.explanation; feedback.append(title, explanation);
    const earned = correct ? { easy: 10, medium: 20, hard: 30 }[q.difficulty] : 0;
    session.answers[index] = { questionId: q.id, chosen: q.options[i], correct, earned };
    $('#nextQuestion').disabled = false; $('#skipQuestion').disabled = true;
  }

  function skip() {
    if (finished) return;
    playTone('tick');
    if (!currentAnswered) session.answers[index] = { questionId: questions[index].id, chosen: null, correct: false, earned: 0, skipped: true };
    advance();
  }

  function advance() {
    if (finished) return;
    if (index >= questions.length - 1) finish(false); else { index++; render(); }
  }

  function finish(timedOut) {
    if (finished) return;
    finished = true;
    if (timerInterval) clearInterval(timerInterval);
    const answers = questions.map((q, i) => session.answers[i] || { questionId: q.id, chosen: null, correct: false, earned: 0, skipped: true });
    const correctCount = answers.filter(a => a.correct).length;
    const wrongCount = answers.filter(a => !a.correct && !a.skipped).length;
    const points = answers.reduce((sum, a) => sum + (a.earned || 0), 0);
    const state = getState(); if (!state.days) state.days = {};
    if (!state.days[session.day]) state.days[session.day] = { answered: 0, correct: 0, points: 0, used: [], sessions: 0 };
    const daily = state.days[session.day];
    if (session.mode === 'daily') {
      const newlyUsed = questions.filter(q => !(daily.used || []).includes(q.id));
      const newAnswers = newlyUsed.map(q => answers[questions.indexOf(q)]).filter(a => a && !a.skipped);
      daily.answered = Math.min(60, (daily.answered || 0) + newAnswers.length);
      daily.correct = (daily.correct || 0) + newAnswers.filter(a => a.correct).length;
      daily.points = (daily.points || 0) + newAnswers.reduce((sum, a) => sum + (a.earned || 0), 0);
      daily.used = Array.from(new Set([...(daily.used || []), ...questions.map(q => q.id)]));
      daily.sessions = (daily.sessions || 0) + 1;
    }
    state.points = (state.points || 0) + points;
    if (!state.chapterStats) state.chapterStats = {};
    questions.forEach((q, i) => {
      const a = answers[i]; if (!state.chapterStats[q.chapter]) state.chapterStats[q.chapter] = { answered: 0, correct: 0 };
      if (!a.skipped) { state.chapterStats[q.chapter].answered++; if (a.correct) state.chapterStats[q.chapter].correct++; }
    });
    if (!state.history) state.history = [];
    state.history.unshift({ day: session.day, date: Date.now(), total: questions.length, correct: correctCount, wrong: wrongCount, points, mode: session.mode, timedOut: Boolean(timedOut) });
    state.history = state.history.slice(0, 30);
    const lastDate = state.lastPracticeDay;
    if (lastDate !== session.day) {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1); const yKey = HarunBank.getLocalDayKey(yesterday);
      state.streak = lastDate === yKey ? (state.streak || 0) + 1 : 1;
      state.lastPracticeDay = session.day;
    }
    saveState(state);
    const review = questions.map((q, i) => ({ q, a: answers[i] }));
    sessionStorage.setItem('harunLastResult', JSON.stringify({
      total: questions.length, correct: correctCount, wrong: wrongCount, points,
      mode: session.mode, timedOut: Boolean(timedOut), review, day: session.day
    }));
    sessionStorage.removeItem('harunActiveSession');
    location.href = 'result.html';
  }

  $('#nextQuestion').addEventListener('click', advance);
  $('#skipQuestion').addEventListener('click', skip);
  $('#quizModeLabel').textContent = session.mode === 'daily' ? 'چالش روزانه' : 'تمرین هدفمند';
  render();
  startTimer();
})();
