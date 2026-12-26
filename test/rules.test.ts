import test from "node:test"
import assert from "node:assert/strict"
import { army, spawn, cancel, produce, step, train, capacity, room } from "../src/game/army.ts"
import { fight, type Shot, type Control } from "../src/game/combat.ts"
import { Battle } from "../src/game/battle.ts"
import { difficulties, fresh, restore, reward, stages, upgrade } from "../src/game/progress.ts"
import { base, stats, forms, upgrades, kinds, type Kind } from "../src/game/roster.ts"

test("Training reserves space and cancel refunds only the newest recruit", () => {
  const a = army(1, {})
  assert.ok(!train(a, "Giant"))
  train(a, "Miner")
  train(a, "Archidon")
  produce(a, 0)
  const progress = a.training
  cancel(a)
  assert.equal(a.gold, 350)
  assert.equal(a.training, progress)
  assert.equal(room(a), capacity - 1)
  for (let n = 0; n < 50; n++) produce(a, 0)
  assert.equal(a.units[0].kind, "Miner")
  assert.equal(room(a), capacity - 1)
  a.gold = 10000
  for (let n = 0; n < 5; n++) assert.ok(train(a, "Miner"))
  assert.ok(!train(a, "Miner"))
  while (room(a)) assert.ok(train(a, "Swordwrath"))
  assert.ok(!train(a, "Swordwrath"))
})

test("Only a completed mining trip pays out", () => {
  const blue = army(1, {}, 0),
    red = army(-1, {})
  const miner = spawn(blue, "Miner")
  const tick = () => fight(blue, red, [], { direction: 0 }, () => {})
  for (let i = 0; i < 3 / step; i++) tick()
  assert.ok(miner.carrying)
  assert.equal(blue.gold, 0)
  for (let i = 0; i < 4 / step; i++) tick()
  assert.equal(blue.gold, 40)
})

test("A Mage cycles three spells and summons on a cooldown", () => {
  const blue = army(1, {}),
    red = army(-1, {}, 0, 99999)
  blue.order = "Attack"
  spawn(blue, "Mage", red.castle.x - 220)
  const shots: Shot[] = []
  const spells: string[] = [],
    summons: number[] = []
  for (let i = 0; i < 20 / step; i++)
    fight(blue, red, shots, { direction: 0 }, (event, target, source) => {
      if (event === "rise") {
        assert.ok("kind" in target && target.kind === "Swordwrath")
        summons.push(i * step)
      }
      if (source?.kind === "Mage") spells.push(event)
    })
  assert.deepEqual(spells.slice(0, 4), ["lightning", "lava", "vampire", "lightning"])
  assert.equal(summons.length, 2)
  assert.ok(summons[1] - summons[0] >= 14)
})

test("A selected unit can move and focus independently of retreat orders", () => {
  const blue = army(1, {}),
    red = army(-1, {})
  blue.order = "Retreat"
  const unit = spawn(blue, "Swordwrath", 400)
  const other = spawn(blue, "Swordwrath", 400)
  const control: Control = { unit, direction: 1 }
  const tick = () => fight(blue, red, [], control, () => {})
  tick()
  assert.ok(unit.x > 400 && other.x < 400)
  control.direction = 0
  control.focus = red.castle
  tick()
  assert.ok(unit.x > 405)
  control.unit = undefined
  tick()
  assert.ok(unit.x < 405)
})

test("Crystals buy every upgrade and stay within each limit", () => {
  const p = fresh()
  assert.equal(upgrade(p, "Swordwrath", 1), false)
  p.gems = 1000
  for (const k of kinds) {
    for (const [slot, name] of upgrades[k].entries()) {
      const levels = k === "Berserker" ? forms.length - 1 : 3
      for (let i = 1; i <= levels; i++) {
        const before = stats(k, p.ranks)
        assert.ok(upgrade(p, k, slot))
        const after = stats(k, p.ranks)
        if (k === "Berserker") assert.equal(after.form, i)
        if (name === "Shield") assert.ok(after.armor > before.armor)
        if (name === "Health" || name === "Helmet") assert.ok(after.health > before.health)
        if (name === "Speed") assert.ok(after.speed > before.speed && after.period < before.period)
        if (name === "Damage" || name === "Sword") assert.ok(after.damage > before.damage)
      }
      const balance = p.gems
      assert.equal(upgrade(p, k, slot), false)
      assert.equal(p.gems, balance)
    }
  }
  assert.ok(base.Necromancer.gold >= 3 * base.Giant.gold)
})

test("Victories unlock stages separately, and replaying keeps later stages open", () => {
  const p = fresh()
  assert.equal(reward(p, 0, false, 16), 3)
  assert.equal(p.victories.Normal, 0)
  reward(p, 0, true, 5)
  reward(p, 1, true, 7)
  reward(p, 0, true, 3)
  assert.deepEqual(p.victories, { Easy: 0, Normal: 2, Hard: 0, Impossible: 0 })
})

test("Higher difficulties send armies sooner and an idle keep falls on all four", () => {
  let last = Infinity
  for (const difficulty of difficulties) {
    const b = new Battle({ ...fresh(), difficulty }, 0)
    assert.ok(b.nextAttack < last)
    last = b.nextAttack
    while (!b.result && b.elapsed < 150) b.tick()
    assert.equal(b.result, "Defeat")
    const end = b.elapsed
    b.tick()
    assert.equal(b.elapsed, end)
  }
})

test("All stages can be won on Normal and with upgrades on Impossible", () => {
  const strategy: Kind[] = ["Swordwrath", "Archidon", "Berserker", "Mage"]
  for (const difficulty of ["Normal", "Impossible"] as const) {
    const p = fresh()
    p.difficulty = difficulty
    if (difficulty === "Impossible") for (const k of kinds) p.ranks[k] = upgrades[k].map(() => 3)
    for (const i of stages.keys()) {
      const b = new Battle(p, i)
      const a = b.blue
      for (let count = 0; count < 4; count++) train(a, "Miner")
      let next = 0
      while (!b.result && b.elapsed < 240) {
        if (a.queue.length < 2 && train(a, strategy[next % strategy.length])) next++
        if (b.elapsed > 50) a.order = "Attack"
        b.tick()
      }
      assert.equal(b.result, "Victory", difficulty + " on " + stages[i])
    }
  }
})

test("Saved campaigns restore purchased ranks and reject broken values", () => {
  const profile = fresh()
  reward(profile, 0, true, 10)
  upgrade(profile, "Swordwrath", 1)
  assert.deepEqual(restore(JSON.stringify(profile)), profile)
  assert.deepEqual(restore("broken"), fresh())
  assert.deepEqual(restore('{"gems":-20,"difficulty":"other","victories":{"Normal":10}}'), fresh())
})
