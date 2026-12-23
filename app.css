/* =========================================================
   APW — Design System
   ========================================================= */

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg:       #0B0D10;
  --bg2:      #111418;
  --card:     #161A1F;
  --card2:    #1B2027;
  --line:     rgba(255,255,255,.07);
  --line2:    rgba(255,255,255,.12);
  --text:     #F2F5F7;
  --muted:    #8A9199;
  --dim:      #5C636B;
  --accent:   #C8FF4D;
  --accent-d: #9BC73A;
  --accent-i: #0B0D10;
  --blue:     #5B8CFF;
  --ok:       #34D399;
  --warn:     #FFB020;
  --bad:      #FF5C5C;
  --purple:   #A78BFA;
  --orange:   #FF9F43;
  --r:        16px;
  --r-sm:     10px;
  --r-xs:     6px;
  --safe-b:   env(safe-area-inset-bottom, 0px);
  --safe-t:   env(safe-area-inset-top, 0px);
}

html {
  font-size: 16px;
  -webkit-text-size-adjust: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100dvh;
  overflow-x: hidden;
  overscroll-behavior: none;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}

#app {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  min-height: 100vh;
}

/* ---- Top Bar ---- */
#topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  padding: calc(var(--safe-t) + 10px) 18px 12px;
  background: rgba(11,13,16,.85);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
}

#topbar h1 {
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -.02em;
}

#topbar .topbar-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

/* ---- Main View ---- */
.view {
  flex: 1;
  padding: 16px 16px calc(90px + var(--safe-b));
  max-width: 480px;
  margin: 0 auto;
  width: 100%;
}

/* ---- Tab Bar ---- */
.tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 40;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 6px 0 calc(6px + var(--safe-b));
  background: rgba(11,13,16,.88);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-top: 1px solid var(--line);
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: none;
  border: none;
  color: var(--dim);
  font-size: .68rem;
  font-weight: 500;
  padding: 4px 10px;
  cursor: pointer;
  transition: color .15s;
  min-width: 56px;
}

.tab.active { color: var(--accent); }

.tab svg {
  width: 22px;
  height: 22px;
  stroke-width: 1.8;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ---- Cards ---- */
.card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--r);
  padding: 16px;
  margin-bottom: 14px;
}

.card-tight { padding: 12px 14px; }

/* ---- Typography ---- */
.label {
  font-size: .72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: var(--muted);
  margin-bottom: 8px;
}

.heading { font-size: 1.1rem; font-weight: 700; letter-spacing: -.01em; }

.sub { font-size: .82rem; color: var(--muted); line-height: 1.45; }

.mono { font-variant-numeric: tabular-nums; font-feature-settings: 'tnum'; }

/* ---- Buttons ---- */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: var(--r-sm);
  border: none;
  font-size: .88rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity .15s, transform .1s;
  background: var(--card2);
  color: var(--text);
  white-space: nowrap;
}

.btn:active { transform: scale(.97); opacity: .85; }

.btn-accent { background: var(--accent); color: var(--accent-i); }
.btn-danger { background: rgba(255,92,92,.15); color: var(--bad); border: 1px solid rgba(255,92,92,.3); }
.btn-blue   { background: rgba(91,140,255,.15); color: var(--blue); border: 1px solid rgba(91,140,255,.3); }
.btn-ghost  { background: transparent; color: var(--muted); border: 1px solid var(--line); }
.btn-sm     { padding: 6px 10px; font-size: .78rem; border-radius: var(--r-xs); }
.btn-xs     { padding: 4px 8px; font-size: .72rem; border-radius: var(--r-xs); }
.btn-block  { width: 100%; }
.btn-icon   { width: 38px; height: 38px; padding: 0; border-radius: var(--r-sm); }

/* ---- Inputs ---- */
.input {
  width: 100%;
  padding: 11px 13px;
  background: var(--bg2);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  color: var(--text);
  font-size: .92rem;
  font-family: inherit;
  outline: none;
  transition: border-color .15s;
}

.input:focus { border-color: var(--accent); }

.input::placeholder { color: var(--dim); }

textarea.input { resize: vertical; min-height: 60px; }

select.input {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238A9199' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 30px;
}

/* ---- Rows ---- */
.row { display: flex; align-items: center; gap: 10px; }
.row-between { display: flex; align-items: center; justify-content: space-between; }
.row-wrap { flex-wrap: wrap; }
.gap-4  { gap: 4px; }
.gap-6  { gap: 6px; }
.gap-8  { gap: 8px; }
.gap-10 { gap: 10px; }
.gap-12 { gap: 12px; }
.gap-16 { gap: 16px; }

/* ---- Chips ---- */
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: .75rem;
  font-weight: 600;
  background: var(--card2);
  color: var(--muted);
  border: 1px solid var(--line);
  white-space: nowrap;
}

.chip-accent { background: rgba(200,255,77,.12); color: var(--accent); border-color: rgba(200,255,77,.25); }
.chip-ok     { background: rgba(52,211,153,.12); color: var(--ok); border-color: rgba(52,211,153,.25); }
.chip-bad    { background: rgba(255,92,92,.12); color: var(--bad); border-color: rgba(255,92,92,.25); }
.chip-blue   { background: rgba(91,140,255,.12); color: var(--blue); border-color: rgba(91,140,255,.25); }
.chip-warn   { background: rgba(255,176,32,.12); color: var(--warn); border-color: rgba(255,176,32,.25); }

.chip-selectable { cursor: pointer; transition: all .12s; }
.chip-selectable:hover { border-color: var(--line2); }
.chip-selectable.active { background: var(--accent); color: var(--accent-i); border-color: var(--accent); }

/* ---- Segmented Control ---- */
.seg {
  display: flex;
  background: var(--bg2);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  overflow: hidden;
  padding: 2px;
}

.seg button {
  flex: 1;
  padding: 7px 10px;
  border: none;
  background: none;
  color: var(--muted);
  font-size: .78rem;
  font-weight: 600;
  cursor: pointer;
  border-radius: var(--r-xs);
  transition: all .15s;
  font-family: inherit;
}

.seg button.active {
  background: var(--card2);
  color: var(--text);
}

/* ---- Stat Grid ---- */
.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}

.stat {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--r);
  padding: 14px;
}

.stat-val {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -.02em;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}

.stat-lbl {
  font-size: .7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .05em;
  color: var(--muted);
  margin-top: 3px;
}

/* ---- Steppers ---- */
.stepper {
  display: flex;
  align-items: center;
  background: var(--bg2);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  overflow: hidden;
}

.stepper button {
  width: 36px;
  height: 36px;
  border: none;
  background: none;
  color: var(--muted);
  font-size: 1.1rem;
  font-weight: 400;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background .1s;
  font-family: inherit;
}

.stepper button:active { background: var(--card2); }

.stepper input {
  flex: 1;
  min-width: 0;
  border: none;
  background: none;
  color: var(--text);
  text-align: center;
  font-size: .95rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  outline: none;
  padding: 6px 2px;
  font-family: inherit;
}

.stepper input::-webkit-outer-spin-button,
.stepper input::-webkit-inner-spin-button {
  -webkit-appearance: none;
}

/* ---- Set Row ---- */
.set-row {
  display: grid;
  grid-template-columns: 28px 1fr 1fr 38px;
  gap: 6px;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
}

.set-row:last-child { border-bottom: none; }

.set-idx {
  font-size: .72rem;
  font-weight: 700;
  color: var(--dim);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.done-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid var(--line2);
  background: none;
  color: transparent;
  font-size: .9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all .15s;
}

.done-btn.done {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--accent-i);
}

/* ---- Exercise Entry ---- */
.entry {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--r);
  padding: 14px;
  margin-bottom: 12px;
}

.entry-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
  gap: 8px;
}

.entry-name {
  font-size: .98rem;
  font-weight: 700;
}

.entry-meta {
  font-size: .75rem;
  color: var(--muted);
  margin-top: 2px;
}

.set-meta-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0 0 34px;
  font-size: .72rem;
  color: var(--dim);
}

.set-meta-row select {
  background: none;
  border: none;
  color: var(--muted);
  font-size: .72rem;
  font-family: inherit;
  outline: none;
  appearance: none;
  cursor: pointer;
}

/* ---- Rest Timer ---- */
.rest-bar {
  position: fixed;
  bottom: calc(56px + var(--safe-b));
  left: 12px;
  right: 12px;
  z-index: 35;
  background: var(--card2);
  border: 1px solid rgba(200,255,77,.3);
  border-radius: var(--r);
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 8px 32px rgba(0,0,0,.4);
  animation: slideUp .25s ease;
}

.rest-timer {
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}

@keyframes slideUp {
  from { transform: translateY(12px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

/* ---- Overlay & Sheet ---- */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: none;
}

.overlay.open { display: block; }

.scrim {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,.55);
  opacity: 0;
  transition: opacity .2s;
}

.overlay.open .scrim { opacity: 1; }

.sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  max-height: 88dvh;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  background: var(--card);
  border-radius: 22px 22px 0 0;
  border-top: 1px solid var(--line2);
  transform: translateY(100%);
  transition: transform .28s cubic-bezier(.2,.8,.2,1);
  padding-bottom: calc(12px + var(--safe-b));
  box-shadow: 0 -8px 40px rgba(0,0,0,.5);
}

.overlay.open .sheet { transform: translateY(0); }

.sheet-handle {
  width: 36px;
  height: 4px;
  background: var(--dim);
  border-radius: 2px;
  margin: 10px auto 6px;
  flex-shrink: 0;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 18px 10px;
  flex-shrink: 0;
}

.sheet-header h2 {
  font-size: 1.05rem;
  font-weight: 700;
}

.sheet-body {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 0 18px 14px;
}

.sheet-footer {
  padding: 12px 18px 0;
  flex-shrink: 0;
  display: flex;
  gap: 10px;
}

.sheet-footer .btn { flex: 1; }

/* ---- Toasts ---- */
.toasts {
  position: fixed;
  top: calc(var(--safe-t) + 60px);
  left: 50%;
  transform: translateX(-50%);
  z-index: 60;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
  width: calc(100% - 32px);
  max-width: 400px;
}

.toast {
  background: var(--card2);
  border: 1px solid var(--line2);
  border-radius: var(--r-sm);
  padding: 10px 14px;
  font-size: .82rem;
  font-weight: 600;
  box-shadow: 0 4px 24px rgba(0,0,0,.4);
  animation: toastIn .25s ease;
}

.toast-ok   { border-color: rgba(52,211,153,.4); color: var(--ok); }
.toast-bad  { border-color: rgba(255,92,92,.4); color: var(--bad); }
.toast-warn { border-color: rgba(255,176,32,.4); color: var(--warn); }

@keyframes toastIn {
  from { transform: translateY(-8px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

/* ---- Charts ---- */
.chart-wrap {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--r);
  padding: 14px;
  margin-bottom: 14px;
}

.chart-svg {
  width: 100%;
  height: auto;
  display: block;
}

/* ---- Heatmap ---- */
.heatmap {
  display: grid;
  gap: 3px;
  justify-content: center;
}

.heatmap-week {
  display: grid;
  gap: 3px;
  grid-template-rows: repeat(7, 1fr);
}

.heatmap-cell {
  width: 13px;
  height: 13px;
  border-radius: 3px;
  background: var(--bg2);
  border: 1px solid var(--line);
}

.heatmap-cell.active {
  background: var(--accent);
  border-color: var(--accent);
}

/* ---- Misc ---- */
.divider {
  height: 1px;
  background: var(--line);
  margin: 14px 0;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--muted);
}

.empty-state svg {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  stroke: var(--dim);
  fill: none;
  stroke-width: 1.5;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  white-space: nowrap;
  border: 0;
}

::-webkit-scrollbar { width: 0; background: transparent; }

/* ---- Day Color Dots ---- */
.day-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* ---- Confirm dialog ---- */
.confirm-body { padding: 18px 0 6px; }
.confirm-body p { font-size: .88rem; color: var(--muted); line-height: 1.5; margin-top: 6px; }

/* ---- Rep Grid ---- */
.rep-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
  gap: 6px;
  padding: 8px 0;
}

.rep-cell {
  height: 44px;
  border-radius: var(--r-sm);
  border: 1px solid var(--line);
  background: var(--bg2);
  color: var(--dim);
  font-size: .82rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
  transition: all .1s;
  font-family: inherit;
}

.rep-cell.done {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-i);
}

.rep-cell.fail {
  background: rgba(255,92,92,.2);
  border-color: var(--bad);
  color: var(--bad);
}

/* ---- PR card ---- */
.pr-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}

.pr-item:last-child { border-bottom: none; }

.pr-medal {
  font-size: 1.3rem;
  line-height: 1;
}

/* ---- Muscle Balance ---- */
.muscle-bar-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.muscle-bar-label {
  width: 72px;
  font-size: .72rem;
  font-weight: 600;
  color: var(--muted);
  flex-shrink: 0;
  text-align: right;
}

.muscle-bar-track {
  flex: 1;
  height: 8px;
  background: var(--bg2);
  border-radius: 4px;
  overflow: hidden;
}

.muscle-bar-fill {
  height: 100%;
  border-radius: 4px;
  background: var(--blue);
  transition: width .3s;
}
