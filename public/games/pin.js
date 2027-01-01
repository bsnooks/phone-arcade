import { createTable, tick, launch, step } from './table.js'
import { painter } from './paint.js'
import { beep, read, save, pill } from '../platform.js'

function mount(root, { theme }, finish, signal) {
  root.classList.add('pinball')
  const t = createTable(theme),
    bestKey = 'best' + theme
  let best = read(bestKey, 0)
  root.innerHTML = `<div class="scorebar"><span>Score <b>0</b></span><span>Best <b>${best}</b></span><span>Ball <b>1/3</b></span></div>
    <div class="table"><canvas aria-label="Pinball playfield"></canvas>${pill('launch', 'Launch ball', 'play')}</div>
    <div class="controls"><button class="pill">Left</button><button class="pill">Right</button></div>`
  const draw = painter(root.querySelector('canvas'), theme)
  const [score, record, number] = root.querySelectorAll('b')
  const button = root.querySelector('[data-action=launch]')
  const pads = [...root.querySelectorAll('.controls button')]
  const pressed = [false, false]
  let paused = false,
    frame,
    prev,
    accumulated = 0
  function hit(value) {
    if (value === 'save') {
      t.savedUntil = performance.now() + 950
      return
    }
    if (value === 'drain') {
      beep(290, 0.3, 90)
      if (t.over) {
        finish('Game over!', `You scored ${t.score} points. Best score • ${best}`, t.score > 0)
      } else {
        button.hidden = false
        number.textContent = t.number + '/3'
      }
      return
    }
    beep(value === 100 ? 770 : 460, 0.09)
    score.textContent = t.score
    if (t.score > best) {
      best = t.score
      record.textContent = best
      save(bestKey, best)
    }
  }
  function start() {
    if (paused || t.live || t.over) return
    launch(t)
    button.hidden = true
    beep(190, 0.23, 930)
  }
  button.onclick = start
  function press(index, value) {
    if (paused || t.over) return
    if (value && !pressed[index]) beep(170, 0.045, 310)
    pressed[index] = value
    pads[index].classList.toggle('pressed', value)
  }
  function release() {
    pressed.fill(false)
    pads.forEach((b) => b.classList.remove('pressed'))
  }
  pads.forEach((pad, index) => {
    pad.onpointerdown = (e) => {
      e.preventDefault()
      pad.setPointerCapture(e.pointerId)
      press(index, true)
    }
    pad.onlostpointercapture = pad.onpointercancel = pad.onpointerup = () => press(index, false)
    pad.oncontextmenu = (e) => e.preventDefault()
    pad.onclick = (e) => {
      if (e.detail === 0) {
        press(index, true)
        setTimeout(() => press(index, false), 130)
      }
    }
  })
  function keyboard(e) {
    if (paused || t.over) return
    const index = ['ArrowLeft', 'ArrowRight'].indexOf(e.key)
    if (index !== -1) {
      e.preventDefault()
      press(index, e.type === 'keydown')
    }
    if (e.code === 'Space' && !t.live && e.type === 'keydown' && !e.repeat) {
      e.preventDefault()
      start()
    }
  }
  window.addEventListener('keydown', keyboard, { signal })
  window.addEventListener('keyup', keyboard, { signal })
  window.addEventListener('blur', release, { signal })
  function animate(now) {
    if (signal.aborted || paused) return
    accumulated += Math.min(0.05, (now - (prev ?? now)) / 1000)
    prev = now
    while (accumulated >= tick) {
      step(t, pressed, hit)
      accumulated -= tick
    }
    draw(t)
    if (!t.over) frame = requestAnimationFrame(animate)
  }
  frame = requestAnimationFrame(animate)
  return {
    pause(value) {
      if (value === paused || t.over) return
      paused = value
      release()
      if (paused) cancelAnimationFrame(frame)
      else {
        prev = null
        frame = requestAnimationFrame(animate)
      }
    },
    dispose() {
      cancelAnimationFrame(frame)
    },
  }
}

export default {
  id: 'pin',
  name: 'Pinball',
  color: 'purple',
  fields: [{ id: 'theme', label: 'Choose a table', values: ['Princess', 'Beach Vacation'] }],
  intro: 'Keep the ball bouncing with the left and right flippers.',
  help: 'Launch each ball, then tap Left and Right to flip. Use the space bar and arrow keys on a keyboard. Bumpers score 100 points and kickers score 25. You get three balls and a three-second ball save.',
  mount,
}
