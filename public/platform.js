import { icon } from './art.js'

export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('arcade.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('arcade.' + key, JSON.stringify(value))
  } catch {}
}
export const pick = (items) => items[Math.floor(Math.random() * items.length)]
export const circle = (action, title, symbol = action) =>
  `<button class="circle" data-action="${action}" aria-label="${title}" title="${title}">${icon(symbol)}</button>`
export const pill = (action, title, symbol = '') =>
  `<button class="pill" data-action="${action}">${symbol ? icon(symbol) : ''}${title}</button>`
export const mode = { id: 'mode', label: 'Players', values: ['1 player', '2 players'] }
export const difficulty = {
  id: 'level',
  label: 'Difficulty',
  values: ['Easy', 'Medium', 'Hard'],
  show: (o) => o.mode === 0,
}

let audio
export let sound = read('sound', true)
export function toggleSound() {
  sound = !sound
  save('sound', sound)
  if (sound) beep()
}
export function beep(hz = 560, duration = 0.075, finish = hz * 1.5) {
  if (!sound || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state !== 'running') audio.resume().catch(() => {})
  const oscillator = audio.createOscillator(),
    volume = audio.createGain(),
    t = audio.currentTime
  oscillator.frequency.setValueAtTime(hz, t)
  oscillator.frequency.exponentialRampToValueAtTime(finish, t + duration)
  volume.gain.setValueAtTime(0.075, t)
  volume.gain.exponentialRampToValueAtTime(0.001, t + duration)
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start(t)
  oscillator.stop(t + duration)
}
