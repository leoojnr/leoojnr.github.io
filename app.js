/* Monta o site a partir de conteudo.json. Textos, fotos e links se trocam lá, não aqui. */
(async () => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const D = window.CONTEUDO ?? await (await fetch('conteudo.json', { cache: 'no-cache' })).json()
const { calmo, mouse } = Olhos, raiz = document.documentElement, rascunho = !!D.rascunho
const esc = (t = '') => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// no arquivo único, as fotos e vídeos vêm de dentro da própria página
const prontos = {}
const url = (p) => { const m = window.MIDIA?.[p]; if (!m) return p; if (!prontos[p]) { const [c, b] = m.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); prontos[p] = URL.createObjectURL(new Blob([a], { type: c.slice(5, -7) })) } return prontos[p] }
for (const [f, y] of Object.entries(D.focos ?? {})) Olhos.focos[url(f)] = y
const capaDe = (i) => i.foto ?? i.capa
const PLAY = '<i class="play" aria-hidden="true"></i>'
const img = (i, extra = '') => `<img src="${url(capaDe(i))}" alt="${esc(i.alt ?? i.titulo)}" loading="lazy" decoding="async" draggable="false"${i.pos ? ` style="object-position:${esc(i.pos)}"` : ''}${extra}>`
const vid = (i) => `<video data-src="${esc(i.video)}" poster="${url(i.capa)}" muted loop playsinline preload="none"></video>${PLAY}`

/* ---------- galerias: cada uma guarda seus itens e abre no visor ---------- */
const galerias = []
const galeria = (nome, itens, carrossel) => galerias.push({ nome, itens, carrossel }) - 1
const abre = (g, i, dentro, classe = '', rotulo = '') => `<button type="button" class="abre ${classe}" data-g="${g}" data-i="${i}"${rotulo ? ` aria-label="${esc(rotulo)}"` : ''}>${dentro}</button>`
const plural = (n, um, mais) => n ? `${n} ${n === 1 ? um : mais}` : '', quantos = (l, c) => { const v = l.filter((x) => !x.foto && !c).length; return c ? plural(l.length, 'página', 'páginas') : [plural(l.length - v, 'foto', 'fotos'), plural(v, 'vídeo', 'vídeos')].filter(Boolean).join(' e ') }

const espera = rascunho ? '<i class="so-rascunho"> (falta o vídeo)</i>' : ''
const cartazes = (b, titulo) => { const g = galeria(titulo, b); return b.map((v, i) => abre(g, i, `${v.video ? vid(v) : img(v)}<span class="leg"><b>${esc(v.para ?? v.titulo)}</b><i>${esc(v.para ? `${v.titulo}, ${v.de}` : v.de)}</i>${v.video ? '' : espera}</span>`, v.video ? 'cartaz' : 'cartaz so-rascunho', `Abrir vídeo ${v.titulo}`)).join('') }
const fora = (l, t) => l ? `<a class="seta" href="${esc(l)}" target="_blank" rel="noopener">${esc(t)}</a>` : ''
const telas = (b) => b.telas.map((t) => ({ ...t, foto: `img/tela-${t.tela}.webp`, titulo: `${t.nome}. ${t.frase}`, alt: `Tela de ${t.nome.toLowerCase()} do sistema` }))
// carrossel: as páginas ficam coladas e correm ali mesmo, sem abrir nada
const corrida = (a) => { const g = galeria(a.nome, a.itens, true); return `<div class="carr"><div class="corrida" tabindex="0" role="group" aria-label="${esc(a.nome)}, passe para o lado">${a.itens.map((x, i) => img(x, ` class="pag" data-g="${g}" data-i="${i}"`)).join('')}</div>${abre(g, 0, `<span class="leg"><b>${esc(a.nome)}</b><i>${esc([a.de, quantos(a.itens, true)].filter(Boolean).join(', '))}</i></span>`, '', `Ampliar o carrossel ${a.nome}`)}</div>` }
const blocos = {
  sistema: (b) => `<section class="faixa sistema"><div class="sis-topo"><h2>${esc(b.titulo)}</h2><p>${esc(b.papel)}</p></div>
    <div class="telao"><div class="telao-fixo"><video data-src="${esc(b.video)}" poster="${url(b.capa)}" muted loop playsinline preload="none" aria-label="Apresentação do sistema"></video><p class="telao-botoes"><button type="button" class="som">Ligar o som</button><button type="button" class="som pausa">Pausar</button><button type="button" class="som cheia">Tela cheia</button></p></div></div>
    <div class="viradas"><p><b>${esc(b.antes[0])}</b>${esc(b.antes[1])}</p><p><b>${esc(b.depois[0])}</b>${esc(b.depois[1])}</p></div>
    <h3>${esc(b.caminho)}</h3><ol class="trilho caminho">${telas(b).map((t, i, l) => `<li>${abre(i ? galerias.length - 1 : galeria(b.caminho, l), i, img(t), '', `Ampliar a tela ${t.nome}`)}<b>${esc(t.nome)}</b><span>${esc(t.frase)}</span></li>`).join('')}</ol>
    <p class="sis-pe"><small>Telas com dados de teste.</small><a class="botao" href="#falar">${esc(b.chamada)}</a></p></section>`,
  youtube: (b) => { const n = b.destaque ?? 0, um = (v) => `<div class="yt"><a class="yt-capa" href="https://youtu.be/${esc(v.yt)}" target="_blank" rel="noopener" data-yt="${esc(v.yt)}" aria-label="Assistir: ${esc(v.titulo)}"><img src="${url(v.capa)}" alt="" loading="lazy"><i aria-hidden="true"></i></a><p class="leg"><b>${esc(v.titulo)}</b><i>${esc(v.de)}</i></p></div>`; return `<section class="faixa"><h2>${esc(b.titulo)}</h2>${n ? `<div class="destaque">${b.itens.slice(0, n).map(um).join('')}</div>` : ''}<div class="telona">${b.itens.slice(n).map(um).join('')}</div></section>` },
  videos: (b) => `<section class="faixa${b.itens.some((v) => v.video) ? '' : ' so-rascunho'}"><h2>${esc(b.titulo)}</h2><div class="trilho videos">${cartazes(b.itens, b.titulo)}</div>${falta(b.falta)}</section>`,
  albuns: (b) => `<section class="faixa"><h2>${esc(b.titulo)}</h2><div class="${b.carrossel ? 'carrosseis' : `grade g${b.itens.length}`}">${b.itens.map((a) => { if (b.carrossel) return corrida(a); const g = galeria(a.nome, a.itens); return abre(g, 0, `<span class="capa-album">${img(a.itens[0])}</span><span class="leg"><b>${esc(a.nome)}</b><i>${esc([a.de, quantos(a.itens)].filter(Boolean).join(', '))}</i></span>`) }).join('')}</div>${b.falta ? falta(b.falta) : ''}</section>`,
  colagem: (b) => { const g = galeria(b.titulo, b.itens); return `<section class="faixa"><h2>${esc(b.titulo)}</h2><div class="colagem n${b.itens.length}">${b.itens.map((x, i) => abre(g, i, x.video ? vid(x) : img(x), '', `Abrir: ${x.alt ?? x.titulo}`)).join('')}</div></section>` },
  texto: (b) => `<section class="faixa nota"><h2>${esc(b.titulo)}</h2><div><p>${esc(b.texto)}</p>${(b.links ?? []).map((l) => fora(l.link, l.nome)).join('')}${b.falta ? falta(b.falta) : ''}</div></section>`,
  falta: (b) => rascunho ? `<section class="faixa falta-bloco"><h2>${esc(b.titulo)}</h2>${falta(b.texto)}</section>` : '',
}
const falta = (t) => rascunho && t ? `<p class="falta">${esc(t)}</p>` : ''

/* ---------- monta a página ---------- */
$('#frase').textContent = D.inicio.frase
$('#visao-lida').textContent = D.visao; $('#visao').innerHTML = D.visao.split(' ').map((p) => `<span>${[...p].map((l) => `<i>${esc(l)}</i>`).join('')}</span>`).join(' ')
$('.lista').innerHTML = D.trabalhos.map((t) => `<li><a href="#${esc(t.id)}" data-id="${esc(t.id)}">${esc(t.nome)}</a></li>`).join('')
// cada evento é um cartaz só: abre com o vídeo e, dentro, vêm as fotos e as artes
$('#eventos-lista').innerHTML = `<div class="cartazes">${D.eventos.lista.map((e) => { const g = galeria(e.nome, e.itens), c = e.itens[0]; return abre(g, 0, `<span class="moldura">${c.video ? vid(c) : img(c)}</span><span class="leg"><b>${esc(e.nome)}</b><i>${esc(e.de)}</i><u>${e.itens.length > 1 ? `Ver ${quantos(e.itens)}` : c.trecho && !c.completo ? 'Ver um trecho' : 'Ver o vídeo'}</u></span>`, 'evento', `${e.nome}, ${e.de}: ${quantos(e.itens)}`) }).join('')}</div>` + falta(D.eventos.falta)
$('#t-como').textContent = D.como.titulo; $('#como-texto').textContent = D.como.texto
$('#t-parceiros').textContent = D.parceiros.titulo; $('#parceiros-texto').textContent = D.parceiros.texto
$('#parceiros-lista').innerHTML = `<ul>${D.parceiros.lista.map((p) => { const m = `<b>${esc(p.nome)}</b><span>${esc(p.texto)}</span>`; return `<li${p.empresa ? ' class="empresa"' : ''}>${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${m}</a>` : m}</li>` }).join('')}</ul>` + falta(D.parceiros.falta)
$('#lista-canais').innerHTML = D.canais.filter((c) => c.link || rascunho).map((c) => { const m = `<b>${esc(c.nome)}</b><span>${esc(c.texto)}</span>`; return c.link ? `<li><a href="${esc(c.link)}" target="_blank" rel="noopener">${m}</a></li>` : `<li class="sem-link">${m}<em>Falta o link</em></li>` }).join('')
$('#falas').innerHTML = D.depoimentos.map((d) => `<blockquote><p>${esc(d.texto)}</p><footer>${esc(d.nome)}</footer></blockquote>`).join('') || falta('Aqui entram três elogios ao seu trabalho de foto, vídeo e marketing, com nome e autorização. Pasta 06. DEPOIMENTOS.')
$('.dizem').hidden = !D.depoimentos.length && !rascunho
// rodapé: contatos e crédito, no fim da página inicial e de cada página de trabalho
const rodape = () => `<ul>${D.rodape.contatos.map((c) => `<li><span>${esc(c.nome)}</span>${c.link ? `<a href="${esc(c.link)}"${/^http/.test(c.link) ? ' target="_blank" rel="noopener"' : ''}>${esc(c.texto)}</a>` : `<b>${esc(c.texto)}</b>`}</li>`).join('')}</ul><p>${esc(D.rodape.credito)}</p><p>${esc(D.rodape.assina)}</p>`
$('#rodape').innerHTML = rodape()
$('#paginas').innerHTML = Object.entries(D.paginas).map(([id, p]) => `<article class="projeto p-${esc(id)}" id="p-${esc(id)}" aria-labelledby="h-${esc(id)}" tabindex="-1" hidden><header class="capa${p.capa ? ' com-foto' : p.polaroides ? ' com-polas' : ''}${p.capa_lado ? ` foto-${esc(p.capa_lado)}` : ''}">${p.capa ? `<img src="${url(p.capa)}" alt="${esc(p.capa_alt)}">` : ''}${p.capa_tela ? `<img class="capa-tela" src="${url(p.capa_tela)}" alt="">` : ''}<div><h1 id="h-${esc(id)}">${esc(p.titulo)}</h1><p>${esc(p.texto)}</p>${falta(p.falta)}</div>${p.polaroides ? `<div class="polas" aria-hidden="true">${p.polaroides.map((x) => img(x)).join('')}</div>` : ''}</header>${p.blocos.map((b) => blocos[b.tipo]?.(b) ?? '').join('')}<a class="proximo" href="#falar">Vamos criar?</a><footer class="rodape">${rodape()}</footer></article>`).join('')

/* ---------- vídeos: carregam só quando vão tocar ---------- */
const tocar = (v) => { if (!v.src && v.dataset.src) v.src = url(v.dataset.src); v.play().catch(() => {}) }
const naTela = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !mouse && !calmo) tocar(e.target); else if (!e.isIntersecting) e.target.pause() }), { threshold: 0.55 })
$$('.abre video').forEach((v) => { naTela.observe(v); const b = v.closest('button'); v.addEventListener('playing', () => b.classList.add('tocando')); v.addEventListener('pause', () => b.classList.remove('tocando'))
  if (mouse && !calmo) { b.addEventListener('pointerenter', () => tocar(v)); b.addEventListener('pointerleave', () => v.pause()); b.addEventListener('focus', () => tocar(v)); b.addEventListener('blur', () => v.pause()) } })

// para tudo o que estiver tocando ali dentro; o YouTube volta a ser capa
const parar = (r) => { $$('video', r).forEach((v) => v.pause()); $$('.yt iframe', r).forEach((q) => { q.som?.remove(); q.replaceWith(q.capa) }) }

/* ---------- visor: abre o álbum e passa para o lado ---------- */
const visor = $('#visor'), vt = $('.visor-trilho', visor), conta = $('#visor-conta'); let atualG = null, atualI = 0, mexeu = false
const entre = (i) => Math.max(0, Math.min(atualG.itens.length - 1, i))
// no computador, o carrossel corre inteiro de ponta a ponta; o resto para sempre no centro
const corre = () => atualG.carrossel && innerWidth > 760
const lugar = (i) => { const el = vt.children[i]; return corre() ? i / Math.max(1, atualG.itens.length - 1) * (vt.scrollWidth - vt.clientWidth) : el.offsetLeft - (vt.clientWidth - el.clientWidth) / 2 }
const perto = () => { const k = [...vt.children].map((_, i) => Math.abs(lugar(i) - vt.scrollLeft)); return k.indexOf(Math.min(...k)) }
function irPara(i, suave = true) { i = entre(i); marcar(i); vt.scrollTo({ left: lugar(i), behavior: suave && !calmo ? 'smooth' : 'instant' }) }
function marcar(i) { atualI = i; conta.textContent = `${i + 1} de ${atualG.itens.length}`; $('.ant', visor).setAttribute('aria-disabled', !i); $('.prox', visor).setAttribute('aria-disabled', i === atualG.itens.length - 1)
  $$('video', vt).forEach((v) => { if (v.closest('figure') !== vt.children[i]) return v.pause(); if (!v.src) v.src = url(v.dataset.src); if (!calmo) v.play().catch(() => {}) }) }
function abrirVisor(g, i) {
  const G = galerias[g], item = G.itens[i], itens = raiz.classList.contains('sem-falta') ? G.itens.filter((x) => x.video !== '') : G.itens // o visitante não vê vídeo que ainda não chegou
  atualG = { ...G, itens }; mexeu = false; i = Math.max(0, itens.indexOf(item)); if (aberto) parar(aberto)
  $('#visor-nome').textContent = G.nome; visor.classList.toggle('carrossel', !!G.carrossel)
  vt.innerHTML = itens.map((x) => `<figure>${x.video ? `<video data-src="${esc(x.completo ?? x.video)}" poster="${url(x.capa)}"${x.completo ? '' : ' muted loop'} playsinline controls preload="none"></video>` : `<img src="${url(capaDe(x))}" alt="${esc(x.alt ?? x.titulo)}" draggable="false">`}${x.titulo ? `<figcaption>${x.video ? `<b>${esc(x.titulo)}</b>${x.de ? `<br>${esc(x.de)}` : ''}${x.completo || !x.trecho ? '' : `<br>${esc(x.trecho)}`}` : esc(x.titulo)}</figcaption>` : ''}</figure>`).join('')
  fechando = false; abriuEm = performance.now(); visor.showModal(); history.pushState({ visor: 1 }, ''); irPara(i, false); requestAnimationFrame(() => irPara(i, false)); vt.focus({ preventScroll: true })
}
let fechando = false, abriuEm = 0, fechouEm = -1e4
const fecharVisor = () => { if (fechando) return; fechando = true; fechouEm = performance.now(); if (history.state?.visor) history.back(); else visor.close() }
document.addEventListener('click', (e) => { const b = e.target.closest?.('.abre, .pag'); if (b) abrirVisor(+b.dataset.g, +b.dataset.i) })
let quieto; vt.addEventListener('scroll', () => { clearTimeout(quieto); quieto = setTimeout(() => { if (visor.open) { const i = perto(); if (i !== atualI) marcar(i) } }, 90) }, { passive: true })
vt.addEventListener('load', () => { if (visor.open && !mexeu) irPara(atualI, false) }, true); for (const n of ['pointerdown', 'wheel']) vt.addEventListener(n, () => { mexeu = true }, { passive: true })
addEventListener('resize', () => { if (!visor.open) return; const i = atualI; clearTimeout(quieto); requestAnimationFrame(() => { clearTimeout(quieto); irPara(i, false) }) })
$('.ant', visor).addEventListener('click', () => { mexeu = false; irPara(atualI - 1) }); $('.prox', visor).addEventListener('click', () => { mexeu = false; irPara(atualI + 1) }); $('.fechar', visor).addEventListener('click', fecharVisor)
visor.addEventListener('cancel', (e) => { e.preventDefault(); fecharVisor() }); visor.addEventListener('close', () => { fechando = false; fechouEm = performance.now(); parar(vt); vt.innerHTML = ''; aberto?.dispatchEvent(new Event('scroll')) })
visor.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && e.target.tagName !== 'VIDEO') { e.preventDefault(); mexeu = false; irPara(atualI + d) } })
vt.addEventListener('click', (e) => { if ((e.target === vt || e.target.tagName === 'FIGURE') && !vt.classList.contains('puxando') && performance.now() - abriuEm > 450) fecharVisor() })
addEventListener('popstate', () => { if (visor.open) { fechouEm = performance.now(); visor.close() } })

/* ---------- trabalhos: os olhos mostram o que você escolhe ---------- */
const pt = Olhos.de($('#olhos-trab')), legenda = $('#legenda'), itens = $$('.lista a'), dados = Object.fromEntries(D.trabalhos.map((t) => [t.id, t])); let atual = null, aberto = null
function escolher(el) { if (el === atual) return; atual = el; const t = el && dados[el.dataset.id]
  itens.forEach((i) => i.parentNode.classList.toggle('ativo', i === el)); legenda.textContent = t ? t.legenda : 'Escolha um trabalho'; if (t) t.vez = (t.vez ?? -1) + 1; pt.mostrar(t ? t.olhos.map((l) => url(l[t.vez % l.length])) : null) }
itens.forEach((i) => { i.addEventListener('focus', () => escolher(i)); if (mouse) i.addEventListener('pointerenter', () => escolher(i)) })
if (mouse) $('.lista').addEventListener('pointerleave', () => escolher(null))
else { let marca = false; addEventListener('scroll', () => { if (marca || aberto) return; marca = true; requestAnimationFrame(() => { marca = false; if (!pt.visivel) return
  const v = $('.vista'), linha = getComputedStyle(v).position === 'sticky' ? v.getBoundingClientRect().bottom + innerHeight * 0.04 : innerHeight / 2, perto = itens.map((i) => { const r = i.getBoundingClientRect(); return [Math.abs(r.top + r.height / 2 - linha), i] }).sort((a, b) => a[0] - b[0])[0]; escolher(perto[0] < innerHeight * 0.14 ? perto[1] : null) }) }, { passive: true }) }
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); D.trabalhos.flatMap((t) => t.olhos.flat()).forEach((s) => { new Image().src = url(s) }) } }, { rootMargin: '60%' }).observe($('.lista'))

/* ---------- como trabalho: cada olho abre um lado ---------- */
const pc = Olhos.de($('#olhos-como')), lados = $$('.lado'), LADO = [D.como.criativo.foto, D.como.analitico.foto]; let ladoAtivo = -1
const lado = (i) => { if (i === ladoAtivo) return; ladoAtivo = i; lados.forEach((b, k) => { if (i < 0) b.removeAttribute('aria-pressed'); else b.setAttribute('aria-pressed', k === i) }); [0, 1].forEach((k) => { const quer = i < 0 || k === i; if (!!pc.olhos[k].ta !== quer) pc.abrirOlho(k, quer ? url(LADO[k]) : null) }) }
lados.forEach((b, i) => { b.addEventListener('click', () => lado(ladoAtivo === i && !mouse ? -1 : i)); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) lado(i) }); b.addEventListener('blur', () => lado(-1)) })
pc.olhos.forEach((o, i) => { o.g.style.cursor = 'pointer'; if (mouse) o.g.addEventListener('pointerenter', () => lado(i)); else o.g.addEventListener('click', () => lado(ladoAtivo === i ? -1 : i)) })
if (mouse) { lados.forEach((b, i) => b.addEventListener('pointerenter', () => lado(i))); $('.como').addEventListener('pointerleave', () => lado(-1)) }
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => { if (ladoAtivo === -1) [0, 1].forEach((k) => setTimeout(() => { if (ladoAtivo === -1 && !pc.olhos[k].ta) pc.abrirOlho(k, url(LADO[k])) }, k * 450)) }, 500) } }, { threshold: .6 }).observe($('#olhos-como'))

/* ---------- início: a letra apontada vira janela ---------- */
const pn = Olhos.de($('.nome')); pn.olhos.forEach((o, i) => { const l = D.inicio.olhos[i]; let vez = 0; const f = () => url(l[vez++ % l.length])
  if (mouse) { o.g.addEventListener('pointerenter', () => pn.abrirOlho(i, f())); o.g.addEventListener('pointerleave', () => pn.abrirOlho(i, null)) } else o.g.addEventListener('click', () => pn.abrirOlho(i, o.ta ? null : f())) })

/* ---------- sobre: a foto real aparece por baixo dos pontos ---------- */
const lupa = $('#lupa'), cor = $('.lupa-cor')
const ver = (e) => { const r = cor.getBoundingClientRect(), a = r.width * 0.2, b = a * 0.82, x = e.clientX - r.left, y = e.clientY - r.top; cor.style.clipPath = `inset(${Math.round(y - b)}px ${Math.round(r.width - x - a)}px ${Math.round(r.height - y - b)}px ${Math.round(x - a)}px round ${Math.round(a * 0.16)}px ${Math.round(a * 0.16)}px ${Math.round(a * 0.9)}px ${Math.round(a * 0.9)}px)` }
const some = () => { cor.style.clipPath = 'inset(50%)' }
lupa.addEventListener('pointermove', ver); lupa.addEventListener('pointerdown', ver); lupa.addEventListener('pointerleave', some); lupa.addEventListener('pointercancel', some)

/* ---------- o olho cresce e vira a página do trabalho ---------- */
const voltar = $('#voltar'), casa = $('#conteudo'); let origem = null, veioDaqui = false, altura = 0, porLink = false
// guarda a largura da barra de rolagem, para nada pular de lugar quando a página trava
const prender = (v) => { if (v && !raiz.classList.contains('preso')) raiz.style.setProperty('--barra', innerWidth - raiz.clientWidth + 'px'); raiz.classList.toggle('preso', v) }
const cortina = (el, abrir) => { const [x, y, r] = pt.centro(1), R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4, c = [`circle(${r}px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`]
  return el.animate({ clipPath: abrir ? c : c.reverse() }, { duration: calmo ? 0 : abrir ? 620 : 440, easing: 'cubic-bezier(.7,0,.15,1)' }).finished }
async function abrir(p) { if (aberto === p) return; if (aberto) { parar(aberto); aberto.hidden = true } else altura = scrollY; origem = document.activeElement; aberto = p; p.hidden = false; p.scrollTop = 0; prender(true); casa.inert = true; voltar.hidden = false; p.focus({ preventScroll: true }); await cortina(p, true) }
async function fechar() { if (!aberto) return; const p = aberto; aberto = null; voltar.hidden = true; parar(p); const aqui = () => scrollTo({ top: altura, behavior: 'instant' }); aqui(); await cortina(p, false); if (aberto === p) return; p.hidden = true; parar(p); if (aberto) return; prender(!menu.hidden); casa.inert = !menu.hidden; aqui(); origem?.focus?.({ preventScroll: true }) }
document.addEventListener('click', (e) => { if (e.target.closest?.('a[href^="#"]')) { porLink = true; setTimeout(() => { porLink = false }, 400) } }, true)
function rota() { if (!menu.hidden) trocarMenu(false); const p = location.hash && document.getElementById('p-' + location.hash.slice(1)); if (p) abrir(p); else { const s = porLink && location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (aberto) { fechar().then(() => s && s.scrollIntoView()) } } porLink = false }
addEventListener('hashchange', rota); itens.forEach((a) => a.addEventListener('click', () => { veioDaqui = true }))
voltar.addEventListener('click', () => { porLink = false; if (veioDaqui) { veioDaqui = false; history.back() } else { history.replaceState(null, '', location.pathname + location.search); fechar() } })
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !visor.open && performance.now() - fechouEm > 400) { if (!menu.hidden) { trocarMenu(false); bm.focus() } else if (aberto) voltar.click() } })
const menu = $('#menu'), bm = $('.barra-menu')
function trocarMenu(v) { menu.hidden = !v; casa.inert = v || !!aberto; $('#paginas').inert = v; voltar.hidden = v || !aberto; prender(v || !!aberto); if (aberto) { if (v) parar(aberto); else aberto.dispatchEvent(new Event('scroll')) } bm.setAttribute('aria-expanded', v); bm.textContent = v ? 'Fechar' : 'Menu' }
bm.addEventListener('click', () => { if (performance.now() - fechouEm > 400) trocarMenu(menu.hidden) }); menu.addEventListener('click', (e) => { if (e.target.closest('a, .ver-falta')) trocarMenu(false) })

/* ---------- arrastar com o mouse: trilhos e álbum aberto ---------- */
function arrastavel(t, soltar) { let px = null, fim = 0, sx = 0, andou = false, vx = 0, ux = 0
  t.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('video[controls]')) { clearTimeout(fim); if (t.classList.contains('puxando')) t.scrollTo({ left: t.scrollLeft, behavior: 'instant' }); px = ux = e.clientX; sx = t.scrollLeft; andou = false; vx = 0 } })
  addEventListener('pointermove', (e) => { if (px === null) return; const d = e.clientX - px; vx = vx * .6 + (e.clientX - ux) * .4; ux = e.clientX; if (Math.abs(d) > 6 && !andou) { andou = true; t.classList.add('puxando') } if (andou) t.scrollLeft = sx - d })
  addEventListener('pointerup', () => { if (px === null) return; px = null; if (!andou) return t.classList.remove('puxando'); if (soltar) soltar(vx); else if (!calmo && Math.abs(vx) > 3) t.scrollBy({ left: -vx * 14, behavior: 'smooth' }); fim = setTimeout(() => t.classList.remove('puxando'), soltar ? 420 : 0) })
  t.addEventListener('click', (e) => { if (andou) { e.stopPropagation(); e.preventDefault(); andou = false } }, true); t.addEventListener('dragstart', (e) => e.preventDefault()) }
$$('.trilho').forEach((t) => arrastavel(t))
$$('.corrida').forEach((t) => arrastavel(t, (vx) => { const l = [...t.children], p = l.map((c) => Math.abs(c.offsetLeft - l[0].offsetLeft - t.scrollLeft + vx * 12)); t.scrollTo({ left: l[p.indexOf(Math.min(...p))].offsetLeft - l[0].offsetLeft, behavior: calmo ? 'instant' : 'smooth' }) }))
arrastavel(vt, (vx) => { if (corre()) { if (!calmo) vt.scrollBy({ left: -vx * 14, behavior: 'smooth' }); return } let i = perto(); if (i === atualI && Math.abs(vx) > 4) i += vx < 0 ? 1 : -1; irPara(i) })

/* ---------- vídeos do YouTube: tocam aqui mesmo quando o site está no ar ---------- */
const noAr = location.protocol.startsWith('http'), dizer = (f, func, args = []) => f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
function tocarYt(a, sozinho, comSom) {
  const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0&playsinline=1&enablejsapi=1${sozinho && !comSom ? '&mute=1' : ''}`; f.title = a.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'
  parar($('#paginas')); f.capa = a; a.replaceWith(f); f.addEventListener('load', () => f.contentWindow?.postMessage('{"event":"listening","id":1}', '*'))
  if (sozinho) { const s = document.createElement('button'); s.type = 'button'; s.className = 'som'; s.textContent = comSom ? 'Desligar o som' : 'Ligar o som'; s.addEventListener('click', () => { const liga = s.textContent[0] === 'L'; dizer(f, liga ? 'unMute' : 'mute'); if (liga) dizer(f, 'setVolume', [100]); s.textContent = liga ? 'Desligar o som' : 'Ligar o som' }); f.parentNode.append(s); f.som = s } else f.focus({ preventScroll: true })
}
$$('.yt-capa[data-yt]').forEach((a) => a.addEventListener('click', (e) => { if (!noAr) return; e.preventDefault(); tocarYt(a) }))
// os vídeos grandes tocam em sequência: acabou o primeiro, começa o segundo
const grandes = $$('.destaque .yt-capa'); let jaTocou = false
if (noAr && !calmo && grandes.length) {
  new IntersectionObserver((e) => { const q = $('.destaque iframe'); if (e.at(-1).isIntersecting) { if (q) dizer(q, 'playVideo'); else if (!jaTocou && !visor.open) { jaTocou = true; tocarYt(grandes[0], true) } } else if (q) dizer(q, 'pauseVideo') }, { threshold: .5 }).observe($('.destaque'))
  addEventListener('message', (e) => { if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; const f = $$('.destaque iframe').find((x) => x.contentWindow === e.source); if (!f) return; let m; try { m = JSON.parse(e.data) } catch { return }
    if ((m.info?.playerState ?? (m.event === 'onStateChange' ? m.info : null)) === 0) { const i = grandes.indexOf(f.capa), som = !f.som || f.som.textContent[0] === 'D'; parar(f.closest('.destaque')); if (grandes[i + 1]) tocarYt(grandes[i + 1], true, som) } })
}

/* ---------- o vídeo do sistema cresce com a rolagem até a tela cheia e toca sozinho ---------- */
$$('.telao').forEach((t) => { const v = $('video', t), s = $('.som', t), pausa = $('.pausa', t), cx = t.closest('.projeto'); let marca = false, primeira = true, quer = !calmo // quer: a pessoa não pausou
  if (calmo) { v.controls = true; v.src = url(v.dataset.src); $('.telao-botoes', t).remove(); t.style.setProperty('--k', 1); return } // com menos movimento, quem dá o play é a pessoa
  const medir = () => { marca = false; if (cx.hidden || aberto !== cx || visor.open || !menu.hidden) return; const r = t.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight * .55 - r.top) / (innerHeight * .75))); t.style.setProperty('--k', (1 - (1 - k) ** 2).toFixed(3)); const q = v.getBoundingClientRect(), cheio = (Math.min(innerHeight, q.bottom) - Math.max(0, q.top)) / Math.min(q.height, innerHeight) > .62; if (cheio && quer) { if (v.paused) tocar(v) } else if (!cheio && !v.paused) v.pause() }
  cx.addEventListener('scroll', () => { if (!marca) { marca = true; requestAnimationFrame(medir) } }, { passive: true }); addEventListener('resize', medir)
  const alternar = () => { quer = v.paused; if (quer) tocar(v); else v.pause() }; v.addEventListener('click', () => { if (!v.controls) alternar() }); pausa.addEventListener('click', alternar)
  v.addEventListener('play', () => { pausa.textContent = 'Pausar' }); v.addEventListener('pause', () => { pausa.textContent = 'Continuar' })
  const ligar = () => { v.muted = false; if (primeira) { primeira = false; v.currentTime = 0 } quer = true; tocar(v) }
  s.addEventListener('click', () => { if (v.muted) ligar(); else v.muted = true }); v.addEventListener('volumechange', () => { s.textContent = v.muted ? 'Ligar o som' : 'Desligar o som' })
  $('.cheia', t).addEventListener('click', () => { ligar(); v.controls = true; if (v.requestFullscreen) v.requestFullscreen().catch(() => { v.controls = false }); else v.webkitEnterFullscreen?.() })
  const saiu = () => { if (!document.fullscreenElement) v.controls = false }; document.addEventListener('fullscreenchange', saiu); v.addEventListener('webkitendfullscreen', saiu) })

/* ---------- a frase: cada letra é uma pálpebra. Abre com a rolagem e pisca por onde o mouse passa ---------- */
const frase = $('#visao'), letras = $$('i', frase); let abertas = 0, lugares = null, naFila = false
const abrirLetras = () => { naFila = false; if (abertas >= letras.length) return; const r = frase.getBoundingClientRect(), k = (innerHeight * .92 - r.top) / (r.height + innerHeight * .1), ate = Math.min(letras.length, Math.ceil(k * letras.length)); for (let i = abertas; i < ate; i++) { letras[i].style.transitionDelay = `${Math.min(i - abertas, 40) * 14}ms`; letras[i].classList.add('ab') } abertas = Math.max(abertas, ate) }
if (calmo) { letras.forEach((l) => l.classList.add('ab')); abertas = letras.length } else {
  addEventListener('scroll', () => { if (!naFila) { naFila = true; requestAnimationFrame(abrirLetras) } }, { passive: true }); addEventListener('resize', () => { lugares = null; abrirLetras() }); document.fonts?.ready.then(() => { lugares = null })
  const piscar = (e) => { const f = frase.getBoundingClientRect(); lugares ??= letras.map((l) => [l.offsetLeft + l.offsetWidth / 2, l.offsetTop + l.offsetHeight / 2]); const x = e.clientX - f.left, y = e.clientY - f.top, R = Math.max(54, innerWidth * .05), agora = performance.now()
    letras.forEach((l, i) => { const d = Math.hypot(lugares[i][0] - x, lugares[i][1] - y); if (d > R || i >= abertas || agora - (l.vez ?? -1e4) < 900) return; l.vez = agora; const cor = getComputedStyle(raiz).getPropertyValue('--cor'); l.animate([{ transform: 'none' }, { transform: 'scaleY(.07)', color: cor, offset: .32 }, { transform: 'scaleY(.07)', color: cor, offset: .42 }, { transform: 'none', color: cor, offset: .8 }, { transform: 'none' }], { duration: 620, delay: d / R * 90, easing: 'cubic-bezier(.3,0,.2,1)' }) }) }
  frase.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') piscar(e) }, { passive: true }); frase.addEventListener('pointerdown', piscar, { passive: true }) }

/* ---------- modo rascunho: mostra o que ainda falta ---------- */
raiz.classList.toggle('sem-falta', !rascunho) // no ar, tudo o que falta some sozinho
if (rascunho) { const b = $('#ver-falta'); b.hidden = false; b.addEventListener('click', () => { const v = raiz.classList.toggle('sem-falta'); b.textContent = v ? 'Mostrar o que falta' : 'Ver como visitante' }) }

const CORES = { vermelho: ['Vermelho na frente', '#EB1C0D', '#BFE0F8'], azul: ['Azul-claro na frente', '#BFE0F8', '#EB1C0D'], laranja: ['Laranja na frente', '#FF4D00', '#BFE0F8'] }, caixa = $('#cores')
function pintar(n) { raiz.dataset.cores = n; $('meta[name=theme-color]').content = getComputedStyle(raiz).getPropertyValue('--cor').trim(); $$('button', caixa).forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === n)); dispatchEvent(new Event('cores')) }
if (rascunho) { caixa.hidden = false; caixa.innerHTML = '<span>Cores</span>' + Object.entries(CORES).map(([k, [n, a, b]]) => `<button type="button" data-c="${k}" title="${n}" aria-label="${n}" style="background:linear-gradient(90deg,${a} 50%,${b} 50%)"></button>`).join(''); caixa.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pintar(b.dataset.c) }) }
pintar(new URLSearchParams(location.search).get('cores') ?? D.cores ?? 'vermelho')
window.PORTFOLIO = { D, Olhos, pintar }; Formulario(D.formulario, rascunho)
if (location.hash.length > 1) { rota(); if (!aberto) document.getElementById(location.hash.slice(1))?.scrollIntoView() }
window.CAMPOS?.forEach((c) => { c.medir(); c.pinta() })
raiz.classList.add('pronto')
})()
