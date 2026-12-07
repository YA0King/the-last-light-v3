// state.js — the whole game state in one place: flags, inventory, the two
// scenes, and Bram's walk. The keeper remembers everything you did;
// dialogue.js reads these flags to pick a line that fits where you are,
// never a generic one.

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'The cabinet key, warm from my coat pocket. Brass, and heavy enough to lever with.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil. Heavy, full, and smelling faintly of the sea.' },
  seakey: { id: 'seakey', name: 'Sea-Chest Key', blurb: 'Small, iron, green with salt. Old Tam’s key, kept behind the spare wick.' },
  lens: { id: 'lens', name: 'Spare Lens', blurb: 'A perfect spare lens, wrapped in oilcloth. The great lamp’s second eye.' },
};

// Fresh state for a new playthrough.
export function newState() {
  return {
    // Which scene is on screen: 'room' (the lamp room) or 'gallery' (the top).
    scene: 'room',
    // Story flags, in the order the puzzle teaches them.
    readLog: false,       // opened the logbook at least once
    talked: false,        // asked Bram what to do
    foundNote: false,     // found Old Tam's note behind the chart
    hasKey: false,        // took the brass key from the coat
    cabinetOpen: false,   // unlocked the supply cabinet
    hasOil: false,        // took the oil can from the cabinet
    foundScrap: false,    // found the smuggler's flag scrap in the cabinet
    wickOpen: false,      // opened the spare-wick box in the gallery
    hasSeaKey: false,     // took the sea-chest key from the wick box
    chestOpen: false,     // unlocked the sea-chest
    hasLens: false,       // took the spare lens from the sea-chest
    lensFitted: false,    // fitted the spare lens into the great lamp
    oiled: false,         // poured oil into the lamp
    pinOut: false,        // levered the bent pin out of the crank
    lit: false,           // turned the crank wheel: the lamp burns again
    won: false,           // win banner shown
    catPetted: false,     // the cat has been petted at least once
    gullSeen: false,      // the gull in the gallery has squawked at you
    // Inventory holds item ids in the order collected; at most four slots.
    inventory: [],
    // Which inventory slot is selected (null = none). Clicking a hotspot with
    // an item selected tries to use that item; without one the game picks the
    // item the hotspot needs, if you carry it.
    selected: null,
    // Bram's walk: his x on the 1280-wide canvas, the x he is walking to
    // (null = standing), and the interaction waiting for him to arrive.
    bramX: 838,
    walkTo: null,
    pending: null,
    // Cosmetic urgency: 0..1, the Meridian's approach. It never fails you.
    ship: 0,
    // Rain + lamp flicker + walk animation clock (seconds).
    t: 0,
  };
}

// Add an item to the satchel (max four slots). Returns true if it went in.
export function giveItem(state, id) {
  if (state.inventory.includes(id)) return false;
  if (state.inventory.length >= 4) return false;
  state.inventory.push(id);
  return true;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

// Remove an item from the satchel (fitting the lens spends it).
export function takeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i < 0) return false;
  state.inventory.splice(i, 1);
  if (state.selected === id) state.selected = null;
  return true;
}

// Where the story stands, as one word the dialogue can branch on.
export function storyStage(state) {
  if (state.lit) return 'lit';
  if (state.oiled && state.lensFitted) return 'ready';
  if (state.lensFitted) return 'lensFitted';
  if (state.oiled) return 'oiled';
  if (state.hasLens) return 'hasLens';
  if (state.chestOpen) return 'chestOpen';
  if (state.hasSeaKey) return 'hasSeaKey';
  if (state.foundNote) return 'foundNote';
  if (state.hasOil) return 'hasOil';
  if (state.cabinetOpen) return 'cabinetOpen';
  if (state.hasKey) return 'hasKey';
  if (state.readLog) return 'readLog';
  return 'start';
}
