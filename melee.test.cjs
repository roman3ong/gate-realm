// Run against the served version in a fresh browser profile.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--no-sandbox'],
  })
  try {
    const p = await browser.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:3000/')
    const click = (id) =>
      p
        .locator('[data-act="' + id + '"]')
        .last()
        .click()
    const step = async () => {
      const round = await p.evaluate(() => s.round)
      await click('end')
      await p.waitForFunction((r) => !busy && s.round > r, round)
    }
    const duels = () =>
      p.evaluate(() =>
        s.foes
          .filter((u) => u.opponent)
          .map((u) => {
            const a = s.allies.find((a) => a.id === u.opponent)
            return { foe: u.id, dragon: a.id, hp: u.hp, allyHp: a.hp, d: u.d, allyD: a.d }
          }),
      )
    await p.evaluate(() => start(2))
    await click('card3')
    await click('site4')
    await step()
    const first = await duels()
    assert.equal(first.length, 2)
    assert.equal(new Set(first.map((x) => x.dragon)).size, 2)
    for (const pair of first) {
      assert(pair.d < pair.allyD)
      assert.equal(pair.hp, 2)
      assert.equal(pair.allyHp, 4)
    }
    assert(await p.evaluate(() => s.foes.length === 9 && s.foes.find((u) => u.id === 3).d === 8.02))
    await p.reload()
    assert.deepEqual(await duels(), first)
    await click('end')
    await p.waitForFunction(
      () =>
        busy &&
        s.foes.some((u) => u.id === 1 && u.opponent && s.allies.length === 4 && s.allies[2].from != null),
    )
    const current = await duels()
    assert.deepEqual(
      current.filter((pair) => pair.foe <= 2),
      first,
    )
    assert.equal(current.length, 4)
    await p.waitForFunction(() => !busy)
    assert(await p.evaluate(() => s.foes.every((u) => u.id !== 1 && u.id !== 2)))
    // An armored survivor can only march again after the defender falls.
    await p.evaluate(() => start(3))
    await click('card3')
    await click('site4')
    await step()
    const survivor = await p.evaluate(() => s.foes.find((u) => u.id === 1))
    assert(survivor.hp > 0 && !survivor.opponent && survivor.d < 8)
    await click('site4')
    await click('sell')
    await step()
    assert.equal(await p.evaluate(() => s.foes.find((u) => u.id === 1).d), survivor.d + 4)
    assert.deepEqual(errors, [])
    console.log('Passed: contact, bypass, wave overlap, saved locks, continued duel, release after death')
  } finally {
    await browser.close()
  }
})()
