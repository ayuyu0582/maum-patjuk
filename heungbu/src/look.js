// 그림 느낌: 수채화풍 재질, 진한 윤곽선(부풀린 복제의 뒷면만), 화면 색 보정
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

export const INK = 0x3a2a1c

// 종이 결 + 물 번짐 무늬. 게임을 열 때 한 번 그려요.
let wash
export function washTexture() {
  if (wash) return wash
  const S = 256, c = document.createElement('canvas')
  c.width = c.height = S
  const x = c.getContext('2d')
  x.fillStyle = '#fff'
  x.fillRect(0, 0, S, S)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  // 번짐: 크고 흐린 얼룩을 가장자리가 이어지게 찍어요
  for (let i = 0; i < 46; i++) {
    const r = 18 + rnd() * 52, px = rnd() * S, py = rnd() * S
    const dark = rnd() < 0.62
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const g = x.createRadialGradient(px + ox, py + oy, r * 0.25, px + ox, py + oy, r)
      const a = 0.08 + rnd() * 0.1
      g.addColorStop(0, dark ? `rgba(120,96,70,${a})` : `rgba(255,255,255,${a * 2})`)
      g.addColorStop(0.82, dark ? `rgba(120,96,70,${a * 1.5})` : `rgba(255,255,255,${a})`)
      g.addColorStop(1, 'rgba(255,255,255,0)')
      x.fillStyle = g
      x.beginPath(); x.arc(px + ox, py + oy, r, 0, 7); x.fill()
    }
  }
  // 종이 결
  const d = x.getImageData(0, 0, S, S)
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (rnd() - 0.5) * 22
    d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n
  }
  x.putImageData(d, 0, 0)
  wash = new THREE.CanvasTexture(c)
  wash.wrapS = wash.wrapT = THREE.RepeatWrapping
  wash.colorSpace = THREE.SRGBColorSpace
  wash.anisotropy = 4
  return wash
}

export function mat(color, opt = {}) {
  return new THREE.MeshLambertMaterial({ color, map: washTexture(), ...opt })
}

// 윤곽선: 법선 쪽으로 부풀린 복제를 뒷면만 그려요
const hullMats = new Map()
function hullMat(t) {
  const k = t.toFixed(4)
  if (hullMats.has(k)) return hullMats.get(k)
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${t.toFixed(4)};`)
  }
  m.customProgramCacheKey = () => 'hull' + k
  hullMats.set(k, m)
  return m
}
const hullGeos = new WeakMap()
function hullGeo(geo) {
  if (hullGeos.has(geo)) return hullGeos.get(geo)
  let g = geo.clone()
  g.deleteAttribute('uv'); g.deleteAttribute('normal')
  g = mergeVertices(g, 1e-4)
  g.computeVertexNormals()
  hullGeos.set(geo, g)
  return g
}
export function outline(mesh, t = 0.022) {
  t *= 1.7 // 윤곽선을 진하게
  const s = Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z) || 1
  const h = mesh.isInstancedMesh
    ? new THREE.InstancedMesh(hullGeo(mesh.geometry), hullMat(t), mesh.count)
    : new THREE.Mesh(hullGeo(mesh.geometry), hullMat(t / s))
  if (mesh.isInstancedMesh) { h.instanceMatrix = mesh.instanceMatrix } 
  h.userData.hull = true
  h.raycast = () => {}
  mesh.add(h)
  return mesh
}

// 물체 하나 만들기: 재질 + 윤곽선 + 그림자
export function part(geo, color, { line = 0.022, cast = true, receive = true, opt } = {}) {
  const m = new THREE.Mesh(geo, color.isMaterial ? color : mat(color, opt))
  m.castShadow = cast; m.receiveShadow = receive
  if (line) outline(m, line)
  return m
}

// 화면 전체 색 보정: 따뜻한 빛, 그늘은 살짝 보랏빛, 종이 결, 가장자리 어둡게
export const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uRes; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, 1.12);                                   // 색을 조금 진하게
      c *= mix(vec3(0.93,0.92,1.02), vec3(1.06,1.01,0.93), smoothstep(0.15,0.85,l)); // 그늘은 차게, 빛은 따뜻하게
      vec2 px = vUv * uRes;
      float paper = noise(px*0.55)*0.6 + noise(px*0.13)*0.4;
      c *= 0.955 + paper*0.075;                                    // 종이 결
      vec2 q = vUv - 0.5; c *= 1.0 - dot(q,q)*0.28;               // 가장자리
      gl_FragColor = vec4(c, 1.0);
    }`,
}
