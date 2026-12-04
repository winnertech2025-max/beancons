import { expect, test } from '@playwright/test'

type QaState = { scenes: string[]; state: { avatar: string | null; stars: number } }

test.describe('Happy Farm opening flow', () => {
  test('Welcome stays balanced in a wide desktop viewport', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 2048, height: 1062 })
    await page.goto('/', { waitUntil: 'commit' })
    await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.scenes() ?? []), { timeout: 20_000 }).toContain('Welcome')
    await page.screenshot({ path: testInfo.outputPath('welcome-wide.png') })
    expect(await page.locator('.game-shell').evaluate(element => getComputedStyle(element, '::before').backgroundImage)).toContain('farm-overview.png')
  })

  test('Welcome portrait viewport presents the rotate safeguard', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.getByText('Hãy xoay ngang màn hình')).toBeVisible({ timeout: 20_000 })
    await page.screenshot({ path: testInfo.outputPath('welcome-portrait-rotate.png') })
  })

  test('never strands loading, then reaches Welcome and starts the avatar flow', async ({ page }, testInfo) => {
    const consoleErrors: string[] = []
    const failedRequests: string[] = []
    page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
    page.on('requestfailed', (request) => failedRequests.push(`${request.method()} ${request.url()}`))

    await page.goto('/', { waitUntil: 'commit' })
    // Media readiness differs under headless Chromium. The opening must never
    // strand the child whether it plays or uses App's explicit five-second handoff.
    await page.waitForTimeout(300)
    await page.screenshot({ path: testInfo.outputPath('loading-video.png') })

    await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.scenes() ?? []), { timeout: 20_000 }).toContain('Welcome')
    await page.screenshot({ path: testInfo.outputPath('welcome.png') })

    const canvas = page.locator('canvas')
    const box = await canvas.boundingBox()
    expect(box).not.toBeNull()
    const point = async (x: number, y: number) => page.mouse.click(box!.x + (x / 1536) * box!.width, box!.y + (y / 1024) * box!.height)
    // The complete supplied Help and Continue assets are clickable, then the
    // overlay closes without disturbing the welcome composition.
    await point(430, 767)
    await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.objects('Welcome').some(object => object.texture === 'drive-welcome-continue-2026'))).toBe(true)
    await page.mouse.move(box!.x + (768 / 1536) * box!.width, box!.y + (690 / 1024) * box!.height)
    await page.waitForTimeout(180)
    await page.screenshot({ path: testInfo.outputPath('welcome-help.png') })
    await point(768, 690)
    await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.objects('Welcome').some(object => object.texture === 'drive-welcome-continue-2026'))).toBe(false)
    // Real pointer click on the supplied-art start banner, not a scene jump test hook.
    await point(430, 622)
    await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.scenes() ?? []), { timeout: 3_000 }).toContain('Avatar')
    await page.mouse.move(box!.x + (470 / 1536) * box!.width, box!.y + (500 / 1024) * box!.height)
    await page.waitForTimeout(220)
    await page.screenshot({ path: testInfo.outputPath('avatar-girl-hover-animation.png') })
    await page.mouse.move(box!.x + (1066 / 1536) * box!.width, box!.y + (500 / 1024) * box!.height)
    await page.waitForTimeout(220)
    await page.screenshot({ path: testInfo.outputPath('avatar-hover-animation.png') })
    await point(470, 500)
    await expect.poll(() => page.evaluate(() => window.__HAPPY_FARM_QA__?.scenes() ?? []), { timeout: 3_000 }).toContain('Intro')
    const qa = await page.evaluate(() => ({ scenes: window.__HAPPY_FARM_QA__?.scenes() ?? [], state: window.__HAPPY_FARM_QA__?.state() })) as QaState
    expect(qa.state.avatar).toBe('girl')
    expect(consoleErrors).toEqual([])
    expect(failedRequests).toEqual([])
  })
})
