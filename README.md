# The Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/2845039735-max/the-last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/2845039735-max/the-last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Light** — a point-and-click adventure game. You are Pip, the lighthouse keeper's apprentice. The lamp is out, a ship is on the rocks, and the storm is getting worse. Search the cottage, climb the stairs, and light the lamp — oil her, polish her, wind her, light her.

Four rooms to explore (cottage, stairwell, lamp room, cliff path), six inventory items, a multi-step puzzle chain (bribe the cat, oil the rusted door, light the lantern, polish the lens, wind the crank, win a match from Old Bram), a hint button when you're stuck, and a win screen with your move count and best score. All art is drawn in canvas (no external assets, no network), and the game runs in any desktop browser. `?shot=start|play|end&seed=N` stages a deterministic scene for screenshots.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Or build the graded output directly:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
