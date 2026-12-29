export function hash(x: number, seed: number) {
  let n = Math.imul(x, 1597334677) ^ Math.imul(seed, 3812015801)
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

export function random(seed: number) {
  let index = 1
  return () => hash(index++, seed)
}

export function noise(x: number, seed: number) {
  const i = Math.floor(x)
  return hash(i, seed) + (hash(i + 1, seed) - hash(i, seed)) * (x - i)
}

export const skies = {
  Sunset: {
    sky: ['#31265e', '#66428f', '#b763a3', '#fc8082', '#ffac69', '#ffdf89'],
    light: '#fffab2',
    bloom: '#ffba4e',
    cloud: ['#8c4384', '#cb5385', '#f87078', '#ff9866', '#ffcc78'],
    hills: ['#e77a77', '#c45979', '#914475', '#553465', '#352556', '#211b42', '#110f29'],
    water: ['#ef7977', '#ac4d7c', '#47306b', '#1d1a43'],
  },
  Dawn: {
    sky: ['#404d93', '#777ac0', '#ab95d9', '#f6a2be', '#ffcac0', '#ffe9bc'],
    light: '#fffce6',
    bloom: '#ffc5ab',
    cloud: ['#a16cb3', '#d98bbb', '#fba5c2', '#ffc4c5', '#ffeec5'],
    hills: ['#eb9cac', '#c183ad', '#9c6ba2', '#644d8b', '#3a3268', '#27214c', '#19142f'],
    water: ['#ffbdbe', '#b77dba', '#6b579e', '#30255a'],
  },
  Daylight: {
    sky: ['#205ba1', '#308ace', '#55b6e7', '#7edbeb', '#b7ebed', '#fff4ca'],
    light: '#fffed4',
    bloom: '#ffffc6',
    cloud: ['#73b7e0', '#92d1ee', '#bdecfa', '#f4ffff', '#fffce8'],
    hills: ['#97c7dd', '#72aec7', '#5585ab', '#39648a', '#244762', '#18324d', '#0c1a34'],
    water: ['#92d9ee', '#4facc6', '#295da0', '#183059'],
  },
  Midnight: {
    sky: ['#080d2d', '#17184c', '#242867', '#414097', '#7154ae', '#d887bd'],
    light: '#ecfcff',
    bloom: '#8abfff',
    cloud: ['#221a56', '#362466', '#553887', '#7452ae', '#be83d8'],
    hills: ['#825aad', '#574396', '#363175', '#242458', '#161941', '#101132', '#090921'],
    water: ['#785fbb', '#453981', '#222051', '#11122c'],
  },
  Aurora: {
    sky: ['#070e30', '#12234b', '#0d5466', '#138c96', '#39bba4', '#bde9c0'],
    light: '#f6ffdb',
    bloom: '#8dffd9',
    cloud: ['#153550', '#17546c', '#208399', '#57b7ae', '#89efcd'],
    hills: ['#429698', '#35798d', '#25537a', '#203563', '#192349', '#111731', '#070b1b'],
    water: ['#50c4ad', '#21678b', '#1e305a', '#0c112a'],
  },
}

export type Sky = keyof typeof skies
export type Palette = (typeof skies)[Sky]

const places = ['Ember Valley', 'Frost Peak', 'Petal Lake', 'Rainfall Ridge', 'Golden Hollow']
const heads = [
  'Juniper',
  'Summer',
  'Firefly',
  'Cloud',
  'Star',
  'Aspen',
  'Velvet',
  'Moon',
  'Echo',
  'Misty',
  'Honey',
  'Cinder',
  'Silver',
  'Wild',
  'Crystal',
  'Maple',
  'Little',
  'Fern',
  'Blue',
  'Copper',
]
const tails = [
  'Reach',
  'Creek',
  'Bay',
  'Summit',
  'Crossing',
  'Glen',
  'Heights',
  'Falls',
  'Springs',
  'Harbor',
  'Bluff',
  'Run',
  'Canyon',
  'Hill',
  'Cove',
  'Sound',
  'Pines',
  'Lake',
  'Woods',
  'Vale',
]
export const routeCount = heads.length * tails.length + places.length

export function route(id: number) {
  const n = (id - places.length - 1) * 137
  const name =
    places[id - 1] ?? `${heads[n % heads.length]} ${tails[Math.floor(n / heads.length) % tails.length]}`
  const landscape = ['summer', 'snow', 'blossom', 'rain', 'autumn'][(id - 1) % 5]
  return { id, name, landscape }
}
export type Route = ReturnType<typeof route>

export function readLocation(params: URLSearchParams) {
  const id = Number(params.get('route'))
  const sky = params.get('sky')
  return {
    id: Number.isInteger(id) && id >= 1 && id <= routeCount ? id : 1,
    sky: sky && Object.hasOwn(skies, sky) ? (sky as Sky) : ('Sunset' as Sky),
  }
}
