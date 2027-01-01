import { pick } from '../../platform.js'

const roll = (low, high) => low + Math.floor(Math.random() * (high - low + 1))
export function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = roll(0, i)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Store decimal quantities in whole tenths or hundredths until display.
function fixed(n, places) {
  return (n / 10 ** places).toFixed(places)
}

function bridge(grade) {
  const places = grade - 3
  const step = pick(
    [
      [1, 2, 5, 10],
      [1, 2, 5],
      [2, 5, 10, 25],
    ][places],
  )
  const limit = grade === 3 ? 100 : 1000
  const left = roll(1, Math.floor(limit / step) - 6) * step
  const label = (i) => fixed(left + i * step, places)
  const answer = pick([1, 2, 4, 5])
  const start = answer < 3 ? 0 : 3
  return {
    type: 'line',
    title: 'The Rune Bridge',
    labels: [label(0), label(3), label(6)],
    answer,
    prompt: `Tap the stone at ${label(answer)} to cross the bridge.`,
    hint: `Each jump is ${fixed(step, places)}. Start at ${label(start)} and count forward.`,
    solution: `From ${label(start)}, ${answer - start === 1 ? 'one jump' : 'two jumps'} of ${fixed(step, places)} gets you to ${label(answer)}.`,
  }
}

function order(grade) {
  const places = grade - 3
  const base = grade === 3 ? 0 : roll(1, 8) * 100
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
    .slice(0, 3)
    .sort((a, b) => a - b)
  const [a, b, c] = digits
  const answer = [a * 10 + b, a * 10 + c, b * 10 + a, c * 10 + b].map((n) => fixed(base + n, places))
  const choices = shuffle(answer)
  if (choices.join() === answer.join()) choices.reverse()
  return {
    type: 'order',
    title: 'The Spiral Stairs',
    answer,
    choices,
    prompt: 'Tap the steps in order from least to greatest.',
    hint: `Compare the ${['tens', 'ones', 'tenths'][places]} first. If they match, look one place to the right.`,
    solution: `${answer.join(' < ')}. The first two steps differ only in the last digit.`,
  }
}

function clock() {
  const hour = roll(1, 12),
    minute = pick([15, 30, 45])
  const time = (h, m) => h + ':' + String(m).padStart(2, '0')
  const answer = time(hour, minute)
  return {
    type: 'clock',
    title: 'The Clock Tower',
    hour,
    minute,
    answer,
    prompt: 'The tower bell rings at the time shown. When is that?',
    choices: shuffle([
      answer,
      time((hour % 12) + 1, minute),
      time(hour, minute - 5),
      time(hour, minute / 5),
    ]),
    hint: 'The short hand shows the hour. Count by fives from 12 to the long hand.',
    solution: `The short hand is past ${hour}. Count by fives to the ${minute / 5} for ${minute} minutes. It’s ${answer}.`,
  }
}

function grid(grade) {
  const rows = grade === 3 ? roll(2, 4) : roll(3, 6),
    cols = grade === 3 ? roll(2, 5) : roll(5, 9)
  const base = { type: 'grid', title: 'The Crystal Vault', rows, cols }
  if (grade === 3)
    return {
      ...base,
      answer: rows * cols,
      prompt: 'How many crystals are in the vault?',
      hint: `Count ${cols} crystals in the first row. Add ${cols} more for each new row.`,
      solution: `Add the rows. ${Array(rows).fill(cols).join(' + ')} = ${rows * cols} crystals.`,
    }
  if (grade === 4)
    return {
      ...base,
      answer: rows * cols,
      prompt: 'Each tile is 1 m². What is the floor area in square metres?',
      hint: `Area covers the inside. Count ${cols} tiles across, then count the rows.`,
      solution: `${rows} rows × ${cols} tiles per row = ${rows * cols} tiles. The area is ${rows * cols} m².`,
    }
  return {
    ...base,
    answer: 2 * (rows + cols),
    prompt: 'Each tile is 1 m wide and 1 m long. How many metres around the floor?',
    hint: 'Perimeter measures the outside edge. Add one long side and one short side, then double.',
    solution: `Two sides of ${cols} m and two of ${rows} m give 2 × (${cols} + ${rows}) = ${2 * (cols + rows)} m.`,
  }
}

function potion(grade) {
  if (grade === 4) {
    const answer = roll(2, 9)
    return {
      type: 'shade',
      title: 'The Potion Shelf',
      parts: 10,
      answer,
      prompt: `Fill ${fixed(answer, 1)} of the potion bar. Tap the parts to colour them.`,
      hint: 'The whole bar has ten equal parts. Each part is one tenth, or 0.1.',
      solution: `${fixed(answer, 1)} is ${answer} tenths, so ${answer} of the 10 parts are filled.`,
    }
  }
  const parts = pick([5, 6, 8, 10]),
    a = roll(2, parts - 2),
    subtract = pick([true, false])
  const b = roll(1, subtract ? a - 1 : parts - a - 1)
  const answer = subtract ? a - b : a + b
  const op = subtract ? '−' : '+'
  return {
    type: 'shade',
    title: 'The Potion Shelf',
    parts,
    answer,
    prompt: `Mix ${a}/${parts} ${op} ${b}/${parts}. Tap to colour that fraction of the bar.`,
    hint: `The pieces stay the same size. Colour ${a} parts, then ${subtract ? 'clear' : 'add'} ${b}.`,
    solution: `The denominator stays ${parts}. Since ${a} ${op} ${b} = ${answer}, the potion fills ${answer}/${parts} of the bar.`,
  }
}

function coins(grade) {
  const subtract = pick([true, false])
  if (grade === 3) {
    const start = roll(21, 70)
    const change = pick([roll(2, 9), 10, 20])
    const answer = subtract ? start - change : start + change
    const direction = subtract ? 'back' : 'forward'
    const counting = change >= 10 ? 'by tens' : 'by ones'
    const steps = change >= 10 ? change / 10 : change
    return {
      type: 'number',
      title: 'The Dragon’s Hoard',
      columns: true,
      answer,
      prompt: subtract
        ? `You have ${start} coins. You give the dragon ${change}. How many are left?`
        : `You have ${start} coins. You find ${change} more. How many do you have now?`,
      equation: `${start} ${subtract ? '−' : '+'} ${change}`,
      hint: `Start at ${start}. Count ${direction} ${counting} for ${steps} ${steps === 1 ? 'step' : 'steps'}.`,
      solution: `Count ${direction} from ${start} to ${answer}. You have ${answer} ${answer === 1 ? 'coin' : 'coins'}.`,
    }
  }
  const a = roll(301, grade === 5 ? 8999 : 799)
  const b = roll(21, 199)
  const answer = subtract ? a - b : a + b
  const show = (n) => fixed(n, 2)
  const op = subtract ? '−' : '+'
  const round = Math.ceil(b / 10) * 10
  const adjusted = subtract ? a - round : a + round
  const extra = round - b
  return {
    type: 'number',
    title: 'The Dragon’s Hoard',
    columns: true,
    decimal: true,
    answer: show(answer),
    prompt: subtract
      ? 'How many grams of gold are left after buying a spell?'
      : 'How many grams of gold are in both chests?',
    equation: `${show(a)} ${op} ${show(b)}`,
    hint: 'Line up the decimal points. Work from hundredths to tenths to ones.',
    solution: extra
      ? `Try rounding. ${show(a)} ${op} ${show(round)} = ${show(adjusted)}. ${subtract ? 'Add back' : 'Subtract'} ${show(extra)} to get ${show(answer)}.`
      : `${show(a)} ${op} ${show(b)} = ${show(answer)}. Check by reversing the operation.`,
  }
}

function packs(grade) {
  const size = roll(1, 2) * 100 + roll(2, 99),
    groups = grade === 5 ? pick([10, 20]) + roll(1, 9) : roll(3, 8)
  const split = grade === 5 ? Math.floor(groups / 10) * 10 : Math.floor(size / 100) * 100
  const remainder = (grade === 5 ? groups : size) - split
  const factor = grade === 5 ? size : groups
  return {
    type: 'number',
    title: 'The Armoury',
    columns: true,
    answer: size * groups,
    prompt: `There are ${groups} crates of ${size} arrows. How many arrows in all?`,
    equation: `${size} × ${groups}`,
    hint: `Split ${split + remainder} into ${split} + ${remainder}. Multiply each part by ${factor}, then add.`,
    solution: `${factor} × ${split} = ${factor * split} and ${factor} × ${remainder} = ${factor * remainder}. Together that makes ${size * groups}.`,
  }
}

function seal(grade) {
  if (grade === 5) {
    const x = roll(3, 12),
      a = roll(2, 9),
      b = roll(3, 13)
    return {
      type: 'number',
      title: 'The Wizard’s Seal',
      answer: a * x + b,
      prompt: `The secret value of x is ${x}. What is this spell worth?`,
      equation: `${a} × x + ${b}`,
      hint: `Replace x with ${x}. Multiply first and then add ${b}.`,
      solution: `${a} × ${x} = ${a * x}. Adding ${b} gives ${a * x + b}.`,
    }
  }
  const groups = roll(3, 9)
  const answer = roll(4, 9) * 10 + roll(1, 9)
  const total = groups * answer
  return {
    type: 'number',
    title: 'The Griffin’s Nest',
    answer,
    prompt: `Share ${total} gems equally among ${groups} griffins. How many does each get?`,
    equation: `${total} ÷ ${groups}`,
    hint: `Give each griffin ${Math.floor(answer / 10) * 10} gems first. Split the remaining ${total % (groups * 10)} equally.`,
    solution: `Each gets ${answer}. Check by multiplying back. ${groups} × ${answer} = ${total}.`,
  }
}

// One small fact at a time, like CBE’s Grade 3 Equation Detective activity.
function truthGate() {
  const a = roll(2, 9)
  const b = roll(1, 9)
  const subtract = pick([true, false])
  const fact = subtract ? `${a + b} − ${b}` : `${a} + ${b}`
  const value = subtract ? a : a + b
  const shown = value + pick([0, 0, -1, 1])
  return {
    type: 'truth',
    title: 'The Truth Gate',
    prompt: 'Is this number sentence true or false?',
    equation: `${fact} = ${shown}`,
    choices: ['True', 'False'],
    answer: value === shown ? 'True' : 'False',
    hint: `Start at ${subtract ? a + b : a}. Count ${subtract ? 'back' : 'forward'} ${b}. Do you land on ${shown}?`,
    solution:
      value === shown
        ? `True! ${fact} makes ${value}. Both sides are the same.`
        : `False! ${fact} makes ${value}. The other side shows ${shown}.`,
  }
}

function balance() {
  const a = roll(3, 9),
    b = roll(12, 24)
  const value = a * b,
    split = 10
  const valid = [`${value} ÷ ${a} = ${b}`, `${a} × ${b} = ${a * split} + ${a * (b - split)}`]
  const falsehoods = [`${b} × ${a} = ${value + a}`, `${value} ÷ ${b} = ${a + 1}`]
  return {
    type: 'balance',
    title: 'The Truth Gate',
    answer: valid,
    choices: shuffle([...valid, ...falsehoods]),
    prompt: 'Light both spells that make true equations.',
    hint: `Start with ${a} × ${b}. Use that fact to check the division spells. Both sides of = must match.`,
    solution: `${a} × ${b} = ${value}. Dividing by ${a} gives ${b}, and ${a * split} + ${a * (b - split)} also makes ${value}.`,
  }
}

export function makeRun(grade) {
  return [
    pick([bridge, order]),
    pick(grade === 3 ? [grid, clock] : [grid, potion]),
    grade === 3 ? coins : pick([coins, packs]),
    grade === 3 ? truthGate : pick([seal, balance]),
  ].map((make) => make(grade))
}

export function correct(p, input) {
  switch (p.type) {
    case 'order':
      return p.answer.every((n, i) => input[i] === n) && input.length === p.answer.length
    case 'balance':
      return input.length === p.answer.length && p.answer.every((n) => input.includes(n))
    case 'shade':
      return new Set(input).size === p.answer
    case 'truth':
    case 'clock':
    case 'line':
      return p.answer === input
    default:
      return /^\d+(\.\d{0,2})?$/.test(input) && Number(input) === Number(p.answer)
  }
}
