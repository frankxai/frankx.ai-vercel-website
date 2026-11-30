import { expect, test } from '@playwright/test'

for (const width of [320, 390, 768, 1440]) {
  test(`Vibe OS contents fit at ${width}px and open the selected guide section`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/products/vibe-os')
    const contents = page.locator('#inspect-files')
    const panel = contents.getByRole('tabpanel')
    const tabs = contents.getByRole('tab')
    await tabs.first().focus()
    await page.keyboard.press('ArrowDown')
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')

    const bounds = await contents.boundingBox()
    const preview = await panel.boundingBox()
    expect(bounds).toBeTruthy()
    expect(preview).toBeTruthy()
    expect(preview!.x + preview!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width)
    expect(await panel.locator('pre').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)

    await panel.getByRole('link', { name: /creative states and energy tracking/i }).click()
    await expect(page).toHaveURL(/\/products\/vibe-os\/docs#core-concepts$/)
    await expect(page.locator('#core-concepts')).toBeInViewport()
  })
}

test('selecting a planned module never exposes a delivery link', async ({ page }) => {
  await page.goto('/products/creative-ai-toolkit')
  const contents = page.locator('#inspect-files')
  await contents.getByRole('tab').nth(1).click()
  await expect(contents.getByRole('tabpanel')).toBeVisible()
  await expect(contents.getByRole('tabpanel').getByRole('link')).toHaveCount(0)
})

for (const input of ['pointer', 'keyboard'] as const) {
  test(`opening a published section records its public identifiers once by ${input}`, async ({ page }) => {
    await page.route('**/_vercel/insights/**', route => route.abort())
    await page.addInitScript(() => {
      Object.defineProperty(window, 'va', {
        configurable: true,
        value: (command: string, event: { name?: string; data?: unknown }) => {
          if (command !== 'event' || event?.name !== 'product_preview_opened') return
          const calls = JSON.parse(sessionStorage.getItem('sample-opens') || '[]')
          calls.push(event.data)
          sessionStorage.setItem('sample-opens', JSON.stringify(calls))
        },
      })
    })

    await page.goto('/products/vibe-os')
    const contents = page.locator('#inspect-files')
    await contents.getByRole('tab').nth(1).click()
    const link = contents.getByRole('link', { name: /creative states and energy tracking/i })
    await link.focus()
    expect(await page.evaluate(() => sessionStorage.getItem('sample-opens'))).toBeNull()
    if (input === 'keyboard') await link.press('Enter')
    else await link.click()
    await expect(page).toHaveURL(/\/products\/vibe-os\/docs#core-concepts$/)
    expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('sample-opens') || '[]'))).toEqual([
      { product: 'vibe-os', section: 'core-concepts' },
    ])
  })
}
