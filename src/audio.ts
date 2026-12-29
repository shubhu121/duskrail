export function railway() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0.3
  master.connect(ctx.destination)
  const samples = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const data = samples.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  function noise(frequency: number, volume: number, start: number, duration?: number) {
    const src = ctx.createBufferSource()
    src.buffer = samples
    src.loop = !duration
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = frequency
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(volume, start)
    src.connect(filter).connect(gain).connect(master)
    src.start(start)
    if (duration) {
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
      src.stop(start + duration)
    }
  }
  noise(170, 1.6, ctx.currentTime)
  noise(910, 0.13, ctx.currentTime)
  let next = ctx.currentTime
  const schedule = () => {
    if (ctx.state !== 'running') return
    next = Math.max(next, ctx.currentTime)
    while (next < ctx.currentTime + 0.5) {
      noise(470, 0.96, next, 0.216)
      noise(930, 0.32, next + 0.115, 0.175)
      next += 0.68
    }
  }
  setInterval(schedule, 200)
  return {
    active: (on: boolean) => (on ? ctx.resume() : ctx.suspend()),
    whistle() {
      const t = ctx.currentTime
      for (const hz of [408, 493, 619]) {
        const src = ctx.createOscillator(),
          gain = ctx.createGain()
        src.frequency.setValueAtTime(hz * 0.92, t)
        src.frequency.linearRampToValueAtTime(hz, t + 0.15)
        src.frequency.linearRampToValueAtTime(hz * 0.96, t + 1.2)
        gain.gain.setValueAtTime(0, t)
        gain.gain.linearRampToValueAtTime(0.095, t + 0.18)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.65)
        src.connect(gain).connect(master)
        src.start(t)
        src.stop(t + 1.65)
      }
    },
  }
}
