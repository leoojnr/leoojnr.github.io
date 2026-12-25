/* Formulário "Vamos criar?": uma pergunta por vez, envia para o Google e termina no WhatsApp.
   O endereço vem do texto textos/codigo-do-formulario.txt e fica em conteudo.json */
function Formulario(cfg, rascunho) {
const $ = (s) => document.querySelector(s), f = $('#formulario'); if (!f) return
const PASSOS = [
  { id: 'preciso', tipo: 'varias', pergunta: 'Do que você precisa?', dica: 'Pode marcar mais de uma.', opcoes: ['Vídeo', 'Foto', 'Cobertura de evento', 'Direção criativa', 'Marketing 360', 'Sistema ou site', 'Ainda não sei'], erro: 'Marque pelo menos uma opção.' },
  { id: 'projeto', tipo: 'texto', pergunta: 'Me conta do projeto.', dica: 'O que é, para quem e onde.', erro: 'Escreva uma frase sobre o projeto.' },
  { id: 'prazo', tipo: 'uma', pergunta: 'Para quando?', opcoes: ['Este mês', 'Nos próximos três meses', 'Mais para a frente', 'Sem data ainda'], erro: 'Escolha um prazo.' },
  { id: 'passo', tipo: 'uma', pergunta: 'Como você quer seguir?', opcoes: ['Quero um orçamento', 'Quero marcar uma call', 'Quero conversar primeiro'], erro: 'Escolha um jeito de seguir.' },
  { id: 'nome', tipo: 'contato', pergunta: 'Como eu te chamo?', erro: 'Escreva seu nome e um WhatsApp ou e-mail.' },
]
const r = { preciso: [], projeto: '', prazo: '', passo: '', nome: '', contato: '', site: '' }; let n = 0
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const lista = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1)
const miudo = (t) => t.charAt(0).toLowerCase() + t.slice(1)
function campo(p) {
  if (p.tipo === 'texto') return `<label class="so-leitor" for="c-projeto">${esc(p.pergunta)}</label><textarea id="c-projeto" name="projeto" rows="4" maxlength="1200" enterkeyhint="next">${esc(r.projeto)}</textarea>`
  if (p.tipo === 'contato') return `<div class="dupla"><label>Nome<input name="nome" autocomplete="name" maxlength="80" enterkeyhint="next" value="${esc(r.nome)}"></label><label>WhatsApp ou e-mail<input name="contato" autocomplete="off" autocapitalize="none" maxlength="120" enterkeyhint="send" value="${esc(r.contato)}"></label></div><label class="mel" aria-hidden="true">Não preencha<input name="site" tabindex="-1" autocomplete="off"></label><p class="aviso-dados">Uso seus dados só para responder a este pedido. Se quiser que eu apague, é só me chamar no Instagram.</p>`
  return `<div class="opcoes">${p.opcoes.map((o) => `<label class="opcao"><input type="${p.tipo === 'varias' ? 'checkbox' : 'radio'}" name="${p.id}" value="${esc(o)}"${(p.tipo === 'varias' ? r[p.id].includes(o) : r[p.id] === o) ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>`
}
function desenhar(foco) {
  const p = PASSOS[n]
  f.innerHTML = `<fieldset><legend>${esc(p.pergunta)}</legend>${p.dica ? `<p class="dica">${esc(p.dica)}</p>` : ''}${campo(p)}<p class="erro" role="alert"></p></fieldset><div class="form-pe"><span class="conta">${n + 1} de ${PASSOS.length}</span>${n ? '<button type="button" class="volta">Voltar</button>' : ''}<button class="botao" type="submit">${n === PASSOS.length - 1 ? 'Enviar' : 'Continuar'}</button></div>`
  f.querySelector('.volta')?.addEventListener('click', () => { guardar(); n--; desenhar(true) })
  if (!foco) return
  ;(f.querySelector('textarea, .dupla input, input:checked, input') ?? f).focus({ preventScroll: true }); const y = f.querySelector('legend').getBoundingClientRect().top; if (y < 78 || y > innerHeight * .7) scrollBy({ top: y - 96, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
function guardar() { const d = new FormData(f), p = PASSOS[n]; if (p.tipo === 'varias') r[p.id] = d.getAll(p.id); else if (p.tipo === 'contato') { r.nome = d.get('nome').trim(); r.contato = d.get('contato').trim(); r.site = d.get('site') } else r[p.id] = (d.get(p.id) ?? '').trim() }
const vale = (p) => p.tipo === 'varias' ? r[p.id].length : p.tipo === 'contato' ? r.nome && (/\S+@\S+\.\S+/.test(r.contato) || r.contato.replace(/\D/g, '').length >= 10) : r[p.id]
const mensagem = () => `Oi, Leo! Aqui é ${r.nome}. Preenchi o formulário do seu site.\n\nPreciso de: ${lista(r.preciso.map(miudo))}.\nProjeto: ${r.projeto}\nPrazo: ${miudo(r.prazo)}.\n\n${r.passo}.`
const zap = () => `https://wa.me/${String(cfg.whatsapp ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(mensagem())}`
// o Google responde "ok" só quando gravou; na dúvida, o site não diz que enviou
async function enviar() {
  if (r.site) return 'duvida' // robô: não manda nada
  if (!cfg.endereco) return 'teste'
  if (!navigator.onLine) return 'internet'
  const corpo = new URLSearchParams(); for (const [k, v] of Object.entries(r)) [].concat(v).forEach((x) => corpo.append(k, x))
  try { const q = await fetch(cfg.endereco, { method: 'POST', body: corpo, credentials: 'omit', signal: AbortSignal.timeout(15000) }); return (await q.json()).ok === true ? 'ok' : 'duvida' } catch { return 'duvida' }
}
function fim(estado) {
  const texto = { ok: 'Recebi seu pedido. Me chama no WhatsApp para adiantar, a mensagem já vai pronta.', duvida: 'Não consegui confirmar se o pedido chegou. Me chama no WhatsApp, a mensagem já vai pronta.', internet: 'Você está sem internet e nada foi enviado. Quando voltar, me chama no WhatsApp com esta mensagem.', teste: 'Modo de teste: as respostas ainda não vão para o Google. Esta é a mensagem que chega no seu WhatsApp.' }[estado]
  f.innerHTML = `<div class="fim" tabindex="-1"><h3>${estado === 'ok' || estado === 'teste' ? 'Recebido' : 'Quase'}, ${esc(r.nome.split(' ')[0])}.</h3><p>${texto}</p><p class="recado">${esc(mensagem())}</p><div class="form-pe">${cfg.whatsapp ? `<a class="botao" target="_blank" rel="noopener" href="${esc(zap())}">Abrir o WhatsApp</a>` : rascunho ? '<span class="falta">Falta seu número para ligar este botão.</span>' : ''}<button type="button" class="volta">Preencher de novo</button></div></div>`
  f.querySelector('.volta').addEventListener('click', () => { n = 0; desenhar(true) }); f.querySelector('.fim').focus({ preventScroll: true }); Olhos.piscarTudo()
}
f.addEventListener('submit', async (e) => { e.preventDefault(); guardar(); const p = PASSOS[n]
  if (!vale(p)) { f.querySelector('.erro').textContent = p.erro; f.querySelector('input, textarea')?.focus({ preventScroll: true }); return }
  if (n < PASSOS.length - 1) { n++; desenhar(true); return }
  const b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Enviando'; fim(await enviar()) })
f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input[type=radio],input[type=checkbox]')) { e.preventDefault(); f.requestSubmit() } })
desenhar(false)
}
