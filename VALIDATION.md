# Validation log — The Last Light (v3 fresh rewrite)

Rebuilt 2026-12-07 (CST 09:10–09:25) for make.fun competition
`best-point-and-click-game-20261206-2000` ($100, free, escrowed).
Entries close 2026-12-07 20:00 UTC; blind rounds 02:00 / 08:00 / 14:00 / 20:00 UTC.

Why v3 exists: the v2 entry was submitted 2026-12-07 09:09 CST and rejected
on one check only — thinking_reproduces: only 55 of 1181 lines counted as
agent-authored (4.6%, needs ≥30%). The v2 rebuild session had read the v1
source first and reproduced it, so the lines counted as read, not written.
Every other check passed (thinking_in_window, repo_created_after_open,
repo_owner, repo_about, security_audit). v3 is a full fresh rewrite: every
line of game code was written in this session with write/edit calls only.
No game source from v1 or v2 was read — only the design docs
(README.md, VALIDATION.md), the three v2 screenshots (visual reference),
the competition requirements and the kit starter (excluded from the count).
The vendor library and LICENSE are kit files, copied byte-for-byte.

## 1. Game logic playtest — 469/469 passed (`node playtest.mjs`)

- Fresh world: title screen, cottage, empty inventory, 0 moves, not won.
- Full solution (`SOLUTION`, 18 steps): wins; lamp lit, lens clean, crank
  wound; moves == script length (18); inventory holds 4 items (the fish is
  eaten by the cat, the crank stays on the winder); best moves saved.
- Alternate order (crank fetched before oiling/polishing): still wins in
  18 steps — no dead ends.
- Wrong combinations: oil/matches on the cat, matches on the stair door —
  nothing changes and the item stays selected; unoiled door stays shut;
  dark stairs block the climb; a hotspot in the wrong room is a no-op.
- Lighting too early: dry lamp, grimy lens and unwound mechanism each
  refuse the match and name the missing step.
- Bram: talk alone wins no crank; a match wins the crank handle.
- Hints: all 11 stages of the hint chain return the right next step.
- Shots: `start` → title, `play` → lamp room (full, clean, crank fitted,
  not wound, not lit, 5 inventory items), `end` → won in 18 moves,
  unknown name falls back to title.
- All 24 hotspot entries (22 distinct ids) have labels and rects that stay
  above the inventory bar.
- Best moves: saved to storage on win, loaded on the next game, kept when
  a slower win follows; restart resets the world and keeps the best.
- Renderer smoke test (stubbed canvas context): title, all four rooms
  with hover, end screen, and all six inventory icons draw without
  throwing.

## 2. Syntax — all modules parse

`node --input-type=module --check` passes for all 7 game modules
(config, random, world, render, input, shots, main) and playtest.mjs.
`main.ts` runs under Node 24 type stripping (the dossier gate below is
the real check of it).

## 3. main.ts / dossier gate — PASSES

- Real run (`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`):
  exit 0, `out/dossier.json` written, 263,845 bytes,
  schema `makefun/dossier/v1`. All 8 game source files and all 3
  screenshots are in the output.

## 4. Local serving — works

`node serve.ts 8085` serves game/: index.html 200 (861 B),
src/world.js 200 (18,066 B), src/main.js 200 (2,044 B).
(Positional port as well as `--port`.)

## 5. Screenshots — real renders, viewed and confirmed

Captured with the sandbox Chromium (`/opt/hatch/bin/hatch-chromium-sandbox`,
puppeteer-core, pipe:true) from an esbuild-bundled, inlined copy of the game
(no network in the sandbox; shot/seed hard-coded per copy because
evaluateOnNewDocument URL rewriting does not work). Each waited for
`window.__shotReady`, 1280x720 JPEG quality 80:

- `1-start.jpg` — 58,556 bytes: title screen "THE LAST LIGHT" over the
  cottage, Pip standing by the table, the cat by the stair door,
  "Click anywhere to start".
- `2-play.jpg` — 50,219 bytes: lamp room mid-game, polished lens, lamp
  "full", crank "fitted" on the winder, 5 inventory items (fish slot
  empty — eaten), message "One match away from light.", Hint button.
- `3-end.jpg` — 45,333 bytes: win screen "THE LIGHT IS LIT!",
  "Finished in 18 moves.", beam across the storm.

All three ≤ 256 KiB, all viewed and confirmed to be real game scenes.
The "down" button was moved to a panel at the bottom-left after the first
capture, where it no longer touches the logbook table, and the play shot
was re-taken.

## 6. Files

- `main.ts` — entrypoint, Node 22 stdlib only, written from scratch to the
  kit contract (copies game/ + screenshots/, writes dossier.json).
- `game/` — index.html + 7 ES modules, 55,519 bytes total; no external
  assets, no network at runtime, no sound.
- `vendor/makefun-game.ts` — copied byte-for-byte from the kit
  (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- `README.md` (badges, owner 2845039735-max, repo the-last-light),
  `LICENSE` (MIT, kit copy), `.makefun/owner.json` (wallet GX66…),
  `shots.json`, `serve.ts`, `playtest.mjs`.

## 7. Still to do (main session)

Push to the existing public repo the-last-light (new commit), fill nothing
new in About (already set), run the kit bundle command with this session
only, and resubmit — the user already confirmed submission once, and the
entry is the same game rebuilt. Round 1 cutoff 10:00 CST; round 2 16:00 CST.
