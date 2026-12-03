// 자동 점검: node heungbu/test/e2e.mjs [가로] [세로] [사진 폴더] [화질 high|low|auto]
// 첫 화면부터 맛보기 끝까지 넘겨 보고, 콘솔 오류가 없는지 봐요. (먼저 npm run build && npm run preview)
import { chromium } from 'playwright'
const [w = '390', h = '844', shots = '', q = 'high'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
const page = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })).newPage()
const errs = []
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message))
page.on('console', (m) => m.type() === 'error' && errs.push('CONSOLE ' + m.text()))
const T = { timeout: 120000 }
const shot = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${w}x${h}-${name}.png`, timeout: 120000 }) }
const check = (ok, msg) => { if (!ok) errs.push('CHECK ' + msg) }
const state = () => page.evaluate(() => ({ ...window.__heungbu.S, needle: window.__heungbu.needle.v }))
const settle = (ms = 2500) => page.waitForTimeout(ms)

await page.goto(`http://localhost:4173/heungbu/?q=${q}`, T)
await page.waitForSelector('#start', T)
await page.waitForSelector('#boot', { state: 'detached', ...T })
await settle(3500)
await shot('0-title')
check(await page.locator('#say .line').textContent(), '첫 화면에 대사가 없어요')
check(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), '화면이 넘쳐요')
await page.click('#start', T)

const answers = ['600 g', '1 kg 200 g', '2 kg 800 g']
for (let i = 0; i < 3; i++) {
  await page.waitForSelector('#put', T)
  await settle(i ? 1200 : 3000)
  if (i === 0) await shot('1-put')
  await page.click('#put', T)
  await page.waitForSelector('.opt', T)
  const want = [600, 1200, 2800][i]
  await page.waitForFunction((g) => window.__heungbu.needle.v === g, want, T).catch(() => {})
  const s = await state()
  check(s.needle === want, `바늘이 ${s.needle} 을 가리켜요 (문제 ${i + 1})`)
  if (i === 0) await shot('1-read')
  // 일부러 한 번 틀려 봐요: 점수는 깎이지 않고, 틀린 단추만 꺼져요
  const wrong = page.locator('.opt').filter({ hasNotText: new RegExp(`^${answers[i]}$`) }).first()
  await wrong.click(T)
  check((await page.locator('.opt:disabled').count()) === 1, '틀린 단추가 꺼지지 않았어요')
  check((await page.locator('#say .who').textContent()) === '도담', '틀렸을 때 도담의 도움말이 없어요')
  await settle(1500)
  if (i === 2) await shot('1-hint-4kg')
  await page.locator('.opt', { hasText: new RegExp(`^${answers[i]}$`) }).click(T)
  await page.waitForSelector('#next', T)
  check((await page.locator('.answer').textContent()) === answers[i], '정답 표시가 달라요')
  await settle(900)
  if (i === 0) await shot('1-right')
  check(await page.evaluate(() => { const r = document.querySelector('#next').getBoundingClientRect(); return r.height >= 56 && r.bottom <= innerHeight }), '다음 단추가 작거나 화면 밖이에요')
  await page.click('#next', T)
}

// 2번 화면: 이웃에게 쌀 나눠 주기
const needleAt = (g) => page.waitForFunction((v) => window.__heungbu.needle.v === v, g, T).catch(() => errs.push(`CHECK 바늘이 ${g} 에 멈추지 않았어요`))
await page.waitForSelector('#plus', T)
await settle(4500)
await shot('2-scoop-start')
check((await page.locator('#say .who').textContent()) === '이웃 할머니', '할머니의 주문이 나오지 않았어요')
await page.click('#plus', T); await page.click('#plus', T)
await page.click('#give', T) // 모자란 채로 드려 봐요
check((await page.locator('#say .who').textContent()) === '도담' && !(await page.locator('#next').count()), '모자랄 때 도움말이 없어요')
await page.click('#plus', T)
await needleAt(1500)
check((await page.locator('.count').textContent()).replace(/\s/g, ' ').includes('1500 g = 1 kg 500 g'), '1500 g = 1 kg 500 g 표시가 없어요')
await shot('2-scoop-3')
await page.click('#give', T)
await page.waitForSelector('#next', T)
await page.click('#next', T)
const sums = [['4 kg 900 g', 4900], ['1 kg 250 g', 1250], ['2 kg 300 g', 2300], ['1 kg 700 g', 1700]]
for (let i = 0; i < sums.length; i++) {
  const [text, grams] = sums[i]
  await page.waitForSelector('.sum', T)
  await settle(1800)
  if (i === 0) await shot('2-add')
  check(await page.evaluate(() => { const r = document.querySelector('.sum').getBoundingClientRect(), d = document.querySelector('#dial').getBoundingClientRect(), p = document.querySelector('#panel').getBoundingClientRect(); return r.right <= p.right && r.left >= p.left && d.left >= p.left && d.right <= p.right && d.width >= 90 }), `세로셈이나 눈금판이 문제 칸 밖이에요 (계산 ${i + 1})`)
  await page.locator('.opt').filter({ hasNotText: new RegExp(`^${text}$`) }).first().click(T)
  check((await page.locator('.hint').count()) === 1 && (await page.locator('.opt:disabled').count()) === 1, `틀렸을 때 도움말이 없어요 (계산 ${i + 1})`)
  if (i === 2) { await settle(600); await shot('2-carry-hint') }
  await page.locator('.opt', { hasText: new RegExp(`^${text}$`) }).click(T)
  await page.waitForSelector('#next', T)
  await needleAt(grams)
  check((await page.locator('.sum .res').textContent()).replace(/\s+/g, '') === text.replace(/\s+/g, ''), `세로셈 답이 달라요 (계산 ${i + 1})`)
  if (i === 3) await shot('2-borrow-done')
  check(await page.evaluate(() => { const r = document.querySelector('#next').getBoundingClientRect(); return r.height >= 56 && r.bottom <= innerHeight && document.documentElement.scrollHeight <= innerHeight }), `다음 단추가 화면 밖이에요 (계산 ${i + 1})`)
  await page.click('#next', T)
}
await page.waitForSelector('#again', T)
await settle(800)
await shot('3-end')
await page.click('#again', T)
await page.waitForSelector('#start', T)
console.log(JSON.stringify({ size: `${w}x${h}`, quality: await page.evaluate(() => window.__heungbu.quality()), errors: errs }, null, 1))
await b.close()
process.exit(errs.length ? 1 : 0)
