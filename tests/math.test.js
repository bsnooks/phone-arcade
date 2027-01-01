import test from 'node:test'
import assert from 'node:assert/strict'
import { makeRun, correct } from '../public/games/math/puzzles.js'
import { empty, ready, change, keypad } from '../public/games/math/controls.js'
import { bonusScore } from '../public/games/math/bonus.js'

// Replay the same random draws on every test run.
function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}
function calculate(text) {
  const [a, op, b] = text.trim().split(' ')
  if (!op) return Number(a)
  return { '+': Number(a) + Number(b), '−': a - b, '×': a * b, '÷': a / b }[op]
}
function solve(p, grade) {
  switch (p.type) {
    case 'truth': {
      const [left, right] = p.equation.split(' = ')
      return [calculate(left) === Number(right) ? 'True' : 'False']
    }
    case 'clock':
      assert.equal(new Set(p.choices).size, 4)
      return [p.hour + ':' + String(p.minute).padStart(2, '0')]
    case 'order':
      assert.equal(new Set(p.choices).size, 4)
      return [...p.choices].sort((a, b) => Number(a) - Number(b))
    case 'balance':
      return p.choices.filter((s) => {
        const [left, right] = s.split(' = ')
        return calculate(left) === calculate(right)
      })
    case 'grid':
      return String(grade === 5 ? 2 * (p.rows + p.cols) : p.rows * p.cols).split('')
    case 'line': {
      const [left, mid, right] = p.labels.map(Number)
      assert.ok(Math.abs(mid - (right + left) / 2) < 1e-8)
      const target = Number(p.prompt.match(/[\d.]+/)[0])
      const pos = (6 * (target - left)) / (right - left)
      assert.ok(Math.abs(pos - Math.round(pos)) < 1e-8)
      assert.ok([1, 2, 4, 5].includes(Math.round(pos)))
      return [String(Math.round(pos))]
    }
    case 'shade': {
      const [a, b, c, d] = p.prompt.match(/\d+/g).map(Number)
      const count = grade === 4 ? b : a + (p.prompt.includes('−') ? -c : c)
      if (grade === 5) assert.ok(b === p.parts && d === p.parts)
      assert.ok(count > 0 && count < p.parts)
      return Array.from({ length: count }, (_, i) => String(i))
    }
    case 'number': {
      const n = p.equation.includes(' x ')
        ? calculate(p.equation.split(' + ')[0].replace('x', p.prompt.match(/\d+/)[0])) +
          Number(p.equation.split(' + ')[1])
        : calculate(p.equation)
      if (grade === 3) assert.ok(n > 0 && n <= 100 && Number.isInteger(n))
      return (p.decimal ? n.toFixed(2) : String(n)).split('')
    }
  }
}
test('generated puzzles can be solved through the game controls in each grade', (t) => {
  t.mock.method(Math, 'random', seeded(42))
  for (const grade of [3, 4, 5]) {
    const types = new Set()
    for (let i = 0; i < 300; i++) {
      const run = makeRun(grade)
      assert.equal(run.length, 4)
      if (grade === 3) {
        assert.equal(run[3].type, 'truth')
        assert.doesNotMatch(JSON.stringify(run), /[×÷]/)
      }
      for (const p of run) {
        types.add(p.type)
        assert.ok(p.hint && p.solution)
        let input = empty(p)
        assert.ok(!ready(p, input))
        assert.ok(!correct(p, input))
        const steps = solve(p, grade)
        if (p.type === 'balance') assert.equal(steps.length, 2)
        if (p.type === 'clock') assert.ok(p.choices.includes(steps[0]))
        for (const v of steps) input = change(p, input, v)
        assert.ok(ready(p, input))
        assert.ok(correct(p, input), JSON.stringify({ p, input }))
        const wrong = keypad(p) ? '0' : p.type === 'line' ? 0 : p.type === 'clock' ? '13:99' : []
        assert.ok(!correct(p, wrong))
      }
    }
    assert.deepEqual(
      types,
      new Set([
        grade === 3 ? 'truth' : 'balance',
        'grid',
        'line',
        'number',
        'order',
        grade === 3 ? 'clock' : 'shade',
      ]),
    )
  }
})
test('decimal entry accepts equivalent notation and supports correction', () => {
  const p = { type: 'number', decimal: true, answer: '7.50' }
  assert.ok(correct(p, '7.5'))
  assert.equal(change(p, '7.55', '1'), '7.55')
  assert.equal(change(p, '7.55', 'delete'), '7.5')
  assert.equal(change(p, '7.5', '.'), '7.5')
  assert.equal(change(p, '7.5', 'reset'), '')
  assert.equal(change(p, '', '.'), '0.')
})
test('stars give at most 30 points and the middle zone is best', () => {
  assert.deepEqual([0, 20, 40, 50, 60, 80, 100].map(bonusScore), [10, 20, 30, 30, 30, 20, 10])
})

test('Grade 3 ends with one small addition or subtraction fact, with both outcomes possible', (t) => {
  t.mock.method(Math, 'random', seeded(124))
  const outcomes = new Set()
  for (let i = 0; i < 100; i++) {
    const [first, second, , gate] = makeRun(3)
    assert.ok((first.labels ?? first.choices).every((v) => Number(v) <= 100))
    if (second.type === 'grid') assert.ok(second.answer <= 20)
    else assert.ok([15, 30, 45].includes(second.minute))
    assert.match(gate.equation, /^\d+ [−+] \d+ = \d+$/)
    assert.ok(gate.equation.match(/\d+/g).every((n) => Number(n) <= 20))
    const [answer] = solve(gate, 3)
    const wrong = answer === 'True' ? 'False' : 'True'
    assert.ok(!correct(gate, change(gate, null, wrong)))
    assert.ok(correct(gate, change(gate, wrong, answer)))
    outcomes.add(answer)
  }
  assert.deepEqual(outcomes, new Set(['True', 'False']))
})
