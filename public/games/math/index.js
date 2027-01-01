import { beep, pill, read, save } from '../../platform.js'
import { icon } from '../../art.js'
import { makeRun, correct } from './puzzles.js'
import { change, controls, empty, keypad, ready, update } from './controls.js'
import { bonusGame } from './bonus.js'

const storage = 'mathEscape'
let localStats = { escapes: 0, best: 0 }
const stats = () => read(storage, localStats)
function remember(record) {
  localStats = record
  save(storage, record)
}
function records() {
  const { escapes, best } = stats()
  return `<div class="escape-record"><span>Total escapes <b>${escapes}</b></span><span>Best <b>${best} pts</b></span></div>`
}
const key = `<svg viewBox="0 0 32 32" aria-hidden="true" class="magic-key"><path fill="currentColor" stroke="#211530" stroke-width="1.7" stroke-linejoin="round" fill-rule="evenodd" d="M14 16A9 9 0 1 1 18 20L8 30H2v-6h4v-4h4zM18 10a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0"/></svg>`

// The arch, hinge and lock line up with the 1080 × 537 dungeon artwork.
// Keep the door on its own HTML plane so perspective works on mobile Safari.
function passage(from) {
  const art = '<image href="art/dungeon.webp" width="1080" height="537"/>'
  return `<div class="passage room-${from}" aria-hidden="true">
    <svg viewBox="0 0 1080 537">
      <clipPath id="wall"><path clip-rule="evenodd" d="M0 0 H1080 V537 H0 Z M390 431 V232 A150 150 0 0 1 690 232 V431 Z"/></clipPath>
      <g clip-path="url(#wall)">${art}</g>
    </svg>
    <div class="doorway">
      <svg class="door-leaf" viewBox="390 82 300 349">
        ${art}
        <!-- Continue adjacent planks and ironwork behind the moving lock. -->
        <svg x="477" y="165" width="63" height="184" viewBox="407 165 63 184">${art}</svg>
        <svg x="540" y="165" width="64" height="184" viewBox="611 165 64 184">${art}</svg>
        <path d="M540 164v185" stroke="#280d10" stroke-width="5"/>
      </svg>
    </div>
    <svg class="padlock" viewBox="0 0 1080 537">
      <defs>
        <path id="shackle" d="M514 262V226a28 28 0 0 1 56 0v16"/>
        <linearGradient id="brass">
          <stop stop-color="#ff9500"/><stop offset=".3" stop-color="#fff281"/>
          <stop offset=".55" stop-color="#ffb500"/><stop offset="1" stop-color="#ff8d00"/>
        </linearGradient>
        <clipPath id="lock-body"><path d="M492 251Q492 240 502 240H581Q592 240 592 251V281C592 342 492 342 492 281Z"/></clipPath>
      </defs>
      <g class="shackle" fill="none">
        <use href="#shackle" stroke="#290f0c" stroke-width="21"/>
        <use href="#shackle" stroke="url(#brass)" stroke-width="15"/>
        <use href="#shackle" stroke="#fff8ab" stroke-width="3" x="-3" y="-2"/>
      </g>
      <g clip-path="url(#lock-body)">${art}</g>
      <path class="lock-glint" fill="#fffde1" stroke="#ffce34" stroke-width="2" d="M597 159l7 26 21 7-21 6-7 27-7-27-21-6 21-7z"/>
    </svg>
  </div>`
}

function mount(root, { grade: gradeIndex }, _finish, signal) {
  const grade = gradeIndex + 3
  const rooms = makeRun(grade)
  let room = 0,
    score = 0,
    p,
    input,
    phase,
    attempts,
    bonus
  root.classList.add('escape')
  const button = (step, name) => `<button class="pill" data-step="${step}">${name}</button>`
  function scene(cleared, body) {
    const escaped = cleared === rooms.length
    const arriving = phase === 'solved' || phase === 'escaped'
    const label = `Room ${cleared + 1} of ${rooms.length}`
    root.innerHTML = `<div class="quest-hud">
      <span>Grade ${grade}</span>
      <div class="keys" role="img" aria-label="${cleared} of ${rooms.length} keys">${rooms.map((_, i) => `<i class="${i < cleared ? 'earned' : ''}">${key}</i>`).join('')}</div>
      <span>${icon('star')} ${score} pts</span>
    </div>
    <div class="quest-panel">
      <div class="view room-${cleared} ${arriving ? 'arriving' : ''} ${escaped ? 'outside' : ''} ${p.type === 'grid' ? 'compact' : ''}">
        <div class="scenery"></div>
        ${arriving ? passage(room) : ''}
        <img src="art/math.webp" alt="Adriana with the magic key">
        ${!escaped ? `<span>${label}</span>` : ''}
      </div>
      <section class="parchment">${body}</section>
    </div>`
    root.querySelector('h3')?.focus({ preventScroll: true })
    scrollTo(0, 0)
  }

  function begin() {
    phase = 'puzzle'
    p = rooms[room]
    input = empty(p)
    attempts = 0
    scene(
      room,
      `<h3 tabindex="-1">${p.title}</h3><p class="prompt">${p.prompt}</p>
      <div class="puzzle puzzle-${p.type}">${controls(p, grade)}</div>
      <div class="clue" role="status"></div>
      <div class="quest-actions">${button('hint', 'Hint')}${button('check', 'Check answer')}</div>`,
    )
    update(root, p, input)
  }
  function clue(text) {
    const node = root.querySelector('.clue')
    node.textContent = text
    if (p.columns) root.querySelector('.equation').classList.add('stacked')
    if (node.getBoundingClientRect().bottom > innerHeight) node.scrollIntoView({ block: 'nearest' })
  }
  function edit(value) {
    input = change(p, input, value)
    update(root, p, input)
    beep(340, 0.04)
  }
  function check() {
    if (!ready(p, input)) return
    if (!correct(p, input)) {
      attempts++
      beep(260, 0.12, 210)
      clue('Try again. ' + (attempts > 1 ? p.solution : p.hint))
      if (keypad(p) || p.type === 'order') {
        input = empty(p)
        update(root, p, input)
      }
      return
    }
    score += 100
    const escaped = room + 1 === rooms.length
    phase = escaped ? 'escaped' : 'solved'
    if (escaped) {
      const previous = stats()
      remember({ escapes: previous.escapes + 1, best: Math.max(score, previous.best) })
    }
    beep(480, 0.32, escaped ? 1690 : 1050)
    scene(
      room + 1,
      `<div class="reward">${key} +100 pts</div>
      <h3 tabindex="-1">${escaped ? 'You escaped!' : 'Key collected!'}</h3>
      <p>${p.solution}</p>
      ${escaped ? `${records()}${button('bonus', 'Play a bonus game')}${button('skip', 'Skip bonus')}` : button('next', 'Continue')}`,
    )
  }

  function end(points) {
    if (!['escaped', 'bonus'].includes(phase)) return
    phase = 'done'
    bonus?.dispose()
    bonus = null
    score += points
    const previous = stats()
    if (score > previous.best) remember({ ...previous, best: score })
    beep(600, 0.29, 1400)
    scene(
      rooms.length,
      `<div class="reward">${icon('star')} ${score} pts</div>
      <h3 tabindex="-1">Dungeon cleared!</h3>
      <p>${rooms.length} keys collected${points ? ' and ' + points + ' bonus points' : ''}. You’re free!</p>
      ${records()}${pill('again', 'Play again', 'retry')}${pill('setup', 'Choose grade')}${pill('back', 'Arcade')}`,
    )
  }

  root.addEventListener(
    'click',
    (e) => {
      const btn = e.target.closest('button')
      if (!btn || btn.disabled) return
      const { step, valueInput } = btn.dataset
      if (phase === 'puzzle') {
        if (valueInput !== undefined) edit(valueInput)
        if (step === 'hint') clue(p.hint)
        if (step === 'check') check()
      } else if (phase === 'solved' && step === 'next') {
        room++
        begin()
      } else if (phase === 'escaped' && step === 'bonus') {
        phase = 'bonus'
        scene(rooms.length, `<div class="bonus"></div>${button('skip', 'Skip bonus')}`)
        bonus = bonusGame(root.querySelector('.bonus'), end)
      } else if (step === 'skip') end(0)
    },
    { signal },
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        phase !== 'puzzle' ||
        !keypad(p) ||
        document.querySelector('dialog[open]') ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      if (/^[0-9.]$/.test(e.key)) edit(e.key)
      else if (e.key === 'Backspace') edit('delete')
      else if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') check()
      else return
      e.preventDefault()
    },
    { signal },
  )
  begin()
  return { pause: (state) => bonus?.pause(state), dispose: () => bonus?.dispose() }
}
export default {
  id: 'math',
  name: 'Math Escape',
  color: 'pink',
  intro: 'Help Adriana escape the dungeon! Solve four puzzles to collect four magic keys.',
  help: 'Earn a key and 100 points in each room. Use a hint or try again as often as you like. The fourth key counts as an escape. A bonus game can add up to 30 points.',
  fields: [{ id: 'grade', label: 'Choose your grade', values: ['Grade 3', 'Grade 4', 'Grade 5'] }],
  extra: records,
  mount,
}
