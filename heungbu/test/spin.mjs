// 끌어서 돌리기 점검: node heungbu/test/spin.mjs [사진 폴더]  (네 번 끌어 한 바퀴쯤 돌려 봐요)
import { chromium } from 'playwright'
const out = process.argv[2] || '.'
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
const page = await (await b.newContext({ viewport: { width: 1024, height: 768 } })).newPage()
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()))
await page.goto('http://localhost:4173/heungbu/?q=high'); await page.waitForSelector('#start'); await page.waitForTimeout(3000)
// 끌어서 한 바퀴 돌리기
const drag = async (dx) => { await page.mouse.move(300, 300); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(300 + dx * i / 10, 300); await page.mouse.up(); await page.waitForTimeout(1500) }
const th = () => page.evaluate(() => window.__heungbu.controls.getAzimuthalAngle())
const a0 = await th(); const angles = []
for (let i = 0; i < 4; i++) { await drag(260); angles.push(+(await th()).toFixed(2)); await page.screenshot({ path: `${out}/spin-${i}.png` }) }
console.log(JSON.stringify({ a0: +a0.toFixed(2), angles, errs }))
await b.close()
