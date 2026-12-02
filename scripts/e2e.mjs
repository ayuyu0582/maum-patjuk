// 「보글보글 마음 팥죽」 자동 점검: node scripts/e2e.mjs [best|bad] [가로] [세로] [사진 폴더]
import { chromium } from 'playwright'
const [plan = 'best', w = '1280', h = '720', shots = ''] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
// AI 한마디는 흉내 낸 답으로 점검해요 (진짜 열쇠 없이)
let aiBody = null
await page.route('**/functions/v1/patjuk-ai', (r) => { aiBody = r.request().postDataJSON(); r.fulfill({ json: { ok: true, text: '시험용 한마디야. 옆에 있어 줘서 고마워.' } }) })
const errs = []
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message))
page.on('console', (m) => m.type() === 'error' && errs.push('CONSOLE ' + m.text()))
const shot = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png` }) }
const click = (sel) => page.locator(sel).first().click({ timeout: 60000 })

// 진짜 서버에는 아무것도 보내지 않고 흉내 낸 답으로 점검해요
let saveBody = null
await page.route('**/rest/v1/rpc/**', (r) => {
  if (r.request().url().endsWith('patjuk_save')) { saveBody = r.request().postDataJSON(); return r.fulfill({ json: { ok: true, best: saveBody.p_stars } }) }
  if (r.request().url().endsWith('patjuk_teacher')) return r.fulfill({ json: { ok: true, rows: [{ grade: 3, class: 2, num: 7, name: '김시험', best: saveBody?.p_stars ?? 0, plays: 1 }] } })
  return r.abort()
})
await page.goto('http://localhost:4173/')
await page.waitForSelector('.title h1')
await page.waitForTimeout(1500)
await shot('01-title')
await click('text=팥죽 쑤러 가기')
await page.waitForSelector('input[name=name]')
await shot('01b-name')
await click('text=시작하기')
if (!(await page.locator('[role=alert]').first().textContent())) errs.push('빈 이름인데 알림이 없어요')
await page.selectOption('select[name=grade]', '3')
await page.fill('input[name=class]', '2')
await page.fill('input[name=num]', '7')
await page.fill('input[name=name]', '김시험')
await click('text=시작하기')
await page.waitForTimeout(1500)
await shot('02-intro')
await click('text=다음'); await click('text=다음'); await click('text=첫 손님 맞이하기')

const visitors = await page.evaluate(() => window.__patjuk.VISITORS.map((v) => ({ feeling: v.feeling, must: v.must })))
const groups = { lonely: ['saeal', 'jat', 'tteok'], sad: ['honey', 'jujube', 'pumpkin'], scared: ['chestnut', 'ginger', 'sesame'], angry: ['sikhye', 'cinnamon', 'pear'], shy: ['sugar', 'kong', 'ssuk'] }
for (let i = 0; i < visitors.length; i++) {
  const v = visitors[i]
  const good = plan === 'best'
  await click(`[data-feel="${good ? v.feeling : v.feeling === 'angry' ? 'shy' : 'angry'}"]`)
  const tops = good ? groups[v.feeling] : [groups[v.feeling === 'angry' ? 'shy' : 'angry'][0]]
  for (const t of tops) await click(`[data-top="${t}"]`)
  if (i === 0) await shot('03-toppings')
  await click('text=가마솥으로')
  const stir = page.locator('.stir')
  await stir.dispatchEvent('pointerdown')
  if (i === 0) { await page.waitForTimeout(1200); await shot('04-stir') }
  await page.waitForSelector('[data-word]', { timeout: 60000 })
  if (i === 0) await shot('05-word')
  await click(`[data-word="${good ? 0 : 1}"]`)
  await page.waitForSelector('#next', { timeout: 60000 })
  const stars = await page.evaluate((i) => window.__patjuk.state.results[i].stars, i)
  if (stars !== (good ? 5 : 1)) errs.push(`손님 ${i + 1} 별 ${stars}개 (기대와 다름)`)
  if (i === 0) {
    await page.waitForSelector('.bubble .ai', { timeout: 15000 })
    if (JSON.stringify(aiBody).includes('김시험') || Object.keys(aiBody).sort().join() !== 'feeling,toppings,visitor,word') errs.push('AI로 보내는 내용이 기대와 달라요: ' + JSON.stringify(aiBody))
  }
  if (i === 0 || i === 4) await shot(`06-result-${i + 1}`)
  await click('#next')
  if (i < visitors.length - 1) { await page.waitForSelector('[data-feel]', { timeout: 60000 }); if (i === 3) await shot('07-visitor-5') }
}
await page.waitForSelector('#next', { timeout: 90000 })
await shot('08-tiger')
for (let i = 0; i < 8; i++) {
  await click('#next')
  if (i < 7) await page.waitForSelector('#next', { timeout: 60000 })
  if (i === 3) await shot('09-helpers')
}
await page.waitForSelector('[data-ending]', { timeout: 60000 })
const ending = await page.getAttribute('[data-ending]', 'data-ending')
await page.waitForTimeout(600)
await shot('10-ending')
if (ending !== (plan === 'best' ? 'best' : 'retry')) errs.push('결말이 기대와 달라요: ' + ending)
// 기록, 마을 구경, 선생님 화면, 오프라인
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('patjuk.records')))
if (saved?.length !== 1 || saved[0].name !== '김시험' || saved[0].stars !== (plan === 'best' ? 35 : 7)) errs.push('기록 저장이 기대와 달라요: ' + JSON.stringify(saved))
if (!(await page.locator('[data-ending]').textContent()).includes('김○○의 1번째 도전')) errs.push('내 기록 안내가 없어요')
await click('[data-ending] >> text=마을 구경')
await page.waitForTimeout(2500)
await shot('11-village')
await click('text=다음 ▶')
await page.waitForTimeout(2500)
await shot('12-village-near')
const line = await page.locator('.bubble p').textContent()
if (!line.includes(plan === 'best' ? '나란히 있어 준' : '아직 혼자야')) errs.push('마을 주민 말이 기대와 달라요: ' + line)
await click('text=나가기')
await page.waitForSelector('.title h1')
if (!(await page.locator('.best').textContent()).includes('3학년 2반 7번 김○○')) errs.push('첫 화면에 내 이름이 없어요')
await click('text=선생님')
if (await page.locator('input[type=password]').count()) { await page.fill('input[type=password]', '0000'); await click('text=들어가기') }
await page.waitForSelector('.rank')
if (saveBody && (saveBody.p_name !== '김시험' || saveBody.p_stars !== (plan === 'best' ? 35 : 7))) errs.push('서버로 보내는 기록이 기대와 달라요: ' + JSON.stringify(saveBody))
if (!(await page.locator('.rank tbody tr').first().textContent()).includes('김시험')) errs.push('선생님 화면에 기록이 없어요')
await shot('13-teacher')
await click('.sheet >> text=닫기')
await page.waitForFunction(() => window.__patjuk.offlineReady, null, { timeout: 30000 })
await page.waitForTimeout(1500)
await ctx.setOffline(true)
await page.reload()
await page.waitForSelector('.title h1', { timeout: 30000 }).catch(() => errs.push('인터넷을 끊으면 화면이 안 열려요'))
await page.waitForTimeout(1500)
await shot('14-offline')
console.log(`plan=${plan} ${w}x${h} ending=${ending}`)
console.log(errs.length ? errs.join('\n') : '오류 0개')
await b.close()
process.exit(errs.length ? 1 : 0)
