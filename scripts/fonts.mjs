import { copyFileSync } from 'node:fs'

for (const family of ['jersey-10', 'silkscreen']) {
  copyFileSync(`node_modules/@fontsource/${family}/LICENSE`, `dist/${family}-license.txt`)
}
