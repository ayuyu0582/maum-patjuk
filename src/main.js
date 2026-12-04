import '@fontsource/gothic-a1/korean-500.css'
import '@fontsource/gothic-a1/korean-700.css'
import '@fontsource/gothic-a1/korean-900.css'
import '@fontsource/gothic-a1/latin-500.css'
import '@fontsource/gothic-a1/latin-800.css'
import QRCode from 'qrcode'
import './style.css'
import { createWorld } from './scene.js'
import { createVillage } from './village.js'
import * as rec from './records.js'
import { errorText } from './api.js'
import { sfx, soundOn, setSound } from './sound.js'
import {
  FAMILIES, FEELINGS, MAX_FEELINGS, LEVELS, TOPPINGS, MAX_TOPPINGS, WORD_TYPES, WORD_INFO, VISITORS, HALMONI, PROLOGUE,
  STAR_RULES, NIGHT, MAX_STARS, VILLAGE, AI_NOTES, CREDITS, feelOk, scoreBowl, endingFor,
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
// 선으로 그린 작은 그림
const ICONS = {
  village: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  how: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 17h.01',
  ai: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7M8 11h7',
  teacher: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z',
  soundOn: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  soundOff: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
}
function icon(name) {
  const el = h('span', { class: 'ico', 'aria-hidden': 'true' })
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>`
  return el
}
const tile = (label, name, onclick, attrs = {}) => h('button', { class: 'tile', type: 'button', onclick: () => { sfx.tap(); onclick() }, ...attrs }, icon(name), h('span', {}, label))
function soundTile() {
  const el = tile(soundOn() ? '소리 켬' : '소리 끔', soundOn() ? 'soundOn' : 'soundOff', () => {
    setSound(!soundOn())
    el.replaceChildren(icon(soundOn() ? 'soundOn' : 'soundOff'), h('span', {}, soundOn() ? '소리 켬' : '소리 끔'))
    el.setAttribute('aria-pressed', String(soundOn()))
  }, { 'aria-pressed': String(soundOn()) })
  return el
}
// 받침에 따라 조사 고르기
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b)
const nun = (w) => josa(w, '은', '는')
const iga = (w) => josa(w, '이', '가')
const wordsOf = (ids) => ids.map((f) => `'${FEELINGS[f].word}'`).join('와 ')

// 읽어 주기: 누를 때만 읽어요. 한국어 목소리가 없는 기기에서는 단추가 보이지 않아요.
const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
function speak(text) {
  if (!canSpeak) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/["“”()]/g, ''))
  u.lang = 'ko-KR'
  u.rate = 0.92
  speechSynthesis.speak(u)
}
const listenBtn = (text) => canSpeak && h('button', { class: 'listen', type: 'button', onclick: () => speak(text) }, '읽어 주기')

const state = {
  screen: 'title', round: 0, results: [], pick: null, player: rec.getPlayer(), aiDown: false,
  best: Number(localStorage.getItem('patjuk.best') || 0),
}
window.__patjuk = { state, VISITORS }
const total = () => state.results.reduce((s, r) => s + (r ? r.stars : 0), 0)

function hud() {
  if (state.screen === 'title' || state.screen === 'village') return null
  const where = state.screen === 'night' || state.screen === 'ending' ? '호랑이가 온 밤'
    : state.screen === 'prologue' || state.practice ? '이야기 들머리'
      : `손님 ${Math.min(state.round + 1, VISITORS.length)} / ${VISITORS.length}`
  return h('div', { class: 'hud' }, h('div', { class: 'chip' }, where), h('div', { class: 'chip gold' }, `★ ${total()}`), soundBtn())
}
function soundBtn() {
  return h('button', {
    class: 'chip tap', type: 'button', 'aria-pressed': String(soundOn()),
    onclick: (e) => { setSound(!soundOn()); e.currentTarget.textContent = soundOn() ? '소리 켬' : '소리 끔'; sfx.tap() },
  }, soundOn() ? '소리 켬' : '소리 끔')
}
// 대사(글자만)와 놀이 칸은 화면 아래에 한 묶음으로 놓아서 인물 얼굴을 가리지 않아요
function dock(nodes) {
  const inDock = (n) => n.classList && (n.classList.contains('bubble') || n.classList.contains('panel'))
  const docked = nodes.filter(inDock)
  return [...nodes.filter((n) => !inDock(n)), docked.length ? h('div', { class: 'dock' }, docked) : null].filter(Boolean)
}
function show(...nodes) {
  if (canSpeak) speechSynthesis.cancel()
  ui.replaceChildren(...dock([hud(), ...nodes].filter(Boolean)))
}
const panel = (title, ...kids) => h('section', { class: 'panel' }, title && h('h2', {}, title), ...kids)
const bubble = (name, text, ...more) => h('div', { class: 'bubble' }, h('div', { class: 'bubble-head' }, h('b', {}, name), listenBtn(text)), h('p', {}, text), ...more)
function sheet(titleText, body, wide) {
  const el = h('div', { class: 'sheet', role: 'dialog', 'aria-label': titleText },
    h('div', { class: 'sheet-card' + (wide ? ' wide' : '') }, h('h2', {}, titleText), body, btn('닫기', () => el.remove())))
  ui.append(el)
  return el
}
/** 한 장면을 보여 주고 「다음」을 누를 때까지 기다려요. */
function say(name, text, label = '다음') {
  return new Promise((done) => {
    const box = panel(null, !name && h('p', { class: 'story' }, text), !name && listenBtn(text), btn(label, done, 'btn', { id: 'next' }))
    if (name) box.classList.add('clear') // 대사만 있을 때는 흰 칸 없이 단추만
    show(name ? bubble(name, text) : null, box)
  })
}
/** 고르는 장면. 알맞은 것을 고를 때까지 다시 생각해 봐요. 반환: 한 번에 골랐는지 */
function choose(name, lead, ask, options) {
  const order = shuffle(options)
  let tries = 0
  return new Promise((done) => {
    const note = h('p', { class: 'hint note', 'aria-live': 'polite' })
    const row = h('div', { class: 'grid words' }, order.map((o) => {
      const el = btn(o.text, () => {
        tries++
        note.textContent = o.note
        if (o.ok) {
          sfx.star(2)
          row.replaceChildren(btn('다음', () => done(tries === 1), 'btn', { id: 'next' }))
        } else { sfx.unpick(); el.disabled = true }
      }, 'choice', { 'data-opt': o.ok ? 'ok' : 'no' })
      return el
    }))
    show(name && bubble(name, lead), panel(ask, note, row))
  })
}

// ── 첫 화면
async function title() {
  state.screen = 'title'
  state.practice = false
  world.hidden = false
  village.setActive(false)
  world.hideAll()
  world.setMode('title')
  world.setTime(0)
  const p = state.player
  const goal = h('p', { class: 'best' })
  show(
    h('div', { class: 'title-veil' }),
    h('main', { class: 'title' },
      h('p', { class: 'kicker' }, '옛이야기 「팥죽 할머니와 호랑이」'),
      h('h1', { 'data-text': '보글보글 마음 팥죽' }, '보글보글 마음 팥죽'),
      h('p', { class: 'lead' }, '손님 마음을 살펴 팥죽 한 그릇을 대접하고, 할머니 곁에 서요'),
      btn('팥죽 쑤러 가기', () => (state.player || state.guest ? prologue() : nameForm()), 'btn big'),
      h('p', { class: 'best' },
        p ? `${rec.playerLabel({ ...p, name: rec.maskName(p.name) })} · 내 가장 높은 별 ★ ${rec.myBest(p)}` : state.best > 0 ? `이 기기에서 가장 높은 별 ★ ${state.best}` : '',
        ' ', btn(p ? '이름 바꾸기' : '이름 적기', nameForm, 'link')),
      goal,
      h('nav', { class: 'tiles', 'aria-label': '더 보기' },
        tile('마을 구경', 'village', openVillage),
        tile('QR 코드', 'qr', showQr),
        tile('놀이 방법', 'how', () => sheet('어떻게 놀아요?', howTo())),
        tile('AI 안내', 'ai', () => sheet('AI는 이렇게 써요', h('ul', { class: 'plain' }, AI_NOTES.map((c) => h('li', {}, c))))),
        tile('사용한 자료', 'book', () => sheet('사용한 자료', h('ul', { class: 'plain' }, CREDITS.map((c) => h('li', {}, c))))),
        tile('선생님', 'teacher', teacherGate),
        soundTile(),
      ),
    ),
  )
  if (p) goal.textContent = classLine(await rec.classTotal(p), p)
}
// 순위 대신 반이 함께 채우는 목표 (100개씩)
function classLine(c, p) {
  if (!c) return ''
  const next = (Math.floor(c.total / 100) + 1) * 100
  return `${p.grade}학년 ${p.class}반이 함께 모은 별 ★ ${c.total} · 다음 목표 ★ ${next}까지 ${next - c.total}개`
}
// 이 화면 주소를 QR 코드로 크게 띄워요 (전자칠판에 띄우고 폰으로 찍어요)
async function showQr() {
  const url = location.origin + location.pathname
  const img = h('img', { class: 'qr', alt: `이 놀이 주소의 QR 코드: ${url}`, width: 320, height: 320 })
  sheet('QR 코드로 들어오기', h('div', { class: 'qr-box' },
    img, h('p', { class: 'story' }, '카메라로 찍으면 바로 열려요.'), h('p', { class: 'qr-url' }, url.replace(/^https?:\/\//, ''))))
  try { img.src = await QRCode.toDataURL(url, { errorCorrectionLevel: 'M', margin: 3, width: 800 }) } catch { img.replaceWith(h('p', { class: 'hint warn' }, 'QR 코드를 만들지 못했어요. 아래 주소를 적어 주세요.')) }
}
function howTo() {
  return h('div', {},
    h('ol', { class: 'plain' },
      h('li', {}, '손님의 표정, 몸짓, 말을 살펴봐요.'),
      h('li', {}, `어떤 마음인지 ${MAX_FEELINGS}개까지 고르고, 마음이 얼마나 큰지도 헤아려요.`),
      h('li', {}, `마음 고명을 ${MAX_TOPPINGS}가지까지 골라 팥죽을 저어요.`),
      h('li', {}, '팥죽과 함께 건넬 한마디를 고르거나 직접 써요.'),
      h('li', {}, '밤에 호랑이가 오면 할머니 곁에 서서 함께 말해요.'),
    ),
    h('p', { class: 'hint' }, '막히면 「생각 도우미」를 눌러요. 답이 아니라 생각할 거리를 알려 줘요.'),
    h('h3', {}, '별 다섯 개 받는 법'),
    h('ul', { class: 'plain' }, STAR_RULES.map((r) => h('li', {}, '★ ' + r))),
  )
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
      prologue()
    },
  },
  h('h2', {}, '누가 팥죽을 쑤나요?'),
  h('p', { class: 'hint' }, '적으면 내 별이 우리 반 별에 더해져요. 학생별 기록은 선생님만 볼 수 있어요.'),
  h('div', { class: 'fields' }, field('학년', grade), field('반', cls), field('번호', num), field('이름', name)),
  msg,
  h('div', { class: 'row' },
    btn('이름 없이 놀기', () => { state.player = null; state.guest = true; rec.setPlayer(null); el.remove(); prologue() }, 'btn ghost'),
    h('button', { class: 'btn', type: 'submit' }, '시작하기')),
  btn('닫기', () => el.remove(), 'link')))
  ui.append(el)
  cls.value ? name.focus() : grade.focus()
}

// ── 선생님 화면
function teacherGate() {
  if (!rec.hasServer) return teacherScreen(null, rec.localRows(), null, '서버 주소가 없어서 이 기기에 남은 기록만 보여 줘요.')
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
        const sum = await rec.teacher(pin.value, 'summary').catch(() => null)
        el.remove()
        teacherScreen(pin.value, res.rows, sum?.ok ? sum.cells : null, '')
      } catch {
        el.remove()
        teacherScreen(null, rec.localRows(), null, '인터넷이 없어 이 기기에 남은 기록만 보여 줘요.')
      }
    },
  }, h('h2', {}, '선생님 확인'), h('p', { class: 'hint' }, '발명 탐구 실험실 교사 비밀번호를 적어요.'), pin, msg,
  h('div', { class: 'row' }, btn('닫기', () => el.remove(), 'btn ghost'), h('button', { class: 'btn', type: 'submit' }, '들어가기'))))
  ui.append(el)
  pin.focus()
}
// 우리 반 마음 요약: 무엇을 어려워했는지 숫자로 정리해요 (AI를 쓰지 않아요)
function summaryView(cells) {
  if (!cells || !cells.length) return h('p', { class: 'hint' }, '요약은 새 기록이 서버에 쌓이면 보여요.')
  const who = [...VISITORS.map((v) => v.name), '호랑이 밤']
  const rule = (c) => (c.i < VISITORS.length ? STAR_RULES : NIGHT.rules)[c.j - 1]
  const hard = cells.filter((c) => !(c.i < VISITORS.length && c.j === 1)).sort((a, b) => a.rate - b.rate).slice(0, 3)
  const talk = {
    2: '표정·몸짓·말 가운데 무엇을 보고 그 마음을 골랐는지 이야기해 봐요.',
    3: '손님이 바란 것과 고명의 힘을 어떻게 이었는지 이야기해 봐요.',
    4: '같은 마음에는 어떤 도움이 필요한지 함께 정리해 봐요.',
    5: '충고·넘기기·내 이야기와 마음을 알아주는 말이 어떻게 다른지 이야기해 봐요.',
  }
  return h('div', { class: 'summary' },
    h('p', { class: 'hint' }, `기록 ${cells[0].n}판을 모아 본 결과예요. 우리 반이 어려워한 것 세 가지:`),
    h('ol', { class: 'plain' }, hard.map((c) => h('li', {},
      h('b', {}, `${who[c.i]} · ${rule(c)}`), ` (해낸 비율 ${Math.round(c.rate * 100)}%)`,
      c.i < VISITORS.length ? h('em', {}, ' ' + (talk[c.j] || '')) : h('em', {}, ' 곁에 서기·함께 말하기·잘못 짚어 주기를 역할놀이로 해 봐요.')))))
}
function teacherScreen(pin, rows, cells, note) {
  const toggle = (label, get, set) => h('button', {
    class: 'chip tap', type: 'button', 'aria-pressed': String(get()),
    onclick: (e) => { set(!get()); e.currentTarget.textContent = `${label} ${get() ? '켬' : '끔'}`; e.currentTarget.setAttribute('aria-pressed', String(get())) },
  }, `${label} ${get() ? '켬' : '끔'}`)
  const sum = rows.reduce((s, r) => s + r.best, 0)
  const el = h('div', { class: 'sheet', role: 'dialog', 'aria-label': '선생님 화면' }, h('div', { class: 'sheet-card wide' },
    h('h2', {}, '우리 반 기록'),
    note && h('p', { class: 'hint warn' }, note),
    rec.pendingCount() > 0 && h('p', { class: 'hint' }, `아직 서버로 못 보낸 기록 ${rec.pendingCount()}개가 이 기기에 있어요. 인터넷이 되면 저절로 보내요.`),
    rows.length > 0 && h('p', { class: 'story' }, `학생 ${rows.length}명이 함께 모은 별 ★ ${sum}`),
    h('h3', {}, '우리 반 마음 요약'),
    summaryView(cells),
    h('h3', {}, '학생별 기록 (번호 순)'),
    rows.length
      ? h('div', { class: 'rank-wrap' }, h('table', { class: 'rank' },
        h('thead', {}, h('tr', {}, ['학년', '반', '번호', '이름', '가장 높은 별', '도전'].map((t) => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, rows.map((r) => h('tr', {}, [r.grade, r.class, r.num, r.name, `★ ${r.best}`, `${r.plays}번`].map((t) => h('td', {}, String(t))))))))
      : h('p', { class: 'hint' }, '아직 기록이 없어요.'),
    h('div', { class: 'row' },
      toggle('AI 한마디', rec.aiOn, rec.setAi), toggle('직접 쓰기', rec.writeOn, rec.setWrite),
      btn(pin ? '서버 기록 모두 지우기' : '이 기기 기록 지우기', async () => {
        if (!confirm(pin ? '모든 학생의 팥죽 기록을 서버에서 지울까요? 되돌릴 수 없어요.' : '이 기기에 남은 팥죽 기록을 지울까요?')) return
        if (pin) { try { await rec.teacher(pin, 'clear') } catch { alert('인터넷을 확인해요.'); return } }
        rec.clearLocal()
        el.remove()
        teacherScreen(pin, [], null, note)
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
    const clear = (...kids) => { const el = panel(...kids); el.classList.add('clear'); return el }
    if (i < 0) return ui.replaceChildren(...dock([top, clear('팥죽 마을 구경', h('p', { class: 'hint' }, '화면을 옆으로 끌면 마을이 돌아가요. 만나고 싶은 친구를 눌러요.'), nav)]))
    const v = VILLAGE[i], who = VISITORS.find((x) => x.id === v.id), met = (stamps[v.id] || 0) >= 3
    ui.replaceChildren(...dock([top, bubble(`${who.name} · ${v.place}`, met ? v.met : v.unmet),
      clear(null, h('p', { class: 'hint' }, met ? [stars(stamps[v.id]), ' 마음 도장을 받았어요'] : '팥죽 가게에서 별 3개를 넘게 받으면 마음 도장을 찍어 줘요.'), nav)]))
  }
  village.onPick((i) => { sfx.hop(); go(i) })
  go(-1)
}

// ── 이야기 들머리: 호랑이가 찾아오고, 먼저 할머니 마음을 살펴요
async function prologue() {
  state.screen = 'prologue'
  state.round = 0
  state.results = []
  state.practice = true
  world.hidden = false
  village.setActive(false)
  world.hideAll()
  world.setMode('play')
  world.setTime(0)
  world.halmoni(true, 'neutral')
  for (const beat of PROLOGUE) {
    if (beat.act === 'enter') { show(); sfx.roar(); await world.tigerEnter(); world.halmoni(true, 'scared') }
    if (beat.who === 'halmoni') world.shake('halmoni', 0.05)
    await say(beat.who === 'narr' ? null : beat.who === 'tiger' ? '호랑이' : '할머니', beat.text)
    if (beat.act === 'leave') { show(); await world.tigerExit(); world.halmoni(true, 'sad') }
  }
  show()
  await world.halmoniTo('center')
  startPerson(HALMONI, { mood: 'scared', after: practiceWord })
}
function practiceWord() {
  word(state.ctx, async (type) => {
    world.mood('halmoni', type === 'empathy' ? 'happy' : 'neutral')
    await say('할머니', HALMONI.thanks, '첫 손님 맞이하기')
    show()
    await world.halmoniTo('side')
    state.practice = false
    arrive()
  })
}

// ── 마음 살피기 (손님, 할머니, 호랑이가 함께 써요)
function startPerson(who, { mood, after }) {
  state.ctx = { who, mood, after, seen: new Set(), feelings: [], level: 0, wordOrder: shuffle(WORD_TYPES), tries: 0 }
  state.feelOrder = shuffle(Object.keys(FEELINGS))
  observe()
}
const whoBubble = (who) => bubble(who.name, `${who.say} ${who.wish}`)
const hintBtn = (text) => {
  const out = h('p', { class: 'hint note', 'aria-live': 'polite' })
  return [btn('생각 도우미', () => { out.textContent = text }, 'link', { 'data-hint': '' }), out]
}

function observe() {
  const { who, seen } = state.ctx
  state.screen = 'observe'
  const next = btn('마음 헤아리기', feel, 'btn', { disabled: seen.size < 2, id: 'next' })
  const notes = h('ul', { class: 'clues', 'aria-live': 'polite' })
  const clues = [['face', '표정 살피기', who.face], ['body', '몸짓 살피기', who.body], ['talk', '말 다시 듣기', `"${who.wish}"`]]
  const draw = () => notes.replaceChildren(...clues.filter(([k]) => seen.has(k)).map(([, label, text]) => h('li', {}, h('b', {}, label.split(' ')[0]), ' ', text)))
  draw()
  show(whoBubble(who), panel(`${who.name} 살펴보기`,
    h('p', { class: 'hint' }, '두 가지 넘게 살펴본 다음 마음을 헤아려요.'),
    h('div', { class: 'row' }, clues.map(([k, label]) => btn(label, () => { seen.add(k); draw(); next.disabled = seen.size < 2 }, 'choice', { 'data-clue': k }))),
    notes, next))
}

function feel() {
  const ctx = state.ctx
  const { who } = ctx
  state.screen = 'feel'
  ctx.feelings = []
  ctx.level = 0
  const next = btn(ctx.who.id === 'halmoni' || ctx.who.id === 'tiger' ? '다음' : '고명 고르러 가기', () => ctx.after(), 'btn', { disabled: true, id: 'next' })
  const info = h('p', { class: 'hint', 'aria-live': 'polite' }, `마음은 하나가 아닐 수도 있어요. ${MAX_FEELINGS}개까지 골라요.`)
  const ready = () => { next.disabled = !(ctx.feelings.length && ctx.level) }
  const words = state.feelOrder.map((f) => {
    const el = h('button', {
      class: 'choice', type: 'button', 'data-feel': f, 'aria-pressed': 'false',
      onclick: () => {
        const i = ctx.feelings.indexOf(f)
        if (i >= 0) { ctx.feelings.splice(i, 1); sfx.unpick() }
        else if (ctx.feelings.length < MAX_FEELINGS) { ctx.feelings.push(f); sfx.pick() }
        else { info.textContent = `${MAX_FEELINGS}개까지예요. 다른 것을 빼고 골라요.`; return }
        el.setAttribute('aria-pressed', String(ctx.feelings.includes(f)))
        ready()
      },
    }, FEELINGS[f].word)
    return el
  })
  const levels = LEVELS.map((label, i) => h('button', {
    class: 'level', type: 'button', 'data-level': i + 1, 'aria-pressed': 'false',
    onclick: (e) => {
      ctx.level = i + 1
      sfx.pick()
      for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget))
      ready()
    },
  }, h('i', { style: `height:${(i + 1) * 8 + 4}px` }), h('span', {}, label)))
  show(whoBubble(who), panel(`${who.name}의 마음 헤아리기`, info,
    h('div', { class: 'grid feel' }, words),
    h('p', { class: 'hint' }, '그 마음은 얼마나 클까요? (마음 온도계)'),
    h('div', { class: 'levels', role: 'group', 'aria-label': '마음의 크기' }, levels),
    h('div', { class: 'row' }, btn('다시 살펴보기', observe, 'btn ghost'), next),
    hintBtn(who.hintFeel)))
}
// 헤아린 마음을 풀이해 줘요
function feelNote(ctx) {
  const { who } = ctx
  const ok = feelOk(who, ctx.feelings)
  const gap = ctx.level - who.level
  const size = gap === 0 ? '마음의 크기도 딱 맞게 헤아렸어요.' : gap < 0 ? `마음은 더 컸대요 (${LEVELS[who.level - 1]}).` : `마음은 그만큼 크지는 않았대요 (${LEVELS[who.level - 1]}).`
  return `${ok ? '마음을 잘 헤아렸어요. ' : ''}${who.name}의 마음에는 ${wordsOf(who.feel)}가 섞여 있었어요. ${size}`
}

// ── 한 그릇
async function arrive() {
  const v = VISITORS[state.round]
  state.screen = 'arrive'
  state.pick = { feelings: [], toppings: [], stirred: false, word: null }
  world.clearBowl()
  world.setTime((state.round / VISITORS.length) * 0.8)
  show(h('p', { class: 'toast' }, '똑똑똑! 누가 왔어요.'))
  sfx.knock()
  const fam = FEELINGS[v.feel[0]].family
  const mood = { lonely: 'sad', sad: 'sad', scared: 'scared', angry: 'angry', shy: 'shy' }[fam]
  await world.enter(v.id, mood)
  startPerson(v, { mood, after: toppings })
}

function toppings() {
  const v = VISITORS[state.round]
  state.screen = 'toppings'
  const p = state.pick
  p.feelings = [...state.ctx.feelings]
  p.toppings = []
  const info = h('p', { class: 'hint', 'aria-live': 'polite' }, `마음 고명을 ${MAX_TOPPINGS}가지까지 골라요. 누르면 어떤 힘이 있는지 알려 줘요.`)
  const next = btn('가마솥으로', stir, 'btn', { disabled: true, id: 'next' })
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
  show(whoBubble(v), panel(`${v.name}에게 줄 마음 고명`, info,
    h('div', { class: 'grid tops' }, cards),
    h('div', { class: 'row' }, btn('마음 다시 헤아리기', feel, 'btn ghost'), count, next),
    hintBtn(v.hintTop)))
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
      setTimeout(() => word(state.ctx, (type, text) => serve(type, text)), 600)
      return
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

// ── 건네는 말: 네 갈래 가운데 고르거나 직접 써요. 한 번은 다시 말해 볼 수 있어요.
function word(ctx, done) {
  const { who } = ctx
  state.screen = 'word'
  const canWrite = rec.writeOn() && who.id !== 'halmoni'
  const picked = (type, text) => {
    ctx.tries++
    if (type === 'empathy') return done(type, text)
    sfx.unpick()
    world.mood(who.id, ctx.mood)
    const info = WORD_INFO[type]
    show(bubble(who.name, info.react),
      panel(`${info.label}이었어요`,
        h('p', { class: 'story small' }, `"${text}"`),
        ctx.tip && h('p', { class: 'hint note' }, ctx.tip),
        h('p', { class: 'hint' }, `${iga(who.name)} 지금 가장 듣고 싶은 말은 무엇일까요?`),
        h('div', { class: 'row' },
          ctx.tries < 2 && btn('다시 말해 보기', () => word(ctx, done), 'btn', { 'data-retry': '' }),
          btn('이대로 건네기', () => done(type, text), 'btn ghost', { 'data-keep': '' }))))
  }
  show(whoBubble(who), panel('팥죽과 함께 건넬 한마디',
    h('p', { class: 'hint' }, `${who.name}에게 어떤 말을 해 줄까요?`),
    h('div', { class: 'grid words' }, ctx.wordOrder.map((type) => {
      const text = who.words[WORD_TYPES.indexOf(type)]
      return btn(`"${text}"`, () => { ctx.tip = ''; picked(type, text) }, 'choice', { 'data-word': type })
    })),
    canWrite && btn('내가 직접 쓸래요', () => writeWord(ctx, picked, () => word(ctx, done)), 'link', { 'data-write': '' }),
    hintBtn('방법을 알려 주는 말, 괜찮다고 넘기는 말, 내 이야기를 하는 말, 마음을 알아주는 말이 섞여 있어요. 어떤 말이 먼저일까요?')))
}

// 고운 말 살피기: 직접 쓴 한마디를 살펴요. AI가 안 되면 간단한 규칙으로 살펴요.
function localCheck(text) {
  if (/(바보|멍청|꺼져|닥쳐|못생|더러|죽어|싫어|짜증|나쁜)/.test(text)) return { kind: 'hurtful', tip: '듣는 사람이 아플 수 있는 낱말이 있어요.' }
  if (/(겠다|겠구나|구나|했겠|였겠|속상했|외로웠|무서웠|서운했|억울했|쓸쓸했|힘들었|곁에|옆에 있|같이 |함께|들을게|들어 줄게|고마워)/.test(text)) return { kind: 'empathy', tip: '' }
  if (/(해 봐|하면 돼|하면 되|해야|하지 마|그만)/.test(text)) return { kind: 'advice', tip: '' }
  if (/(괜찮아|별일|별거|신경 쓰지)/.test(text)) return { kind: 'minimize', tip: '' }
  if (/^(나는|나도|내가)/.test(text)) return { kind: 'self', tip: '' }
  return { kind: 'unclear', tip: "'…했겠다', '…했구나'처럼 마음을 알아주는 말을 넣어 볼까요?" }
}
async function checkWord(who, text) {
  if (rec.aiOn() && !state.aiDown && navigator.onLine && AI_URL) {
    const data = await askAi({ mode: 'check', visitor: who.id, text })
    if (data?.ok && WORD_INFO[data.kind]) return { kind: data.kind, tip: data.tip || '', ai: true }
  }
  return localCheck(text)
}
function writeWord(ctx, picked, back) {
  const { who } = ctx
  const area = h('textarea', { maxlength: 60, rows: 2, 'aria-label': '내가 건넬 한마디', placeholder: `${who.name}에게 건넬 말을 써요` })
  const msg = h('p', { class: 'hint note', 'aria-live': 'polite' })
  const go = btn('이 말 건네기', async () => {
    const text = area.value.trim()
    if ([...text].length < 4) { msg.textContent = '조금 더 길게 써 볼까요?'; return }
    go.disabled = true
    msg.textContent = '어떤 말인지 살펴보는 중…'
    const res = await checkWord(who, text)
    ctx.tip = res.tip ? `${res.ai ? 'AI가 살펴봤어요: ' : ''}${res.tip}` : ''
    picked(res.kind, text)
  }, 'btn', { 'data-send': '' })
  show(whoBubble(who), panel('고운 말 살피기',
    h('p', { class: 'hint' }, '이름이나 내 비밀은 적지 않아요. 쓴 글은 살펴본 뒤 저장하지 않아요.'),
    area, msg, h('div', { class: 'row' }, btn('고르러 돌아가기', back, 'btn ghost'), go)))
  area.focus()
}

async function serve(type, text) {
  const v = VISITORS[state.round]
  state.screen = 'serve'
  state.pick.word = type
  const res = scoreBowl(v, state.pick)
  state.results[state.round] = { id: v.id, ...res }
  rec.addStamp(v.id, res.stars)
  show(h('p', { class: 'toast' }, `"${text}"`))
  await world.serve(state.pick.toppings)
  world.mood(v.id, 'surprised')
  await wait(500)
  world.mood(v.id, res.stars >= 4 ? 'happy' : res.stars >= 3 ? 'neutral' : state.ctx.mood)
  world.halmoni(true, res.stars >= 4 ? 'happy' : 'neutral')
  if (res.stars >= 3) world.cheer(v.id)
  for (let i = 0; i < res.stars; i++) setTimeout(() => sfx.star(i), i * 140)
  const react = res.stars === 5
    ? '마음이 팥죽처럼 따뜻해졌어! 오늘 밤 내가 꼭 할머니 곁에 설게.'
    : res.stars >= 3
      ? '고마워, 마음이 한결 나아졌어. 나도 할머니 곁에 설게.'
      : '팥죽은 맛있었어. 그런데 내 마음은 아직 조금 그대로야…'
  const must = TOPPINGS.find((t) => t.id === v.must)
  const need = [...new Set(v.feel.map((f) => FAMILIES[FEELINGS[f].family].need))].join(', ')
  const tips = [
    '팥죽을 끝까지 젓지 못했어요.',
    `${v.name}의 마음에는 ${wordsOf(v.feel)}가 섞여 있었어요.`,
    `꼭 필요한 고명은 '${must.name}'이었어요.`,
    `이 마음에는 ${need}가 필요해요. 그런 힘이 있는 고명만 골라요.`,
    `"${v.words[0]}"처럼 마음을 먼저 알아주는 말이 힘이 돼요.`,
  ]
  const last = state.round === VISITORS.length - 1
  const talk = bubble(v.name, react)
  aiLine(v, talk)
  show(talk,
    panel(null,
      h('div', { class: 'result-head' }, stars(res.stars), h('span', {}, res.stars >= 3 ? `${nun(v.name)} ${v.hide}에서 밤을 기다려요` : `${nun(v.name)} 아직 망설이고 있어요`)),
      h('p', { class: 'hint' }, feelNote(state.ctx)),
      h('ul', { class: 'checks' }, STAR_RULES.map((r, i) =>
        h('li', { class: res.checks[i] ? 'ok' : 'no' }, h('b', {}, res.checks[i] ? '★' : '☆'), h('span', {}, res.checks[i] ? r : h('em', {}, tips[i]))))),
      btn(last ? '밤이 되었어요' : '다음 손님', async () => {
        show()
        await world.leave(v.id)
        world.clearBowl()
        state.round++
        last ? night() : arrive()
      }, 'btn', { id: 'next' }),
    ))
}

// AI: 고른 것의 번호나 직접 쓴 한마디만 보내요. 이름은 보내지 않아요. 안 되면 조용히 넘어가요.
const AI_URL = import.meta.env.VITE_SUPABASE_URL ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/patjuk-ai` : ''
async function askAi(body) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 12000)
  try {
    const res = await fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal, body: JSON.stringify(body) })
    if (res.status === 404 || res.status === 503) state.aiDown = true
    return res.ok ? await res.json() : null
  } catch { return null } finally { clearTimeout(timer) }
}
async function aiLine(v, bubbleEl) {
  if (!rec.aiOn() || state.aiDown || !navigator.onLine || !AI_URL) return
  const round = state.round
  const data = await askAi({ mode: 'line', visitor: v.id, feelings: state.pick.feelings, toppings: state.pick.toppings, word: state.pick.word })
  if (data?.ok && state.round === round && bubbleEl.isConnected) bubbleEl.append(h('p', { class: 'ai' }, h('small', {}, 'AI 한마디'), data.text))
}

// ── 호랑이가 온 밤: 곁에 서고, 함께 말하고, 이야기를 들어요
async function night() {
  state.screen = 'night'
  const strong = VISITORS.filter((v, i) => state.results[i].stars >= 3).map((v) => v.id)
  const weak = VISITORS.filter((v, i) => state.results[i].stars < 3).map((v) => v.id)
  const all = [...strong, ...weak]
  const T = NIGHT.tiger
  world.setMode('finale')
  world.setTime(1)
  world.halmoni(true, 'scared')
  show(h('p', { class: 'toast' }, '밤이 깊었어요…'))
  await world.halmoniTo('night')
  await wait(900)
  await say(null, NIGHT.enter)
  show()
  sfx.roar()
  await world.tigerEnter(1.15)
  world.shake('halmoni', 0.06)
  const stood = await choose('호랑이', NIGHT.roar, NIGHT.stand.ask, NIGHT.stand.options)
  show()
  await world.gather(strong, weak)
  await say(null, strong.length >= 5
    ? `마음이 따뜻해진 친구 ${strong.length}명이 할머니 곁에 나란히 섰어요.`
    : strong.length
      ? `할머니 곁에 친구 ${strong.length}명이 섰어요. 나머지 친구들은 뒤에서 망설이고 있어요.`
      : '친구들은 아직 뒤에서 망설이고 있어요. 그래도 나는 할머니 곁에 섰어요.')
  const spoke = await choose('호랑이', '뭐, 뭐냐 너희들은!', NIGHT.speak.ask, NIGHT.speak.options)
  show()
  sfx.hit()
  await world.together(all)
  world.mood('halmoni', 'neutral')
  await say('할머니', NIGHT.offer)
  show()
  await world.serve([])
  sfx.serve()
  world.mood('tiger', 'happy')
  await wait(900)
  world.mood('tiger', 'sad')
  state.ctx = null
  const felt = await new Promise((done) => startPerson(T, { mood: 'sad', after: () => done(feelOk(T, state.ctx.feelings)) }))
  const note = feelNote(state.ctx)
  const answered = await choose('호랑이', `${T.wish} (${note})`, NIGHT.answer.ask, NIGHT.answer.options)
  world.mood('tiger', 'shy')
  await say('호랑이', NIGHT.sorry)
  world.mood('halmoni', 'happy')
  await say('할머니', NIGHT.forgive, '어떻게 되었을까?')
  world.mood('tiger', 'happy')
  world.allMood(all, 'happy')
  const checks = [stood, spoke, felt, answered, strong.length >= 5]
  state.results[VISITORS.length] = { id: 'night', stars: checks.filter(Boolean).length, checks }
  ending()
}

async function ending() {
  state.screen = 'ending'
  const sum = total()
  const end = endingFor(sum)
  sfx.fanfare()
  if (sum > state.best) { state.best = sum; localStorage.setItem('patjuk.best', String(sum)) }
  const p = state.player
  const mine = h('p', { class: 'hint' })
  const nightRes = state.results[VISITORS.length]
  const card = h('div', { class: 'sheet-card', 'data-ending': end.id },
    h('p', { class: 'kicker' }, `모은 별 ★ ${sum} / ${MAX_STARS}`),
    h('h2', {}, end.title),
    h('p', { class: 'story' }, end.text),
    mine,
    h('ul', { class: 'tally' },
      VISITORS.map((v, i) => h('li', {}, h('span', {}, v.name), stars(state.results[i].stars))),
      h('li', {}, h('span', {}, '호랑이 밤'), stars(nightRes.stars))),
    h('ul', { class: 'checks' }, NIGHT.rules.map((r, i) => h('li', { class: nightRes.checks[i] ? 'ok' : 'no' }, h('b', {}, nightRes.checks[i] ? '★' : '☆'), h('span', {}, r)))),
    h('div', { class: 'row' }, btn('처음으로', title, 'btn ghost'), btn('마을 구경', openVillage, 'btn ghost'), btn('다시 도전하기', prologue)),
  )
  show(h('div', { class: 'sheet' }, card))
  if (p) {
    rec.addRecord(p, sum, state.results.map((r) => r.checks.map((c) => (c ? 1 : 0)).join('')))
    mine.textContent = `${rec.maskName(p.name)}의 ${rec.myRecords(p).length}번째 도전 · 내 가장 높은 별 ★ ${rec.myBest(p)}`
    const line = classLine(await rec.classTotal(p), p)
    if (line && card.isConnected) mine.append(h('br'), line)
  }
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
