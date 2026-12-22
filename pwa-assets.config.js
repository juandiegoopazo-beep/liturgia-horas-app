import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Genera los íconos PNG de la PWA desde public/favicon.svg:  npm run icons
export default defineConfig({
  preset: minimal2023Preset,
  images: ['public/favicon.svg'],
})
