import { expect, test } from '@playwright/test'

// Software GPU in CI: reduced motion makes camera moves one frame each (see configurator.spec.ts).
test.use({ reducedMotion: 'reduce' })
test.setTimeout(180_000)

test('photo modes, photo limits, and opening a .glb on the stage', async ({ page, isMobile }) => {
  test.skip(isMobile, 'flow runs once on desktop')
  await page.goto('/#create')
  const viewer = page.locator('[data-viewer]')
  await expect(viewer).toHaveAttribute('data-paint', /\//, { timeout: 60_000 })

  // One photo mode keeps only one photo; several angles keeps up to four.
  const photos = page.locator('input[type=file][accept="image/*"]')
  const make = page.getByRole('button', { name: 'Make 3D model' })
  await expect(make).toBeDisabled()
  await photos.setInputFiles('public/favicon.svg')
  await photos.setInputFiles('public/images/accessories/windshield.svg') // replaces, never adds
  await expect(page.getByRole('list', { name: 'Chosen photos' }).getByRole('img')).toHaveCount(1)
  await page.locator('label', { hasText: 'Several angles' }).click()
  await expect(page.getByText('Closer to the real object all the way round')).toBeVisible()
  await photos.setInputFiles(['public/images/accessories/engine-guard.svg', 'public/images/accessories/luggage-rack.svg'])
  await expect(page.getByRole('list', { name: 'Chosen photos' }).getByRole('img')).toHaveCount(3)
  await page.getByRole('button', { name: 'Remove photo 1' }).click()
  await expect(page.getByRole('list', { name: 'Chosen photos' }).getByRole('img')).toHaveCount(2)
  await expect(make).toBeEnabled()

  // With the free Space unreachable, the visitor gets a plain error, not a hang.
  await page.route(/hf\.space|huggingface\.co/, (route) => route.abort())
  await make.click()
  await expect(page.getByRole('alert')).toContainText('Could not reach the free AI model', { timeout: 30_000 })

  const glb = page.locator('input[accept=".glb,model/gltf-binary"]')
  await glb.setInputFiles('public/favicon.svg')
  await expect(page.getByRole('alert')).toHaveText('“favicon.svg” is not a .glb file.')

  await glb.setInputFiles('public/models/apex-400.glb')
  await expect(viewer).toHaveAttribute('data-model', 'custom:apex-400.glb', { timeout: 60_000 })
  await page.getByRole('button', { name: 'Back to the Apex 400' }).click()
  await expect(viewer).not.toHaveAttribute('data-model', /custom/)
})
