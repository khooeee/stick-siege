# Stick Siege

Build an army under the full moon and bring down the red keep. All seven units are available from the first battle. Complete five stages on Easy, Normal, Hard or Impossible. Each difficulty has its own campaign progress. Armory upgrades apply to all four.

## Play offline

Open `dist/Stick Siege.html` in a modern browser. The file includes the artwork, fonts and game. You can play without a server or internet connection. Keep using the same file and browser for saved progress. If the browser blocks local storage, progress lasts for the session.

- Tap troop cards or press **1–7** to train. Miners bring back 40 gold per trip. Tap the queue to refund the last recruit.
- Choose **Attack** (A), **Defend** (D) or **Retreat** (R). Fighters attack automatically.
- Tap a fighter to control it. Tap terrain to move, or target an enemy. Tap the fighter again or choose an army order to release it.
- Drag the battlefield or tap the overview map to look around. Left and right arrows move your selected fighter or pan the camera. Space pauses.
- Spend crystals between battles in the **Armory**. After your first victory, tap the stage name on the title screen to replay earlier battles.
- Flip **Hacker mode** on the title screen or in the pause menu. Your units become free and instant: no gold, no training time, no attack cooldown. The enemy keep gets 50000 health and the enemy sends 3 Swordwrath, 4 Archidon, 5 Giant and 1 Necromancer every 5 seconds, even mid-battle.

## Balance

The targets below use fresh units facing a group at the same starting distance. Formations, upgrades, reinforcements and an early hit can change the outcome.

| Unit | Gold | Matchup or ability |
| --- | ---: | --- |
| Miner | 100 | Up to six gather gold |
| Swordwrath | 100 | Trades one for one |
| Archidon | 175 | Beats two Swordwrath at range |
| Berserker | 275 | Beats three, or four as a Vampire |
| Mage | 550 | Beats five with spells and summoned help |
| Giant | 900 | Beats eight with a sweeping smash |
| Necromancer | 3,200 | Beats three Giants or 24 Swordwrath |

## Build

Use Node 24 or newer. Run `npm ci`, then `npm run check` to check types, run the simulation tests and create the offline file. Use `npm run build` to rebuild just the game.

[Background artwork and prompts](assets/art.md) accompany the game. The offline file includes the licenses for Nunito and Lilita One.
