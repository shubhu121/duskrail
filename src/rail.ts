import { Pixel } from './pixel'
import { hash, random, type Palette } from './world'

const black = '#100e22',
  steel = '#34283f',
  silver = '#85617a',
  red = '#912a40',
  gold = '#ffae5c'

export function viaduct(height: number, p: Palette) {
  const s = new Pixel(88, height)
  const { w, h } = s
  const shadow = p.hills[6],
    stone = p.hills[5],
    lit = p.hills[4]
  const rand = random(21)
  for (let i = 0; i < w; i++) {
    const dx = Math.abs(i - 44)
    const hem = dx > 35 ? h : 53 - Math.sqrt(35 * 35 - dx * dx)
    s.rect(i, 0, 1, hem, stone)
    const inset = dx > 32 ? h : 53 - Math.sqrt(32 * 32 - dx * dx)
    s.rect(i, hem, 1, Math.max(0, inset - hem), shadow)
    if (dx <= 35) s.rect(i, hem - 2, 1, 2, lit)
    if (dx < 34 && i % 5 === 0) s.rect(i, hem - 5, 1, 4, shadow)
    if (dx > 36 && i > 44) s.rect(i, 18, 1, h, shadow)
  }
  for (let y = 9; y < h; y += 4) {
    for (let x = (y % 8) * 2 - 8; x < w; x += 8) {
      const dx = Math.min(Math.abs(x - 44), Math.abs(x + 8 - 44))
      if (dx < 37 && y + 4 > 53 - Math.sqrt(37 * 37 - dx * dx)) continue
      s.rect(x, y, 7, 3, rand() > 0.75 ? lit + '6b' : shadow + '88')
    }
  }
  s.rect(0, 4, w, 5, shadow)
  s.rect(0, 5, w, 1, lit)
  s.rect(0, 0, w, 2, black)
  for (let i = 0; i < w; i += 4) s.rect(i, 2, 3, 2, black)
  s.rect(0, 3, w, 1, stone)
  s.rect(0, 0, w, 1, '#ae6572')
  for (const x of [0, w - 10]) {
    s.rect(x, 49, 10, 4, shadow)
    s.rect(x, 49, 10, 1, lit)
  }
  return s.canvas
}

function wheel(s: Pixel, x: number, y: number, radius: number, t: number) {
  const r = radius
  s.oval(x, y, r, r, black)
  s.oval(x, y, r - 1, r - 1, silver)
  s.oval(x, y, r - 2, r - 2, black)
  for (let i = 0; i < 8; i++) {
    const a = t * 5 + (i * Math.PI) / 4
    for (let j = 1; j < r - 1; j++) s.rect(x + Math.cos(a) * j, y + Math.sin(a) * j, 1, 1, steel)
  }
  s.rect(x - 1, y - 1, 3, 3, '#da7556')
}

function windowLight(s: Pixel, x: number, y: number, w: number, seed: number) {
  s.rect(x - 1, y - 1, w + 2, 10, black)
  s.rect(x, y, w, 8, s.gradient(y, 8, ['#fff7a1', '#ffc653', '#f07939']))
  s.rect(x, y + 2, w, 1, '#c2623d')
  if (hash(4, seed) > 0.43) {
    s.rect(x, y, w, 2, '#e68137')
    s.rect(x + w - 1, y, 1, 8, '#ffae4a')
  }
  if (hash(1, seed) > 0.5) {
    const pos = Math.floor(x + hash(3, seed) * (w - 2))
    s.rect(pos, y + 4, 2, 2, steel)
    s.rect(pos - 1, y + 6, 4, 2, steel)
  }
  s.glow(x + w / 2, y + 3, 9, '#ff982a55')
}

function carriage(s: Pixel, x: number, y: number, id: number, t: number) {
  s.rect(x - 4, y - 9, 88, 3, black)
  for (const j of [5, 61]) {
    s.rect(x + j, y - 7, 13, 6, black)
    for (const k of [2, 10]) wheel(s, x + j + k, y - 4, 3, t)
  }
  s.rect(x, y - 25, 80, 20, black)
  s.rect(x + 1, y - 23, 78, 15, red)
  s.rect(x + 1, y - 22, 78, 2, '#d05142')
  s.rect(x + 2, y - 11, 76, 1, gold)
  s.rect(x + 2, y - 8, 76, 1, '#cb6150')
  s.rect(x - 1, y - 25, 82, 2, black)
  s.rect(x + 1, y - 27, 78, 3, steel)
  s.rect(x + 3, y - 28, 74, 1, '#ed9866')
  s.rect(x + 4, y - 27, 72, 1, silver)
  for (let i = 0; i < 3; i++) s.rect(x + 15 + i * 23, y - 29, 5, 2, steel)
  for (let i = 0; i < 9; i++) {
    windowLight(s, x + 5 + i * 8, y - 20, 6, id * 17 + i)
  }
  for (const j of [2, 76]) s.rect(x + j, y - 22, 2, 15, steel)
  s.rect(x + 80, y - 21, 4, 13, black)
}

function engine(s: Pixel, x: number, y: number, t: number) {
  s.rect(x - 45, y - 9, 115, 5, black)
  s.rect(x - 44, y - 19, 39, 12, black)
  s.rect(x - 43, y - 18, 37, 9, red)
  s.rect(x - 42, y - 17, 35, 7, steel)
  for (let i = 0; i < 33; i++) s.rect(x - 41 + i, y - 18, 1, -1 - hash(i, 2) * 5, black)
  s.rect(x - 29, y - 15, 9, 3, '#c55849')
  s.rect(x - 28, y - 14, 7, 1, gold)
  for (const j of [-40, -32, -16, -8, 56, 64]) wheel(s, x + j, y - 4, 3, t)
  s.rect(x, y - 30, 19, 22, black)
  s.rect(x + 1, y - 27, 17, 17, red)
  s.rect(x - 2, y - 31, 23, 3, steel)
  s.rect(x - 1, y - 32, 21, 1, '#e28159')
  s.rect(x + 4, y - 34, 10, 2, black)
  windowLight(s, x + 3, y - 25, 6, 0)
  windowLight(s, x + 11, y - 25, 5, 3)
  s.rect(x + 2, y - 14, 14, 1, gold)
  s.rect(x + 6, y - 12, 5, 1, '#da6b4a')
  for (const j of [24, 37]) {
    s.oval(x + j + 3, y - 25, 4, 4, black)
    s.rect(x + j, y - 26, 6, 4, steel)
    s.rect(x + j, y - 28, 6, 1, '#c26451')
    s.rect(x + j - 1, y - 24, 8, 1, gold)
  }
  s.rect(x + 50, y - 35, 8, 15, black)
  s.rect(x + 51, y - 34, 3, 12, steel)
  s.rect(x + 48, y - 36, 12, 4, black)
  s.rect(x + 48, y - 36, 12, 1, gold)
  s.rect(x + 50, y - 31, 8, 1, red)
  s.rect(x + 49, y - 25, 10, 3, black)
  s.rect(x + 18, y - 23, 45, 14, black)
  s.rect(x + 19, y - 22, 41, 10, s.gradient(y - 22, 10, [silver, steel, black]))
  s.rect(x + 19, y - 23, 42, 1, '#eb9153')
  for (const j of [21, 32, 45, 59]) {
    s.rect(x + j, y - 23, 2, 12, black)
    s.rect(x + j, y - 22, 1, 6, '#be6353')
  }
  s.rect(x + 18, y - 16, 45, 1, '#bf5545')
  s.rect(x - 1, y - 10, 70, 2, red)
  s.rect(x + 54, y - 11, 15, 1, gold)
  s.rect(x + 60, y - 21, 5, 7, black)
  s.rect(x + 63, y - 20, 3, 5, gold)
  s.rect(x + 64, y - 19, 3, 3, '#fffce0')
  s.glow(x + 66, y - 18, 13, '#ffac3dbb')
  for (let i = 0; i < 48; i++) {
    s.c.globalAlpha = 0.46 * (1 - i / 48) ** 2
    s.rect(x + 67 + i, y - 19 - i * 0.19, 1, 3 + i * 0.44, '#fff7ae')
  }
  s.c.globalAlpha = 1
  for (let i = 0; i < 7; i++) s.rect(x + 67, y - 8 + i, 3 + i, 1, i % 2 ? black : red)
  for (let j = 8; j < 52; j += 14) wheel(s, x + j, y - 7, 6, t)
  s.rect(x + 7 + Math.cos(t * 5) * 3, y - 7 + Math.sin(t * 5) * 3, 45, 2, '#d98b69')
}

function steam(s: Pixel, x: number, y: number, t: number, p: Palette, plume: number) {
  for (let i = 12; i >= 0; i--) {
    const age = (i + ((t * 2.4) % 1)) / 2.4
    const k = Math.floor(t * 2.4) - i
    const a = age / 5.5
    const size = (2 + Math.sqrt(a) * 10) * (1 + plume * 0.55)
    const dx = x - 26 * age
    const dy = y - 17 * Math.log(1 + age * 2) - a * 6 + Math.sin(k * 1.6) * size * 0.62 - plume * 8
    s.c.globalAlpha = (1 - a) ** 1.4
    const rand = random(k)
    for (let j = 0; j < 7; j++) {
      const px = dx + (rand() - 0.5) * size * 2.5
      const py = dy + (rand() - 0.5) * size * 2.1
      const r = size * (rand() * 0.66 + 0.32)
      s.oval(px, py, r * 1.26, r, p.hills[1])
      s.oval(px, py - r * 0.29, r * 1.2, r * 0.9, p.sky[4])
      s.oval(px, py - r * 0.6, r, r * 0.56, p.light)
    }
  }
  s.c.globalAlpha = 1
}

export function train(s: Pixel, head: number, y: number, t: number, p: Palette, plume: number) {
  const x = head - 74
  steam(s, x + 54, y - 36, t, p, plume)
  for (let i = 0; i < 3; i++) carriage(s, x - 128 - 84 * i, y, i, t)
  engine(s, x, y, t)
}
