// 3D 무대: 초가집 부엌. 부뚜막 너머로 손님이 찾아와요.
import * as THREE from 'three'
import { makeCharacter } from './chibi.js'
import { TOPPINGS } from './data.js'

const F = 0.5 // 부엌 바닥 높이
const SPOT = new THREE.Vector3(-0.1, F, 0.05) // 손님 자리
const DOOR = new THREE.Vector3(0, F, -3.4)
const HAL_SIDE = new THREE.Vector3(-1.55, F, -0.45)
const HAL_NIGHT = new THREE.Vector3(-0.75, F, 0.0)
const POT = new THREE.Vector3(1.15, 0.86, 1.72)
const BOWL = new THREE.Vector3(-0.2, 0.84, 1.3)

const FRONT = [[-1.55, 0.45], [0.0, 0.5], [-2.2, 0.0], [-1.35, -0.75], [-0.35, -0.7], [-2.05, -0.95], [-0.85, -1.35]]
const BACK = [[-2.7, -1.35], [-2.25, -1.7], [-1.7, -1.8], [-2.85, -0.7], [-1.15, -1.85], [-0.6, -1.85], [-0.1, -1.85]]
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const mix = (a, b, t) => a + (b - a) * t
const col = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t)
const css = (c) => '#' + c.getHexString()

function std(color, rough = 0.9) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough })
}

function clayTexture(base, speck) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  x.fillStyle = base
  x.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 900; i++) {
    x.fillStyle = speck
    x.globalAlpha = Math.random() * 0.12
    const r = 1 + Math.random() * 5
    x.beginPath()
    x.ellipse(Math.random() * 256, Math.random() * 256, r * 2, r, Math.random() * 3, 0, 7)
    x.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** 문밖 풍경. t: 0 낮 → 0.6 노을 → 1 밤 */
function paintOutside(ctx, t) {
  const W = 1024, H = 512
  const k = t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4
  const pick = (d, s, n) => (t < 0.6 ? col(d, s, k) : col(s, n, k))
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, css(pick('#9fd6f5', '#f29a6b', '#141b3f')))
  g.addColorStop(0.75, css(pick('#fdf3d8', '#ffd9a0', '#3d4a80')))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  const night = t < 0.6 ? 0 : k
  if (night > 0.2) {
    ctx.fillStyle = `rgba(255,255,230,${night})`
    for (let i = 0; i < 70; i++) {
      const x = (i * 197.3) % W, y = (i * 91.7) % (H * 0.55)
      ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, 7); ctx.fill()
    }
  }
  // 해 / 달
  const sx = mix(700, 330, Math.min(1, t / 0.6)), sy = mix(90, 250, Math.min(1, t / 0.6))
  if (t < 0.75) {
    ctx.fillStyle = css(col('#fff6c0', '#ff7a45', Math.min(1, t / 0.6)))
    ctx.globalAlpha = 1 - Math.max(0, (t - 0.55) / 0.2)
    ctx.beginPath(); ctx.arc(sx, sy, 44, 0, 7); ctx.fill()
    ctx.globalAlpha = 1
  }
  if (night > 0) {
    ctx.globalAlpha = night
    ctx.fillStyle = '#fff7cf'
    ctx.beginPath(); ctx.arc(690, 100, 50, 0, 7); ctx.fill()
    ctx.fillStyle = 'rgba(210,200,150,.5)'
    ctx.beginPath(); ctx.arc(672, 88, 10, 0, 7); ctx.arc(708, 116, 7, 0, 7); ctx.fill()
    ctx.globalAlpha = 1
  }
  // 구름
  ctx.fillStyle = `rgba(255,255,255,${0.85 - night * 0.7})`
  for (const [x, y, s] of [[180, 110, 1], [470, 70, 0.8], [880, 150, 1.1]]) {
    for (const [dx, dy, r] of [[0, 0, 34], [36, -12, 28], [70, 2, 30], [34, 12, 30]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill()
    }
  }
  // 산
  const hill = (c, base, amp, f, ph) => {
    ctx.fillStyle = c
    ctx.beginPath(); ctx.moveTo(0, H)
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, base - Math.sin(x * f + ph) * amp - Math.sin(x * f * 2.3 + ph) * amp * 0.3)
    ctx.lineTo(W, H); ctx.fill()
  }
  hill(css(pick('#a9cfa0', '#c98f7a', '#232c55')), 300, 60, 0.006, 1)
  hill(css(pick('#86b97a', '#a9785f', '#1a2246')), 350, 40, 0.011, 4)
  // 감나무
  const tx = 840
  ctx.strokeStyle = css(pick('#7a5232', '#6a4228', '#1d1a2e')); ctx.lineWidth = 20; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(tx, 440); ctx.lineTo(tx, 300); ctx.lineTo(tx - 60, 240); ctx.moveTo(tx, 310); ctx.lineTo(tx + 60, 250); ctx.stroke()
  ctx.fillStyle = css(pick('#6fa860', '#8f7a4a', '#1e2b4a'))
  for (const [dx, dy, r] of [[-70, 220, 56], [0, 190, 66], [70, 225, 54]]) { ctx.beginPath(); ctx.arc(tx + dx, dy, r, 0, 7); ctx.fill() }
  ctx.fillStyle = css(pick('#f0862c', '#f0762c', '#8a5a4a'))
  for (const [dx, dy] of [[-90, 240], [-40, 200], [10, 240], [50, 190], [90, 250], [-10, 160]]) { ctx.beginPath(); ctx.arc(tx + dx, dy, 11, 0, 7); ctx.fill() }
  // 이웃 초가집
  const hx = 170, hy = 330
  ctx.fillStyle = css(pick('#f3e6c8', '#f0cfa0', '#39406a'))
  ctx.fillRect(hx, hy, 180, 90)
  ctx.fillStyle = css(pick('#d9b55e', '#c9963e', '#2b2d4d'))
  ctx.beginPath(); ctx.moveTo(hx - 30, hy + 8); ctx.quadraticCurveTo(hx + 90, hy - 90, hx + 210, hy + 8); ctx.fill()
  ctx.fillStyle = night > 0.3 ? '#ffd76a' : css(pick('#8a6a4a', '#7a5a3a', '#ffd76a'))
  ctx.fillRect(hx + 70, hy + 30, 40, 44)
  // 마당과 돌담
  ctx.fillStyle = css(pick('#e2c48e', '#d2a070', '#2a2f52'))
  ctx.fillRect(0, 420, W, 100)
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = css(pick(i % 2 ? '#b9b3a4' : '#cfc9b8', i % 2 ? '#a98f7c' : '#bfa28a', i % 2 ? '#30365a' : '#3a4168'))
    ctx.beginPath(); ctx.ellipse(i * 42 + (i % 2) * 8, 420 + (i % 3) * 5, 26, 18, 0, 0, 7); ctx.fill()
  }
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#2a1c14')
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)

  // ── 빛
  const hemi = new THREE.HemisphereLight('#fff3dc', '#8a6a4a', 0.9)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight('#fff1d0', 1.7)
  sun.position.set(-2.5, 5.5, 4.5)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, near: 0.5, far: 16 })
  sun.shadow.bias = -0.0015
  sun.shadow.radius = 5
  scene.add(sun)
  const lamp = new THREE.PointLight('#ffb45a', 0.6, 9, 1.6)
  lamp.position.set(-1.7, 2.35, -1.2)
  scene.add(lamp)
  const fire = new THREE.PointLight('#ff7a30', 0.5, 4, 2)
  fire.position.set(1.15, 1.2, 1.7)
  scene.add(fire)

  // ── 방
  const wallTex = clayTexture('#ecd8b0', '#a47a48')
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1 })
  const wood = std('#7c5230', 0.8)
  const box = (w, h, d, m, x, y, z, shadow = true) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
    b.position.set(x, y, z)
    b.receiveShadow = true
    b.castShadow = shadow
    scene.add(b)
    return b
  }
  const floorTex = clayTexture('#c9a06a', '#7a5630')
  floorTex.repeat.set(3, 3)
  box(9, F, 5.2, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 1 }), 0, F / 2, -1.6, false)
  // 뒷벽 (문 둘레)
  box(2.4, 3.4, 0.2, wallMat, -2.3, F + 1.7, -2.1, false)
  box(2.4, 3.4, 0.2, wallMat, 2.3, F + 1.7, -2.1, false)
  box(2.2, 1.3, 0.2, wallMat, 0, F + 2.75, -2.1, false)
  box(0.3, 3.4, 5, wallMat, -3.45, F + 1.7, 0, false)
  box(0.3, 3.4, 5, wallMat, 3.45, F + 1.7, 0, false)
  // 문틀, 서까래
  box(0.16, 2.2, 0.3, wood, -1.1, F + 1.1, -2.05)
  box(0.16, 2.2, 0.3, wood, 1.1, F + 1.1, -2.05)
  box(2.5, 0.18, 0.3, wood, 0, F + 2.2, -2.05)
  box(7, 0.2, 0.24, wood, 0, F + 3.05, -1.9)
  for (const x of [-2.4, -0.8, 0.8, 2.4]) box(0.18, 0.18, 5, wood, x, F + 3.3, 0, false)

  box(9, 0.2, 5.4, std('#5a3c24'), 0, F + 3.5, 0, false)

  // 문밖
  const outCanvas = document.createElement('canvas')
  outCanvas.width = 1024; outCanvas.height = 512
  const outCtx = outCanvas.getContext('2d')
  const outTex = new THREE.CanvasTexture(outCanvas)
  outTex.colorSpace = THREE.SRGBColorSpace
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: outTex, toneMapped: false }))
  outside.position.set(0, F + 1.9, -6.5)
  scene.add(outside)
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), new THREE.MeshBasicMaterial({ color: '#e2c48e', toneMapped: false }))
  yard.rotation.x = -Math.PI / 2
  yard.position.set(0, F + 0.001, -4.4)
  scene.add(yard)

  // 선반과 옹기
  box(1.7, 0.08, 0.5, wood, -2.15, F + 1.55, -1.75)
  const jarPts = [[0, 0], [0.13, 0], [0.22, 0.14], [0.21, 0.3], [0.13, 0.4], [0.15, 0.44]].map(([x, y]) => new THREE.Vector2(x, y))
  const jarGeo = new THREE.LatheGeometry(jarPts, 20)
  for (const [x, s, c] of [[-2.7, 1, '#6b3f2a'], [-2.2, 0.8, '#7d4a2e'], [-1.75, 1.05, '#5a3524']]) {
    const j = new THREE.Mesh(jarGeo, std(c, 0.45))
    j.position.set(x, F + 1.59, -1.75)
    j.scale.setScalar(s)
    j.castShadow = true
    scene.add(j)
  }
  // 물독
  const dok = new THREE.Mesh(jarGeo, std('#5e3826', 0.4))
  dok.scale.setScalar(2.6)
  dok.position.set(-2.55, F, -1.1)
  dok.castShadow = true
  scene.add(dok)
  // 호롱불
  const lampBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd27a' }))
  lampBall.position.set(-1.45, F + 1.85, -1.75)
  scene.add(lampBall)
  box(0.14, 0.2, 0.14, std('#f4ecd8'), -1.45, F + 1.69, -1.75)
  // 곶감 줄
  for (const x of [1.75, 2.05, 2.35]) {
    box(0.015, 1.0, 0.015, std('#c9b48a'), x, F + 2.35, -1.9, false)
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), std('#e2742a', 0.6))
      g.position.set(x, F + 2.75 - i * 0.19, -1.9)
      g.scale.y = 0.85
      g.castShadow = true
      scene.add(g)
    }
  }
  // 장작
  for (let i = 0; i < 6; i++) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 10), std(i % 2 ? '#8a5e38' : '#a0703f'))
    l.rotation.z = Math.PI / 2
    l.rotation.y = 0.2
    l.position.set(2.5, F + 0.1 + Math.floor(i / 3) * 0.19, -1.5 + (i % 3) * 0.22 + Math.floor(i / 3) * 0.1)
    l.castShadow = true
    scene.add(l)
  }

  // ── 부뚜막과 가마솥
  const stoveTex = clayTexture('#d9b98a', '#8a6238')
  stoveTex.repeat.set(3, 1)
  box(7, 0.84, 1.5, new THREE.MeshStandardMaterial({ map: stoveTex, roughness: 1 }), 0, 0.42, 1.75)
  const potPts = [[0, -0.28], [0.3, -0.26], [0.46, -0.1], [0.5, 0.02], [0.56, 0.04], [0.56, 0.08], [0.46, 0.08]].map(([x, y]) => new THREE.Vector2(x, y))
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 32), std('#2b2a2c', 0.45))
  pot.position.copy(POT)
  pot.castShadow = true
  scene.add(pot)
  const porridge = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), std('#6e2428', 0.5))
  porridge.rotation.x = -Math.PI / 2
  porridge.position.set(POT.x, POT.y + 0.05, POT.z)
  scene.add(porridge)
  const bubbles = []
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), std('#8a3438', 0.4))
    b.userData.ph = i * 1.3
    b.userData.a = i * 1.05
    scene.add(b)
    bubbles.push(b)
  }
  // 국자
  const ladle = new THREE.Group()
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), std('#b98a52'))
  stick.position.y = 0.42
  stick.castShadow = true
  ladle.add(stick)
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, 7, Math.PI / 2, Math.PI / 2), std('#b98a52'))
  cup.position.y = -0.02
  ladle.add(cup)
  scene.add(ladle)
  // 김
  const steams = []
  const steamMat = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.25, depthWrite: false })
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), steamMat.clone())
    s.userData.t = i / 7
    scene.add(s)
    steams.push(s)
  }
  // 그릇
  const bowl = new THREE.Group()
  const bowlPts = [[0, 0], [0.12, 0], [0.24, 0.12], [0.27, 0.2], [0.24, 0.2]].map(([x, y]) => new THREE.Vector2(x, y))
  const bowlMesh = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 28), std('#f2ead8', 0.35))
  bowlMesh.castShadow = true
  bowl.add(bowlMesh)
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.235, 28), std('#6e2428', 0.5))
  soup.rotation.x = -Math.PI / 2
  soup.position.y = 0.17
  bowl.add(soup)
  const topGroup = new THREE.Group()
  bowl.add(topGroup)
  bowl.visible = false
  scene.add(bowl)

  // ── 인물
  const chars = {}
  for (const id of ['bam', 'jara', 'ttong', 'songgot', 'jeolgu', 'mat', 'jige', 'tiger', 'halmoni']) {
    const c = makeCharacter(id)
    c.group.visible = false
    scene.add(c.group)
    chars[id] = c
  }

  // 키 작은 손님이 올라서는 받침
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 1, 24), std('#9a6a3c', 0.8))
  stool.castShadow = true
  stool.receiveShadow = true
  stool.visible = false
  scene.add(stool)
  const liftOf = (ch) => Math.min(0.5, Math.max(0, 1.4 - ch.height))

  // ── 움직임
  const tweens = []
  function tween(dur, fn, done) {
    return new Promise((res) => tweens.push({ t: 0, dur, fn, done: () => { done && done(); res() } }))
  }
  const hopTo = (ch, to, dur = 1.1, hops = 3, h = 0.22) => {
    const from = ch.group.position.clone()
    return tween(dur, (k) => {
      ch.group.position.lerpVectors(from, to, ease(k))
      ch.group.position.y += Math.abs(Math.sin(k * Math.PI * hops)) * h
    })
  }

  const cam = {
    pos: new THREE.Vector3(0.5, 2.3, 5.3), look: new THREE.Vector3(0, 1.5, 0),
    toPos: new THREE.Vector3(0.5, 2.3, 5.3), toLook: new THREE.Vector3(0, 1.5, 0),
  }
  const MODES = {
    title: [[0.5, 2.3, 5.3], [0, 1.5, 0]],
    play: [[0, 2.15, 4.6], [0, 0.72, 0.3]],
    finale: [[0, 2.3, 5.0], [0, 0.85, -0.2]],
  }
  let fireBase = 0.5
  let mode = 'title', time = 0, timeTo = 0, stirring = 0, stirAngle = 0, clock = 0, portrait = false

  function resize() {
    const w = window.innerWidth, h = window.innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    portrait = w / h < 0.85
    camera.fov = portrait ? 66 : w / h < 1.3 ? 52 : 42
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize', resize)
  resize()

  function applyTime(t) {
    paintOutside(outCtx, t)
    outTex.needsUpdate = true
    const n = Math.max(0, (t - 0.5) / 0.5)
    yard.material.color.copy(t < 0.6 ? col('#e2c48e', '#d2a070', t / 0.6) : col('#d2a070', '#2a2f52', (t - 0.6) / 0.4))
    sun.intensity = mix(1.7, 0.55, n)
    sun.color.copy(col('#fff1d0', '#aab4ff', n))
    hemi.intensity = mix(0.9, 0.5, n)
    hemi.color.copy(col('#fff3dc', '#b9c0ff', n))
    lamp.intensity = mix(0.6, 2.4, n)
    fireBase = mix(0.5, 1.4, n)
  }
  applyTime(0)

  const world = {
    chars, renderer,
    setMode(m) {
      mode = m
      cam.toPos.set(...MODES[m][0])
      cam.toLook.set(...MODES[m][1])
    },
    setTime(t) { timeTo = t },
    async enter(id, mood) {
      const ch = chars[id]
      ch.group.visible = true
      ch.group.scale.setScalar(1)
      ch.group.rotation.set(0, 0, 0)
      ch.group.position.copy(DOOR)
      ch.setMood(mood)
      const lift = liftOf(ch)
      stool.visible = lift > 0.02
      stool.scale.y = Math.max(lift, 0.01)
      stool.position.set(SPOT.x, F + lift / 2, SPOT.z)
      await hopTo(ch, new THREE.Vector3(SPOT.x, F + lift, SPOT.z), 1.3, 4)
    },
    async leave(id) {
      const ch = chars[id]
      await hopTo(ch, new THREE.Vector3(-2.6, F, -0.6), 0.9, 3)
      await tween(0.25, (k) => ch.group.scale.setScalar(1 - k))
      ch.group.visible = false
      stool.visible = false
    },
    mood(id, m) { chars[id].setMood(m) },
    async cheer(id) {
      const ch = chars[id]
      const y = ch.group.position.y
      await tween(0.7, (k) => { ch.group.position.y = y + Math.abs(Math.sin(k * Math.PI * 2)) * 0.25 })
      ch.group.position.y = y
    },
    setStir(v) { stirring = v },
    async serve(toppingIds) {
      topGroup.clear()
      toppingIds.forEach((id, i) => {
        const t = TOPPINGS.find((x) => x.id === id)
        for (let j = 0; j < 3; j++) {
          const a = i * 2.1 + j * 0.9
          const m = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (j % 2) * 0.01, 10, 8), std(t.color, 0.5))
          m.position.set(Math.cos(a) * (0.06 + j * 0.045), 0.185, Math.sin(a) * (0.06 + j * 0.045))
          m.scale.y = 0.7
          topGroup.add(m)
        }
      })
      bowl.visible = true
      const from = new THREE.Vector3(POT.x - 0.5, 0.84, POT.z - 0.1)
      await tween(0.8, (k) => {
        bowl.position.lerpVectors(from, BOWL, ease(k))
        bowl.position.y += Math.sin(k * Math.PI) * 0.25
      })
    },
    clearBowl() { bowl.visible = false },
    // ── 할머니
    halmoni(show, mood) {
      const hm = chars.halmoni
      hm.group.visible = show
      hm.group.scale.setScalar(1)
      hm.group.rotation.set(0, 0.25, 0)
      if (!hm.placed) { hm.group.position.copy(HAL_SIDE); hm.placed = true }
      if (mood) hm.setMood(mood)
    },
    async halmoniTo(where) {
      const hm = chars.halmoni
      const to = where === 'center' ? SPOT.clone() : where === 'night' ? HAL_NIGHT.clone() : HAL_SIDE.clone()
      hm.group.rotation.y = where === 'side' ? 0.25 : 0
      await hopTo(hm, to, 0.9, 3, 0.1)
    },
    // ── 호랑이
    async tigerEnter(x = 0.9) {
      const t = chars.tiger
      t.group.visible = true
      t.group.scale.setScalar(1)
      t.group.rotation.set(0, -0.3, 0)
      t.group.position.copy(DOOR)
      t.setMood('tiger')
      await hopTo(t, new THREE.Vector3(x, F, -0.3), 1.6, 4, 0.12)
    },
    async tigerExit() {
      const t = chars.tiger
      await hopTo(t, DOOR.clone(), 1.2, 3, 0.12)
      t.group.visible = false
    },
    async shake(id, amp = 0.12) {
      const ch = chars[id]
      const base = ch.group.position.clone()
      await tween(0.5, (k) => { ch.group.position.x = base.x + Math.sin(k * Math.PI * 8) * amp * (1 - k) })
      ch.group.position.copy(base)
    },
    // 곁에 서기: 마음이 따뜻해진 친구는 앞줄에, 아닌 친구는 뒤에서 망설여요
    async gather(strong, weak) {
      const place = (id, [x, z], near) => {
        const ch = chars[id]
        ch.group.visible = true
        ch.group.rotation.set(0, 0.3, 0)
        ch.group.position.set(x - 1.2, F, z - 0.6)
        ch.setMood(near ? 'neutral' : 'scared')
        ch.group.scale.setScalar(near ? 1 : 0.8)
        return hopTo(ch, new THREE.Vector3(x, F, z), 0.8, 2, 0.18)
      }
      await Promise.all([
        ...strong.map((id, i) => place(id, FRONT[i], true)),
        ...weak.map((id, i) => place(id, BACK[i], false)),
      ])
    },
    async together(ids) {
      const t = chars.tiger
      t.setMood('surprised')
      const base = t.group.position.clone()
      await Promise.all([
        ...ids.map((id) => world.cheer(id)),
        tween(0.6, (k) => { t.group.position.x = base.x + ease(k) * 0.35 }),
      ])
    },
    allMood(ids, m) { for (const id of ids) chars[id].setMood(m) },
    hideAll() {
      for (const c of Object.values(chars)) c.group.visible = false
      chars.halmoni.placed = false
      bowl.visible = false
      stool.visible = false
    },
    update(dt) {
      clock += dt
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i]
        tw.t = Math.min(1, tw.t + dt / tw.dur)
        tw.fn(tw.t)
        if (tw.t >= 1) { tweens.splice(i, 1); tw.done() }
      }
      if (Math.abs(time - timeTo) > 0.002) {
        time += Math.sign(timeTo - time) * Math.min(Math.abs(timeTo - time), dt * 0.25)
        applyTime(time)
      }
      // 카메라
      const k = 1 - Math.exp(-dt * 2.6)
      cam.pos.lerp(cam.toPos, k)
      cam.look.lerp(cam.toLook, k)
      const sway = mode === 'title' ? 0.35 : 0.04
      camera.position.set(cam.pos.x + Math.sin(clock * 0.35) * sway, cam.pos.y + (portrait ? 0.5 : 0), cam.pos.z + (portrait ? 0.6 : 0))
      camera.lookAt(cam.look.x, cam.look.y - (portrait ? 0.75 : 0), cam.look.z)
      // 가마솥
      stirAngle += dt * (stirring ? 5.5 : 0.6)
      ladle.position.set(POT.x + Math.cos(stirAngle) * 0.22, POT.y + 0.1, POT.z + Math.sin(stirAngle) * 0.22)
      ladle.rotation.set(Math.sin(stirAngle) * 0.3, 0, -Math.cos(stirAngle) * 0.3 - 0.25)
      for (const b of bubbles) {
        const p = (clock * (stirring ? 2.2 : 0.9) + b.userData.ph) % 1.6
        const r = 0.12 + ((b.userData.a * 7) % 0.26)
        b.position.set(POT.x + Math.cos(b.userData.a) * r, POT.y + 0.03 + Math.min(p, 1) * 0.035, POT.z + Math.sin(b.userData.a) * r)
        b.scale.setScalar(p < 1 ? 0.4 + p * 0.8 : 0.001)
      }
      for (const s of steams) {
        s.userData.t = (s.userData.t + dt * (stirring ? 0.6 : 0.3)) % 1
        const u = s.userData.t
        s.position.set(POT.x + Math.sin(u * 6 + s.id) * 0.12, POT.y + 0.15 + u * 1.1, POT.z - u * 0.2)
        s.scale.setScalar(0.5 + u * 1.6)
        s.material.opacity = Math.sin(u * Math.PI) * (stirring ? 0.34 : 0.2)
      }
      fire.intensity = fireBase * (0.9 + Math.random() * 0.2)
      lampBall.scale.setScalar(1 + Math.sin(clock * 9) * 0.05)
      for (const c of Object.values(chars)) if (c.group.visible) c.update(dt)
      if (!world.hidden) renderer.render(scene, camera)
    },
  }
  return world
}
