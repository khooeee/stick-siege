const sword =
  '<path d="M17 22 14 16 15 4 24 13 24 20 31 33 25 37Z" fill="#fff8de"/><path d="m23 33 11-7 3 4-12 7Z" fill="#ffc445"/><path d="m29 35 5 6 4-3-6-6" fill="#a46835"/>'
const icons = {
  swords: sword + '<g transform="translate(48) scale(-1 1)">' + sword + "</g>",
  shield:
    '<path fill="#39cccc" d="M24 4 42 10 40 28 34 37 24 44 14 37 8 28 6 10Z"/><path fill="#007891" stroke="none" d="m24 8 14 5-2 14-6 8-6 4Z"/><path fill="#fff4ae" d="m24 12 8 11-8 11-8-11Z"/>',
  flag: '<path fill="#ff886e" d="M11 9Q19 2 28 8T43 8L37 20 43 30Q35 34 28 29T11 29Z"/><path stroke="#ffce75" stroke-width="5" d="M10 6V42"/>',
  anvil:
    '<path fill="#c8d7eb" d="M4 14H17V9H43V17L37 19Q26 27 39 35L41 40H11L13 35Q25 29 17 24Q6 23 4 14Z"/><path fill="#7f88aa" d="M17 18H37L29 24H18Z"/><path d="M16 34H36"/>',
  book: '<path fill="#d57f38" d="M4 11Q14 7 24 13 34 7 44 11V40Q34 36 24 42 14 36 4 40Z"/><path fill="#ffe4a2" d="M7 7Q15 4 24 10 33 4 41 7V34Q32 32 24 37 15 32 7 34Z"/><path d="M24 10V37M12 15 19 17M12 21 19 23M29 17 36 15M29 23 36 21"/>',
  coin: '<circle cx="24" cy="24" r="20" fill="#f6a729" stroke="#7d401d"/><circle cx="24" cy="23" r="15" stroke="#ffe579" fill="#e98c18"/><path fill="#fff492" stroke="none" d="m24 11 9 12-9 12-9-12Z"/>',
  gem: '<path d="M3 17 14 6H34L45 17 24 43Z" fill="#18acba"/><path fill="#8cfff3" d="M3 17H45L34 6H14Z"/><path fill="#57f5ed" d="M15 17 24 6 33 17 24 43Z"/>',
  people:
    '<circle cx="32" cy="15" r="8"/><path d="M22 40V30Q32 16 43 30V40Z"/><circle cx="16" cy="14" r="10"/><path d="M3 42V31Q16 14 29 31V42Z"/>',
  mute: '<path d="M5 17H13L24 8V40L13 31H5Z"/><path d="m32 18 11 12m0-12L32 30" fill="none" stroke="currentColor" stroke-width="4"/>',
  sound:
    '<path d="M5 17H13L24 8V40L13 31H5Z"/><path d="M30 15Q39 24 30 33M37 9Q50 24 37 39" stroke="currentColor" stroke-width="4" fill="none"/>',
  expand:
    '<path d="M6 19V7H18M30 7H42V19M42 29V41H30M18 41H6V29" fill="none" stroke="currentColor" stroke-width="5"/>',
  close: '<path d="M10 10 38 38M10 38 38 10" stroke="currentColor" stroke-width="6"/>',
  pause: '<path d="M11 7H21V41H11ZM27 7H37V41H27Z"/>',
  left: '<path d="m30 6 7 7-12 11 12 11-7 7-19-18Z"/>',
  right: '<path d="m18 6-7 7 12 11-12 11 7 7 19-18Z"/>',
  star: '<path d="m24 3 6 13 15 2-11 11 3 15-13-7-13 7 3-15L3 18l15-2Z" fill="#ffce53"/>',
  terminal:
    '<path d="M9 13 19 24 9 35" fill="none" stroke="currentColor" stroke-width="5"/><path d="M25 35H39" stroke="currentColor" stroke-width="5"/>',
}
export function icon(name: keyof typeof icons) {
  return `<svg viewBox="0 0 48 48" class="icon" fill="currentColor" stroke="#241627" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[name]}</svg>`
}
