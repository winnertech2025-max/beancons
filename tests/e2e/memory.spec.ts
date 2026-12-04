import { expect, test } from '@playwright/test'

test('Memory Home portrait viewport keeps the rotate safeguard', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.getByText('Hãy xoay ngang màn hình')).toBeVisible({ timeout: 20_000 })
  await page.screenshot({ path: testInfo.outputPath('memory-portrait-rotate.png') })
})

test('Memory Home theme and card input keep the active round stable', async ({ page }, testInfo) => {
  test.setTimeout(90_000)
  const errors: string[] = []; const failures: string[] = []
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('requestfailed', request => { if (request.failure()?.errorText !== 'net::ERR_ABORTED') failures.push(request.url()) })
  await page.goto('/', { waitUntil: 'commit' })
  await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.scenes() ?? []), { timeout: 20_000 }).toContain('Welcome')
  await page.evaluate(() => window.__HAPPY_FARM_QA__?.start('MemoryHome'))
  const canvas = page.locator('canvas'); await expect(canvas).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.scenes().at(-1)), { timeout: 35_000 }).toBe('MemoryHome')
  const point = async (x: number, y: number) => { const b = await canvas.boundingBox(); if (!b) throw new Error('Canvas missing'); await page.mouse.click(b.x + x / 1536 * b.width, b.y + y / 1024 * b.height) }

  // Script 2026 requires topic → level → vocabulary preview → card round.
  await page.screenshot({ path: testInfo.outputPath('memory-topics.png') })
  await point(465, 390)
  await page.waitForTimeout(350)
  await page.screenshot({ path: testInfo.outputPath('memory-level-select.png') })
  await point(490, 340); await page.waitForTimeout(350)
  await point(768, 900); await page.waitForTimeout(450)
  // The actual card coordinates depend on the shuffled board; screen capture
  // below is reviewed with the authored cards visible, while this probe keeps
  // navigation and initial interaction on a real pointer path.
  await page.waitForTimeout(1_100)
  await page.screenshot({ path: testInfo.outputPath('memory-round-stable.png') })

  // Level 1 has four shuffled cards. These six pair attempts cover every
  // possible two-pair arrangement using only real pointer input.
  const cards: Array<[number, number]> = [[541, 360], [768, 360], [995, 360], [541, 600]]
  for (const [first, second] of [[0,1],[2,3],[0,2],[1,3],[0,3],[1,2]]) {
    await point(...cards[first]); await point(...cards[second]); await page.waitForTimeout(950)
    const complete = await page.evaluate(() => window.__HAPPY_FARM_QA__?.objects('MemoryHome').some(object => object.text?.includes('WONDERFUL!')))
    if (complete) break
  }
  await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.objects('MemoryHome').some(object => object.text?.includes('WONDERFUL!'))), { timeout: 4_000 }).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('memory-level-complete-auto.png') })
  await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.objects('MemoryHome').some(object => object.text?.includes('LEVEL 2') || object.labels?.some(label => label.includes('LEVEL 2')))), { timeout: 4_000 }).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('memory-level2-auto-preview.png') })
  expect(errors).toEqual([]); expect(failures).toEqual([])
})
