import { beep, pick, mode, difficulty } from '../platform.js'

// Edges name their neighboring boxes, so a single stroke can score twice.
export function makeGrid(n) {
  const edges = []
  for (let row = 0; row <= n; row++)
    for (let col = 0; col <= n; col++) {
      const box = row * n + col
      if (col < n)
        edges.push({
          row,
          col,
          axis: 'h',
          boxes: [...(row ? [box - n] : []), ...(row < n ? [box] : [])],
        })
      if (row < n)
        edges.push({
          row,
          col,
          axis: 'v',
          boxes: [...(col ? [box - 1] : []), ...(col < n ? [box] : [])],
        })
    }
  return { edges, sides: Array(n * n).fill(0) }
}
export function claim(edge, sides, player) {
  if (edge.owner !== undefined) return []
  edge.owner = player
  return edge.boxes.filter((i) => ++sides[i] === 4)
}
// Count the forced captures offered by a move, including chains.
function sacrifice(edge, edges, sides) {
  const counts = [...sides],
    taken = new Set([edge])
  edge.boxes.forEach((i) => counts[i]++)
  let cost = 0
  for (;;) {
    const next = edges.find((e) => !taken.has(e) && e.boxes.some((i) => counts[i] === 3))
    if (!next) return cost
    taken.add(next)
    for (const i of next.boxes) if (++counts[i] === 4) cost++
  }
}
export function dotsMove({ edges, sides }, level) {
  const free = edges.filter((e) => e.owner === undefined)
  if (level === 0) return pick(free)
  const boxes = free.map((e) => e.boxes.filter((i) => sides[i] === 3).length)
  const most = Math.max(...boxes)
  if (most || level === 1) return pick(free.filter((_, i) => boxes[i] === most))
  const cost = free.map((e) => sacrifice(e, free, sides))
  const least = Math.min(...cost)
  return pick(free.filter((_, i) => cost[i] === least))
}
const colors = ['#ff70a3', '#60bfff', '#83de87', '#ffc349']
function mount(root, { mode, size, level }, finish, signal) {
  const n = size + 2,
    solo = mode === 0
  const names = solo ? ['You', 'CPU'] : Array.from({ length: mode + 1 }, (_, i) => 'P' + (i + 1))
  const score = names.map(() => 0)
  const grid = makeGrid(n)
  const { edges, sides } = grid
  let turn = 0,
    done = false
  root.innerHTML = `<div class="scores"></div>
    <div class="panel dotboard"><div class="grid" style="--n:${n}"></div></div>
    <h3 class="status" role="status"></h3>
    <p>Tap a line to connect two dots.<br>Make a box to take another turn!</p>`
  const board = root.querySelector('.grid')
  const status = root.querySelector('.status')
  const label = (p) => (solo ? (p ? 'Computer’s' : 'Your') : `Player ${p + 1}’s`)
  function place(row, col, cls, tag = 'span') {
    const node = document.createElement(tag)
    node.className = cls
    node.style.left = (col / n) * 100 + '%'
    node.style.top = (row / n) * 100 + '%'
    board.append(node)
    return node
  }
  const cells = sides.map((_, i) => place(Math.floor(i / n), i % n, 'square'))
  for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) place(r, c, 'dot')
  for (const e of edges) {
    const node = place(e.row, e.col, 'edge ' + e.axis, 'button')
    e.node = node
    node.setAttribute(
      'aria-label',
      `${e.axis === 'h' ? 'Horizontal' : 'Vertical'} line at row ${e.row + 1}, column ${e.col + 1}`,
    )
    node.onclick = () => {
      if (!solo || turn === 0) move(e)
    }
  }
  function update(extra = false) {
    root.querySelector('.scores').innerHTML = names
      .map(
        (name, i) =>
          `<span class="${turn === i ? 'current' : ''}" style="--player:${colors[i]}">${name} <b>${score[i]}</b></span>`,
      )
      .join('')
    status.textContent = label(turn) + (extra ? ' turn again!' : ' turn')
    status.style.background = colors[turn]
  }
  function move(edge) {
    if (done || edge.owner !== undefined || signal.aborted) return
    const closed = claim(edge, sides, turn)
    edge.node.disabled = true
    edge.node.style.setProperty('--player', colors[turn])
    for (const i of closed) {
      cells[i].style.background = colors[turn]
      cells[i].textContent = names[turn]
      score[turn]++
    }
    beep(closed.length ? 830 : 365, closed.length ? 0.19 : 0.06)
    if (!closed.length) turn = (turn + 1) % names.length
    update(closed.length)
    if (sides.every((v) => v === 4)) {
      done = true
      const best = Math.max(...score)
      const winners = names.filter((_, i) => score[i] === best)
      const title =
        winners.length > 1 ? 'It’s a tie!' : winners[0] === 'You' ? 'You win!' : winners[0] + ' wins!'
      status.textContent = title
      setTimeout(() => {
        if (!signal.aborted)
          finish(
            title,
            names.map((name, i) => name + ' • ' + score[i]).join('　'),
            !solo || score[0] > score[1],
          )
      }, 650)
    } else if (solo && turn === 1) {
      setTimeout(() => {
        if (!signal.aborted) move(dotsMove(grid, level))
      }, 440)
    }
  }
  update()
}
export default {
  id: 'dots',
  name: 'Dots & Boxes',
  color: 'gold',
  intro: 'Close the most boxes to win!',
  help: 'Tap a dotted line to draw it. Finish the fourth side of a box to score a point and go again. The player with the most boxes wins.',
  fields: [
    { ...mode, values: ['1', '2', '3', '4'] },
    difficulty,
    {
      id: 'size',
      label: 'Grid size in boxes',
      values: ['2 × 2', '3 × 3', '4 × 4', '5 × 5'],
      default: 1,
    },
  ],
  mount,
}
