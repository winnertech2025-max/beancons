import { expect, test } from '@playwright/test'

test('Farm Map portrait viewport presents the rotate instruction', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.getByText('Hãy xoay ngang màn hình')).toBeVisible({ timeout: 20_000 })
  await page.screenshot({ path: testInfo.outputPath('map-portrait-rotate.png') })
})

test('every illustrated Farm Map destination is available without completion gating', async ({ page }, testInfo) => {
  // Seven Phaser scenes stream their own illustration bundles. On the supported
  // macOS browser this full visual pass can exceed one minute even though every
  // destination succeeds, so keep the QA budget above the actual audit time.
  test.setTimeout(90_000)
  const errors: string[] = []
  const failures: string[] = []
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  // Scene changes can intentionally cancel an in-flight SFX fetch. It is not
  // a missing game asset, so keep real request failures visible without
  // flagging a browser cancellation as an asset regression.
  page.on('requestfailed', request => {
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') failures.push(request.url())
  })
  await page.goto('/', { waitUntil: 'commit' })
  await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.scenes() ?? []), { timeout: 20_000 }).toContain('Welcome')
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  const point = async (x: number, y: number) => {
    const box = await canvas.boundingBox(); if (!box) throw new Error('Canvas missing')
    await page.mouse.click(box.x + x / 1536 * box.width, box.y + y / 1024 * box.height)
  }
  const move = async (x: number, y: number) => {
    const box = await canvas.boundingBox(); if (!box) throw new Error('Canvas missing')
    await page.mouse.move(box.x + x / 1536 * box.width, box.y + y / 1024 * box.height)
  }
  const zones: Array<[string, number, number, string]> = [
    ['crop', 1190, 714, 'CropFarm'], ['cow', 1124, 333, 'CowFarm'], ['chicken', 507, 515, 'ChickenFarm'],
    ['lake', 757, 465, 'FishingLake'], ['sheep', 1252, 558, 'SheepFarm'], ['home', 360, 310, 'MemoryHome'], ['warehouse', 770, 265, 'Warehouse'],
  ]
  await page.evaluate(() => window.__HAPPY_FARM_QA__?.start('FarmMap'))
  await page.waitForTimeout(250)
  await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.objects('FarmMap').filter(object => object.texture?.startsWith('map-sign-')).length ?? 0)).toBe(7)
  await page.screenshot({ path: testInfo.outputPath('map-signs.png') })
  await move(507, 515); await page.waitForTimeout(220)
  await page.screenshot({ path: testInfo.outputPath('map-chicken-sign-hover.png') })
  await move(757, 465); await page.waitForTimeout(220)
  await page.screenshot({ path: testInfo.outputPath('map-pond-sign-hover.png') })
  await move(1190, 714); await page.waitForTimeout(220)
  await page.screenshot({ path: testInfo.outputPath('map-crop-sign-hover.png') })
  for (const [label, x, y, scene] of zones) {
    await point(x, y)
    await expect.poll(() => page.evaluate(() => (window.__HAPPY_FARM_QA__?.scenes() ?? []).at(-1)), { timeout: 6_000 }).toBe(scene)
    await page.screenshot({ path: testInfo.outputPath(`map-${label}.png`) })
    // Sheep Farm now opens with its authored feed-the-sheep introduction;
    // its three-level interaction is covered by sheep.spec.ts rather than
    // assuming an unrelated former jump-button flow here.
    await point(104, 70)
    await expect.poll(() => page.evaluate(() => (window.__HAPPY_FARM_QA__?.scenes() ?? []).at(-1)), { timeout: 4_000 }).toBe('FarmMap')
  }
  expect(errors).toEqual([])
  expect(failures).toEqual([])
})
