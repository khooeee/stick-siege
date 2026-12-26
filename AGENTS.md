# Stick Siege

An offline single-file browser game. Use Node 24 or newer and run `npm run check` before opening a pull request. It checks types, runs the simulation tests and builds `dist/Stick Siege.html`.

## Code map

- `src/game` owns army orders, combat, the opponent, training, balance and progression. The simulation advances in fixed steps without browser APIs.
- `src/art` draws the battlefield, fighters, equipment and effects. The two painted backgrounds live in `assets`.
- `src/ui` contains the title, dialogs, battle controls, sound effects and styles.
- `src/main.ts` connects the game loop, navigation and local saves.
- `test` covers combat matchups, campaign outcomes and progression. The tests use the same rules as the game.
- `build.mjs` bundles everything into the offline file.
