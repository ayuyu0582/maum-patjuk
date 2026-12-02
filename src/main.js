import '@fontsource/jua/korean-400.css'
import '@fontsource/jua/latin-400.css'
import './style.css'
import { createWorld } from './scene.js'
import { sfx, soundOn, setSound } from './sound.js'
import { createVillage } from './village.js'
import * as rec from './records.js'
import { errorText } from './api.js'
import {
  VILLAGE, FEELINGS, TOPPINGS, VISITORS, INTRO, STAR_RULES, TIGER_ENTER, CREDITS, MAX_TOPPINGS, scoreBowl, endingFor,
} from './data.js'

const ui = document.getElementById('ui')
const canvas = document.getElementById('gl')
const world = createWorld(canvas)
const village = createVillage(world.renderer, canvas)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// 아주 작은 화면 만들기 도구
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
    else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v)
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid))
  return el
}
const btn = (label, onclick, cls = 'btn', attrs = {}) => h('button', { class: cls, type: 'button', onclick: () => { sfx.tap(); onclick() }, ...attrs }, label)
const stars = (n, max = 5) => h('span', { class: 'stars', 'aria-label': `별 ${n}개` }, '★'.repeat(n), h('i', {}, '★'.repeat(max - n)))
// *단서* 를 밑줄로
// 받침에 따라 은/는 고르기
const nun = (w) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '은' : '는')
const clue = (text) => text.split('*').map((s, i) => (i % 2 ? h('u', {}, s) : s))

const state = { screen: 'title', round: 0, results: [], pick: null, best: Number(localStorage.getItem('patjuk.best') || 0), player: rec.getPlayer(), aiDown: false }
window.__patjuk = { state, VISITORS }

const total = () => state.results.reduce((s, r) => s + r.stars, 0)

function hud() {
  if (state.screen === 'title' || state.screen === 'village') return null
  return h('div', { class: 'hud' },
    h('div', { class: 'chip' }, state.screen === 'finale' || state.screen === 'ending' ? '호랑이가 온 밤' : `손님 ${Math.min(state.round + 1, VISITORS.length)} / ${VISITORS.length}`),
    h('div', { class: 'chip gold' }, `★ ${total()}`),
    soundBtn(),
  )
}
function soundBtn() {
  return h('button', {
    class: 'chip tap', type: 'button', 'aria-pressed': String(soundOn()),
    onclick: (e) => { setSound(!soundOn()); e.currentTarget.textContent = soundOn() ? '소리 켬' : '소리 끔'; sfx.tap() },
  }, soundOn() ? '소리 켬' : '소리 끔')
}

function show(...nodes) {
  ui.replaceChildren(...[hud(), ...nodes].filter(Boolean))
}
const panel = (title, ...kids) => h('section', { class: 'panel' }, title && h('h2', {}, title), ...kids)
const bubble = (name, ...kids) => h('div', { class: 'bubble' }, h('b', {}, name), h('p', {}, ...kids))

// ── 첫 화면
function title() {
  state.screen = 'title'
  world.hidden = false
  village.setActive(false)
  world.hideAll()
  world.setMode('title')
  world.setTime(0)
  show(
    h('div', { class: 'title-veil' }),
    h('main', { class: 'title' },
      h('p', { class: 'kicker' }, '전래동화 「팥죽 할멈과 호랑이」'),
      h('h1', {}, '보글보글 마음 팥죽'),
      h('p', { class: 'lead' }, '손님 마음에 꼭 맞는 팥죽 한 그릇으로 할멈을 도와요'),
      btn('팥죽 쑤러 가기', () => (state.player || state.guest ? intro() : nameForm()), 'btn big'),
      h('p', { class: 'best' },
        state.player ? `${rec.playerLabel({ ...state.player, name: rec.maskName(state.player.name) })} · 가장 높은 별 ★ ${rec.myBest(state.player)}` : state.best > 0 ? `이 기기에서 가장 높은 별 ★ ${state.best}` : '',
        ' ', btn(state.player ? '이름 바꾸기' : '이름 적기', nameForm, 'link')),
      h('div', { class: 'title-links' },
        btn('마을 구경', openVillage, 'link'),
        btn('어떻게 놀아요?', () => sheet('어떻게 놀아요?', howTo()), 'link'),
        btn('사용한 자료', () => sheet('사용한 자료', h('ul', { class: 'plain' }, CREDITS.map((c) => h('li', {}, c)))), 'link'),
        btn('선생님', teacherGate, 'link'),
        soundBtn(),
      ),
    ),
  )
}
function howTo() {
  return h('div', {},
    h('ol', { class: 'plain' },
      h('li', {}, '손님 이야기를 듣고 어떤 마음인지 골라요.'),
      h('li', {}, `마음 고명을 ${MAX_TOPPINGS}가지까지 골라요. 밑줄 친 말이 단서예요.`),
      h('li', {}, '가마솥을 꾹 눌러 팥죽을 저어요.'),
      h('li', {}, '팥죽과 함께 건넬 한마디를 골라요.'),
    ),
    h('h3', {}, '별 다섯 개 받는 법'),
    h('ul', { class: 'plain' }, STAR_RULES.map((r) => h('li', {}, '★ ' + r))),
  )
}
function sheet(titleText, body) {
  const el = h('div', { class: 'sheet', role: 'dialog', 'aria-label': titleText },
    h('div', { class: 'sheet-card' }, h('h2', {}, titleText), body, btn('닫기', () => el.remove())))
  ui.append(el)
}

// ── 이름 적기
function nameForm() {
  const p = state.player || {}
  const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input)
  const grade = h('select', { name: 'grade' }, [1, 2, 3, 4, 5, 6].map((g) => h('option', { value: g, selected: p.grade === g }, `${g}학년`)))
  const cls = h('input', { name: 'class', type: 'number', inputmode: 'numeric', min: 1, max: 30, value: p.class || '' })
  const num = h('input', { name: 'num', type: 'number', inputmode: 'numeric', min: 1, max: 60, value: p.num || '' })
  const name = h('input', { name: 'name', type: 'text', maxlength: 10, autocomplete: 'off', value: p.name || '' })
  const msg = h('p', { class: 'hint warn', role: 'alert' })
  const el = h('div', { class: 'sheet', role: 'dialog', 'aria-label': '이름 적기' }, h('form', {
    class: 'sheet-card',
    onsubmit: (e) => {
      e.preventDefault()
      const next = { grade: +grade.value, class: +cls.value, num: +num.value, name: name.value.trim() }
      const bad = rec.checkPlayer(next)
      if (bad) { msg.textContent = bad; return }
      state.player = next
      state.guest = false
      rec.setPlayer(next)
      el.remove()
      intro()
    },
  },
  h('h2', {}, '누가 팥죽을 쑤나요?'),
  h('p', { class: 'hint' }, '내 별 기록을 남기려면 적어요. 순위는 선생님만 볼 수 있어요.'),
  h('div', { class: 'fields' }, field('학년', grade), field('반', cls), field('번호', num), field('이름', name)),
  msg,
  h('div', { class: 'row' },
    btn('이름 없이 놀기', () => { state.player = null; state.guest = true; rec.setPlayer(null); el.remove(); intro() }, 'btn ghost'),
    h('button', { class: 'btn', type: 'submit' }, '시작하기')),
  btn('닫기', () => el.remove(), 'link')))
  ui.append(el)
  cls.value ? name.focus() : grade.focus()
}

// ── 선생님 화면
function teacherGate() {
  if (!rec.hasServer) return teacherScreen(null, rec.localRank(), '서버 주소가 없어서 이 기기에 남은 기록만 보여 줘요.')
  const pin = h('input', { type: 'password', inputmode: 'numeric', maxlength: 12, autocomplete: 'off', 'aria-label': '교사 비밀번호' })
  const msg = h('p', { class: 'hint warn', role: 'alert' })
  const el = h('div', { class: 'sheet', role: 'dialog', 'aria-label': '선생님 확인' }, h('form', {
    class: 'sheet-card',
    onsubmit: async (e) => {
      e.preventDefault()
      msg.textContent = '확인하는 중…'
      try {
        const res = await rec.teacher(pin.value, 'list')
        if (!res.ok) { msg.textContent = errorText(res.error); return }
        el.remove()
        teacherScreen(pin.value, res.rows, '')
      } catch { msg.textContent = '인터넷이 안 돼서 이 기기 기록만 볼 수 있어요.'; setTimeout(() => { el.remove(); teacherScreen(null, rec.localRank(), '인터넷이 없어 이 기기에 남은 기록만 보여 줘요.') }, 1200) }
    },
  }, h('h2', {}, '선생님 확인'), h('p', { class: 'hint' }, '발명 탐구 실험실 교사 비밀번호를 적어요.'), pin, msg,
  h('div', { class: 'row' }, btn('닫기', () => el.remove(), 'btn ghost'), h('button', { class: 'btn', type: 'submit' }, '들어가기'))))
  ui.append(el)
  pin.focus()
}
function teacherScreen(pin, rows, note) {
  const ai = h('button', { class: 'chip tap', type: 'button', 'aria-pressed': String(rec.aiOn()), onclick: (e) => { rec.setAi(!rec.aiOn()); e.currentTarget.textContent = rec.aiOn() ? 'AI 한마디 켬' : 'AI 한마디 끔' } }, rec.aiOn() ? 'AI 한마디 켬' : 'AI 한마디 끔')
  const el = h('div', { class: 'sheet', role: 'dialog', 'aria-label': '선생님 화면' }, h('div', { class: 'sheet-card wide' },
    h('h2', {}, '별 순위'),
    note && h('p', { class: 'hint warn' }, note),
    rec.pendingCount() > 0 && h('p', { class: 'hint' }, `아직 서버로 못 보낸 기록 ${rec.pendingCount()}개가 이 기기에 있어요. 인터넷이 되면 저절로 보내요.`),
    rows.length
      ? h('div', { class: 'rank-wrap' }, h('table', { class: 'rank' },
        h('thead', {}, h('tr', {}, ['순위', '학년', '반', '번호', '이름', '가장 높은 별', '도전'].map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, rows.map((r, i) => h('tr', {}, [i + 1, r.grade, r.class, r.num, r.name, `★ ${r.best}`, `${r.plays}번`].map((t) => h('td', {}, String(t))))))))
      : h('p', { class: 'story' }, '아직 기록이 없어요.'),
    h('div', { class: 'row' }, ai,
      btn(pin ? '서버 기록 모두 지우기' : '이 기기 기록 지우기', async () => {
        if (!confirm(pin ? '모든 학생의 팥죽 기록을 서버에서 지울까요? 되돌릴 수 없어요.' : '이 기기에 남은 팥죽 기록을 지울까요?')) return
        if (pin) { try { await rec.teacher(pin, 'clear') } catch { alert('인터넷을 확인해요.'); return } }
        rec.clearLocal()
        el.remove()
        teacherScreen(pin, [], note)
      }, 'btn ghost'),
      btn('닫기', () => el.remove())),
  ))
  ui.append(el)
}

// ── 마을 구경
function openVillage() {
  state.screen = 'village'
  world.hidden = true
  const stamps = rec.getStamps()
  village.setStamps(stamps)
  village.setActive(true)
  let at = -1
  const go = (i) => {
    at = i
    village.focus(i)
    const done = VILLAGE.filter((v) => (stamps[v.id] || 0) >= 3).length
    const top = h('div', { class: 'hud' }, h('div', { class: 'chip' }, '팥죽 마을'), h('div', { class: 'chip gold' }, `마음 도장 ${done} / ${VILLAGE.length}`), btn('나가기', title, 'chip tap'))
    const nav = h('div', { class: 'row' },
      btn('◀ 이전', () => go((at + VILLAGE.length - (at < 0 ? 0 : 1)) % VILLAGE.length), 'btn ghost'),
      at >= 0 && btn('마을 전체 보기', () => go(-1), 'btn ghost'),
      btn('다음 ▶', () => go((at + 1) % VILLAGE.length), 'btn'))
    if (i < 0) return ui.replaceChildren(top, panel('팥죽 마을 구경', h('p', { class: 'hint' }, '화면을 옆으로 끌면 마을이 돌아가요. 만나고 싶은 친구를 눌러요.'), nav))
    const v = VILLAGE[i], who = VISITORS.find((x) => x.id === v.id), met = (stamps[v.id] || 0) >= 3
    ui.replaceChildren(top, bubble(`${who.name} · ${v.place}`, met ? v.met : v.unmet),
      panel(null, h('p', { class: 'hint' }, met ? [stars(stamps[v.id]), ' 마음 도장을 받았어요'] : '팥죽 가게에서 별 3개를 넘게 받으면 마음 도장을 찍어 줘요.'), nav))
  }
  village.onPick((i) => { sfx.hop(); go(i) })
  go(-1)
}

// ── 이야기 들머리
function intro(i = 0) {
  state.screen = 'intro'
  world.hidden = false
  village.setActive(false)
  state.round = 0
  state.results = []
  world.setMode('play')
  if (i === 1) sfx.knock()
  show(panel('옛날 옛적에',
    h('p', { class: 'story' }, INTRO[i]),
    h('div', { class: 'row' },
      i > 0 && btn('이전', () => intro(i - 1), 'btn ghost'),
      btn(i < INTRO.length - 1 ? '다음' : '첫 손님 맞이하기', () => (i < INTRO.length - 1 ? intro(i + 1) : arrive())),
    )))
}

// ── 한 그릇
async function arrive() {
  const v = VISITORS[state.round]
  state.screen = 'arrive'
  state.pick = { feeling: null, toppings: [], stirred: false, word: null }
  state.wordOrder = shuffle([0, 1, 2])
  state.feelOrder = shuffle(Object.keys(FEELINGS))
  world.clearBowl()
  world.setTime((state.round / VISITORS.length) * 0.8)
  show(h('p', { class: 'toast' }, '똑똑똑! 누가 왔어요.'))
  sfx.knock()
  await world.enter(v.id, FEELINGS[v.feeling] && moodOf(v.feeling))
  listen()
}
const moodOf = (f) => ({ lonely: 'sad', sad: 'sad', scared: 'scared', angry: 'angry', shy: 'shy' })[f]

function visitorBubble() {
  const v = VISITORS[state.round]
  return bubble(v.name, v.say, h('br'), h('span', { class: 'wish' }, clue(v.wish)))
}

function listen() {
  const v = VISITORS[state.round]
  state.screen = 'feel'
  show(visitorBubble(), panel(`${v.name}의 마음 살피기`,
    h('p', { class: 'hint' }, `${nun(v.name)} 지금 어떤 마음일까요?`),
    h('div', { class: 'grid feel' }, state.feelOrder.map((f) =>
      btn(FEELINGS[f].word, () => { state.pick.feeling = f; toppings() }, 'choice', { 'data-feel': f }))),
  ))
}

function toppings() {
  const v = VISITORS[state.round]
  state.screen = 'toppings'
  const p = state.pick
  const info = h('p', { class: 'hint', 'aria-live': 'polite' }, `마음 고명을 ${MAX_TOPPINGS}가지까지 골라요. 고명을 누르면 어떤 힘이 있는지 알려 줘요.`)
  const next = btn('가마솥으로', stir, 'btn', { disabled: true })
  const count = h('span', { class: 'count' }, `0 / ${MAX_TOPPINGS}`)
  const cards = TOPPINGS.map((t) => {
    const el = h('button', {
      class: 'top', type: 'button', 'data-top': t.id, 'aria-pressed': 'false',
      onclick: () => {
        const i = p.toppings.indexOf(t.id)
        if (i >= 0) { p.toppings.splice(i, 1); sfx.unpick() }
        else if (p.toppings.length < MAX_TOPPINGS) { p.toppings.push(t.id); sfx.pick() }
        else { info.textContent = `고명은 ${MAX_TOPPINGS}가지까지예요. 다른 것을 빼고 넣어요.`; return }
        el.setAttribute('aria-pressed', String(p.toppings.includes(t.id)))
        info.textContent = `${t.name}: ${t.desc}`
        count.textContent = `${p.toppings.length} / ${MAX_TOPPINGS}`
        next.disabled = p.toppings.length === 0
      },
    }, h('i', { style: `background:${t.color}` }), h('span', {}, t.name))
    return el
  })
  p.toppings = []
  show(visitorBubble(), panel(`${v.name}에게 줄 마음 고명`, info,
    h('div', { class: 'grid tops' }, cards),
    h('div', { class: 'row' }, btn('마음 다시 고르기', listen, 'btn ghost'), count, next)))
}

function stir() {
  state.screen = 'stir'
  let prog = 0, held = false, done = false, last = performance.now(), bub = 0
  const ring = h('div', { class: 'ring' }, h('span', {}, '꾹 누르고 있어요'))
  const press = h('button', { class: 'stir', type: 'button', 'aria-label': '가마솥 젓기. 누르고 있으면 저어져요' }, ring)
  const set = (v) => { held = v; world.setStir(v && !done) }
  press.addEventListener('pointerdown', (e) => { e.preventDefault(); set(true) })
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) press.addEventListener(ev, () => set(false))
  press.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); set(true) } })
  press.addEventListener('keyup', () => set(false))
  show(panel('팥죽을 저어요', h('p', { class: 'hint' }, '눌어붙지 않게 동그라미를 꾹 누르고 있어요.'), press))
  press.focus()
  const tick = (now) => {
    if (state.screen !== 'stir' || done) return
    const dt = (now - last) / 1000
    last = now
    if (held) {
      prog = Math.min(1, prog + dt / 2.4)
      bub -= dt
      if (bub < 0) { sfx.bubble(); bub = 0.22 }
    }
    ring.style.setProperty('--p', prog)
    ring.firstChild.textContent = prog >= 1 ? '다 끓었어요!' : held ? '보글보글…' : '꾹 누르고 있어요'
    if (prog >= 1) {
      done = true
      world.setStir(false)
      state.pick.stirred = true
      sfx.serve()
      setTimeout(word, 600)
      return
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

function word() {
  const v = VISITORS[state.round]
  state.screen = 'word'
  show(visitorBubble(), panel('팥죽과 함께 건넬 한마디',
    h('p', { class: 'hint' }, `${v.name}에게 어떤 말을 해 줄까요?`),
    h('div', { class: 'grid words' }, state.wordOrder.map((i) =>
      btn(`"${v.words[i]}"`, () => { state.pick.word = i; serve() }, 'choice', { 'data-word': i }))),
  ))
}

async function serve() {
  const v = VISITORS[state.round]
  state.screen = 'serve'
  const res = scoreBowl(v, state.pick)
  state.results[state.round] = { id: v.id, ...res }
  rec.addStamp(v.id, res.stars)
  show(h('p', { class: 'toast' }, `"${v.words[state.pick.word]}"`))
  await world.serve(state.pick.toppings)
  world.mood(v.id, 'surprised')
  await wait(500)
  const mood = res.stars >= 4 ? 'happy' : res.stars >= 3 ? 'neutral' : moodOf(v.feeling)
  world.mood(v.id, mood)
  if (res.stars >= 3) world.cheer(v.id)
  for (let i = 0; i < res.stars; i++) setTimeout(() => sfx.star(i), i * 140)
  const react = res.stars === 5
    ? '마음이 팥죽처럼 따뜻해졌어! 오늘 밤 내가 꼭 도울게.'
    : res.stars >= 3
      ? '고마워, 마음이 한결 나아졌어. 나도 도울게.'
      : '팥죽은 맛있었어. 그런데 내 마음은 아직 조금 그대로야…'
  const f = FEELINGS[v.feeling]
  const must = TOPPINGS.find((t) => t.id === v.must)
  const tips = [
    '팥죽을 끝까지 젓지 못했어요.',
    `${v.name}의 마음은 '${f.word}'였어요.`,
    `꼭 필요한 고명은 '${must.name}'이었어요.`,
    `'${f.word}' 마음에는 ${f.need}가 필요해요. 같은 묶음 고명만 골라요.`,
    `"${v.words[0]}"처럼 마음을 먼저 알아주는 말이 힘이 돼요.`,
  ]
  const last = state.round === VISITORS.length - 1
  const say = bubble(v.name, react)
  aiLine(v, say)
  show(say,
    panel(null,
      h('div', { class: 'result-head' }, stars(res.stars), h('span', {}, `${nun(v.name)} ${v.hide}에 숨었어요`)),
      h('ul', { class: 'checks' }, STAR_RULES.map((r, i) =>
        h('li', { class: res.checks[i] ? 'ok' : 'no' }, h('b', {}, res.checks[i] ? '★' : '☆'), h('span', {}, res.checks[i] ? r : h('em', {}, tips[i]))))),
      btn(last ? '밤이 되었어요' : '다음 손님', async () => {
        show()
        await world.leave(v.id)
        world.clearBowl()
        state.round++
        last ? finale() : arrive()
      }, 'btn', { id: 'next' }),
    ))
}

const AI_URL = import.meta.env.VITE_SUPABASE_URL ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/patjuk-ai` : ''
// AI 한마디: 고른 것의 번호만 보내요. 이름은 보내지 않아요. 안 되면 조용히 넘어가요.
async function aiLine(v, bubbleEl) {
  if (!rec.aiOn() || state.aiDown || !navigator.onLine || !AI_URL) return
  const round = state.round
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 12000)
  try {
    const res = await fetch(AI_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ visitor: v.id, feeling: state.pick.feeling, toppings: state.pick.toppings, word: state.pick.word }),
    })
    if (res.status === 404 || res.status === 503) state.aiDown = true
    const data = res.ok ? await res.json() : null
    if (data?.ok && state.round === round && bubbleEl.isConnected) bubbleEl.append(h('p', { class: 'ai' }, h('small', {}, 'AI 한마디'), data.text))
  } catch { /* 느리거나 끊기면 넘어가요 */ } finally { clearTimeout(timer) }
}

// ── 호랑이가 온 밤
async function finale() {
  state.screen = 'finale'
  world.setMode('finale')
  world.setTime(1)
  show(h('p', { class: 'toast' }, '밤이 깊었어요…'))
  await wait(1800)
  sfx.roar()
  await world.tigerEnter()
  step(-1)
}
function step(i) {
  const caption = (text, label, go) => show(panel(null, h('p', { class: 'story' }, text), btn(label, go, 'btn', { id: 'next' })))
  if (i < 0) return caption(TIGER_ENTER, '어떻게 될까?', () => act(0))
  if (i >= VISITORS.length) return ending()
}
async function act(i) {
  const v = VISITORS[i]
  const strong = state.results[i].stars >= 3
  show()
  sfx.hit()
  await world.helperAct(v.id, i, strong)
  show(panel(null,
    h('p', { class: 'story' }, strong ? v.strong : v.weak),
    h('p', { class: 'hint' }, stars(state.results[i].stars), ` ${v.name}의 힘`),
    btn(i < VISITORS.length - 1 ? '다음' : '호랑이는?', () => (i < VISITORS.length - 1 ? act(i + 1) : ending()), 'btn', { id: 'next' })))
}
async function ending() {
  state.screen = 'ending'
  const sum = total()
  const end = endingFor(sum)
  show()
  await world.tigerLeave(end.id === 'best' ? 2 : end.id === 'good' ? 1 : 0)
  sfx.fanfare()
  if (sum > state.best) { state.best = sum; localStorage.setItem('patjuk.best', String(sum)) }
  let mine = null
  if (state.player) {
    rec.addRecord(state.player, sum, state.results.map((r) => r.stars))
    mine = `${rec.maskName(state.player.name)}의 ${rec.myRecords(state.player).length}번째 도전 · 가장 높은 별 ★ ${rec.myBest(state.player)}`
  }
  show(h('div', { class: 'sheet' }, h('div', { class: 'sheet-card', 'data-ending': end.id },
    h('p', { class: 'kicker' }, `모은 별 ★ ${sum} / ${VISITORS.length * 5}`),
    h('h2', {}, end.title),
    h('p', { class: 'story' }, end.text),
    mine && h('p', { class: 'hint' }, mine),
    h('ul', { class: 'tally' }, VISITORS.map((v, i) => h('li', {}, h('span', {}, v.name), stars(state.results[i].stars)))),
    h('div', { class: 'row' }, btn('처음으로', title, 'btn ghost'), btn('마을 구경', openVillage, 'btn ghost'), btn('다시 도전하기', () => intro(2))),
  )))
}

// ── 돌리기
let last = performance.now()
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  world.update(dt)
  if (state.screen === 'village') village.update(dt)
  last = now
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
title()
document.getElementById('boot').remove()
rec.flush()

// 인터넷 없이도 열리게 파일을 기기에 담아 둬요 (배포된 화면에서만)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).then(() => navigator.serviceWorker.ready).then((reg) => {
    const urls = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin))
    reg.active?.postMessage({ type: 'cache', urls })
    window.__patjuk.offlineReady = true
  }).catch(() => {})
}
