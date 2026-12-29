import './style.css'
import { railway } from './audio'
import { icon } from './icons'
import { Pixel } from './pixel'
import { scene } from './scene'
import { readLocation, route, routeCount, skies, type Sky } from './world'

const $ = (id: string) => document.getElementById(id)!
const canvas = document.querySelector('canvas')!
const dialog = document.querySelector('dialog')!
const params = readLocation(new URLSearchParams(location.search))
let place = route(params.id)
let mode = params.sky
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
let sound = false
let audio: ReturnType<typeof railway> | undefined
let view: ReturnType<typeof scene>
let time = 0
let last = 0
let timer = 0

function notify(message: string) {
  $('notice').textContent = message
  clearTimeout(timer)
  timer = window.setTimeout(() => ($('notice').textContent = ''), 1800)
}

function control(id: string, glyph: Parameters<typeof icon>[0], label?: string) {
  const node = $(id)
  node.innerHTML = icon(glyph, id === 'prev')
  if (label) node.setAttribute('aria-label', label)
  node.title = node.getAttribute('aria-label')!
}

function sync() {
  control('play', playing ? 'pause' : 'play', playing ? 'Pause' : 'Play')
  control('audio', sound ? 'sound' : 'mute', sound ? 'Mute' : 'Turn sound on')
  audio?.active(sound && playing && !document.hidden)
  last = 0
}
const modes = Object.keys(skies) as Sky[]
function label(key: Sky) {
  const night = key === 'Midnight' || key === 'Aurora'
  const color = key === 'Sunset' ? '#ffac5d' : night ? skies[key].sky[5] : skies[key].sky[4]
  return `<span class="sun ${night ? 'moon' : ''}" style="--color:${color}"></span>${key}`
}
function rebuild() {
  view = scene(canvas, place, mode)
  view.draw(time)
  last = 0
}
function change(id: number, key: Sky) {
  if (id !== place.id) time = 0
  place = route(id)
  mode = key
  $('number').textContent = `Route ${String(id).padStart(3, '0')}`
  $('name').textContent = place.name
  $('sky').innerHTML = label(mode) + icon('up')
  $('sky').setAttribute('aria-label', `Change sky: ${mode}`)
  modes.forEach((k) => $(k).setAttribute('aria-pressed', String(k === mode)))
  rebuild()
  if (location.protocol.startsWith('http')) history.replaceState(null, '', `?route=${id}&sky=${mode}`)
}
function menu(open: boolean) {
  $('skies').hidden = !open
  $('sky').setAttribute('aria-expanded', String(open))
}
function clean() {
  document.body.classList.toggle('clean')
  menu(false)
}
function save() {
  const scale = Math.ceil(2400 / Math.max(canvas.width, canvas.height))
  const print = new Pixel(canvas.width * scale, canvas.height * scale)
  print.c.drawImage(canvas, 0, 0, print.w, print.h)
  print.canvas.toBlob((blob) => {
    if (!blob) return notify('Could not save postcard')
    const link = document.createElement('a')
    link.download = `${place.name} - ${mode}.png`
    link.href = URL.createObjectURL(blob)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  })
}
for (const key of modes) {
  const button = document.createElement('button')
  button.innerHTML = label(key)
  button.id = key
  button.onclick = () => {
    menu(false)
    $('sky').focus()
    change(place.id, key)
  }
  $('skies').append(button)
}
control('prev', 'next')
control('next', 'next')
control('screen', 'expand')
control('help', 'help')
control('close', 'close')
control('camera', 'camera')
$('pin').innerHTML = icon('pin')
$('audio').onclick = () => {
  audio ??= railway()
  sound = !sound
  sync()
  if (sound && !playing) notify('Press play for sound')
}
$('play').onclick = () => {
  playing = !playing
  sync()
}
$('screen').onclick = async () => {
  if (!document.fullscreenEnabled) return clean()
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    clean()
  }
}
document.onfullscreenchange = () =>
  control(
    'screen',
    document.fullscreenElement ? 'shrink' : 'expand',
    document.fullscreenElement ? 'Exit full screen' : 'Full screen',
  )
$('help').onclick = () => dialog.showModal()
$('close').onclick = () => dialog.close()
$('random').onclick = () => {
  dialog.close()
  change(1 + ((place.id + Math.floor(Math.random() * (routeCount - 1))) % routeCount), mode)
}
$('camera').onclick = save
$('sky').onclick = () => menu(Boolean($('skies').hidden))
$('next').onclick = () => change((place.id % routeCount) + 1, mode)
$('prev').onclick = () => change(place.id === 1 ? routeCount : place.id - 1, mode)
document.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('.selector')) menu(false)
})
canvas.onclick = (e) => {
  if (document.body.classList.contains('clean')) return clean()
  if (!$('skies').hidden) return
  if (!playing) return notify('Press play to interact')
  if (view.interact(e.clientX / innerWidth, e.clientY / innerHeight, time) && sound) audio?.whistle()
}
document.onkeydown = (e) => {
  if (dialog.open || e.metaKey || e.altKey || e.ctrlKey) return
  const actions: Record<string, () => void> = {
    ' ': () => $('play').click(),
    arrowleft: () => $('prev').click(),
    arrowright: () => $('next').click(),
    m: () => $('audio').click(),
    r: () => $('random').click(),
    c: save,
    h: clean,
    t: () => change(place.id, modes[(modes.indexOf(mode) + 1) % modes.length]),
    escape: () => {
      document.body.classList.remove('clean')
      menu(false)
    },
  }
  const action = actions[e.key.toLowerCase()]
  if (action && !e.repeat) {
    e.preventDefault()
    action()
  }
}
function frame(now: number) {
  if (playing && now - last >= 1000 / 32) {
    if (last) time += Math.min(0.1, (now - last) / 1000)
    last = now
    view.draw(time)
  }
  requestAnimationFrame(frame)
}
sync()
change(place.id, mode)
document.onvisibilitychange = sync
window.onresize = rebuild
requestAnimationFrame(frame)
