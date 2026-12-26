import type { Field } from "../art/field.ts"
import { width, capacity, miners, room, type Army, type Order } from "../game/army.ts"
import { base, kinds, descriptions } from "../game/roster.ts"
import { stages, difficulties } from "../game/progress.ts"
import type { Battle } from "../game/battle.ts"
import { portrait } from "./dialogs.ts"
import { icon } from "./icons.ts"

export const byId = (name: string) => document.getElementById(name)!
export const orders: Order[] = ["Retreat", "Defend", "Attack"]
const orderArt = ["flag", "shield", "swords"] as const
const health = (side: string, name: string) => `<div class="health ${side}">
  <div>${name}<strong id="${side}-hp"></strong></div>
  <div class="meter"><div id="${side}-bar"></div></div>
</div>`

export function hud(b: Battle) {
  return `<div class="valley stage${b.stage}"></div>
  <canvas id="field" aria-label="Battlefield. Drag to pan or select a fighter."></canvas>
  <div id="bounds"></div>
  <header>
    ${health("blue", "Your keep")}
    <div class="level"><strong>${stages[b.stage]}</strong><small>${difficulties[b.difficulty]} · ${b.blue.hacker ? '<span class="hack">hacker · </span>' : ""}<span id="clock"></span></small></div>
    ${health("red", "Enemy keep")}
    <button id="pause" class="round" aria-label="Pause">${icon("pause")}</button>
  </header>
  <canvas id="overview" width="600" height="36" title="Tap to look around" aria-label="Army locations"></canvas>
  <footer>
    <div class="commands">
      <div class="funds">
        <span>${icon("coin")}<strong id="gold"></strong></span>
        <span>${icon("people")}<strong id="count"></strong></span>
      </div>
      <button id="cancel" title="Refund last recruit"></button>
      <button id="follow" class="plain">Follow</button>
      <button id="release" class="plain"></button>
      <div class="orders">${orders.map((o, i) => `<button class="plaque" data-order="${o}">${icon(orderArt[i])}${o}</button>`).join("")}</div>
    </div>
    <div class="cards">${kinds
      .map(
        (k, i) => `
      <button class="card" id="${k}" data-train="${k}" title="${k} · ${descriptions[k]}">
        <span class="key">${i + 1}</span>${portrait(k)}
        <span class="unitname">${k}</span>
        <span class="cost${b.blue.hacker ? " free" : ""}">${b.blue.hacker ? "FREE" : icon("coin") + base[k].gold}</span>
        <b class="badge"></b><i></i>
      </button>`,
      )
      .join("")}</div>
  </footer>
  <div id="toast" role="status"></div>`
}
function updateHealth(a: Army, id: string) {
  byId(id + "-hp").textContent = String(Math.max(0, a.castle.hp))
  byId(id + "-bar").style.width = Math.max(0, (a.castle.hp / a.castle.max) * 100) + "%"
}
function overview(b: Battle, f: Field) {
  const canvas = byId("overview") as HTMLCanvasElement
  const c = canvas.getContext("2d")!
  const scale = canvas.width / width
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.fillStyle = "#ffeed628"
  c.fillRect(f.camera * scale, 0, f.span * scale, 36)
  c.strokeStyle = "#ffeed68c"
  c.lineWidth = 3
  c.strokeRect(f.camera * scale, 0, f.span * scale, 36)
  for (const army of [b.blue, b.red]) {
    c.fillStyle = army.side === 1 ? "#56eddf" : "#ff7964"
    c.fillRect(army.castle.x * scale - 9, 6, 18, 24)
    for (const unit of army.units) {
      if (unit.kind === "Miner") continue
      const size = unit.kind === "Giant" ? 14 : 8
      c.fillRect(unit.x * scale - size / 2, 18 + unit.lane * 3 - size / 2, size, size)
    }
  }
}
export function update(b: Battle, field: Field) {
  overview(b, field)
  const a = b.blue
  const time = Math.floor(b.elapsed)
  byId("clock").textContent = Math.floor(time / 60) + ":" + String(time % 60).padStart(2, "0")
  updateHealth(a, "blue")
  updateHealth(b.red, "red")
  byId("gold").textContent = Math.floor(a.gold).toString()
  byId("count").textContent = `${capacity - room(a)}/${capacity}`
  byId("cancel").textContent = a.queue.length ? `${a.queue[0]} · ${a.queue.length} ×` : ""
  byId("release").textContent = b.control.unit ? `${b.control.unit.kind} ×` : ""
  byId("follow").hidden = !field.free || !!b.control.unit
  for (const k of kinds) {
    const card = byId(k)
    const count = a.queue.filter((v) => v === k).length
    card.classList.toggle("poor", (!a.hacker && a.gold < base[k].gold) || room(a) <= 0 || (k === "Miner" && miners(a) >= 6))
    card.querySelector("b")!.textContent = count ? String(count) : ""
    card.querySelector("i")!.style.width = (a.queue[0] === k ? 100 * (1 - a.training / base[k].train) : 0) + "%"
    const cost = card.querySelector<HTMLElement>(".cost")!
    if (cost.dataset.free !== String(a.hacker)) {
      cost.dataset.free = String(a.hacker)
      cost.classList.toggle("free", a.hacker)
      cost.innerHTML = a.hacker ? "FREE" : icon("coin") + base[k].gold
    }
  }
  document.querySelectorAll<HTMLElement>("[data-order]").forEach((button) => {
    button.classList.toggle("chosen", button.dataset.order === a.order)
  })
}
