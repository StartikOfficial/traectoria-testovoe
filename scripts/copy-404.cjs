// Copy dist/index.html to dist/404.html so GitHub Pages will serve the SPA on unknown paths.
// This is a tiny post-build helper that's run automatically after `npm run build`.
const fs = require('fs')
const path = require('path')

const distIndex = path.resolve(__dirname, '../dist/index.html')
const dist404 = path.resolve(__dirname, '../dist/404.html')

try {
  if (fs.existsSync(distIndex)) {
    fs.copyFileSync(distIndex, dist404)
    console.log('Created dist/404.html (SPA fallback)')
  } else {
    console.warn('dist/index.html not found, skipping 404 copy')
  }
} catch (err) {
  console.error('Failed to create 404.html:', err)
  process.exit(1)
}
