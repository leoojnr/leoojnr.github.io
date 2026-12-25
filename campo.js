/* O campo de olhos: o fundo fica limpo, e as pálpebras abrem só por onde o mouse passa, fechando devagar atrás dele.
   A forma aberta é a mesma do olhar da marca, topo reto e base redonda. */
(() => {
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, campos = [], mira = { x: -1e4, y: -1e4, viva: 0 }; let id = 0, antes = 0
class Campo {
  constructor(el) {
    this.el = el; this.tela = document.createElement('canvas'); this.tela.className = 'campo'; this.tela.setAttribute('aria-hidden', 'true'); el.prepend(this.tela)
    this.c = this.tela.getContext('2d'); this.ondas = []; this.visivel = false; this.medir()
    const ro = new ResizeObserver(() => { this.medir(); this.pinta() }); ro.observe(el); el.querySelectorAll('[data-livre]').forEach((e) => ro.observe(e))
    new IntersectionObserver((e) => { const v = e.at(-1).isIntersecting; if (v && !this.visivel) { this.visivel = true; if (!this.saudou) { this.saudou = true; this.onda() } acorda() } this.visivel = v }, { threshold: .1 }).observe(el)
  }
  medir() {
    const r = this.el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.tela.width = Math.round(r.width * dpr); this.tela.height = Math.round(r.height * dpr); this.c.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.p = Math.max(34, Math.min(62, r.width / 24)); this.col = Math.ceil(this.w / this.p); this.lin = Math.ceil(this.h / (this.p * .74)); this.dx = (this.w - this.col * this.p) / 2; if (this.a?.length !== this.col * this.lin) this.a = new Float32Array(this.col * this.lin)
    // as linhas não passam por baixo de texto
    const livres = [...this.el.querySelectorAll('[data-livre]')].map((e) => { const b = e.getBoundingClientRect(); return [b.left - r.left - 14, b.top - r.top - 14, b.right - r.left + 14, b.bottom - r.top + 14] })
    this.vale = new Uint8Array(this.a.length); for (let j = 0; j < this.lin; j++) for (let i = 0; i < this.col; i++) { const [x, y] = this.centro(i, j), m = this.p * .3; this.vale[j * this.col + i] = livres.some((b) => x + m > b[0] && x - m < b[2] && y + m > b[1] && y - m < b[3]) ? 0 : 1 }
    this.cores()
  }
  cores() { const e = getComputedStyle(this.el); this.aberta = e.getPropertyValue('--olhar').trim() }
  centro(i, j) { return [this.dx + (i + .5) * this.p, (j + .55) * this.p * .74] }
  onda() { if (!parado) this.ondas.push(-.25) }
  passo(dt) {
    const r = this.el.getBoundingClientRect(), mx = mira.x - r.left, my = mira.y - r.top, R = this.p * 2.7, vivo = mira.viva > 0; let mexe = false
    this.ondas = this.ondas.map((o) => o + dt / 1.5).filter((o) => o < 1.3); if (this.ondas.length) mexe = true
    for (let j = 0; j < this.lin; j++) for (let i = 0; i < this.col; i++) { const k = j * this.col + i; if (!this.vale[k]) continue
      const [x, y] = this.centro(i, j); let t = 0
      if (vivo) { const d = Math.hypot(x - mx, y - my) / R; if (d < 1) t = 1 - d * d }
      for (const o of this.ondas) { const d = Math.abs((x + y * .35) / (this.w + this.h * .35) - o) / .06; if (d < 1) t = Math.max(t, (1 - d * d) * .8) }
      const v = this.a[k], n = v + (t - v) * (1 - Math.exp(-dt * (t > v ? 16 : 2.6))); this.a[k] = n < .004 ? 0 : n; if (n > .004 || t) mexe = true }
    this.pinta(mx, my); return mexe
  }
  pinta(mx = -1e4, my = -1e4) {
    const c = this.c, l = this.p * .56; c.clearRect(0, 0, this.w, this.h)
    for (let j = 0; j < this.lin; j++) for (let i = 0; i < this.col; i++) { const k = j * this.col + i; if (!this.vale[k]) continue
      const [x, y] = this.centro(i, j), a = this.a[k]
      if (a < .03) continue
      const d = Math.hypot(mx - x, my - y) || 1, ox = d < 900 ? (mx - x) / d * a * this.p * .09 : 0, h = 2 + a * this.p * .52, X = x + ox, Y = y - a * this.p * .13
      c.fillStyle = this.aberta; c.globalAlpha = Math.min(1, a * 1.7); c.beginPath(); c.moveTo(X - l / 2, Y); c.lineTo(X + l / 2, Y); c.bezierCurveTo(X + l / 2, Y + h, X - l / 2, Y + h, X - l / 2, Y); c.fill(); c.globalAlpha = 1 }
  }
}
function acorda() { if (!parado && !id) { antes = 0; id = requestAnimationFrame(quadro) } }
function quadro(t) { const dt = antes ? Math.min(.05, (t - antes) / 1000) : .016; antes = t; mira.viva = Math.max(0, mira.viva - dt); let vivo = mira.viva > 0; for (const f of campos) if (f.visivel) vivo = f.passo(dt) || vivo; id = vivo ? requestAnimationFrame(quadro) : 0 }
document.querySelectorAll('[data-campo]').forEach((e) => campos.push(new Campo(e)))
const coberto = () => document.documentElement.classList.contains('preso') // uma página ou o menu está na frente
const mover = (e) => { if (coberto()) return; mira.x = e.clientX; mira.y = e.clientY; mira.viva = 1.4; if (campos.some((c) => c.visivel)) acorda() }
addEventListener('pointermove', mover, { passive: true }); addEventListener('pointerdown', mover, { passive: true })
addEventListener('cores', () => campos.forEach((c) => { c.cores(); c.pinta() }))
document.fonts?.ready.then(() => campos.forEach((c) => { c.medir(); c.pinta() }))
window.CAMPOS = campos
})()
