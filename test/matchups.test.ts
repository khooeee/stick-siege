import test from "node:test"
import assert from "node:assert/strict"
import { army, spawn, step, type Order } from "../src/game/army.ts"
import { fight, type Shot } from "../src/game/combat.ts"
import type { Kind } from "../src/game/roster.ts"

function duel(kind: Kind, count: number, foe: Kind = "Swordwrath", form = 0, order: Order = "Defend") {
  const blue = army(1, { Berserker: [form] }),
    red = army(-1, {})
  blue.order = order
  red.order = "Attack"
  const hero = spawn(blue, kind, 465)
  for (let i = 0; i < count; i++) spawn(red, foe, 1000)
  const shots: Shot[] = []
  for (let t = 0; t < 40 && blue.units.length && red.units.length; t += step)
    fight(blue, red, shots, { direction: 0 }, () => {})
  return { kills: blue.kills, hp: hero.hp }
}

const cases: [Kind, number, Kind?, number?][] = [
  ["Swordwrath", 1],
  ["Archidon", 2],
  ["Berserker", 3],
  ["Berserker", 4, "Swordwrath", 4],
  ["Mage", 5],
  ["Giant", 8],
  ["Necromancer", 3, "Giant"],
  ["Necromancer", 24],
]
for (const [kind, n, foe = "Swordwrath", form = 0] of cases) {
  for (const order of ["Defend", "Attack"] as const) {
    test(`${order} • ${form ? "Vampire " : ""}${kind} against ${n} ${foe}`, () => {
      const { kills, hp } = duel(kind, n, foe, form, order)
      assert.equal(kills, n)
      if (kind !== "Swordwrath") assert.ok(hp > 0, `Remaining health ${hp}`)
    })
  }
}
