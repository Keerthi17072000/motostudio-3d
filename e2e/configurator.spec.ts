import { expect, test, type Page } from '@playwright/test'

// data-paint is written by the 3D model after it repaints the real material: "<paint>/<finish>/<material hex>".
// The software GPU in CI renders a frame in about a second. Reduced motion makes the camera cut instead of glide,
// so each scroll costs one frame instead of dozens. Normal motion is covered by the route tests.
test.use({ reducedMotion: 'reduce' })
test.setTimeout(180_000)

const paintAttr = (page: Page) => page.locator('[data-viewer]')
const total = (page: Page) => page.getByTestId('total-price')

async function openConfigurator(page: Page, path = '/') {
  const errors: string[] = []
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto(path)
  await expect(paintAttr(page)).toHaveAttribute('data-paint', /\//, { timeout: 60_000 })
  return errors
}

test.describe('build your bike on the page', () => {
  test.skip(({ isMobile }) => isMobile, 'full flow runs once on desktop; mobile gets the layout check below')

  test('real GLB loads and paint + finish change the material, not the whole bike', async ({ page }) => {
    const errors = await openConfigurator(page)
    await expect(paintAttr(page)).toHaveAttribute('data-paint', 'racing-red/gloss/b3150f')
    await expect(total(page)).toHaveText('$7,490')

    await page.locator('label', { hasText: 'Midnight Blue' }).click()
    await expect(paintAttr(page)).toHaveAttribute('data-paint', 'midnight-blue/gloss/14234a')
    await expect(page.getByTestId('selected-paint')).toHaveText('Midnight Blue')
    await expect(total(page)).toHaveText('$7,740')

    await page.locator('label', { hasText: 'Matte' }).click()
    await expect(paintAttr(page)).toHaveAttribute('data-paint', 'midnight-blue/matte/14234a')
    await expect(total(page)).toHaveText('$8,090')

    await page.getByRole('heading', { name: 'Colour & finish' }).scrollIntoViewIfNeeded()
    await page.waitForTimeout(3000)
    await page.screenshot({ path: 'test-results/screens/desktop-configurator-blue-matte.png' })
    expect(errors).toEqual([])
  })

  test('accessories add, remove, never duplicate, and update the price', async ({ page }) => {
    await openConfigurator(page)
    await page.getByRole('button', { name: 'Add Flyscreen windshield' }).click()
    await expect(total(page)).toHaveText('$7,724') // 7490 + 189 + 45 installation
    await expect(page.getByRole('button', { name: 'Remove Flyscreen windshield' })).toHaveAttribute('aria-pressed', 'true')
    // data-accessories is written by the 3D stage: it lists the accessory models fitted to the bike.
    await expect(paintAttr(page)).toHaveAttribute('data-accessories', 'windshield')
    await page.getByRole('button', { name: 'Add Engine guard' }).click()
    await expect(total(page)).toHaveText('$8,013')
    await expect(paintAttr(page)).toHaveAttribute('data-accessories', 'windshield engine-guard')
    await page.screenshot({ path: 'test-results/screens/desktop-configurator-accessories.png' })

    await page.getByRole('button', { name: 'Remove Flyscreen windshield' }).click()
    await expect(total(page)).toHaveText('$7,779')
    await expect(paintAttr(page)).toHaveAttribute('data-accessories', 'engine-guard')

    await page.getByRole('button', { name: 'Comfort' }).click()
    await expect(page.getByText('No comfort accessories for the Apex 400 yet.')).toBeVisible()
  })

  test('save, reset, restore and remembered selection', async ({ page }) => {
    await openConfigurator(page)
    await page.locator('label', { hasText: 'Desert Sand' }).click()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText('Build saved on this device.')).toBeVisible()

    await page.getByRole('button', { name: 'Reset build' }).click()
    await expect(total(page)).toHaveText('$7,490')
    await expect(paintAttr(page)).toHaveAttribute('data-paint', 'racing-red/gloss/b3150f')

    await page.getByRole('button', { name: 'Restore' }).click()
    await expect(page.getByTestId('selected-paint')).toHaveText('Desert Sand')

    await page.reload()
    await expect(page.getByTestId('selected-paint')).toHaveText('Desert Sand')
    await expect(paintAttr(page)).toHaveAttribute('data-paint', /^desert-sand\//, { timeout: 60_000 })
  })

  test('share link round-trips a build and rejects bad links safely', async ({ page }) => {
    await openConfigurator(page)
    await page.locator('label', { hasText: 'Arctic White' }).click()
    await page.locator('label', { hasText: 'Metallic' }).click()
    await page.getByRole('button', { name: 'Add Rear luggage rack' }).click()
    await page.getByRole('button', { name: 'Share' }).click()
    const link = await page.getByTestId('share-link').inputValue()
    expect(link).toContain('/?build=arctic-white.metallic.luggage-rack')
    const expected = await total(page).textContent()

    await page.evaluate(() => localStorage.clear())
    await page.goto(new URL(link).pathname + new URL(link).search)
    await expect(page.getByText('Shared build loaded.')).toBeVisible()
    await expect(total(page)).toHaveText(expected!)
    await expect(paintAttr(page)).toHaveAttribute('data-paint', /^arctic-white\/metallic\//, { timeout: 60_000 })

    await page.goto('/?build=pink.shiny.jetpack')
    await expect(page.getByText('That share link was incomplete or invalid')).toBeVisible()
    await expect(total(page)).toHaveText('$7,490')
  })
})

test('mobile layout has no sideways scroll', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  const errors = await openConfigurator(page)
  await page.getByRole('heading', { name: 'Colour & finish' }).scrollIntoViewIfNeeded()
  await page.waitForTimeout(3000)
  await page.screenshot({ path: 'test-results/screens/mobile-configurator.png' })
  await page.screenshot({ path: 'test-results/screens/mobile-configurator-full.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  expect(errors).toEqual([])
})
