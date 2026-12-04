// 3번 화면: 물 붓기 (우물가). 누를 때마다 바가지 한 번씩, 정해진 만큼만 부어요.
// 같은 바가지로 몇 번 부었는지 세어 그릇의 들이를 견줘요.
import * as THREE from 'three'
import { POUR } from './data.js'

// 문제 칸 그림: 그릇을 반으로 갈라 옆에서 본 모양 (가로세로 100 칸에 그려요). top~bottom 은 물이 차는 높이
const SHAPE = {
  jar: { name: '물동이', line: '#9a5f3c', top: 21, bottom: 93,
    d: 'M31 9 Q29 17 34 21 C6 38 10 78 33 93 L67 93 C90 78 94 38 66 21 Q71 17 69 9' },
  pot: { name: '솥', line: '#3f3f45', top: 33, bottom: 90,
    d: 'M16 28 C4 44 10 76 34 90 L66 90 C90 76 96 44 84 28',
    extra: '<path d="M1.5 46 H10 M90 46 H98.5" fill="none" stroke="#3f3f45" stroke-width="5" stroke-linecap="round"/>' },
}
function fig(kind, k, cap, under = '') {
  const s = SHAPE[kind]
  return `<div class="fig"><div class="v"><svg viewBox="0 0 100 100" role="img" aria-label="${s.name}">
      <clipPath id="clip-${kind}"><path d="${s.d}Z"/></clipPath>
      <path d="${s.d}Z" fill="#fff8ea"/>
      <g clip-path="url(#clip-${kind})"><rect class="water" id="water-${kind}" x="0" y="${s.top}" width="100" height="${s.bottom - s.top}" style="transform:scaleY(${k})"/></g>
      <path d="${s.d}" fill="none" stroke="${s.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${s.extra || ''}
    </svg></div><p class="cap">${cap || s.name}</p>${under}</div>`
}
// 부은 횟수만큼 바가지(dip)나 종지(cup) 그림을 늘어놓아요
const tallyLabel = (kind, n) => `${kind === 'cup' ? '종지' : '바가지'} 그림 ${n}개`
const tally = (kind, n, cls = '') => `<div class="tally ${cls}" role="img" aria-label="${tallyLabel(kind, n)}">${`<i class="${kind}"></i>`.repeat(n)}</div>`

export function makePour({ S, $, panel, say, nb, chars, stage, head, shuffle, arrive, finish }) {
  const W = stage.well, dip = W.dipper
  const shown = { jar: 0, pot: 0 }, want = { jar: 0, pot: 0 } // 무대 그릇의 물 높이 (0~1)
  const anim = { t: 1, c: new THREE.Vector3(), top: 0, vessel: null, step: 0 } // c = 붓는 곳, top = 그 그릇의 높이
  const over = new THREE.Vector3()
  let timer = 0
  const prob = () => POUR.problems[S.i]
  const fills = POUR.problems.filter((p) => p.type === 'fill')
  const total = (vessel) => fills.find((p) => p.vessel === vessel).total

  function setLevels(jar, pot) {
    want.jar = shown.jar = jar; want.pot = shown.pot = pot
    W.vessels.jar.setLevel(jar); W.vessels.pot.setLevel(pot)
  }
  // 첫 화면으로 돌아갈 때: 그릇을 비우고 바가지를 우물에 띄워 둬요
  function reset() {
    clearTimeout(timer)
    setLevels(0, 0)
    anim.t = 1
    dip.position.copy(W.dipHome); dip.rotation.set(0, 0, 0)
    dip.userData.water.visible = false
    W.stream.visible = false
    W.cup.visible = false
  }

  function start(i, keepLine = false) {
    S.screen = 'pour'; S.i = i; S.tried = []; S.hint = false; S.count = 0
    const p = prob()
    S.phase = p.type === 'fill' ? 'pour' : 'read'
    S.opts = p.type === 'fill' ? p.opts.map((_, k) => k) : shuffle(p.opts.map((_, k) => k)) // 횟수 보기는 작은 수부터
    setLevels(i >= 1 ? 1 : 0, i >= 2 ? 1 : 0)
    W.cup.visible = p.show === 'cups'
    arrive()
    clearTimeout(timer)
    timer = setTimeout(() => { if (S.screen === 'pour' && S.i === i && S.phase !== 'done') say(...p.say) }, keepLine ? 2400 : 250)
    render()
  }

  // 바가지로 한 번 붓기
  function pour() {
    const p = prob()
    if (S.screen !== 'pour' || S.phase !== 'pour' || S.count >= p.total) return
    S.count++
    want[p.vessel] = S.count / p.total
    Object.assign(anim, { t: 0, vessel: p.vessel, step: 1 / p.total, top: W.vessels[p.vessel].top })
    anim.c.copy(W.vessels[p.vessel].group.position)
    const water = $(`#water-${p.vessel}`), row = panel.querySelector('.tally')
    if (water) water.style.transform = `scaleY(${S.count / p.total})`
    if (row) { row.insertAdjacentHTML('beforeend', '<i class="dip new"></i>'); row.setAttribute('aria-label', tallyLabel('dip', S.count)) }
    if (S.count === p.total) { // 가득 찼어요: 잠깐 보여 주고 몇 번인지 물어요
      S.phase = 'wait'
      const i = S.i
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (S.screen !== 'pour' || S.i !== i || S.phase !== 'wait') return
        S.phase = 'read'
        say(...POUR.lines.full)
        render()
      }, 1000)
    }
  }

  function pick(k) {
    if (S.screen !== 'pour' || S.phase !== 'read') return
    const p = prob()
    if (k === p.answer) {
      S.phase = 'done'; S.hint = false
      say(...POUR.lines.right)
      chars.wife.cheer(); chars.haneul.cheer(); chars.dodam.cheer()
    } else {
      S.tried.push(k); S.hint = true
      say(...(p.type === 'fill' ? POUR.lines.count : POUR.lines.again))
    }
    render()
  }

  function next() {
    if (S.screen !== 'pour' || S.phase !== 'done') return
    if (S.i + 1 < POUR.problems.length) return start(S.i + 1)
    say(...POUR.lines.end)
    finish()
  }
  // Enter 글쇠: 붓기 → 다음
  function enter() { if (S.phase === 'pour') pour(); else if (S.phase === 'done') next() }

  function render() {
    const p = prob(), n = POUR.problems.length, done = S.phase === 'done'
    const nextBtn = `<button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 부었어요'}</button>`
    const opts = `<div class="opts">${S.opts.map((k) => `<button class="btn opt" type="button" data-k="${k}" ${S.tried.includes(k) ? 'disabled' : ''}>${p.opts[k]}</button>`).join('')}</div>`
    const hint = S.hint && !done && p.hint ? `<p class="hint">${nb(p.hint)}</p>` : ''
    let pic, ask = p.ask, body
    if (p.type === 'fill') {
      const pouring = S.phase === 'pour' || S.phase === 'wait'
      pic = `<div class="pic">${fig(p.vessel, S.count / p.total)}<div class="side"><p class="cap">부은 바가지</p>${tally('dip', S.count, S.hint || done ? 'num' : '')}</div></div>`
      if (pouring) ask = p.task
      body = done ? `<p class="answer">바가지로 ${p.opts[p.answer]}</p>${nextBtn}` : pouring ? `<button class="btn big wide" id="pour" type="button">${POUR.pourButton}</button>` : opts
    } else {
      const jar = total('jar'), pot = total('pot')
      if (p.show === 'both') {
        pic = `<div class="pic two">${fig('jar', 1, `<b>물동이</b> 바가지 ${jar}번`, tally('dip', jar, 'sm'))}${fig('pot', 1, `<b>솥</b> 바가지 ${pot}번`, tally('dip', pot, 'sm'))}</div>`
      } else {
        pic = `<div class="pic">${fig('jar', 1)}<div class="side">
          <p class="cap"><b>바가지</b> ${jar}번</p>${tally('dip', jar, 'sm six')}
          <p class="cap"><b>종지</b> ${p.cups}번</p>${tally('cup', p.cups, 'sm six')}</div></div>`
      }
      body = done ? `<p class="answer line">${nb(p.done)}</p>${nextBtn}` : opts
    }
    panel.innerHTML = `<div class="quiz">${head(3, POUR.name, POUR.problems)}${pic}${hint}<p class="ask">${nb(ask)}</p><div class="act">${body}</div></div>`
    if ($('#pour')) $('#pour').onclick = pour
    if ($('#next')) $('#next').onclick = next
    panel.querySelectorAll('.opt').forEach((b) => { b.onclick = () => pick(+b.dataset.k) })
  }

  // 무대: 바가지가 우물에서 그릇으로 가서 기울였다가 돌아오고, 그릇의 물이 차올라요
  function update(dt) {
    if (anim.t < 1) {
      anim.t = Math.min(1, anim.t + dt / 1.15)
      const t = anim.t, c = anim.c
      const go = t < 0.4 ? t / 0.4 : t < 0.7 ? 1 : (1 - t) / 0.3 // 0~0.4 그릇 위로, 0.4~0.7 붓기, 0.7~1 우물로
      const e = go * go * (3 - 2 * go)
      const dx = c.x - W.dipHome.x, dz = c.z - W.dipHome.z, len = Math.hypot(dx, dz)
      over.set(c.x - (dx / len) * 0.22, anim.top + 0.3, c.z - (dz / len) * 0.22)
      dip.position.lerpVectors(W.dipHome, over, e)
      dip.position.y += Math.sin(Math.PI * e) * 0.25
      const tilt = t > 0.4 && t < 0.7 ? Math.sin(((t - 0.4) / 0.3) * Math.PI) : 0
      dip.rotation.set(0, Math.atan2(-dz, dx), -tilt * 1.15)
      dip.userData.water.visible = t < 0.55
      W.stream.visible = t > 0.45 && t < 0.68
      W.stream.position.set(c.x - (dx / len) * 0.04, anim.top + 0.1, c.z - (dz / len) * 0.04)
      if (t >= 1) { dip.position.copy(W.dipHome); dip.rotation.set(0, 0, 0) }
    }
    for (const k of ['jar', 'pot']) {
      const tgt = anim.t < 0.5 && anim.vessel === k ? want[k] - anim.step : want[k] // 기울일 때부터 차올라요
      if (shown[k] === tgt) continue
      shown[k] += (tgt - shown[k]) * Math.min(1, dt * 6)
      if (Math.abs(tgt - shown[k]) < 0.003) shown[k] = tgt
      W.vessels[k].setLevel(shown[k])
    }
  }

  // 다른 화면에서 바가지를 빌려 써요: (x, z) 에 있는 높이 top 인 그릇에 한 번 붓는 움직임
  function dipTo(pos, top) {
    Object.assign(anim, { t: 0, vessel: null, step: 0, top })
    anim.c.copy(pos)
  }

  return { start, pour, pick, next, enter, update, reset, dipTo, setLevels, level: shown }
}
