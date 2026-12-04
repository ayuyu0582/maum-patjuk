// 4번 화면: 물 들이 재기 (우물가). 눈금 물통에 물을 붓고, 물 높이가 닿은 눈금을 읽어요.
// 작은 눈금은 휴대폰에서 세기 어려워서, 물 높이 둘레만 크게 본 그림을 옆에 함께 보여 줘요.
import { MEASURE, TANK, fmtL } from './data.js'

const INK = '#3a2a1c', BLUE = '#2f6fb7', GLASS = '#f3fafc', WATER = '#6db7e8'

// 물통 전체 그림 (가로 70, 세로 150 칸): 0 mL 는 y=140, 가득(5 L)은 y=30
const TY0 = 140, TY1 = 30
export const ty = (ml) => TY0 - ((TY0 - TY1) * ml) / TANK.max
// extra = 물 위에 덧그릴 그림 (5번 화면에서 더 받은 물·덜어 낸 물을 표시해요)
export function tankSvg(ml, win, extra = '') {
  let ticks = '', labels = ''
  for (let v = TANK.minor; v <= TANK.max; v += TANK.minor) { // 0 은 통 바닥이라 눈금을 긋지 않아요
    const big = v % TANK.major === 0, mid = v % TANK.mid === 0, y = ty(v).toFixed(1)
    ticks += `<path d="M${big ? 26 : mid ? 33 : 38} ${y}H46" stroke-width="${big ? 1.7 : mid ? 1 : 0.5}"/>`
    if (big && v) labels += `<text x="50" y="${y}" dy="0.36em">${v / 1000} L</text>`
  }
  const box = win ? `<rect x="4" y="${ty(win[1]).toFixed(1)}" width="46" height="${(ty(win[0]) - ty(win[1])).toFixed(1)}" rx="3" fill="none" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="4 3"/>` : ''
  return `<svg class="tk" viewBox="0 0 70 150" role="img" aria-label="눈금 물통. 5 L 까지 잴 수 있고 작은 눈금 한 칸은 100 mL">
    <clipPath id="clip-tank"><rect x="8" y="12" width="38" height="128" rx="5"/></clipPath>
    <rect x="8" y="12" width="38" height="128" rx="5" fill="${GLASS}"/>
    <g clip-path="url(#clip-tank)"><rect class="water slow" id="water-tank" x="8" y="${TY1}" width="38" height="${TY0 - TY1}" style="transform:scaleY(${ml / TANK.max})"/></g>
    <g clip-path="url(#clip-tank)">${extra}</g>
    <g fill="none" stroke="${INK}" stroke-linecap="round">${ticks}</g>${labels}
    <rect x="8" y="12" width="38" height="128" rx="5" fill="none" stroke="${INK}" stroke-width="3"/>${box}
  </svg>`
}

// 크게 본 그림 (가로 110, 세로 150 칸): win = [아래 끝, 위 끝] (mL)
// 물 높이 바로 아래의 큰 눈금부터 물 높이 조금 위까지, 작은 눈금 여덟 칸쯤이 들어오게 잡아요
function windowOf(ml) {
  const base = Math.floor(ml / TANK.major) * TANK.major
  const lo = Math.max(0, Math.min(base - 150, ml - 400))
  return [lo, Math.min(TANK.max + 100, lo + Math.max(800, ml - lo + 250))]
}
function zoomSvg(ml, [lo, hi], count) {
  const zy = (v) => 142 - (134 * (v - lo)) / (hi - lo)
  const base = Math.floor(ml / TANK.major) * TANK.major // 물 높이 바로 아래의 큰 눈금
  let ticks = '', labels = ''
  for (let v = Math.ceil(lo / TANK.minor) * TANK.minor; v <= Math.min(hi, TANK.max); v += TANK.minor) {
    const big = v % TANK.major === 0, mid = v % TANK.mid === 0, y = zy(v).toFixed(1)
    ticks += `<path d="M${big ? 52 : mid ? 66 : 78} ${y}H107" stroke-width="${big ? 3.2 : mid ? 2.2 : 1.5}"/>`
    if (big && v) labels += `<text class="big" x="47" y="${y}" dy="0.36em" text-anchor="end">${v / 1000} L</text>`
    if (count && v > base && v <= ml) labels += `<text class="n" x="92.5" y="${((zy(v) + zy(v - TANK.minor)) / 2).toFixed(1)}" dy="0.36em" text-anchor="middle">${(v - base) / TANK.minor}</text>` // 칸마다 번호
  }
  const band = count && ml > base ? `<rect x="78" y="${zy(ml).toFixed(1)}" width="29" height="${(zy(base) - zy(ml)).toFixed(1)}" fill="#ffd24a"/>` : ''
  return `<svg class="tk" viewBox="0 0 110 150" role="img" aria-label="물 높이 둘레의 눈금을 크게 본 그림">
    <clipPath id="clip-zoom"><rect x="3" y="3" width="104" height="144" rx="8"/></clipPath>
    <rect x="3" y="3" width="104" height="144" rx="8" fill="${GLASS}"/>
    <g clip-path="url(#clip-zoom)">
      <rect x="3" y="${zy(ml).toFixed(1)}" width="104" height="150" fill="${WATER}"/>${band}
      <path d="M3 ${zy(ml).toFixed(1)}H107" stroke="#2f7fc0" stroke-width="2.4"/>
      <g fill="none" stroke="${INK}" stroke-linecap="round">${ticks}</g>${labels}
    </g>
    <rect x="3" y="3" width="104" height="144" rx="8" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-dasharray="7 4"/>
  </svg>`
}
export const fig = (svg, cap, cls = '') => `<div class="fig ${cls}"><div class="v">${svg}</div><p class="cap">${cap}</p></div>`

export function makeMeasure({ S, $, panel, say, nb, chars, stage, head, shuffle, arrive, finish, dipTo }) {
  const tank = stage.well.tank
  const lv = { shown: 0, target: 0, wait: 0, next: 0, pop: 1 } // 무대 물통의 물 높이(mL)와 나타나는 움직임
  let timer = 0
  const prob = () => MEASURE.problems[S.i]

  // 첫 화면으로 돌아갈 때: 물통을 비우고 치워 둬요
  function reset() {
    clearTimeout(timer)
    Object.assign(lv, { shown: 0, target: 0, wait: 0, pop: 1 })
    tank.setLevel(0)
    tank.group.visible = false
    tank.group.scale.setScalar(1)
  }

  function start(i, keepLine = false) {
    S.screen = 'measure'; S.i = i; S.tried = []; S.hint = false
    const p = prob()
    S.phase = p.type === 'read' ? 'put' : 'read'
    S.opts = p.type === 'read' ? shuffle([p.ml, ...p.wrong]) : shuffle(p.opts.map((_, k) => k))
    stage.well.cup.visible = false
    stage.well.placeTank()
    if (!tank.group.visible) { tank.show(); lv.pop = 0 } // 물통이 쏙 나타나요
    lv.wait = 0
    if (p.type === 'read') lv.target = 0 // 새로 받을 물을 위해 비워요
    else { lv.shown = lv.target = p.ml; tank.setLevel(p.ml) }
    arrive()
    clearTimeout(timer)
    timer = setTimeout(() => { if (S.screen === 'measure' && S.i === i && S.phase !== 'done') say(...p.say) }, keepLine ? 2400 : 250)
    render()
  }

  // 물통에 물 붓기: 바가지가 다녀가고 물이 정해진 높이까지 차올라요
  function pourIn() {
    const p = prob()
    if (S.screen !== 'measure' || S.phase !== 'put') return
    S.phase = 'wait'
    dipTo(tank.group.position, tank.top)
    lv.wait = 0.55; lv.next = p.ml
    const water = $('#water-tank')
    if (water) water.style.transform = `scaleY(${p.ml / TANK.max})`
    const i = S.i
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (S.screen !== 'measure' || S.i !== i || S.phase !== 'wait') return
      S.phase = 'read'
      say(...MEASURE.lines.read)
      render()
    }, 1500)
  }

  function pick(v) {
    if (S.screen !== 'measure' || S.phase !== 'read') return
    const p = prob(), read = p.type === 'read'
    if (v === (read ? p.ml : p.answer)) {
      S.phase = 'done'; S.hint = false
      say(...MEASURE.lines.right)
      chars.wife.cheer(); chars.haneul.cheer(); chars.dodam.cheer()
    } else {
      S.tried.push(v); S.hint = true
      say(...(read ? MEASURE.lines.wrong : MEASURE.lines.again))
      lv.shown = Math.max(0, lv.shown - 300) // 물 높이를 한 번 출렁여 다시 보게 해요
    }
    render()
  }

  function next() {
    if (S.screen !== 'measure' || S.phase !== 'done') return
    if (S.i + 1 < MEASURE.problems.length) return start(S.i + 1)
    say(...MEASURE.lines.end)
    finish()
  }
  // Enter 글쇠: 붓기 → 다음
  function enter() { if (S.phase === 'put') pourIn(); else if (S.phase === 'done') next() }

  function render() {
    const p = prob(), n = MEASURE.problems.length, done = S.phase === 'done', read = p.type === 'read'
    const reading = S.phase === 'read' || done
    const win = reading ? windowOf(p.ml) : null
    const pic = `<div class="pic two">${fig(tankSvg(reading ? p.ml : 0, win), '눈금 물통', reading ? 'slim' : '')}${reading ? fig(zoomSvg(p.ml, win, read && (S.hint || done)), '크게 본 눈금') : ''}</div>`
    const hint = S.hint && !done ? `<p class="hint">${nb(p.hint)}</p>` : ''
    const ask = !reading ? MEASURE.task : read ? MEASURE.ask : p.ask
    let body
    if (!reading) body = `<button class="btn big wide" id="pourin" type="button">${MEASURE.pourButton}</button>`
    else if (!done) body = `<div class="opts">${S.opts.map((v) => `<button class="btn opt" type="button" data-v="${v}" ${S.tried.includes(v) ? 'disabled' : ''}>${read ? fmtL(v) : p.opts[v]}</button>`).join('')}</div>`
    else body = `<p class="answer${read ? '' : ' line'}">${read ? fmtL(p.ml) : nb(p.done)}</p><button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 쟀어요'}</button>`
    panel.innerHTML = `<div class="quiz">${head(4, MEASURE.name, MEASURE.problems)}${pic}${hint}<p class="ask">${nb(ask)}</p><div class="act">${body}</div></div>`
    if ($('#pourin')) $('#pourin').onclick = pourIn
    if ($('#next')) $('#next').onclick = next
    panel.querySelectorAll('.opt').forEach((b) => { b.onclick = () => pick(+b.dataset.v) })
  }

  function update(dt) {
    if (S.screen !== 'measure') return // 다른 화면에서는 물통을 그 화면이 맡아요
    if (lv.pop < 1) { // 나타날 때 살짝 커졌다가 제 크기로
      lv.pop = Math.min(1, lv.pop + dt / 0.45)
      const k = lv.pop, s = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)
      tank.group.scale.setScalar(Math.max(0.01, s))
    }
    if (lv.wait > 0) { lv.wait -= dt; if (lv.wait <= 0) lv.target = lv.next } // 바가지를 기울일 때부터 차올라요
    if (lv.shown !== lv.target) {
      lv.shown += (lv.target - lv.shown) * Math.min(1, dt * 3.5)
      if (Math.abs(lv.target - lv.shown) < 8) lv.shown = lv.target
      tank.setLevel(lv.shown)
    }
  }

  return { start, pourIn, pick, next, enter, update, reset, level: () => lv.shown }
}
