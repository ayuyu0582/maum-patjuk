// 5번 화면: 국 끓이기 (부엌). 눈금 물통의 물을 더 받거나 솥에 덜어 부으며 들이를 더하고 빼요.
// 맞히면 바가지가 물을 옮기고, 물통 그림에 더 받은 물·덜어 낸 물이 다른 색으로 나타나요.
import * as THREE from 'three'
import { COOK, TANK, fmtL } from './data.js'
import { tankSvg, ty, fig } from './measure.js'

const BLUE = '#2f6fb7'
const POT_FULL = 3200 // 솥 그림이 가득 차 보이는 물의 양 (mL)

export function makeCook({ S, $, panel, say, nb, chars, stage, head, shuffle, arrive, finish, sumHtml }) {
  const K = stage.kitchen, tank = K.tank, dip = K.dipper, rest = K.dipHome
  const lv = { shown: 0, target: 0, wait: 0, next: 0 } // 무대 물통의 물 (mL)
  const pot = { shown: 0, target: 0, wait: 0, next: 0 } // 무대 솥의 물 높이 (0~1)
  const trip = { t: 1, sec: 1, keys: [], tilt: [0, 0], wet: [0, 0], pour: [0, 0], yaw: 0, at: new THREE.Vector3(), top: 0 }
  let timer = 0, on = false, steamT = 0
  const prob = () => COOK.problems[S.i]
  const result = (p) => (p.op === '+' ? p.a + p.b : p.a - p.b)
  // i 번 문제를 시작할 때 솥에 들어 있는 물: 앞에서 덜어 부은 만큼
  const potLevel = (i) => Math.min(1, COOK.problems.slice(0, i).reduce((s, p) => s + (p.op === '-' ? p.b : 0), 0) / POT_FULL)

  // 첫 화면으로 돌아갈 때: 솥을 비우고 뚜껑을 덮고, 지붕을 다시 올려요
  function reset() {
    clearTimeout(timer)
    on = false
    Object.assign(lv, { shown: 0, target: 0, wait: 0 }); Object.assign(pot, { shown: 0, target: 0, wait: 0 })
    K.pot.setLevel(0)
    K.lid.visible = true
    K.openRoof(false)
    trip.t = 1
    dip.position.copy(rest); dip.rotation.set(0, 0, 0); dip.userData.water.visible = false
    K.stream.visible = false
    for (const s of K.steam) s.visible = false
  }

  function start(i, keepLine = false) {
    S.screen = 'cook'; S.i = i; S.tried = []; S.hint = false; S.phase = 'read'
    const p = prob()
    S.opts = shuffle([result(p), ...p.wrong])
    clearTimeout(timer)
    // 부엌으로 장면이 바뀌는 사이에 무대를 차려요. fresh = 방금 부엌에 왔어요
    arrive((fresh) => {
      on = true
      K.placeTank(); tank.group.scale.setScalar(1); tank.show()
      K.lid.visible = false
      K.openRoof(true)
      lv.wait = pot.wait = 0
      lv.target = p.a; pot.target = potLevel(i)
      if (fresh) { lv.shown = p.a; tank.setLevel(p.a); pot.shown = pot.target; K.pot.setLevel(pot.shown) }
    })
    timer = setTimeout(() => { if (S.screen === 'cook' && S.i === i && S.phase !== 'done') say(...p.say) }, keepLine ? 2600 : 250)
    render()
  }

  // 6번 화면으로 바로 들어올 때: 국이 끓고 있는 부엌을 차려요 (5번 화면을 마친 모습)
  function boil() {
    on = true
    K.placeTank(); tank.group.scale.setScalar(1); tank.show()
    K.lid.visible = false
    K.openRoof(true)
    lv.wait = pot.wait = 0
    lv.shown = lv.target = result(COOK.problems.at(-1)); tank.setLevel(lv.shown)
    pot.shown = pot.target = potLevel(COOK.problems.length); K.pot.setLevel(pot.shown)
  }

  // 바가지 길: 그릇 위에서 조금 못 미친 자리에 멈춰 기울여요
  const over = (pos, top, from) => {
    const dx = pos.x - from.x, dz = pos.z - from.z, len = Math.hypot(dx, dz) || 1
    return new THREE.Vector3(pos.x - (dx / len) * 0.22, top + 0.3, pos.z - (dz / len) * 0.22)
  }
  function go(op) {
    const tk = tank.group.position
    if (op === '+') { // 물독 → 물통에 붓기 → 물독
      const o = over(tk, tank.top, rest)
      Object.assign(trip, { t: 0, sec: 1.2, keys: [[0, rest], [0.4, o], [0.7, o], [1, rest]], tilt: [0.4, 0.7], wet: [0, 0.55], pour: [0.45, 0.68], top: tank.top, yaw: Math.atan2(-(tk.z - rest.z), tk.x - rest.x) })
      trip.at.copy(tk)
    } else { // 물독 → 물통에서 뜨기 → 솥에 붓기 → 물독
      const up = new THREE.Vector3(tk.x, tank.top + 0.32, tk.z), down = new THREE.Vector3(tk.x, tank.top + 0.07, tk.z)
      const o = over(K.potPos, K.potTop, tk)
      Object.assign(trip, { t: 0, sec: 2.2, keys: [[0, rest], [0.2, up], [0.3, down], [0.4, up], [0.62, o], [0.82, o], [1, rest]], tilt: [0.62, 0.82], wet: [0.3, 0.72], pour: [0.66, 0.8], top: K.potTop, yaw: Math.atan2(-(K.potPos.z - tk.z), K.potPos.x - tk.x) })
      trip.at.copy(K.potPos)
    }
  }

  function pick(v) {
    if (S.screen !== 'cook' || S.phase !== 'read' || !on) return // 부엌에 닿기 전에는 고를 수 없어요
    const p = prob(), res = result(p)
    if (v === res) {
      S.phase = 'done'; S.hint = false
      say(...COOK.lines.right)
      chars.wife.cheer(); chars.haneul.cheer(); chars.dodam.cheer()
      go(p.op)
      lv.next = res; lv.wait = p.op === '+' ? 0.55 : 0.65 // 붓거나 뜰 때부터 물 높이가 바뀌어요
      if (p.op === '-') { pot.next = potLevel(S.i + 1); pot.wait = 1.5 }
    } else {
      S.tried.push(v); S.hint = true
      say(...COOK.lines.again)
    }
    render()
  }

  function next() {
    if (S.screen !== 'cook' || S.phase !== 'done') return
    if (S.i + 1 < COOK.problems.length) return start(S.i + 1)
    say(...COOK.lines.end)
    finish()
  }
  function enter() { if (S.phase === 'done') next() }

  function render() {
    const p = prob(), n = COOK.problems.length, done = S.phase === 'done', res = result(p)
    // 물통 그림: 처음 물(a)을 보여 주고, 맞히면 더 받은 물은 옅은 파랑, 덜어 낸 물은 점선으로 표시해요
    const lo = ty(Math.min(p.a, res)), hi = ty(Math.max(p.a, res))
    const band = !done ? '' : p.op === '+'
      ? `<rect class="water band" id="water-band" x="8" y="${hi}" width="38" height="${lo - hi}" style="transform:scaleY(0)"/>`
      : `<rect x="9.5" y="${hi + 0.8}" width="35" height="${lo - hi - 0.8}" fill="none" stroke="${BLUE}" stroke-width="1.6" stroke-dasharray="4 3"/>`
    const pic = fig(tankSvg(p.a, null, band), `물통의 물 <b>${nb(fmtL(done ? res : p.a))}</b>`)
    const mid = `<div class="calc">${pic}${sumHtml(p, done, ['L', 'mL'], fmtL)}</div>
      ${S.hint && !done ? `<p class="hint">${nb(p.hint)}</p>` : ''}
      <p class="ask">${nb(p.ask)}</p>`
    const body = done ? `<button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 끓였어요'}</button>`
      : `<div class="opts">${S.opts.map((v) => `<button class="btn opt" type="button" data-v="${v}" ${S.tried.includes(v) ? 'disabled' : ''}>${fmtL(v)}</button>`).join('')}</div>`
    panel.innerHTML = `<div class="quiz">${head(5, COOK.name, COOK.problems)}${mid}<div class="act">${body}</div></div>`
    if ($('#next')) $('#next').onclick = next
    panel.querySelectorAll('.opt').forEach((b) => { b.onclick = () => pick(+b.dataset.v) })
    if (done) requestAnimationFrame(() => requestAnimationFrame(() => { // 그림을 한 번 그린 뒤에 바꿔야 차오르는 모습이 보여요
      const water = $('#water-tank'), added = $('#water-band')
      if (added) added.style.transform = 'scaleY(1)'
      if (water && p.op === '-') water.style.transform = `scaleY(${res / TANK.max})`
    }))
  }

  const a = new THREE.Vector3(), b = new THREE.Vector3()
  const within = (t, [from, to]) => t > from && t < to
  function update(dt) {
    if (!on) return
    // 바가지
    if (trip.t < 1) {
      trip.t = Math.min(1, trip.t + dt / trip.sec)
      const t = trip.t, keys = trip.keys
      let k = 1
      while (k < keys.length - 1 && t > keys[k][0]) k++
      const [t0, p0] = keys[k - 1], [t1, p1] = keys[k]
      const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), e = u * u * (3 - 2 * u)
      dip.position.lerpVectors(p0, p1, e)
      if (Math.hypot(p1.x - p0.x, p1.z - p0.z) > 0.3) dip.position.y += Math.sin(Math.PI * e) * 0.2 // 옮길 때는 살짝 띄워요
      const tilt = within(t, trip.tilt) ? Math.sin(((t - trip.tilt[0]) / (trip.tilt[1] - trip.tilt[0])) * Math.PI) : 0
      dip.rotation.set(0, trip.yaw, -tilt * 1.15)
      dip.userData.water.visible = within(t, trip.wet)
      K.stream.visible = within(t, trip.pour)
      a.copy(trip.at); b.copy(dip.position).sub(a); b.y = 0; b.setLength(0.04)
      K.stream.position.set(a.x + b.x, trip.top + 0.1, a.z + b.z)
      if (t >= 1) { dip.position.copy(rest); dip.rotation.set(0, 0, 0); dip.userData.water.visible = false }
    }
    // 물통과 솥의 물 높이
    if (lv.wait > 0) { lv.wait -= dt; if (lv.wait <= 0) lv.target = lv.next }
    if (lv.shown !== lv.target) {
      lv.shown += (lv.target - lv.shown) * Math.min(1, dt * 3.5)
      if (Math.abs(lv.target - lv.shown) < 8) lv.shown = lv.target
      tank.setLevel(lv.shown)
    }
    if (pot.wait > 0) { pot.wait -= dt; if (pot.wait <= 0) pot.target = pot.next }
    if (pot.shown !== pot.target) {
      pot.shown += (pot.target - pot.shown) * Math.min(1, dt * 4)
      if (Math.abs(pot.target - pot.shown) < 0.004) pot.shown = pot.target
      K.pot.setLevel(pot.shown)
    }
    // 솥에 물이 있으면 김이 올라요
    steamT += dt
    K.steam.forEach((s, i) => {
      const ph = (steamT * 0.32 + i / K.steam.length) % 1
      s.visible = pot.shown > 0.02
      s.position.set(K.potPos.x + Math.sin(i * 2.4 + ph * 2) * 0.14, K.potTop + 0.08 + ph * 0.75, K.potPos.z + Math.cos(i * 1.7) * 0.12)
      s.scale.setScalar(0.7 + ph * 1.3)
      s.material.opacity = Math.sin(Math.PI * ph) * 0.55
    })
  }

  return { start, pick, next, enter, update, reset, boil, level: () => lv.shown, potLevel: () => pot.shown }
}
