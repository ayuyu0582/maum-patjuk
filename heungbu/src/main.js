// 놀이 흐름과 화면. 지금은 맛보기: 첫 화면 → 1번 쌀 무게 재기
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
import { buildStage, makeSack } from './stage.js'
import { makeChars } from './chars.js'
import { drawDial } from './scale.js'
import { TITLE, SUBTITLE, WHO, TITLE_LINES, WEIGH, DIALS, fmtG } from './data.js'

const $ = (s) => document.querySelector(s)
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
const put = (c, x, z) => { c.group.position.set(x, 0, z); scene.add(c.group); c.face(0.6, 9) }
put(chars.heungbu, -1.0, 1.7); put(chars.haneul, 1.75, 2.15); put(chars.dodam, 2.5, 1.45)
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
}
let view = null, fly = null
function flyTo(name, sec = 1.4) {
  view = name
  const v = VIEWS[name], sp = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  const fit = Math.max(1, 1.3 / camera.aspect)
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

// ── 대사: 말풍선 없이 굵은 글자에 보색 테두리 ──────────────
function say(who, text) {
  sayEl.innerHTML = `<b class="who">${WHO[who]}</b><span class="line">${text}</span>`
  sayEl.classList.remove('pop'); void sayEl.offsetWidth; sayEl.classList.add('pop')
  chars[who].talk(2)
}

// ── 놀이 상태 ─────────────────────────────────────────────
const S = { screen: 'boot', i: 0, phase: 'put', tried: [], hint: false, opts: [] }
const needle = { v: 0, vel: 0, target: 0 }
const move = { t: 1, sec: 0.8, from: new THREE.Vector3(), to: new THREE.Vector3(), s0: 1, s1: 1 }
let timer = 0, lineNo = 0
const prob = () => WEIGH.problems[S.i]

function showTitle() {
  S.screen = 'title'
  sack.visible = false
  needle.target = 0
  stage.scale.setDial('two')
  flyTo('title', 1.6)
  lineNo = 0; timer = 0.6
  panel.innerHTML = `
    <div class="titlebox">
      <p class="kicker">${SUBTITLE}</p>
      <h1><span>흥부네</span> <span>저울로 고고~!</span></h1>
      <button class="btn big" id="start" type="button">시작</button>
      <p class="credit">만든 사람 Uyu · 맛보기</p>
    </div>`
  $('#start').onclick = () => startWeigh(0)
}

function startWeigh(i) {
  S.screen = 'weigh'; S.i = i; S.phase = 'put'; S.tried = []; S.hint = false
  const p = prob()
  S.opts = [p.grams, ...p.wrong].map((g) => [Math.random(), g]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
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
  const sp = stage.scalePos, sc = stage.scale.group.scale.x
  Object.assign(move, { t: 0, sec: 0.75, s0: sack.scale.x, s1: sack.scale.x })
  move.from.copy(sack.position); move.to.set(sp.x, stage.scale.panTop * sc, sp.z)
  setTimeout(() => { if (S.phase === 'read') { needle.target = prob().grams; say(...WEIGH.lines.read) } }, 700)
  renderWeigh()
}

function pick(g) {
  if (S.phase !== 'read') return
  if (g === prob().grams) {
    S.phase = 'done'; S.hint = false
    say(...WEIGH.lines.right)
    chars.heungbu.cheer(); chars.haneul.cheer(); chars.dodam.cheer()
  } else {
    S.tried.push(g); S.hint = true
    say(...WEIGH.lines.wrong)
    needle.vel += DIALS[prob().dial].max * 0.5 // 바늘을 한 번 흔들어 다시 보게 해요
  }
  renderWeigh()
}

function next() {
  if (S.screen !== 'weigh' || S.phase !== 'done') return
  if (S.i + 1 < WEIGH.problems.length) return startWeigh(S.i + 1)
  S.screen = 'end'
  say(...WEIGH.lines.end)
  panel.innerHTML = `
    <div class="titlebox">
      <p class="kicker">1 ${WEIGH.name} 끝!</p>
      <h2>맛보기는 여기까지예요</h2>
      <p class="note">다음 화면 「이웃에게 쌀 나눠 주기」는 준비하고 있어요.</p>
      <button class="btn big" id="again" type="button">처음으로</button>
    </div>`
  $('#again').onclick = showTitle
}

function renderWeigh() {
  const p = prob(), n = WEIGH.problems.length
  const dots = WEIGH.problems.map((_, k) => `<i class="${k < S.i || (k === S.i && S.phase === 'done') ? 'on' : k === S.i ? 'now' : ''}"></i>`).join('')
  let body
  if (S.phase === 'put') body = `<button class="btn big wide" id="put" type="button">쌀자루를 저울에 올리기</button>`
  else if (S.phase === 'read') body = `<div class="opts">${S.opts.map((g) => `<button class="btn opt" type="button" data-g="${g}" ${S.tried.includes(g) ? 'disabled' : ''}>${fmtG(g)}</button>`).join('')}</div>`
  else body = `<p class="answer">${fmtG(p.grams)}</p><button class="btn big wide" id="next" type="button">${S.i + 1 < n ? '다음' : '다 쟀어요'}</button>`
  panel.innerHTML = `
    <div class="quiz">
      <header><span class="chip">1 ${WEIGH.name}</span><span class="dots" aria-label="${n}문제 가운데 ${S.i + 1}번째">${dots}</span></header>
      <div class="dialwrap"><canvas id="dial" role="img" aria-label="저울 눈금판"></canvas></div>
      <p class="ask">${S.phase === 'put' ? '저울에 쌀자루를 올려 보세요.' : WEIGH.ask}</p>
      <div class="act">${body}</div>
    </div>`
  if ($('#put')) $('#put').onclick = putSack
  if ($('#next')) $('#next').onclick = next
  panel.querySelectorAll('.opt').forEach((b) => { b.onclick = () => pick(+b.dataset.g) })
  paintDial()
}

// 문제 칸의 큰 눈금판
function paintDial() {
  const cv = $('#dial')
  if (!cv || S.screen !== 'weigh') return
  const box = cv.parentElement, side = Math.floor(Math.min(box.clientWidth, box.clientHeight))
  if (side < 10) return
  const px = Math.round(side * Math.min(window.devicePixelRatio || 1, 3))
  if (cv.width !== px) { cv.width = cv.height = px; cv.style.width = cv.style.height = side + 'px' }
  const d = DIALS[prob().dial]
  const shown = ((needle.v % d.max) + d.max) % d.max
  drawDial(cv.getContext('2d'), px, prob().dial, shown, { hint: S.hint, target: prob().grams })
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
  else if (S.screen === 'weigh' && S.phase === 'done') next()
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
  // 저울 바늘 (용수철처럼 조금 흔들리다 멈춰요)
  const before = needle.v
  needle.vel += ((needle.target - needle.v) * 70 - needle.vel * 9) * dt
  needle.v += needle.vel * dt
  if (Math.abs(needle.target - needle.v) < 0.5 && Math.abs(needle.vel) < 2) { needle.v = needle.target; needle.vel = 0 }
  stage.scale.setGrams(needle.v)
  if (needle.v !== before) paintDial()

  for (const k in chars) chars[k].update(dt, t)
  stage.update(dt, camera, controls.target)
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
tick()
document.fonts.ready.then(() => { stage.scale.setDial('four'); stage.scale.setDial(S.screen === 'weigh' ? prob().dial : 'two'); paintDial(); $('#boot').remove() })
window.__heungbu = { S, needle, flyTo, quality: () => (qLow ? 'low' : 'high'), camera, controls }
