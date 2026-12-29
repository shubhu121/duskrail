import { Pixel } from './pixel'
import { hash, random } from './world'

export function migration(s: Pixel, t: number, seed: number) {
  const x = Math.round(s.w + 165 - ((t * 6 + s.w * 0.415 + 165) % (s.w + 330)))
  const y = Math.round(s.h * 0.191 + Math.sin(t * 0.6) * 5)
  const phase = t * 1.5
  const rim = '#abfff8'
  const shade = '#342c70'
  const belly = '#79dbef'
  const rand = random(seed)
  s.glow(x + 45, y, 68, '#70e3ff38')
  for (let i = 0; i < 64; i++) {
    const a = (rand() + t * 0.23) % 1
    const px = x + 12 + a * 160
    const py = y + Math.sin(a * 7 + phase) * 9 + (rand() - 0.5) * 42
    s.c.globalAlpha = (1 - a) * (0.66 + 0.3 * Math.cos(i + phase))
    if (i % 9 === 0) s.star(px, py, rim, 1)
    else s.rect(px, py, 1, 1, rim)
  }
  s.c.globalAlpha = 1
  const tail = (i: number) => -12 * (i / 105) ** 2 + Math.sin(phase - i * 0.04) * 10 * (i / 105) ** 2
  for (let i = 0; i < 26; i++) {
    const reach = i / 26
    const bottom = 17 * reach ** 0.8 + reach * 7 * Math.sin(phase)
    s.rect(x + 23 + i, y + bottom, 1, 6 * (1 - reach), shade)
  }
  for (let i = 0; i < 106; i++) {
    const a = i / 105
    const thickness = Math.min(1, Math.sqrt(i / 16)) * (16 * Math.max(0, 1 - a) ** 1.18 + 1.8)
    const top = y + tail(i) - thickness * (0.55 + 0.57 * Math.sin(a * 4))
    const floor = y + tail(i) + thickness
    const bands = Math.sin(a * 4) * 0.5 + 0.5
    const skin = s.gradient(top, floor - top, ['#688be4', '#3946a1', shade])
    s.rect(x + i, top, 1, Math.ceil(floor - top), skin)
    s.rect(x + i, top, 1, 1, rim)
    if (i < 94) {
      const depth = thickness * (0.45 + bands * 0.31) + Math.cos(a * 8) * 1.6
      s.rect(x + i, floor - depth, 1, depth + 1, belly)
      for (let j = 0; j < 3; j++) {
        if (depth > 4) s.rect(x + i, floor - depth * (0.17 + j * 0.3), 1, 1, '#5089c2')
      }
      s.rect(x + i, floor, 1, 1, rim)
    }
    if (i > 3 && i < 80 && hash(i, seed + 1) < 0.55) {
      s.rect(x + i, top + hash(i, seed) * thickness * 0.78, 1, 1, '#c9eeff')
    }
  }
  for (const i of [13, 34, 50, 63]) s.star(x + i, y - (i === 34 ? 9 : 4), '#f5ffff', 1)
  s.rect(x + 19, y, 4, 2, '#262052')
  s.rect(x + 20, y, 2, 1, '#fff09a')
  for (let i = 0; i < 33; i++) {
    const a = i / 32
    const top = y + 2 + a ** 0.74 * (14 + Math.sin(phase) * 7)
    const width = 1 + (1 - a) * 7
    s.rect(x + 34 + i, top, 1, width, '#4949a7')
    s.rect(x + 34 + i, top + width, 1, 1, rim)
  }
  s.rect(x + 105, y + tail(105) - 2, 3, 4, '#5762cb')
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const a = i / 18
      const fin = 1 + Math.sin(a * 3.14) * 5
      const top = y + tail(105) - a * (13 + Math.cos(phase) * 4) - fin
      const dx = x + 105 + dir * i + (dir === 1 ? 2 : 0)
      s.rect(dx, top, 1, fin + 2, '#5762cb')
      s.rect(dx, top, 1, 1, rim)
    }
  }
}

export function balloons(s: Pixel, t: number, seed: number) {
  for (let i = 0; i < 3; i++) {
    const width = s.w + 150
    const x = Math.round(s.w + 85 - ((t * 5 + i * 32 + (seed === 1 ? 0 : width * 0.22)) % width))
    const y = Math.round(s.h * (0.17 + hash(i, seed) * 0.15) + Math.sin(t * 0.8 + i) * 3)
    const r = [7, 12, 5][i]
    const stripe = ['#b84d70', '#d53f4a', '#357483'][i]
    s.rect(x - 1, y + r, 3, 6, '#553853')
    s.rect(x - 2, y + r + 4, 5, 3, '#75364c')
    s.rect(x, y + r + 2, 1, 1, '#ffdc69')
    for (let j = -r; j <= r; j++) {
      const size = Math.sqrt(r * r - j * j)
      s.rect(
        x + j,
        y - size,
        1,
        2 * size + 2,
        Math.abs(j) < r * 0.28 || Math.abs(j) > r * 0.68 ? stripe : '#ffe9ae',
      )
      s.rect(x + j, y, 1, size + 2, '#95375666')
    }
    s.rect(x - r * 0.36, y + r, Math.round(r * 0.72), 2, '#f8a451')
  }
}
