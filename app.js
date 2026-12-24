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
  weight: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a6 6 0 018 0M12 8l1.5 3"/></svg>',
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
  const ws = state.settings.weekStart ?? 1; // 0=Sun,1=Mon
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
  showRest: true,
  theme: 'dark',
  accent: '#C8FF4D',
  textSize: 16
};

function makeDay(name, color) {
  return { id: uid(), name, color: color || DAY_COLORS[0], exercises: [] };
}

function makeExercise(name, muscle, targetSets = 3) {
  return {
    id: uid(), name, muscle,
    targetSets, restSec: state?.settings.restDefault ?? 90, notes: ''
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
    weights: [],
    activeSessionId: null
  };
}

var state;
state = loadState();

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
  s.weights  = s.weights || [];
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
  return s.done && s.weight > 0 && s.reps > 0 ? s.weight * s.reps : 0;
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
  const ws = state.settings.weekStart ?? 1;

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
const VIEWS = ['today','weight','progress','history','settings','train'];

const TITLES = {
  today: 'Home',
  weight: 'Weight',
  train: 'Workout',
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
function applyLook() {
  const { theme, accent, textSize } = state.settings, r = document.documentElement;
  r.dataset.theme = theme;
  r.style.setProperty('--accent', accent);
  r.style.setProperty('--accent-i', '#0B0D10');
  r.style.setProperty('--fs', textSize + 'px');
  $('meta[name="theme-color"]').content = theme === 'light' ? '#F6F6F4' : theme === 'black' ? '#000000' : '#0C0C0D';
}

let wakeLock = null;
async function keepAwake() {
  try {
    if (currentView === 'train' && getActiveSession()) {
      if (!wakeLock || wakeLock.released) wakeLock = await navigator.wakeLock?.request('screen');
    } else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { /* not supported */ }
}

function render() {
  keepAwake();
  applyLook();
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
  nav.innerHTML = VIEWS.filter(v => v !== 'train').map(v => `
    <button class="tab${(currentView === 'train' ? 'today' : currentView) === v ? ' active' : ''}" data-act="nav" data-view="${v}">
      ${ICONS[v]}
      <span>${TITLES[v]}</span>
    </button>
  `).join('');
}

function renderView() {
  const v = $('#view');
  const scrollTop = v.scrollTop;
  const views = {
    today:    viewToday,
    weight:   viewWeight,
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
    <div class="row gap-6">${[['rest-adj', '−15s', -15], ['rest-adj', '+15s', 15], ['rest-cancel', 'Skip', 0]].map(([a, l, d]) => `<button class="btn btn-sm btn-ghost" data-act="${a}" data-d="${d}">${l}</button>`).join('')}</div>
  `;
  document.body.appendChild(bar);
}

/* =========================================================
   VIEWS
   ========================================================= */

/* ---------- Today ---------- */
function viewToday() {
  const active = getActiveSession(), from = addDays(todayISO(), -6);
  const week = state.sessions.filter(x => x.date >= from && x.id !== state.activeSessionId);
  const next = state.days.length ? streakNextDay() : -1;
  const top = `<div class="sub" style="margin-bottom:12px">${week.length} workouts in the last 7 days, ${streak()}-day streak</div>`;
  const resume = !active ? '' : `<div class="card"><div class="heading">${esc(active.dayName)}</div><div class="sub">${sessionCompletedSets(active)} of ${sessionSets(active)} sets logged</div>${btn('nav', 'Resume workout', 'btn-accent btn-block', 'data-view="train"')}</div>`;
  return top + resume + (state.days.map((d, i) => `<button type="button" class="card day-card" data-act="start-day" data-id="${d.id}">
    <span class="day-dot" style="background:${esc(d.color)}"></span><span class="day-info"><b>${esc(d.name)}</b><span class="sub">${d.exercises.length} exercises${d.id === active?.dayId ? ', in progress' : i === next && !active ? ', up next' : ''}</span></span><span>${d.id === active?.dayId ? 'Resume' : 'Start'}</span></button>`).join('')
    || btn('nav', 'Create your routine', 'btn-accent btn-block', 'data-view="settings"'));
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
  return `<div class="row-between"><div><div class="heading">${esc(s.dayName)}</div><div class="sub" id="set-count">${dateLabel(s.date)}, ${sessionCompletedSets(s)}/${sessionSets(s)} sets</div></div>
    ${editing ? btn('edit-done', 'Done', 'btn-accent') : btn('finish', 'Finish', 'btn-accent')}</div>
  ${s.entries.map(e => `<div class="card entry"><div class="entry-head row-between"><div><div class="entry-name">${esc(e.name)}</div><div class="entry-meta">${esc(e.muscle)}${e.notes ? ', ' + esc(e.notes) : ''}</div></div>${btn('entry-options', 'Options', 'btn-sm btn-ghost', `data-id="${e.id}"`)}</div>
    <div class="set-row sub"><span>Set</span><span>Weight (${state.settings.unit})</span><span>Reps</span></div>
    ${e.sets.map((t, i) => `<div class="set-row" data-entry="${e.id}" data-set="${t.id}"><button type="button" class="set-idx" data-act="repeat" aria-label="Repeat last reps for set ${i + 1}">${i + 1}</button>
      <input class="input" type="number" inputmode="decimal" data-f="weight" aria-label="Weight" value="${t.weight || ''}">
      <input class="input" type="number" inputmode="numeric" data-f="reps" aria-label="Reps" value="${t.done ? t.reps : ''}" placeholder="${t.reps || ''}"></div>`).join('')}
    ${btn('add-set', 'Add set', 'btn-sm btn-ghost btn-block', `data-id="${e.id}"`)}</div>`).join('')}
  ${btn('add-ex', 'Add exercise', 'btn-ghost btn-block')}
  ${editing ? btn('delete-session', 'Delete session', 'btn-danger btn-block') : btn('cancel-session', 'Discard workout', 'btn-ghost btn-block')}`;
}

/* ---------- Weight ---------- */
const LB = 2.20462;
const toShow = (kg) => state.settings.weightUnit === 'lb' ? kg * LB : kg;
const toKg = (v) => state.settings.weightUnit === 'lb' ? v / LB : v;
const avg = (a) => a.length ? a.reduce((x, y) => x + y.kg, 0) / a.length : null;

function viewWeight() {
  const u = state.settings.weightUnit || 'kg', goal = state.settings.goalKg;
  const list = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const last = list[list.length - 1], today = todayISO();
  const span = (from, to) => list.filter(w => w.date >= addDays(today, from) && w.date <= addDays(today, to));
  const a = avg(span(-6, 0)), b = avg(span(-13, -7));
  const recent = span(-13, 0);
  let rate = null;
  if (recent.length > 1) {
    const x = recent.map(w => (parseISO(w.date) - parseISO(recent[0].date)) / 86400000);
    if (x[x.length - 1] >= 4) {
      const mx = x.reduce((p, q) => p + q, 0) / x.length, my = avg(recent);
      rate = 7 * x.reduce((p, q, i) => p + (q - mx) * (recent[i].kg - my), 0) / x.reduce((p, q) => p + (q - mx) ** 2, 0);
    }
  }
  const signed = (kg) => kg == null ? '—' : (kg > 0 ? '+' : '') + toShow(kg).toFixed(1) + ' ' + u;
  let status = 'Log at least two weights, 4 or more days apart.';
  if (rate != null && goal && last) {
    const losing = goal < last.kg, pct = (losing ? -rate : rate) / last.kg * 100;
    const [lo, hi] = losing ? [0.25, 1] : [0.1, 0.5];
    status = Math.abs(goal - last.kg) < 0.5 ? 'At your goal' : pct < 0 ? 'Moving away from your goal' : pct < lo ? 'Below range' : pct > hi ? 'Above range, faster than advised' : 'Sustainable';
    status += `<div class="sub">Range: ${toShow(last.kg * lo / 100).toFixed(1)}–${toShow(last.kg * hi / 100).toFixed(1)} ${u} per week</div>`;
  } else if (rate != null) status = 'Set a goal weight to see your range.';
  const stat = (v, l) => `<div class="stat"><div class="stat-val">${v}</div><div class="stat-lbl">${l}</div></div>`;
  return `<div class="seg">${['kg', 'lb'].map(k => `<button type="button" class="${k === u ? 'active' : ''}" data-act="wunit" data-u="${k}">${k}</button>`).join('')}</div>
    <div class="stat-grid">${stat(last ? toShow(last.kg).toFixed(1) : '—', 'Latest (' + u + ')')}${stat(signed(a != null && b != null ? a - b : null), '7-day average change')}
    ${stat(signed(rate), 'Weekly trend')}${stat(goal && last ? toShow(Math.abs(last.kg - goal)).toFixed(1) + ' ' + u : '—', goal && last && goal > last.kg ? 'To gain' : 'To lose')}</div>
    <div class="card">${status}</div>
    <div class="card"><input class="input" type="date" id="w-date" value="${today}" max="${today}"><input class="input" type="number" inputmode="decimal" id="w-val" placeholder="Weight (${u})"><input class="input" id="w-note" placeholder="Note (optional)">${btn('save-weight', 'Save weight', 'btn-accent btn-block')}
      <div class="label">Goal weight (${u})</div><input class="input" type="number" inputmode="decimal" data-change="goal" value="${goal ? +toShow(goal).toFixed(1) : ''}"></div>
    <div class="chart-wrap">${lineChart(list.slice(-30).map(w => toShow(w.kg) - Math.min(...list.slice(-30).map(q => toShow(q.kg))) + 1))}</div>
    ${list.slice().reverse().slice(0, 30).map(w => `<div class="row-between pr-item"><div>${dateLabel(w.date)}: ${toShow(w.kg).toFixed(1)} ${u}<div class="sub">${esc(w.note)}</div></div>${btn('del-weight', 'Delete', 'btn-xs btn-ghost', `data-id="${w.date}"`)}</div>`).join('')}`;
}

/* ---------- Progress ---------- */
function viewProgress() {
  const list = exerciseList().filter(e => getLastPerformance(e.exerciseId, e.name));
  if (!list.length) return empty('Finish a workout to see progress.');
  const e = list.find(x => x.name === ui.exercise) || list[0];
  const u = state.settings.unit;
  const rows = list.map(x => {
    const h = getExerciseHistory(x.exerciseId, x.name), now = h[h.length - 1].bestE1RM;
    return { x, h, now, pct: (now / h[0].bestE1RM - 1) * 100 };
  }).sort((p, q) => q.pct - p.pct);
  const sel = rows.find(r => r.x === e);
  return `<div class="chart-wrap"><div class="heading">${esc(e.name)}</div><div class="sub">Estimated 1RM ${fmtW(Math.round(sel.now))} ${u}, next target ${fmtW(suggestWeight(e.exerciseId, e.name))} ${u}</div>${lineChart(sel.h.map(h => h.bestE1RM))}</div>
    <div class="card"><div class="label">Your lifts, change since first log</div>${rows.map(r => `<button type="button" class="lift row-between pr-item" data-act="pick" data-n="${esc(r.x.name)}"><span>${esc(r.x.name)}</span><span>${r.pct >= 0 ? '+' : ''}${r.pct.toFixed(0)}%</span></button>`).join('')}</div>
    <div class="card"><div class="label">Weekly volume</div>${lineChart(weeklyVolumeData(8).map(w => w.volume))}<div class="label">Muscles, last 7 days</div>${muscleBars()}</div>
    <div class="card"><div class="label">Last 13 weeks</div><div class="heatmap" style="grid-auto-flow:column">${consistencyData(13).map(w => `<div class="heatmap-week">${w.map(on => `<div class="heatmap-cell${on ? ' active' : ''}"></div>`).join('')}</div>`).join('')}</div></div>`;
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
  const routines = `${routineEditor()}${btn('add-day', 'Add day', 'btn-accent btn-block')}`;
  return routines + `  <div class="card">
    <div class="label">Theme</div>${sel('theme', [['dark', 'Dark'], ['black', 'True black'], ['light', 'Light']])}
    <div class="label">Accent color</div><div class="swatches">${DAY_COLORS.map(c => `<button type="button" class="swatch${c === st.accent ? ' active' : ''}" style="background:${c}" data-act="accent" data-c="${c}" aria-label="Accent ${c}"></button>`).join('')}</div>
    <div class="label">Text size</div>${sel('textSize', [[15, 'Small'], [16, 'Normal'], [18, 'Large']])}
  </div>
  <div class="card">
    <div class="label">Week starts</div>${sel('weekStart', [[1, 'Monday'], [0, 'Sunday']])}
    <div class="label">Default rest for new exercises</div>${sel('restDefault', [[60, '1:00'], [90, '1:30'], [120, '2:00'], [180, '3:00']])}
    <div class="label">Unit (does not convert logged weights)</div>${sel('unit', [['kg', 'kg'], ['lb', 'lb']])}
    <div class="label">Rest timer</div>${sel('showRest', onoff)}
    <div class="label">Prefill last workout</div>${sel('autoPrefill', onoff)}
    <div class="label">Sound</div>${sel('sound', onoff)}
    <div class="label">Vibration</div>${sel('haptics', onoff)}
  </div>
  <div class="card">${btn('export', 'Export backup', 'btn-ghost btn-block')}<div class="label">Import backup</div><input type="file" accept=".json" data-change="import"></div>`;
}

function routineEditor() {
  const opts = (list, val, label = (v) => v) => list.map(v => `<option value="${v}"${v === val ? ' selected' : ''}>${label(v)}</option>`).join('');
  return `<div class="label">Routine (changes save as you type)</div>` + state.days.map(d => `<details class="card" data-day="${d.id}"${ui.openDay === d.id ? ' open' : ''}>
    <summary><b>${esc(d.name)}</b> <span class="sub">${d.exercises.length} exercises</span></summary>
    <input class="input" data-change="day-name" aria-label="Day name" value="${esc(d.name)}">
    ${d.exercises.map(x => `<div class="ex-row" data-ex="${x.id}"><input class="input" data-k="name" aria-label="Exercise" value="${esc(x.name)}">
      <div class="ex-meta"><select class="input" data-k="muscle">${opts(MUSCLES, x.muscle)}</select>
      <select class="input" data-k="targetSets">${opts([1,2,3,4,5,6,7,8,9,10], x.targetSets, v => v + ' sets')}</select>
      <select class="input" data-k="restSec">${opts([...new Set([30,45,60,75,90,105,120,150,180,240,300,x.restSec])].sort((p, q) => p - q), x.restSec, v => v + 's rest')}</select>
      ${btn('delete-ex', '✕', 'btn-sm btn-ghost', `data-day="${d.id}" data-id="${x.id}" aria-label="Remove exercise"`)}</div></div>`).join('')}
    ${btn('quick-ex', 'Add exercise', 'btn-ghost btn-block', `data-day="${d.id}"`)}
    <div class="row gap-8">${btn('copy-day', 'Duplicate day', 'btn-xs btn-ghost', `data-id="${d.id}"`)}${btn('delete-day', 'Delete day', 'btn-xs btn-ghost', `data-id="${d.id}"`)}</div></details>`).join('');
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
  if (!sessionCompletedSets(s)) return toast('Enter reps for at least one set, or discard the workout.', 'warn');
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

function sheetEditDay(id) {
  const d = getDay(id), data = `data-id="${id}"`;
  formSheet('Edit day', `<input class="input" id="f-name" value="${esc(d.name)}">
    <div class="label">Color</div><select class="input" id="f-color">${DAY_COLORS.map((c, i) => `<option value="${c}"${c === d.color ? ' selected' : ''}>${['Lime', 'Blue', 'Orange', 'Purple', 'Red', 'Green', 'Pink', 'Yellow'][i]}</option>`).join('')}</select>
    ${btn('day-first', 'Move to top', 'btn-ghost btn-block', data)}`,
    btn('delete-day', 'Delete day', 'btn-danger', data) + btn('update-day', 'Save', 'btn-accent', data));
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
    case 'start-day': {
      const a = getActiveSession();
      if (!a || a.dayId === id) return startSession(id);
      const swap = () => { removeSession(a.id); startSession(id); };
      if (!sessionCompletedSets(a)) swap();
      else confirmDialog('Switch workout?', `Your unsaved ${a.dayName} sets will be lost. To keep them, cancel, resume and finish first.`, swap, 'Discard and switch');
      break;
    }
    case 'repeat': {
      const input = $('[data-f="reps"]', el.closest('[data-set]'));
      if (!input.value && input.placeholder) { input.value = input.placeholder; input.dispatchEvent(new Event('change', { bubbles: true })); }
      break;
    }
    case 'copy-day': {
      const src = getDay(id), copy = makeDay(src.name + ' B', DAY_COLORS[state.days.length % DAY_COLORS.length]);
      copy.exercises = src.exercises.map(x => ({ ...x, id: uid() }));
      state.days.push(copy);
      ui.openDay = copy.id;
      changed(); break;
    }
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
    case 'edit-day': sheetEditDay(id); break;
    case 'update-day': {
      const name = $('#f-name').value.trim();
      if (!name) return toast('Enter a name', 'warn');
      Object.assign(getDay(id), { name, color: $('#f-color').value });
      done(); break;
    }
    case 'day-first': state.days.sort((a, b) => (b.id === id) - (a.id === id)); done(); break;
    case 'accent': state.settings.accent = el.dataset.c; changed(); break;
    case 'quick-ex': getDay(day).exercises.push(makeExercise('New exercise', 'Chest')); changed(); break;
    case 'rest-adj':
      if (restTimer) { restTimer.end = Math.max(Date.now(), restTimer.end + Number(d) * 1000); updateRestDisplay(); }
      break;
    case 'wunit': state.settings.weightUnit = el.dataset.u; changed(); break;
    case 'pick': ui.exercise = el.dataset.n; render(); $('#view').scrollTop = 0; break;
    case 'save-weight': {
      const v = num($('#w-val').value), date = $('#w-date').value;
      if (v <= 0 || !date) return toast('Enter a weight and date', 'warn');
      state.weights = state.weights.filter(w => w.date !== date);
      state.weights.push({ date, kg: toKg(v), note: $('#w-note').value.trim() });
      changed(); toast('Weight saved', 'ok'); break;
    }
    case 'del-weight': confirmDialog('Delete weigh-in?', dateLabel(id), () => { state.weights = state.weights.filter(w => w.date !== id); changed(); }); break;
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
    case 'delete-ex': { const t = getDay(day); confirmDialog('Remove exercise?', 'History is kept.', () => { t.exercises = t.exercises.filter(x => x.id !== id); changed(); }, 'Remove'); break; }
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
  const exRow = el.closest('[data-ex]'), dayEl = el.closest('details[data-day]');
  if (exRow) {
    const x = getDay(dayEl.dataset.day).exercises.find(q => q.id === exRow.dataset.ex), k = el.dataset.k;
    const v = k === 'name' || k === 'muscle' ? el.value.trim() : Number(el.value);
    if (v !== '') x[k] = v;
    saveState();
  } else if (kind === 'day-name') {
    if (el.value.trim()) getDay(dayEl.dataset.day).name = el.value.trim();
    saveState();
  } else if (kind === 'goal') {
    state.settings.goalKg = num(el.value) > 0 ? toKg(num(el.value)) : null;
    changed();
  } else if (el.dataset.f && el.tagName === 'INPUT') {
    const row = el.closest('[data-set]');
    const set = openSession().entries.find(e => e.id === row.dataset.entry).sets.find(t => t.id === row.dataset.set);
    const f = el.dataset.f, was = set.done;
    if (f === 'weight') set.weight = Math.max(0, num(el.value));
    else {
      set.done = num(el.value) > 0;
      if (set.done) set.reps = Math.round(num(el.value));
      if (set.done && !was && !ui.sessionEditing && state.settings.showRest) {
        const entry = openSession().entries.find(e => e.id === row.dataset.entry);
        startRest(findExerciseDef(entry.exerciseId)?.restSec ?? state.settings.restDefault);
        renderRestBar();
      }
      const s = openSession();
      if (set.done && !was) {
        const entry = s.entries.find(e => e.id === row.dataset.entry);
        const best = getExerciseHistory(entry.exerciseId, entry.name, s.id);
        if (best.length && e1RM(set.weight, set.reps) > Math.max(...best.map(h => h.bestE1RM))) toast('New record: ' + entry.name, 'ok');
      }
      $('#set-count').textContent = `${dateLabel(s.date)}, ${sessionCompletedSets(s)}/${sessionSets(s)} sets`;
    }
    saveState();
  } else if (kind === 'exercise') { ui.exercise = el.value; render(); }
  else if (kind === 'setting') {
    state.settings[el.dataset.key] = el.value === 'true' ? true : el.value === 'false' ? false : /^\d+$/.test(el.value) ? Number(el.value) : el.value;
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
  document.addEventListener('toggle', (ev) => { if (ev.target.open && ev.target.dataset.day) ui.openDay = ev.target.dataset.day; }, true);
  window.addEventListener('hashchange', () => {
    const v = location.hash.slice(1);
    if (VIEWS.includes(v) && v !== currentView) { currentView = v; ui.sessionEditing = null; render(); }
  });
}

function boot() {
  wireEvents();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });
  const v = location.hash.slice(1);
  if (VIEWS.includes(v)) currentView = v;
  render();
}

boot();
})();
