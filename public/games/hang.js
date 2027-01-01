import { mode, difficulty, pick, beep, pill } from '../platform.js'

const words = [
  'CAT DOG FISH BIRD BALL STAR MILK CAKE BOAT TREE SUN MOON FROG LION DUCK RAIN BEAR BOOK KITE SNOW PONY SHOE BELL FORK MINT PINK SAND COW BLUE RED TOY BUS HAT JAM EGG CUP FOX',
  'CASTLE RABBIT GARDEN PICNIC ORANGE ROCKET PANDA SCHOOL MARKET TURTLE MAGIC PENCIL APPLE CANDY COOKIE PLANET PARROT ARCADE BALLOON GUITAR DRAGON BANANA FLOWER BASKET CAMERA CARROT HORSE KITTEN CHERRY TRAIN TIGER PUPPY BEACH CROWN JUNGLE',
  'BUTTERFLY CHOCOLATE DINOSAUR ASTRONAUT ADVENTURE PINEAPPLE RHINOCEROS JELLYFISH KEYBOARD WHISPER CROCODILE PRINCESS VOLCANO RAINBOW LIGHTNING SQUIRREL KANGAROO FIREFLIES UMBRELLA TREASURE CUPCAKE PENGUIN ZUCCHINI BACKPACK AQUARIUM TELESCOPE GYMNASTICS OCTOPUS',
].map((s) => s.split(' '))
const secret = {
  id: 'source',
  label: 'Secret word',
  values: ['Pick a word', 'Write your own'],
  show: (o) => o.mode === 1,
}
function extra(o) {
  if (!o.mode) return ''
  return o.source === 0
    ? `<fieldset><legend>Player 1, choose in secret</legend><div class="choices">${words.map((list, i) => `<button class="choice" data-key="word" data-value="${i}" aria-pressed="${(o.word ?? 0) === i}">${o.list[i]}</button>`).join('')}</div></fieldset>`
    : '<fieldset><legend>Player 1, enter 2–12 letters</legend><input aria-label="Secret word" maxlength="12" placeholder="Secret word" autocomplete="off" autocorrect="off" spellcheck="false" required pattern="[a-zA-Z]{2,12}" title="Use 2 to 12 letters from A to Z"></fieldset>'
}
function prepare(o, dialog) {
  const input = dialog.querySelector('input')
  if (input && !input.reportValidity()) return false
  o.answer = o.mode ? (input ? input.value.toUpperCase() : o.list[o.word ?? 0]) : pick(words[o.level])
  return true
}
const picture = `<svg class="stick" viewBox="0 0 200 190" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M26 177H172M44 173V15H125M45 59L85 16M116 16V37" stroke-width="14"/>
  <path d="M26 177H172M44 173V15H125M45 59L85 16M116 16V37" stroke="#ffa64d"/>
  <g class="part"><circle cx="122" cy="72" r="27" fill="white"/><path d="M109 68q4-8 8 0m9 0q4-8 8 0m-20 10q8 12 16 0" stroke-width="4"/></g>
  <path class="part" d="M122 100v33"/>
  <path class="part" d="M122 112 90 90"/>
  <path class="part" d="M122 112 155 89"/>
  <path class="part" d="M122 133 98 155"/>
  <path class="part" d="M122 133 147 155"/>
</svg>`
function mount(root, { mode, answer }, finish, signal) {
  const guessed = new Set()
  let wrong = 0,
    done = false
  function guess(letter) {
    if (done || guessed.has(letter)) return
    guessed.add(letter)
    if (!answer.includes(letter)) wrong++
    beep(answer.includes(letter) ? 750 : 240, 0.13)
    draw()
    const win = [...answer].every((l) => guessed.has(l))
    if (!win && wrong < 6) return
    done = true
    const title = win
      ? mode
        ? 'Player 2 wins!'
        : 'You got it!'
      : mode
        ? 'Player 1 wins!'
        : 'Out of guesses!'
    setTimeout(() => {
      if (!signal.aborted) finish(title, 'The word was ' + answer + '.', win)
    }, 520)
  }
  function draw() {
    root.innerHTML = `
      <div class="hangboard panel">${picture}
        <div class="chances" role="status"><h3>${6 - wrong} ${wrong === 5 ? 'miss' : 'misses'} left</h3>
        <div>${Array.from({ length: 6 }, (_, i) => `<i class="${i < wrong ? 'lost' : ''}"></i>`).join('')}</div></div>
      </div>
      <div class="word" style="--length:${answer.length}">${[...answer].map((l) => `<span>${guessed.has(l) || wrong === 6 ? l : ''}</span>`).join('')}</div>
      <div class="alphabet">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => `<button class="choice ${answer.includes(l) && guessed.has(l) ? 'hit' : ''}" ${guessed.has(l) ? 'disabled' : ''}>${l}</button>`).join('')}</div>`
    root
      .querySelectorAll('.part')
      .forEach((node, i) => (node.style.visibility = i < wrong ? 'visible' : 'hidden'))
    root.querySelectorAll('button').forEach((btn) => (btn.onclick = () => guess(btn.textContent)))
  }
  function begin() {
    draw()
    window.addEventListener(
      'keydown',
      (e) => {
        if (
          !document.querySelector('dialog[open]') &&
          /^[a-z]$/i.test(e.key) &&
          !e.metaKey &&
          !e.ctrlKey
        )
          guess(e.key.toUpperCase())
      },
      { signal },
    )
  }
  if (mode) {
    root.innerHTML = `<div class="handoff panel"><img src="art/adriana.webp" alt=""><h2>Pass to Player 2</h2><p>The secret word is hidden.</p>${pill('ready', 'I’m ready', 'play')}</div>`
    root.querySelector('button').onclick = begin
  } else begin()
}
export default {
  id: 'hang',
  name: 'Hangman',
  color: 'mint',
  intro: 'Guess the word before six misses!',
  help: 'Tap a letter to reveal every place it appears. Each wrong letter adds one piece to the drawing. Guess the whole word before the sixth miss.',
  fields: [mode, difficulty, secret],
  extra,
  prepare,
  mount,
  defaults: () => ({ list: words.map((list) => pick(list.filter((w) => w.length <= 8))), word: 0 }),
}
