/* Os olhos de leoojnr: o olhar é o furo das letras "o". Ele segue o mouse, pisca e abre para mostrar um trabalho.
   O pingo do "j" é o pedaço que a pálpebra cortou do olho. */
const Olhos = (() => {
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches
/* ---------- desenho das letras ---------- */
const N_LETRA = 2.55, N_FURO = 2.1, mix = (a, b, t) => a + (b - a) * t, trava = (v, a, b) => Math.min(b, Math.max(a, v))
const ang = (v, b, n) => Math.asin(Math.sign(v) * Math.min(1, Math.abs(v / b)) ** (n / 2))
function arco(cx, cy, a, b, n, t0, t1, lado, q = 34) { const p = []; for (let i = 0; i <= q; i++) { const t = t0 + (t1 - t0) * i / q, c = Math.max(0, Math.cos(t)), s = Math.sin(t); p.push((cx + lado * a * c ** (2 / n)).toFixed(2) + ' ' + (cy + b * Math.sign(s) * Math.abs(s) ** (2 / n)).toFixed(2)) } return p }
// superelipse cortada reta em cima (yt) e embaixo (yb)
function forma(cx, cy, a, b, n = N_LETRA, yt = -b, yb = b, q) { const t0 = ang(yt, b, n), t1 = ang(yb, b, n); return 'M' + arco(cx, cy, a, b, n, t0, t1, 1, q).concat(arco(cx, cy, a, b, n, t1, t0, -1, q)).join('L') + 'Z' }
const A = 125, B = 103, M = 100, HASTE = 76, CORTE = 86, FURO = { a: 60, b: 60 }, REPOUSO = { x: -.72, y: .1, pal: .64 }
const letraL = (x) => `M${x} -88H${x + HASTE}V200H${x}Z`
const letraE = (cx) => { const h = Math.PI / 2, a = 122, t1 = ang(CORTE + 36 - M, B, N_LETRA), t2 = ang(CORTE + 61 - M, B, N_LETRA); return 'M' + arco(cx, M, a, B, N_LETRA, t2, h, 1).concat(arco(cx, M, a, B, N_LETRA, h, -h, -1), arco(cx, M, a, B, N_LETRA, -h, t1, 1), [`${cx - 12} ${CORTE + 36}`, `${cx - 12} ${CORTE + 61}`]).join('L') + 'Z' + forma(cx, CORTE, 52, 47, N_FURO, -47, 0) }
const pingo = (cx, cy) => forma(cx, cy, FURO.a, FURO.b, N_FURO, FURO.b * (1 - 2 * REPOUSO.pal), FURO.b)
const letraJ = (x) => `M${x} 0H${x + HASTE}V192C${x + HASTE} 250 ${x + 50} 272 ${x} 272H${x - 36}V214H${x - 22}C${x - 6} 214 ${x} 206 ${x} 190Z` + pingo(x + HASTE / 2, -71)
const letraN = (x) => `M${x} 200V0H${x + 74}V30C${x + 92} 8 ${x + 118} -4 ${x + 150} -4C${x + 208} -4 ${x + 238} 30 ${x + 238} 92V200H${x + 162}V104C${x + 162} 74 ${x + 148} 60 ${x + 122} 60C${x + 94} 60 ${x + 76} 78 ${x + 76} 106V200Z`
const letraR = (x) => `M${x} 200V0H${x + 74}V38C${x + 88} 10 ${x + 112} -3 ${x + 146} -3H${x + 164}V66H${x + 138}C${x + 98} 66 ${x + 76} 86 ${x + 76} 124V200Z`
// e: x, y olhar (-1 a 1), pal pálpebra (0 a 1), ab janela aberta (0 a 1), c piscada (0 a 1)
function furo(cx, e, o = {}) { const am = o.A || A, bm = o.B || B, fio = o.fio || 3.5; let a = mix(o.a || FURO.a, am - 12, e.ab), b = mix(o.b || FURO.b, bm - 11, e.ab)
  const rx = am - a - 15, ry = bm - b - 13, abre = mix(e.pal, 1, e.ab); a *= 1 - .1 * Math.abs(e.x) * (1 - e.ab)
  const ys = b * .26, yt = mix(-b + 2 * b * (1 - abre), ys - fio, e.c), yb = mix(b, ys + fio, e.c); return forma(cx + e.x * Math.max(rx, 0), M + e.y * Math.max(ry, 0), a * (1 + .1 * e.c), b, N_FURO, yt, yb) }
const R0 = { ...REPOUSO, ab: 0, c: 0 }
const POS = (() => { let x = 0; const p = { l: 0 }; x += HASTE + 16; p.e = x + 122; x += 252; p.o1 = x + A; x += 258; p.o2 = x + A; x += 266; p.j = x; x += HASTE + 20; p.n = x; x += 258; p.r = x; x += 164; p.w = x; return p })()
const FIXAS = letraL(0) + letraE(POS.e) + letraJ(POS.j) + letraN(POS.n) + letraR(POS.r), CAIXA = `0 -88 ${POS.w} 360`
const Q = { A: 125, B: 120, a: 62, b: 66, fio: 11 }, oo = (d, e) => [125, 383].map((c, i) => forma(c, M, 125, 120) + furo(c, i ? e : d, Q)).join('')
const palavra = () => `<svg viewBox="${CAIXA}" role="img" aria-label="leoojnr"><path fill="currentColor" fill-rule="evenodd" d="${FIXAS + [POS.o1, POS.o2].map((c) => forma(c, M, A, B) + furo(c, R0)).join('')}"/></svg>`
const quadro = (margem = 32, fechado) => `<svg viewBox="${-margem} ${-154 - margem} ${508 + 2 * margem} ${508 + 2 * margem}" role="img" aria-label="leoojnr, versão quadrada"><path fill="currentColor" fill-rule="evenodd" d="${oo(fechado ? { ...R0, c: 1 } : R0, { ...R0, c: 1 })}"/></svg>`

/* ---------- olhos vivos ---------- */
const focos = {}, NS = 'http://www.w3.org/2000/svg', pares = [], mira = { x: 0, y: 0, ligada: false }; let quadroId = 0, ultimo = 0
class Par {
  constructor(el) {
    const nome = el.dataset.olhos === 'nome', [o1, o2] = nome ? [POS.o1, POS.o2] : [125, 383], n = pares.length, fundo = el.dataset.furo
    this.el = el; this.visivel = false; this.nome = nome
    el.innerHTML = `<svg viewBox="${nome ? CAIXA : '0 -3 508 206'}" aria-hidden="true"><defs>${[o1, o2].map((c, i) => `<clipPath id="olho${n}${i}"><path d="${forma(c, M, A - 3, B - 3)}"/></clipPath>`).join('')}</defs>${nome ? `<path fill="currentColor" fill-rule="evenodd" d="${FIXAS}"/>` : ''}${[o1, o2].map((c, i) => `<g class="olho"><g clip-path="url(#olho${n}${i})">${fundo ? `<rect x="${c - A}" y="-10" width="${A * 2}" height="230" style="fill:var(--furo)"/>` : ''}<image x="${c - A - 10}" y="${M - B - 8}" width="${A * 2 + 20}" height="${B * 2 + 16}" preserveAspectRatio="xMidYMid slice" style="display:none"/></g><path class="aro" fill="currentColor" fill-rule="evenodd"/></g>`).join('')}</svg>`
    this.svg = el.firstChild
    this.olhos = [...el.querySelectorAll('.olho')].map((g, i) => ({ g, aro: g.querySelector('.aro'), foto: g.querySelector('image'), cx: [o1, o2][i], fora: forma([o1, o2][i], M, A, B, N_LETRA, -B, B, 72), x: -.2, y: .3, pal: REPOUSO.pal, ab: 0, c: 1, tx: REPOUSO.x, ty: REPOUSO.y, tp: REPOUSO.pal, ta: 0, fase: 0, rel: 0, abre: .24, noCorte: null, tem: false }))
    pares.push(this); this.olhos.forEach((o) => this.pinta(o))
  }
  pinta(o) { o.aro.setAttribute('d', o.fora + furo(o.cx, o)); if (o.tem) o.foto.setAttribute('transform', `translate(${(-o.x * 7).toFixed(2)} ${(-o.y * 5).toFixed(2)})`) }
  // fecha, troca a imagem no escuro e abre: a piscada é o corte
  pisca(o, noCorte, abre = .2) { if (parado) { noCorte?.(); this.assenta(); return } o.noCorte = noCorte || o.noCorte; o.abre = abre; if (o.fase === 0 || o.fase === 3) o.fase = 1; acorda() }
  assenta() { this.alvo(); this.olhos.forEach((o) => { o.x = o.tx; o.y = o.ty; o.pal = o.tp; o.ab = o.ta; o.c = 0; o.fase = 0; this.pinta(o) }) }
  abrirOlho(i, src) { const o = this.olhos[i]; o.ta = src ? 1 : 0; this.pisca(o, () => { o.tem = !!src; o.foto.style.display = src ? '' : 'none'; if (src) { o.foto.setAttribute('href', src); this.enquadra(o, src); o.ab = Math.max(o.ab, .5) } else o.ab = 0 }, src ? .36 : .22) }
  // focos[foto] vai de 0 (topo) a 1 (base): é o pedaço que não pode ser cortado
  enquadra(o, src) { const im = new Image(), L = A * 2 + 20, H = B * 2 + 16, X = o.cx - A - 10, Y = M - B - 8, por = (x, y, w, h) => Object.entries({ x, y, width: w, height: h }).forEach(([k, v]) => o.foto.setAttribute(k, v.toFixed(2)))
    const pronto = () => { if (o.foto.getAttribute('href') !== src) return; const k = Math.max(L / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; por(X - (w - L) / 2, Y - (h - H) * (focos[src] ?? .5), w, h) }
    por(X, Y, L, H); im.src = src; if (im.complete && im.naturalWidth) pronto(); else im.onload = pronto }
  mostrar(fotos) { this.olhos.forEach((o, i) => this.abrirOlho(i, fotos?.[i % fotos.length])) }
  centro(i) { const r = this.svg.getBoundingClientRect(), v = this.svg.viewBox.baseVal, e = r.width / v.width; return r.width && r.bottom > 0 && r.top < innerHeight ? [r.left + (this.olhos[i].cx - v.x) * e, r.top + (M - v.y) * e, B * e * .86] : [innerWidth / 2, innerHeight / 2, 0] }
  alvo() {
    const r = this.svg.getBoundingClientRect(), v = this.svg.viewBox.baseVal, e = r.width / v.width, topo = r.top + (M - v.y) * e, meio = r.left + (this.olhos[0].cx + this.olhos[1].cx) / 2 * e, abertos = this.olhos.filter((o) => o.ta).length
    this.olhos.forEach((o, i) => {
      if (abertos === 1 && !o.ta) { o.tx = i ? -1 : 1; o.ty = .05; o.tp = .5; return } // o vizinho espia de canto
      if (!mira.ligada || parado) { o.tx = REPOUSO.x; o.ty = REPOUSO.y; o.tp = REPOUSO.pal; return }
      const px = mira.x - mix(meio, r.left + o.cx * e, .25), py = mira.y - topo, d = Math.hypot(px, py) || 1, k = d / (d + A * e * .7); o.tx = px / d * k * 1.12; o.ty = py / d * k * 1.12; const n = Math.hypot(o.tx, o.ty); if (n > 1) { o.tx /= n; o.ty /= n } o.tp = trava(.66 - .14 * o.ty, .5, .78) }) }
  passo(dt) { this.alvo(); let vivo = false
    for (const o of this.olhos) { const g = 1 - Math.exp(-dt * (o.fase ? 16 : 11)), j = 1 - Math.exp(-dt * 8.5); o.x += (o.tx - o.x) * g; o.y += (o.ty - o.y) * g; o.pal += (o.tp - o.pal) * g; o.ab += (o.ta - o.ab) * j
      if (o.fase === 1) { o.rel = Math.min(1, Math.max(o.rel, o.c) + dt / .095); o.c = o.rel * o.rel; if (o.rel >= 1) { o.c = 1; o.fase = 2; o.rel = 0; if (o.noCorte) { o.noCorte(); o.noCorte = null } } }
      else if (o.fase === 2) { o.rel += dt; if (o.rel > .045) { o.fase = 3; o.rel = 0 } }
      else if (o.fase === 3) { o.rel += dt / o.abre; const t = Math.min(1, o.rel); o.c = (1 - t) ** 3; if (t >= 1) { o.c = 0; o.fase = 0; o.rel = 0 } }
      if (Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) + Math.abs(o.tp - o.pal) + Math.abs(o.ta - o.ab) < .004 && !o.fase) { o.x = o.tx; o.y = o.ty; o.pal = o.tp; o.ab = o.ta } else vivo = true
      this.pinta(o) } return vivo }
}
function acorda() { if (parado) { pares.forEach((p) => p.assenta()); return } if (!quadroId) { ultimo = 0; quadroId = requestAnimationFrame(quadroNovo) } }
function quadroNovo(t) { const dt = ultimo ? Math.min(.05, (t - ultimo) / 1000) : .016; ultimo = t; let vivo = false; for (const p of pares) if (p.visivel) vivo = p.passo(dt) || vivo; quadroId = vivo ? requestAnimationFrame(quadroNovo) : 0 }

document.querySelectorAll('[data-olhos]').forEach((el) => new Par(el))
// cada par chega fechado e acorda quando aparece
const abriu = new WeakSet(), vigia = new IntersectionObserver((es) => es.forEach((en) => { const p = de(en.target); p.visivel = en.isIntersecting; if (!p.visivel) return
  if (abriu.has(p)) return acorda(); abriu.add(p); if (parado) return p.assenta()
  setTimeout(() => { p.olhos.forEach((o) => { if (o.c === 1 && !o.fase) { o.abre = .55; o.fase = 3; o.rel = 0 } }); acorda() }, p.nome ? 420 : 120); if (p.nome) setTimeout(() => p.olhos.forEach((o) => o.ta || p.pisca(o)), 1500) }), { threshold: .15 })
pares.forEach((p) => vigia.observe(p.el))
function de(el) { return pares.find((p) => p.el === el) }
const piscarTudo = () => pares.forEach((p) => { if (p.visivel && !p.olhos.some((o) => o.ta || o.fase || o.c > 0)) p.olhos.forEach((o) => p.pisca(o)) })
if (!parado) (function sorteia() { setTimeout(() => { if (!document.hidden) { piscarTudo(); if (Math.random() < .2) setTimeout(piscarTudo, 330) } sorteia() }, 2600 + Math.random() * 4400) })()

/* ---------- para onde olhar: mouse, toque, rolagem e o que a pessoa escreve ---------- */
let volta = 0
function olha(x, y, espera = 3200) { mira.x = x; mira.y = y; mira.ligada = true; clearTimeout(volta); volta = setTimeout(() => { mira.ligada = false; acorda() }, espera); acorda() }
addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') olha(e.clientX, e.clientY) }, { passive: true })
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') olha(e.clientX, e.clientY, 1800) }, { passive: true })
let antes = scrollY; addEventListener('scroll', () => { const d = scrollY - antes; antes = scrollY; if (!mouse && Math.abs(d) > 1) olha(innerWidth / 2, d > 0 ? innerHeight * 1.4 : -innerHeight * .4, 500); else acorda() }, { passive: true })
addEventListener('resize', acorda)
addEventListener('input', (e) => { const r = e.target.getBoundingClientRect(), v = e.target.value?.length; if (v !== undefined && e.target.matches('textarea, input:not([type=radio]):not([type=checkbox])')) olha(r.left + Math.min(r.width, 14 + (v % 46) * 9), r.top + r.height / 2, 2500) })

/* ---------- ícone da aba: pisca para quem está, dorme quando a pessoa sai ---------- */
const icone = (dorme) => { const cor = getComputedStyle(document.documentElement).getPropertyValue('--cor').trim() || '#FF4D00'; return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -154 508 508"><rect y="-154" width="508" height="508" fill="${cor}"/><path fill-rule="evenodd" d="${oo(dorme ? { ...R0, c: 1 } : R0, { ...R0, c: 1 })}"/></svg>`) }
const aba = document.querySelector('link[rel=icon]'); if (aba) { aba.href = icone(); document.addEventListener('visibilitychange', () => { aba.href = icone(document.hidden); if (!document.hidden) acorda() }) }
addEventListener('cores', () => { if (aba) aba.href = icone() })
return { focos, calmo: parado, mouse, de, pares, piscarTudo, olha, palavra, quadro }
})()
