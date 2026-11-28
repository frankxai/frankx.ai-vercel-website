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
