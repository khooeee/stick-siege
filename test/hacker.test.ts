import test from "node:test"
import assert from "node:assert/strict"
import { army, cancel, produce, room, spawn, train } from "../src/game/army.ts"
import { Battle, setHacker } from "../src/game/battle.ts"
import { fresh, restore } from "../src/game/progress.ts"
import { kinds } from "../src/game/roster.ts"

test("Hacker mode trains every unit for free with no cooldown", () => {
  const a = army(1, {})
  a.hacker = true
  a.gold = 0
  for (const k of kinds) {
    assert.ok(train(a, k), k)
    assert.equal(a.gold, 0)
  }
  for (let i = 0; i < kinds.length; i++) {
    produce(a, 0)
    assert.equal(a.units.length, i + 1)
  }
  assert.ok(a.units.every((u) => u.stat.period === 0))
})

test("Hacker mode refunds nothing when cancelling", () => {
  const a = army(1, {}, 0)
  a.hacker = true
  assert.ok(train(a, "Necromancer"))
  cancel(a)
  assert.equal(a.gold, 0)
  assert.equal(a.queue.length, 0)
})

test("Toggling hacker mode mid-battle hacks the player's fighters only", () => {
  const b = new Battle(fresh(), 0)
  const u = spawn(b.blue, "Swordwrath")
  const foe = spawn(b.red, "Swordwrath")
  assert.ok(u.stat.period > 0 && foe.stat.period > 0)
  assert.ok(!b.blue.hacker && !b.red.hacker)
  setHacker(b, true)
  assert.equal(u.stat.period, 0)
  assert.ok(foe.stat.period > 0)
  assert.ok(b.blue.hacker && !b.red.hacker)
  setHacker(b, false)
  assert.ok(u.stat.period > 0)
  assert.ok(!b.blue.hacker && !b.red.hacker)
})

test("A hacker army steamrolls any stage as long as the player keeps training", () => {
  for (const [difficulty, stage, kind] of [
    ["Impossible", 4, "Necromancer"],
    ["Impossible", 4, "Swordwrath"],
    ["Normal", 0, "Swordwrath"],
    ["Easy", 2, "Giant"],
  ] as const) {
    const b = new Battle({ ...fresh(), difficulty, hacker: true }, stage)
    const a = b.blue
    a.order = "Attack"
    while (!b.result && b.elapsed < 90) {
      while (room(a) > 0) assert.ok(train(a, kind))
      b.tick()
    }
    assert.equal(b.result, "Victory", `${difficulty} stage ${stage} with ${kind}`)
  }
})

test("An idle hacker still loses, so trying is required", () => {
  const b = new Battle({ ...fresh(), difficulty: "Impossible", hacker: true }, 4)
  while (!b.result && b.elapsed < 150) b.tick()
  assert.equal(b.result, "Defeat")
})

test("The hacker preference is saved and restored", () => {
  const p = { ...fresh(), hacker: true }
  assert.deepEqual(restore(JSON.stringify(p)), p)
  assert.equal(restore('{"hacker":true}').hacker, true)
  assert.equal(restore("{}").hacker, false)
})

test("Hacker enemies attack sooner and receive extra resources", () => {
  const normal = new Battle(fresh(), 0)
  const hacker = new Battle({ ...fresh(), hacker: true }, 0)
  assert.ok(hacker.nextAttack < normal.nextAttack)
  normal.tick()
  hacker.tick()
  assert.ok(hacker.red.gold > normal.red.gold)
  assert.ok(hacker.nextPurchase < normal.nextPurchase)
})
