// dialogue.js — everything Bram says, and what he remembers.
// Every line is picked from the story stage, so the keeper never repeats a
// hint you already used and never forgets what you did for him. The twist —
// the lamp was sabotaged — is discovered through play, never told up front.

const LINES = {
  // Opening: the lamp is dark, the ship is coming in.
  intro: 'The lamp went dark at dusk, and the Meridian is coming in through this storm. If she hits the rocks, that\u2019s on me. Read my logbook — it\u2019s on the desk. It knows more than I do right now.',
  // After reading the logbook (its last page is torn out).
  afterLog: 'The last page is gone — torn clean out. Someone didn\u2019t want me reading what Tam wrote. Oil first, then the crank, that much the book still says. But the crank felt wrong when I tried it, and the lens… look at the lens.',
  // Asking Bram again before the logbook is read.
  askBeforeLog: 'Don\u2019t ask me — ask the logbook. It\u2019s on the desk, and it remembers what I forget.',
  // After finding Tam's note behind the chart.
  afterNote: 'Tam’s note! “The spare lens is in the sea-chest. The sea-chest key hangs where the gulls can\u2019t reach it — behind the spare wick, up in the gallery.” Old Tam never trusted the cove, and now I know why. Go up, and mind the stairs.',
  // After taking the key.
  afterKey: 'There it is. My coat never lies. The cabinet first — the oil can\u2019s inside. And keep your eyes open. Something in this room isn\u2019t right.',
  // After opening the cabinet (and finding the smuggler's scrap).
  afterCabinet: 'The oil can. Take it. And that scrap of cloth — that\u2019s a smuggler\u2019s flag, cut from a sail. Someone\u2019s been in my lamp room, and they weren\u2019t here to borrow oil.',
  // After taking the oil.
  afterOil: 'Good. Pour it into the lamp — slow, now. But she won\u2019t burn right with a cracked lens. The spare lens is in the sea-chest, up in the gallery, and Tam\u2019s note says where the key hangs.',
  // After taking the sea-chest key.
  afterSeaKey: 'Tam\u2019s key! Small, iron, green with salt. The sea-chest is right there in the gallery — open it and take the spare lens. The lamp needs a whole eye to see by.',
  // After opening the sea-chest.
  afterChest: 'The spare lens — and another scrap of that smuggler\u2019s flag, tucked in with it. They wanted the lamp dark so they could land in the cove unseen. Take the lens. We\u2019ll light the lamp and spoil their night.',
  // After taking the spare lens.
  afterLens: 'The spare lens, wrapped in oilcloth, perfect as the day Tam packed it. Fit it into the lamp housing — up there in the gallery, where the great lens sits. Then oil, then the crank.',
  // After fitting the lens.
  afterFitted: 'The new lens sits true. She\u2019s whole again. Now oil her, and then the crank wheel — though the crank felt jammed when I tried it. There\u2019s a bent pin in the works, I\u2019d swear.',
  // After oiling, lens fitted, before the crank.
  afterOiled: 'She\u2019s oiled and the new lens is in. Now the crank wheel, on the lamp base. If she sticks, look for the bent pin in the works — a key makes a fine lever.',
  // After pulling the pin out.
  afterPin: 'The pin\u2019s out! Bent brass, driven in tight — no accident, that. Someone wanted the wheel stuck. Well. They\u2019ve had their night. Turn the crank.',
  // Win.
  afterLit: 'There she burns! Look at her — the beam\u2019s found the Meridian. She\u2019s turning away from the rocks. And do you see? That\u2019s no merchantman — that\u2019s the revenue cutter, come for the smugglers in the cove. The North Light holds, because of you.',
};

// The line Bram says when you talk to him, given the state.
export function talkLine(state) {
  if (state.lit) return LINES.afterLit;
  if (state.pinOut) return LINES.afterPin;
  if (state.oiled) return LINES.afterOiled;
  if (state.lensFitted) return LINES.afterFitted;
  if (state.hasLens) return LINES.afterLens;
  if (state.chestOpen) return LINES.afterChest;
  if (state.hasSeaKey) return LINES.afterSeaKey;
  if (state.hasOil) return LINES.afterOil;
  if (state.cabinetOpen) return LINES.afterCabinet;
  if (state.hasKey) return LINES.afterKey;
  if (state.foundNote) return LINES.afterNote;
  if (state.readLog) return LINES.afterLog;
  return LINES.askBeforeLog;
}

// First line shown when the game opens.
export function introLine() {
  return LINES.intro;
}

// What the game says back when you try something that cannot work yet.
// Each one is a nudge toward the next true step, never a dead end.
export function blockedLine(state, what) {
  if (what === 'cabinetLocked') {
    return state.hasKey
      ? 'Odd — I\u2019ve the key right here. Use it on the cabinet.'
      : 'Locked tight. The key\u2019s in my coat pocket, where it always is.';
  }
  if (what === 'lampDry') {
    return state.hasOil
      ? 'Pour the oil in first — slow, now — then the crank wheel.'
      : 'Dry as a bone. She needs oil before she\u2019ll burn, and the oil can\u2019s in the supply cabinet.';
  }
  if (what === 'lensCracked') {
    return 'The lens is cracked clean through — the beam would scatter like a broken mirror. The spare lens is in the sea-chest, up in the gallery. Tam\u2019s note says where the key hangs.';
  }
  if (what === 'crankStuck') {
    return 'The wheel won\u2019t budge — a bent brass pin, driven in tight. No accident, that. I need leverage to work it free… a key makes a fine lever.';
  }
  if (what === 'crankNeedsOil') {
    return 'Oil first, then turn. Never the other way round — and the lens must be whole, or the beam scatters.';
  }
  if (what === 'coatEmpty') return 'Just wool and rain now. The key\u2019s already in your satchel.';
  if (what === 'cabinetEmpty') return 'Nothing left in there but dust and a spider with opinions.';
  if (what === 'lampLit') return 'She\u2019s burning bright. Leave her be — the Meridian can see us now.';
  if (what === 'logAgain') return 'You\u2019ve read it. Oil, then crank — and mind the torn page. Someone didn\u2019t want us reading Tam\u2019s last words.';
  if (what === 'chartAgain') return 'Tam\u2019s note is in your head now: spare lens in the sea-chest, key behind the spare wick, up in the gallery.';
  if (what === 'wickEmpty') return 'Spare wicks, coiled neat. The key\u2019s already in your satchel — Tam hid it well.';
  if (what === 'chestLocked') {
    return state.hasSeaKey
      ? 'Odd — I\u2019ve Tam\u2019s key right here. Use it on the sea-chest.'
      : 'Locked, and the key isn\u2019t here. Tam\u2019s note said it hangs where the gulls can\u2019t reach it — behind the spare wick.';
  }
  if (what === 'chestEmpty') return 'Nothing left but oilcloth and the smell of salt. The lens is already in your satchel.';
  if (what === 'lensDone') return 'The new lens sits true and whole. She\u2019s ready to see by.';
  if (what === 'catAgain') return 'Mackerel purrs, loud as the rain. She knows the lamp will burn again tonight.';
  if (what === 'gullAgain') return 'The gull glares at you from its nest. It has nothing for you — gulls never share.';
  return 'Nothing to do there yet.';
}

// Short success lines for each step of the chain.
export const STEP_LINES = {
  tookKey: 'The brass key, warm from the coat pocket. It fits the cabinet, I\u2019d stake my beard on it.',
  openedCabinet: 'The cabinet swings open. Inside: the oil can, full to the brim — and a scrap of dark sailcloth, cut from a smuggler\u2019s flag.',
  tookOil: 'The oil can is yours. Heavy, full, and smelling faintly of the sea.',
  foundNote: 'Behind the chart — Old Tam\u2019s note, in his cramped hand: “The spare lens is in the sea-chest. The sea-chest key hangs where the gulls can\u2019t reach it — behind the spare wick, up in the gallery.”',
  tookSeaKey: 'Behind the spare wicks — a small iron key, green with salt. Old Tam\u2019s key, right where his note said it would be.',
  openedChest: 'The sea-chest opens. Inside, wrapped in oilcloth: the spare lens, perfect — and another scrap of smuggler\u2019s sail, tucked in beside it.',
  tookLens: 'The spare lens is yours. The great lamp\u2019s second eye, safe in oilcloth all these years.',
  fittedLens: 'The spare lens slides into the housing and seats with a soft click. The great lamp has a whole eye again.',
  oiledLamp: 'Oil glugs into the lamp. The wick drinks it up, dark and ready.',
  pulledPin: 'Bram slips the brass key under the bent pin and levers — once, twice — and the pin comes free, bent as a fish-hook. No accident, that.',
  litLamp: 'The crank turns — once, twice — and the great lamp catches with a roar of gold light!',
  petCat: 'Mackerel the cat butts your hand and purrs, loud as the rain on the glass.',
  gullSquawk: 'The gull shrieks and flaps, indignant. Nothing in its nest but seaweed and attitude.',
  toGallery: 'Up the winding stair, past the spare wicks and the gulls\u2019 nest, to the gallery where the great lens sits.',
  toRoom: 'Down the winding stair, back to the lamp room where the great lamp waits.',
  lookSea: 'The Meridian, close now, her lamps swinging in the storm. She\u2019s coming in fast — and the rocks are waiting.',
};
