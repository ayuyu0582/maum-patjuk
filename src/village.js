// 마을 구경: 손님들이 사는 팥죽 마을을 둘러봐요. 끌면 돌아가고, 주민을 누르면 가까이 가요.
import * as THREE from 'three'
import { makeCharacter } from './chibi.js'
import { VILLAGE } from './data.js'

const R = 6.2 // 주민들이 둘러선 동그라미 크기
const std = (color, rough = 0.9) => new THREE.MeshStandardMaterial({ color, roughness: rough })

export function createVillage(renderer, canvas) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#bfe3f7')
  scene.fog = new THREE.Fog('#d9eef9', 22, 46)
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80)
  scene.add(new THREE.HemisphereLight('#fff6e0', '#8fae6a', 1.1))
  const sun = new THREE.DirectionalLight('#fff0cc', 1.8)
  sun.position.set(-8, 14, 9)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 })
  sun.shadow.bias = -0.002
  scene.add(sun)

  const put = (geo, m, x, y, z, parent = scene, shadow = true) => {
    const mesh = new THREE.Mesh(geo, m)
    mesh.position.set(x, y, z)
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  const flat = (geo, m, y, x = 0, z = 0) => { const p = put(geo, m, x, y, z, scene, false); p.rotation.x = -Math.PI / 2; return p }
  flat(new THREE.CircleGeometry(40, 48), std('#9ccb7a'), 0)
  flat(new THREE.RingGeometry(R - 1.1, R + 1.1, 48), std('#e3c990'), 0.01)
  flat(new THREE.CircleGeometry(3.4, 36), std('#e9d3a0'), 0.012)

  // 먼 산과 나무
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3
    const h = put(new THREE.SphereGeometry(7 + (i % 3) * 2, 20, 12), std(i % 2 ? '#86b97a' : '#a2cf92'), Math.cos(a) * 30, -2.5, Math.sin(a) * 30, scene, false)
    h.scale.y = 0.75
  }
  const tree = (x, z, s = 1, fruit = null) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.scale.setScalar(s)
    put(new THREE.CylinderGeometry(0.16, 0.22, 1.3, 8), std('#7a5232'), 0, 0.65, 0, g)
    for (const [dx, dy, dz, r] of [[0, 1.9, 0, 0.9], [-0.6, 1.5, 0.2, 0.6], [0.6, 1.55, -0.1, 0.65]]) put(new THREE.SphereGeometry(r, 14, 10), std('#6fa860'), dx, dy, dz, g)
    if (fruit) for (let i = 0; i < 6; i++) put(new THREE.SphereGeometry(0.11, 8, 6), std(fruit), Math.cos(i * 1.1) * 0.8, 1.4 + (i % 3) * 0.3, Math.sin(i * 1.1) * 0.8, g)
    scene.add(g)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.15
    tree(Math.cos(a) * (11.5 + (i % 3)), Math.sin(a) * (11.5 + (i % 3)), 1 + (i % 4) * 0.15, i % 4 === 0 ? '#f0862c' : null)
  }

  // 초가집 짓기
  const hut = (x, z, s, rot = 0, wall = '#f3e6c8') => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.rotation.y = rot
    g.scale.setScalar(s)
    put(new THREE.BoxGeometry(2.6, 1.4, 1.9), std(wall), 0, 0.7, 0, g)
    const roof = put(new THREE.SphereGeometry(1.95, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#d9b55e', 1), 0, 1.25, 0, g)
    roof.scale.set(1, 0.62, 0.82)
    put(new THREE.BoxGeometry(0.6, 0.95, 0.06), std('#7c5230'), 0, 0.48, 0.96, g)
    put(new THREE.BoxGeometry(0.55, 0.45, 0.06), std('#fff8e0'), -0.8, 0.85, 0.96, g)
    scene.add(g)
    return g
  }
  hut(0, -1.0, 1.25) // 할머니네 집
  const pot = put(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std('#2b2a2c', 0.5), 1.9, 0.42, 1.0)
  pot.scale.y = 0.8
  flat(new THREE.CircleGeometry(0.4, 20), std('#6e2428', 0.5), 0.43, 1.9, 1.0)

  // 주민과 자리
  const PROPS = {
    bam: (g) => { // 밤나무
      put(new THREE.CylinderGeometry(0.2, 0.28, 1.6, 8), std('#7a5232'), -1.2, 0.8, -0.6, g)
      for (const [dx, dy, r] of [[0, 2.3, 1.1], [-0.7, 1.9, 0.7], [0.7, 1.9, 0.7]]) put(new THREE.SphereGeometry(r, 14, 10), std('#5f9a52'), -1.2 + dx, dy, -0.6, g)
      for (let i = 0; i < 5; i++) put(new THREE.SphereGeometry(0.13, 8, 6), std('#8f4f25'), -1.2 + Math.cos(i * 1.3) * 0.9, 1.7 + (i % 2) * 0.5, -0.6 + Math.sin(i * 1.3) * 0.6, g)
    },
    jara: (g) => { // 연못
      const w = put(new THREE.CircleGeometry(1.5, 28), new THREE.MeshStandardMaterial({ color: '#6fb6de', roughness: 0.2 }), 0.2, 0.03, -1.1, g, false)
      w.rotation.x = -Math.PI / 2
      for (let i = 0; i < 6; i++) put(new THREE.CylinderGeometry(0.02, 0.03, 0.9, 5), std('#5f8a4a'), 1.2 + (i % 3) * 0.14, 0.45, -1.6 + i * 0.12, g)
      for (const [x, z] of [[-0.3, -1.4], [0.6, -0.8]]) { const l = put(new THREE.CircleGeometry(0.28, 14), std('#7fbf6a'), x, 0.05, z, g, false); l.rotation.x = -Math.PI / 2 }
    },
    ttong: (g) => { // 울타리와 볏짚
      for (let i = 0; i < 5; i++) put(new THREE.BoxGeometry(0.1, 0.8, 0.1), std('#8a5e38'), -1.2 + i * 0.6, 0.4, -1.0, g)
      put(new THREE.BoxGeometry(2.6, 0.08, 0.08), std('#8a5e38'), 0, 0.6, -1.0, g)
      const hay = put(new THREE.SphereGeometry(0.6, 14, 10), std('#dcb964', 1), 1.2, 0.35, -0.2, g)
      hay.scale.y = 0.75
    },
    songgot: (g) => { // 대장간 화덕과 모루
      put(new THREE.BoxGeometry(1.1, 0.9, 0.9), std('#8f8a82'), -1.0, 0.45, -0.9, g)
      put(new THREE.BoxGeometry(0.5, 0.25, 0.5), new THREE.MeshBasicMaterial({ color: '#ff8a3a' }), -1.0, 0.92, -0.9, g, false)
      put(new THREE.BoxGeometry(0.7, 0.22, 0.3), std('#4a4a50', 0.4), 0.9, 0.62, -0.7, g)
      put(new THREE.CylinderGeometry(0.16, 0.22, 0.5, 10), std('#7a5232'), 0.9, 0.25, -0.7, g)
    },
    jeolgu: (g) => { const h = hut(0, 0, 0.7); scene.remove(h); h.position.set(-0.3, 0, -1.6); g.add(h) },
    mat: (g) => { put(new THREE.BoxGeometry(2.6, 0.05, 1.8), std('#dcb964', 1), 0, 0.03, -0.9, g, false) },
    jige: (g) => { // 헛간과 장작
      put(new THREE.BoxGeometry(2.0, 1.2, 0.12), std('#a0703f'), 0, 0.6, -1.5, g)
      const r = put(new THREE.BoxGeometry(2.3, 0.1, 1.3), std('#d9b55e', 1), 0, 1.3, -1.0, g)
      r.rotation.x = 0.25
      for (let i = 0; i < 5; i++) { const l = put(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8), std(i % 2 ? '#8a5e38' : '#a0703f'), 1.2, 0.1 + Math.floor(i / 3) * 0.19, -0.9 + (i % 3) * 0.22, g); l.rotation.z = Math.PI / 2 }
    },
  }
  const residents = VILLAGE.map((v, i) => {
    const a = (i / VILLAGE.length) * Math.PI * 2 + Math.PI / 2 + 0.45
    const pos = new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R)
    const g = new THREE.Group()
    g.position.copy(pos)
    g.rotation.y = Math.atan2(pos.x, pos.z) // 바깥(카메라 쪽)을 보게
    scene.add(g)
    PROPS[v.id](g)
    const ch = makeCharacter(v.id)
    g.add(ch.group)
    ch.group.traverse((o) => { o.userData.resident = i })
    return { ...v, ch, pos, dir: pos.clone().normalize() }
  })

  // 카메라: 전체 보기(둘레를 돎) ↔ 주민 가까이
  let angle = 0.9, focus = -1, clock = 0
  const cur = { pos: new THREE.Vector3(0, 9, 17), look: new THREE.Vector3(0, 1, 0) }
  const want = () => {
    if (focus < 0) return [new THREE.Vector3(Math.sin(angle) * 16.5, 8.5, Math.cos(angle) * 16.5), new THREE.Vector3(0, 0.8, 0)]
    const r = residents[focus]
    const narrow = camera.aspect < 0.85
    return [r.pos.clone().addScaledVector(r.dir, narrow ? 6.2 : 4.6).setY(narrow ? 2.6 : 2.0), r.pos.clone().setY(narrow ? 0.1 : 0.55)]
  }

  const ray = new THREE.Raycaster()
  let down = null, onPick = () => {}, active = false
  canvas.addEventListener('pointerdown', (e) => { if (active) down = { x: e.clientX, y: e.clientY, a: angle, moved: false } })
  window.addEventListener('pointermove', (e) => {
    if (!down) return
    if (Math.abs(e.clientX - down.x) > 6) down.moved = true
    if (focus < 0) angle = down.a - (e.clientX - down.x) * 0.008
  })
  window.addEventListener('pointerup', (e) => {
    if (!down) return
    const tap = !down.moved
    down = null
    if (!tap || !active) return
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera)
    const hit = ray.intersectObjects(residents.map((r) => r.ch.group), true)[0]
    let o = hit?.object
    while (o && o.userData.resident == null) o = o.parent
    if (o) onPick(o.userData.resident)
  })

  return {
    residents,
    setActive(v) { active = v; if (v) { focus = -1; const [p, l] = want(); cur.pos.copy(p); cur.look.copy(l) } },
    setStamps(stamps) { for (const r of residents) r.ch.setMood((stamps[r.id] || 0) >= 3 ? 'happy' : r.id === 'songgot' ? 'angry' : r.id === 'jeolgu' ? 'scared' : r.id === 'ttong' ? 'shy' : 'sad') },
    focus(i) { focus = i },
    turn(d) { angle += d },
    onPick(fn) { onPick = fn },
    update(dt) {
      clock += dt
      camera.aspect = window.innerWidth / window.innerHeight
      camera.fov = camera.aspect < 0.85 ? 62 : 46
      camera.updateProjectionMatrix()
      if (focus < 0 && !down) angle += dt * 0.04
      const [p, l] = want()
      const k = 1 - Math.exp(-dt * 3)
      cur.pos.lerp(p, k)
      cur.look.lerp(l, k)
      camera.position.copy(cur.pos)
      camera.lookAt(cur.look)
      for (const r of residents) r.ch.update(dt)
      renderer.render(scene, camera)
    },
  }
}
