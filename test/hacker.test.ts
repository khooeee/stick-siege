import test from "node:test"
import assert from "node:assert/strict"
import { army, cancel, produce, room, spawn, train } from "../src/game/army.ts"
import { Battle, setHacker } from "../src/game/battle.ts"
import { difficulties, fresh, restore, stages } from "../src/game/progress.ts"
import { kinds, type Kind } from "../src/game/roster.ts"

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

test("Toggling hacker mode mid-battle hacks the player's fighters and the enemy keep", () => {
  const b = new Battle(fresh(), 0)
  const u = spawn(b.blue, "Swordwrath")
  const foe = spawn(b.red, "Swordwrath")
  assert.ok(u.stat.period > 0 && foe.stat.period > 0)
  assert.ok(!b.blue.hacker && !b.red.hacker)
  const normalRedMax = b.red.castle.max
  b.red.castle.hp -= 100
  setHacker(b, true)
  assert.equal(u.stat.period, 0)
  assert.ok(foe.stat.period > 0)
  assert.ok(b.blue.hacker && !b.red.hacker)
  assert.equal(b.blue.castle.max, 2000)
  assert.equal(b.red.castle.max, 50000)
  assert.equal(b.red.castle.hp, 49900)
  setHacker(b, false)
  assert.ok(u.stat.period > 0)
  assert.ok(!b.blue.hacker && !b.red.hacker)
  assert.equal(b.red.castle.max, normalRedMax)
  assert.equal(b.red.castle.hp, normalRedMax - 100)
})

test("Hacker mode starts with a 50000 health enemy keep", () => {
  const normal = new Battle(fresh(), 0)
  assert.ok(normal.red.castle.max < 50000)
  const b = new Battle({ ...fresh(), hacker: true }, 0)
  assert.equal(b.red.castle.max, 50000)
  assert.equal(b.red.castle.hp, 50000)
  assert.equal(b.blue.castle.max, normal.blue.castle.max)
  assert.equal(b.blue.castle.hp, normal.blue.castle.hp)
})

test("Hacker mode casters win every stage and difficulty as long as the player keeps training", () => {
  for (const difficulty of difficulties) {
    for (let stage = 0; stage < stages.length; stage++) {
      for (const kind of ["Mage", "Necromancer"] as const) {
        const b = new Battle({ ...fresh(), difficulty, hacker: true }, stage)
        const a = b.blue
        a.order = "Attack"
        while (!b.result && b.elapsed < 120) {
          while (room(a) > 0) assert.ok(train(a, kind))
          b.tick()
        }
        assert.equal(b.result, "Victory", `${difficulty} stage ${stage} with ${kind}`)
      }
    }
  }
})

test("Hacker mode spawns 3 Swordwrath, 4 Archidon, 5 Giant and 1 Necromancer every five seconds", () => {
  const b = new Battle({ ...fresh(), hacker: true }, 0)
  const count = (kind: Kind) => b.red.units.filter((u) => u.kind === kind).length
  const before = b.red.units.length
  b.elapsed = 4.9
  b.spawnWave()
  assert.equal(b.red.units.length, before)
  b.elapsed = 5
  b.spawnWave()
  assert.equal(b.red.units.length, before + 13)
  assert.equal(count("Swordwrath"), 4)
  assert.equal(count("Archidon"), 4)
  assert.equal(count("Giant"), 5)
  assert.equal(count("Necromancer"), 1)
  b.elapsed = 9.9
  b.spawnWave()
  assert.equal(b.red.units.length, before + 13)
  b.elapsed = 10
  b.spawnWave()
  assert.equal(b.red.units.length, before + 26)
  const normal = new Battle(fresh(), 0)
  normal.elapsed = 100
  normal.spawnWave()
  assert.equal(normal.red.units.length, 3)
})

test("Hacker mode replaces enemy purchases with waves but keeps army orders", () => {
  const b = new Battle({ ...fresh(), difficulty: "Impossible", hacker: true }, 4)
  const gold = b.red.gold
  b.elapsed = 100
  b.commandEnemy()
  assert.equal(b.red.gold, gold)
  assert.equal(b.red.queue.length, 0)
  assert.equal(b.red.order, "Attack")
})

test("The hacker preference is saved and restored", () => {
  const p = { ...fresh(), hacker: true }
  assert.deepEqual(restore(JSON.stringify(p)), p)
  assert.equal(restore('{"hacker":true}').hacker, true)
  assert.equal(restore("{}").hacker, false)
})
