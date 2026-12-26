import type { Field } from "../art/field.ts"
import { width } from "../game/army.ts"
import type { Battle } from "../game/battle.ts"

export function attachControls(f: Field, b: Battle, toast: (message: string) => void) {
  const map = document.getElementById("overview")!
  map.onpointerdown = (e) => {
    const rect = map.getBoundingClientRect()
    f.pan(((e.clientX - rect.left) / rect.width) * width - f.span / 2)
  }
  let drag: { x: number; cam: number; moved: boolean } | undefined
  const c = f.canvas
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, cam: f.camera, moved: false }
  }
  c.onpointermove = (e) => {
    if (!drag) return
    const dx = drag.x - e.clientX
    if (Math.abs(dx) > 6) drag.moved = true
    if (drag.moved) f.pan(drag.cam + dx / f.zoom)
  }
  c.onpointerup = (e) => {
    if (drag && !drag.moved) {
      const prev = b.control.unit
      f.tap(b, e.clientX, e.clientY)
      if (b.control.unit && b.control.unit !== prev)
        toast("Tap to move or target an enemy. Tap the fighter again to release.")
    }
    drag = undefined
  }
  c.onpointercancel = () => (drag = undefined)
}
