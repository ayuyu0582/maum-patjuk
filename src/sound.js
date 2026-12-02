// 효과음은 파일 없이 코드로 만들어요.
let ctx = null
let on = localStorage.getItem('patjuk.sound') !== 'off'

export const soundOn = () => on
export function setSound(v) {
  on = v
  localStorage.setItem('patjuk.sound', v ? 'on' : 'off')
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.12, when = 0, slide = 0) {
  if (!on) return
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    const t = ctx.currentTime + when
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + dur + 0.02)
  } catch {
    /* 소리를 못 내는 기기는 조용히 넘어가요 */
  }
}

export const sfx = {
  tap: () => tone(520, 0.07, 'triangle', 0.08),
  pick: () => tone(660, 0.09, 'triangle', 0.1),
  unpick: () => tone(330, 0.09, 'triangle', 0.08),
  knock: () => { tone(180, 0.08, 'square', 0.1); tone(180, 0.08, 'square', 0.1, 0.18) },
  hop: () => tone(300, 0.1, 'sine', 0.08, 0, 200),
  bubble: () => tone(140 + Math.random() * 120, 0.09, 'sine', 0.07, 0, 90),
  star: (i = 0) => tone(784 + i * 110, 0.16, 'triangle', 0.12),
  serve: () => { tone(523, 0.1, 'triangle', 0.1); tone(659, 0.1, 'triangle', 0.1, 0.1); tone(784, 0.18, 'triangle', 0.1, 0.2) },
  roar: () => { tone(110, 0.6, 'sawtooth', 0.12, 0, -50); tone(82, 0.7, 'sawtooth', 0.1, 0.05, -30) },
  hit: () => { tone(220, 0.12, 'square', 0.1, 0, -120); tone(880, 0.08, 'triangle', 0.08, 0.04) },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.14)),
}
