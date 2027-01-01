import { width, height, radius, tip } from './table.js'

const ink = '#271c3e',
  gold = '#ffdc47',
  pink = '#ff5996',
  ivory = '#fffcef',
  aqua = '#4cf0ce'
export function painter(canvas, theme) {
  const c = canvas.getContext('2d')
  canvas.width = width * 3
  canvas.height = height * 3
  c.scale(3, 3)
  c.lineCap = c.lineJoin = 'round'
  const beach = theme === 1,
    accent = beach ? aqua : pink,
    trim = beach ? '#087fb3' : '#7a4dcb'
  const adriana = new Image()
  adriana.src = 'art/adriana.webp'
  function gradient(y, end, ...colors) {
    const g = c.createLinearGradient(0, y, 0, end)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function fill(color, border = 0, stroke = ink) {
    c.fillStyle = color
    c.fill()
    if (border) {
      c.strokeStyle = stroke
      c.lineWidth = border
      c.stroke()
    }
  }
  function dot(x, y, r, color, w = 0, stroke) {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    fill(color, w, stroke)
  }
  function line(x, y, u, v, w, color) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  function poly(p, color, w = 0) {
    c.beginPath()
    for (const [x, y] of p) c.lineTo(x, y)
    c.closePath()
    fill(color, w)
  }
  function star(x, y, r, color = gold, w = 1.7) {
    poly(
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5,
          rad = i % 2 ? r * 0.52 : r
        return [x + Math.sin(a) * rad, y - Math.cos(a) * rad]
      }),
      color,
      w,
    )
  }
  function label(value, x, y, size, color = ivory) {
    c.font = size + 'px Lilita, sans-serif'
    c.textAlign = 'center'
    c.lineWidth = 4
    c.strokeStyle = ink
    c.strokeText(value, x, y)
    c.fillStyle = color
    c.fillText(value, x, y)
  }
  function scenery() {
    c.fillStyle = beach
      ? gradient(20, 500, '#48ccff', '#fff3a6', '#3ce4dd', '#38a8f1', '#ffdc7e')
      : gradient(0, 500, '#6642bd', '#bb8afa', '#ffaad9', '#a281fe')
    c.fillRect(0, 0, width, height)
    if (beach) {
      dot(162, 266, 67, '#ffcc55', 7, '#ffed9e')
      c.fillStyle = gradient(288, 457, '#4bece1', '#269dde', '#82f5f5')
      c.fillRect(11, 288, 305, 160)
      for (let i = 0; i < 6; i++)
        for (let x = 0; x < 320; x += 40) {
          const y = 293 + i * 26
          c.beginPath()
          c.moveTo(x, y)
          c.quadraticCurveTo(x + 20, y + 14, x + 40, y)
          c.strokeStyle = '#ffffff97'
          c.lineWidth = 3
          c.stroke()
        }
      for (const x of [28, 297]) {
        const u = x < 150 ? x + 20 : x - 20
        line(x, 329, u, 252, 9, '#b5603b')
        for (let i = -2; i <= 2; i++) {
          c.beginPath()
          c.moveTo(u, 252)
          c.quadraticCurveTo(u + i * 17, 219, u + i * 21, 238 + Math.abs(i) * 17)
          c.quadraticCurveTo(u + i * 11, 239, u, 252)
          fill('#51cf80', 2, '#228863')
        }
      }
    } else {
      for (let i = 0; i < 42; i++)
        star(22 + ((i * 89) % 285), 42 + ((i * 79) % 387), 3 + (i % 6), '#fff6cbac', 0)
      for (const x of [95, 233, 128, 200]) {
        const y = x === 95 || x === 233 ? 272 : 246
        c.fillStyle = '#ffe3fd'
        c.fillRect(x - 16, y, 32, 340 - y)
        poly(
          [
            [x - 23, y],
            [x, y - 46],
            [x + 23, y],
          ],
          pink,
          2,
        )
        dot(x, y - 45, 4, gold)
        line(x, y + 12, x, y + 26, 8, '#a065ce')
      }
      for (let i = 0; i < 9; i++) dot(i * 40, 363 + (i % 2) * 12, 36, '#f8ddff')
    }
    dot(164, 290, 53, accent, 4)
    dot(164, 290, 45, ivory, 2)
    if (adriana.naturalWidth) {
      c.save()
      c.clip()
      c.drawImage(adriana, 116, 244, 96, 100)
      c.restore()
    }
    if (!beach)
      poly(
        [
          [145, 247],
          [139, 225],
          [157, 235],
          [164, 214],
          [173, 235],
          [190, 225],
          [183, 247],
        ],
        gold,
        2.5,
      )
    label(beach ? 'Beach Vacation' : 'Princess', 164, 354, 21, ivory)
    for (const x of [126, 164, 202]) star(x, 399, 12)
    c.fillStyle = ink
    c.fillRect(316, 138, 44, 417)
    line(332, 526, 332, 149, 21, trim)
    for (let y = 174; y < 475; y += 33) {
      line(326, y, 332, y - 6, 3, gold)
      line(332, y - 6, 338, y, 3, gold)
    }
    for (let i = 0; i < 7; i++) line(325, 493 + i * 6, 339, 496 + i * 6, 3, '#c5defd')
    line(322, 489, 342, 489, 7, pink)
    poly(
      [
        [0, 420],
        [86, 478],
        [139, 507],
        [139, 550],
        [0, 550],
      ],
      trim,
    )
    poly(
      [
        [320, 420],
        [242, 478],
        [189, 507],
        [189, 550],
        [320, 550],
      ],
      trim,
    )
    for (let side = 0; side < 2; side++) {
      const x = side ? 276 : 52
      poly(
        [
          [x, 353],
          [x, 401],
          [side ? 223 : 105, 434],
        ],
        accent,
        4,
      )
      for (let i = 0; i < 4; i++) dot(side ? 302 - i * 15 : 26 + i * 15, 466 + i * 10, 4, ivory)
    }
    label('▼', 164, 536, 15, gold)
  }
  // Cache the static artwork separately so every frame only redraws moving parts.
  let backdrop
  adriana.onload = () => (backdrop = null)
  document.fonts.ready.then(() => (backdrop = null))
  return function draw(t) {
    if (!backdrop) {
      scenery()
      backdrop = document.createElement('canvas')
      backdrop.width = canvas.width
      backdrop.height = canvas.height
      backdrop.getContext('2d').drawImage(canvas, 0, 0)
    }
    c.drawImage(backdrop, 0, 0, width, height)
    for (const { x, y, x2, y2, type, glow } of t.rails)
      line(x, y, x2, y2, type === 'rail' ? 13 : 12, ink)
    for (const { x, y, x2, y2, type, glow } of t.rails)
      line(x, y, x2, y2, 6, glow > 0 ? ivory : type === 'rail' ? gold : accent)
    for (const [i, { x, y, r, glow }] of t.bumpers.entries()) {
      dot(x, y + 4, r, ink, 3)
      dot(x, y, r, glow > 0 ? ivory : i % 2 ? gold : accent, 3)
      dot(x, y, r - 5, glow > 0 ? gold : trim, 2, ivory)
      if (beach) {
        for (let a = 0; a < 6; a++) {
          c.beginPath()
          c.moveTo(x, y)
          c.arc(x, y, r - 6, (a * Math.PI) / 3, ((a + 1) * Math.PI) / 3)
          fill([ivory, pink, ivory, gold, ivory, aqua][a])
        }
        dot(x, y, 3, ivory)
      } else star(x, y, r * 0.58, glow > 0 ? ivory : gold)
    }
    for (const f of t.flippers) {
      const { x2, y2 } = tip(f)
      line(f.x, f.y, x2, y2, 22, ink)
      line(f.x, f.y, x2, y2, 16, pink)
      line(f.x, f.y - 3, x2, y2 - 3, 4, ivory)
      dot(f.x, f.y, 6, '#cfeeff', 2)
    }
    if (!t.over) {
      const { x, y } = t.ball
      const chrome = c.createRadialGradient(x - 3, y - 4, 1, x, y, 11)
      ;['white', '#d7faff', '#7ba1cd', '#36477a', '#e5fbff'].forEach((color, i) =>
        chrome.addColorStop(i / 4, color),
      )
      dot(x, y, radius, chrome, 2)
      dot(x - 3, y - 4, 2.7, 'white')
    }
    for (const e of t.effects) {
      c.globalAlpha = Math.min(1, e.life * 5)
      label('+' + e.value, e.x, e.y - 45 + e.life * 60, 17, gold)
      c.globalAlpha = 1
    }
    if (t.savedUntil > performance.now()) label('Ball saved!', 164, 390, 26)
  }
}
