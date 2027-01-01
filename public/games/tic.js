import { beep, pick, mode, difficulty } from '../platform.js'

const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]
export const winningLine = (board) =>
  lines.find(([a, b, c]) => board[a] && board[a] === board[b] && board[b] === board[c])
const available = (board) => board.flatMap((v, i) => (v ? [] : [i]))
function minimax(board, turn, depth) {
  if (winningLine(board)) return turn === 'X' ? 10 - depth : depth - 10
  const moves = available(board)
  if (!moves.length) return 0
  const scores = moves.map((i) => {
    board[i] = turn
    const value = minimax(board, turn === 'X' ? 'O' : 'X', depth + 1)
    board[i] = ''
    return value
  })
  return turn === 'O' ? Math.max(...scores) : Math.min(...scores)
}
export function ticMove(board, level) {
  const moves = available(board)
  if (level === 0) return pick(moves)
  const scores = moves.map((i) => {
    board[i] = 'O'
    if (level === 2) {
      const score = minimax(board, 'X', 0)
      board[i] = ''
      return score
    }
    const wins = winningLine(board)
    board[i] = 'X'
    const blocks = winningLine(board)
    board[i] = ''
    return wins ? 2 : blocks ? 1 : 0
  })
  const best = Math.max(...scores)
  return pick(moves.filter((_, i) => scores[i] === best))
}

function mount(root, { mode, level }, finish, signal) {
  const board = Array(9).fill('')
  let turn = 'X',
    done = false
  const solo = mode === 0
  root.innerHTML = `<div class="players"><span><b>X</b> ${solo ? 'You' : 'Player 1'}</span><span><b>O</b> ${solo ? 'Computer' : 'Player 2'}</span></div>
    <div class="ticboard panel">${board.map((_, i) => `<button aria-label="Square ${i + 1}"></button>`).join('')}</div>
    <h3 class="status" role="status">X’s turn</h3>`
  const buttons = [...root.querySelectorAll('button')]
  const status = root.querySelector('.status')
  function move(i) {
    if (done || board[i] || signal.aborted) return
    board[i] = turn
    beep(turn === 'X' ? 530 : 370)
    const cell = buttons[i]
    cell.textContent = turn
    cell.setAttribute('aria-label', `Square ${i + 1}, ${turn}`)
    cell.className = turn
    cell.disabled = true
    const line = winningLine(board)
    if (line || board.every(Boolean)) {
      done = true
      const title = !line
        ? 'It’s a tie!'
        : solo
          ? turn === 'X'
            ? 'You win!'
            : 'Computer wins!'
          : turn + ' wins!'
      line?.forEach((n) => buttons[n].classList.add('winner'))
      status.textContent = title
      setTimeout(() => {
        if (!signal.aborted)
          finish(
            title,
            line ? turn + ' got three in a row.' : 'No squares left. Try a rematch!',
            !!line && (!solo || turn === 'X'),
          )
      }, 650)
      return
    }
    turn = turn === 'X' ? 'O' : 'X'
    const cpu = solo && turn === 'O'
    status.textContent = cpu ? 'Computer’s turn' : turn + '’s turn'
    if (cpu)
      setTimeout(() => {
        if (!signal.aborted) move(ticMove(board, level))
      }, 480)
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (!solo || turn === 'X') move(i)
      }),
  )
}

export default {
  id: 'tic',
  name: 'Tic Tac Toe',
  color: 'blue',
  intro: 'Get three in a row to win!',
  help: 'Tap an empty square. X goes first, then O. Get three in a row across, down or diagonally to win.',
  fields: [mode, difficulty],
  mount,
}
