// 한 장면만 빨리 찍어 보기: node heungbu/test/peek.mjs [가로] [세로] [사진 폴더] [주소 뒤에 붙일 말] [이름]
// 붙일 말 예: "scene=pour&i=2". 누를 단추는 PEEK_CLICKS="#pour;#pour;text=6번" (text= 는 보기 글), 누른 뒤 찍을 때(ms)는 PEEK_SHOTS="800,1500", 또렷하게 찍으려면 PEEK_DPR=2 처럼 환경 변수로
import { chromium } from 'playwright'
const [w = '390', h = '844', shots = '.', query = '', name = 'peek'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
const page = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.PEEK_DPR || 1) })).newPage()
const errs = []
page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message))
page.on('console', (m) => m.type() === 'error' && errs.push('CONSOLE ' + m.text()))
await page.goto(`http://localhost:4173/heungbu/?q=high&${query}`, { timeout: 120000 })
await page.waitForSelector('#boot', { state: 'detached', timeout: 120000 })
await page.waitForTimeout(+(process.env.PEEK_WAIT || 5000))
for (const sel of (process.env.PEEK_CLICKS || '').split(';').filter(Boolean)) {
  if (sel.startsWith('text=')) await page.locator('.opt', { hasText: new RegExp(`^${sel.slice(5)}$`) }).click({ timeout: 60000 })
  else await page.click(sel, { timeout: 60000 })
  await page.waitForTimeout(+(process.env.PEEK_GAP || 500))
}
let at = 0, n = 0
for (const ms of (process.env.PEEK_SHOTS || '1500').split(',').map(Number)) {
  await page.waitForTimeout(Math.max(0, ms - at)); at = ms
  await page.screenshot({ path: `${shots}/${w}x${h}-${name}${n ? '-' + n : ''}.png`, timeout: 120000 }); n++
}
console.log(JSON.stringify({ errors: errs }))
await b.close()
