// puzzle.js — the hotspots and the puzzle chain, across two scenes.
// Solved from the story, never by combining everything with everything:
// the logbook says oil-then-crank, Tam's note hides the spare lens, the
// cabinet hides the smuggler's scrap, and the crank hides a bent pin.
// Clicking a hotspot sends Bram walking to it; the interaction fires when
// he arrives. Clicking a hotspot with no item selected uses the item it
// needs, if you carry it — the game never leaves you waiting on the UI.

import { giveItem, hasItem, takeItem } from './state.js';
import { STEP_LINES, blockedLine, talkLine } from './dialogue.js';

// Hotspots, per scene. Each has a label the cursor shows and a stand x:
// where Bram stops to work on it. The keeper is listed first so every
// object is checked before him when they overlap.
export const ROOM_HOTSPOTS = [
  { id: 'keeper', label: 'Talk to Bram', shape: { kind: 'circle', x: 838, y: 392, r: 118 }, stand: 838, followsBram: true },
  { id: 'lamp', label: 'The great lamp', shape: { kind: 'circle', x: 640, y: 224, r: 98 }, stand: 556 },
  { id: 'logbook', label: 'The logbook', shape: { kind: 'rect', x: 196, y: 394, w: 110, h: 40 }, stand: 300 },
  { id: 'cabinet', label: 'The supply cabinet', shape: { kind: 'rect', x: 1000, y: 300, w: 150, h: 190 }, stand: 968 },
  { id: 'coat', label: 'My old coat', shape: { kind: 'rect', x: 68, y: 240, w: 56, h: 126 }, stand: 182 },
  { id: 'chart', label: 'The framed chart', shape: { kind: 'rect', x: 420, y: 128, w: 84, h: 62 }, stand: 462 },
  { id: 'crank', label: 'The crank wheel', shape: { kind: 'circle', x: 742, y: 398, r: 40 }, stand: 742 },
  { id: 'stairs', label: 'The stair to the gallery', shape: { kind: 'rect', x: 1192, y: 300, w: 88, h: 180 }, stand: 1148 },
  { id: 'cat', label: 'Mackerel the cat', shape: { kind: 'circle', x: 520, y: 556, r: 42 }, stand: 520 },
];

export const GALLERY_HOTSPOTS = [
  { id: 'keeper', label: 'Talk to Bram', shape: { kind: 'circle', x: 200, y: 392, r: 118 }, stand: 200, followsBram: true },
  { id: 'housing', label: 'The great lens', shape: { kind: 'circle', x: 420, y: 300, r: 130 }, stand: 580 },
  { id: 'wickbox', label: 'The spare-wick box', shape: { kind: 'rect', x: 700, y: 420, w: 90, h: 70 }, stand: 760 },
  { id: 'chest', label: 'The sea-chest', shape: { kind: 'rect', x: 880, y: 380, w: 220, h: 130 }, stand: 960 },
  { id: 'nest', label: 'The gull\u2019s nest', shape: { kind: 'circle', x: 1080, y: 180, r: 52 }, stand: 1000 },
  { id: 'sea', label: 'The Meridian, out at sea', shape: { kind: 'rect', x: 830, y: 270, w: 180, h: 60 }, stand: 900 },
  { id: 'stairsDown', label: 'The stair back down', shape: { kind: 'rect', x: 56, y: 300, w: 88, h: 180 }, stand: 180 },
];

export function hotspotsFor(state) {
  return state.scene === 'gallery' ? GALLERY_HOTSPOTS : ROOM_HOTSPOTS;
}

function inShape(shape, x, y) {
  if (shape.kind === 'circle') {
    const dx = x - shape.x, dy = y - shape.y;
    return dx * dx + dy * dy <= shape.r * shape.r;
  }
  return x >= shape.x && x <= shape.x + shape.w && y >= shape.y && y <= shape.y + shape.h;
}

// Topmost hotspot under the pointer (later entries draw above earlier ones).
// The keeper follows Bram, so his shape is placed at Bram's current x.
export function hotspotAt(state, x, y) {
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const hot = list[i];
    let shape = hot.shape;
    if (hot.followsBram) shape = { kind: 'circle', x: state.bramX, y: 392, r: 118 };
    if (inShape(shape, x, y)) return hot;
  }
  return null;
}

// Run one click. Returns { say } with the line to show, and mutates state.
// `say` is the dialogue text; `openBook` / `openNote` ask main.js to show a
// panel; `goScene` asks main.js to switch scenes.
export function clickHotspot(state, id, selectedItem) {
  const say = (text) => ({ say: text });

  if (id === 'keeper') {
    state.talked = true;
    return say(talkLine(state));
  }

  if (id === 'logbook') {
    if (state.readLog) return say(blockedLine(state, 'logAgain'));
    state.readLog = true;
    return { say: 'The logbook falls open at today\u2019s page. Read it well.', openBook: true };
  }

  if (id === 'chart') {
    if (state.foundNote) return say(blockedLine(state, 'chartAgain'));
    state.foundNote = true;
    return { say: STEP_LINES.foundNote, openNote: true };
  }

  if (id === 'coat') {
    if (state.hasKey) return say(blockedLine(state, 'coatEmpty'));
    state.hasKey = true;
    giveItem(state, 'key');
    return say(STEP_LINES.tookKey);
  }

  if (id === 'cabinet') {
    if (state.cabinetOpen) {
      if (!state.hasOil) {
        state.hasOil = true;
        giveItem(state, 'oil');
        return say(STEP_LINES.tookOil);
      }
      return say(blockedLine(state, 'cabinetEmpty'));
    }
    if (hasItem(state, 'key') || selectedItem === 'key') {
      state.cabinetOpen = true;
      state.foundScrap = true;
      return say(STEP_LINES.openedCabinet);
    }
    return say(blockedLine(state, 'cabinetLocked'));
  }

  if (id === 'lamp') {
    if (state.lit) return say(blockedLine(state, 'lampLit'));
    if (!state.oiled) {
      if (hasItem(state, 'oil') || selectedItem === 'oil') {
        state.oiled = true;
        return say(STEP_LINES.oiledLamp);
      }
      return say(blockedLine(state, 'lampDry'));
    }
    if (!state.lensFitted) return say(blockedLine(state, 'lensCracked'));
    return say('She\u2019s oiled and the new lens is in. Now the crank wheel, on the lamp base — if she sticks, look for the bent pin.');
  }

  if (id === 'crank') {
    if (state.lit) return say(blockedLine(state, 'lampLit'));
    if (!state.oiled) return say(blockedLine(state, 'crankNeedsOil'));
    if (!state.lensFitted) return say(blockedLine(state, 'lensCracked'));
    if (!state.pinOut) {
      if (hasItem(state, 'key') || selectedItem === 'key') {
        state.pinOut = true;
        return say(STEP_LINES.pulledPin);
      }
      return say(blockedLine(state, 'crankStuck'));
    }
    state.lit = true;
    state.won = true;
    return say(STEP_LINES.litLamp);
  }

  if (id === 'cat') {
    if (state.catPetted) return say(blockedLine(state, 'catAgain'));
    state.catPetted = true;
    return say(STEP_LINES.petCat);
  }

  if (id === 'stairs') {
    return { say: STEP_LINES.toGallery, goScene: 'gallery' };
  }

  if (id === 'housing') {
    if (state.lensFitted) return say(blockedLine(state, 'lensDone'));
    if (hasItem(state, 'lens') || selectedItem === 'lens') {
      state.lensFitted = true;
      takeItem(state, 'lens');
      return say(STEP_LINES.fittedLens);
    }
    return say(blockedLine(state, 'lensCracked'));
  }

  if (id === 'wickbox') {
    if (state.wickOpen) {
      if (!state.hasSeaKey) {
        state.hasSeaKey = true;
        giveItem(state, 'seakey');
        return say(STEP_LINES.tookSeaKey);
      }
      return say(blockedLine(state, 'wickEmpty'));
    }
    state.wickOpen = true;
    return say('The wick box opens. Coiled spare wicks — and behind them, a small iron key, green with salt. Just as Tam\u2019s note promised.');
  }

  if (id === 'chest') {
    if (state.chestOpen) {
      if (!state.hasLens) {
        state.hasLens = true;
        giveItem(state, 'lens');
        return say(STEP_LINES.tookLens);
      }
      return say(blockedLine(state, 'chestEmpty'));
    }
    if (hasItem(state, 'seakey') || selectedItem === 'seakey') {
      state.chestOpen = true;
      return say(STEP_LINES.openedChest);
    }
    return say(blockedLine(state, 'chestLocked'));
  }

  if (id === 'nest') {
    if (state.gullSeen) return say(blockedLine(state, 'gullAgain'));
    state.gullSeen = true;
    return say(STEP_LINES.gullSquawk);
  }

  if (id === 'sea') {
    return say(STEP_LINES.lookSea);
  }

  if (id === 'stairsDown') {
    return { say: STEP_LINES.toRoom, goScene: 'room' };
  }

  return say('Nothing happens.');
}
