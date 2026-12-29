import { Pixel } from './pixel'
import { hash, noise, random, skies, type Sky } from './world'

export function atmosphere(w: number, h: number, sun: number, mode: Sky, seed: number) {
  const p = skies[mode]
  const night = mode === 'Midnight' || mode === 'Aurora'
  const s = new Pixel(w, h)
  const r = Math.round(Math.min(w * 0.128, h * (night ? 0.069 : 0.101)))
  const y = Math.round(h * (night ? 0.24 : mode === 'Daylight' ? 0.22 : 0.368))
  s.rect(0, 0, w, h, s.gradient(0, h * 0.52, p.sky))
  if (mode === 'Aurora') {
    for (let x = 0; x < w; x++) {
      for (let i = 0; i < 2; i++) {
        const base =
          h * (0.23 + 0.08 * Math.sin(x / 48 + i * 2) + 0.08 * noise(x / 52, seed + i)) +
          noise(x / 4, 10) * 6
        const color = i ? '#91fbca' : '#0aecc3'
        s.rect(x, 0, 1, base, s.gradient(0, base, [color + '00', color + '22', color + '99']))
      }
    }
  }
  s.glow(sun, y, r * 4.8, p.bloom + '66')
  s.glow(sun, y, r * 2.1, p.bloom + 'aa')
  s.glow(sun, y, r * 1.32, p.light + '66')
  s.oval(sun, y, r, r, s.gradient(y - r, r * 2, [p.light, '#ffffdc', night ? p.light : '#ffdb74']))
  if (night) {
    const rand = random(24)
    for (let i = 0; i < 35; i++) {
      const a = rand() * 6.28,
        d = rand() * r * 0.8
      s.oval(sun + Math.cos(a) * d, y + Math.sin(a) * d, 1 + rand() * 3, 1 + rand() * 2, '#9dc2fa44')
    }
  } else {
    for (let i = 1; i <= 4; i++) {
      const width = r * (1.65 - i * 0.18)
      s.rect(
        sun - width / 2 - r * (i % 2 ? 0.57 : -0.55),
        y + r * (0.21 + 0.18 * i),
        width,
        i === 4 ? 2 : 1,
        p.sky[4] + 'a0',
      )
    }
  }
  return s.canvas
}

export function clouds(w: number, h: number, mode: Sky, seed: number) {
  const s = new Pixel(w, h)
  const rand = random(seed * 781)
  const colors = skies[mode].cloud
  function bank(cx: number, base: number, span: number, height: number, opacity: number) {
    height = Math.min(height, span * 0.25)
    const dir = cx < w * 0.46 ? 1 : -1
    const bumps = Array.from({ length: Math.ceil(span * 0.44) }, () => {
      const t = rand() * 2 - 1
      const ry = (1 - t * t) * height * (0.12 + rand() ** 1.4 * 0.86)
      return {
        x: cx + span * t,
        rx: span * (rand() * 0.082 + 0.03) + ry * 0.76,
        ry,
        y: base - rand() * ry * 0.45,
      }
    }).sort((a, b) => b.ry - a.ry)
    s.c.globalAlpha = opacity
    for (const offset of [-w, 0, w]) {
      if (cx + offset + span * 1.4 < 0 || cx + offset - span * 1.4 > w) continue
      for (const b of bumps) {
        const x = b.x + offset
        const y = b.y - b.ry * 0.65
        const tone = b.ry > height * 0.47 ? 0 : b.ry > height * 0.21 ? 1 : 2
        for (let i = 4; i >= tone; i--) {
          const d = (4 - i) * 0.082
          s.oval(
            x - b.rx * d * dir,
            y - b.ry * d,
            b.rx * (1 - d * 0.56),
            b.ry * (0.73 - d * 0.24),
            colors[i],
          )
        }
        if (b.ry > 5) {
          for (let j = 0; j < 12; j++) {
            const a = hash(j, Math.floor(b.x)) * 2.3 - 0.42
            const r = 0.12 + hash(j, Math.floor(b.y)) * 0.17
            const px = x + dir * b.rx * (Math.cos(a) * 0.82 - 0.2)
            const py = y + b.ry * (Math.sin(a) * 0.54 - 0.17)
            s.oval(px, py, b.rx * r, b.ry * r, colors[tone + 1])
            s.oval(px - dir, py - 1, b.rx * r, b.ry * r, colors[tone])
          }
        }
      }
    }
    for (let i = 0; i < span * 0.42; i++) {
      const x = (cx + span * (rand() * 2.5 - 1.25) + w) % w
      const y = base + (rand() - 0.54) * height * 0.38
      s.rect(x, y, 1 + rand() ** 3 * span * 0.26, rand() > 0.8 ? 2 : 1, colors[rand() > 0.6 ? 4 : 3])
    }
    s.c.globalAlpha = 1
  }
  for (let i = 0; i < w * 0.047; i++) {
    const y = h * (0.1 + rand() * 0.36)
    bank(rand() * w, y, rand() * 26 + 5, rand() * 5 + 0.3, 0.26 + rand() * 0.35)
  }
  bank(w * 0.085, h * 0.291, w * 0.215, h * 0.084, 1)
  bank(w * 0.83, h * 0.248, w * 0.23, h * 0.092, 1)
  bank(w * 0.95, h * 0.39, w * 0.23, h * 0.063, 1)
  bank(w * 0.19, h * 0.408, w * 0.136, h * 0.029, 0.91)
  bank(w * 0.63, h * 0.384, w * 0.12, h * 0.024, 0.85)
  return s.canvas
}

export function stars(s: Pixel, mode: Sky, t: number, seed: number) {
  if (mode === 'Daylight') return
  const night = mode === 'Midnight' || mode === 'Aurora'
  const rand = random(seed)
  for (let i = 0; i < s.w * (night ? 1.4 : 0.38); i++) {
    const x = rand() * s.w,
      y = rand() ** 1.3 * s.h * (night ? 0.45 : 0.29)
    s.c.globalAlpha =
      (0.58 + 0.4 * Math.sin(t * (1 + rand() * 2) + i)) * (1 - (y / s.h) * (night ? 1.6 : 3))
    if (i % 16 === 0) s.star(x, y, '#fffbd7', i % 32 ? 1 : 2)
    else s.rect(x, y, 1, 1, '#fff6e1')
  }
  s.c.globalAlpha = 1
}

export function birds(s: Pixel, t: number, seed: number, mode: Sky) {
  for (let i = 0; i < 8; i++) {
    const x =
      ((s.w * 0.52 - ((t * 5.4) % (s.w + 140)) + i * 9 + s.w + 140 + hash(i, seed) * 6) % (s.w + 140)) -
      36
    const y = s.h * 0.298 + Math.abs(i - 3) * 3 + Math.sin(t * 1.4 + i) * 2 + hash(i, seed + 5) * 6
    const wing = Math.round(Math.sin(t * 3.5 + i * 0.9))
    const ink = skies[mode].hills[4]
    s.rect(x, y, 2, 1, ink)
    s.rect(x - 1, y - 1, 1, 1, ink)
    s.rect(x + 2, y - 1, 1, 1, ink)
    s.rect(x - 3, y - 1 + wing, 2, 1, ink)
    s.rect(x + 3, y - 1 + wing, 2, 1, ink)
  }
}
