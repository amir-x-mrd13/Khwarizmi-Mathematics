(function () {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const STORAGE = 'harunAcademy_v1';
  function getState() {
    try { return JSON.parse(localStorage.getItem(STORAGE)) || {}; } catch (_) { return {}; }
  }
  function saveState(state) { try { localStorage.setItem(STORAGE, JSON.stringify(state)); } catch (_) {} }
  function todayKey() { return window.HarunBank ? HarunBank.getLocalDayKey() : new Date().toISOString().slice(0, 10); }
  function digits(s) { return String(s).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]); }
  function getToday(state = getState()) {
    const key = todayKey();
    if (!state.days) state.days = {};
    if (!state.days[key]) state.days[key] = { answered: 0, correct: 0, points: 0, used: [], sessions: 0 };
    return state.days[key];
  }
  function updateHome() {
    const state = getState(), today = getToday(state);
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    set('statSolved', `${digits(today.answered)} / ${digits(60)}`);
    set('statAccuracy', `${digits(today.answered ? Math.round(today.correct / today.answered * 100) : 0)}٪`);
    set('statPoints', digits(state.points || 0));
    set('statStreak', `${digits(state.streak || 0)} روز`);
    const track = document.getElementById('statTrack'); if (track) track.style.width = `${Math.min(100, today.answered / 60 * 100)}%`;
    const dc = document.getElementById('dailyCount'); if (dc) dc.textContent = digits(Math.max(0, 60 - (today.used || []).length));
    saveState(state);
  }
  // Theme preference is shared by every page and kept on this device.
  const THEME_KEY = 'harunTheme';
  function readTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (_) { return 'light'; }
  }
  function applyTheme(theme) {
    const selected = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', selected);
    const themeMeta = document.querySelector('meta[name=\"theme-color\"]');
    if (themeMeta) themeMeta.setAttribute('content', selected === 'dark' ? '#0b1423' : '#101d35');
    const button = document.getElementById('themeToggle');
    if (button) {
      const dark = selected === 'dark';
      button.setAttribute('aria-label', dark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک');
      button.setAttribute('aria-pressed', dark ? 'true' : 'false');
      button.title = dark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک';
      button.innerHTML = `<span class=\"theme-icon\" aria-hidden=\"true\">${dark ? '☀' : '☾'}</span><span class=\"theme-label\">${dark ? 'حالت روشن' : 'حالت تاریک'}</span>`;
    }
  }
  const header = document.querySelector('.topbar, .quiz-top');
  if (header && !document.getElementById('themeToggle')) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'themeToggle';
    toggle.className = 'theme-toggle';
    toggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
      applyTheme(next);
    });
    const brand = header.querySelector('.brand');
    if (brand) brand.insertAdjacentElement('afterend', toggle);
    else header.appendChild(toggle);
  }
  applyTheme(readTheme());

  const mobile = document.getElementById('mobileMenu');
  if (mobile) mobile.addEventListener('click', () => { const side = document.getElementById('sidebar'); if (side) side.classList.toggle('open'); });
  if (document.body.dataset.page === 'home') updateHome();
  window.HarunApp = { $, $$, getState, saveState, getToday, todayKey, digits, updateHome, STORAGE };
})();



/* ===== Mobile Drawer Backdrop & Smooth UX Enhancement ===== */
document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.querySelector('.sidebar');
  const menuBtn = document.querySelector('.mobile-menu');
  if (sidebar && menuBtn) {
    let backdrop = document.querySelector('.drawer-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'drawer-backdrop';
      document.body.appendChild(backdrop);
    }
    const syncBackdrop = () => {
      if (sidebar.classList.contains('open')) {
        backdrop.classList.add('show');
      } else {
        backdrop.classList.remove('show');
      }
    };
    const observer = new MutationObserver(syncBackdrop);
    observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
    backdrop.addEventListener('click', () => {
      sidebar.classList.remove('open');
      syncBackdrop();
    });
  }
});
