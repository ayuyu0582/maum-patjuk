// 6번 화면: 끓는 동안 어림하기 (부엌 → 마당). 물건을 이미 아는 것과 견주어 약 얼마인지 골라요.
// 무대에서는 노란 화살이 어림할 물건을 가리키고, 문제 칸에는 물건과 견줄 것을 같은 크기 비율로 나란히 그려요.
import { GUESS } from './data.js'
import { fig } from './measure.js'

const INK = '#3a2a1c', WATER = '#6db7e8'
const line = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`

// 작은 눈금 물통 그림: cx = 가운데, w·h = 크기, ml = 담긴 물. 바닥은 모든 그림이 y=94 로 같아요
function miniTank(cx, w, h, ml) {
  const x = cx - w / 2, top = 94 - h, y0 = 94 - h * 0.06, y5 = 94 - h * 0.9
  const y = (v) => (y0 - ((y0 - y5) * v) / 5000).toFixed(1)
  let ticks = '', labels = ''
  for (let v = 1000; v <= 5000; v += 1000) {
    ticks += `<path d="M${x + w * 0.5} ${y(v)}H${x + w - 3}" stroke-width="1.7"/>`
    labels += `<text x="${x + w + 4}" y="${y(v)}" dy="0.36em">${v / 1000} L</text>`
  }
  return `<clipPath id="clip-mini"><rect x="${x}" y="${top}" width="${w}" height="${h}" rx="4"/></clipPath>
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="4" fill="#f3fafc"/>
    <rect clip-path="url(#clip-mini)" x="${x}" y="${y(ml)}" width="${w}" height="${h}" fill="${WATER}"/>
    <g fill="none" stroke="${INK}" stroke-linecap="round">${ticks}</g>${labels}
    <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="4" fill="none" ${line}/>`
}
const JAR = 'M31.6 34 Q29.7 39.7 34.5 42.6 C7.5 54.7 11.4 83.3 33.6 94 L66.4 94 C88.6 83.3 92.5 54.7 65.5 42.6 Q70.3 39.7 68.4 34'
// 그림마다 [이름, 그림]. 짝을 이루는 두 그림은 같은 비율로 그려서 크기를 견줄 수 있어요
const PIC = {
  spoon: ['숟가락', `<g transform="translate(52 85) rotate(-14)">
      <rect x="2" y="-3" width="24" height="6" rx="3" fill="#eef2f4" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="-6" cy="0" rx="10" ry="7" fill="#eef2f4" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="-6" cy="0.6" rx="6" ry="3.6" fill="${WATER}"/></g>`],
  tank1: ['물이 1 L 담긴 눈금 물통', miniTank(40, 60, 86, 1000)],
  jar: ['물독', `<path d="${JAR}Z" fill="#c98a5c"/>
      <ellipse cx="50" cy="35" rx="18.4" ry="4.2" fill="${WATER}" ${line}/>
      <path d="${JAR}" fill="none" ${line}/>`],
  tank5: ['물이 5 L 담긴 눈금 물통', miniTank(42, 47, 68, 5000)],
  gam: ['감 한 개', `<ellipse cx="50" cy="68" rx="30" ry="25.5" fill="#f39a3d" ${line}/>
      <path d="M32 62 Q34 53 42 50" fill="none" stroke="#ffd29a" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M50 42 V35" stroke="#7a5236" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M50 45 C45 38 36 39 33 44 C39 49 46 48 50 45 C54 48 61 49 67 44 C64 39 55 38 50 45Z" fill="#6fa24e" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`],
  doe: ['쌀을 담은 됫박', `<path d="M22 56 Q50 30 78 56Z" fill="#fffdf2" ${line}/>
      <path d="M17 56 H83 L79 94 H21Z" fill="#c99b66" ${line}/>
      <path d="M22 69 H78 M21.5 82 H78.5" stroke="#a87a48" stroke-width="2"/>`],
  bak: ['박 한 통', `<path d="M50 27 q1 -9 9 -11" fill="none" stroke="#6b8f4a" stroke-width="5.5" stroke-linecap="round"/>
      <ellipse cx="50" cy="59.5" rx="38.5" ry="34.5" fill="#dfe8c0" ${line}/>
      <path d="M50 27 Q33 60 50 92 M50 27 Q67 60 50 92" fill="none" stroke="#bccb92" stroke-width="2.5"/>`],
  sack: ['쌀자루', `<path d="M39 44 L43 33 L37 25 H63 L57 33 L61 44Z" fill="#ead9b2" ${line}/>
      <rect x="23" y="42" width="54" height="52" rx="13" fill="#ead9b2" ${line}/>
      <path d="M42 34 H58" stroke="#c0503a" stroke-width="4.5" stroke-linecap="round"/>
      <text x="50" y="69" dy="0.36em" text-anchor="middle" style="font-size:20px">쌀</text>`],
}
// 그림은 칸의 아래쪽에 붙여서, 바로 밑의 이름과 떨어져 보이지 않게 해요
const svg = (key) => `<svg class="tk" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${PIC[key][0]}">${PIC[key][1]}</svg>`

export function makeGuess({ S, $, panel, say, nb, chars, stage, head, arrive, finish }) {
  const G = stage.guess
  let timer = 0, on = false, t = 0, spot = null
  const prob = () => GUESS.problems[S.i]

  // 첫 화면으로 돌아갈 때: 어림 물건과 화살을 치워요
  function reset() {
    clearTimeout(timer)
    on = false
    G.marker.visible = false
    if (G.shown()) G.show(null)
  }

  function start(i, keepLine = false) {
    S.screen = 'guess'; S.i = i; S.tried = []; S.hint = false; S.phase = 'read'
    const p = prob()
    S.opts = p.opts.map((_, k) => k) // 보기는 작은 것부터 그대로
    clearTimeout(timer)
    on = false; G.marker.visible = false
    // 자리를 옮기는 사이에 무대를 차려요
    arrive(p.at, () => { on = true; G.show(p.at); spot = G.spots[p.thing]; G.marker.visible = true })
    timer = setTimeout(() => { if (S.screen === 'guess' && S.i === i && S.phase !== 'done') say(...p.say) }, keepLine ? 2600 : 250)
    render()
  }

  function pick(k) {
    if (S.screen !== 'guess' || S.phase !== 'read' || !on) return // 자리에 닿기 전에는 고를 수 없어요
    const p = prob()
    if (k === p.answer) {
      S.phase = 'done'; S.hint = false
      G.marker.visible = false
      say(...GUESS.lines.right)
      chars.haneul.cheer(); chars.dodam.cheer(); chars[p.say[0]].cheer()
    } else {
      S.tried.push(k); S.hint = true
      say(...GUESS.lines.again)
    }
    render()
  }

  function next() {
    if (S.screen !== 'guess' || S.phase !== 'done') return
    if (S.i + 1 < GUESS.problems.length) return start(S.i + 1)
    say(...GUESS.lines.end)
    finish()
  }
  function enter() { if (S.phase === 'done') next() }

  function render() {
    const p = prob(), n = GUESS.problems.length, done = S.phase === 'done'
    const pic = `<div class="pic two duo">
        ${fig(svg(p.thing), `${p.name}<b>${done ? nb(p.opts[p.answer]) : '약 ?'}</b>`)}
        ${fig(svg(p.ref), `${p.refName}<b>${nb(p.refAmount)}</b>`)}
      </div>`
    const mid = done ? `<p class="answer line">${nb(p.done)}</p>`
      : `${S.hint ? `<p class="hint">${nb(p.hint)}</p>` : ''}<p class="ask">${nb(p.ask)}</p>`
    const body = done ? `<button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 어림했어요'}</button>`
      : `<div class="opts three">${S.opts.map((k) => `<button class="btn opt" type="button" data-k="${k}" ${S.tried.includes(k) ? 'disabled' : ''}>${p.opts[k]}</button>`).join('')}</div>`
    panel.innerHTML = `<div class="quiz">${head(6, GUESS.name, GUESS.problems)}${pic}${mid}<div class="act">${body}</div></div>`
    if ($('#next')) $('#next').onclick = next
    panel.querySelectorAll('.opt').forEach((b) => { b.onclick = () => pick(+b.dataset.k) })
  }

  function update(dt) {
    if (!on || !spot) return
    t += dt
    G.marker.position.set(spot.x, spot.y + 0.16 + Math.sin(t * 4.5) * 0.05, spot.z) // 화살이 까딱까딱
    G.marker.rotation.y = t * 1.5
  }

  return { start, pick, next, enter, update, reset, shown: () => G.shown() }
}
