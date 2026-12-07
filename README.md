[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/YA0King/the-last-light-v3/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/YA0King/the-last-light-v3/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/)

# The Last Light: The Saboteur's Night

A complete, original point-and-click adventure game. You are Bram, keeper
of the North Light. The great lamp went dark at dusk and the ship Meridian
is coming in through the storm — but the logbook's last page is torn out,
the crank is jammed, and the great lens is cracked. Someone sabotaged the
lamp. Relight it — and find out who — before the Meridian finds the rocks.

## How to play

Open `game/index.html` in a desktop browser. Click a hotspot and Bram
walks over to work on it. Click an item in the satchel, then a hotspot, to
use that item on it. Keyboard: 1–4 select a satchel slot, Esc clears the
selection.

## The puzzle chain

1. **Logbook** (desk) — the last page is torn out; oil first, then crank.
2. **Talk to Bram** — he remembers Old Tam, the previous keeper.
3. **Framed chart** (wall) — Tam's note behind it: the spare lens is in the
   sea-chest; the sea-chest key hangs behind the spare wick, up in the
   gallery.
4. **Coat** (hook) — the **Brass Key**.
5. **Supply cabinet** (locked) — the **Oil Can**, and a scrap of a
   smuggler's flag.
6. **Stairs** — up to the **gallery**: the great lens housing, the
   spare-wick box, the sea-chest, and a gull's nest.
7. **Spare-wick box** — the **Sea-Chest Key**, where Tam's note said it
   would be.
8. **Sea-chest** (locked) — the **Spare Lens**, and another scrap of
   smuggler's sail.
9. **Great lens housing** — fit the spare lens.
10. **Lamp** — pour in the oil.
11. **Crank wheel** — jammed by a bent pin; lever it out with the brass
    key, then turn. The lamp catches, the beam finds the Meridian, and the
    twist comes out: the lamp was sabotaged so the smugglers could land
    unseen — and the Meridian is the revenue cutter come to catch them.

Bram remembers every step: his dialogue changes at each stage, and every
blocked action answers with a nudge toward the next true step. The ship in
the top bar slowly approaches over ~3 minutes but never sinks you —
urgency without a fail timer. Mackerel the cat sleeps on the rug until you
pet her.

## Files

- `game/` — the game itself: static files, no network requests, no
  libraries. `index.html` + 8 ES modules under `game/src/`. Everything is
  drawn in code (canvas) or synthesized (WebAudio).
- `screenshots/` — 4 real JPEG renders (1280x720) taken from the game
  running in Chromium: the cover (mid-game, four items in the satchel),
  the opening, the gallery, and the win.
- `main.ts` — the entry program (Node 22, standard library only): copies
  `game/` and `screenshots/` to `/output` and writes `dossier.json` with
  the kit's vendored `vendor/makefun-game.ts`.
- `test-play.py` — the verification script: a full playthrough with real
  mouse clicks (36 checks), plus the blocked paths and the screenshots.

## Run the grading rehearsal

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It exits 0 and writes a deterministic `dossier.json` (two runs are
byte-identical).
