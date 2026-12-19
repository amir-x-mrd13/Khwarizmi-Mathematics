(function () {
  'use strict';
  const { $, $$, getState, saveState, getToday, todayKey, digits } = HarunApp;
  const state = getState();
  const bank = HarunBank.generateDailySet(todayKey());
  const FILTER_KEY = 'harunPracticeFilters_v1';

  let savedFilters = {};
  try { savedFilters = JSON.parse(localStorage.getItem(FILTER_KEY)) || {}; } catch (_) { savedFilters = {}; }

  let selectedChapter = savedFilters.chapter || 'all';
  let selectedDifficulty = savedFilters.difficulty || 'all';
  let selectedCount = Number(savedFilters.count) || 15;
  let selectedDuration = Number.isFinite(Number(savedFilters.duration)) ? Number(savedFilters.duration) : 10;
  let selectedTypes = Array.isArray(savedFilters.types) && savedFilters.types.length ? savedFilters.types : ['all'];

  const requestedChapter = (location.hash.match(/^#chapter-([1-4])$/) || [])[1];
  if (requestedChapter) selectedChapter = requestedChapter;

  function persistFilters() {
    const activeTypes = $$('input[name="qtype"]').filter(x => x.checked).map(x => x.value);
    try {
      localStorage.setItem(FILTER_KEY, JSON.stringify({
        chapter: selectedChapter,
        difficulty: selectedDifficulty,
        count: selectedCount,
        duration: selectedDuration,
        types: activeTypes.length ? activeTypes : ['all']
      }));
    } catch (_) {}
  }

  const chapterButtons = $$('.chapter-option');
  chapterButtons.forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.chapter === selectedChapter);
    btn.addEventListener('click', () => {
      chapterButtons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedChapter = btn.dataset.chapter;
      persistFilters();
    });
  });

  const diffButtons = $$('.difficulty-option');
  diffButtons.forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.difficulty === selectedDifficulty);
    btn.addEventListener('click', () => {
      diffButtons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedDifficulty = btn.dataset.difficulty;
      persistFilters();
    });
  });

  const countButtons = $$('#countSelect button');
  countButtons.forEach(btn => {
    btn.classList.toggle('selected', Number(btn.dataset.count) === selectedCount);
    btn.addEventListener('click', () => {
      countButtons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedCount = Number(btn.dataset.count);
      persistFilters();
    });
  });

  const durationButtons = $$('#durationSelect button');
  durationButtons.forEach(btn => {
    btn.classList.toggle('selected', Number(btn.dataset.duration) === selectedDuration);
    btn.addEventListener('click', () => {
      durationButtons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedDuration = Number(btn.dataset.duration);
      persistFilters();
    });
  });

  const types = $$('input[name="qtype"]');
  types.forEach(input => {
    input.checked = selectedTypes.includes(input.value);
    input.addEventListener('change', () => {
      if (input.value === 'all' && input.checked) types.forEach(x => { if (x !== input) x.checked = false; });
      else if (input.value !== 'all' && input.checked) { const all = types.find(x => x.value === 'all'); if (all) all.checked = false; }
      if (!types.some(x => x.checked)) { const all = types.find(x => x.value === 'all'); if (all) all.checked = true; }
      persistFilters();
    });
  });

  const dailyToggle = $('#dailyMode');
  if (new URLSearchParams(location.search).get('mode') === 'daily') {
    dailyToggle.checked = true;
    selectedCount = 60;
    countButtons.forEach(b => b.classList.toggle('selected', Number(b.dataset.count) === 60));
  }
  dailyToggle.addEventListener('change', () => {
    selectedCount = dailyToggle.checked ? 60 : 15;
    countButtons.forEach(b => b.classList.toggle('selected', Number(b.dataset.count) === selectedCount));
    persistFilters();
  });

  const daily = getToday(state), dailyCount = $('#dailyCount');
  if (dailyCount) dailyCount.textContent = digits(Math.max(0, 60 - (daily.used || []).length));

  $('#startPractice').addEventListener('click', () => {
    persistFilters();
    const dailyMode = dailyToggle.checked;
    let pool = bank.filter(q => (selectedChapter === 'all' || q.chapter === Number(selectedChapter)) && (selectedDifficulty === 'all' || q.difficulty === selectedDifficulty));
    const selectedTypeVals = types.filter(x => x.checked && x.value !== 'all').map(x => x.value);
    if (selectedTypeVals.length) pool = pool.filter(q => selectedTypeVals.includes(q.type));
    if (dailyMode) pool = pool.filter(q => !(daily.used || []).includes(q.id));
    if (!pool.length) {
      $('#setupHint').textContent = 'با این فیلترها سؤال تازه‌ای باقی نمانده است. انتخاب‌ها را تغییر بده.';
      $('#setupHint').classList.add('error-text');
      return;
    }
    const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const take = dailyMode ? Math.min(selectedCount, pool.length, 60 - (daily.used || []).length) : Math.min(selectedCount, pool.length);
    const questions = shuffle(pool).slice(0, take);

    function balancedPositions(count) {
      const positions = [0, 1, 2, 3];
      const base = Math.floor(count / 4), remainder = count % 4;
      const counts = [base, base, base, base];
      shuffle(positions).slice(0, remainder).forEach(i => counts[i]++);
      const result = [];
      let previous = -1;
      while (result.length < count) {
        let candidates = positions.filter(i => counts[i] > 0 && i !== previous);
        if (!candidates.length) candidates = positions.filter(i => counts[i] > 0);
        const maxLeft = Math.max(...candidates.map(i => counts[i]));
        candidates = candidates.filter(i => counts[i] === maxLeft);
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        result.push(chosen); counts[chosen]--; previous = chosen;
      }
      return result;
    }
    const targetPositions = balancedPositions(questions.length);
    const optionLayouts = questions.map((q, index) => {
      const correct = String(q.answer);
      const distractors = shuffle(q.options.filter(value => String(value) !== correct));
      const correctIndex = targetPositions[index];
      const options = [];
      let nextDistractor = 0;
      for (let i = 0; i < 4; i++) options.push(i === correctIndex ? correct : distractors[nextDistractor++]);
      return { questionId: q.id, options, correctIndex };
    });

    const durationSec = selectedDuration > 0 ? selectedDuration * 60 : 0;
    const session = {
      day: todayKey(),
      mode: dailyMode ? 'daily' : 'practice',
      questionIds: questions.map(q => q.id),
      optionLayouts,
      answers: [],
      startedAt: Date.now(),
      durationSec,
      deadlineAt: durationSec > 0 ? Date.now() + durationSec * 1000 : null
    };
    sessionStorage.setItem('harunActiveSession', JSON.stringify(session));
    location.href = 'quiz.html';
  });
})();
