// 눈금 저울: 눈금판 그림(문제 칸과 3D 저울이 같이 써요)과 3D 저울
import * as THREE from 'three'
import { part, INK } from './look.js'
import { DIALS, dialLabel } from './data.js'

const INK_CSS = '#3a2a1c'
const FONT = "'Gothic A1', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif"

// grams 가 null 이면 바늘 없이 그려요. hint 가 있으면 큰 눈금부터 바늘까지 노랗게 칠해요.
export function drawDial(ctx, S, dialKey, grams = null, { hint = false, target = 0 } = {}) {
  const d = DIALS[dialKey], c = S / 2, R = S * 0.47
  const pt = (g, r) => { const a = (g / d.max) * Math.PI * 2; return [c + Math.sin(a) * r, c - Math.cos(a) * r] }
  ctx.clearRect(0, 0, S, S)
  ctx.lineCap = 'round'
  ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill()
  ctx.lineWidth = S * 0.028; ctx.strokeStyle = INK_CSS; ctx.stroke()
  if (hint) {
    const from = Math.floor(target / d.major) * d.major
    const a0 = (from / d.max) * Math.PI * 2 - Math.PI / 2, a1 = (target / d.max) * Math.PI * 2 - Math.PI / 2
    ctx.beginPath(); ctx.arc(c, c, R * 0.86, a0, a1 + 0.0001)
    ctx.lineWidth = R * 0.2; ctx.strokeStyle = 'rgba(255,205,60,0.75)'; ctx.lineCap = 'butt'; ctx.stroke(); ctx.lineCap = 'round'
  }
  for (let g = 0; g < d.max; g += d.minor) {
    const big = g % d.major === 0
    const [x0, y0] = pt(g, R * 0.94), [x1, y1] = pt(g, R * (big ? 0.76 : 0.84))
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1)
    ctx.lineWidth = S * (big ? 0.016 : 0.008); ctx.strokeStyle = INK_CSS; ctx.stroke()
  }
  ctx.fillStyle = INK_CSS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  for (let g = 0; g < d.max; g += d.major) {
    const t = dialLabel(g)
    ctx.font = `800 ${S * (t.length > 4 ? 0.062 : 0.08)}px ${FONT}`
    const [x, y] = pt(g, R * (t.length > 4 ? 0.5 : 0.56))
    ctx.fillText(t, x, y)
  }
  if (grams != null) {
    const [x, y] = pt(grams, R * 0.8), [bx, by] = pt(grams + d.max / 2, R * 0.14)
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(x, y)
    ctx.lineWidth = S * 0.022; ctx.strokeStyle = '#d8452e'; ctx.stroke()
  }
  ctx.beginPath(); ctx.arc(c, c, S * 0.035, 0, 7); ctx.fillStyle = INK_CSS; ctx.fill()
}

export function makeScale() {
  const g = new THREE.Group()
  const body = part(new THREE.BoxGeometry(0.66, 0.62, 0.38), 0xb9573f)
  body.position.y = 0.36
  const foot = part(new THREE.BoxGeometry(0.76, 0.08, 0.46), 0x7c4a33)
  foot.position.y = 0.04
  const neck = part(new THREE.CylinderGeometry(0.06, 0.08, 0.12, 12), 0x7c4a33)
  neck.position.y = 0.72
  const pan = part(new THREE.CylinderGeometry(0.4, 0.33, 0.07, 28), 0xe0ab45)
  pan.position.y = 0.8

  const cv = document.createElement('canvas')
  cv.width = cv.height = 512
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.265, 40), new THREE.MeshBasicMaterial({ map: tex, transparent: true }))
  face.position.set(0, 0.37, 0.192)

  const needle = new THREE.Group()
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.008), new THREE.MeshBasicMaterial({ color: 0xd8452e }))
  bar.position.y = 0.085
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), new THREE.MeshBasicMaterial({ color: INK }))
  hub.position.z = 0.006
  needle.add(bar, hub)
  needle.position.set(0, 0.37, 0.2)
  g.add(foot, body, neck, pan, face, needle)

  let key = null
  return {
    group: g,
    panTop: 0.835,
    setDial(k) {
      if (k === key) return
      key = k
      drawDial(cv.getContext('2d'), 512, k)
      tex.needsUpdate = true
    },
    setGrams(v) { needle.rotation.z = -(v / DIALS[key].max) * Math.PI * 2 },
    pan,
  }
}
