// 8번 화면: 바로 쓰기 (마루). 7번 화면에서 찾은 놀부의 틀린 말을 알맞은 단위로 고쳐 써요.
// 문제 칸의 종이에 틀린 단위가 빨간 줄로 지워져 있고, 단위 단추 네 개 가운데 알맞은 것을 골라요. 놀부가 쓴 틀린 단위는 처음부터 꺼져 있어요.
import { WRONG, FIX } from './data.js'

// '약 500 g' → ['500', 'g']
const split = (q) => q.match(/^약 (\d+) (\w+)$/).slice(1)

export function makeFix({ S, $, panel, say, nb, chars, stage, head, arrive, finish }) {
  let timer = 0, on = false
  // 틀린 말 [앞말, 수, 틀린 단위, 뒷말] 과 알맞은 단위, 무게인지 들이인지
  const prob = () => {
    const w = WRONG.problems[S.i], [a, q, b] = w.talk[w.answer], [num, bad] = split(q)
    return { ...FIX.problems[S.i], a, b, num, bad, good: split(w.fix)[1], kind: w.kind }
  }

  // 첫 화면으로 돌아갈 때: 종이를 비워요
  function reset() {
    clearTimeout(timer)
    on = false
    stage.maru.write(0)
    stage.maru.open(false)
  }

  function start(i, keepLine = false) {
    S.screen = 'fix'; S.i = i; S.tried = []; S.hint = false; S.phase = 'read'
    const p = prob()
    clearTimeout(timer)
    on = false
    arrive(() => { on = true; stage.maru.write(i) })
    timer = setTimeout(() => { if (S.screen === 'fix' && S.i === i && S.phase !== 'done') say(...p.say) }, keepLine ? 2600 : 250)
    render()
  }

  function pick(u) {
    if (S.screen !== 'fix' || S.phase !== 'read' || !on) return // 마루에 앉기 전에는 고를 수 없어요
    const p = prob()
    if (u === p.good) {
      S.phase = 'done'; S.hint = false
      stage.maru.write(S.i + 1) // 종이에 한 줄을 써요
      say(...FIX.lines.right)
      chars.haneul.cheer(); chars.dodam.cheer()
    } else {
      S.tried.push(u); S.hint = true
      say(...FIX.lines.again)
    }
    render()
  }

  function next() {
    if (S.screen !== 'fix' || S.phase !== 'done') return
    if (S.i + 1 < FIX.problems.length) return start(S.i + 1)
    say(...FIX.lines.end)
    finish()
  }
  function enter() { if (S.phase === 'done') next() }

  function render() {
    const p = prob(), n = FIX.problems.length, done = S.phase === 'done'
    const paper = `<p class="paper" aria-label="${p.a} 약 ${p.num} ${done ? p.good : '빈칸'} ${p.b}">“${p.a} <span class="keep">약 ${p.num} <s>${p.bad}</s> <b class="${done ? 'new' : 'blank'}">${done ? p.good : '?'}</b> ${p.b}”</span></p>`
    const mid = done ? `<p class="answer line">${nb(p.done)}</p>`
      : `${S.hint ? `<p class="hint">${nb(FIX.hints[p.kind])}</p>` : ''}<p class="ask">${FIX.ask}</p>`
    const off = (u) => u === p.bad || S.tried.includes(u)
    const body = done ? `<button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 고쳤어요'}</button>`
      : `<div class="opts four">${FIX.units.map((u) => `<button class="btn opt unit" type="button" data-u="${u}" ${off(u) ? 'disabled' : ''}>${u}</button>`).join('')}</div>`
    panel.innerHTML = `<div class="quiz">${head(8, FIX.name, FIX.problems)}<div class="talkbox">${paper}${mid}</div><div class="act">${body}</div></div>`
    if ($('#next')) $('#next').onclick = next
    panel.querySelectorAll('.unit').forEach((b) => { b.onclick = () => pick(b.dataset.u) })
  }

  return { start, pick, next, enter, reset }
}
