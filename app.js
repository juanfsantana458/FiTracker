/* =========================================================
   APW — Progressive Overload Tracker
   ========================================================= */
(function () {
'use strict';

/* ---------- Constants ---------- */
const APP_VERSION = '1.0.0';
const STORE_KEY   = 'apw.state.v1';

const DAY_COLORS = [
  '#C8FF4D', '#5B8CFF', '#FF9F43', '#A78BFA', '#FF6B6B', '#34D399', '#F472B6', '#FFD166'
];

const MUSCLES = [
  'Chest','Back','Shoulders','Biceps','Triceps','Quads',
  'Hamstrings','Glutes','Calves','Abs','Forearms','Traps','Cardio'
];

const ICONS = {
  today: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18M9 2v4M15 2v4"/></svg>',
  train: '<svg viewBox="0 0 24 24"><path d="M4 9v6M20 9v6M8 6v12M16 6v12M8 12h8"/></svg>',
  progress: '<svg viewBox="0 0 24 24"><path d="M4 18l5-6 4 3 6-9"/></svg>',
  history: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="7" cy="18" r="2" fill="currentColor" stroke="none"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg>'
};

/* ---------- Utilities ---------- */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, m => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[m]));

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const fmtW = (n) => {
  if (!n) return '0';
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
};

const fmtK = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000)    return (n / 1000).toFixed(1) + 'k';
  return String(Math.round(n));
};

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

const parseISO = (s) => {
  const [y,m,d] = s.split('-').map(Number);
  return new Date(y, m-1, d);
};

const isoFrom = (d) => {
  const p = new Date(d);
  return `${p.getFullYear()}-${String(p.getMonth()+1).padStart(2,'0')}-${String(p.getDate()).padStart(2,'0')}`;
};

const addDays = (iso, n) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return isoFrom(d);
};

const daysAgo = (iso, n) => addDays(iso, -n);

const weekKey = (isoDate) => {
  const d = parseISO(isoDate);
  const ws = state.settings.weekStart || 1; // 0=Sun,1=Mon
  const diff = (d.getDay() - ws + 7) % 7;
  d.setDate(d.getDate() - diff);
  return isoFrom(d);
};

const dateLabel = (iso) => {
  const today = todayISO();
  if (iso === today) return 'Today';
  if (iso === addDays(today, -1)) return 'Yesterday';
  const d = parseISO(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const durationLabel = (start, end) => {
  if (!start || !end) return '—';
  const ms = end - start;
  const m = Math.floor(ms / 60000);
  if (m < 60) return m + 'm';
  return Math.floor(m/60) + 'h ' + (m%60) + 'm';
};

const relTime = (iso) => {
  if (!iso) return '—';
  const d = parseISO(iso);
  const today = parseISO(todayISO());
  const diff = Math.floor((today - d) / 86400000);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return diff + ' days ago';
  if (diff < 30) return Math.floor(diff/7) + 'w ago';
  return Math.floor(diff/30) + 'mo ago';
};

/* ---------- Haptics / Audio ---------- */
let audioCtx = null;

function playTone(freq = 880, dur = 0.06, type = 'sine') {
  if (!state.settings.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.08, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* silent */ }
}

function haptic(kind) {
  if (!state.settings.haptics) return;
  if (navigator.vibrate) {
    navigator.vibrate(kind === 'success' ? 20 : kind === 'warn' ? [10,40,10] : 10);
  }
}

/* ---------- State ---------- */
const DEFAULT_SETTINGS = {
  unit: 'kg',
  restDefault: 90,
  weekStart: 1,
  autoPrefill: true,
  haptics: true,
  sound: false,
  bodyweight: null,
  showRest: true
};

function makeDay(name, color) {
  return { id: uid(), name, color: color || DAY_COLORS[0], exercises: [] };
}

function makeExercise(name, muscle, targetSets = 3) {
  return {
    id: uid(), name, muscle,
    targetSets, restSec: 90, notes: ''
  };
}

function makeSet(weight = 0, reps = 8) {
  return {
    id: uid(),
    weight: weight || 0,
    reps: reps || 0,
    failedReps: 0,
    rpe: null,
    repStates: [],
    done: false
  };
}

function seedState() {
  const push = makeDay('Push', DAY_COLORS[0]);
  push.exercises = [
    makeExercise('Barbell Bench Press', 'Chest', 4),
    makeExercise('Overhead Press', 'Shoulders', 3),
    makeExercise('Incline Dumbbell Press', 'Chest', 3),
    makeExercise('Lateral Raise', 'Shoulders', 4),
    makeExercise('Cable Fly', 'Chest', 3),
    makeExercise('Triceps Pushdown', 'Triceps', 3)
  ];

  const pull = makeDay('Pull', DAY_COLORS[1]);
  pull.exercises = [
    makeExercise('Deadlift', 'Back', 3),
    makeExercise('Pull-ups', 'Back', 3),
    makeExercise('Barbell Row', 'Back', 3),
    makeExercise('Lat Pulldown', 'Back', 3),
    makeExercise('Barbell Curl', 'Biceps', 3),
    makeExercise('Face Pull', 'Shoulders', 3)
  ];

  const legs = makeDay('Legs', DAY_COLORS[2]);
  legs.exercises = [
    makeExercise('Barbell Squat', 'Quads', 4),
    makeExercise('Romanian Deadlift', 'Hamstrings', 3),
    makeExercise('Leg Press', 'Quads', 3),
    makeExercise('Leg Curl', 'Hamstrings', 3),
    makeExercise('Calf Raise', 'Calves', 4),
    makeExercise('Hanging Leg Raise', 'Abs', 3)
  ];

  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    days: [push, pull, legs],
    sessions: [],
    activeSessionId: null
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === 1) return migrate(s);
    }
  } catch (e) { /* corrupt */ }
  return seedState();
}

function migrate(s) {
  // ensure fields
  s.settings = { ...DEFAULT_SETTINGS, ...(s.settings || {}) };
  s.days     = s.days || [];
  s.sessions = s.sessions || [];
  s.activeSessionId = s.activeSessionId || null;
  s.days.forEach(d => {
    d.exercises = d.exercises || [];
    d.exercises.forEach(ex => {
      if (ex.targetSets == null) ex.targetSets = 3;
      if (ex.restSec == null)    ex.restSec = 90;
      if (ex.notes == null)      ex.notes = '';
    });
  });
  s.sessions.forEach(sess => {
    sess.entries = sess.entries || [];
    sess.entries.forEach(e => {
      e.sets = e.sets || [];
      e.sets.forEach(set => {
        if (set.repStates == null) set.repStates = [];
        if (set.failedReps == null) set.failedReps = 0;
        if (set.rpe == null) set.rpe = null;
      });
    });
  });
  return s;
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    toast('Storage full — export your data!', 'bad');
  }
}

/* ---------- Engine ---------- */
const UNIT = { kg: { step: 2.5, label: 'kg' }, lb: { step: 5, label: 'lb' } };

function e1RM(w, reps) {
  if (!w || reps <= 0) return 0;
  if (reps === 1) return w;
  return w * (1 + reps / 30);
}

function setVolume(s) {
  return s.weight > 0 && s.reps > 0 ? s.weight * s.reps : 0;
}

function sessionVolume(sess) {
  return sess.entries.reduce((acc, e) =>
    acc + e.sets.reduce((a, s) => a + setVolume(s), 0), 0);
}

function sessionSets(sess) {
  return sess.entries.reduce((acc, e) => acc + e.sets.length, 0);
}

function sessionCompletedSets(sess) {
  return sess.entries.reduce((acc, e) => acc + e.sets.filter(s => s.done).length, 0);
}

function matchExercise(a, b) {
  return a.id === b.id || (a.name === b.name && a.muscle === b.muscle);
}

function findExerciseDef(id, name) {
  for (const d of state.days) {
    for (const ex of d.exercises) {
      if (id ? ex.id === id : ex.name === name) return ex;
    }
  }
  return null;
}

function getExerciseHistory(exId, exName, excludeSessionId) {
  const results = [];
  for (const sess of state.sessions) {
    if (excludeSessionId && sess.id === excludeSessionId) continue;
    for (const e of sess.entries) {
      if (e.exerciseId === exId || e.name === exName) {
        const doneSets = e.sets.filter(s => s.done && s.weight > 0 && s.reps > 0);
        if (!doneSets.length) continue;
        const bestE1RM = Math.max(...doneSets.map(s => e1RM(s.weight, s.reps)));
        const bestSet = doneSets.reduce((a, b) => e1RM(a.weight,a.reps) >= e1RM(b.weight,b.reps) ? a : b);
        const vol = doneSets.reduce((a, s) => a + setVolume(s), 0);
        results.push({
          sessionId: sess.id,
          date: sess.date,
          volume: vol,
          bestE1RM,
          bestSet,
          setCount: doneSets.length
        });
      }
    }
  }
  results.sort((a, b) => a.date.localeCompare(b.date));
  return results;
}

function getLastPerformance(exId, exName) {
  const hist = getExerciseHistory(exId, exName, null);
  return hist.length ? hist[hist.length - 1] : null;
}

function allTimePR(exId, exName) {
  const hist = getExerciseHistory(exId, exName, null);
  let pr = null;
  for (const h of hist) {
    if (!pr || h.bestE1RM > pr.bestE1RM) {
      pr = h;
    }
  }
  return pr;
}

function suggestWeight(exId, exName) {
  const last = getLastPerformance(exId, exName);
  if (!last) return null;

  const unit = state.settings.unit;
  const step = UNIT[unit].step;

  // Find previous session (the one with the last perf)
  const prevSess = state.sessions.find(s => s.id === last.sessionId);
  if (!prevSess) return null;

  const allDone = prevSess.entries
    .find(e => e.exerciseId === exId || e.name === exName)
    ?.sets.filter(s => s.done).length;

  const totalSets = prevSess.entries
    .find(e => e.exerciseId === exId || e.name === exName)
    ?.sets.length;

  const successful = totalSets && allDone === totalSets && !prevSess.notes?.toLowerCase().includes('failed');

  if (!successful) return last.bestSet.weight;

  let suggested = last.bestSet.weight + step;

  // Guard against huge jumps
  const maxStep = last.bestSet.weight * 0.15;
  if (maxStep < step) suggested = last.bestSet.weight + 0.5;

  return Math.round(suggested * 10) / 10;
}

function exerciseSetsFromTemplate(ex, prev) {
  if (state.settings.autoPrefill && prev) {
    const sets = prev.bestSet ? [prev.bestSet] : [];
    // Actually we want all sets from last session for this exercise
    // We'll handle in buildSessionEntries
  }
  return Array.from({ length: ex.targetSets }, (_, i) =>
    makeSet(0, 8)
  );
}

function buildSessionEntries(day) {
  const entries = [];
  for (const ex of day.exercises) {
    const last = getLastPerformance(ex.id, ex.name);
    let sets;

    if (last && state.settings.autoPrefill) {
      // Find the actual sets from that session
      const prevSess = state.sessions.find(s => s.id === last.sessionId);
      const prevEntry = prevSess?.entries.find(e =>
        e.exerciseId === ex.id || e.name === ex.name
      );
      sets = (prevEntry?.sets || []).map(s => makeSet(s.weight, s.reps)).slice(0, 10);
      if (!sets.length) sets = Array.from({ length: ex.targetSets }, () => makeSet(0, 8));
    } else {
      sets = Array.from({ length: ex.targetSets }, () => makeSet(0, 8));
    }

    entries.push({
      id: uid(),
      exerciseId: ex.id,
      name: ex.name,
      muscle: ex.muscle,
      notes: '',
      sets
    });
  }
  return entries;
}

function weeklyVolumeData(weeks = 8) {
  const today = todayISO();
  const weeksArr = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const end = addDays(today, -i * 7);
    const start = addDays(end, -6);
    const vol = state.sessions
      .filter(s => s.date >= start && s.date <= end)
      .reduce((a, s) => a + sessionVolume(s), 0);
    weeksArr.push({ label: 'W-' + i, volume: vol });
  }
  return weeksArr;
}

function streak() {
  const dates = [...new Set(state.sessions.map(s => s.date))].sort().reverse();
  if (!dates.length) return 0;
  let count = 0;
  let cursor = todayISO();
  // Allow grace: if today no session but yesterday does, start from yesterday
  if (!dates.includes(cursor)) {
    if (!dates.includes(addDays(cursor, -1))) return 0;
    cursor = addDays(cursor, -1);
  }
  while (dates.includes(cursor)) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function muscleVolumeWeek() {
  const today = todayISO();
  const start = addDays(today, -6);
  const map = {};
  for (const sess of state.sessions) {
    if (sess.date < start || sess.date > today) continue;
    for (const e of sess.entries) {
      const vol = e.sets.reduce((a, s) => a + setVolume(s), 0);
      map[e.muscle] = (map[e.muscle] || 0) + vol;
    }
  }
  return map;
}

function consistencyData(weeks = 13) {
  const sessionDates = new Set(state.sessions.map(s => s.date));
  const today = todayISO();
  const ws = state.settings.weekStart || 1;

  const cols = [];
  const endWeek = weekKey(today);
  for (let i = weeks - 1; i >= 0; i--) {
    const weekStartDate = addDays(endWeek, -i * 7);
    const days = [];
    for (let j = 0; j < 7; j++) {
      days.push(sessionDates.has(addDays(weekStartDate, j)));
    }
    cols.push(days);
  }
  return cols;
}

/* ---------- Rest Timer ---------- */
let restTimer = null;
let restInterval = null;

function startRest(seconds, setIds) {
  restTimer = {
    end: Date.now() + seconds * 1000,
    setIds: setIds || []
  };
  clearInterval(restInterval);
  restInterval = setInterval(updateRestDisplay, 250);
  updateRestDisplay();
}

function cancelRest() {
  clearInterval(restInterval);
  restTimer = null;
  renderRestBar();
}

function updateRestDisplay() {
  const bar = $('#rest-bar');
  if (!restTimer) return;
  const remaining = Math.max(0, Math.round((restTimer.end - Date.now()) / 1000));
  if (bar) {
    const el = $('.rest-timer', bar);
    if (el) el.textContent = formatTime(remaining);
  }
  if (remaining <= 0) {
    clearInterval(restInterval);
    playTone(660, 0.15, 'sine');
    setTimeout(() => playTone(880, 0.15, 'sine'), 180);
    haptic('success');
    restTimer = null;
    renderRestBar();
    toast('Rest complete!', 'ok');
  }
}

function formatTime(s) {
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m + ':' + String(sec).padStart(2, '0');
  }
  return String(s);
}

/* ---------- Toasts ---------- */
function toast(msg, kind = '') {
  const c = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' toast-' + kind : '');
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .2s';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

/* ---------- Sheet ---------- */
function openSheet(html) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="scrim" data-act="sheet-close"></div>
    <div class="sheet">${html}</div>`;
  ov.classList.add('open');
  ov.setAttribute('aria-hidden', 'false');
}

function closeSheet() {
  const ov = $('#overlay');
  ov.classList.remove('open');
  ov.setAttribute('aria-hidden', 'true');
  setTimeout(() => { ov.innerHTML = ''; }, 300);
}

/* ---------- Confirm ---------- */
function confirmDialog(title, message, onYes, label = 'Delete') {
  openSheet(`
    <div class="sheet-handle"></div>
    <div class="sheet-header">
      <h2>${esc(title)}</h2>
      <button class="btn btn-icon btn-ghost" data-act="sheet-close" aria-label="Close">${ICONS.close}</button>
    </div>
    <div class="sheet-body confirm-body">
      <p>${esc(message)}</p>
    </div>
    <div class="sheet-footer">
      <button class="btn btn-ghost" data-act="sheet-close">Cancel</button>
      <button class="btn btn-danger" data-act="confirm-yes">${label}</button>
    </div>
  `);
  pendingConfirm = onYes;
}

let pendingConfirm = null;

/* ---------- Router ---------- */
let currentView = 'today';
const VIEWS = ['today','train','progress','history','settings'];

const TITLES = {
  today: 'APW',
  train: 'Train',
  progress: 'Progress',
  history: 'History',
  settings: 'Settings'
};

function navigate(view) {
  if (!VIEWS.includes(view)) view = 'today';
  currentView = view;
  location.hash = '#' + view;
  render();
}

/* ---------- Rendering ---------- */
function render() {
  renderTopbar();
  renderTabbar();
  renderView();
  renderRestBar();
}

function renderTopbar() {
  const t = $('#topbar');
  const right = '';
  t.innerHTML = `
    <h1>${esc(currentView === 'train' && ui.sessionEditing ? 'Edit session' : TITLES[currentView] || 'APW')}</h1>
    <div class="topbar-right">${right}</div>
  `;
}

function renderTabbar() {
  const nav = $('#tabbar');
  nav.innerHTML = VIEWS.map(v => `
    <button class="tab${currentView === v ? ' active' : ''}" data-act="nav" data-view="${v}">
      ${ICONS[v]}
      <span>${v.charAt(0).toUpperCase() + v.slice(1)}</span>
    </button>
  `).join('');
}

function renderView() {
  const v = $('#view');
  const scrollTop = v.scrollTop;
  const views = {
    today:    viewToday,
    train:    viewTrain,
    progress: viewProgress,
    history:  viewHistory,
    settings: viewSettings
  };
  v.innerHTML = (views[currentView] || viewToday)();
  v.scrollTop = scrollTop;
}

function renderRestBar() {
  const old = $('#rest-bar');
  if (old) old.remove();

  if (!restTimer) return;
  const remaining = Math.max(0, Math.round((restTimer.end - Date.now()) / 1000));
  const bar = document.createElement('div');
  bar.id = 'rest-bar';
  bar.className = 'rest-bar';
  bar.innerHTML = `
    <div class="row gap-8">
      <span style="font-size:1.1rem">⏱</span>
      <span class="rest-timer mono">${formatTime(remaining)}</span>
    </div>
    <button class="btn btn-sm btn-ghost" data-act="rest-cancel">Cancel</button>
  `;
  document.body.appendChild(bar);
}

/* =========================================================
   VIEWS
   ========================================================= */

/* ---------- Today ---------- */
function viewToday() {
  const today = todayISO();
  const todaySessions = state.sessions.filter(s => s.date === today);
  const active = getActiveSession();

  const nextDay = state.days.length ? state.days[streakNextDay()] : null;

  const weekSess = state.sessions.filter(s => s.date >= addDays(today, -6) && s.date <= today);
  const weekVol = weekSess.reduce((a, s) => a + sessionVolume(s), 0);
  const weekSets = weekSess.reduce((a, s) => a + sessionSets(s), 0);

  const monthStart = addDays(today, -29);
  const monthPRs = getRecentPRs(monthStart);

  const heat = consistencyData(13);
  const maxVol = Math.max(...weeklyVolumeData(8).map(w => w.volume), 1);

  let heroHTML;
  if (active) {
    heroHTML = `
      <div class="card" style="border-color: rgba(200,255,77,.3)">
        <div class="row-between">
          <div>
            <div class="label">Active Session</div>
            <div class="heading" style="margin-bottom:4px">${esc(active.dayName)}</div>
            <div class="sub">${sessionCompletedSets(active)} / ${sessionSets(active)} sets done</div>
          </div>
          <span class="chip chip-accent">${durationLabel(active.startedAt, Date.now())}</span>
        </div>
        <button class="btn btn-accent btn-block" style="margin-top:12px" data-act="nav" data-view="train">
          Resume Session
        </button>
      </div>
    `;
  } else if (nextDay) {
    heroHTML = `
      <div class="card">
        <div class="label">Today's Plan</div>
        <div class="row gap-10">
          <span class="day-dot" style="background:${esc(nextDay.color)}"></span>
          <div class="heading">${esc(nextDay.name)}</div>
        </div>
        <div class="sub" style="margin-top:4px">
          ${nextDay.exercises.length} exercises · ~${Math.round(nextDay.exercises.reduce((a,e)=>a+e.targetSets*30,0))} reps
        </div>
        <button class="btn btn-accent btn-block" style="margin-top:12px" data-act="start-day" data-id="${nextDay.id}">
          ${ICONS.bolt} Start Workout
        </button>
      </div>
    `;
  } else {
    heroHTML = `
      <div class="card empty-state">
        <svg viewBox="0 0 24 24"><path d="M4 9v6M20 9v6M8 6v12M16 6v12M8 12h8"/></svg>
        <div>No routine set up yet</div>
        <button class="btn btn-accent btn-block" style="margin-top:14px" data-act="nav" data-view="settings">
          Set up your routine
        </button>
      </div>
    `;
  }

  return `
    ${heroHTML}

    <div class="stat-grid">
      <div class="stat">
        <div class="stat-val mono">${streak()}</div>
        <div class="stat-lbl">Day Streak</div>
      </div>
      <div class="stat">
        <div class="stat-val mono">${fmtK(weekVol)}</div>
        <div class="stat-lbl">7-Day Tonnage</div>
      </div>
      <div class="stat">
        <div class="stat-val mono">${weekSets}</div>
        <div class="stat-lbl">7-Day Sets</div>
      </div>
      <div class="stat">
        <div class="stat-val mono">${monthPRs.length}</div>
        <div class="stat-lbl">PRs (30d)</div>
      </div>
    </div>

    <div class="chart-wrap">
      <div class="label">Weekly Volume</div>
      ${lineChart(weeklyVolumeData(8).map(w => w.volume), { color: '#5B8CFF', height: 100 })}
    </div>
    <div class="card"><div class="label">7-day muscle volume</div>${muscleBars()}</div>
    <div class="card"><div class="label">Last 13 weeks</div>
      <div class="heatmap" style="grid-auto-flow:column">${heat.map(w => `<div class="heatmap-week">${w.map(on => `<div class="heatmap-cell${on ? ' active' : ''}"></div>`).join('')}</div>`).join('')}</div>
    </div>`;
}

/* ---------- Shared view helpers ---------- */
const ui = { sessionEditing: null, exercise: null };
const getSession = (id) => state.sessions.find(s => s.id === id) || null;
const getActiveSession = () => getSession(state.activeSessionId);
const openSession = () => getSession(ui.sessionEditing) || getActiveSession();
const getDay = (id) => state.days.find(d => d.id === id);
const btn = (act, label, cls = 'btn-ghost', data = '') => `<button type="button" class="btn ${cls}" data-act="${act}" ${data}>${label}</button>`;
const empty = (msg) => `<div class="sub">${msg}</div>`;

function streakNextDay() {
  const last = state.sessions.filter(s => s.id !== state.activeSessionId).sort((a, b) => a.startedAt - b.startedAt).pop();
  const i = last ? state.days.findIndex(d => d.id === last.dayId) : -1;
  return (i + 1) % state.days.length;
}

function exerciseList() {
  const map = new Map();
  state.sessions.forEach(s => s.entries.forEach(e => map.set(e.name, e)));
  return [...map.values()];
}

function getRecentPRs(since) {
  return exerciseList().map(e => ({ name: e.name, pr: allTimePR(e.exerciseId, e.name) }))
    .filter(x => x.pr && x.pr.date >= since);
}

function muscleBars() {
  const rows = Object.entries(muscleVolumeWeek()).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]);
  return rows.map(([m, v]) => `<div class="muscle-bar-wrap"><span class="muscle-bar-label">${esc(m)}</span>
    <div class="muscle-bar-track"><div class="muscle-bar-fill" style="width:${v / rows[0][1] * 100}%"></div></div><span class="sub mono">${fmtK(v)}</span></div>`).join('') || empty('Log sets to see this.');
}

function lineChart(vals, { color = '#5B8CFF', height = 100 } = {}) {
  if (!vals.some(v => v > 0)) return empty('No data yet.');
  const max = Math.max(...vals), step = 300 / Math.max(vals.length - 1, 1);
  const pts = vals.map((v, i) => `${vals.length > 1 ? i * step : 150},${height - 6 - (v / max) * (height - 12)}`);
  return `<svg class="chart-svg" viewBox="-4 0 308 ${height}" style="width:100%">
    <polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2.5"/>
    ${pts.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3" fill="${color}"/>`).join('')}</svg>`;
}

/* ---------- Train ---------- */
function viewTrain() {
  const s = openSession();
  if (!s) {
    return state.days.map(d => `<div class="card"><div class="row gap-10"><span class="day-dot" style="background:${esc(d.color)}"></span><div class="heading">${esc(d.name)}</div></div>
      <div class="sub">${d.exercises.map(e => esc(e.name)).join(', ') || 'No exercises'}</div>
      ${btn('start-day', 'Start workout', 'btn-accent btn-block', `data-id="${d.id}"`)}</div>`).join('') || empty('Add a day in Settings first.');
  }
  const editing = !!ui.sessionEditing;
  return `<div class="row-between"><div><div class="heading">${esc(s.dayName)}</div><div class="sub">${dateLabel(s.date)}, ${sessionCompletedSets(s)}/${sessionSets(s)} sets</div></div>
    ${editing ? btn('edit-done', 'Done', 'btn-accent') : btn('finish', 'Finish', 'btn-accent')}</div>
  ${s.entries.map(e => `<div class="card entry"><div class="entry-head row-between"><div><div class="entry-name">${esc(e.name)}</div><div class="entry-meta">${esc(e.muscle)}${e.notes ? ', ' + esc(e.notes) : ''}</div></div>${btn('entry-options', 'Options', 'btn-sm btn-ghost', `data-id="${e.id}"`)}</div>
    <div class="set-row sub"><span>Set</span><span>Weight (${state.settings.unit})</span><span>Reps</span><span></span></div>
    ${e.sets.map((t, i) => `<div class="set-row" data-entry="${e.id}" data-set="${t.id}"><span class="set-idx">${i + 1}</span>
      ${['weight', 'reps'].map(f => `<div class="stepper"><button type="button" data-act="step" data-f="${f}" data-d="-1">−</button><input type="number" inputmode="decimal" data-f="${f}" value="${t[f]}"><button type="button" data-act="step" data-f="${f}" data-d="1">+</button></div>`).join('')}
      <button type="button" class="done-btn${t.done ? ' done' : ''}" data-act="set-done" aria-label="Mark set done">✓</button></div>`).join('')}
    ${btn('add-set', 'Add set', 'btn-sm btn-ghost btn-block', `data-id="${e.id}"`)}</div>`).join('')}
  ${btn('add-ex', 'Add exercise', 'btn-ghost btn-block')}
  ${editing ? btn('delete-session', 'Delete session', 'btn-danger btn-block') : btn('cancel-session', 'Discard workout', 'btn-ghost btn-block')}`;
}

/* ---------- Progress, History, Settings ---------- */
function viewProgress() {
  const list = exerciseList().filter(e => getLastPerformance(e.exerciseId, e.name));
  if (!list.length) return empty('Finish a workout to see progress.');
  const e = list.find(x => x.name === ui.exercise) || list[0];
  const hist = getExerciseHistory(e.exerciseId, e.name), pr = allTimePR(e.exerciseId, e.name);
  return `<select class="input" data-change="exercise">${list.map(x => `<option${x === e ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    <div class="chart-wrap"><div class="label">Estimated 1RM</div>${lineChart(hist.map(h => h.bestE1RM))}</div>
    <div class="card">Best: <b>${fmtW(pr.bestSet.weight)} ${state.settings.unit} × ${pr.bestSet.reps}</b><div class="sub">Next target: ${fmtW(suggestWeight(e.exerciseId, e.name))} ${state.settings.unit}</div></div>`;
}

function viewHistory() {
  const list = state.sessions.filter(s => s.id !== state.activeSessionId).sort((a, b) => b.startedAt - a.startedAt);
  return list.map(s => `<div class="card card-tight row-between"><div><div class="heading">${esc(s.dayName)}</div>
    <div class="sub">${dateLabel(s.date)}, ${durationLabel(s.startedAt, s.endedAt)}, ${fmtK(sessionVolume(s))} ${state.settings.unit}</div></div>
    ${btn('view-session', 'Edit', 'btn-sm btn-ghost', `data-id="${s.id}"`)}</div>`).join('') || empty('No workouts yet.');
}

function viewSettings() {
  const st = state.settings;
  const sel = (key, opts) => `<select class="input" data-change="setting" data-key="${key}">${opts.map(([v, l]) => `<option value="${v}"${String(st[key]) === String(v) ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  const onoff = [['true', 'On'], ['false', 'Off']];
  return `${state.days.map(d => `<div class="card"><div class="row-between"><div class="heading">${esc(d.name)}</div>${btn('delete-day', 'Delete day', 'btn-xs btn-ghost', `data-id="${d.id}"`)}</div>
    ${d.exercises.map(x => `<div class="row-between"><span>${esc(x.name)}</span>${btn('edit-ex', 'Edit', 'btn-xs btn-ghost', `data-id="${x.id}" data-day="${d.id}"`)}</div>`).join('')}
    ${btn('add-ex', 'Add exercise', 'btn-sm btn-ghost btn-block', `data-day="${d.id}"`)}</div>`).join('')}
  ${btn('add-day', 'Add day', 'btn-accent btn-block')}
  <div class="card">
    <div class="label">Unit (does not convert logged weights)</div>${sel('unit', [['kg', 'kg'], ['lb', 'lb']])}
    <div class="label">Rest timer</div>${sel('showRest', onoff)}
    <div class="label">Prefill last workout</div>${sel('autoPrefill', onoff)}
    <div class="label">Sound</div>${sel('sound', onoff)}
    <div class="label">Vibration</div>${sel('haptics', onoff)}
  </div>
  <div class="card">${btn('export', 'Export backup', 'btn-ghost btn-block')}<div class="label">Import backup</div><input type="file" accept=".json" data-change="import"></div>`;
}

/* ---------- Sessions ---------- */
function changed() { saveState(); render(); }

function startSession(dayId) {
  const day = getDay(dayId);
  ui.sessionEditing = null;
  if (!getActiveSession()) {
    if (!day) return;
    const s = { id: uid(), date: todayISO(), dayId, dayName: day.name, startedAt: Date.now(), endedAt: null, notes: '', entries: buildSessionEntries(day) };
    state.sessions.push(s);
    state.activeSessionId = s.id;
    saveState();
  }
  navigate('train');
}

function removeSession(id) {
  state.sessions = state.sessions.filter(s => s.id !== id);
  if (state.activeSessionId === id) state.activeSessionId = null;
  ui.sessionEditing = null;
  cancelRest();
  changed();
}

function finishSession() {
  const s = getActiveSession();
  if (!s) return;
  if (!sessionCompletedSets(s)) return toast('Mark at least one set done, or discard the workout.', 'warn');
  s.endedAt = Date.now();
  state.activeSessionId = null;
  cancelRest();
  saveState();
  toast('Workout saved', 'ok');
  navigate('history');
}

/* ---------- Sheets ---------- */
function formSheet(title, body, footer) {
  openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h2>${title}</h2>${btn('sheet-close', ICONS.close, 'btn-icon btn-ghost')}</div>
    <div class="sheet-body">${body}</div><div class="sheet-footer">${footer}</div>`);
}

function sheetAddDay() {
  formSheet('Add day', '<input class="input" id="f-name" placeholder="Day name">', btn('save-day', 'Add day', 'btn-accent'));
}

function exerciseFields(x = {}) {
  return `<input class="input" id="f-name" placeholder="Exercise name" value="${esc(x.name || '')}">
    <div class="label">Muscle</div><select class="input" id="f-muscle">${MUSCLES.map(m => `<option${m === x.muscle ? ' selected' : ''}>${m}</option>`).join('')}</select>
    <div class="label">Sets</div><input class="input" id="f-sets" type="number" value="${x.targetSets || 3}">
    <div class="label">Rest (seconds)</div><input class="input" id="f-rest" type="number" value="${x.restSec ?? state.settings.restDefault}">`;
}

function readFields() {
  const name = $('#f-name').value.trim();
  if (!name) { toast('Enter a name', 'warn'); return null; }
  return { name, muscle: $('#f-muscle').value, targetSets: clamp(Math.round(num($('#f-sets').value)), 1, 10), restSec: clamp(num($('#f-rest').value), 0, 600) };
}

function sheetAddExercise(dayId) {
  formSheet('Add exercise', exerciseFields(), btn('save-ex', 'Add exercise', 'btn-accent', `data-day="${dayId || ''}"`));
}

function sheetEditExercise(dayId, id) {
  const x = getDay(dayId).exercises.find(e => e.id === id);
  const data = `data-day="${dayId}" data-id="${id}"`;
  formSheet('Edit exercise', exerciseFields(x), btn('delete-ex', 'Delete', 'btn-danger', data) + btn('save-ex', 'Save', 'btn-accent', data));
}

function sheetEntryOptions(id) {
  const e = openSession().entries.find(x => x.id === id), data = `data-id="${id}"`;
  formSheet(esc(e.name), `<input class="input" id="f-note" placeholder="Note" value="${esc(e.notes)}">
    ${btn('move', 'Move up', 'btn-ghost btn-block', data + ' data-d="-1"')}${btn('move', 'Move down', 'btn-ghost btn-block', data + ' data-d="1"')}
    ${btn('remove-set', 'Remove last set', 'btn-ghost btn-block', data)}${btn('remove-entry', 'Remove exercise', 'btn-danger btn-block', data)}`,
    btn('save-note', 'Save note', 'btn-accent', data));
}

/* ---------- Events ---------- */
function onClick(ev) {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const { act, id, day, view, f, d } = el.dataset;
  const s = openSession();
  const entry = s && s.entries.find(e => e.id === (el.closest('[data-entry]')?.dataset.entry || id));
  const set = entry && entry.sets.find(t => t.id === el.closest('[data-set]')?.dataset.set);
  const done = () => { closeSheet(); changed(); };

  switch (act) {
    case 'nav': ui.sessionEditing = null; navigate(view); break;
    case 'start-day': startSession(id); break;
    case 'finish': finishSession(); break;
    case 'view-session': ui.sessionEditing = id; navigate('train'); break;
    case 'edit-done': ui.sessionEditing = null; saveState(); navigate('history'); break;
    case 'cancel-session': confirmDialog('Discard workout?', 'Logged sets will be lost.', () => removeSession(s.id), 'Discard'); break;
    case 'delete-session': confirmDialog('Delete session?', 'This cannot be undone.', () => { removeSession(s.id); navigate('history'); }); break;
    case 'step':
      set[f] = Math.max(0, num(set[f]) + Number(d) * (f === 'weight' ? UNIT[state.settings.unit].step : 1));
      haptic(); changed(); break;
    case 'set-done':
      set.done = !set.done;
      haptic('success');
      if (set.done && !ui.sessionEditing && state.settings.showRest) {
        startRest(findExerciseDef(entry.exerciseId)?.restSec ?? state.settings.restDefault, [set.id]);
      }
      changed(); break;
    case 'add-set': {
      const last = entry.sets[entry.sets.length - 1];
      entry.sets.push(makeSet(last?.weight, last?.reps ?? 8));
      changed(); break;
    }
    case 'rest-cancel': cancelRest(); break;
    case 'sheet-close': closeSheet(); break;
    case 'confirm-yes': { const fn = pendingConfirm; pendingConfirm = null; closeSheet(); if (fn) setTimeout(fn, 320); break; }
    case 'add-day': sheetAddDay(); break;
    case 'save-day': {
      const name = $('#f-name').value.trim();
      if (!name) return toast('Enter a name', 'warn');
      state.days.push(makeDay(name, DAY_COLORS[state.days.length % DAY_COLORS.length]));
      done(); break;
    }
    case 'delete-day': confirmDialog('Delete day?', 'History is kept.', () => { state.days = state.days.filter(x => x.id !== id); changed(); }); break;
    case 'add-ex': sheetAddExercise(day); break;
    case 'edit-ex': sheetEditExercise(day, id); break;
    case 'save-ex': {
      const v = readFields();
      if (!v) return;
      const target = getDay(day);
      if (target && id) Object.assign(target.exercises.find(x => x.id === id), v);
      else {
        const x = { ...makeExercise(v.name, v.muscle), ...v };
        if (target) target.exercises.push(x);
        else s.entries.push({ id: uid(), exerciseId: x.id, name: x.name, muscle: x.muscle, notes: '', sets: Array.from({ length: x.targetSets }, () => makeSet()) });
      }
      done(); break;
    }
    case 'delete-ex': { const t = getDay(day); t.exercises = t.exercises.filter(x => x.id !== id); done(); break; }
    case 'entry-options': sheetEntryOptions(id); break;
    case 'save-note': entry.notes = $('#f-note').value.trim(); done(); break;
    case 'move': {
      const i = s.entries.indexOf(entry), j = clamp(i + Number(d), 0, s.entries.length - 1);
      s.entries.splice(j, 0, ...s.entries.splice(i, 1));
      done(); break;
    }
    case 'remove-set': entry.sets.pop(); done(); break;
    case 'remove-entry': s.entries = s.entries.filter(e => e !== entry); done(); break;
    case 'export': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
      a.download = `apw-backup-${todayISO()}.json`;
      a.click(); break;
    }
  }
}

function onChange(ev) {
  const el = ev.target, kind = el.dataset.change;
  if (el.dataset.f && el.tagName === 'INPUT') {
    const row = el.closest('[data-set]');
    const set = openSession().entries.find(e => e.id === row.dataset.entry).sets.find(t => t.id === row.dataset.set);
    set[el.dataset.f] = Math.max(0, num(el.value));
    saveState();
  } else if (kind === 'exercise') { ui.exercise = el.value; render(); }
  else if (kind === 'setting') {
    state.settings[el.dataset.key] = el.value === 'true' ? true : el.value === 'false' ? false : el.value;
    changed();
  } else if (kind === 'import' && el.files[0]) {
    el.files[0].text().then(t => {
      const data = JSON.parse(t);
      if (data.version !== 1) throw new Error('version');
      confirmDialog('Replace all data?', 'The backup overwrites what is on this device.', () => { state = migrate(data); changed(); }, 'Replace');
    }).catch(() => toast('Not a valid APW backup', 'bad'));
  }
}

function wireEvents() {
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  window.addEventListener('hashchange', () => {
    const v = location.hash.slice(1);
    if (VIEWS.includes(v) && v !== currentView) { currentView = v; ui.sessionEditing = null; render(); }
  });
}

function boot() {
  wireEvents();
  const v = location.hash.slice(1);
  if (VIEWS.includes(v)) currentView = v;
  render();
}

boot();
})();
