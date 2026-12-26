import { attachControls } from "./ui/controls.ts"
import { cancel, miners, room, step, train, type Order } from "./game/army.ts"
import { Battle, setHacker } from "./game/battle.ts"
import { difficulties, fresh, restore, reward, stages, upgrade, type Profile } from "./game/progress.ts"
import { base, kinds, type Kind } from "./game/roster.ts"
import { Field } from "./art/field.ts"
import { menu } from "./ui/menu.ts"
import { byId, hud, orders, update } from "./ui/hud.ts"
import { armory, guide, mapMenu, modes, paintPortraits, pause, result } from "./ui/dialogs.ts"
import { Sounds } from "./ui/audio.ts"

const root = byId("game")
const key = "stick-siege-v1"
let profile: Profile = fresh()
try {
  const stored = localStorage.getItem(key)
  if (stored) profile = restore(stored)
} catch {
  /* Offline file origins can disallow storage. */
}
const sounds = new Sounds(profile)
const dialog = document.createElement("dialog")
root.after(dialog)
let battle: Battle | undefined
let field: Field | undefined
let stage = 0
let earned = 0
let current: Kind = "Swordwrath"
let page = ""
let last = performance.now(),
  lag = 0,
  repaint = 0
let arrow = 0
let toastId = 0

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(profile))
  } catch {
    toast("Progress is only saved until you close the game.")
  }
}
function toast(message: string) {
  const box = byId("toast")
  if (!box) return
  box.textContent = message
  clearTimeout(toastId)
  toastId = window.setTimeout(() => (box.textContent = ""), 2800)
}
function overlay(name: string, body: string) {
  page = name
  arrow = 0
  if (battle) battle.control.direction = 0
  dialog.innerHTML = body
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  paintPortraits(dialog, profile.ranks)
}
function close() {
  dialog.close()
  dialog.innerHTML = ""
  page = ""
  last = performance.now()
}
function showResult() {
  sounds.stopMusic()
  overlay("result", result(battle!.result!, stage, earned, battle!.blue.kills, battle!.blue.hacker))
}
function back() {
  if (page === "result") return home()
  if (battle?.result) return showResult()
  if (battle && page === "guide") return overlay("pause", pause(profile.muted, profile.hacker))
  close()
}
function home(reset = true) {
  close()
  sounds.stopMusic()
  battle = undefined
  field = undefined
  if (reset) stage = Math.min(stages.length - 1, profile.victories[profile.difficulty])
  root.innerHTML = menu(profile, stage)
}
function start() {
  close()
  const b = (battle = new Battle(profile, stage))
  root.innerHTML = hud(b)
  const f = (field = new Field(byId("field") as HTMLCanvasElement, stage))
  b.fx = (type, ...args) => {
    f.effects.add(b.elapsed, type, ...args)
    if (type === "mine" || type === "fall") return
    sounds.play(type === "smash" ? "smash" : ["slash", "arrow"].includes(type) ? "hit" : "magic")
  }
  paintPortraits(root, profile.ranks)
  f.draw(b, 0)
  update(b, f)
  lag = 0
  arrow = 0
  attachControls(f, b, toast)
  toast("Train troops, then choose Attack to break the red keep!")
  sounds.startMusic()
}
function recruit(k: Kind) {
  const a = battle!.blue
  if (train(a, k)) sounds.play("buy")
  else if (room(a) <= 0) toast(a.hacker ? "Army full: errno 36. The devs' cap still applies. Nice try." : "Army full")
  else if (k === "Miner" && miners(a) >= 6)
    toast(a.hacker ? "miner quota exceeded: 6 (hardcoded by the devs)" : "You already have six miners")
  else toast(`You need ${Math.ceil(base[k].gold - a.gold)} more gold`)
}
function toggleHacker() {
  profile.hacker = !profile.hacker
  save()
  root.classList.toggle("hacker", profile.hacker)
  if (battle) {
    setHacker(battle, profile.hacker)
    overlay("pause", pause(profile.muted, profile.hacker))
  } else home(false)
}
function order(name: Order) {
  battle!.blue.order = name
  battle!.control = { direction: 0 }
  field!.free = false
}
document.addEventListener("click", (e) => {
  const btn = (e.target as Element).closest("button")
  if (!btn || btn.disabled) return
  sounds.unlock()
  const d = btn.dataset
  const id = btn.id
  if (!d.train) sounds.play("tap")
  if (d.train) recruit(d.train as Kind)
  if (d.order) order(d.order as Order)
  if (d.mode || id === "easier" || id === "harder") {
    const i = difficulties.indexOf(profile.difficulty)
    profile.difficulty =
      difficulties.find((m) => m === d.mode) ?? difficulties[(i + (id === "easier" ? 3 : 1)) % 4]
    save()
    return home()
  }
  if (d.stage) {
    stage = Number(d.stage)
    return home(false)
  }
  if (d.pick || d.buy) {
    if (d.pick) current = d.pick as Kind
    if (d.buy && upgrade(profile, current, Number(d.buy))) {
      save()
      sounds.play("buy")
    }
    return overlay("armory", armory(profile, current))
  }
  switch (id) {
    case "start":
    case "retry":
      start()
      break
    case "next":
      stage++
      start()
      break
    case "home":
      home()
      break
    case "armory":
      overlay(id, armory(profile, current))
      break
    case "guide":
      overlay(id, guide())
      break
    case "map":
      overlay(id, mapMenu(profile, stage))
      break
    case "difficulty":
      overlay(id, modes(profile))
      break
    case "pause":
      overlay(id, pause(profile.muted, profile.hacker))
      break
    case "hacker":
      toggleHacker()
      break
    case "resume":
    case "back":
      back()
      break
    case "cancel":
      cancel(battle!.blue)
      break
    case "release":
    case "follow":
      order(battle!.blue.order)
      break
    case "sound":
      profile.muted = !profile.muted
      save()
      sounds.unlock()
      if (profile.muted) sounds.stopMusic()
      else if (battle) sounds.startMusic()
      if (battle) overlay("pause", pause(profile.muted, profile.hacker))
      else home(false)
      break
    case "full":
      if (document.fullscreenElement) void document.exitFullscreen()
      else void document.documentElement.requestFullscreen()
  }
})
dialog.oncancel = (e) => {
  e.preventDefault()
  back()
}
window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === "Space" && page === "pause") {
    e.preventDefault()
    if (!e.repeat) close()
    return
  }
  if (dialog.open || !battle) return
  const k = e.key.toLowerCase()
  if (k.startsWith("arrow") || e.code === "Space") e.preventDefault()
  if (e.repeat) return
  sounds.unlock()
  if (k === "escape" || e.code === "Space") {
    e.preventDefault()
    overlay("pause", pause(profile.muted, profile.hacker))
  }
  if (k === "arrowleft" || k === "arrowright") arrow = k === "arrowleft" ? -1 : 1
  if (/^[1-7]$/.test(k)) recruit(kinds[Number(k) - 1])
  if (["r", "d", "a"].includes(k)) order(orders["rda".indexOf(k)])
})
window.addEventListener("keyup", (e) => {
  if (e.key.startsWith("Arrow")) arrow = 0
})
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    sounds.stopMusic()
    if (battle && !dialog.open) overlay("pause", pause(profile.muted, profile.hacker))
  } else if (battle) sounds.startMusic()
})
window.addEventListener("resize", () => {
  if (field && battle) field.draw(battle, 0)
})
function frame(now: number) {
  const dt = Math.max(0, Math.min(0.15, (now - last) / 1000))
  last = now
  if (battle && field && !dialog.open) {
    const b = battle
    if (b.control.unit) {
      b.control.direction = arrow
      if (arrow) {
        b.control.focus = undefined
        b.control.goal = undefined
        field.free = false
      }
    } else if (arrow) field.pan(field.camera + arrow * dt * 650)
    lag += dt
    while (lag >= step && !b.result) {
      lag -= step
      b.tick()
    }
    field.draw(b, dt)
    if (now > repaint || b.result) {
      update(b, field)
      repaint = now + 80
    }
    if (b.result) {
      const win = b.result === "Victory"
      earned = reward(profile, stage, win, b.blue.kills)
      save()
      sounds.play(win ? "win" : "lose")
      showResult()
    }
  }
  requestAnimationFrame(frame)
}
root.classList.toggle("hacker", profile.hacker)
home()
requestAnimationFrame(frame)
