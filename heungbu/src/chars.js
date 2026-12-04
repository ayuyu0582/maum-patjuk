// 인물: 2등신. 몸은 기본 도형, 얼굴은 그린 표정을 머리에 입혀요.
import * as THREE from 'three'
import { part, mat } from './look.js'

const SKIN = '#f6d3b0'
const R = 0.33 // 머리 반지름

function faceTexture({ closed = false, brow = false, beard = false } = {}) {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 256
  const x = c.getContext('2d')
  x.fillStyle = SKIN; x.fillRect(0, 0, 512, 256)
  const cx = 256, cy = 138
  x.fillStyle = 'rgba(240,130,120,0.45)'
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 50, cy + 22, 14, 9, 0, 0, 7); x.fill() }
  x.strokeStyle = x.fillStyle = '#2b1d14'; x.lineWidth = 5; x.lineCap = 'round'
  for (const s of [-1, 1]) {
    if (closed) { x.beginPath(); x.arc(cx + s * 30, cy - 2, 9, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke() }
    else {
      x.beginPath(); x.ellipse(cx + s * 30, cy, 8.5, 12, 0, 0, 7); x.fill()
      x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + s * 30 + 3, cy - 5, 3.2, 0, 7); x.fill(); x.fillStyle = '#2b1d14'
    }
    if (brow === 'proud') { x.lineWidth = 7; x.beginPath(); x.moveTo(cx + s * 17, cy - 19); x.lineTo(cx + s * 42, cy - 31); x.stroke(); x.lineWidth = 5 } // 놀부: 바깥으로 치켜 올라간 굵은 눈썹
    else if (brow) { x.beginPath(); x.moveTo(cx + s * 20, cy - 24); x.lineTo(cx + s * 40, cy - 21); x.stroke() }
  }
  x.lineWidth = 4.5
  x.beginPath(); x.arc(cx, cy + (beard ? 26 : 22), 11, 0.12 * Math.PI, 0.88 * Math.PI); x.stroke()
  if (beard) { // 놀부: 양쪽으로 뻗은 콧수염과 턱수염
    x.lineWidth = 7
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 3, cy + 19); x.quadraticCurveTo(cx + s * 22, cy + 14, cx + s * 37, cy + 30); x.stroke() }
    x.beginPath(); x.moveTo(cx - 8, cy + 44); x.lineTo(cx + 8, cy + 44); x.lineTo(cx, cy + 66); x.closePath(); x.fill(); x.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function head(opt) {
  const open = faceTexture(opt), shut = faceTexture({ ...opt, closed: true })
  const m = new THREE.MeshLambertMaterial({ map: open })
  const h = part(new THREE.SphereGeometry(R, 28, 20), m, { line: 0.018, cast: false })
  h.rotation.y = -Math.PI / 2 // 얼굴(무늬 한가운데)이 앞(+Z)을 보게
  h.userData.blink = (on) => { m.map = on ? shut : open }
  return h
}
const P = (geo, color, line = 0.016) => part(geo, color, { line, cast: false })
// 머리 위쪽을 덮는 머리카락: down 은 위에서부터 덮는 각도, around 는 뒤쪽으로 감싸는 범위
function hairCap(color, down, around = Math.PI * 2, r = R * 1.07) {
  const g = new THREE.SphereGeometry(r, 24, 14, -around / 2, around, 0, down)
  const m = P(g, mat(color, { side: THREE.DoubleSide }))
  m.rotation.y = -Math.PI / 2
  return m
}
function limbs(g, { arm, hand = SKIN, leg, shoe, legLen = 0.16, legR = 0.075, y0 }) {
  const arms = []
  for (const s of [-1, 1]) {
    const a = new THREE.Group()
    const up = P(new THREE.CapsuleGeometry(0.06, 0.17, 4, 10), arm)
    up.position.y = -0.11
    const hd = P(new THREE.SphereGeometry(0.058, 10, 8), hand)
    hd.position.y = -0.25
    a.add(up, hd)
    a.position.set(s * 0.25, y0 + 0.33, 0)
    a.rotation.z = s * 0.28
    g.add(a); arms.push(a)
    const l = P(new THREE.CylinderGeometry(legR, legR * 0.92, legLen, 10), leg)
    l.position.set(s * 0.1, y0 - legLen / 2 + 0.02, 0)
    const sh = P(new THREE.SphereGeometry(0.085, 10, 8), shoe)
    sh.scale.set(1, 0.62, 1.4)
    sh.position.set(s * 0.1, 0.05, 0.035)
    g.add(l, sh)
    g.userData.legs = [...(g.userData.legs || []), l, sh]
  }
  return arms
}

// 한복 차림: 흥부 아내와 이웃. 윗옷·아래옷 색과 머리 모양만 달라요.
const NEIGHBOR = {
  wife: { top: 0xfff3a6, glow: 0x3a3208, bottom: 0x7cc46a, skirt: true, apron: true, hair: 0x2a211c, style: 'bun', shoe: 0xfaf5ea, size: 1.1 }, // 연노랑 저고리, 풀빛 치마, 흰 앞치마
  granny: { top: 0xcdb8ea, bottom: 0xa3a3a1, skirt: true, hair: 0xd9d9d6, style: 'bun', shoe: 0xfaf5ea, size: 1.0 },
  uncle: { top: 0x96623f, bottom: 0xfaf5ea, hair: 0x2a211c, style: 'band', shoe: 0xcfae6a, size: 1.16, brow: true },
  kid: { top: 0xf7a8c4, bottom: 0x2e3f6e, hair: 0x2a211c, style: 'braid', shoe: 0xcfae6a, size: 0.86 },
}

function build(kind) {
  const g = new THREE.Group(), inner = new THREE.Group()
  g.add(inner)
  const y0 = 0.2 // 몸통 아래
  let h, arms
  if (kind === 'heungbu') {
    const body = P(new THREE.CylinderGeometry(0.2, 0.27, 0.4, 16), 0xfaf5ea)
    body.position.y = y0 + 0.2
    const vest = P(new THREE.CylinderGeometry(0.215, 0.285, 0.36, 16, 1, true, 0.5, Math.PI * 2 - 1.0), mat(0x4a6a9b, { side: THREE.DoubleSide }))
    vest.position.y = y0 + 0.2
    const tie = P(new THREE.BoxGeometry(0.05, 0.16, 0.03), 0xfaf5ea, 0.01)
    tie.position.set(0.04, y0 + 0.27, 0.215); tie.rotation.z = -0.3
    inner.add(body, vest, tie)
    arms = limbs(inner, { arm: 0xfaf5ea, leg: 0x9a9a98, shoe: 0xcfae6a, y0, legR: 0.09 })
    h = head({ brow: true })
    const hair = hairCap(0x2a211c, 0.36 * Math.PI)
    const knot = P(new THREE.SphereGeometry(0.085, 12, 10), 0x2a211c)
    knot.position.y = R + 0.1
    const stem = P(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10), 0x2a211c)
    stem.position.y = R + 0.03
    h.userData.extra = [hair, knot, stem]
  } else if (kind === 'nolbu') { // 놀부: 자주색 비단 도포에 금빛 띠, 검은 갓
    const robe = mat(0xb0398c, { emissive: 0x2b0a22 })
    const body = P(new THREE.CylinderGeometry(0.22, 0.31, 0.42, 16), robe)
    body.position.y = y0 + 0.21
    const skirt = P(new THREE.CylinderGeometry(0.31, 0.38, 0.2, 16), robe) // 발목까지 내려오는 도포 자락
    skirt.position.y = 0.12
    const sash = P(new THREE.CylinderGeometry(0.262, 0.28, 0.055, 16), mat(0xffd23f, { emissive: 0x3a2c00 }), 0.008)
    sash.position.y = y0 + 0.24
    const tassel = P(new THREE.BoxGeometry(0.045, 0.2, 0.025), mat(0xffd23f, { emissive: 0x3a2c00 }), 0.008)
    tassel.position.set(0.08, y0 + 0.13, 0.3); tassel.rotation.x = -0.2
    inner.add(body, skirt, sash, tassel)
    for (const s of [-1, 1]) { // 흰 동정 (옷깃)
      const col = P(new THREE.BoxGeometry(0.045, 0.17, 0.02), mat(0xffffff, { emissive: 0x2a2a2a }), 0.006)
      col.position.set(s * 0.045, y0 + 0.345, 0.228); col.rotation.set(-0.2, 0, s * 0.5)
      inner.add(col)
    }
    arms = limbs(inner, { arm: robe, leg: 0xfaf5ea, shoe: 0x2b2622, y0, legR: 0.09 })
    inner.userData.legs.push(skirt) // 앉으면 도포 자락도 접혀요
    h = head({ brow: 'proud', beard: true })
    const hat = new THREE.Group() // 갓: 얼굴을 가리지 않게 챙을 조금 줄이고 뒤로 젖혀요
    const brim = P(new THREE.CylinderGeometry(R * 1.5, R * 1.5, 0.022, 28), 0x2b2622, 0.012)
    const crown = P(new THREE.CylinderGeometry(R * 0.5, R * 0.6, 0.27, 20), 0x2b2622, 0.012)
    crown.position.y = 0.14
    const band = P(new THREE.CylinderGeometry(R * 0.615, R * 0.625, 0.045, 20), 0xd8452e, 0.006)
    band.position.y = 0.035
    hat.add(brim, crown, band)
    hat.position.y = R * 0.8; hat.rotation.x = -0.1
    h.userData.extra = [hairCap(0x2a211c, 0.33 * Math.PI), hairCap(0x2a211c, 0.56 * Math.PI, Math.PI * 1.05), hat]
  } else if (NEIGHBOR[kind]) {
    const n = NEIGHBOR[kind]
    const top = n.glow ? mat(n.top, { emissive: n.glow }) : n.top // 밝은 색은 누렇게 죽지 않게 살짝 빛을 더해요
    const body = P(new THREE.CylinderGeometry(0.2, 0.27, 0.4, 16), top)
    body.position.y = y0 + 0.2
    const tie = P(new THREE.BoxGeometry(0.05, 0.16, 0.03), 0xfaf5ea, 0.01)
    tie.position.set(0.04, y0 + 0.27, 0.235); tie.rotation.z = -0.3
    inner.add(body, tie)
    if (n.skirt) {
      const sk = P(new THREE.CylinderGeometry(0.275, 0.37, 0.24, 16), n.bottom)
      sk.position.y = 0.15
      inner.add(sk)
    }
    if (n.apron) { // 치마 앞을 덮는 흰 앞치마
      const ap = P(new THREE.CylinderGeometry(0.296, 0.378, 0.2, 12, 1, true, -0.8, 1.6), mat(0xffffff, { side: THREE.DoubleSide, emissive: 0x2a2a2a }), 0.01)
      ap.position.y = 0.14
      const band = P(new THREE.CylinderGeometry(0.285, 0.29, 0.035, 16), 0xffffff, 0.008)
      band.position.y = 0.255
      inner.add(ap, band)
    }
    arms = limbs(inner, { arm: top, leg: n.bottom, shoe: n.shoe, y0, legR: 0.09 })
    h = head({ brow: n.brow })
    const ex = [hairCap(n.hair, 0.36 * Math.PI)]
    if (n.style === 'band') {
      const knot = P(new THREE.SphereGeometry(0.085, 12, 10), n.hair); knot.position.y = R + 0.1
      const stem = P(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10), n.hair); stem.position.y = R + 0.03
      const band = P(new THREE.TorusGeometry(R * 1.0, 0.028, 6, 24), 0xfaf5ea, 0.008)
      band.rotation.x = Math.PI / 2; band.position.y = 0.15
      ex.push(knot, stem, band)
    } else {
      ex.push(hairCap(n.hair, 0.6 * Math.PI, Math.PI * 1.05))
      if (n.style === 'bun') {
        const bun = P(new THREE.SphereGeometry(0.11, 12, 10), n.hair); bun.position.set(0, -0.08, -R * 1.02)
        const pin = P(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 6), 0x8a5a3a, 0.006); pin.rotation.z = Math.PI / 2; pin.position.set(0, -0.08, -R * 1.08)
        ex.push(bun, pin)
      } else {
        const braid = P(new THREE.CapsuleGeometry(0.05, 0.26, 4, 8), n.hair); braid.position.set(0, -0.34, -R * 0.98)
        const bow = P(new THREE.SphereGeometry(0.06, 8, 6), 0xd8452e, 0.01); bow.position.set(0, -0.5, -R * 0.98)
        ex.push(braid, bow)
      }
    }
    h.userData.extra = ex
  } else {
    const hoodie = kind === 'haneul' ? mat(0xffe640, { emissive: 0x4a3a00 }) : 0x3f86d8 // 하늘: 밝은 노랑
    const body = P(new THREE.CylinderGeometry(0.19, 0.25, 0.38, 16), hoodie)
    body.position.y = y0 + 0.19
    const hood = P(new THREE.SphereGeometry(0.17, 12, 10), hoodie)
    hood.scale.set(1.25, 0.7, 0.8)
    hood.position.set(0, y0 + 0.38, -0.13)
    const zip = P(new THREE.BoxGeometry(0.018, 0.34, 0.01), 0xffffff, 0)
    zip.position.set(0, y0 + 0.2, 0.225); zip.rotation.x = -0.15
    inner.add(body, hood, zip)
    if (kind === 'haneul') {
      for (const s of [-1, 1]) {
        const pk = P(new THREE.BoxGeometry(0.1, 0.08, 0.02), 0xffc61a, 0.008)
        pk.position.set(s * 0.1, y0 + 0.1, 0.235); pk.rotation.x = -0.15
        inner.add(pk)
      }
      const shorts = P(new THREE.CylinderGeometry(0.235, 0.22, 0.12, 16), 0x2e3f6e)
      shorts.position.y = y0 + 0.02
      inner.add(shorts)
      arms = limbs(inner, { arm: hoodie, leg: 0xffffff, shoe: 0xf48fb1, y0 })
      h = head()
      const bob = hairCap(0x7a4a2a, 0.66 * Math.PI, Math.PI * 1.22, R * 1.09)
      const bang = hairCap(0x7a4a2a, 0.3 * Math.PI)
      const pin = P(new THREE.BoxGeometry(0.075, 0.075, 0.03), 0xffd91f, 0.01)
      pin.position.set(0.19, 0.2, 0.26); pin.rotation.set(-0.5, 0.6, 0)
      h.userData.extra = [bob, bang, pin]
    } else {
      for (const s of [-1, 1]) {
        const st = P(new THREE.CylinderGeometry(0.012, 0.012, 0.13, 6), 0xffffff, 0.006)
        st.position.set(s * 0.06, y0 + 0.28, 0.215); st.rotation.x = -0.15
        inner.add(st)
      }
      arms = limbs(inner, { arm: hoodie, leg: 0x2e3f6e, shoe: 0xffffff, y0, legR: 0.082 })
      for (const s of [-1, 1]) {
        const stripe = P(new THREE.BoxGeometry(0.02, 0.05, 0.13), 0x3f86d8, 0)
        stripe.position.set(s * 0.1 + s * 0.082, 0.06, 0.04)
        inner.add(stripe)
      }
      h = head()
      const cap = hairCap(0x3d2a1e, 0.34 * Math.PI)
      const back = hairCap(0x3d2a1e, 0.6 * Math.PI, Math.PI * 1.05)
      const ex = [cap, back]
      const spikes = [[0, 1, 0.15, 0], [0.5, 0.85, 0.1, -0.5], [-0.5, 0.85, 0.1, 0.5], [0.25, 0.9, -0.35, -0.25], [-0.25, 0.9, -0.35, 0.25], [0.3, 0.8, 0.5, -0.3], [-0.3, 0.8, 0.5, 0.3], [0, 0.85, 0.55, 0]]
      for (const [sx, sy, sz, rz] of spikes) {
        const sp = P(new THREE.ConeGeometry(0.085, 0.2, 7), 0x3d2a1e, 0.014)
        sp.position.set(sx * R, sy * R + 0.05, sz * R)
        sp.rotation.set(sz * 1.2, 0, rz * 1.3)
        ex.push(sp)
      }
      const rim = new THREE.MeshBasicMaterial({ color: 0x1c1512 })
      for (const s of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 6, 20), rim)
        ring.position.set(s * 0.115, -0.025, R * 0.955); ring.rotation.y = s * 0.33
        ex.push(ring)
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.012), rim)
      bridge.position.set(0, -0.02, R * 1.0)
      ex.push(bridge)
      h.userData.extra = ex
    }
  }
  const hg = new THREE.Group()
  hg.position.y = y0 + 0.4 + R * 0.86
  hg.add(h, ...h.userData.extra)
  inner.add(hg)

  // 발밑 둥근 그림자
  const sc = document.createElement('canvas'); sc.width = sc.height = 64
  const sx = sc.getContext('2d'), gr = sx.createRadialGradient(32, 32, 4, 32, 32, 30)
  gr.addColorStop(0, 'rgba(60,40,30,0.45)'); gr.addColorStop(1, 'rgba(60,40,30,0)')
  sx.fillStyle = gr; sx.fillRect(0, 0, 64, 64)
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }))
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012
  g.add(blob)

  const goal = { on: false, x: 0, z: 0, fx: 0, fz: 0 }
  let talk = 0, cheer = 0, flinch = 0, sitting = false, blinkAt = 1 + Math.random() * 3, phase = Math.random() * 6
  return {
    group: g,
    face(x, z) { g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z) },
    // 걷지 않고 바로 (x, z) 에 서서 (fx, fz) 쪽을 봐요. y 는 서 있는 바닥 높이 (마루 위는 0 보다 높아요)
    jumpTo(x, z, fx, fz, y = 0) { goal.on = false; g.position.set(x, y, z); g.rotation.y = Math.atan2(fx - x, fz - z) },
    // (x, z) 로 걸어가서 (fx, fz) 쪽을 봐요
    walkTo(x, z, fx, fz) { Object.assign(goal, { on: true, x, z, fx, fz }) },
    talk(sec = 1.8) { talk = sec },
    cheer(sec = 1.4) { cheer = sec },
    flinch(sec = 1.3) { flinch = sec }, // 깜짝 놀라 뒤로 젖혀요
    sit(on) { sitting = on; for (const m of inner.userData.legs) m.visible = !on }, // 바닥에 앉아요: 다리를 접어 넣고 몸을 낮춰요
    update(dt, t) {
      talk = Math.max(0, talk - dt); cheer = Math.max(0, cheer - dt); flinch = Math.max(0, flinch - dt)
      let walking = false
      if (goal.on) {
        const dx = goal.x - g.position.x, dz = goal.z - g.position.z, d = Math.hypot(dx, dz), step = 3.2 * dt
        if (d <= step) { g.position.x = goal.x; g.position.z = goal.z; goal.on = false; g.rotation.y = Math.atan2(goal.fx - goal.x, goal.fz - goal.z) }
        else { g.position.x += (dx / d) * step; g.position.z += (dz / d) * step; g.rotation.y = Math.atan2(dx, dz); walking = true }
      }
      const hop = walking ? Math.abs(Math.sin(t * 12)) * 0.07 : talk > 0 ? Math.abs(Math.sin(t * 9)) * 0.05 : 0
      const jump = cheer > 0 ? Math.abs(Math.sin(t * 8)) * 0.16 : 0
      inner.position.y = hop + jump - (sitting ? y0 - 0.02 : 0)
      inner.scale.y = 1 + Math.sin(t * 2 + phase) * 0.012
      hg.rotation.z = Math.sin(t * 1.3 + phase) * 0.04
      inner.rotation.x += ((flinch > 0 ? -0.24 : 0) - inner.rotation.x) * Math.min(1, dt * 12)
      const up = cheer > 0 ? 2.5 : flinch > 0 ? 1.35 : 0.28 + Math.sin(t * 2 + phase) * 0.04
      arms[0].rotation.z += (-up - arms[0].rotation.z) * Math.min(1, dt * 10)
      arms[1].rotation.z += (up - arms[1].rotation.z) * Math.min(1, dt * 10)
      blinkAt -= dt
      if (blinkAt < 0) { h.userData.blink(true); if (blinkAt < -0.13) { h.userData.blink(false); blinkAt = 2 + Math.random() * 3 } }
    },
  }
}

export function makeChars() {
  const all = { heungbu: build('heungbu'), wife: build('wife'), haneul: build('haneul'), dodam: build('dodam'), granny: build('granny'), uncle: build('uncle'), kid: build('kid'), nolbu: build('nolbu') }
  all.heungbu.group.scale.setScalar(1.18)
  all.nolbu.group.scale.setScalar(1.24)
  all.nolbu.group.visible = false // 7번 화면에서 사립문으로 찾아와요
  for (const k in NEIGHBOR) all[k].group.scale.setScalar(NEIGHBOR[k].size)
  return all
}
