// main.js — boots The Saboteur's Night: the render loop, Bram's walk, the
// dialogue bar, the inventory strip, the hover tooltip, the logbook and
// Tam's note panels, and the win banner. The scenes are painted by
// scene.js; the puzzle rules live in puzzle.js.
//
// Clicking a hotspot sends Bram walking to it; the interaction fires when
// he arrives. Talking to Bram answers at once — he is already there.

import { newState, storyStage } from './state.js';
import { ITEMS } from './state.js';
import { drawScene } from './scene.js';
import { clickHotspot, hotspotsFor } from './puzzle.js';
import { wireInput } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';
import { introLine, talkLine } from './dialogue.js';
import { sfx, setMuted, isMuted } from './sound.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const dlgText = document.getElementById('dlgText');
const tip = document.getElementById('tip');
const book = document.getElementById('book');
const note = document.getElementById('note');
const winBanner = document.getElementById('win');
const shipDot = document.getElementById('shipDot');
const shipLabel = document.getElementById('shipLabel');
const muteBtn = document.getElementById('mute');
const statusEl = document.getElementById('status');

const state = newState();
let hover = null;
let lastSay = '';
const WALK_SPEED = 700; // pixels per second across the 1280-wide stage.

// Inventory icons, drawn as inline SVG so the strip is crisp in screenshots.
const ICONS = {
  key: '<svg viewBox="0 0 30 30"><circle cx="10" cy="10" r="6" fill="none" stroke="#ffd98a" stroke-width="2.4"/><path d="M14 14 L26 26 M22 22 L26 18 M24 24 L27 21" stroke="#ffd98a" stroke-width="2.4" fill="none"/></svg>',
  oil: '<svg viewBox="0 0 30 30"><rect x="6" y="12" width="14" height="13" rx="2" fill="#7a6a3a" stroke="#c9a227" stroke-width="1.6"/><path d="M20 12 L26 5 L28 7 L22 14" fill="#c9a227"/><rect x="9" y="8" width="6" height="4" rx="1" fill="#c9a227"/></svg>',
  seakey: '<svg viewBox="0 0 30 30"><circle cx="9" cy="9" r="5" fill="none" stroke="#9fc4a8" stroke-width="2.4"/><path d="M13 13 L25 25 M20 20 L24 16" stroke="#9fc4a8" stroke-width="2.4" fill="none"/></svg>',
  lens: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="rgba(180,210,235,0.25)" stroke="#cfe3ee" stroke-width="2"/><circle cx="15" cy="15" r="6" fill="none" stroke="#cfe3ee" stroke-width="1.6"/><circle cx="15" cy="15" r="2" fill="#cfe3ee"/></svg>',
};

function say(text) {
  lastSay = text;
  dlgText.textContent = text;
  statusEl.textContent = text;
}

function renderInventory() {
  for (let i = 0; i < 4; i++) {
    const slot = document.getElementById('slot' + i);
    const id = state.inventory[i];
    if (id) {
      const item = ITEMS[id];
      slot.classList.remove('empty');
      slot.innerHTML = ICONS[id] + '<b>' + item.name + '</b>';
      slot.title = item.blurb;
      slot.classList.toggle('sel', state.selected === id);
    } else {
      slot.classList.add('empty');
      slot.classList.remove('sel');
      slot.innerHTML = '<span>empty</span>';
      slot.title = '';
    }
  }
}

function selectSlot(i) {
  if (i < 0) { state.selected = null; renderInventory(); return; }
  const id = state.inventory[i];
  if (!id) return;
  state.selected = state.selected === id ? null : id;
  renderInventory();
  if (state.selected) say(ITEMS[id].blurb);
}

function closePanels() {
  book.style.display = 'none';
  note.style.display = 'none';
  sfx.page();
}

function showWin() {
  winBanner.style.display = 'block';
  shipLabel.textContent = 'The Meridian turns away — safe!';
}

function soundFor(result, id) {
  if (id === 'logbook' || id === 'chart') sfx.page();
  else if (id === 'coat' || id === 'wickbox') sfx.key();
  else if (id === 'cabinet' || id === 'chest') sfx.unlock();
  else if (id === 'lamp') sfx.oil();
  else if (id === 'housing') sfx.lens();
  else if (id === 'nest') sfx.gull();
  else if (id === 'cat') sfx.purr();
  else if (id === 'stairs' || id === 'stairsDown') sfx.stairs();
  else if (id === 'crank') {
    if (result.say && result.say.indexOf('lever') >= 0) sfx.pin();
    else { sfx.crank(); setTimeout(() => sfx.ignite(), 380); }
  }
  else sfx.click();
}

// Run the interaction Bram walked to. Called when he arrives.
function runPending() {
  const id = state.pending;
  state.pending = null;
  if (!id) return;
  const before = storyStage(state);
  const result = clickHotspot(state, id, state.selected);
  state.selected = null;
  renderInventory();
  soundFor(result, id);
  if (result.openBook) {
    book.style.display = 'block';
    say('The logbook falls open at today\u2019s page. Read it well.');
  } else if (result.openNote) {
    note.style.display = 'block';
    say('Behind the chart — Old Tam\u2019s note, in his cramped hand. Read it well.');
  } else {
    say(result.say);
  }
  if (result.goScene) {
    state.scene = result.goScene;
    // Bram steps through the doorway at the far side of the new scene.
    state.bramX = result.goScene === 'gallery' ? 200 : 1148;
    hover = null;
  }
  if (state.won && before !== 'lit') showWin();
  if (state.won) shipLabel.textContent = 'The Meridian turns away — safe!';
}

function onClick(id) {
  // A panel is open: any click closes it.
  if (book.style.display === 'block' || note.style.display === 'block') { closePanels(); return; }
  // Bram is already walking: he finishes first.
  if (state.walkTo !== null && state.walkTo !== undefined) return;
  // Talking to Bram answers at once — he is already there.
  if (id === 'keeper') {
    const before = storyStage(state);
    const result = clickHotspot(state, id, state.selected);
    state.selected = null;
    renderInventory();
    sfx.click();
    say(result.say);
    if (state.won && before !== 'lit') showWin();
    return;
  }
  // Otherwise Bram walks to the hotspot, then works on it.
  const hot = hotspotsFor(state).find((h) => h.id === id);
  if (!hot) return;
  state.pending = id;
  state.walkTo = hot.stand;
}

function onHover(hot, clientX, clientY) {
  hover = hot;
  if (hot) {
    tip.style.display = 'block';
    tip.textContent = hot.label;
    const stage = document.getElementById('stage').getBoundingClientRect();
    tip.style.left = (clientX - stage.left + 16) + 'px';
    tip.style.top = (clientY - stage.top + 14) + 'px';
  } else {
    tip.style.display = 'none';
  }
}

wireInput(canvas, () => state, {
  onHover,
  onClick,
  onSelectSlot: selectSlot,
});

for (let i = 0; i < 4; i++) {
  document.getElementById('slot' + i).addEventListener('click', () => selectSlot(i));
}
book.addEventListener('click', closePanels);
note.addEventListener('click', closePanels);
muteBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  muteBtn.textContent = isMuted() ? 'sound: off' : 'sound: on';
});

// Deterministic screenshot states (?shot=start|mid|gallery|win). The cover is mid.
const shot = shotFromUrl();
if (shot === 'mid' || shot === 'gallery' || shot === 'win') {
  applyShot(state, shot);
  say(talkLine(state));
  if (shot === 'win') showWin();
} else {
  say(introLine());
}
renderInventory();

// Render loop: Bram's walk, rain, the ship's approach, the lamp's flicker.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.t += dt;
  // The Meridian closes in over about three minutes; it never sinks you.
  if (!state.won && state.ship < 1) state.ship = Math.min(1, state.ship + dt / 180);
  shipDot.style.left = (2 + state.ship * 128) + 'px';
  // Bram walks toward his target, then works on it.
  if (state.walkTo !== null && state.walkTo !== undefined) {
    const diff = state.walkTo - state.bramX;
    const step = WALK_SPEED * dt;
    if (Math.abs(diff) <= step) {
      state.bramX = state.walkTo;
      state.walkTo = null;
      runPending();
    } else {
      state.bramX += Math.sign(diff) * step;
    }
  }
  drawScene(ctx, state, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Let automated play-tests drive the game: window.__game exposes the state
// and the click path so a test can walk the whole puzzle to the win state.
window.__game = { state, click: onClick, say: () => lastSay };
