// 자동 점검: node scripts/e2e.mjs [best|bad] [가로] [세로] [사진 폴더]
// 진짜 서버와 AI에는 아무것도 보내지 않고 흉내 낸 답으로 점검해요.
import { chromium } from 'playwright'
const [plan = 'best', w = '1280', h = '720', shots = ''] = process.argv.slice(2)
const good = plan === 'best'
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message))
page.on('console', (m) => m.type() === 'error' && errs.push('CONSOLE ' + m.text()))
const shot = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png` }) }
const T = { timeout: 90000 }
const click = (sel) => page.locator(sel).first().click(T)
const next = async () => { await page.waitForSelector('#next:not([disabled])', T); await click('#next') }

const ai = []
await page.route('**/functions/v1/patjuk-ai', (r) => {
  const body = r.request().postDataJSON()
  ai.push(body)
  r.fulfill({ json: body.mode === 'check' ? { ok: true, kind: 'empathy', tip: '마음을 먼저 알아주었어요.' } : { ok: true, text: '시험용 한마디야. 옆에 있어 줘서 고마워.' } })
})
let saveBody = null
await page.route('**/rest/v1/rpc/**', (r) => {
  const url = r.request().url()
  if (url.endsWith('patjuk_save')) { saveBody = r.request().postDataJSON(); return r.fulfill({ json: { ok: true, best: saveBody.p_stars } }) }
  if (url.endsWith('patjuk_class')) return r.fulfill({ json: { ok: true, total: 123, students: 5 } })
  if (url.endsWith('patjuk_teacher')) {
    const a = r.request().postDataJSON().p_action
    return r.fulfill({ json: a === 'summary'
      ? { ok: true, cells: [{ i: 3, j: 2, rate: 0.4, n: 6 }, { i: 0, j: 5, rate: 0.5, n: 6 }, { i: 7, j: 4, rate: 0.6, n: 6 }, { i: 1, j: 3, rate: 0.9, n: 6 }] }
      : { ok: true, rows: [{ grade: 3, class: 2, num: 7, name: '김시험', best: saveBody?.p_stars ?? 0, plays: 1 }] } })
  }
  return r.abort()
})

await page.goto('http://localhost:4173/')
await page.waitForSelector('.title h1')
await page.waitForTimeout(1500)
await shot('01-title')
await click('.tile >> text=QR 코드')
await page.waitForFunction(() => document.querySelector('.qr')?.src.startsWith('data:image/png'), null, { timeout: 10000 }).catch(() => errs.push('QR 코드가 안 나와요'))
await shot('01c-qr')
await click('.sheet >> text=닫기')
await click('text=팥죽 쑤러 가기')
await page.waitForSelector('input[name=name]')
await click('text=시작하기')
if (!(await page.locator('[role=alert]').first().textContent())) errs.push('빈 이름인데 알림이 없어요')
await page.selectOption('select[name=grade]', '3')
await page.fill('input[name=class]', '2')
await page.fill('input[name=num]', '7')
await page.fill('input[name=name]', '김시험')
await click('text=시작하기')

// 들머리와 할머니 연습 판
for (let i = 0; i < 5; i++) { await page.waitForSelector('#next', T); if (i === 1) await shot('02-tiger-day'); await next() }
const info = await page.evaluate(() => window.__patjuk.VISITORS.map((v) => ({ feel: v.feel, level: v.level, must: v.must })))
const groups = { lonely: ['saeal', 'jat', 'tteok'], sad: ['honey', 'jujube', 'pumpkin'], scared: ['chestnut', 'ginger', 'sesame'], angry: ['sikhye', 'cinnamon', 'pear'], shy: ['sugar', 'kong', 'ssuk'] }
const groupOf = (id) => Object.keys(groups).find((g) => groups[g].includes(id))
async function observeAndFeel(feel, level) {
  await page.waitForSelector('[data-clue]', T)
  await click('[data-clue=face]'); await click('[data-clue=body]')
  await next()
  for (const f of feel) await click(`[data-feel="${f}"]`)
  await click(`[data-level="${level}"]`)
}
await observeAndFeel(['scared', 'worried'], 5)
await shot('03-halmoni-feel')
await click('[data-hint]')
await next()
await click('[data-word=empathy]')
await next()

for (let i = 0; i < info.length; i++) {
  const v = info[i]
  const wrongFeel = v.feel.includes('angry') || v.feel.includes('unfair') ? 'unsure' : 'angry'
  await observeAndFeel(good ? v.feel : [wrongFeel], good ? v.level : 1)
  if (i === 0) await shot('04-feel')
  await next()
  const tops = good ? groups[groupOf(v.must)] : [groups[groupOf(v.must) === 'angry' ? 'shy' : 'angry'][0]]
  for (const t of tops) await click(`[data-top="${t}"]`)
  await next()
  await page.locator('.stir').dispatchEvent('pointerdown')
  await page.waitForSelector('[data-word]', T)
  if (i === 0) await shot('05-word')
  if (good && i === 1) {
    await click('[data-write]')
    await page.fill('textarea', '혼자 남아서 많이 속상했겠다')
    await click('[data-send]')
  } else if (good) {
    await click('[data-word=empathy]')
  } else {
    await click('[data-word=advice]')
    await page.waitForSelector('[data-keep]', T)
    if (i === 0) { await shot('06-not-empathy'); await click('[data-retry]'); await click('[data-word=minimize]'); await page.waitForSelector('[data-keep]', T) }
    await click('[data-keep]')
  }
  await page.waitForSelector('.result-head', T)
  const stars = await page.evaluate((i) => window.__patjuk.state.results[i].stars, i)
  if (stars !== (good ? 5 : 1)) errs.push(`손님 ${i + 1} 별 ${stars}개 (기대와 다름)`)
  if (i === 0) { await page.waitForSelector('.bubble .ai', { timeout: 15000 }); await shot('07-result') }
  await next()
}
if (good && !ai.some((a) => a.mode === 'check' && a.text === '혼자 남아서 많이 속상했겠다')) errs.push('직접 쓴 말이 살펴지지 않았어요')
if (JSON.stringify(ai).includes('김시험')) errs.push('AI로 이름이 나갔어요')

// 호랑이가 온 밤
const pickOpt = async () => {
  await page.waitForSelector('[data-opt]', T)
  if (!good) await click('[data-opt=no]')
  await click('[data-opt=ok]')
  await next()
}
await next() // 밤 풀이
await pickOpt() // 곁에 서기
await page.waitForSelector('#next', T); await shot('08-stand'); await next()
await pickOpt() // 함께 말하기
await next() // 할머니가 팥죽을 권해요
await observeAndFeel(good ? ['lonely', 'sad'] : ['angry'], 4)
await shot('09-tiger-feel')
await next()
await pickOpt() // 호랑이에게 건네는 말
await page.waitForSelector('#next', T); await shot('10-sorry'); await next()
await next()
await page.waitForSelector('[data-ending]', T)
const ending = await page.getAttribute('[data-ending]', 'data-ending')
await page.waitForTimeout(800)
await shot('11-ending')
if (ending !== (good ? 'best' : 'retry')) errs.push('결말이 기대와 달라요: ' + ending)

// 기록, 반 목표, 마을 구경, 선생님 화면, 오프라인
const want = good ? 40 : 7
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('patjuk.records')))
if (saved?.length !== 1 || saved[0].stars !== want || saved[0].detail.length !== 8 || !saved[0].detail.every((d) => /^[01]{5}$/.test(d))) errs.push('기록 저장이 기대와 달라요: ' + JSON.stringify(saved))
if (saveBody?.p_stars !== want || saveBody?.p_name !== '김시험') errs.push('서버로 보내는 기록이 기대와 달라요: ' + JSON.stringify(saveBody))
const endText = await page.locator('[data-ending]').textContent()
if (!endText.includes('김○○의 1번째 도전') || !endText.includes('3학년 2반이 함께 모은 별')) errs.push('내 기록·반 목표 안내가 없어요')
await click('[data-ending] >> text=마을 구경')
await page.waitForTimeout(2500)
await click('text=다음 ▶')
await page.waitForTimeout(2000)
const line = await page.locator('.bubble p').first().textContent()
if (!line.includes(good ? '나란히 있어 준' : '아직 혼자야')) errs.push('마을 주민 말이 기대와 달라요: ' + line)
await click('text=나가기')
await page.waitForSelector('.title h1')
await click('text=선생님')
if (await page.locator('input[type=password]').count()) { await page.fill('input[type=password]', '0000'); await click('text=들어가기') }
await page.waitForSelector('.rank')
if (!(await page.locator('.rank tbody tr').first().textContent()).includes('김시험')) errs.push('선생님 화면에 기록이 없어요')
await shot('12-teacher')
await click('.sheet >> text=닫기')
await page.waitForFunction(() => window.__patjuk.offlineReady, null, { timeout: 30000 })
await page.waitForTimeout(1500)
await ctx.setOffline(true)
await page.reload()
await page.waitForSelector('.title h1', { timeout: 30000 }).catch(() => errs.push('인터넷을 끊으면 화면이 안 열려요'))
console.log(`plan=${plan} ${w}x${h} ending=${ending}`)
console.log(errs.length ? errs.join('\n') : '오류 0개')
await b.close()
process.exit(errs.length ? 1 : 0)
