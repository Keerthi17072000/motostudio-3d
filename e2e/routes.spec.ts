import { expect, test } from '@playwright/test'

const routes = [
  { path: '/', heading: 'Design your ride.' },
  { path: '/apex-400', heading: 'Apex 400' },
  { path: '/configure', heading: 'Configure your Apex 400' },
  { path: '/no-such-page', heading: 'Page not found' },
]

for (const { path, heading } of routes) {
  test(`${path} renders without console errors`, async ({ page }, testInfo) => {
    const errors: string[] = []
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await page.waitForTimeout(path === '/' ? 6000 : 500) // let the hero model and images appear
    await page.screenshot({ path: `test-results/screens/${testInfo.project.name}${path.replace(/\W+/g, '-')}.png` })
    if (path !== '/configure') await page.screenshot({ path: `test-results/screens/${testInfo.project.name}${path.replace(/\W+/g, '-')}-full.png`, fullPage: true })
    expect(errors).toEqual([])
  })
}

test('desktop nav switches pages and marks the active link', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop nav is hidden on mobile')
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await nav.getByRole('link', { name: 'Configurator' }).click()
  await expect(page).toHaveURL('/configure')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Configure your Apex 400')
  await expect(nav.getByRole('link', { name: 'Configurator' })).toHaveAttribute('aria-current', 'page')
})

test('mobile menu opens, navigates and closes', async ({ page, isMobile }, testInfo) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Menu' })
  await toggle.click()
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible()
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-menu-open.png` })
  await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Apex 400' }).click()
  await expect(page).toHaveURL('/apex-400')
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden()

  await page.getByRole('button', { name: 'Menu' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden()
})
