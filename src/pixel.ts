export type Ink = string | CanvasGradient

export class Pixel {
  canvas: HTMLCanvasElement
  c: CanvasRenderingContext2D
  constructor(
    public w: number,
    public h: number,
    canvas = document.createElement('canvas'),
  ) {
    this.canvas = canvas
    canvas.width = w
    canvas.height = h
    this.c = canvas.getContext('2d')!
    this.c.imageSmoothingEnabled = false
  }

  rect(x: number, y: number, w: number, h: number, ink: Ink) {
    this.c.fillStyle = ink
    this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }

  gradient(y: number, height: number, colors: string[]) {
    const g = this.c.createLinearGradient(0, y, 0, y + height)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }

  glow(x: number, y: number, r: number, color: string) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    this.rect(x - r, y - r, 2 * r, 2 * r, g)
  }

  oval(x: number, y: number, rx: number, ry: number, color: Ink) {
    ry = Math.max(1, Math.round(ry))
    for (let i = -ry; i <= ry; i++) {
      const dx = Math.floor(rx * Math.sqrt(1 - (i / (ry + 0.25)) ** 2))
      this.rect(x - dx, y + i, 2 * dx + 1, 1, color)
    }
  }

  star(x: number, y: number, color: string, size = 2) {
    this.rect(x - size, y, 2 * size + 1, 1, color)
    this.rect(x, y - size, 1, 2 * size + 1, color)
  }
}
