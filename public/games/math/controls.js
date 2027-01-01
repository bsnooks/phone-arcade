import { icon } from '../../art.js'

export const keypad = (p) => p.type === 'number' || p.type === 'grid'
export const empty = (p) => (keypad(p) ? '' : ['line', 'clock', 'truth'].includes(p.type) ? null : [])
export function ready(p, input) {
  if (keypad(p)) return /\d/.test(input) && !input.endsWith('.')
  if (p.type === 'order') return input.length === p.answer.length
  if (p.type === 'balance') return input.length === 2
  if (p.type === 'shade') return !!input.length
  return input !== null
}

export function change(p, input, value) {
  if (value === 'reset') return empty(p)
  if (keypad(p)) {
    if (value === 'delete') return input.slice(0, -1)
    if (value === '.') return p.decimal && !input.includes('.') ? (input || '0') + '.' : input
    if (!/^\d$/.test(value) || input.split('.')[1]?.length === 2 || input.length >= 7) return input
    return input === '0' ? value : input + value
  }
  if (p.type === 'line') return Number(value)
  if (p.type === 'clock' || p.type === 'truth') return value
  if (input.includes(value)) return input.filter((v) => v !== value)
  if (p.type === 'balance' && input.length === 2) return [input[1], value]
  return [...input, value]
}

function clock(hour, minute) {
  const hand = (angle, length, width, colour) =>
    `<path transform="rotate(${angle})" d="M0 3V-${length}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`
  return `<svg class="dial" viewBox="-70 -70 140 140" role="img" aria-label="Clock face. Short hand between ${hour} and ${(hour % 12) + 1}, long hand on ${minute / 5}.">
  <circle r="68" fill="#ffce40" stroke="currentColor" stroke-width="3"/>
  <circle r="61" fill="white" stroke="currentColor" stroke-width="2"/>
  ${Array.from({ length: 12 }, (_, i) => `<text text-anchor="middle" x="${49 * Math.sin((i * Math.PI) / 6)}" y="${5 - 49 * Math.cos((i * Math.PI) / 6)}" fill="currentColor">${i || 12}</text>`).join('')}
  ${hand(hour * 30 + minute / 2, 27, 6, '#271c3e')}${hand(minute * 6, 39, 4, '#c62968')}
  <circle r="4" fill="#271c3e"/></svg>`
}
const tile = (value, label, description = '', cls = '') =>
  `<button class="choice ${cls}" data-value-input="${value}" ${description ? `aria-label="${description}"` : ''}>${label}</button>`
function inputPanel(p) {
  if (p.columns) {
    const [left, sign, right] = p.equation.split(' ')
    return `<div class="equation"><span>${p.equation}</span><span class="columns" aria-label="${p.equation}">${left}<br>${sign} ${right}</span> = <output></output></div>`
  }
  if (p.type === 'number') return `<div class="equation">${p.equation} = <output></output></div>`
  return `<div class="tile-grid" aria-label="${p.rows} rows by ${p.cols} columns" role="img" style="--cols:${p.cols}">${(p.grade === 3 ? '<i></i>' : '<b></b>').repeat(p.rows * p.cols)}</div>
    <div class="grid-answer">Answer <output></output></div>`
}
export function controls(p, grade) {
  const reset = tile('reset', icon('retry'), 'Clear answer')
  if (keypad(p))
    return `${inputPanel({ ...p, grade })}
    <div class="digits">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => tile(n, n)).join('')}
    ${p.decimal ? tile('.', '.', 'Decimal point') : reset}${tile(0, 0)}${tile('delete', '⌫', 'Delete digit')}</div>`
  switch (p.type) {
    case 'line':
      return `<div class="bridge">
      ${Array.from({ length: 7 }, (_, i) => tile(i, '', `Stone ${i + 1}${i % 3 === 0 ? ', ' + p.labels[i / 3] : ''}`, 'stone')).join('')}</div>
      <div class="benchmarks">${p.labels.map((label) => `<span>${label}</span>`).join('')}</div>`
    case 'shade':
      return `<div class="fraction-bar" style="--parts:${p.parts}">${Array.from({ length: p.parts }, (_, i) => tile(i, '', 'Part ' + (i + 1))).join('')}</div>
    <output></output>`
    case 'order':
      return `<div class="steps"><output></output>${reset}</div><div class="pair-grid">${p.choices.map((v) => tile(v, v)).join('')}</div>`
    case 'balance':
      return `<div class="spells">${p.choices.map((v) => tile(v, v)).join('')}</div>`
    case 'truth':
    case 'clock':
      return `${p.type === 'truth' ? `<div class="equation">${p.equation}</div>` : clock(p.hour, p.minute)}<div class="pair-grid">${p.choices.map((v) => tile(v, v)).join('')}</div>`
  }
}
export function update(root, p, input) {
  const out = root.querySelector('output')
  if (keypad(p)) {
    out.textContent = input || '?'
  } else {
    for (const btn of root.querySelectorAll('[data-value-input]')) {
      const v = btn.dataset.valueInput
      if (v === 'reset') continue
      const chosen = Array.isArray(input) ? input.includes(v) : String(input) === v
      btn.setAttribute('aria-pressed', chosen)
      if (p.type === 'order') btn.dataset.rank = chosen ? input.indexOf(v) + 1 : ''
    }
    if (p.type === 'shade') out.textContent = input.length + ' / ' + p.parts
    if (p.type === 'order') out.textContent = p.choices.map((_, i) => input[i] ?? '___').join(' < ')
  }
  root.querySelector('[data-step=check]').disabled = !ready(p, input)
}
