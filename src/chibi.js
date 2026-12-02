// 손님과 호랑이. 몸은 기본 도형, 얼굴은 캔버스에 그려 붙여요.
import * as THREE from 'three'

const INK = '#3b2a1c'
const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })

function mat(color, rough = 0.85) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })
}

function add(group, geo, material, x = 0, y = 0, z = 0, opt = {}) {
  const m = new THREE.Mesh(geo, material)
  m.position.set(x, y, z)
  if (opt.scale) m.scale.set(...opt.scale)
  if (opt.rot) m.rotation.set(...opt.rot)
  m.castShadow = true
  group.add(m)
  if (opt.outline !== false) {
    const o = new THREE.Mesh(geo, outlineMat)
    o.scale.setScalar(opt.outlineScale || 1.05)
    m.add(o)
  }
  return m
}

/** 얼굴 그리기. mood: neutral sad happy scared angry shy surprised tiger dizzy */
export function drawFace(ctx, mood, opt = {}) {
  const S = 256
  ctx.clearRect(0, 0, S, S)
  const lx = 84, rx = 172, ey = 112
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = INK
  ctx.fillStyle = INK

  // 볼
  const blush = mood === 'shy' ? 0.85 : mood === 'happy' ? 0.6 : 0.3
  ctx.fillStyle = `rgba(240,120,120,${blush})`
  for (const x of [lx - 28, rx + 28]) {
    ctx.beginPath()
    ctx.ellipse(x, ey + 40, 22, 13, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = INK

  const eye = (x, dy = 0, r = 15) => {
    ctx.beginPath()
    ctx.arc(x, ey + dy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(x - r * 0.3, ey + dy - r * 0.35, r * 0.32, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = INK
  }
  const brow = (x, a) => {
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.moveTo(x - 20, ey - 32 - a)
    ctx.lineTo(x + 20, ey - 32 + a)
    ctx.stroke()
  }

  if (opt.blink) {
    ctx.lineWidth = 9
    for (const x of [lx, rx]) { ctx.beginPath(); ctx.moveTo(x - 15, ey); ctx.lineTo(x + 15, ey); ctx.stroke() }
  } else if (mood === 'happy') {
    ctx.lineWidth = 10
    for (const x of [lx, rx]) { ctx.beginPath(); ctx.arc(x, ey + 8, 17, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke() }
  } else if (mood === 'dizzy') {
    ctx.lineWidth = 9
    for (const x of [lx, rx]) {
      ctx.beginPath(); ctx.moveTo(x - 14, ey - 14); ctx.lineTo(x + 14, ey + 14); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(x + 14, ey - 14); ctx.lineTo(x - 14, ey + 14); ctx.stroke()
    }
  } else if (mood === 'scared' || mood === 'surprised') {
    for (const x of [lx, rx]) {
      ctx.fillStyle = '#fff'
      ctx.lineWidth = 6
      ctx.beginPath(); ctx.arc(x, ey, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
      ctx.fillStyle = INK
      ctx.beginPath(); ctx.arc(x, ey + 2, 7, 0, Math.PI * 2); ctx.fill()
    }
    if (mood === 'scared') { brow(lx, -8); brow(rx, 8) }
  } else if (mood === 'tiger') {
    eye(lx, 0, 16); eye(rx, 0, 16)
    brow(lx, 12); brow(rx, -12)
  } else {
    const dy = mood === 'shy' ? 6 : 0
    eye(lx, dy); eye(rx, dy)
    if (mood === 'sad') { brow(lx, -9); brow(rx, 9) }
    if (mood === 'angry') { brow(lx, 11); brow(rx, -11) }
    if (mood === 'shy') { brow(lx, -5); brow(rx, 5) }
  }

  // 입
  ctx.lineWidth = 9
  const mx = 128, my = 172
  ctx.beginPath()
  if (mood === 'happy') {
    ctx.arc(mx, my - 10, 26, 0.1 * Math.PI, 0.9 * Math.PI)
    ctx.closePath()
    ctx.fillStyle = '#b5443c'
    ctx.fill()
    ctx.stroke()
  } else if (mood === 'sad' || mood === 'angry') {
    ctx.arc(mx, my + 18, 22, 1.2 * Math.PI, 1.8 * Math.PI)
    ctx.stroke()
  } else if (mood === 'scared') {
    ctx.moveTo(mx - 26, my)
    for (let i = 0; i < 4; i++) ctx.lineTo(mx - 26 + (i + 0.5) * 13, my + (i % 2 ? 7 : -7))
    ctx.lineTo(mx + 26, my)
    ctx.stroke()
  } else if (mood === 'surprised' || mood === 'dizzy') {
    ctx.ellipse(mx, my, 12, 15, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#b5443c'
    ctx.fill()
    ctx.stroke()
  } else if (mood === 'tiger') {
    ctx.moveTo(mx - 30, my - 6); ctx.quadraticCurveTo(mx - 14, my + 14, mx, my - 4)
    ctx.quadraticCurveTo(mx + 14, my + 14, mx + 30, my - 6)
    ctx.stroke()
    ctx.fillStyle = '#fff'
    for (const x of [mx - 16, mx + 16]) {
      ctx.beginPath(); ctx.moveTo(x - 7, my + 4); ctx.lineTo(x, my + 22); ctx.lineTo(x + 7, my + 4); ctx.closePath(); ctx.fill()
      ctx.lineWidth = 4; ctx.stroke()
    }
    ctx.fillStyle = INK
    ctx.beginPath(); ctx.ellipse(mx, my - 14, 12, 8, 0, 0, Math.PI * 2); ctx.fill()
  } else if (mood === 'shy') {
    ctx.moveTo(mx - 10, my); ctx.quadraticCurveTo(mx, my + 6, mx + 10, my)
    ctx.stroke()
  } else {
    ctx.moveTo(mx - 16, my - 2); ctx.quadraticCurveTo(mx, my + 10, mx + 16, my - 2)
    ctx.stroke()
  }

  if (mood === 'sad') {
    ctx.fillStyle = '#7fc4f2'
    ctx.beginPath()
    ctx.moveTo(rx + 16, ey + 14)
    ctx.quadraticCurveTo(rx + 30, ey + 40, rx + 16, ey + 44)
    ctx.quadraticCurveTo(rx + 2, ey + 40, rx + 16, ey + 14)
    ctx.fill()
  }
}

function makeFace(size) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  )
  mesh.renderOrder = 5
  return { mesh, ctx, tex }
}

function strawTexture() {
  const c = document.createElement('canvas')
  c.width = 128; c.height = 128
  const x = c.getContext('2d')
  x.fillStyle = '#dcb964'; x.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 16; i++) {
    x.fillStyle = i % 2 ? '#c9a24c' : '#e6c878'
    x.fillRect(0, i * 8, 128, 4)
  }
  x.strokeStyle = 'rgba(120,80,30,.35)'; x.lineWidth = 2
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 128); x.stroke() }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const BUILD = {
  bam(g) {
    const brown = mat('#8f4f25', 0.55)
    add(g, new THREE.SphereGeometry(0.46, 28, 20), brown, 0, 0.5, 0, { scale: [1.05, 1, 0.92] })
    add(g, new THREE.ConeGeometry(0.1, 0.22, 12), brown, 0, 1.0, 0)
    add(g, new THREE.SphereGeometry(0.47, 28, 12, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28), mat('#ecd3a6'), 0, 0.5, 0, { scale: [1.05, 1, 0.92], outline: false })
    for (const x of [-0.2, 0.2]) add(g, new THREE.SphereGeometry(0.11, 12, 8), mat('#6d3a1a'), x, 0.07, 0.1, { scale: [1, 0.6, 1.3] })
    return { face: [0, 0.56, 0.43, 0.56], h: 1.1 }
  },
  jara(g) {
    add(g, new THREE.SphereGeometry(0.42, 24, 16), mat('#4f7f45'), 0, 0.46, -0.1, { scale: [1.1, 1, 0.8] })
    add(g, new THREE.SphereGeometry(0.34, 24, 16), mat('#e6dfa6'), 0, 0.44, 0.06, { scale: [1, 1, 0.75] })
    add(g, new THREE.SphereGeometry(0.33, 24, 18), mat('#a5c97f'), 0, 1.0, 0.08)
    for (const x of [-0.36, 0.36]) add(g, new THREE.SphereGeometry(0.11, 12, 8), mat('#a5c97f'), x, 0.5, 0.12)
    for (const x of [-0.2, 0.2]) add(g, new THREE.SphereGeometry(0.12, 12, 8), mat('#a5c97f'), x, 0.08, 0.08, { scale: [1, 0.6, 1.3] })
    return { face: [0, 1.0, 0.4, 0.5], h: 1.35 }
  },
  ttong(g) {
    const m = mat('#a8763f', 0.7)
    add(g, new THREE.SphereGeometry(0.46, 24, 16), m, 0, 0.26, 0, { scale: [1, 0.62, 1] })
    add(g, new THREE.SphereGeometry(0.35, 24, 16), m, 0, 0.6, 0, { scale: [1, 0.62, 1] })
    add(g, new THREE.SphereGeometry(0.23, 24, 16), m, 0, 0.86, 0, { scale: [1, 0.65, 1] })
    add(g, new THREE.ConeGeometry(0.1, 0.24, 12), m, 0.02, 1.08, 0, { rot: [0, 0, -0.25] })
    return { face: [0, 0.34, 0.45, 0.46], h: 1.2 }
  },
  songgot(g) {
    add(g, new THREE.ConeGeometry(0.075, 0.62, 14), mat('#cfd5dd', 0.3), 0, 0.31, 0, { rot: [Math.PI, 0, 0] })
    add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14), mat('#8b9199', 0.4), 0, 0.64, 0)
    add(g, new THREE.CylinderGeometry(0.26, 0.2, 0.5, 20), mat('#cf9450'), 0, 0.92, 0)
    add(g, new THREE.SphereGeometry(0.26, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#cf9450'), 0, 1.17, 0, { scale: [1, 0.6, 1] })
    return { face: [0, 0.95, 0.26, 0.42], h: 1.35 }
  },
  jeolgu(g) {
    const pts = [[0, 0], [0.44, 0], [0.46, 0.08], [0.34, 0.3], [0.33, 0.42], [0.5, 0.82], [0.52, 0.95], [0.44, 0.97]]
      .map(([x, y]) => new THREE.Vector2(x, y))
    add(g, new THREE.LatheGeometry(pts, 28), mat('#a9a79d', 0.95), 0, 0, 0, { outlineScale: 1.04 })
    add(g, new THREE.CircleGeometry(0.44, 28), mat('#6f6d66'), 0, 0.965, 0, { rot: [-Math.PI / 2, 0, 0], outline: false })
    return { face: [0, 0.72, 0.5, 0.5], h: 1.0, faceTilt: -0.35 }
  },
  mat(g) {
    const straw = new THREE.MeshStandardMaterial({ map: strawTexture(), roughness: 0.95 })
    add(g, new THREE.CylinderGeometry(0.34, 0.34, 1.05, 24), straw, 0, 0.53, 0)
    add(g, new THREE.TorusGeometry(0.2, 0.035, 8, 20), mat('#b98a3c'), 0, 1.06, 0, { rot: [Math.PI / 2, 0, 0], outline: false })
    add(g, new THREE.TorusGeometry(0.345, 0.03, 8, 24), mat('#8a5a2a'), 0, 0.28, 0, { rot: [Math.PI / 2, 0, 0], outline: false })
    return { face: [0, 0.68, 0.36, 0.5], h: 1.1 }
  },
  jige(g) {
    const wood = mat('#b07a44')
    const pole = new THREE.CylinderGeometry(0.05, 0.06, 1.45, 10)
    add(g, pole, wood, -0.26, 0.7, 0, { rot: [0, 0, -0.2], outlineScale: 1.25 })
    add(g, pole, wood, 0.26, 0.7, 0, { rot: [0, 0, 0.2], outlineScale: 1.25 })
    const bar = new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8)
    add(g, bar, wood, 0, 0.42, 0, { rot: [0, 0, Math.PI / 2], outlineScale: 1.25 })
    add(g, bar, wood, 0, 1.12, 0, { rot: [0, 0, Math.PI / 2], scale: [1, 0.6, 1], outlineScale: 1.25 })
    const prong = new THREE.CylinderGeometry(0.035, 0.045, 0.45, 8)
    for (const x of [-0.3, 0.3]) add(g, prong, wood, x, 0.5, 0.2, { rot: [1.0, 0, 0], outlineScale: 1.3 })
    add(g, new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), mat('#e3c28b'), 0, 0.82, 0.05, { rot: [Math.PI / 2, 0, 0] })
    return { face: [0, 0.82, 0.09, 0.5], h: 1.45 }
  },
  halmoni(g) {
    const skin = mat('#f3d2b3', 0.8)
    add(g, new THREE.CylinderGeometry(0.17, 0.5, 0.78, 24), mat('#7fa8c9'), 0, 0.39, 0)
    add(g, new THREE.SphereGeometry(0.31, 22, 16), mat('#fbf6ea'), 0, 0.88, 0, { scale: [1, 0.82, 0.86] })
    add(g, new THREE.BoxGeometry(0.07, 0.3, 0.04), mat('#c9443c'), 0.07, 0.8, 0.27, { rot: [0, 0, -0.15], outline: false })
    add(g, new THREE.SphereGeometry(0.36, 26, 20), skin, 0, 1.4, 0)
    add(g, new THREE.SphereGeometry(0.385, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), mat('#d5d5da', 0.7), 0, 1.4, -0.03, { rot: [-0.62, 0, 0], outline: false })
    add(g, new THREE.SphereGeometry(0.13, 14, 10), mat('#d5d5da', 0.7), 0, 1.5, -0.38)
    add(g, new THREE.CylinderGeometry(0.018, 0.018, 0.38, 8), mat('#d9a441', 0.4), 0, 1.5, -0.4, { rot: [0, 0, Math.PI / 2], outline: false })
    for (const x of [-0.33, 0.33]) add(g, new THREE.SphereGeometry(0.11, 12, 10), mat('#fbf6ea'), x, 0.84, 0.1)
    for (const x of [-0.36, 0.36]) add(g, new THREE.SphereGeometry(0.07, 10, 8), skin, x, 0.72, 0.18)
    return { face: [0, 1.37, 0.365, 0.5], h: 1.78 }
  },
  tiger(g) {
    const orange = mat('#f29a2e', 0.7)
    const dark = mat('#3b2a1c')
    add(g, new THREE.SphereGeometry(0.5, 24, 18), orange, 0, 0.5, 0, { scale: [1, 0.95, 0.85] })
    add(g, new THREE.SphereGeometry(0.3, 20, 14), mat('#fbe9c8'), 0, 0.44, 0.24, { scale: [1, 1, 0.7], outline: false })
    add(g, new THREE.SphereGeometry(0.56, 28, 20), orange, 0, 1.28, 0.05)
    for (const x of [-0.4, 0.4]) add(g, new THREE.SphereGeometry(0.16, 14, 10), orange, x, 1.74, 0)
    add(g, new THREE.SphereGeometry(0.3, 20, 14), mat('#fbe9c8'), 0, 1.12, 0.36, { scale: [1.25, 0.8, 0.6], outline: false })
    for (const [x, r] of [[-0.18, 0.25], [0, 0], [0.18, -0.25]]) add(g, new THREE.BoxGeometry(0.07, 0.2, 0.3), dark, x, 1.8 - Math.abs(x) * 0.25, 0.12, { rot: [0.5, 0, r], outline: false })
    for (const s of [-1, 1]) for (const y of [0.4, 0.62]) add(g, new THREE.BoxGeometry(0.2, 0.06, 0.4), dark, s * 0.44, y, 0, { rot: [0, 0, s * 0.3], outline: false })
    for (const x of [-0.42, 0.42]) add(g, new THREE.SphereGeometry(0.15, 12, 10), orange, x, 0.62, 0.3)
    for (const x of [-0.24, 0.24]) add(g, new THREE.SphereGeometry(0.17, 12, 10), orange, x, 0.1, 0.12, { scale: [1, 0.6, 1.3] })
    add(g, new THREE.TorusGeometry(0.3, 0.06, 8, 16, Math.PI), orange, 0.5, 0.45, -0.3, { rot: [0, 0.6, -0.6] })
    return { face: [0, 1.3, 0.58, 0.74], h: 1.9 }
  },
}

export function makeCharacter(id) {
  const group = new THREE.Group()
  const body = new THREE.Group()
  group.add(body)
  const info = BUILD[id](body)
  const [fx, fy, fz, fs] = info.face
  const face = makeFace(fs)
  face.mesh.position.set(fx, fy, fz + 0.012)
  if (info.faceTilt) face.mesh.rotation.x = info.faceTilt
  body.add(face.mesh)

  const ch = {
    id, group, body, height: info.h, mood: 'neutral', blinkT: 2 + Math.random() * 2, bobT: Math.random() * 6, bob: true,
    setMood(m) {
      ch.mood = m
      drawFace(face.ctx, m)
      face.tex.needsUpdate = true
    },
    update(dt) {
      ch.bobT += dt
      if (ch.bob) {
        const s = Math.sin(ch.bobT * 2.4) * 0.025
        body.scale.set(1 - s, 1 + s, 1 - s)
      }
      ch.blinkT -= dt
      if (ch.blinkT < 0) {
        const closing = ch.blinkT > -0.12
        if (['neutral', 'sad', 'angry', 'shy', 'tiger'].includes(ch.mood)) {
          drawFace(face.ctx, ch.mood, { blink: closing })
          face.tex.needsUpdate = true
        }
        if (!closing) ch.blinkT = 2.2 + Math.random() * 2.5
      }
    },
  }
  ch.setMood(id === 'tiger' ? 'tiger' : 'neutral')
  return ch
}
