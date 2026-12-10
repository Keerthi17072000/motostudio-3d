import { expect, test } from '@playwright/test'

const routes = [
  { path: '/', heading: 'Design your ride.' },
  // Old pages from the multi-page version now redirect to the one page.
  { path: '/apex-400', heading: 'Design your ride.' },
  { path: '/configure', heading: 'Design your ride.' },
  { path: '/no-such-page', heading: 'Page not found' },
]

for (const { path, heading } of routes) {
  test(`${path} renders without console errors`, async ({ page }, testInfo) => {
    const errors: string[] = []
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await page.waitForTimeout(path === '/no-such-page' ? 500 : 6000) // let the 3D stage appear
    await page.screenshot({ path: `test-results/screens/${testInfo.project.name}${path.replace(/\W+/g, '-')}.png` })
    if (path === '/') await page.screenshot({ path: `test-results/screens/${testInfo.project.name}${path.replace(/\W+/g, '-')}-full.png`, fullPage: true })
    expect(errors).toEqual([])
  })
}

test('desktop nav jumps to a section of the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop nav is hidden on mobile')
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Colour' }).click()
  await expect(page).toHaveURL('/#colour')
  await expect(page.getByRole('heading', { name: 'Colour & finish' })).toBeInViewport()
})

test('mobile menu opens, navigates and closes', async ({ page, isMobile }, testInfo) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Menu' })
  await toggle.click()
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible()
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-menu-open.png` })
  await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Accessories' }).click()
  await expect(page).toHaveURL('/#accessories')
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Accessories' })).toBeInViewport()

  await page.getByRole('button', { name: 'Menu' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden()
})
