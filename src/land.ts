import type { Pixel } from './pixel.ts'
import { hash, noise, random, type Palette, type Route } from './world.ts'

function pine(s: Pixel, x: number, y: number, h: number, dark: string, edge: string, seed: number) {
  const rand = random(seed)
  if (h < 12) {
    for (let i = 0; i < h; i++) {
      const r = Math.floor(i * 0.28)
      s.rect(x - r, y - h + i, 2 * r + 1, 1, dark)
    }
    return
  }
  const width = 0.11 + rand() * 0.13
  s.rect(x, y - h, Math.max(1, h / 37), h, dark)
  for (let i = 1; i < h * 0.96; i += 1 + rand() * h * 0.026) {
    const r = i * width * (0.48 + rand() * 0.58)
    const start = y - h + i
    for (const dir of [-1, 1]) {
      const size = r * (0.6 + rand() * 0.55)
      for (let j = 0; j < size; j++) {
        const top = start + j * 0.54 + rand() * size * 0.16
        s.rect(x + j * dir, top, 1, 1 + rand() * size * 0.31 + size * 0.28, dark)
        if (rand() > 0.62) s.rect(x + j * dir, top, 1, 1, edge)
      }
    }
  }
}

function canopy(
  s: Pixel,
  x: number,
  y: number,
  r: number,
  seed: number,
  light: string,
  shadow: string,
  base: string,
) {
  const rand = random(seed)
  for (let i = 0; i < 12; i++) {
    const px = x + (rand() - 0.5) * r * 1.6
    const py = y + (i / 12 - 0.5) * r * 0.9
    const radius = r * (0.3 + rand() * 0.3)
    s.oval(px, py, radius, radius * 0.83, light)
    s.oval(px, py + 1, radius, radius * 0.83, shadow)
    if (i > 5) s.oval(px, py + radius * 0.44, radius, radius * 0.73, base)
    for (let k = 0; k < 4; k++)
      s.rect(px + radius * (rand() * 2 - 1), py + radius * (rand() - 0.8), 1, 1, k % 2 ? light : base)
  }
}

function leaves(place: Route) {
  if (place.landscape === 'blossom') return ['#ffb4c9', '#cd6697']
  if (place.landscape === 'autumn') return ['#ffaf52', '#c75145']
}

function village(s: Pixel, x: number, y: number, seed: number, p: Palette) {
  const rand = random(seed)
  for (let i = 0; i < 22; i++) {
    const a = x + rand() * 47 - 23,
      b = y - 1 - rand() * 5
    const size = i === 6 ? 9 : 2 + rand() * 3
    s.rect(a, b - size, 4, size + 2, p.hills[3])
    for (let k = 0; k < 3; k++) s.rect(a + k - 1, b - size - k, 6 - k * 2, 1, p.hills[4])
    if (i === 6) s.rect(a + 1, b - 15, 1, 5, p.hills[4])
    if (rand() < 0.8) {
      s.rect(a + 1, b - size + 1, 1, 1, '#ffe391')
      s.glow(a + 1, b - size + 1, 4, '#ff985688')
    }
  }
}

export function ridge(
  s: Pixel,
  tile: number,
  layer: number,
  w: number,
  sea: number,
  place: Route,
  p: Palette,
) {
  const seed = place.id * 657 + layer * 117
  const snowy = place.landscape === 'snow'
  const leaf = leaves(place)
  const period = Math.max(w, 380)
  const offset = tile * s.w
  const colors = p.hills
  const shift = place.id === 1 ? 0 : hash(42, seed) * 0.44 - 0.22
  const height = (x: number) => {
    const valley = 0.5 - 0.5 * Math.cos((6.28 * (x - w * (0.4 + shift))) / period)
    const jagged =
      noise(x / 67, seed) * 0.56 +
      noise(x / 31, seed + 1) * 0.24 +
      noise(x / 10, seed + 2) * 0.12 +
      noise(x / 4, seed + 3) * 0.06 +
      hash(x, seed) * 0.02
    const elevation = [0.52, 0.445, 0.35, 0.24][layer] * (snowy ? 1.25 : leaf ? 0.83 : 1)
    return Math.floor(sea * elevation * (0.33 + valley * 0.85) * (0.22 + jagged * 1.04))
  }
  const mist = s.gradient(
    sea * (1 - [0.35, 0.24, 0.15, 0.08][layer]),
    sea * [0.35, 0.24, 0.15, 0.08][layer],
    [colors[layer] + '00', colors[Math.max(0, layer - 1)] + 'c0'],
  )
  for (let i = 0; i < s.w; i++) {
    const x = offset + i,
      h = height(x)
    s.rect(i, sea - h, 1, h, colors[layer])
    const edge = height(x - 6) - height(x + 6)
    for (let j = 0; j < h && layer < 2; j++) {
      const grain =
        noise((x - j * 0.73) / 7, seed + 4) +
        noise((x - j * 0.3) / 17, seed + 5) * 0.65 +
        hash(x, j) * 0.15
      const lit = grain + edge * 0.051
      if (lit < 0.55) s.rect(i, sea - h + j, 1, 1, colors[layer + 1] + '64')
      if (lit > 1.22) s.rect(i, sea - h + j, 1, 1, layer ? colors[0] + '99' : p.sky[4] + '70')
      if (snowy && h - j > sea * 0.285 + grain * 13)
        s.rect(i, sea - h + j, 1, 1, p.light + (lit > 1 ? 'bf' : '66'))
    }
    s.rect(i, sea - h, 1, h, mist)
  }
  if (layer >= 2) {
    for (let i = -10; i < s.w + 10; i++) {
      const x = i + offset
      const tip = sea - height(x)
      if (hash(x, seed + 5) < 0.38) {
        const size = (2 + hash(x, seed + 7) * 8) * (layer === 2 ? 0.54 : 1)
        if (leaf && layer === 3) {
          if (x % 2 === 0) canopy(s, i, tip, size * 0.47, x, leaf[0], leaf[1], colors[layer])
        } else pine(s, i, tip + 2, size, colors[layer], colors[layer - 1], x)
      }
    }
  }
  if (layer === 3) {
    for (let i = -1; i <= 2; i++) {
      const n = i + tile * 2
      const x = (i + hash(n, seed)) * (s.w / 2)
      village(s, x, sea - 1, n + seed, p)
    }
    s.rect(0, sea - 2, s.w, 2, colors[4])
  }
}

export function foreground(s: Pixel, tile: number, place: Route, p: Palette) {
  const { h, w } = s
  const seed = place.id * 57
  const [back, mid, dark] = p.hills.slice(4)
  const leaf = leaves(place)
  const tint = place.landscape === 'snow' ? '#aebfde' : back
  for (let row = 0; row < 3; row++) {
    const color = [back, mid, dark][row]
    for (let i = -32; i < w + 32; i++) {
      const x = tile * w + i
      const m = noise(x / 110, seed + row) * 0.076 + noise(x / 22, seed + row + 6) * 0.028
      const y = h * (0.912 + row * 0.042 - m)
      s.rect(i, y, 1, h, color)
      if (x % 6 === 0) {
        const size =
          h * (0.025 + noise(x / 63, seed + row * 8) * 0.16) * (0.29 + hash(x, seed + row) * 0.74)
        if (leaf && row < 2) {
          if (x % 18 === 0) {
            const r = Math.min(19, size * 0.38)
            s.rect(i, y - r * 1.32, 2, r * 1.36, color)
            canopy(s, i, y - r * 1.4, r, x + row, leaf[0], leaf[1], color)
          }
        } else pine(s, i, y + 7, size, color, row === 0 ? p.hills[3] : row === 1 ? tint : mid, x + row)
      }
    }
  }
}

export class Scroll {
  tiles = new Map<number, HTMLCanvasElement>()
  private render: (tile: number) => Pixel
  constructor(render: (tile: number) => Pixel) {
    this.render = render
  }
  draw(s: Pixel, distance: number) {
    const first = Math.floor(distance / 256)
    const last = Math.floor((distance + s.w) / 256)
    for (let k = first; k <= last; k++) {
      if (!this.tiles.has(k)) this.tiles.set(k, this.render(k).canvas)
      s.c.drawImage(this.tiles.get(k)!, k * 256 - Math.floor(distance), 0)
    }
    for (const k of this.tiles.keys()) if (k < first || k > last) this.tiles.delete(k)
  }
}
