import { pick } from '../../platform.js'
import { icon } from '../../art.js'
import { shuffle } from './puzzles.js'

export function bonusScore(position) {
  const distance = Math.abs(position - 50)
  return distance <= 10 ? 30 : distance <= 30 ? 20 : 10
}

const runes = { star: 'Star', bolt: 'Lightning', heart: 'Heart', spark: 'Diamond' }

// A bonus never changes the saved escape. Each game awards points once.
export function bonusGame(root, award) {
  let paused = false,
    frame
  const pause = (value) => {
    paused = value
  }
  const dispose = () => cancelAnimationFrame(frame)
  if (pick([true, false]) && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let t = 0,
      previous,
      position = 0
    root.innerHTML = `<h3>Catch a star</h3><p>Stop the star in the green zone for 30 extra points!</p>
    <div class="star-run">${icon('star')}</div><button class="pill" data-stop>Stop the star</button>`
    const star = root.querySelector('svg')
    function move(now) {
      if (!paused) t += Math.min(50, now - (previous ?? now))
      previous = now
      position = 50 - 50 * Math.cos((t * Math.PI) / 1400)
      star.style.left = position + '%'
      frame = requestAnimationFrame(move)
    }
    frame = requestAnimationFrame(move)
    root.querySelector('[data-stop]').onclick = () => {
      if (!paused) award(bonusScore(position))
    }
  } else {
    const names = Object.keys(runes)
    const target = pick(names)
    root.innerHTML = `<h3>Rune match</h3><p>Tap the twin of this rune for 30 extra points!</p>
    <span class="target-rune" role="img" aria-label="${runes[target]}">${icon(target)}</span>
    <div class="rune-row">${shuffle(names)
      .map(
        (name) =>
          `<button class="choice" data-rune="${name}" aria-label="${runes[name]}">${icon(name)}</button>`,
      )
      .join('')}</div>`
    for (const btn of root.querySelectorAll('[data-rune]'))
      btn.onclick = () => {
        if (!paused) award(btn.dataset.rune === target ? 30 : 0)
      }
  }
  return { pause, dispose }
}
