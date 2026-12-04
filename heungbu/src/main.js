// 놀이 흐름과 화면: 첫 화면 → 1번 쌀 무게 재기 → 2번 쌀 나눠 주기 → 3번 물 붓기(pour.js) → 4번 물 들이 재기(measure.js) → 5번 국 끓이기(cook.js) → 6번 끓는 동안 어림하기(guess.js) → 7번 틀린 단위 찾기(wrong.js) → 8번 바로 쓰기(fix.js) → 끝 화면
import '@fontsource/gothic-a1/korean-700.css'
import '@fontsource/gothic-a1/korean-800.css'
import '@fontsource/gothic-a1/latin-700.css'
import '@fontsource/gothic-a1/latin-800.css'
import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { GradeShader } from './look.js'
import { buildStage, makeSack, makeDoe } from './stage.js'
import { makeChars } from './chars.js'
import { drawDial } from './scale.js'
import { makePour } from './pour.js'
import { makeMeasure } from './measure.js'
import { makeCook } from './cook.js'
import { makeGuess } from './guess.js'
import { makeWrong } from './wrong.js'
import { makeFix } from './fix.js'
import { SUBTITLE, WHO, TITLE_LINES, WEIGH, SHARE, POUR, MEASURE, COOK, GUESS, WRONG, FIX, FINALE, DIALS, fmtG } from './data.js'

const $ = (s) => document.querySelector(s)
// 숫자와 단위 사이에서 줄이 바뀌지 않게 (1 kg 500 g 을 한 덩어리로)
// \uc218\uc640 \ub2e8\uc704, \ub2e8\uc704 \ub4a4\uc758 \ud55c \uae00\uc790 \ud1a0\uc528(\ub97c\u00b7\uac00\u00b7\ub294\u2026)\uac00 \uc904 \ub05d\uc5d0\uc11c \ub5a8\uc5b4\uc9c0\uc9c0 \uc54a\uac8c \ubd99\uc5ec\uc694
const nb = (t) => t.replace(/(\d) (kg|g|mL|L)(?![a-zA-Z])/g, '$1\u00a0$2').replace(/(kg|L) (\d)/g, '$1\u00a0$2')
  .replace(/(kg|g|mL|L) (\uc744|\ub97c|\uc774|\uac00|\uc740|\ub294|\uc758|\ub85c|\uc640|\uacfc|\ub3c4)(?![\uac00-\ud7a3])/g, '$1\u00a0$2')
const stageEl = $('#stage'), panel = $('#panel'), sayEl = $('#say'), canvas = $('#gl')
const params = new URLSearchParams(location.search)

// ── 3D 준비 ──────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false // 그림자는 한 번만 계산해 두고 계속 써요
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x8fc7ea)
const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 200)
const controls = new OrbitControls(camera, canvas)
Object.assign(controls, { enablePan: false, enableDamping: true, dampingFactor: 0.08, minDistance: 4, maxDistance: 26, minPolarAngle: 0.35, maxPolarAngle: 1.42, autoRotateSpeed: 0.55, rotateSpeed: 0.7 })

const stage = buildStage(scene)
const chars = makeChars()
for (const k in chars) scene.add(chars[k].group)
const doe = makeDoe()
doe.visible = false
scene.add(doe)
const sack = makeSack()
sack.visible = false
scene.add(sack)

const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new OutputPass())
const grade = new ShaderPass(GradeShader)
composer.addPass(grade)

// ── 화질: 높음 / 자동 / 낮음 ──────────────────────────────
const Q_NAMES = { auto: '화질 자동', high: '화질 높음', low: '화질 낮음' }
let qMode = params.get('q') || localStorage.getItem('heungbu-q') || 'auto'
if (!Q_NAMES[qMode]) qMode = 'auto'
let qLow = qMode === 'low', frames = 0, slow = 0
function applyQuality() {
  $('#quality').textContent = Q_NAMES[qMode]
  renderer.setPixelRatio(qLow ? 1 : Math.min(window.devicePixelRatio || 1, 2))
  canvas.classList.toggle('lowgrade', qLow) // 낮음에서는 색 보정을 가벼운 방식으로
  resize()
}
$('#quality').onclick = () => {
  qMode = { auto: 'high', high: 'low', low: 'auto' }[qMode]
  localStorage.setItem('heungbu-q', qMode)
  qLow = qMode === 'low'; frames = slow = 0
  applyQuality()
}

function resize() {
  const w = stageEl.clientWidth, h = stageEl.clientHeight
  if (!w || !h) return
  renderer.setSize(w, h, false)
  composer.setPixelRatio(renderer.getPixelRatio())
  composer.setSize(w, h)
  grade.uniforms.uRes.value.set(w, h)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  if (view) flyTo(view, 0.01)
  paintDial()
}
new ResizeObserver(resize).observe(stageEl)

// ── 카메라: 화면이 바뀌면 그 자리로 저절로 돌아가요 ────────
const VIEWS = {
  title: { t: [0, 0.9, -0.6], r: 17.5, phi: 1.17, th: 0.45, spin: true },
  weigh: { t: [0.5, 0.8, 1.0], r: 6.8, phi: 1.12, th: 0.1 },
  share: { t: [stage.gate.view[0], 0.85, stage.gate.view[1]], r: 7.0, phi: 0.98, th: stage.gate.angle + Math.PI, fit: 1.5 },
  pour: { t: [stage.well.view[0], 0.6, stage.well.view[1]], r: 6.2, phi: 0.98, th: stage.well.angle + Math.PI, fit: 1.25 },
  measure: { t: [stage.well.view2[0], 0.6, stage.well.view2[1]], r: 6.25, phi: 1.0, th: stage.well.angle + Math.PI - 0.2, fit: 1.0 }, // 물통이 잘 보이게 조금 돌아서 가까이. 가로 화면에서도 앞에 선 인물이 잘리지 않게 fit 을 낮춰요
  cook: { t: [stage.kitchen.view[0], 0.6, stage.kitchen.view[1]], r: 6.25, phi: 1.0, th: Math.PI / 2, fit: 1.0 },
  guess: { t: [stage.guess.view[0], 0.55, stage.guess.view[1]], r: 6.7, phi: 1.05, th: 0.04, fit: 1.0 }, // 멍석 위 감과 박
  wrong: { t: [stage.gate.view7[0], 0.85, stage.gate.view7[1]], r: 6.6, phi: 0.98, th: stage.gate.angle + Math.PI, fit: 1.5 }, // 사립문으로 찾아온 놀부
  fix: { t: [stage.maru.view[0], 1.0, stage.maru.view[1]], r: 6.2, phi: 1.12, th: 0, fit: 1.25 }, // 마루에 앉은 놀부와 흥부
  party: { t: [0.15, 0.7, 1.4], r: 7.6, phi: 1.05, th: 0.04, fit: 1.15 }, // 끝 화면: 모두 마당에 모여요
}
let view = null, fly = null
function flyTo(name, sec = 1.4) {
  view = name
  const v = VIEWS[name], sp = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  const fit = Math.max(1, (v.fit || 1.3) / camera.aspect) // 좁은 화면에서는 뒤로 물러나 다 보이게
  let dth = v.th - sp.theta
  dth = Math.atan2(Math.sin(dth), Math.cos(dth))
  fly = { t: 0, sec, from: { r: sp.radius, phi: sp.phi, th: sp.theta, tg: controls.target.clone() }, to: { r: v.r * fit, phi: v.phi, th: sp.theta + dth, tg: new THREE.Vector3(...v.t) } }
  controls.autoRotate = false
  controls.enabled = false
}
function stepFly(dt) {
  if (!fly) return
  fly.t = Math.min(1, fly.t + dt / fly.sec)
  const k = fly.t < 0.5 ? 2 * fly.t * fly.t : 1 - Math.pow(-2 * fly.t + 2, 2) / 2
  const a = fly.from, b = fly.to, L = (x, y) => x + (y - x) * k
  controls.target.lerpVectors(a.tg, b.tg, k)
  camera.position.setFromSpherical(new THREE.Spherical(L(a.r, b.r), L(a.phi, b.phi), L(a.th, b.th))).add(controls.target)
  if (fly.t >= 1) { fly = null; controls.enabled = true; controls.autoRotate = !!VIEWS[view].spin }
}
canvas.addEventListener('pointerdown', () => { controls.autoRotate = false })
// 먼 자리로 옮길 때: 무대를 잠깐 가렸다가 바뀐 장면을 보여 줘요 (걸어가면 마당 물건을 뚫고 지나가서요)
const veil = document.createElement('div')
veil.id = 'veil'
stageEl.insertBefore(veil, sayEl)
let cutTimer = 0
function cutTo(fn) {
  clearTimeout(cutTimer)
  veil.classList.add('on')
  cutTimer = setTimeout(() => { fn(); veil.classList.remove('on') }, 300)
}

// ── 대사: 말풍선 없이 굵은 글자에 보색 테두리 ──────────────
function say(who, text) {
  sayEl.innerHTML = `<b class="who">${WHO[who]}</b><span class="line">${nb(text)}</span>`
  sayEl.classList.remove('pop'); void sayEl.offsetWidth; sayEl.classList.add('pop')
  chars[who].talk(2)
}

// ── 놀이 상태 ─────────────────────────────────────────────
const S = { screen: 'boot', i: 0, phase: 'put', tried: [], hint: false, opts: [], count: 0 }
const needle = { v: 0, vel: 0, target: 0 }
const move = { t: 1, sec: 0.8, from: new THREE.Vector3(), to: new THREE.Vector3(), s0: 1, s1: 1 }
const hop = { t: 1, sec: 0.45, from: new THREE.Vector3(), to: new THREE.Vector3() } // 됫박이 오가는 움직임
let timer = 0, lineNo = 0
const prob = () => (S.screen === 'share' ? SHARE : WEIGH).problems[S.i]
const shuffle = (list) => list.map((g) => [Math.random(), g]).sort((x, y) => x[0] - y[0]).map((x) => x[1])
const dotsHtml = (list) => list.map((_, k) => `<i class="${k < S.i || (k === S.i && S.phase === 'done') ? 'on' : k === S.i ? 'now' : ''}"></i>`).join('')
// 어디까지 했는지만 이 브라우저에 적어 둬요 (다른 곳으로 보내지 않아요). 끝까지 하면 지워요
const SAVE = 'heungbu-at'
const save = (screen) => { try { screen ? localStorage.setItem(SAVE, screen) : localStorage.removeItem(SAVE) } catch { /* 저장을 막아 둔 브라우저에서는 그냥 넘어가요 */ } }
const saved = () => { try { return localStorage.getItem(SAVE) } catch { return null } }
const head = (no, name, list) => (save(S.screen), `<header><span class="chip">${no} ${name}</span><span class="dots" aria-label="${list.length}문제 가운데 ${S.i + 1}번째">${dotsHtml(list)}</span></header>`)

// 자리 옮기기: 저울과 인물이 마당 ↔ 사립문 ↔ 우물가로 가요
const G = stage.gate, W = stage.well, Kt = stage.kitchen, Gs = stage.guess, M = stage.maru, NEIGHBORS = ['granny', 'uncle', 'kid']
const YARD = { heungbu: [-1.0, 1.7], haneul: [1.75, 2.15], dodam: [2.5, 1.45] }
// 끝 화면: 어른은 뒷줄, 아이와 할머니는 앞줄에 서요
const PARTY = { wife: [-0.45, 1.0], heungbu: [0.35, 1.0], nolbu: [1.15, 1.0], uncle: [1.95, 1.0], granny: [-1.7, 2.1], kid: [-0.9, 2.2], haneul: [0.75, 2.2], dodam: [1.6, 2.15] }
let place = 'yard'
function setPlace(name, jump = false) {
  place = name
  chars.heungbu.sit(false); chars.nolbu.sit(false)
  const sg = stage.scale.group
  const spots = name === 'yard' ? { ...YARD, wife: stage.wifeHome }
    : name === 'gate' ? { heungbu: G.heungbu, haneul: G.haneul, dodam: G.dodam, wife: stage.wifeHome }
    : name === 'tank' ? { heungbu: [-0.9, -1.9], ...W.tankSpots } // 우물가, 눈금 물통 둘레
    : name === 'kitchen' ? { heungbu: Kt.heungbu, haneul: Kt.haneul, dodam: Kt.dodam, wife: Kt.wife } // 부엌: 흥부는 마루 쪽에서 쉬어요
    : name === 'guess' ? { heungbu: Gs.heungbu, haneul: Gs.haneul, dodam: Gs.dodam, wife: Kt.wife } // 멍석 앞 (6번 화면): 흥부 아내는 부엌에서 국을 봐요
    : name === 'maru' ? { haneul: M.haneul, dodam: M.dodam, wife: stage.wifeHome } // 마루 앞 (8번 화면): 흥부와 놀부는 아래에서 마루에 앉혀요
    : name === 'party' ? PARTY
    : { heungbu: [-0.9, -1.9], haneul: W.haneul, dodam: W.dodam, wife: W.wife } // 우물가: 흥부 아내가 나오고, 흥부는 마루 앞에서 쉬어요
  const look = name === 'yard' || name === 'guess' || name === 'party' ? [0.6, 9] : name === 'gate' ? G.look : name === 'kitchen' ? Kt.look : name === 'maru' ? M.look : W.look
  if (name === 'yard') { sg.position.set(0.15, 0, 0.95); sg.rotation.y = 0 }
  else { sg.position.set(G.scale[0], 0, G.scale[1]); sg.rotation.y = G.angle + Math.PI } // 우물가에서는 저울을 사립문 옆에 둬요
  for (const k in spots) {
    const at = k !== 'wife' ? look : name === 'yard' || name === 'gate' ? [0.5, 6] : name === 'guess' ? Kt.look : look // 부엌 앞에 있을 때는 마당을 봐요
    if (jump) chars[k].jumpTo(...spots[k], ...at)
    else chars[k].walkTo(...spots[k], ...at)
  }
  if (name === 'maru') for (const k of ['heungbu', 'nolbu']) { chars[k].jumpTo(...M[k], ...M.look, M.y); chars[k].sit(true) }
}
// 이웃 줄 세우기: 차례인 이웃은 저울 앞으로, 받은 이웃은 옆으로
function lineUp(customer, servedCount, jump = false) {
  NEIGHBORS.forEach((k, n) => {
    const spot = k === customer ? G.customer : n < servedCount ? G.served[n] : G.queue[n]
    if (jump) chars[k].jumpTo(...spot, ...G.look)
    else chars[k].walkTo(...spot, ...G.look)
  })
}
// 쌀자루 크기가 담긴 양을 따라가요
const sackSize = (g) => 0.55 + (Math.min(g, 5000) / 5000) * 0.65
function growSack(g, sec = 0.5) {
  Object.assign(move, { t: 0, sec, s0: sack.scale.x, s1: sackSize(g) })
  move.from.copy(panPos()); move.to.copy(panPos())
}
const panPos = () => new THREE.Vector3(stage.scalePos.x, stage.scale.panTop * stage.scale.group.scale.x, stage.scalePos.z)

function showTitle() {
  S.screen = 'title'
  sack.visible = false
  needle.target = 0
  stage.scale.setDial('two')
  setPlace('yard', true); lineUp(null, 0, true)
  clearTimeout(cutTimer); veil.classList.remove('on')
  pour.reset(); measure.reset(); cook.reset(); guess.reset(); wrong.reset(); fix.reset()
  flyTo('title', 1.6)
  lineNo = 0; timer = 0.6
  const at = saved()
  panel.innerHTML = `
    <div class="titlebox">
      <p class="kicker">${SUBTITLE}</p>
      <h1><span>흥부네</span> <span>저울로 고고~!</span></h1>
      <button class="btn big" id="start" type="button">시작</button>
      ${SCREENS[at] && at !== 'weigh' ? `<button class="btn" id="resume" type="button">이어서 하기 · ${SCREENS[at][0]} ${SCREENS[at][1].name}</button>` : ''}
      <p class="credit">만든 사람 Uyu</p>
    </div>`
  $('#start').onclick = () => startWeigh(0)
  if ($('#resume')) $('#resume').onclick = () => jump(at)
}

// 어느 화면으로든 바로 가기: 첫 화면의 「이어서 하기」를 누르거나, 주소 뒤에 ?scene=cook&i=2 처럼 붙일 때 써요
const SCREENS = { weigh: [1, WEIGH], share: [2, SHARE], pour: [3, POUR], measure: [4, MEASURE], cook: [5, COOK], guess: [6, GUESS], wrong: [7, WRONG], fix: [8, FIX] }
function jump(scene, i = 0) {
  if (scene === 'weigh') return startWeigh(i)
  if (scene === 'share') return startShare(i)
  lineUp(null, 3, true) // 3번 화면부터는 이웃이 모두 쌀을 받았어요
  if (scene === 'pour') { setPlace('well', true); return pour.start(i) }
  pour.setLevels(1, 1) // 4번 화면부터는 물동이와 솥이 가득 차 있어요
  if (scene === 'measure') { setPlace('tank', true); return measure.start(i) }
  if (scene === 'cook') return cook.start(i)
  if (scene === 'guess') { cook.boil(); return guess.start(i) }
  if (scene === 'wrong') return wrong.start(i)
  if (scene === 'fix') return fix.start(i)
  if (scene === 'end') showFinale()
}

// ── 1번: 쌀 무게 재기 ─────────────────────────────────────
function startWeigh(i) {
  S.screen = 'weigh'; S.i = i; S.phase = 'put'; S.tried = []; S.hint = false
  const p = prob()
  S.opts = shuffle([p.grams, ...p.wrong])
  if (place !== 'yard') setPlace('yard', true)
  stage.scale.setDial(p.dial)
  needle.target = 0
  const size = 0.72 + (p.grams / 4000) * 0.6
  sack.visible = true
  sack.scale.setScalar(0.01)
  sack.position.copy(stage.sackHome)
  Object.assign(move, { t: 0, sec: 0.45, s0: 0.01, s1: size }); move.from.copy(stage.sackHome); move.to.copy(stage.sackHome)
  if (view !== 'weigh') flyTo('weigh')
  const dialChanged = i > 0 && WEIGH.problems[i - 1].dial !== p.dial
  say(...(dialChanged ? WEIGH.lines.newDial : WEIGH.lines.put))
  renderWeigh()
}

function putSack() {
  if (S.screen !== 'weigh' || S.phase !== 'put') return
  S.phase = 'read'
  Object.assign(move, { t: 0, sec: 0.75, s0: sack.scale.x, s1: sack.scale.x })
  move.from.copy(sack.position); move.to.copy(panPos())
  setTimeout(() => { if (S.screen === 'weigh' && S.phase === 'read') { needle.target = prob().grams; say(...WEIGH.lines.read) } }, 700)
  renderWeigh()
}

function pick(g) {
  if (S.phase !== 'read') return
  const p = prob(), answer = S.screen === 'weigh' ? p.grams : p.op === '+' ? p.a + p.b : p.a - p.b
  if (g === answer) {
    S.phase = 'done'; S.hint = false
    say(...(S.screen === 'weigh' ? WEIGH : SHARE).lines.right)
    chars.heungbu.cheer(); chars.haneul.cheer(); chars.dodam.cheer()
    if (S.screen === 'share') { needle.target = answer; growSack(answer, 0.9); if (p.who) chars[p.who].cheer() }
  } else {
    S.tried.push(g); S.hint = true
    if (S.screen === 'weigh') { say(...WEIGH.lines.wrong); needle.vel += DIALS[p.dial].max * 0.5 } // 바늘을 한 번 흔들어 다시 보게 해요
    else say(...SHARE.lines.again)
  }
  S.screen === 'weigh' ? renderWeigh() : renderShare()
}

function next() {
  if (S.phase !== 'done') return
  if (S.screen === 'weigh') {
    if (S.i + 1 < WEIGH.problems.length) return startWeigh(S.i + 1)
    say(...WEIGH.lines.end)
    return startShare(0, true)
  }
  if (S.screen === 'share') {
    if (S.i + 1 < SHARE.problems.length) return startShare(S.i + 1)
    lineUp(null, 3)
    say(...SHARE.lines.end)
    pour.start(0, true)
  }
}
// 끝 화면: 모두 마당에 모여 인사해요
function showFinale() {
  S.screen = 'end'
  save(null)
  cutTo(() => {
    M.open(false); Kt.openRoof(false)
    chars.nolbu.group.visible = true
    setPlace('party', true); flyTo('party', 0.01)
    for (const k in chars) chars[k].cheer(1.6)
  })
  lineNo = 0; timer = 3.4
  panel.innerHTML = `
    <div class="titlebox">
      <p class="kicker">${FINALE.kicker}</p>
      <h2>${FINALE.title}</h2>
      <p class="note">${FINALE.note}</p>
      <button class="btn big" id="again" type="button">처음으로</button>
    </div>`
  $('#again').onclick = showTitle
}

// ── 3번: 물 붓기 (pour.js) ────────────────────────────────
const pour = makePour({
  S, $, panel, say, nb, chars, stage, head, shuffle,
  arrive() { if (place !== 'well') setPlace('well'); if (view !== 'pour') flyTo('pour', 1.8) },
  finish() { measure.start(0, true) },
})

// ── 4번: 물 들이 재기 (measure.js) ────────────────────────
const measure = makeMeasure({
  S, $, panel, say, nb, chars, stage, head, shuffle, dipTo: pour.dipTo,
  arrive() { if (place !== 'tank') setPlace('tank'); if (view !== 'measure') flyTo('measure', 1.6) },
  finish() { cook.start(0, true) },
})

// ── 5번: 국 끓이기 (cook.js) ──────────────────────────────
const cook = makeCook({
  S, $, panel, say, nb, chars, stage, head, shuffle, sumHtml,
  arrive(setup) { // 부엌은 멀어서 장면을 바꿔 가요
    if (place === 'kitchen') return setup(false)
    cutTo(() => { setPlace('kitchen', true); flyTo('cook', 0.01); setup(true) })
  },
  finish() { guess.start(0, true) },
})

// ── 6번: 끓는 동안 어림하기 (guess.js) ────────────────────
const guess = makeGuess({
  S, $, panel, say, nb, chars, stage, head,
  arrive(at, setup) { // 부엌에서 시작해 마당으로 가요. 먼 자리는 장면을 바꿔요
    const to = at === 'kitchen' ? 'kitchen' : 'guess', v = at === 'kitchen' ? 'cook' : 'guess'
    if (place === to) { if (view !== v) flyTo(v, 1.2); return setup() }
    cutTo(() => {
      setPlace(to, true); flyTo(v, 0.01)
      if (at === 'kitchen') cook.boil(); else Kt.openRoof(false) // 마당에서는 걷어 둔 지붕과 큰 박을 되돌려요
      setup()
    })
  },
  finish() { wrong.start(0, true) },
})

// ── 7번: 틀린 단위 찾기 (wrong.js) ────────────────────────
const wrong = makeWrong({
  S, $, panel, say, nb, chars, head, shuffle,
  arrive(setup) { // 사립문으로 장면을 바꾸면 놀부가 문밖에서 걸어 들어와요
    if (place === 'gate' && chars.nolbu.group.visible) return setup()
    cutTo(() => {
      guess.reset(); Kt.openRoof(false) // 마당에 차려 둔 어림 물건을 치워요
      setPlace('gate', true); lineUp(null, 3, true); flyTo('wrong', 0.01)
      chars.haneul.jumpTo(...G.haneul7, ...G.look); chars.dodam.jumpTo(...G.dodam7, ...G.look)
      chars.nolbu.group.visible = true
      chars.nolbu.jumpTo(...G.nolbuFrom, ...G.look); chars.nolbu.walkTo(...G.nolbu, ...G.look)
      setup()
    })
  },
  finish() { fix.start(0, true) },
})

// ── 8번: 바로 쓰기 (fix.js) ───────────────────────────────
const fix = makeFix({
  S, $, panel, say, nb, chars, stage, head,
  arrive(setup) { // 마루로 장면을 바꿔요. 놀부와 흥부가 작은 상 앞에 앉아요
    if (place === 'maru') return setup()
    cutTo(() => {
      chars.nolbu.group.visible = true
      setPlace('maru', true); flyTo('fix', 0.01)
      M.open(true, true) // 처마가 얼굴과 갓을 가려서 지붕을 걷어요
      setup()
    })
  },
  finish: showFinale,
})

function renderWeigh() {
  const p = prob(), n = WEIGH.problems.length
  let body
  if (S.phase === 'put') body = `<button class="btn big wide" id="put" type="button">쌀자루를 저울에 올리기</button>`
  else if (S.phase === 'read') body = optsHtml()
  else body = `<p class="answer">${fmtG(p.grams)}</p><button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 쟀어요'}</button>`
  panel.innerHTML = `
    <div class="quiz">
      ${head(1, WEIGH.name, WEIGH.problems)}
      <div class="dialwrap"><canvas id="dial" role="img" aria-label="저울 눈금판"></canvas></div>
      <p class="ask">${S.phase === 'put' ? '저울에 쌀자루를 올려 보세요.' : WEIGH.ask}</p>
      <div class="act">${body}</div>
    </div>`
  wire()
}
const optsHtml = () => `<div class="opts">${S.opts.map((g) => `<button class="btn opt" type="button" data-g="${g}" ${S.tried.includes(g) ? 'disabled' : ''}>${fmtG(g)}</button>`).join('')}</div>`
function wire() {
  const on = (id, fn) => { if ($(id)) $(id).onclick = fn }
  on('#put', putSack); on('#next', next); on('#plus', () => scoop(1)); on('#minus', () => scoop(-1)); on('#give', give)
  panel.querySelectorAll('.opt').forEach((b) => { b.onclick = () => pick(+b.dataset.g) })
  paintDial()
}

// ── 2번: 이웃에게 쌀 나눠 주기 ────────────────────────────
function startShare(i, keepLine = false) {
  S.screen = 'share'; S.i = i; S.tried = []; S.hint = false; S.count = 0
  const p = prob()
  S.phase = p.type === 'scoop' ? 'scoop' : 'read'
  if (p.type === 'calc') S.opts = shuffle([p.op === '+' ? p.a + p.b : p.a - p.b, ...p.wrong])
  const arriving = place !== 'gate'
  if (arriving) setPlace('gate')
  lineUp(p.who, i)
  stage.scale.setDial(SHARE.dial)
  sack.visible = true; sack.rotation.z = 0
  needle.target = p.type === 'scoop' ? 0 : p.a
  sack.position.copy(panPos())
  if (arriving) { needle.v = needle.target; sack.scale.setScalar(sackSize(needle.target)); move.t = 1 }
  else growSack(needle.target)
  if (view !== 'share') flyTo('share', 1.8)
  clearTimeout(startShare.t)
  startShare.t = setTimeout(() => { if (S.screen === 'share' && S.i === i && S.phase !== 'done') say(...p.say) }, keepLine ? 2400 : 250)
  renderShare()
}

function scoop(dir) {
  if (S.screen !== 'share' || S.phase !== 'scoop') return
  const n = S.count + dir
  if (n < 0 || n > 6) return
  S.count = n
  needle.target = n * SHARE.scoop
  growSack(needle.target, 0.6)
  const bag = new THREE.Vector3(G.sackSpot[0], 0.75, G.sackSpot[1]), pan = panPos().add(new THREE.Vector3(0, 0.75, 0))
  hop.t = 0; hop.from.copy(dir > 0 ? bag : pan); hop.to.copy(dir > 0 ? pan : bag)
  renderShare()
}
function give() {
  if (S.screen !== 'share' || S.phase !== 'scoop') return
  const p = prob(), now = S.count * SHARE.scoop
  if (now === p.want) {
    S.phase = 'done'
    say(...SHARE.lines.right)
    chars.heungbu.cheer(); chars.haneul.cheer(); chars.dodam.cheer(); chars[p.who].cheer()
  } else say(...(now < p.want ? SHARE.lines.more : SHARE.lines.less))
  renderShare()
}

// 세로셈: kg 은 kg 끼리, g 은 g 끼리
// 5번 화면에서는 단위를 ['L', 'mL'] 로 바꿔 같은 틀을 써요
function sumHtml(p, done, [U, u] = ['kg', 'g'], fmt = fmtG) {
  const cell = (g) => { const kg = Math.floor(g / 1000), r = g % 1000; return `<span class="n">${kg || ''}</span><span class="u">${kg ? U : ''}</span><span class="n">${r || (kg ? '' : 0)}</span><span class="u">${r || !kg ? u : ''}</span>` }
  const res = p.op === '+' ? p.a + p.b : p.a - p.b
  const blank = `<span class="n box kg"></span><span class="u">${U}</span><span class="n box"></span><span class="u">${u}</span>`
  return `<div class="sum" role="img" aria-label="${fmt(p.a)} ${p.op === '+' ? '더하기' : '빼기'} ${fmt(p.b)}">
    <span class="op"></span>${cell(p.a)}
    <span class="op">${p.op === '+' ? '+' : '−'}</span>${cell(p.b)}
    <span class="bar"></span>
    <span class="op"></span>${done ? `<span class="res">${cell(res)}</span>` : blank}
  </div>`
}

function renderShare() {
  const p = prob(), n = SHARE.problems.length, done = S.phase === 'done'
  const nextBtn = `<button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 나눠 줬어요'}</button>`
  let mid, body
  if (p.type === 'scoop') {
    const now = S.count * SHARE.scoop
    const count = S.count ? `됫박 ${S.count}번 → ${now} g${now >= 1000 ? ` = ${fmtG(now)}` : ''}` : `됫박 한 번에 ${SHARE.scoop} g 씩 담겨요.`
    mid = `<div class="dialwrap"><canvas id="dial" role="img" aria-label="저울 눈금판"></canvas></div>
      <p class="ask">${nb(p.ask)}</p><p class="count">${nb(count)}</p>`
    body = done ? nextBtn : `<div class="opts">
        <button class="btn half" id="minus" type="button" ${S.count ? '' : 'disabled'}>덜어 내기</button>
        <button class="btn half plus" id="plus" type="button">퍼 담기</button>
      </div><button class="btn big wide" id="give" type="button">이만큼 드리기</button>`
  } else {
    mid = `<div class="calc"><div class="dialwrap"><canvas id="dial" role="img" aria-label="저울 눈금판"></canvas></div>${sumHtml(p, done)}</div>
      ${S.hint && !done ? `<p class="hint">${nb(p.hint)}</p>` : ''}
      <p class="ask">${nb(p.ask)}</p>`
    body = done ? nextBtn : optsHtml()
  }
  panel.innerHTML = `<div class="quiz">${head(2, SHARE.name, SHARE.problems)}${mid}<div class="act">${body}</div></div>`
  wire()
}

// 문제 칸의 큰 눈금판
function paintDial() {
  const cv = $('#dial')
  if (!cv || (S.screen !== 'weigh' && S.screen !== 'share')) return
  const box = cv.parentElement, side = Math.floor(Math.min(box.clientWidth, box.clientHeight))
  if (side < 10) return
  const px = Math.round(side * Math.min(window.devicePixelRatio || 1, 3))
  if (cv.width !== px) { cv.width = cv.height = px; cv.style.width = cv.style.height = side + 'px' }
  const key = S.screen === 'share' ? SHARE.dial : prob().dial, d = DIALS[key]
  const shown = ((needle.v % d.max) + d.max) % d.max
  drawDial(cv.getContext('2d'), px, key, shown, { hint: S.screen === 'weigh' && S.hint, target: prob().grams })
}

// 무대의 쌀자루를 눌러도 올라가요
const ray = new THREE.Raycaster(), down = { x: 0, y: 0 }
canvas.addEventListener('pointerdown', (e) => { down.x = e.clientX; down.y = e.clientY })
canvas.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || S.phase !== 'put' || S.screen !== 'weigh') return
  const r = canvas.getBoundingClientRect()
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera)
  if (ray.intersectObject(sack, true).length) putSack()
})
addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.repeat) return
  if (document.activeElement && document.activeElement.tagName === 'BUTTON') return // 고른 단추는 브라우저가 눌러 줘요
  if (S.screen === 'title') startWeigh(0)
  else if (S.screen === 'weigh' && S.phase === 'put') putSack()
  else if (S.phase === 'done' && (S.screen === 'weigh' || S.screen === 'share')) next()
  else if (S.screen === 'pour') pour.enter()
  else if (S.screen === 'measure') measure.enter()
  else if (S.screen === 'cook') cook.enter()
  else if (S.screen === 'guess') guess.enter()
  else if (S.screen === 'wrong') wrong.enter()
  else if (S.screen === 'fix') fix.enter()
  else if (S.screen === 'end') showTitle()
})

// ── 돌리기 ────────────────────────────────────────────────
const clock = new THREE.Clock()
let shadowBakes = 3
function tick() {
  requestAnimationFrame(tick)
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime
  stepFly(dt)
  controls.update(dt)

  if (S.screen === 'title') {
    timer -= dt
    if (timer <= 0) { say(...TITLE_LINES[lineNo++ % TITLE_LINES.length]); timer = 3.6 }
  } else if (S.screen === 'end') { // 끝 화면: 돌아가며 인사하고 다 함께 만세
    timer -= dt
    if (timer <= 0) { say(...FINALE.lines[lineNo++ % FINALE.lines.length]); for (const k in chars) chars[k].cheer(1.2); timer = 3.8 }
  }
  // 쌀자루 옮기기
  if (move.t < 1) {
    move.t = Math.min(1, move.t + dt / move.sec)
    const k = 1 - Math.pow(1 - move.t, 3)
    sack.position.lerpVectors(move.from, move.to, k)
    sack.position.y += Math.sin(Math.PI * move.t) * move.from.distanceTo(move.to) * 0.45
    sack.scale.setScalar(move.s0 + (move.s1 - move.s0) * k)
  } else if (S.screen === 'weigh' && S.phase === 'put') {
    sack.rotation.z = Math.sin(t * 5) * 0.06 // 눌러 달라고 살랑살랑
  } else sack.rotation.z = 0
  // 됫박이 자루와 저울 사이를 오가요
  if (hop.t < 1) {
    hop.t = Math.min(1, hop.t + dt / hop.sec)
    doe.visible = hop.t < 1
    doe.position.lerpVectors(hop.from, hop.to, hop.t)
    doe.position.y += Math.sin(Math.PI * hop.t) * 0.5
  }
  // 저울 바늘 (용수철처럼 조금 흔들리다 멈춰요)
  const before = needle.v
  needle.vel += ((needle.target - needle.v) * 70 - needle.vel * 9) * dt
  needle.v += needle.vel * dt
  if (Math.abs(needle.target - needle.v) < 0.5 && Math.abs(needle.vel) < 2) { needle.v = needle.target; needle.vel = 0 }
  stage.scale.setGrams(needle.v)
  if (needle.v !== before) paintDial()

  pour.update(dt); measure.update(dt); cook.update(dt); guess.update(dt)
  for (const k in chars) chars[k].update(dt, t)
  if (stage.update(dt, camera, controls.target)) shadowBakes = Math.max(shadowBakes, 1) // 지붕·큰 박을 걷거나 어림 물건이 나타나면 그림자를 다시 계산해요
  if (shadowBakes > 0) { renderer.shadowMap.needsUpdate = true; shadowBakes-- }
  if (qLow) renderer.render(scene, camera); else composer.render(dt)

  // 자동 화질: 처음 얼마 동안 느리면 낮음으로
  if (qMode === 'auto' && !qLow && ++frames > 20 && frames <= 110) {
    if (dt > 0.042) slow++
    if (frames === 110 && slow > 45) { qLow = true; applyQuality() }
  }
}

applyQuality()
camera.position.set(8, 9, 14)
showTitle()
if (SCREENS[params.get('scene')] || params.get('scene') === 'end') jump(params.get('scene'), +params.get('i') || 0) // 주소에 ?scene=cook 처럼 붙이면 그 화면부터
tick()
document.fonts.ready.then(() => { stage.scale.setDial('four'); stage.scale.setDial(S.screen === 'weigh' ? prob().dial : 'two'); paintDial(); $('#boot').remove() })
window.__heungbu = { S, needle, flyTo, chars, pour, measure, cook, guess, wrong, fix, quality: () => (qLow ? 'low' : 'high'), camera, controls }
