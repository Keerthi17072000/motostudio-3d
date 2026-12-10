import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Unit tests live next to the code (src/**); e2e/ belongs to Playwright.
  test: { include: ['src/**/*.test.ts'] },
})
