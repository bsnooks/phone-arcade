const paths = {
  sound: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 10 5 5m0-5-5 5"/>',
  gear: '<path d="M10 2h4l.65 2.4 1.9.9 2.3-.9 2.1 3.5-1.9 1.9v4.4l1.9 1.9-2.1 3.5-2.3-.9-1.9.9L14 22h-4l-.65-2.4-1.9-.9-2.3.9-2.1-3.5 1.9-1.9V9.8l-1.9-1.9 2.1-3.5 2.3.9 1.9-.9z" fill="currentColor"/><circle cx="12" cy="12" r="3.1" fill="white" stroke="none"/>',
  play: '<path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" fill="currentColor"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7" stroke-width="3"/>',
  close: '<path d="m6 6 12 12m0-12L6 18" stroke-width="3"/>',
  retry: '<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
  help: '<path d="M7 8a5 5 0 1 1 7 4.5q-2 1-2 3M12 20v.3" stroke-width="3"/>',
  share: '<path d="M12 14V2m-4 4 4-4 4 4M7 10H4v12h16V10h-3"/>',
  heart:
    '<path d="M12 21C9 19 1 14 1 8A5.7 5.7 0 0 1 12 6 5.7 5.7 0 0 1 23 8C23 14 15 19 12 21Z" fill="#ff6698"/><path d="M4 8q0-2 2-2" stroke="white" stroke-width="1.5"/>',
  star: '<path d="M10.5 3Q12 0 13.5 3L16 8l5.5.6q3 .5.6 2.7l-4.2 4 .9 5.6q.5 2.8-2.2 1.3L12 19.5l-4.6 2.7q-2.7 1.5-2.2-1.3l.9-5.6-4.2-4Q-.5 9.1 2.5 8.6L8 8Z" fill="#ffcf38"/>',
  spark:
    '<path d="M12 1Q14 10 22 12Q14 14 12 23Q10 14 2 12Q10 10 12 1Z" fill="currentColor" stroke="var(--edge,currentColor)"/>',
  bolt: '<path d="M11 1 4 13h6L8 23l12-14h-7l5-8Z" fill="#ffcf3e"/>',
  rays: '<path d="M18 5 15 9M5 9l7 3m-6 7 6-3" stroke-width="3.4"/>',
  curl: '<path d="M2 15q4-14 8-6c5 11-1 12-2 8C6 11 17 1 17 12q0 9 5-2" stroke-width="2.6"/>',
}
export const icon = (name, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${['star', 'heart', 'bolt', 'spark'].includes(name) ? 1.65 : 2.3}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
export const portrait =
  '<img src="art/adriana.webp" draggable="false" alt="Cartoon Adriana playing a game">'
export const brand = `<h1 class="brand" aria-label="Adriana’s Arcade">${portrait}
  <svg viewBox="0 0 450 208" class="logo" aria-hidden="true">
    <g transform="translate(223 102) rotate(-5)" stroke-linejoin="round" text-anchor="middle">
      <g id="title"><text font-size="83" y="-12" fill="#ff659c">Adriana’s</text><text font-size="105" y="78" fill="#ffce3d">Arcade</text></g>
      <use href="#title" stroke="#fffefa" stroke-width="31" y="5"/>
      <use href="#title" stroke="currentColor" stroke-width="18" y="8"/>
      <use href="#title" stroke="currentColor" stroke-width="16"/>
      <use href="#title"/>
    </g>
  </svg>
  ${icon('star', 'logo-star')}${icon('spark', 'logo-spark')}${icon('heart', 'logo-heart')}${icon('rays', 'logo-rays')}
</h1>`
export const scene = [
  'star',
  'bolt',
  'curl',
  'heart',
  'spark',
  'spark',
  'star',
  'curl',
  'spark',
  'spark',
  'spark',
  'spark',
]
  .map((x, i) => icon(x, 'dec d' + i))
  .join('')
