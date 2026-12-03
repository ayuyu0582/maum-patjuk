// 인물: 2등신. 몸은 기본 도형, 얼굴은 그린 표정을 머리에 입혀요.
import * as THREE from 'three'
import { part, mat } from './look.js'

const SKIN = '#f6d3b0'
const R = 0.33 // 머리 반지름

function faceTexture({ closed = false, brow = false } = {}) {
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
    if (brow) { x.beginPath(); x.moveTo(cx + s * 20, cy - 24); x.lineTo(cx + s * 40, cy - 21); x.stroke() }
  }
  x.lineWidth = 4.5
  x.beginPath(); x.arc(cx, cy + 22, 11, 0.12 * Math.PI, 0.88 * Math.PI); x.stroke()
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
  }
  return arms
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

  let talk = 0, cheer = 0, blinkAt = 1 + Math.random() * 3, phase = Math.random() * 6
  return {
    group: g,
    face(x, z) { g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z) },
    talk(sec = 1.8) { talk = sec },
    cheer(sec = 1.4) { cheer = sec },
    update(dt, t) {
      talk = Math.max(0, talk - dt); cheer = Math.max(0, cheer - dt)
      const hop = talk > 0 ? Math.abs(Math.sin(t * 9)) * 0.05 : 0
      const jump = cheer > 0 ? Math.abs(Math.sin(t * 8)) * 0.16 : 0
      inner.position.y = hop + jump
      inner.scale.y = 1 + Math.sin(t * 2 + phase) * 0.012
      hg.rotation.z = Math.sin(t * 1.3 + phase) * 0.04
      const up = cheer > 0 ? 2.5 : 0.28 + Math.sin(t * 2 + phase) * 0.04
      arms[0].rotation.z += (-up - arms[0].rotation.z) * Math.min(1, dt * 10)
      arms[1].rotation.z += (up - arms[1].rotation.z) * Math.min(1, dt * 10)
      blinkAt -= dt
      if (blinkAt < 0) { h.userData.blink(true); if (blinkAt < -0.13) { h.userData.blink(false); blinkAt = 2 + Math.random() * 3 } }
    },
  }
}

export function makeChars() {
  const all = { heungbu: build('heungbu'), haneul: build('haneul'), dodam: build('dodam') }
  all.heungbu.group.scale.setScalar(1.18)
  return all
}
