// 자동 점검: node heungbu/test/e2e.mjs [가로] [세로] [사진 폴더] [화질 high|low|auto]
// 첫 화면부터 8번 화면과 끝 화면까지 넘겨 보고, 콘솔 오류가 없는지 봐요. (먼저 npm run build && npm run preview)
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

// 3번 화면: 물 붓기
const who = () => page.locator('#say .who').textContent()
const inPanel = (sel) => page.evaluate((q) => { const p = document.querySelector('#panel').getBoundingClientRect(); return [...document.querySelectorAll(q)].every((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= p.left - 1 && r.right <= p.right + 1 && r.top >= p.top - 1 && r.bottom <= p.bottom + 1 }) }, sel)
const nextOk = () => page.evaluate(() => { const r = document.querySelector('#next').getBoundingClientRect(); return r.height >= 56 && r.bottom <= innerHeight && document.documentElement.scrollHeight <= innerHeight })
const fills = [['jar', 6, '6번', '5번'], ['pot', 8, '8번', '9번']]
for (let i = 0; i < fills.length; i++) {
  const [vessel, n, right, wrong] = fills[i]
  await page.waitForSelector('#pour', T)
  await settle(i ? 1500 : 5000)
  if (i === 0) { await shot('3-pour-start'); check((await who()) === '흥부 아내', '흥부 아내의 부탁이 나오지 않았어요') }
  check(await page.evaluate(() => { const r = document.querySelector('#pour').getBoundingClientRect(); return r.height >= 56 && r.bottom <= innerHeight }), '붓기 단추가 작거나 화면 밖이에요')
  for (let k = 1; k <= n; k++) {
    await page.click('#pour', T)
    check((await page.locator('.tally i').count()) === k, `바가지 그림이 ${k}개가 아니에요 (${vessel})`)
    await page.waitForTimeout(250)
    if (i === 0 && k === 3) { await settle(1800); await shot('3-pour-3') }
  }
  await page.waitForSelector('.opt', T) // 가득 차면 몇 번인지 물어요
  await page.waitForFunction((v) => window.__heungbu.pour.level[v] === 1, vessel, T).catch(() => errs.push(`CHECK 무대의 ${vessel} 에 물이 가득 차지 않았어요`))
  check((await who()) === '하늘', '가득 찼을 때 하늘의 말이 없어요')
  check(await inPanel('.fig svg, .tally i, .opt'), `그릇 그림이나 보기가 문제 칸 밖이에요 (${vessel})`)
  if (i === 1) { await settle(1200); await shot('3-pot-full') }
  await page.locator('.opt', { hasText: new RegExp(`^${wrong}$`) }).click(T)
  check((await page.locator('.tally.num').count()) === 1 && (await page.locator('.opt:disabled').count()) === 1 && (await who()) === '도담', `틀렸을 때 세어 보는 도움말이 없어요 (${vessel})`)
  if (i === 0) { await settle(700); await shot('3-count-hint') }
  await page.locator('.opt', { hasText: new RegExp(`^${right}$`) }).click(T)
  await page.waitForSelector('#next', T)
  check((await page.locator('.answer').textContent()) === `바가지로 ${right}`, `정답 표시가 달라요 (${vessel})`)
  check(await nextOk(), `다음 단추가 화면 밖이에요 (${vessel})`)
  await page.click('#next', T)
}
const picks = [['.pic.two', '솥, 2번', '물동이, 14번', '3-compare-hint'], ['.tally i.cup', '바가지', '종지', '3-cups-hint']]
for (const [sel, right, wrong, name] of picks) {
  await page.waitForSelector(sel, T)
  await settle(1500)
  check((await who()) === '도담', `도담의 말이 없어요 (${right})`)
  await page.locator('.opt', { hasText: new RegExp(`^${wrong}$`) }).click(T)
  check((await page.locator('.hint').count()) === 1 && (await page.locator('.opt:disabled').count()) === 1, `틀렸을 때 도움말이 없어요 (${right})`)
  check(await inPanel('.fig svg, .tally i, .opt, .hint, .ask, .cap'), `그림이나 글이 문제 칸 밖이에요 (${right})`)
  await settle(700); await shot(name)
  await page.locator('.opt', { hasText: new RegExp(`^${right}$`) }).click(T)
  await page.waitForSelector('#next', T)
  check(await nextOk() && await inPanel('.answer, .fig svg'), `정답 글이나 다음 단추가 화면 밖이에요 (${right})`)
  if (right === '바가지') { await settle(700); await shot('3-cups-done') }
  await page.click('#next', T)
}

// 4번 화면: 물 들이 재기
const reads = [[2000, '2 L', '200 mL'], [1400, '1 L 400 mL', '1 L 40 mL'], [4300, '4 L 300 mL', '4 L 30 mL']]
for (let i = 0; i < reads.length; i++) {
  const [ml, right, wrong] = reads[i]
  await page.waitForSelector('#pourin', T)
  await settle(i ? 1500 : 5000)
  if (i === 0) { await shot('4-tank-start'); check((await who()) === '흥부 아내', '4번 화면에서 흥부 아내의 부탁이 나오지 않았어요') }
  check(await page.evaluate(() => { const r = document.querySelector('#pourin').getBoundingClientRect(); return r.height >= 56 && r.bottom <= innerHeight }), '물통에 붓기 단추가 작거나 화면 밖이에요')
  await page.click('#pourin', T)
  if (i === 1) { await page.waitForTimeout(650); await shot('4-pouring') }
  await page.waitForSelector('.opt', T) // 물이 차오르면 얼마인지 물어요
  await page.waitForFunction((v) => window.__heungbu.measure.level() === v, ml, T).catch(() => errs.push(`CHECK 무대 물통의 물이 ${ml} mL 가 아니에요`))
  check((await who()) === '하늘', `눈금을 읽으라는 하늘의 말이 없어요 (${right})`)
  check(await inPanel('.fig svg, .opt, .ask, .cap'), `물통 그림이나 보기가 문제 칸 밖이에요 (${right})`)
  if (i === 1) { await settle(900); await shot('4-read') }
  await page.locator('.opt', { hasText: new RegExp(`^${wrong}$`) }).click(T)
  check((await page.locator('.hint').count()) === 1 && (await page.locator('.opt:disabled').count()) === 1 && (await who()) === '도담', `틀렸을 때 눈금 도움말이 없어요 (${right})`)
  check((await page.locator('.tk text.n').count()) === (ml % 1000) / 100, `작은 눈금 칸 번호 수가 달라요 (${right})`)
  check(await inPanel('.fig svg, .opt, .hint, .ask, .cap'), `도움말이 나오면 그림이나 글이 문제 칸 밖이에요 (${right})`)
  if (i === 1) { await settle(700); await shot('4-hint') }
  await page.locator('.opt', { hasText: new RegExp(`^${right}$`) }).click(T)
  await page.waitForSelector('#next', T)
  check((await page.locator('.answer').textContent()) === right, `정답 표시가 달라요 (${right})`)
  check(await nextOk() && await inPanel('.answer, .fig svg'), `정답 글이나 다음 단추가 화면 밖이에요 (${right})`)
  if (i === 2) { await settle(700); await shot('4-read-done') }
  await page.click('#next', T)
}
// L 와 mL 를 mL 로만 바꾸기
await page.waitForFunction(() => window.__heungbu.S.i === 3 && !!document.querySelector('.opt'), null, T)
await settle(1500)
check((await who()) === '도담', '단위를 바꾸는 문제에서 도담의 말이 없어요')
await page.locator('.opt', { hasText: /^430 mL$/ }).click(T)
check((await page.locator('.hint').count()) === 1 && (await page.locator('.opt:disabled').count()) === 1, '틀렸을 때 도움말이 없어요 (mL 로 바꾸기)')
check(await inPanel('.fig svg, .opt, .hint, .ask, .cap'), '그림이나 글이 문제 칸 밖이에요 (mL 로 바꾸기)')
await settle(700); await shot('4-unit-hint')
await page.locator('.opt', { hasText: /^4300 mL$/ }).click(T)
await page.waitForSelector('#next', T)
check((await page.locator('.answer').textContent()).replace(/\s/g, ' ') === '4 L 300 mL = 4300 mL', '정답 표시가 달라요 (mL 로 바꾸기)')
check(await nextOk() && await inPanel('.answer, .fig svg'), '정답 글이나 다음 단추가 화면 밖이에요 (mL 로 바꾸기)')
await settle(700); await shot('4-unit-done')
await page.click('#next', T)

// 5번 화면: 국 끓이기 (부엌으로 장면이 바뀌어요)
const cooks = [['4 L 700 mL', 4700, '4 L 600 mL'], ['3 L 400 mL', 3400, '6 L'], ['3 L 300 mL', 3300, '2 L 300 mL'], ['1 L 700 mL', 1700, '2 L 300 mL']]
for (let i = 0; i < cooks.length; i++) {
  const [text, ml, wrong] = cooks[i]
  await page.waitForFunction((k) => window.__heungbu.S.screen === 'cook' && window.__heungbu.S.i === k && !!document.querySelector('.opt'), i, T)
  await settle(i ? 1500 : 5000)
  if (i === 0) { await shot('5-add'); check((await who()) === '흥부 아내', '5번 화면에서 흥부 아내의 부탁이 나오지 않았어요') }
  check(await inPanel('.sum, .fig svg, .opt, .ask, .cap'), `물통 그림이나 세로셈이 문제 칸 밖이에요 (국 ${i + 1})`)
  await page.locator('.opt', { hasText: new RegExp(`^${wrong}$`) }).click(T)
  check((await page.locator('.hint').count()) === 1 && (await page.locator('.opt:disabled').count()) === 1 && (await who()) === '도담', `틀렸을 때 도움말이 없어요 (국 ${i + 1})`)
  check(await inPanel('.sum, .fig svg, .opt, .hint, .ask, .cap'), `도움말이 나오면 그림이나 글이 문제 칸 밖이에요 (국 ${i + 1})`)
  if (i === 2) { await settle(600); await shot('5-carry-hint') }
  await page.locator('.opt', { hasText: new RegExp(`^${text}$`) }).click(T)
  await page.waitForSelector('#next', T)
  check((await page.locator('.sum .res').textContent()).replace(/\s+/g, '') === text.replace(/\s+/g, ''), `세로셈 답이 달라요 (국 ${i + 1})`)
  await page.waitForFunction((v) => window.__heungbu.cook.level() === v, ml, T).catch(() => errs.push(`CHECK 무대 물통의 물이 ${ml} mL 가 아니에요 (국 ${i + 1})`))
  if (i === 0) { await settle(600); await shot('5-add-done') }
  if (i === 1) { await settle(1800); await shot('5-pot'); check(await page.evaluate(() => window.__heungbu.cook.potLevel() > 0.3), '솥에 물이 차지 않았어요') }
  if (i === 3) { await settle(1800); await shot('5-borrow-done') }
  check(await nextOk() && await inPanel('.sum, .fig svg, .cap'), `그림이나 다음 단추가 화면 밖이에요 (국 ${i + 1})`)
  await page.click('#next', T)
}

// 6번 화면: 끓는 동안 어림하기 (부엌에서 두 문제, 마당으로 장면이 바뀌어 두 문제)
const guesses = [['약 10 mL', '약 1 L', '흥부 아내'], ['약 10 L', '약 1 L', '흥부 아내'], ['약 200 g', '약 20 kg', '흥부'], ['약 5 kg', '약 50 g', '흥부']]
for (let i = 0; i < guesses.length; i++) {
  const [right, wrong, asker] = guesses[i]
  await page.waitForFunction((k) => window.__heungbu.S.screen === 'guess' && window.__heungbu.S.i === k && !!document.querySelector('.opt'), i, T)
  await settle(i === 0 ? 4200 : i === 2 ? 2500 : 1200)
  check((await who()) === asker, `6번 화면에서 ${asker}의 물음이 나오지 않았어요 (어림 ${i + 1})`)
  check(await page.evaluate(() => window.__heungbu.guess.shown()), `어림할 물건이 무대에 없어요 (어림 ${i + 1})`)
  check((await page.locator('.opt').count()) === 3 && await inPanel('.fig svg, .opt, .ask, .cap'), `그림이나 보기가 문제 칸 밖이에요 (어림 ${i + 1})`)
  check(await page.evaluate(() => [...document.querySelectorAll('.opt')].every((el) => el.getBoundingClientRect().height >= 56)), `보기 단추가 작아요 (어림 ${i + 1})`)
  if (i === 0) await shot('6-spoon')
  if (i === 2) await shot('6-gam')
  await page.locator('.opt', { hasText: new RegExp(`^${wrong}$`) }).click(T)
  check((await page.locator('.hint').count()) === 1 && (await page.locator('.opt:disabled').count()) === 1 && (await who()) === '도담', `틀렸을 때 도움말이 없어요 (어림 ${i + 1})`)
  check(await inPanel('.fig svg, .opt, .hint, .ask, .cap'), `도움말이 나오면 그림이나 글이 문제 칸 밖이에요 (어림 ${i + 1})`)
  if (i === 1) { await settle(600); await shot('6-jar-hint') }
  await page.locator('.opt', { hasText: new RegExp(`^${right}$`) }).click(T)
  await page.waitForSelector('#next', T)
  check((await page.locator('.answer').textContent()).replace(/\s/g, ' ').includes(right), `정답 글이 달라요 (어림 ${i + 1})`)
  if (i === 3) { await settle(600); await shot('6-bak-done') }
  check(await nextOk() && await inPanel('.answer, .fig svg, .cap'), `정답 글이나 다음 단추가 화면 밖이에요 (어림 ${i + 1})`)
  await page.click('#next', T)
}

// 7번 화면: 틀린 단위 찾기 (사립문으로 장면이 바뀌고 놀부가 찾아와요). 글 카드는 할 때마다 섞이니 글로 찾아 눌러요
const wrongs = [['황소', '달걀'], ['큰 물독', '국그릇'], ['금반지', '밤 한 톨'], ['숟가락', '꿀단지']]
for (let i = 0; i < wrongs.length; i++) {
  const [bad, fine] = wrongs[i]
  await page.waitForFunction((k) => window.__heungbu.S.screen === 'wrong' && window.__heungbu.S.i === k && !!document.querySelector('button.talk'), i, T)
  await settle(i === 0 ? 4500 : 1200)
  check((await who()) === '놀부', `7번 화면에서 놀부의 말이 나오지 않았어요 (찾기 ${i + 1})`)
  check(await page.evaluate(() => window.__heungbu.chars.nolbu.group.visible), `놀부가 무대에 없어요 (찾기 ${i + 1})`)
  check((await page.locator('button.talk').count()) === 3 && await inPanel('.talk, .ask'), `글 카드가 문제 칸 밖이에요 (찾기 ${i + 1})`)
  check(await page.evaluate(() => [...document.querySelectorAll('button.talk')].every((el) => el.getBoundingClientRect().height >= 56)), `글 카드가 작아요 (찾기 ${i + 1})`)
  if (i === 0) await shot('7-read')
  // 맞는 말을 일부러 눌러 봐요: 「맞는 말」 표시가 붙고 도움말이 나와요
  await page.locator('button.talk', { hasText: fine }).click(T)
  check((await page.locator('.hint').count()) === 1 && (await page.locator('button.talk:disabled').count()) === 1 && (await who()) === '도담', `맞는 말을 눌렀을 때 도움말이 없어요 (찾기 ${i + 1})`)
  check(await inPanel('.talk, .hint, .ask'), `도움말이 나오면 글 카드가 문제 칸 밖이에요 (찾기 ${i + 1})`)
  if (i === 1) { await settle(600); await shot('7-hint') }
  await page.locator('button.talk', { hasText: bad }).click(T)
  await page.waitForSelector('#next', T)
  check((await page.locator('p.talk.bad').textContent()).includes(bad) && (await who()) === '하늘', `틀린 말 표시가 달라요 (찾기 ${i + 1})`)
  if (i === 0) { await settle(350); await shot('7-done') }
  if (i === 3) { await settle(900); await shot('7-last-done') }
  check(await nextOk() && await inPanel('.talk, .answer'), `틀린 말 풀이나 다음 단추가 화면 밖이에요 (찾기 ${i + 1})`)
  await page.click('#next', T)
}

// 8번 화면: 바로 쓰기 (마루로 장면이 바뀌어요). [알맞은 단위, 일부러 눌러 볼 다른 단위, 놀부가 쓴 틀린 단위]
const fixes = [['kg', 'mL', 'g'], ['L', 'g', 'mL'], ['g', 'L', 'kg'], ['mL', 'kg', 'L']]
for (let i = 0; i < fixes.length; i++) {
  const [good, other, bad] = fixes[i]
  await page.waitForFunction((k) => window.__heungbu.S.screen === 'fix' && window.__heungbu.S.i === k && !!document.querySelector('.unit'), i, T)
  await settle(i === 0 ? 4500 : 1200)
  check((await who()) === (i ? '놀부' : '흥부'), `8번 화면에서 문제를 여는 말이 나오지 않았어요 (고치기 ${i + 1})`)
  check(await page.evaluate(() => { const c = window.__heungbu.chars; return c.nolbu.group.visible && c.nolbu.group.position.y > 0.4 && c.heungbu.group.position.y > 0.4 }), `놀부와 흥부가 마루에 없어요 (고치기 ${i + 1})`)
  check((await page.locator('.unit').count()) === 4 && (await page.locator(`.unit[data-u="${bad}"]:disabled`).count()) === 1 && (await page.locator('.unit:disabled').count()) === 1, `단위 단추가 달라요 (고치기 ${i + 1})`)
  check((await page.locator('.paper s').textContent()) === bad && await inPanel('.paper, .unit, .ask'), `종이나 단추가 문제 칸 밖이에요 (고치기 ${i + 1})`)
  check(await page.evaluate(() => [...document.querySelectorAll('.unit')].every((el) => el.getBoundingClientRect().height >= 56 && el.getBoundingClientRect().width >= 56)), `단위 단추가 작아요 (고치기 ${i + 1})`)
  if (i === 0) await shot('8-read')
  await page.click(`.unit[data-u="${other}"]`, T)
  check((await page.locator('.hint').count()) === 1 && (await page.locator('.unit:disabled').count()) === 2 && (await who()) === '도담', `다른 단위를 눌렀을 때 도움말이 없어요 (고치기 ${i + 1})`)
  check(await inPanel('.paper, .unit, .hint, .ask'), `도움말이 나오면 종이나 단추가 문제 칸 밖이에요 (고치기 ${i + 1})`)
  if (i === 2) { await settle(600); await shot('8-hint') }
  await page.click(`.unit[data-u="${good}"]`, T)
  await page.waitForSelector('#next', T)
  check((await page.locator('.paper .new').textContent()) === good && (await who()) === '놀부', `고쳐 쓴 단위가 달라요 (고치기 ${i + 1})`)
  if (i === 1) { await settle(500); await shot('8-done') }
  if (i === 3) { await settle(500); await shot('8-last-done') }
  check(await nextOk() && await inPanel('.paper, .answer'), `고친 종이나 다음 단추가 화면 밖이에요 (고치기 ${i + 1})`)
  await page.click('#next', T)
}

// 끝 화면: 모두 마당에 모여 인사해요
await page.waitForSelector('#again', T)
await settle(5200)
await shot('9-end')
check((await page.locator('.kicker').textContent()).includes('무게와 들이 복습 끝'), '끝 화면 글이 달라요')
check(['흥부', '놀부', '하늘', '도담'].includes(await who()), '끝 화면에 인사말이 없어요')
check(await page.evaluate(() => { const c = window.__heungbu.chars; return Object.values(c).every((p) => p.group.visible && p.group.position.y === 0) }), '끝 화면에 모두 모이지 않았어요')
check(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), '끝 화면이 넘쳐요')
await page.click('#again', T)
await page.waitForSelector('#start', T)
await settle(3000) // 첫 화면으로 돌아오면 부엌 지붕과 큰 박이 다시 보여야 해요
await shot('9-title-again')
check(await page.evaluate(() => window.__heungbu.cook.level() === 0 && window.__heungbu.cook.potLevel() === 0), '처음으로 돌아가도 물통이나 솥이 비워지지 않았어요')
check(await page.evaluate(() => !window.__heungbu.guess.shown()), '처음으로 돌아가도 어림 물건이 치워지지 않았어요')
check(await page.evaluate(() => !window.__heungbu.chars.nolbu.group.visible), '처음으로 돌아가도 놀부가 무대에 남아 있어요')
check(await page.evaluate(() => { const c = window.__heungbu.chars; return c.heungbu.group.position.y === 0 && c.haneul.group.position.y === 0 }), '처음으로 돌아가도 흥부가 마루에 남아 있어요')
check((await page.locator('#resume').count()) === 0, '끝까지 했는데도 이어서 하기가 보여요')

// 이어서 하기: 하다가 창을 닫아도, 다시 열면 그 화면부터 할 수 있어요
await page.click('#start', T)
await page.waitForSelector('#put', T)
check((await page.locator('#resume').count()) === 0 && await page.evaluate(() => localStorage.getItem('heungbu-at') === 'weigh'), '1번 화면에서 어디까지 했는지 적히지 않았어요')
await page.evaluate(() => localStorage.setItem('heungbu-at', 'cook'))
await page.reload(T)
await page.waitForSelector('#boot', { state: 'detached', ...T })
await page.waitForSelector('#resume', T)
await settle(2500)
await shot('9-resume')
check((await page.locator('#resume').textContent()).includes('5 국 끓이기'), '이어서 하기 단추 글이 달라요')
check(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth && ['#start', '#resume'].every((q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.height >= 56 && r.bottom <= innerHeight && r.right <= innerWidth })), '이어서 하기가 있는 첫 화면이 넘쳐요')
await page.click('#resume', T)
await page.waitForFunction(() => window.__heungbu.S.screen === 'cook' && window.__heungbu.S.i === 0 && !!document.querySelector('.opt'), null, T).catch(() => errs.push('CHECK 이어서 하기를 눌러도 5번 화면이 나오지 않아요'))
await settle(2500)
check((await who()) === '흥부 아내', '이어서 한 5번 화면에 흥부 아내의 부탁이 없어요')
console.log(JSON.stringify({ size: `${w}x${h}`, quality: await page.evaluate(() => window.__heungbu.quality()), errors: errs }, null, 1))
await b.close()
process.exit(errs.length ? 1 : 0)
