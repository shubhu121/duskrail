import { Pixel } from './pixel'
import { balloons, migration } from './drifters'
import { atmosphere, birds, clouds, stars } from './sky'
import { Scroll, foreground, ridge } from './land'
import { train, viaduct } from './rail'
import { hash, random, skies, type Route, type Sky } from './world'

export function scene(canvas: HTMLCanvasElement, place: Route, mode: Sky) {
  const ratio = innerWidth / innerHeight
  const w = Math.max(280, Math.min(1200, Math.round(360 * ratio)))
  const h = Math.max(260, Math.min(950, Math.round(w / ratio)))
  const s = new Pixel(w, h, canvas)
  const { c } = s
  const p = skies[mode]
  const sun = Math.round(w * (place.id === 1 ? 0.4 : 0.31 + hash(37, place.id) * 0.38))
  const sea = Math.round(h * 0.536)
  const track = Math.round(h * 0.668)
  const sky = atmosphere(w, h, sun, mode, place.id)
  const vapor = clouds(w, h, mode, place.id)
  const water = s.gradient(sea, h - sea, p.water)
  const reflection = new Pixel(w, sea)
  const bridge = viaduct(h - track, p)
  const hills = [0, 1, 2, 3].map(
    (layer) =>
      new Scroll((k) => {
        const tile = new Pixel(256, sea)
        ridge(tile, k, layer, w, sea, place, p)
        return tile
      }),
  )
  const forest = new Scroll((k) => {
    const tile = new Pixel(256, h)
    foreground(tile, k, place, p)
    return tile
  })

  function lake(t: number) {
    const rand = random(place.id)
    reflection.c.drawImage(canvas, 0, 0)
    s.rect(0, sea, w, h - sea, water)
    for (let i = 0; i < Math.min(h - sea, sea - 3); i++) {
      c.globalAlpha = 0.55 * (1 - i / (h - sea))
      const shift = Math.round((Math.sin(i * 5 - t * 2) + rand() * 2 - 1) * (1 + i * 0.08))
      c.drawImage(reflection.canvas, 0, sea - 1 - i, w, 1, shift, sea + i, w, 1)
    }
    c.globalAlpha = 1
    s.glow(sun, sea + 20, 63, p.bloom + '99')
    for (let i = 0; i < w * 1.65; i++) {
      const y = rand() ** 1.7 * (h - sea)
      const x = (rand() * w - ((t * 2) % w) + w) % w
      s.rect(x, sea + y, 1 + rand() ** 2 * 14, 1, rand() > 0.4 ? p.hills[2] + '77' : p.sky[4] + '66')
    }
    for (let i = 0; i < 200; i++) {
      const y = rand() ** 2 * (h - sea)
      const x = sun + (rand() - 0.5) * (26 + y * 0.83) + Math.sin(i + t * 2) * 4
      c.globalAlpha = (0.65 + 0.33 * Math.sin(i + t * 4)) * (1 - y / (h - sea))
      s.rect(x - 4, sea + y, rand() * 14 + 2, 1, p.light)
    }
    c.globalAlpha = 1
  }

  function weather(t: number) {
    const rand = random(place.id)
    const rain = place.landscape === 'rain'
    const snow = place.landscape === 'snow'
    const petal = place.landscape === 'blossom'
    const autumn = place.landscape === 'autumn'
    if (rain) s.rect(0, 0, w, h, '#24234955')
    for (let i = 0; i < w * (rain ? 1.4 : snow ? 0.7 : 0.24); i++) {
      const drift = 0.4 + rand()
      const x = (rand() * w - ((t * drift * (rain ? 86 : 36)) % w) + w) % w
      const y = (rand() * h + t * drift * (rain ? 178 : snow ? 18 : 12)) % h
      c.globalAlpha = 0.57 + 0.38 * Math.sin(i + t * drift * 2)
      if (rain) {
        for (let j = 0; j < 4; j++) s.rect(x - j, y + j * 2, 1, 2, '#d1dfff88')
      } else if (snow || petal || autumn) {
        s.rect(
          x,
          y + Math.sin(i + t) * 4,
          drift > (snow ? 1 : 0.8) ? 2 : 1,
          1,
          snow ? '#edffff' : petal ? '#ffbed5' : '#ff963c',
        )
      } else {
        const b = h * 0.73 + 0.27 * y
        s.glow(x, b, 3, '#ff872caa')
        s.rect(x, b, 1, 1, '#ffe381')
      }
    }
    c.globalAlpha = 1
  }

  let head = 0
  let whistle = -10
  let comet = { x: 0, y: 0, t: -10 }
  return {
    interact(x: number, y: number, t: number) {
      const px = x * w,
        py = y * h
      if (py > track - 40 && py < track + 3 && px > head - 370 && px < head + 4) {
        whistle = t
        return true
      }
      comet = { x: px, y: py, t }
      return false
    },
    draw(t: number) {
      const distance = t * 26
      c.drawImage(sky, 0, 0)
      stars(s, mode, t, place.id)
      const drift = Math.floor(t * 1.6) % w
      c.drawImage(vapor, -drift, 0)
      c.drawImage(vapor, w - drift, 0)
      if (mode === 'Midnight' || mode === 'Aurora') migration(s, t, place.id)
      else {
        birds(s, t, place.id, mode)
        if (place.landscape !== 'rain') balloons(s, t, place.id)
      }
      if (t - comet.t < 1.6) {
        const age = t - comet.t
        for (let i = 0; i < 42; i++) {
          const d = age * 80 - i
          if (d < 0) continue
          c.globalAlpha = (1 - i / 42) * (1 - age / 1.6)
          s.rect(comet.x - d, comet.y + d * 0.5, i ? 1 : 3, 1, p.light)
        }
        c.globalAlpha = 1
        s.star(comet.x - age * 80, comet.y + age * 40, p.light, Math.round(3 - age * 2))
      }
      hills.forEach((layer, i) => layer.draw(s, distance * [0.024, 0.055, 0.106, 0.2][i]))
      lake(t)
      for (let x = -Math.floor(distance) % bridge.width; x < w; x += bridge.width)
        c.drawImage(bridge, x, track)
      head = Math.round(w * 0.778 + Math.sin(t * 0.095) * w * 0.036)
      train(s, head, track, t, p, Math.max(0, 1 - (t - whistle) / 2))
      forest.draw(s, distance * 1.65)
      weather(t)
    },
  }
}
