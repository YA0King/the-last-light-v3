// shots.js — deterministic states for screenshots, driven by ?shot=.
// The maker takes the screenshots by opening the game with one of these, so
// every shot is a real render of the game's own code, never staged in an
// editor: ?shot=start (the opening), ?shot=mid (key, oil, sea-key and lens
// in hand, about to fit the lens — the cover), ?shot=gallery (the gallery
// with the sea-chest open), ?shot=win (the lamp lit, the ship saved).

import { giveItem } from './state.js';

// Apply a shot preset to a fresh state. The caller picks the dialogue line
// with talkLine(state), which already knows the stage.
export function applyShot(state, shot) {
  if (shot === 'mid') {
    state.readLog = true;
    state.foundNote = true;
    state.hasKey = true;
    giveItem(state, 'key');
    state.cabinetOpen = true;
    state.foundScrap = true;
    state.hasOil = true;
    giveItem(state, 'oil');
    state.wickOpen = true;
    state.hasSeaKey = true;
    giveItem(state, 'seakey');
    state.chestOpen = true;
    state.hasLens = true;
    giveItem(state, 'lens');
  } else if (shot === 'gallery') {
    state.readLog = true;
    state.foundNote = true;
    state.hasKey = true;
    giveItem(state, 'key');
    state.cabinetOpen = true;
    state.foundScrap = true;
    state.hasOil = true;
    giveItem(state, 'oil');
    state.wickOpen = true;
    state.hasSeaKey = true;
    giveItem(state, 'seakey');
    state.chestOpen = true;
    state.hasLens = true;
    giveItem(state, 'lens');
    state.scene = 'gallery';
    state.bramX = 760;
  } else if (shot === 'win') {
    state.readLog = true;
    state.foundNote = true;
    state.hasKey = true;
    giveItem(state, 'key');
    state.cabinetOpen = true;
    state.foundScrap = true;
    state.hasOil = true;
    giveItem(state, 'oil');
    state.wickOpen = true;
    state.hasSeaKey = true;
    giveItem(state, 'seakey');
    state.chestOpen = true;
    state.hasLens = true;
    // The lens is fitted, so it is no longer in the satchel (as in real play).
    state.lensFitted = true;
    state.oiled = true;
    state.pinOut = true;
    state.lit = true;
    state.won = true;
  }
}

// Read ?shot= from the page URL (start | mid | gallery | win). Defaults to start.
export function shotFromUrl() {
  try {
    const s = new URLSearchParams(window.location.search).get('shot');
    if (s === 'mid' || s === 'gallery' || s === 'win' || s === 'start') return s;
  } catch { /* a file:// page still plays: fall through to start */ }
  return 'start';
}
