// 무대: 둥근 받침 위 흥부네 마당. 가운데 마당, 초가집과 마루, 열린 부엌, 우물가, 사립문과 돌담.
import * as THREE from 'three'
import { part, mat, outline, washTexture } from './look.js'
import { makeScale } from './scale.js'
import { TANK } from './data.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const box = (w, h, d, c, o) => part(new THREE.BoxGeometry(w, h, d), c, o)
const cyl = (rt, rb, h, c, seg = 14, o) => part(new THREE.CylinderGeometry(rt, rb, h, seg), c, o)
const sph = (r, c, o) => part(new THREE.SphereGeometry(r, 18, 14), c, o)
const at = (m, x, y, z) => { m.position.set(x, y, z); return m }
let seed = 11
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const STRAW = 0xdcb45a, WOOD = 0x8a5a3a, CLAY = 0xeadcbd, STONE = 0xb9b2a6

function thatch(rx, ry, rz) {
  const m = part(new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(STRAW, { side: THREE.DoubleSide }), { line: 0.012 })
  m.scale.set(rx, ry, rz)
  const under = part(new THREE.CircleGeometry(1, 22), mat(0xb89448, { side: THREE.DoubleSide }), { line: 0, cast: false })
  under.rotation.x = Math.PI / 2
  m.add(under)
  return m
}

function house(cut) {
  const g = new THREE.Group()
  g.add(at(box(4.4, 1.45, 2.1, CLAY), 0, 0.9, 0))
  g.add(at(box(4.7, 0.2, 2.4, STONE), 0, 0.1, 0))
  for (const x of [-2.2, -0.75, 0.75, 2.2]) g.add(at(box(0.16, 1.5, 0.16, WOOD), x, 0.92, 1.06))
  for (const x of [-1.48, 1.48]) { // 창호 문
    g.add(at(box(0.95, 1.05, 0.06, 0xfbf4df, { line: 0.012 }), x, 0.88, 1.07))
    for (const dx of [-0.24, 0, 0.24]) g.add(at(box(0.03, 1.0, 0.03, WOOD, { line: 0 }), x + dx, 0.88, 1.1))
    for (const dy of [-0.3, 0, 0.3]) g.add(at(box(0.9, 0.03, 0.03, WOOD, { line: 0 }), x, 0.88 + dy, 1.1))
  }
  // 마루와 작은 상
  g.add(at(box(3.3, 0.14, 1.05, 0xa9744a), 0, 0.42, 1.6))
  for (const x of [-1.5, 1.5]) for (const z of [1.2, 2.0]) g.add(at(box(0.12, 0.36, 0.12, WOOD, { line: 0.012 }), x, 0.18, z))
  // 작은 상은 마루 앞쪽에 두어, 뒤에 앉은 사람이 글을 쓸 수 있게 해요 (8번 화면)
  g.add(at(box(0.72, 0.05, 0.44, 0x6e4630), 0, 0.68, 1.84))
  for (const x of [-0.3, 0.3]) for (const z of [1.68, 2.0]) g.add(at(box(0.04, 0.18, 0.04, 0x6e4630, { line: 0 }), x, 0.58, z))
  // 종이: 고쳐 쓴 줄 수만큼 먹글씨가 늘어나요
  const pc = document.createElement('canvas'); pc.width = 128; pc.height = 88
  const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace
  const paper = part(new THREE.BoxGeometry(0.44, 0.012, 0.3), new THREE.MeshLambertMaterial({ map: ptex, emissive: 0x333333 }), { line: 0.008, cast: false })
  g.add(at(paper, -0.06, 0.712, 1.84))
  g.userData.write = (n) => {
    const x = pc.getContext('2d')
    x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 128, 88)
    x.fillStyle = '#2a211c'
    for (let k = 0; k < n; k++) for (let i = 0; i < 6 - (k % 2); i++) x.fillRect(14 + i * 17, 12 + k * 18, 11, 9) // 한 줄에 글자 대여섯 자
    ptex.needsUpdate = true
  }
  g.userData.write(0)
  const brush = cyl(0.014, 0.014, 0.26, 0x3a2a1c, 6, { line: 0 }); brush.rotation.z = 1.4
  g.add(at(brush, 0.27, 0.725, 1.84))
  // 제비 둥지
  const nest = sph(0.14, 0x8a6a4a, { line: 0.012 }); nest.scale.y = 0.7
  g.add(at(nest, 1.0, 1.52, 1.1))
  const bird = sph(0.07, 0x26324f, { line: 0.01 }); bird.scale.set(0.8, 0.8, 1.3)
  g.add(at(bird, 1.0, 1.64, 1.14))
  // 지붕과 박 넝쿨
  const roof = new THREE.Group()
  roof.add(at(thatch(3.0, 1.2, 1.95), 0, 1.6, 0.1))
  const vine = mat(0x5d9a4a)
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + i * 0.3, x = Math.sin(a) * 2.2, z = 0.9 + Math.cos(a) * 0.5 - 0.4
    const y = 1.6 + 1.2 * Math.sqrt(Math.max(0, 1 - (x / 3) ** 2 - ((z - 0.1) / 1.95) ** 2))
    const leaf = part(new THREE.SphereGeometry(0.2, 8, 6), vine, { line: 0.012 }); leaf.scale.set(1, 0.3, 0.8)
    roof.add(at(leaf, x, y + 0.03, z))
    if (i % 2 === 1) roof.add(at(sph(0.26, 0xdfe8c0), x + 0.25, y + 0.2, z - 0.25))
  }
  g.add(roof)
  cut.push({ group: roof, of: g })
  return g
}

function kitchen(cut) {
  const g = new THREE.Group()
  const top = new THREE.Group() // 지붕과 마당 쪽 기둥: 카메라를 가리면 함께 걷혀요
  for (const x of [-1.0, 1.0]) { g.add(at(box(0.15, 1.5, 0.15, WOOD), x, 0.75, -0.8)); top.add(at(box(0.15, 1.5, 0.15, WOOD), x, 0.75, 0.8)) }
  g.add(at(box(1.5, 0.5, 0.85, 0xd9b98c), 0, 0.25, -0.2))
  g.add(at(box(0.36, 0.26, 0.05, 0x3a2a1c, { line: 0 }), 0, 0.2, 0.235))
  const fire = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff8a2a }))
  fire.scale.set(1, 1.2, 0.5); g.add(at(fire, 0, 0.17, 0.25))
  // 가마솥: 부뚜막에 반쯤 묻혀 있어요. 5번 화면에서 뚜껑을 열고 물을 부어요.
  const pot = makeVessel('pot')
  pot.group.scale.setScalar(0.85)
  g.add(at(pot.group, 0, 0.36, -0.2))
  const lid = new THREE.Group()
  lid.add(cyl(0.36, 0.4, 0.06, 0x2c2c30, 20), at(cyl(0.05, 0.05, 0.08, 0x2c2c30, 8), 0, 0.07, 0))
  g.add(at(lid, 0, 0.75, -0.2))
  g.userData = { pot, lid, potTop: 0.36 + pot.top * 0.85 }
  for (let i = 0; i < 5; i++) { // 장작
    const w = cyl(0.07, 0.07, 0.6, 0xa87a52, 8, { line: 0.012 }); w.rotation.x = Math.PI / 2
    g.add(at(w, 1.35 + (i % 3) * 0.15 - (i > 2 ? -0.07 : 0), 0.07 + (i > 2 ? 0.13 : 0), 0.3))
  }
  top.add(at(thatch(1.75, 0.75, 1.45), 0, 1.5, 0))
  g.add(top)
  cut.push({ group: top, of: g })
  return g
}

function well() {
  // 앞(+Z)이 마당 쪽. 물동이·솥·바가지는 따로 만들어 앞에 놓아요.
  const g = new THREE.Group()
  g.add(at(cyl(0.62, 0.68, 0.55, STONE, 18), 0, 0.275, 0))
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0x4f8fb5 }))
  water.rotation.x = -Math.PI / 2; g.add(at(water, 0, 0.56, 0))
  for (const x of [-0.7, 0.7]) g.add(at(box(0.11, 1.5, 0.11, WOOD), x, 0.75, 0))
  g.add(at(box(1.7, 0.1, 0.12, WOOD), 0, 1.5, 0))
  g.add(at(cyl(0.008, 0.008, 0.42, 0x3a2a1c, 4, { line: 0 }), 0, 1.27, 0))
  g.add(at(cyl(0.15, 0.11, 0.2, 0xa9744a, 12), 0, 0.98, 0)) // 두레박
  return g
}

// 물을 담는 그릇: 물동이(jar)와 솥(pot). 옆에서 본 반쪽 모양 [반지름, 높이] 을 한 바퀴 돌려 만들어요.
const WATER = 0x5aa9dc
const VESSEL = {
  jar: { color: 0xa9683f, pts: [[0.2, 0], [0.32, 0.06], [0.39, 0.2], [0.38, 0.33], [0.33, 0.44], [0.31, 0.5], [0.35, 0.56]], from: 0.07, to: 0.47 }, // 입이 넓어 물이 잘 보여요
  pot: { color: 0x3f3f45, pts: [[0.24, 0], [0.4, 0.08], [0.48, 0.22], [0.47, 0.36], [0.45, 0.43]], from: 0.07, to: 0.39 },
}
function makeVessel(kind) {
  const v = VESSEL[kind], g = new THREE.Group()
  g.add(part(new THREE.LatheGeometry(v.pts.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat(v.color, { side: THREE.DoubleSide })))
  const floor = part(new THREE.CircleGeometry(v.pts[0][0], 24), v.color, { line: 0, cast: false })
  floor.rotation.x = -Math.PI / 2
  g.add(at(floor, 0, 0.012, 0))
  if (kind === 'pot') { // 솥전: 솥 둘레에 두른 테
    const rim = part(new THREE.TorusGeometry(0.5, 0.035, 8, 28), v.color, { line: 0.014 })
    rim.rotation.x = Math.PI / 2
    g.add(at(rim, 0, 0.3, 0))
  }
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: WATER }))
  water.rotation.x = -Math.PI / 2; water.visible = false
  g.add(water)
  const radiusAt = (y) => {
    for (let i = 1; i < v.pts.length; i++) {
      const [r0, y0] = v.pts[i - 1], [r1, y1] = v.pts[i]
      if (y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0)
    }
    return v.pts.at(-1)[0]
  }
  // 물 높이: 0 = 비었어요, 1 = 가득
  const setLevel = (k) => {
    const y = v.from + (v.to - v.from) * k
    water.visible = k > 0.01
    water.position.y = y
    water.scale.setScalar(radiusAt(y) - 0.012)
  }
  return { group: g, setLevel, top: v.pts.at(-1)[1] }
}
// 눈금 물통: 5 L 까지, 작은 눈금 한 칸 100 mL. 하늘·도담이 가져온 물통이라 4번 화면에서 나타나요.
function makeTank() {
  const R = 0.262, H = 0.75, Y0 = 0.045, Y1 = 0.675 // Y0 = 0 mL 눈금 높이, Y1 = 5 L 눈금 높이
  const g = new THREE.Group()
  // 속이 비치는 통처럼 보이게, 물감 결 없이 맑고 밝은 색으로 칠해요
  g.add(at(part(new THREE.CylinderGeometry(R, R, H, 28), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x7f98a3 }), { line: 0.014, cast: false }), 0, H / 2, 0))
  const lid = new THREE.Mesh(new THREE.CircleGeometry(R - 0.012, 28), new THREE.MeshBasicMaterial({ color: 0xf4fbff }))
  lid.rotation.x = -Math.PI / 2
  g.add(at(lid, 0, H + 0.002, 0))
  const rim = part(new THREE.TorusGeometry(R + 0.008, 0.016, 8, 28), 0x9db9c6, { line: 0.01, cast: false })
  rim.rotation.x = Math.PI / 2
  g.add(at(rim, 0, H, 0))
  // 물: 통보다 아주 조금 굵은 파란 기둥이 물 높이만큼 자라요
  const water = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, 1, 28, 1, true), new THREE.MeshBasicMaterial({ color: WATER }))
  water.visible = false
  g.add(water)
  // 눈금: 글꼴이 준비된 뒤에 그려야 해서 처음 보일 때 그려요
  const marks = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.008, R + 0.008, H, 28, 1, true), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 }))
  marks.position.y = H / 2
  g.add(marks)
  function drawMarks() {
    const CW = 1024, CH = 512, c = document.createElement('canvas'); c.width = CW; c.height = CH
    const x = c.getContext('2d')
    x.strokeStyle = x.fillStyle = '#3a2a1c'; x.lineCap = 'round'; x.textBaseline = 'middle'
    x.font = '800 72px "Gothic A1", "Malgun Gothic", sans-serif'
    for (let k = 0; k < 3; k++) { // 어느 쪽에서 봐도 보이게 세 군데에 그려요
      const x0 = CW * (k / 3 + 1 / 6) - 110
      for (let ml = 0; ml <= TANK.max; ml += TANK.minor) {
        const y = CH * (1 - (Y0 + (Y1 - Y0) * ml / TANK.max) / H)
        const big = ml % TANK.major === 0, mid = ml % TANK.mid === 0
        x.lineWidth = big ? 7 : mid ? 4.5 : 2.5
        x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + (big ? 92 : mid ? 64 : 42), y); x.stroke()
        if (big && ml) x.fillText(`${ml / 1000} L`, x0 + 106, y + 2)
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    marks.material.map = t; marks.material.opacity = 1; marks.material.needsUpdate = true
  }
  // 그림자는 처음에 한 번만 계산하니, 나중에 나타나는 물통은 발밑에 둥근 그림자를 따로 깔아요
  const sc = document.createElement('canvas'); sc.width = sc.height = 64
  const sx = sc.getContext('2d'), gr = sx.createRadialGradient(32, 32, 6, 32, 32, 30)
  gr.addColorStop(0, 'rgba(60,40,30,0.5)'); gr.addColorStop(1, 'rgba(60,40,30,0)')
  sx.fillStyle = gr; sx.fillRect(0, 0, 64, 64)
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }))
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012
  g.add(blob)
  let drawn = false
  return {
    group: g, top: H,
    show() { if (!drawn) { drawMarks(); drawn = true } g.visible = true },
    setLevel(ml) { // 물 높이 (mL)
      const h = (Y1 - Y0) * Math.max(0, ml) / TANK.max
      water.visible = h > 0.002
      water.scale.y = Math.max(h, 0.001)
      water.position.y = Y0 + h / 2
    },
  }
}
// 바가지(박을 반으로 가른 물 바가지)와 종지(작은 사기 그릇)
function makeBowl(r, color) {
  const g = new THREE.Group()
  g.add(part(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(color, { side: THREE.DoubleSide }), { line: 0.014, cast: false }))
  const water = new THREE.Mesh(new THREE.CircleGeometry(r * 0.92, 16), new THREE.MeshBasicMaterial({ color: WATER }))
  water.rotation.x = -Math.PI / 2; water.position.y = -r * 0.28
  g.add(water)
  g.userData.water = water
  return g
}

// 6번 화면에서 어림하는 물건들: 숟가락, 감, 박
function makeSpoon() {
  const g = new THREE.Group()
  const silver = () => new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8d9296, side: THREE.DoubleSide }) // 물감 결 없이 밝은 은빛
  const bowl = part(new THREE.SphereGeometry(0.06, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), silver(), { line: 0.012, cast: false })
  bowl.scale.set(1, 0.5, 1.3)
  g.add(at(bowl, 0, 0.032, 0), at(box(0.03, 0.014, 0.22, silver(), { line: 0.012, cast: false }), 0, 0.028, 0.18))
  return g
}
function makeGam() {
  const g = new THREE.Group()
  const body = sph(0.12, 0xf08a2c, { line: 0.014 }); body.scale.y = 0.85
  g.add(at(body, 0, 0.1, 0), at(cyl(0.07, 0.085, 0.025, 0x5d9a4a, 6, { line: 0.01, cast: false }), 0, 0.2, 0), at(cyl(0.012, 0.012, 0.05, 0x7a5236, 5, { line: 0 }), 0, 0.235, 0))
  return g
}
function makeBak() {
  const g = new THREE.Group()
  const body = sph(0.32, 0xdfe8c0); body.scale.y = 0.9
  g.add(at(body, 0, 0.29, 0), at(cyl(0.025, 0.035, 0.1, 0x7a9a4a, 6, { line: 0.012 }), 0, 0.6, 0))
  return g
}

function tree(cut) {
  const g = new THREE.Group()
  g.add(at(cyl(0.14, 0.22, 1.5, 0x7a5236, 10), 0, 0.75, 0))
  const crown = new THREE.Group()
  for (const [x, y, z, r] of [[0, 2.0, 0, 0.85], [-0.6, 1.75, 0.2, 0.6], [0.55, 1.7, -0.25, 0.62], [0.1, 1.65, 0.6, 0.5]]) crown.add(at(sph(r, 0x6fa24e), x, y, z))
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.75 + (i % 3) * 0.12
    crown.add(at(sph(0.11, 0xf08a2c, { line: 0.012 }), Math.cos(a) * r, 1.45 + (i % 4) * 0.22, Math.sin(a) * r))
  }
  g.add(crown)
  cut.push({ group: crown, of: g })
  return g
}

function jars() {
  const g = new THREE.Group()
  g.add(at(box(1.9, 0.16, 1.1, STONE), 0, 0.08, 0))
  for (const [x, z, s] of [[-0.6, -0.15, 1], [0, -0.2, 1.25], [0.6, -0.1, 0.9], [-0.3, 0.3, 0.7], [0.35, 0.3, 0.75]]) {
    const j = sph(0.26 * s, 0x7e4b2e); j.scale.y = 1.1
    g.add(at(j, x, 0.16 + 0.27 * s, z))
    g.add(at(cyl(0.2 * s, 0.22 * s, 0.06, 0x64391f, 14, { line: 0.012 }), x, 0.16 + 0.56 * s, z))
  }
  return g
}

function wallAndGate(gateAng) {
  const g = new THREE.Group(), R = 6.75, list = []
  for (let row = 0; row < 2; row++) {
    const n = 78
    for (let i = 0; i < n; i++) {
      const a = (i + row * 0.5) / n * Math.PI * 2
      let d = Math.abs(a - gateAng); d = Math.min(d, Math.PI * 2 - d)
      if (d < 0.17) continue
      list.push([Math.sin(a) * R, 0.2 + row * 0.33, Math.cos(a) * R, 0.26 + rnd() * 0.1, rnd() * 6])
    }
  }
  const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 1), mat(0xffffff), list.length)
  const o = new THREE.Object3D(), col = new THREE.Color()
  list.forEach(([x, y, z, s, r], i) => {
    o.position.set(x, y, z); o.rotation.set(r, r * 2, r * 3); o.scale.set(s * 1.15, s * 0.85, s)
    o.updateMatrix(); stones.setMatrixAt(i, o.matrix)
    stones.setColorAt(i, col.setHSL(0.09, 0.1 + rnd() * 0.1, 0.62 + rnd() * 0.16))
  })
  stones.castShadow = stones.receiveShadow = true
  outline(stones, 0.06)
  g.add(stones)
  // 사립문
  const gate = new THREE.Group()
  for (const x of [-1.0, 1.0]) gate.add(at(cyl(0.09, 0.1, 1.5, WOOD, 8), x, 0.75, 0))
  const leaf = new THREE.Group()
  leaf.add(at(box(1.7, 0.07, 0.05, WOOD, { line: 0.012 }), 0.85, 0.35, 0), at(box(1.7, 0.07, 0.05, WOOD, { line: 0.012 }), 0.85, 0.95, 0))
  for (let i = 0; i < 9; i++) leaf.add(at(cyl(0.03, 0.03, 1.15 + (i % 2) * 0.1, 0xb0895a, 6, { line: 0.01 }), 0.1 + i * 0.19, 0.62, 0))
  leaf.position.set(-1.0, 0, 0); leaf.rotation.y = 1.15
  gate.add(leaf)
  gate.position.set(Math.sin(gateAng) * R, 0, Math.cos(gateAng) * R); gate.rotation.y = gateAng
  g.add(gate)
  return g
}

function rice(r, h) { const m = sph(r, 0xfffdf2, { line: 0.012 }); m.scale.y = h; return m }
export function makeSack() {
  // 쌀자루: 박처럼 둥글지 않게, 모서리만 둥근 네모난 자루
  const g = new THREE.Group()
  const b = part(new RoundedBoxGeometry(0.56, 0.6, 0.4, 4, 0.11), 0xead9b2); b.position.y = 0.3
  const neck = cyl(0.1, 0.13, 0.1, 0xead9b2, 10, { line: 0.014 }); neck.position.y = 0.63
  const top = cyl(0.15, 0.09, 0.07, 0xead9b2, 10, { line: 0.014 }); top.position.y = 0.71
  const tie = part(new THREE.TorusGeometry(0.105, 0.022, 6, 14), 0xc0503a, { line: 0 }); tie.rotation.x = Math.PI / 2; tie.position.y = 0.655
  g.add(b, neck, top, tie)
  return g
}

// 됫박: 쌀을 퍼 담는 네모난 나무 그릇
export function makeDoe() {
  const g = new THREE.Group()
  g.add(at(box(0.26, 0.16, 0.26, 0xb98552, { line: 0.014, cast: false }), 0, 0.08, 0))
  const r = rice(0.115, 0.5); r.castShadow = false
  g.add(at(r, 0, 0.16, 0))
  return g
}
// 입을 벌린 큰 쌀자루 (사립문 옆에서 퍼 담는 자루)
function openSack() {
  const g = new THREE.Group()
  g.add(at(part(new RoundedBoxGeometry(0.7, 0.62, 0.56, 4, 0.13), 0xead9b2), 0, 0.31, 0))
  g.add(at(part(new THREE.TorusGeometry(0.24, 0.05, 8, 18), 0xead9b2, { line: 0.014 }), 0, 0.63, 0))
  g.children[1].rotation.x = Math.PI / 2
  g.add(at(rice(0.23, 0.45), 0, 0.62, 0))
  return g
}

// 멍석: 짚을 엮은 무늬
function matTexture() {
  const W = 512, H = 352, c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d')
  x.fillStyle = '#e9cf8c'; x.fillRect(0, 0, W, H)
  const tones = ['#f3dfa4', '#dcbc6e', '#e6c980', '#cfab5c', '#efd896']
  const rowH = 11
  for (let r = 0; r * rowH < H; r++) { // 가로로 누운 짚 가닥을 벽돌처럼 엇갈리게
    for (let k = -1; k < 12; k++) {
      const px = k * 48 + (r % 2) * 24, y = r * rowH
      x.fillStyle = tones[Math.floor(rnd() * tones.length)]
      x.beginPath(); x.roundRect(px + 1, y + 1, 46, rowH - 2, 4); x.fill()
      x.strokeStyle = 'rgba(120,85,35,0.45)'; x.lineWidth = 1.2; x.stroke()
    }
  }
  x.strokeStyle = 'rgba(110,75,30,0.6)'; x.lineWidth = 3 // 세로로 묶은 새끼줄
  for (let px = 24; px < W; px += 48) { x.beginPath(); x.moveTo(px, 0); x.lineTo(px, H); x.stroke() }
  x.strokeStyle = '#b48a45'; x.lineWidth = 12; x.strokeRect(6, 6, W - 12, H - 12) // 테두리
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

function skyTexture() {
  const W = 2048, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d')
  const sky = x.createLinearGradient(0, 0, 0, H * 0.7)
  sky.addColorStop(0, '#8fc7ea'); sky.addColorStop(0.7, '#d8eef5'); sky.addColorStop(1, '#fbf3dc')
  x.fillStyle = sky; x.fillRect(0, 0, W, H)
  x.fillStyle = 'rgba(255,255,255,0.85)'
  for (let i = 0; i < 12; i++) {
    const cx = rnd() * W, cy = 60 + rnd() * 150
    for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + k * 34 - 60, cy + Math.sin(k * 2) * 10, 44 + rnd() * 20, 20 + rnd() * 9, 0, 0, 7); x.fill() }
  }
  const ridge = (base, amp, color, f) => {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, H)
    for (let px = 0; px <= W; px += 8) {
      const a = px / W * Math.PI * 2
      x.lineTo(px, base - amp * (0.55 + 0.3 * Math.sin(a * f) + 0.15 * Math.sin(a * f * 2.7 + 1)))
    }
    x.lineTo(W, H); x.fill()
  }
  ridge(330, 110, '#a9c3d6', 3); ridge(350, 80, '#8fb39b', 5); ridge(372, 46, '#9cc37a', 8)
  x.fillStyle = '#b4cf80'; x.fillRect(0, 368, W, H)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}
function fieldTexture() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S
  const x = c.getContext('2d')
  x.fillStyle = '#b4cf80'; x.fillRect(0, 0, S, S)
  const cols = ['#c9d77a', '#a3c46e', '#e3d98a', '#96bb6a', '#d6cf7c']
  for (let i = 0; i < 90; i++) {
    const a = rnd() * 6.28, r = 150 + rnd() * 330
    x.save(); x.translate(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); x.rotate(a + rnd() * 0.3)
    x.fillStyle = cols[i % cols.length]; x.globalAlpha = 0.75
    const w = 40 + rnd() * 70, h = 26 + rnd() * 40
    x.fillRect(-w / 2, -h / 2, w, h)
    x.strokeStyle = 'rgba(90,110,60,0.5)'; x.lineWidth = 2; x.strokeRect(-w / 2, -h / 2, w, h)
    x.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function buildStage(scene) {
  const cut = []
  // 마당 밖 풍경 (가까이 갈 수 없는 배경 그림)
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 44, 48, 1, true), new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide }))
  sky.position.y = 9.5
  const field = new THREE.Mesh(new THREE.CircleGeometry(58, 48), new THREE.MeshBasicMaterial({ map: fieldTexture() }))
  field.rotation.x = -Math.PI / 2; field.position.y = -0.62
  scene.add(sky, field)

  // 둥근 받침과 마당
  const gw = washTexture().clone(); gw.repeat.set(3, 3); gw.needsUpdate = true
  const top = new THREE.MeshLambertMaterial({ color: 0xfff5e4, map: gw })
  const base = new THREE.Mesh(new THREE.CylinderGeometry(7.7, 7.95, 0.6, 72), [mat(0xb98f5e), top, mat(0xb98f5e)])
  base.position.y = -0.3; base.receiveShadow = true
  outline(base, 0.04)
  scene.add(base)
  for (let i = 0; i < 26; i++) { // 풀포기
    const a = rnd() * 6.28, r = 7.0 + rnd() * 0.5
    const t = part(new THREE.ConeGeometry(0.1 + rnd() * 0.06, 0.26, 5), 0x7fae55, { line: 0.012, cast: false })
    scene.add(at(t, Math.sin(a) * r, 0.13, Math.cos(a) * r))
  }

  const add = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o); return o }
  const home = add(house(cut), 0, -4.35)
  const cook = add(kitchen(cut), -4.6, -0.4, Math.PI / 2)
  add(tree(cut), 4.9, -2.9)
  add(jars(), 3.35, -4.3, -0.35)
  const GATE = 0.62
  scene.add(wallAndGate(GATE))

  // 가운데 마당: 멍석, 쌀이 쏟아진 큰 박, 쌀자루, 저울
  scene.add(at(box(3.4, 0.05, 2.3, new THREE.MeshLambertMaterial({ map: matTexture() }), { line: 0.016, cast: false }), 0, 0.025, 0.75))
  const gourd = new THREE.Group()
  const shell = () => part(new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xcfe0a8, { side: THREE.DoubleSide }))
  const a1 = shell(); a1.position.y = 0.62
  const fill = rice(0.56, 0.35); fill.position.y = 0.62
  const a2 = shell(); a2.position.set(-0.95, 0.5, -0.5); a2.rotation.set(1.9, 0, 0.5)
  gourd.add(a1, fill, a2, at(rice(0.5, 0.28), 0.75, 0.04, 0.3), at(rice(0.3, 0.3), 0.4, 0.04, 0.7))
  add(gourd, -1.75, 0.25)
  cut.push({ group: gourd, of: gourd, manual: true }) // 부엌을 볼 때만 걷어요 (5번 화면)
  const pile = new THREE.Group()
  for (const [x, z, s, r] of [[0, 0, 1, 0.2], [0.55, -0.25, 0.9, -0.4], [0.3, 0.15, 0.8, 1]]) {
    const s1 = makeSack(); s1.scale.setScalar(s); s1.rotation.y = r
    pile.add(at(s1, x, 0, z))
  }
  add(pile, 1.55, 0.1)

  const scale = makeScale()
  scale.group.scale.setScalar(1.25)
  add(scale.group, 0.15, 0.95)

  // 사립문 안쪽 자리: 저울을 옮겨 놓고 이웃에게 쌀을 나눠 줘요
  // frame(각도)(a, b): 마당 한가운데에서 그 방향으로 a 만큼, 그쪽을 볼 때 오른쪽으로 b 만큼 간 자리
  const frame = (ang) => { const d = [Math.sin(ang), Math.cos(ang)]; return (a, b = 0) => [d[0] * a - d[1] * b, d[1] * a + d[0] * b] }
  const P2 = frame(GATE)
  const gate = {
    angle: GATE, scale: P2(4.3), sackSpot: P2(3.75, -1.25), look: P2(-3),
    customer: P2(5.45, 0.95), queue: [P2(5.95), P2(6.65, 0.6), P2(7.25, -0.5)], served: [P2(6.1, -2.15), P2(6.2, 2.0), P2(4.95, -2.4)],
    heungbu: P2(5.1, -1.2), haneul: P2(3.45, 1.25), dodam: P2(3.7, 1.9), view: P2(4.75, -0.1),
    // 7번 화면: 놀부가 사립문 밖에서 걸어 들어와요. 하늘·도담은 놀부를 가리지 않게 옆으로 비켜서요
    nolbu: P2(4.75, 0.95), nolbuFrom: P2(7.5, 0.3), haneul7: P2(3.65, 2.0), dodam7: P2(4.4, 2.55), view7: P2(4.9, 0.6),
  }
  add(openSack(), ...gate.sackSpot, GATE + Math.PI)

  // 우물가 자리: 물동이와 솥을 나란히 놓고, 바가지로 물을 부어요
  const WELL = [4.5, 1.3], WA = Math.atan2(WELL[0], WELL[1]), wr = Math.hypot(...WELL), W2 = frame(WA)
  add(well(), ...WELL, WA + Math.PI)
  const vessels = { jar: makeVessel('jar'), pot: makeVessel('pot') }
  add(vessels.jar.group, ...W2(3.3, 0.45))
  add(vessels.pot.group, ...W2(3.3, -0.75))
  const dipHome = new THREE.Vector3(W2(wr - 0.27, 0.1)[0], 0.68, W2(wr - 0.27, 0.1)[1]) // 우물물에 띄워 둔 바가지
  const dipper = makeBowl(0.19, 0xf0dc9a)
  dipper.position.copy(dipHome); dipper.userData.water.visible = false
  const cup = makeBowl(0.1, 0xffffff) // 도담이 쓰는 작은 종지
  cup.position.set(W2(2.72, 0.3)[0], 0.1, W2(2.72, 0.3)[1]); cup.visible = false
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.3, 8), new THREE.MeshBasicMaterial({ color: WATER })) // 붓는 물줄기
  stream.visible = false
  scene.add(dipper, cup, stream)
  const tank = makeTank() // 눈금 물통: 물동이 앞, 아이들 곁 (마당 쌀자루에 가리지 않는 자리)
  const putTank = (xz, ry) => { tank.group.position.set(xz[0], 0, xz[1]); tank.group.rotation.y = ry }
  scene.add(tank.group)
  tank.group.visible = false
  const wellSpot = {
    angle: WA, vessels, dipper, dipHome, cup, stream, tank, view2: W2(2.85, 0.55),
    placeTank: () => putTank(W2(2.3, 1.0), WA - 0.3), // 눈금 글자가 카메라 쪽을 보게 조금 돌려요
    tankSpots: { haneul: W2(3.05, 1.25), dodam: W2(2.1, 1.7), wife: W2(4.05, -0.85) }, // 4번 화면: 물통 둘레로 모여요
    wife: W2(4.35, -1.35), haneul: W2(2.85, 1.3), dodam: W2(2.25, 1.85), look: W2(-3, 0.3), view: W2(3.15, 0.3),
  }
  wellSpot.placeTank()

  // 부엌 자리: 부뚜막 앞에 물독과 눈금 물통을 놓고, 바가지로 물을 옮겨요
  // K(x, z): 마당에서 부엌을 볼 때 오른쪽으로 x, 마당 쪽(앞)으로 z 만큼 간 자리 (부엌 그룹을 90도 돌려 놓았어요)
  const K = (x, z) => [cook.position.x + z, cook.position.z - x]
  const kJar = makeVessel('jar') // 부엌 물독
  add(kJar.group, ...K(-0.5, 1.05))
  kJar.group.scale.setScalar(1.2) // 눈금 물통(5 L)의 두 배쯤 들어가 보이게 (6번 화면에서 약 10 L 로 어림해요)
  kJar.setLevel(1)
  const kDipHome = new THREE.Vector3(K(-0.5, 1.05)[0], 0.66, K(-0.5, 1.05)[1])
  const kDipper = makeBowl(0.19, 0xf0dc9a)
  kDipper.position.copy(kDipHome); kDipper.userData.water.visible = false
  const kStream = stream.clone(); kStream.visible = false
  const steam = [] // 솥에서 오르는 김
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))
    puff.visible = false
    steam.push(puff)
  }
  scene.add(kDipper, kStream, ...steam)
  const potAt = K(0, -0.2)
  const kitchenSpot = {
    pot: cook.userData.pot, lid: cook.userData.lid, potPos: new THREE.Vector3(potAt[0], 0, potAt[1]), potTop: cook.userData.potTop,
    jar: kJar, dipper: kDipper, dipHome: kDipHome, stream: kStream, steam, tank,
    placeTank: () => putTank(K(0.45, 0.95), -1.65),
    wife: K(-0.5, -1.05), haneul: K(1.5, 1.1), dodam: K(-1.2, 1.5), heungbu: [2.6, -2.4], look: [3, -0.6], view: K(0.1, 0.5), // 흥부 아내는 부뚜막 뒤에서 국을 봐요
    openRoof: (on) => { roofCut.force = gourdCut.force = on }, // 5번 화면에서는 지붕과 앞을 가리는 큰 박을 걷어 솥이 보이게 해요
  }

  // 어림 자리 (6번 화면): 부뚜막 위 숟가락, 멍석 위 감·됫박·박·쌀자루. 6번 화면에서만 보여요.
  const spoon = makeSpoon()
  add(spoon, ...K(0.5, 0.06), 2.5)
  spoon.position.y = 0.5; spoon.scale.setScalar(1.25)
  const yardProps = new THREE.Group()
  const basket = new THREE.Group() // 감을 담은 바구니
  basket.add(at(cyl(0.36, 0.28, 0.16, 0xb98552, 16), 0, 0.08, 0))
  for (const [x, y, z] of [[-0.15, 0.1, -0.1], [0.15, 0.1, -0.08], [0, 0.1, 0.14], [0.02, 0.24, -0.02]]) basket.add(at(makeGam(), x, y, z))
  const gam = makeGam(), guessDoe = makeDoe(), bak = makeBak(), guessSack = makeSack()
  guessSack.scale.setScalar(0.8); guessSack.rotation.y = -0.3
  yardProps.add(at(basket, -0.4, 0.05, 0.9), at(gam, -0.6, 0.05, 1.5), at(guessDoe, -0.1, 0.05, 1.55), at(bak, 0.55, 0.05, 1.15), at(guessSack, 1.12, 0.05, 1.42))
  scene.add(yardProps)
  spoon.visible = yardProps.visible = false
  const marker = part(new THREE.ConeGeometry(0.1, 0.2, 14), new THREE.MeshBasicMaterial({ color: 0xffcf33 }), { line: 0.02, cast: false, receive: false }) // 어림할 물건을 가리키는 노란 화살
  marker.rotation.x = Math.PI; marker.visible = false
  scene.add(marker)
  let dirty = false // 물건이 나타나거나 사라지면 그림자를 다시 계산해요
  const jarAt = K(-0.5, 1.05)
  const guessSpot = {
    marker,
    spots: { // 화살이 뜨는 자리 (물건 바로 위)
      spoon: new THREE.Vector3(spoon.position.x, 0.62, spoon.position.z), jar: new THREE.Vector3(jarAt[0], 0.86, jarAt[1]),
      gam: new THREE.Vector3(-0.6, 0.34, 1.5), bak: new THREE.Vector3(0.55, 0.76, 1.15),
    },
    heungbu: [0.2, 0.1], haneul: [1.72, 1.85], dodam: [-1.15, 1.95], view: [0.28, 1.25], // 흥부는 물건 뒤, 아이들은 양옆
    show(where) { spoon.visible = where === 'kitchen'; yardProps.visible = where === 'yard'; dirty = true },
    shown: () => spoon.visible || yardProps.visible,
  }

  // 빛: 해 하나와 하늘빛. 그림자는 처음에 한 번만 계산해요.
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xe6d6c0, 1.5))
  const sun = new THREE.DirectionalLight(0xfff1d2, 2.3)
  sun.position.set(7, 11, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 34 })
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03
  scene.add(sun)

  // 카메라 쪽을 가리는 지붕·나무는 저절로 걷혀요
  const cuts = cut.map(({ group, of }) => {
    const mats = new Set(), hulls = []
    group.traverse((m) => { if (!m.isMesh) return; if (m.userData.hull) hulls.push(m); else mats.add(m.material) })
    return { group, pos: of.position, mats: [...mats], hulls, k: 1, force: false }
  })
  cuts.forEach((c, i) => { c.manual = !!cut[i].manual })
  const roofCut = cuts[cut.findIndex((c) => c.of === cook)], gourdCut = cuts[cut.findIndex((c) => c.of === gourd)], homeCut = cuts[cut.findIndex((c) => c.of === home)]
  // 마루 자리 (8번 화면): 놀부와 흥부가 마루에 앉고, 하늘·도담은 마루 앞 마당에 서요
  const maru = {
    y: 0.49, nolbu: [0, -4.35 + 1.36], heungbu: [-1.08, -4.35 + 1.45], haneul: [1.3, -1.45], dodam: [2.0, -1.8], look: [0, 7], view: [0.4, -2.55],
    write: home.userData.write,
    open: (on, roof = false) => { gourdCut.force = on; homeCut.force = on && roof }, // 앞을 가리는 큰 박을 걷어요 (roof: 지붕도)
  }
  const v = new THREE.Vector3()
  // 걷어 낸 것이 아예 안 보이게 되거나 다시 나타나면 true 를 돌려줘요 (그림자를 다시 계산하라는 뜻)
  function update(dt, camera, target) {
    let changed = dirty
    dirty = false
    for (const c of cuts) {
      v.copy(camera.position).sub(target); v.y = 0
      const dist = v.length(); v.normalize()
      const ox = c.pos.x - target.x, oz = c.pos.z - target.z
      const along = ox * v.x + oz * v.z, side = Math.abs(ox * v.z - oz * v.x)
      const hide = c.force || (!c.manual && along > 1.2 && along < dist && side < 3.2)
      c.k += ((hide ? (c.force ? 0 : 0.12) : 1) - c.k) * Math.min(1, dt * 6) // 일부러 걷을 때는 아예 안 보이게
      if (c.group.visible !== c.k > 0.02) { c.group.visible = c.k > 0.02; changed = true }
      const solid = c.k > 0.97
      for (const m of c.mats) { m.transparent = !solid; m.opacity = solid ? 1 : c.k; m.depthWrite = solid }
      for (const h of c.hulls) h.visible = c.k > 0.6
    }
    return changed
  }
  return { scale, update, gate, well: wellSpot, kitchen: kitchenSpot, guess: guessSpot, maru, wifeHome: [-3.3, -1.7], scalePos: scale.group.position, sackHome: new THREE.Vector3(1.05, 0, 1.25) }
}
