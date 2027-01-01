import { icon, portrait, brand, scene } from './art.js'
import { beep, sound, toggleSound, circle, pill, read } from './platform.js'
import tic from './games/tic.js'
import dots from './games/dots.js'
import pin from './games/pin.js'
import hang from './games/hang.js'
import math from './games/math/index.js'

// Gallery order follows this list. Append new games unless another position is requested.
const games = [tic, dots, pin, hang, math]
const app = document.querySelector('#app')
const dialog = document.querySelector('dialog')
document.querySelector('#scene').innerHTML = scene
const soundButton = () =>
  circle('sound', sound ? 'Mute sound' : 'Turn on sound', sound ? 'sound' : 'mute')
let game, options, session, modal, result
let updateReady = false
let offline = 'Connecting for offline play…'
function offlineMessage(message) {
  offline = message
  const status = dialog.querySelector('#offline')
  if (status) status.textContent = message
}
const preferences = new Map()

function home() {
  session?.dispose()
  session = game = result = null
  closeDialog()
  app.innerHTML = `<section class="home">
    <div class="tools">
      ${soundButton()}
      <small class="version">__ARCADE_VERSION__
        <button data-action="gear" ${updateReady ? '' : 'hidden'}>Update ready</button>
      </small>
      ${circle('gear', 'Settings')}
    </div>
    ${brand}
    <h2 class="choose">${icon('rays')}Pick a game${icon('rays')}</h2>
    <div class="gallery">${games
      .map(
        (
          g,
        ) => `<button class="tile ${g.id}" style="--color:var(--${g.color})" data-game="${g.id}" aria-label="Play ${g.name}">
      <span class="tile-info"><span class="label">${g.name}</span><span class="play">${icon('play')} Play</span></span>
      <img src="art/${g.id}.webp" alt="">${[1, 2, 3].map((i) => icon('spark', 's' + i)).join('')}
    </button>`,
      )
      .join('')}</div>
    <div class="lives" aria-hidden="true">${icon('heart').repeat(3)}</div>
  </section>`
  scrollTo(0, 0)
}

function popup(kind, title, content) {
  modal = kind
  dialog.style.setProperty('--accent', game ? `var(--${game.color})` : 'var(--gold)')
  dialog.innerHTML = `${circle('close', 'Close')}<h2 id="dialog-title">${title}</h2>${content}`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function closeDialog() {
  modal = null
  dialog.close()
  dialog.innerHTML = ''
  session?.pause?.(false)
}
function setup() {
  popup(
    'setup',
    game.name,
    `
    <img class="preview" src="art/${game.id}.webp" alt="">
    <p>${game.intro}</p>
    ${game.fields
      .filter((f) => !f.show || f.show(options))
      .map(
        (f) => `
    <fieldset><legend>${f.label}</legend>
      <div class="choices">${f.values.map((v, i) => `<button data-key="${f.id}" data-value="${i}" class="choice" aria-pressed="${options[f.id] === i}">${v}</button>`).join('')}</div>
    </fieldset>`,
      )
      .join('')}
    ${game.extra?.(options) ?? ''}
    ${pill('start', 'Start game', 'play')}`,
  )
}
function settings() {
  popup(
    'settings',
    'Settings',
    `
    <div class="setting">Sound effects ${soundButton()}</div>
    <h3>Pinball best scores</h3>
    ${pin.fields[0].values.map((v, i) => `<div class="setting">${v}<b>${read('best' + i, 0)}</b></div>`).join('')}
    <h3>Play from your Home Screen</h3>
    <p>In Safari on your iPhone, tap Share ${icon('share')} and choose <strong>Add to Home Screen</strong>. Leave <strong>Open as Web App</strong> on if shown, then tap Add.</p>
    <p id="offline" role="status">${offline}</p>
    ${pill('close', 'Done')}`,
  )
}
function start() {
  const config = { ...options }
  if (game.prepare && !game.prepare(config, dialog)) return
  session?.dispose()
  session = null
  closeDialog()
  result = null
  preferences.set(game.id, { ...options })
  app.innerHTML = `<section class="game" style="--accent:var(--${game.color})">
    <header>${circle('back', 'Back to arcade')}<h2>${game.name}</h2>${soundButton()}${circle('help', 'Game menu')}</header>
    <div class="stage"></div>
  </section>`
  scrollTo(0, 0)
  const controller = new AbortController()
  const instance = game.mount(app.querySelector('.stage'), config, finish, controller.signal)
  session = {
    pause: instance?.pause,
    dispose() {
      controller.abort()
      instance?.dispose?.()
    },
  }
}
function finish(title, message, win = true) {
  result = { title, message }
  beep(win ? 470 : 310, 0.35, win ? 1350 : 100)
  if (!dialog.open) showResult()
}
function showResult() {
  popup(
    'end',
    result.title,
    `${portrait}<p>${result.message}</p>${pill('again', 'Play again', 'retry')}${pill('back', 'Arcade')}`,
  )
}
function menu() {
  session.pause?.(true)
  popup(
    'menu',
    game.name,
    `<h3>How to play</h3><p>${game.help}</p>${pill('close', result ? 'View board' : 'Resume', 'play')}${pill('setup', 'Game options')}${pill('back', 'Arcade')}`,
  )
}
function dismiss() {
  closeDialog()
  if (!session) {
    game = null
    return
  }
  if (result && !app.querySelector('[data-action="again"]')) {
    app
      .querySelector('.stage')
      .insertAdjacentHTML(
        'beforeend',
        `<div class="recap"><h3>${result.title}</h3>${pill('again', 'Play again', 'retry')}</div>`,
      )
  }
}
dialog.addEventListener('cancel', (e) => {
  e.preventDefault()
  dismiss()
})
document.addEventListener('click', (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss()
    return
  }
  const btn = e.target.closest('button')
  if (!btn || btn.disabled) return
  const { action, game: id, key, value } = btn.dataset
  if (action === 'sound') {
    toggleSound()
    document.querySelectorAll('[data-action=sound]').forEach((b) => (b.outerHTML = soundButton()))
    return
  }
  if (!(action || id || key)) return
  beep()
  if (id) {
    game = games.find((g) => g.id === id)
    options = {
      ...Object.fromEntries(game.fields.map((f) => [f.id, f.default ?? 0])),
      ...preferences.get(id),
      ...game.defaults?.(),
    }
    setup()
  } else if (key) {
    if (options[key] !== Number(value)) {
      options[key] = Number(value)
      setup()
      dialog.querySelector('[data-key="' + key + '"][aria-pressed=true]')?.focus({ preventScroll: true })
    }
  } else if (action === 'gear') settings()
  else if (action === 'close') dismiss()
  else if (action === 'back') home()
  else if (action === 'help') menu()
  else if (action === 'setup' || (action === 'again' && game.prepare && options.mode)) {
    Object.assign(options, game.defaults?.())
    setup()
  } else if (action === 'start' || action === 'again') start()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && session?.pause && !result && !modal) menu()
})
home()
const unavailable = 'Offline play is unavailable here.'
function watchUpdates(registration) {
  function checkWorker() {
    const worker = registration.installing
    worker?.addEventListener('statechange', () => {
      if (worker.state === 'redundant' && !registration.active) offlineMessage(unavailable)
      if (worker.state === 'installed' && registration.active) showUpdate()
    })
  }
  function showUpdate() {
    updateReady = true
    const button = app.querySelector('.version button')
    if (button) button.hidden = false
    offlineMessage('Update ready. Close the arcade and any open arcade tabs, then reopen it to use the new version.')
  }
  if (registration.waiting) showUpdate()
  checkWorker()
  registration.addEventListener('updatefound', checkWorker)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && navigator.onLine) registration.update().catch(() => {})
  })
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .then((registration) => {
      watchUpdates(registration)
      return navigator.serviceWorker.ready
    })
    .then(() => {
      if (!updateReady) offlineMessage('Ready for offline play.')
    })
    .catch(() => offlineMessage(unavailable))
} else offlineMessage(unavailable)
