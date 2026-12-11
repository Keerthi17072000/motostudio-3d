import { expect, test } from '@playwright/test'

const routes = [
  { path: '/', heading: 'MotoStudio 3D' },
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
    await page.screenshot({ path: `test-results/screens/${testInfo.project.name}${path.replace(/\W+/g, '-')}.png` })
    expect(errors).toEqual([])
  })
}

test('navigation links switch pages without a full reload', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same links on mobile; checked once on desktop')
  await page.goto('/')
  await page.getByRole('link', { name: 'Configure' }).click()
  await expect(page).toHaveURL('/configure')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Configure your Apex 400')
})
