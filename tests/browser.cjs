const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  server = require('../server.cjs')
async function run() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const b = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    executablePath: process.env.CHROMIUM_PATH || undefined,
  })
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 850 } })
    const errors = []
    p.on('pageerror', (err) => errors.push(err))
    let requests = 0
    await p.route('https://www.youtube-nocookie.com/**', (r) => {
      requests++
      return r.fulfill({ body: 'mock demo' })
    })
    await p.goto('http://127.0.0.1:' + server.address().port)
    assert.equal(await p.inputValue('#language'), 'en')
    assert.equal(await p.locator('html').getAttribute('lang'), 'en')
    await p.selectOption('#language', 'zh')
    await p.reload()
    assert.equal(await p.inputValue('#language'), 'zh')
    assert.equal(await p.locator('html').getAttribute('lang'), 'zh-CN')
    await p.selectOption('#language', 'en')
    await p.locator('nav button').nth(2).click()
    const buttons = p.locator('[data-move]')
    assert.equal(await buttons.count(), 43)
    assert.equal(requests, 0)
    const ids = new Set()
    for (const button of await buttons.all()) {
      await button.click()
      const url = await p.locator('#videoDialog iframe').getAttribute('src')
      assert.match(url, /^https:\/\/www.youtube-nocookie.com\/embed\/[\w-]{11}\?playsinline=1$/)
      ids.add(url)
      assert.equal(
        await p.locator('#videoDialog h2').innerText(),
        await button.getAttribute('data-move'),
      )
      await p.keyboard.press('Escape')
      await p.waitForSelector('iframe', { state: 'detached' })
    }
    assert.equal(ids.size, 43)
    await buttons.nth(4).click()
    await p.click('#videoDialog .primary')
    assert.equal(await p.inputValue('#type'), 'Hang Power Snatch')
    assert.equal(await p.inputValue('#angle'), '正面')
    await p.keyboard.press('Escape')
    await p.reload()
    assert.equal(await p.inputValue('#language'), 'en')
    await p.click('#tabs button:nth-child(6)')
    const t = await p.locator('#clock').innerText()
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 390)
    assert.doesNotMatch(
      (await p.locator('body').innerText()).replace('中文', ''),
      /[\u4e00-\u9fff]/,
    )
    await p.selectOption('#language', 'zh')
    assert.equal(await p.locator('#clock').innerText(), t)
    assert.match(await p.locator('#notes').innerText(), /判断依据/)
    if (process.env.LIFTLAB_MISS_VIDEO) {
      await p.click('main .primary')
      await p.setInputFiles('#file', process.env.LIFTLAB_MISS_VIDEO)
      await p.click('#run')
      await p.waitForSelector('#report h3', { timeout: 150000 })
      assert.match(await p.innerText('#report'), /疑似起身/)
      await p.selectOption('#language', 'en')
      assert.match(await p.innerText('#report'), /overhead support/)
      await p.evaluate(() => jump(7.31))
      await p.waitForFunction(() => document.querySelector('#notes').innerText.includes('Replay'))
      assert.doesNotMatch(await p.innerText('#notes'), /[一-龥]/)
      await p.click('#markMiss')
      assert.equal(await p.evaluate(() => JSON.parse(localStorage.liftLog)[0].review.t), 7.31)
      await p.selectOption('#resultPick', '1')
      assert.ok(await p.isHidden('#report'))
      console.log('Optional local regression clip passed')
    }
    assert.deepEqual(errors, [])
    console.log(
      'A1/A4 passed: mobile locale, playback position, 43 dialogs, no live YouTube requests',
    )
  } finally {
    await b.close()
  }
}
run()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => server.close())
