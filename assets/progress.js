(function () {
  'use strict';
  const { $, getState, saveState, todayKey, digits, STORAGE } = HarunApp;
  const state = getState();
  const allDays = Object.values(state.days || {});
  const answered = allDays.reduce((s, d) => s + (d.answered || 0), 0);
  const correct = allDays.reduce((s, d) => s + (d.correct || 0), 0);
  $('#progressPoints').textContent = digits(state.points || 0);
  $('#progressAnswered').textContent = digits(answered);
  $('#progressCorrect').textContent = digits(correct);
  $('#progressAccuracy').textContent = `${digits(answered ? Math.round(correct / answered * 100) : 0)}٪`;
  const titles = { 1: 'عددهای صحیح و گویا', 2: 'عددهای اول', 3: 'چندضلعی‌ها', 4: 'جبر و معادله' };
  const mastery = $('#masteryList');
  for (let i = 1; i <= 4; i++) {
    const d = (state.chapterStats || {})[i] || { answered: 0, correct: 0 };
    const pct = d.answered ? Math.round(d.correct / d.answered * 100) : 0;
    const row = document.createElement('div'); row.className = 'mastery-row';
    const top = document.createElement('div'); top.className = 'mastery-top';
    const name = document.createElement('b'); name.textContent = `فصل ${digits(i)} · ${titles[i]}`;
    const value = document.createElement('span'); value.textContent = d.answered ? `${digits(pct)}٪ · ${digits(d.correct)}/${digits(d.answered)}` : 'هنوز تمرینی ثبت نشده';
    top.append(name, value);
    const bar = document.createElement('div'); bar.className = 'mastery-track'; const fill = document.createElement('span'); fill.style.width = `${pct}%`; bar.appendChild(fill);
    row.append(top, bar); mastery.appendChild(row);
  }
  const chart = $('#weekChart');
  const labels = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  const now = new Date();
  const dayKeys = [];
  for (let i = 6; i >= 0; i--) { const dt = new Date(now); dt.setDate(dt.getDate() - i); dayKeys.push(HarunBank.getLocalDayKey(dt)); }
  const max = Math.max(5, ...dayKeys.map(k => ((state.days || {})[k] || {}).answered || 0));
  dayKeys.forEach((key, idx) => {
    const d = (state.days || {})[key] || { answered: 0 };
    const col = document.createElement('div'); col.className = 'chart-col';
    const bar = document.createElement('div'); bar.className = 'chart-bar-wrap';
    const fill = document.createElement('span'); fill.style.height = `${d.answered ? Math.max(5, (d.answered / max) * 100) : 3}%`; bar.appendChild(fill);
    const amount = document.createElement('small'); amount.textContent = digits(d.answered || 0);
    const label = document.createElement('b'); label.textContent = labels[new Date(key + 'T12:00:00').getDay() === 6 ? 0 : (new Date(key + 'T12:00:00').getDay() + 1) % 7];
    col.append(bar, amount, label); chart.appendChild(col);
  });
  $('#resetProgress').addEventListener('click', () => {
    if (!confirm('آمار پیشرفت و امتیازهای ذخیره‌شده پاک شوند؟ این کار قابل بازگشت نیست.')) return;
    localStorage.removeItem(STORAGE); location.reload();
  });
})();
