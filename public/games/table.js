// Positions are in table units. Velocities are in table units per second.
export const width = 360,
  height = 550,
  radius = 9
export const tick = 1 / 240
const rest = 0.39,
  raised = -0.53
const clamp = (v, min, max) => Math.max(min, Math.min(v, max))

function walls() {
  const rails = []
  function path(points, type = 'rail') {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1],
        [x2, y2] = points[i]
      rails.push({ x, y, x2, y2, r: type === 'rail' ? 4 : 5, type })
    }
  }
  const arc = []
  for (let i = 0; i <= 36; i++) {
    const angle = (i * Math.PI) / 36
    arc.push([180 + 168 * Math.cos(angle), 134 - 121 * Math.sin(angle)])
  }
  path([[348, 544], ...arc, [12, 428], [80, 472]])
  path([
    [248, 472],
    [316, 428],
    [316, 141],
  ])
  path(
    [
      [12, 231],
      [41, 188],
    ],
    'kicker',
  )
  path(
    [
      [316, 231],
      [287, 188],
    ],
    'kicker',
  )
  for (const side of [1, -1]) {
    const x = (u) => 164 + (u - 164) * side
    path(
      [
        [x(52), 353],
        [x(52), 401],
        [x(105), 434],
        [x(52), 353],
      ],
      'sling',
    )
  }
  return rails
}
export function createTable(theme) {
  const points = theme
    ? [
        [104, 96, 26],
        [221, 116, 24],
        [165, 165, 23],
        [86, 253, 19],
        [253, 224, 17],
      ]
    : [
        [113, 105, 25],
        [220, 105, 25],
        [164, 176, 23],
        [46, 288, 17],
        [282, 288, 17],
      ]
  return {
    rails: walls(),
    bumpers: points.map(([x, y, r]) => ({ x, y, r, glow: 0 })),
    flippers: [1, -1].map((side) => ({ x: 164 - side * 84, y: 472, angle: rest, side, r: 9 })),
    ball: { x: 332, y: 478, vx: 0, vy: 0 },
    score: 0,
    number: 1,
    live: false,
    over: false,
    time: 0,
    effects: [],
  }
}
export function launch(t) {
  if (t.live || t.over) return
  t.live = true
  t.ball.vy = -1080 - Math.random() * 66
  t.ball.vx = 0
  t.time = 0
}
export function tip(f) {
  return { x2: f.x + f.side * Math.cos(f.angle) * 68, y2: f.y + Math.sin(f.angle) * 68 }
}
function hit(b, x, y, r, elasticity, push = 0, vx = 0, vy = 0) {
  const dx = b.x - x,
    dy = b.y - y,
    dist = Math.hypot(dx, dy)
  if (dist >= radius + r || !dist) return false
  const nx = dx / dist,
    ny = dy / dist
  b.x = x + nx * (radius + r)
  b.y = y + ny * (radius + r)
  const normal = (b.vx - vx) * nx + (b.vy - vy) * ny
  if (normal >= 0) return false
  const impulse = Math.max(-normal * (1 + elasticity), push - normal)
  b.vx += nx * impulse
  b.vy += ny * impulse
  return normal < -38
}
function lineHit(b, s, elasticity, push = 0, spin = 0) {
  const dx = s.x2 - s.x,
    dy = s.y2 - s.y
  const ratio = clamp(((b.x - s.x) * dx + (b.y - s.y) * dy) / (dx * dx + dy * dy), 0, 1)
  return hit(
    b,
    s.x + dx * ratio,
    s.y + dy * ratio,
    s.r,
    elasticity,
    push,
    -spin * dy * ratio,
    spin * dx * ratio,
  )
}
export function step(t, pressed, onHit) {
  const b = t.ball
  function points(object, value) {
    if (object.glow > 0) return
    object.glow = 0.13
    t.score += value
    t.effects.push({ x: b.x, y: b.y, life: 0.52, value })
    onHit(value)
  }
  t.effects = t.effects.filter((e) => (e.life -= tick) > 0)
  for (const [i, f] of t.flippers.entries()) {
    const delta = clamp((pressed[i] ? raised : rest) - f.angle, -tick * 12, tick * 9)
    f.angle += delta
    Object.assign(f, tip(f))
    if (t.live) lineHit(b, f, 0.56, 0, (f.side * delta) / tick)
  }
  if (!t.live) return
  t.time += tick
  b.vy += 755 * tick
  b.x += b.vx * tick
  b.y += b.vy * tick
  for (const s of t.rails) {
    s.glow = (s.glow || 0) - tick
    const boost = s.type !== 'rail'
    if (lineHit(b, s, boost ? 0.94 : 0.66, boost ? 310 + Math.random() * 115 : 0) && boost) {
      b.vy -= Math.random() * 65
      points(s, 25)
    }
  }
  for (const bumper of t.bumpers) {
    bumper.glow -= tick
    if (hit(b, bumper.x, bumper.y, bumper.r, 1.04, 460)) {
      points(bumper, 100)
      b.vx += (Math.random() - 0.5) * 31
    }
  }
  // One-way gate at the top of the launch chute.
  if (b.vy > 0 && b.x > 315 && b.y > 124 && b.y < 147) {
    b.y = 124
    b.vy = -65 - Math.random() * 195
    b.vx = -340 - Math.random() * 170
  }
  // Help the ball roll over the little seam at each pivot.
  if (
    b.y > 446 &&
    b.y < 465 &&
    Math.abs(b.vx) < 35 &&
    Math.abs(b.vy) < 35 &&
    Math.abs(Math.abs(b.x - 164) - 84) < 12
  )
    b.vx = b.x < 164 ? 78 : -78
  const speed = Math.hypot(b.vx, b.vy)
  if (speed > 970 && (b.x < 315 || b.vy > 0)) {
    b.vx *= 970 / speed
    b.vy *= 970 / speed
  }
  if (b.y > height + radius) {
    if (t.time < 3) {
      t.ball = { x: 332, y: 478, vx: 0, vy: 0 }
      t.live = false
      launch(t)
      onHit('save')
    } else {
      t.live = false
      t.over = t.number === 3
      if (!t.over) {
        t.number++
        t.ball = { x: 332, y: 478, vx: 0, vy: 0 }
      }
      onHit('drain')
    }
  }
}
