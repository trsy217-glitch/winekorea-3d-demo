import { chromium } from 'playwright'
import { spawn } from 'node:child_process'

const OUT = '/workspace/repos/winekorea-3d/shots/'
const BASE = 'http://127.0.0.1:4180/?q=low'

const server = spawn('python3', ['-m', 'http.server', '4180', '--bind', '127.0.0.1'], {
  cwd: '/workspace/repos/winekorea-3d/dist',
  stdio: 'ignore',
})
await new Promise((r) => setTimeout(r, 1200))

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
})
const errors = []
const log = (...a) => console.log(...a)

const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('console: ' + m.text())
})

await page.setDefaultTimeout(120000)
await page.goto(BASE, { waitUntil: 'load', timeout: 60000 })
await page.waitForFunction(() => window.__wk && window.__wk.frames > 2, null, { timeout: 120000 })
await page.waitForTimeout(1200)
await page.screenshot({ path: OUT + 'd00-intro.png' })

await page.click('#btn-start')
await page.waitForTimeout(2600)
await page.screenshot({ path: OUT + 'd01-garden.png' })

const state = async () => page.evaluate(() => ({
  zone: window.__wk.current,
  pos: window.__wk.rig.pos.toArray().map((n) => +n.toFixed(2)),
  yaw: +window.__wk.rig.yaw.toFixed(2),
}))
log('start', JSON.stringify(await state()))

// ---- 드래그 시선 + 경계 확인
await page.mouse.move(720, 450)
await page.mouse.down()
await page.mouse.move(1050, 470, { steps: 12 })
await page.mouse.up()
await page.waitForTimeout(600)
log('after drag', JSON.stringify(await state()))

// ---- 바닥 탭 이동
await page.mouse.click(720, 700)
await page.waitForTimeout(1400)
log('after tap walk', JSON.stringify(await state()))

// ---- 존 2 : 오크통 토굴
await page.click('.zone-tab[data-zone="cellar"]')
await page.waitForFunction(() => window.__wk.current === 'cellar', null, { timeout: 30000 })
await page.waitForTimeout(1800)
await page.screenshot({ path: OUT + 'd02-cellar.png' })
log('cellar', JSON.stringify(await state()))

// 토굴 안쪽으로 걷기
await page.mouse.click(720, 620)
await page.waitForTimeout(1600)
await page.screenshot({ path: OUT + 'd02b-cellar-walk.png' })
log('cellar walk', JSON.stringify(await state()))

// ---- 존 3 : 족욕
await page.click('.zone-tab[data-zone="footbath"]')
await page.waitForFunction(() => window.__wk.current === 'footbath', null, { timeout: 30000 })
await page.waitForTimeout(1800)
await page.screenshot({ path: OUT + 'd03-footbath.png' })
log('footbath', JSON.stringify(await state()))

// ---- 존 4 : 라운지
await page.click('.zone-tab[data-zone="lounge"]')
await page.waitForFunction(() => window.__wk.current === 'lounge', null, { timeout: 30000 })
await page.waitForTimeout(1800)
await page.screenshot({ path: OUT + 'd04-lounge.png' })
log('lounge', JSON.stringify(await state()))

// ---- 제품 클릭 (와인병)
const proj = await page.evaluate(() => {
  let target = null
  window.__wk.scene.traverse((o) => {
    if (o.userData && o.userData.id === 'product:wine') target = o
  })
  if (!target) return null
  const v = new (window.__wk.camera.position.constructor)()
  target.getWorldPosition(v)
  v.project(window.__wk.camera)
  return [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight]
})
log('product pos', JSON.stringify(proj))
if (proj) {
  await page.mouse.click(proj[0], proj[1])
  await page.waitForSelector('#sheet:not([hidden])', { timeout: 8000 }).catch(() => log('!! product sheet not opened'))
  await page.waitForTimeout(500)
  await page.screenshot({ path: OUT + 'd05-product-card.png' })
  log('product sheet', await page.evaluate(() => document.querySelector('#sheet h4')?.textContent))
  await page.click('.sheet-close')
}

// ---- 예약 모달
await page.click('#btn-book')
await page.waitForSelector('#sheet:not([hidden])')
await page.waitForTimeout(400)
await page.screenshot({ path: OUT + 'd06-book.png' })
// CEO 패키지 선택 → 최소 인원 30 자동
await page.click('.pkg[data-pkg="ceo"]')
await page.waitForTimeout(250)
log('people after ceo', await page.inputValue('#bk-people'))
await page.fill('#bk-name', '이소영')
await page.fill('#bk-phone', '010-9190-0906')
await page.waitForTimeout(200)
await page.screenshot({ path: OUT + 'd07-book-filled.png' })
await page.click('#bk-submit')
await page.waitForTimeout(600)
await page.screenshot({ path: OUT + 'd08-receipt.png' })
log('receipt', await page.evaluate(() => document.querySelector('.receipt .no')?.textContent))
await page.click('.receipt [data-close]')
await page.waitForTimeout(300)

// ---- MR 모달 + 스탬프
await page.click('#btn-mr')
await page.waitForSelector('#sheet:not([hidden])')
await page.waitForTimeout(400)
for (const s of ['arch', 'barrel', 'tub', 'lounge']) {
  await page.click(`.stamp[data-stamp="${s}"]`)
  await page.waitForTimeout(180)
}
await page.screenshot({ path: OUT + 'd09-mr.png' })
log('stamp count', await page.textContent('#stamp-count'))
await page.click('.sheet-close')

// ---- 조작 안내
await page.click('#btn-help')
await page.waitForTimeout(400)
await page.screenshot({ path: OUT + 'd10-help.png' })
await page.click('.sheet-close')

// ---- 모바일 뷰포트
const mob = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',
})
mob.on('pageerror', (e) => errors.push('m pageerror: ' + e.message))
await mob.setDefaultTimeout(120000)
await mob.goto(BASE, { waitUntil: 'load', timeout: 60000 })
await mob.waitForFunction(() => window.__wk && window.__wk.frames > 2, null, { timeout: 120000 })
await mob.waitForTimeout(900)
await mob.screenshot({ path: OUT + 'm00-intro.png' })
await mob.tap('#btn-start')
await mob.waitForTimeout(2600)
await mob.screenshot({ path: OUT + 'm01-garden.png' })
await mob.tap('.zone-tab[data-zone="cellar"]')
await mob.waitForFunction(() => window.__wk.current === 'cellar', null, { timeout: 30000 })
await mob.waitForTimeout(1600)
await mob.screenshot({ path: OUT + 'm02-cellar.png' })
await mob.tap('.zone-tab[data-zone="footbath"]')
await mob.waitForTimeout(1800)
await mob.screenshot({ path: OUT + 'm03-footbath.png' })
await mob.tap('.zone-tab[data-zone="lounge"]')
await mob.waitForTimeout(1800)
await mob.screenshot({ path: OUT + 'm04-lounge.png' })
await mob.tap('#btn-book')
await mob.waitForTimeout(600)
await mob.screenshot({ path: OUT + 'm05-book.png' })

// 성능 · 크기
const perf = await page.evaluate(() => ({
  calls: window.__wk.scene.children.length,
  fps: window.__wk.frames,
  mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
}))
log('perf', JSON.stringify(perf))
log('ERRORS', JSON.stringify(errors))

await browser.close()
server.kill()
