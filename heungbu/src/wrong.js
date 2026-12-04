// 7번 화면: 틀린 단위 찾기 (사립문). 놀부가 세 가지를 자랑하는데, 그 가운데 하나는 단위가 엉터리예요.
// 문제 칸의 글 카드 세 장 가운데 단위가 틀린 말을 눌러요. 맞는 말을 누르면 「맞는 말」 표시가 붙고 도움말이 나와요.
import { WRONG } from './data.js'

export function makeWrong({ S, $, panel, say, nb, chars, head, shuffle, arrive, finish }) {
  let timer = 0, on = false
  const prob = () => WRONG.problems[S.i]
  // 양(약 500 g)과 바로 뒤의 말(이지!)은 줄 끝에서 떨어지지 않게 붙여요
  const glue = (t) => t.replace(/ /g, '\u00a0')
  const line = ([a, q, b], cls = '') => `<span>“${a} <b class="q${cls}">${glue(q)}</b>\u00a0${b}”</span>`

  // 첫 화면으로 돌아갈 때: 놀부를 들여보내요
  function reset() {
    clearTimeout(timer)
    on = false
    chars.nolbu.group.visible = false
  }

  function start(i, keepLine = false) {
    S.screen = 'wrong'; S.i = i; S.tried = []; S.hint = false; S.phase = 'read'
    const p = prob()
    S.opts = shuffle([0, 1, 2]) // 세 가지 말의 차례는 할 때마다 섞어요
    clearTimeout(timer)
    on = false
    arrive(() => { on = true })
    timer = setTimeout(() => { if (S.screen === 'wrong' && S.i === i && S.phase !== 'done') say(...p.say) }, keepLine ? 2600 : 250)
    render()
  }

  function pick(k) {
    if (S.screen !== 'wrong' || S.phase !== 'read' || !on) return // 놀부가 오기 전에는 고를 수 없어요
    const p = prob()
    if (k === p.answer) {
      S.phase = 'done'; S.hint = false
      say(...WRONG.lines.right)
      chars.haneul.cheer(); chars.dodam.cheer(); chars.heungbu.cheer()
      chars.nolbu.flinch() // 들켜서 깜짝!
    } else {
      S.tried.push(k); S.hint = true
      say(...WRONG.lines.again)
    }
    render()
  }

  function next() {
    if (S.screen !== 'wrong' || S.phase !== 'done') return
    if (S.i + 1 < WRONG.problems.length) return start(S.i + 1)
    say(...WRONG.lines.end)
    finish()
  }
  function enter() { if (S.phase === 'done') next() }

  function render() {
    const p = prob(), n = WRONG.problems.length, done = S.phase === 'done'
    const card = (k) => {
      const ok = S.tried.includes(k)
      return `<button class="btn talk${ok ? ' ok' : ''}" type="button" data-k="${k}" ${ok ? 'disabled' : ''}>${line(p.talk[k])}${ok ? `<i class="mark">${WRONG.okMark}</i>` : ''}</button>`
    }
    const mid = done
      ? `<p class="talk bad">${line(p.talk[p.answer], ' bad')}<i class="mark">${WRONG.badMark}</i></p><p class="answer line">${nb(p.done)}</p>`
      : `<p class="ask">${WRONG.ask}</p>${S.hint ? `<p class="hint">${nb(p.hint)}</p>` : ''}<div class="talks">${S.opts.map(card).join('')}</div>`
    const body = done ? `<div class="act"><button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 찾았어요'}</button></div>` : ''
    panel.innerHTML = `<div class="quiz">${head(7, WRONG.name, WRONG.problems)}<div class="talkbox">${mid}</div>${body}</div>`
    if ($('#next')) $('#next').onclick = next
    panel.querySelectorAll('button.talk').forEach((b) => { b.onclick = () => pick(+b.dataset.k) })
  }

  return { start, pick, next, enter, reset }
}
