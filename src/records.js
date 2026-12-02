// 학생 이름, 이 기기의 기록, 서버로 보내기(인터넷이 없으면 모아 뒀다가 나중에).
import { rpc, hasServer } from './api.js'

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* 저장 공간이 없으면 넘어가요 */ } }

export { hasServer }
export const getPlayer = () => read('patjuk.player', null)
export const setPlayer = (p) => (p ? write('patjuk.player', p) : localStorage.removeItem('patjuk.player'))
export const playerKey = (p) => `${p.grade}-${p.class}-${p.num}-${p.name}`
export const playerLabel = (p) => `${p.grade}학년 ${p.class}반 ${p.num}번 ${p.name}`
export const maskName = (n) => n.slice(0, 1) + '○'.repeat(Math.max(1, [...n].length - 1))

export function checkPlayer(p) {
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi
  const name = String(p.name || '').trim()
  if (!int(p.grade, 1, 6)) return '학년을 골라요.'
  if (!int(p.class, 1, 30)) return '반을 1~30 사이 숫자로 적어요.'
  if (!int(p.num, 1, 60)) return '번호를 1~60 사이 숫자로 적어요.'
  if ([...name].length < 1 || [...name].length > 10) return '이름을 1~10자로 적어요.'
  return null
}

export const localRecords = () => read('patjuk.records', [])
export const myRecords = (p) => localRecords().filter((r) => r.key === playerKey(p))
export const myBest = (p) => myRecords(p).reduce((m, r) => Math.max(m, r.stars), 0)
export const clearLocal = () => { write('patjuk.records', []); write('patjuk.queue', []) }

// 손님마다 가장 높았던 별 (마을 구경에서 써요)
export const getStamps = () => read('patjuk.stamps', {})
export function addStamp(id, stars) {
  const s = getStamps()
  if ((s[id] || 0) < stars) { s[id] = stars; write('patjuk.stamps', s) }
}

let flushing = false
export async function flush() {
  if (!hasServer || flushing) return
  flushing = true
  try {
    let q = read('patjuk.queue', [])
    while (q.length) {
      const r = q[0]
      const res = await rpc('patjuk_save', { p_grade: r.grade, p_class: r.class, p_num: r.num, p_name: r.name, p_stars: r.stars, p_detail: r.detail })
      if (!res.ok && res.error !== 'BAD_INPUT' && res.error !== 'FULL') break
      q = read('patjuk.queue', []).slice(1)
      write('patjuk.queue', q)
    }
  } catch { /* 인터넷이 돌아오면 다시 보내요 */ }
  flushing = false
}
export const pendingCount = () => read('patjuk.queue', []).length

export function addRecord(p, stars, detail) {
  const rec = { key: playerKey(p), ...p, stars, detail, at: Date.now() }
  write('patjuk.records', [...localRecords(), rec].slice(-300))
  if (hasServer) { write('patjuk.queue', [...read('patjuk.queue', []), rec].slice(-100)); flush() }
}

// 교사용: 이 기기 기록을 학생별 가장 높은 별로 묶기
export function localRank() {
  const by = {}
  for (const r of localRecords()) {
    const t = (by[r.key] ||= { grade: r.grade, class: r.class, num: r.num, name: r.name, best: 0, plays: 0, last_at: 0 })
    t.best = Math.max(t.best, r.stars); t.plays++; t.last_at = Math.max(t.last_at, r.at)
  }
  return Object.values(by).sort((a, b) => b.best - a.best || a.last_at - b.last_at)
}
export const teacher = (pin, action) => rpc('patjuk_teacher', { p_pin: pin, p_action: action })

export const aiOn = () => localStorage.getItem('patjuk.ai') !== 'off'
export const setAi = (v) => localStorage.setItem('patjuk.ai', v ? 'on' : 'off')

window.addEventListener('online', flush)
