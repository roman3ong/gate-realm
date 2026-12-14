const { chromium } = require('playwright'),
  assert = require('node:assert')
;(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--no-sandbox'],
  })
  try {
    let errors = []
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await p.goto('http://127.0.0.1:3000/' + (process.argv[2] || 'index.html'))
    let query = (v) => p.evaluate(v),
      run = (...acts) =>
        p.evaluate((acts) => acts.forEach((a) => action(a)), acts)
    await p.waitForTimeout(400)
    const click = (id) =>
      p
        .locator('[data-act="' + id + '"]')
        .last()
        .click({ timeout: 2000 })
    await p
      .locator('[data-act="card2"]')
      .dragTo(p.locator('[data-act="site0"]'))
    await p.waitForTimeout(200)
    console.log('drag', await query('s.gates[0]'))
    await run(
      'pause',
      'retry',
      'restart',
      'card3',
      'site4',
      'card5',
      'site2',
      'card2',
      'site0',
      'forge',
      'focus2',
      'level',
      'tier',
      'close',
    )
    await p.reload()
    await p.waitForTimeout(200)
    assert(
      await query(
        's.ap===0&&s.gates[0].t===2&&profile.lv[2]===2&&profile.tier[2]===1',
      ),
    )
    await query('setInterval(()=>{if(busy&&!paused)clock+=1000},10)')
    for (let turn = 0; turn < 20 && !(await query('s.result')); turn++) {
      if (await query('s.options'))
        await run('gift' + (await query('s.options[1]')))
      if ([1, 2, 3, 4].includes(turn))
        await run('site' + (turn < 3 ? 2 : 4), 'raise')
      if (turn === 5) {
        await run('site4', 'fuse', 'site2')
        console.log('fusion', await query('s.gates[4]'))
      }
      if (turn === 7 && (await query('s.charge===100'))) await run('power')
      await query('fight()')
      console.log(
        'turn',
        turn + 1,
        await query(
          '[s.kills,s.hp,s.allies.length,s.foes.length,s.charge,s.ap]',
        ),
      )
    }
    console.log(await query('s.result'))
    assert(await query('s.result.stars>0'))
    await p.waitForTimeout(400)
    await p.screenshot({ path: 'win.jpg' })
    await click('next')
    assert(await query('s.level===2&&s.round===1&&profile.gold>=250'))
    await query(
      '(async()=>{for(let i=0;i<20&&!s.result;i++){if(s.options)action("gift"+s.options[1]);await fight()}})()',
    )
    console.log('lose', await query('s.result'))
    assert(await query('s.result.stars===0'))
    await click('restart')
    await click('map')
    await click('stage1')
    await p.setViewportSize({ width: 400, height: 850 })
    await p.waitForTimeout(300)
    await p.screenshot({ path: 'portrait.jpg' })
    console.log('errors', errors)
    assert(!errors.length)
  } finally {
    await b.close()
  }
})()
