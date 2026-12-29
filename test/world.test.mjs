import test from 'node:test'
import assert from 'node:assert/strict'
import { route, routeCount, readLocation, random, skies, noise, hash } from '../src/world.ts'
import { Scroll } from '../src/land.ts'

test('all passenger routes have stable and distinct names', () => {
  const names = new Set()
  for (let i = 1; i <= routeCount; i++) {
    const { name, landscape } = route(i)
    assert.match(name, /^[A-Z][a-z]+ [A-Z][a-z]+$/)
    assert.ok(landscape)
    names.add(name)
  }
  assert.equal(names.size, 405)
  assert.equal(route(1).name, 'Ember Valley')
})

test('valid destinations round-trip, invalid links fall back to the opening scene', () => {
  for (const sky of Object.keys(skies)) {
    assert.deepEqual(readLocation(new URLSearchParams(`route=405&sky=${sky}`)), { id: 405, sky })
  }
  for (const query of ['', 'route=-1&sky=prototype', 'route=1.5&sky=toString', 'route=406&sky=none']) {
    assert.deepEqual(readLocation(new URLSearchParams(query)), { id: 1, sky: 'Sunset' })
  }
})

test('noise interpolates at integer boundaries and each seed can replay independently', () => {
  const a = random(34),
    b = random(34)
  for (let i = -10; i <= 10; i++) {
    assert.equal(a(), b())
    assert.equal(noise(i, 34), hash(i, 34))
    assert.ok(Math.abs(noise(i - 1e-6, 34) - noise(i + 1e-6, 34)) < 0.000002)
  }
})

test('scrolling recycles tiles without keeping the journey in memory', () => {
  let rendered = 0
  const layer = new Scroll((key) => {
    rendered++
    return { canvas: key }
  })
  const surface = { w: 500, c: { drawImage() {} } }
  layer.draw(surface, 0)
  layer.draw(surface, 1)
  assert.equal(rendered, 2)
  layer.draw(surface, 2560000)
  assert.deepEqual([...layer.tiles.keys()], [10000, 10001])
})
