import test from 'node:test'
import assert from 'node:assert/strict'
import { winningLine, ticMove } from '../public/games/tic.js'
import { makeGrid, claim, dotsMove } from '../public/games/dots.js'
import { step, createTable, launch } from '../public/games/table.js'
import hang from '../public/games/hang.js'

test('medium blocks threats and prioritizes winning', () => {
  assert.equal(ticMove(['X', 'X', '', '', 'O', '', '', '', ''], 1), 2)
  assert.equal(ticMove(['X', 'X', '', 'O', 'O', '', '', '', ''], 1), 5)
})
test('hard tic tac toe survives every human reply', () => {
  const b = Array(9).fill('')
  function visit() {
    for (let i = 0; i < 9; i++) {
      if (b[i]) continue
      b[i] = 'X'
      assert.equal(winningLine(b), undefined)
      if (b.includes('')) {
        const cpu = ticMove(b, 2)
        assert.equal(b[cpu], '')
        b[cpu] = 'O'
        if (!winningLine(b)) visit()
        b[cpu] = ''
      }
      b[i] = ''
    }
  }
  visit()
})
test('one stroke can complete two distinct boxes once', () => {
  const { edges, sides } = makeGrid(2)
  const middle = edges.find((e) => e.axis === 'v' && e.row === 0 && e.col === 1)
  for (const e of edges) if (e !== middle) claim(e, sides, 0)
  assert.deepEqual([...claim(middle, sides, 1)].sort(), [0, 1])
  assert.deepEqual(claim(middle, sides, 0), [])
})
test('all grid sizes and levels score each box exactly once', () => {
  for (let n = 2; n <= 5; n++)
    for (let level = 0; level < 3; level++) {
      const grid = makeGrid(n),
        scored = []
      for (let i = 0; i < 2 * n * (n + 1); i++)
        scored.push(...claim(dotsMove(grid, level), grid.sides, i % 4))
      assert.equal(new Set(scored).size, n * n)
      assert.equal(scored.length, n * n)
    }
})
test('Hangman supplies valid secret words', () => {
  for (const w of hang.defaults().list) assert.match(w, /^[A-Z]{2,12}$/)
})
test('both tables launch into the field, flippers react, three drains end a game', () => {
  for (const theme of [0, 1]) {
    const t = createTable(theme)
    launch(t)
    for (let i = 0; i < 180; i++) step(t, [true, false], () => {})
    assert.ok(t.ball.x < 305)
    assert.ok(t.flippers[0].angle < 0 && t.flippers[1].angle > 0)
    for (let i = 1; i <= 3; i++) {
      launch(t)
      t.ball.y = 590
      t.time = 4
      step(t, [false, false], () => {})
      assert.equal(t.over, i === 3)
    }
  }
})
