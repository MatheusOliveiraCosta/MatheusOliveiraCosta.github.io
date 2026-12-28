// Diamante 3D do fundo, desenhado em canvas 2D, sem biblioteca.
// Fica inclinado em 45°, gira sozinho e desce em zigue-zague, como uma cobra, conforme a página rola.
{
const fundo = document.getElementById('diamante'), noPalco = document.getElementById('diamante-palco')
const abertura = document.getElementById('inicio'), palco = abertura.querySelector('.palco')
const calmo = matchMedia('(prefers-reduced-motion: reduce)'), estreito = matchMedia('(max-width: 60rem)')
const cores = {
  claro: { coroa: ['#7cc9bd', '#e6f7f3'], base: ['#064a43', '#12a08f'], aresta: '#ffffff', fio: '#3bb3a4' },
  escuro: { coroa: ['#4fc9ac', '#d3fff3'], base: ['#16574d', '#36b79d'], aresta: '#effffa', fio: '#7fe8d0' }
}

// Forma: 8 lados, topo plano, cintura larga e ponta embaixo
const LADOS = 8, prox = i => (i + 1) % LADOS
const anel = (raio, y, desvio) => Array.from({ length: LADOS }, (_, i) => {
  const a = (i + desvio) / LADOS * Math.PI * 2
  return [Math.sin(a) * raio, y, Math.cos(a) * raio]
})
const mesa = anel(.68, .6, .5), cintura = anel(1, .22, 0), ponta = [0, -.82, 0]
const faces = [
  ...cintura.map((c, i) => ({ parte: 'base', pontos: [c, ponta, cintura[prox(i)]] })),
  ...cintura.flatMap((c, i) => [
    { parte: 'coroa', pontos: [mesa[i], c, cintura[prox(i)]] },
    { parte: 'coroa', pontos: [mesa[i], cintura[prox(i)], mesa[prox(i)]] }
  ]),
  { parte: 'coroa', pontos: mesa }
]

const limitar = x => Math.min(1, Math.max(0, x))
const entre = (a, b, t) => a + (b - a) * t
const suave = t => { t = limitar(t); return t * t * (3 - 2 * t) }
const canais = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const tom = ([a, b], t) => { const x = canais(a), y = canais(b); return `rgb(${x.map((v, i) => Math.round(entre(v, y[i], limitar(t))))})` }

const FRENTE = .3, INCLINACAO = -Math.PI / 4
let inclinacao = INCLINACAO
function girar([x, y, z], giro) {
  const x1 = x * Math.cos(giro) + z * Math.sin(giro), z1 = z * Math.cos(giro) - x * Math.sin(giro)
  const y2 = y * Math.cos(FRENTE) - z1 * Math.sin(FRENTE), z2 = y * Math.sin(FRENTE) + z1 * Math.cos(FRENTE)
  const c = Math.cos(inclinacao), s = Math.sin(inclinacao)
  return [x1 * c + y2 * s, y2 * c - x1 * s, z2]
}
function desenhar(ctx, x, y, raio, giro) {
  const c = cores[document.documentElement.dataset.tema] || cores.claro
  ctx.lineJoin = 'round'
  for (const { parte, pontos } of faces) {
    const g = pontos.map(p => girar(p, giro)), [a, b, d] = g
    const u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i])
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const t = Math.hypot(...n); n = n.map(v => v / t)
    if (n[2] <= 0) continue // face de trás
    const luz = .5 + (-n[0] * .55 + n[1] * .35 + n[2] * .25) * .75
    const tela = g.map(p => [x + p[0] * raio, y - p[1] * raio]), alturas = tela.map(p => p[1])
    const cor = ctx.createLinearGradient(0, Math.min(...alturas), 0, Math.max(...alturas) + 1)
    cor.addColorStop(0, tom(c[parte], luz + .12)); cor.addColorStop(1, tom(c[parte], luz - .14))
    ctx.beginPath(); tela.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.closePath()
    ctx.fillStyle = cor; ctx.fill()
    ctx.strokeStyle = parte === 'base' ? c.fio : c.aresta; ctx.lineWidth = raio * (parte === 'base' ? .008 : .011); ctx.stroke()
  }
}
function preparar(canvas, larg, alt) {
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(larg * d), h = Math.round(alt * d)
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
  const ctx = canvas.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, larg, alt)
  return ctx
}

let rolado = scrollY
function quadro(agora) {
  if (!calmo.matches) { rolado += (scrollY - rolado) * .14; if (Math.abs(scrollY - rolado) < .5) rolado = scrollY } else rolado = scrollY
  const vw = document.documentElement.clientWidth, vh = innerHeight
  const fim = abertura.offsetTop + abertura.offsetHeight - palco.offsetHeight, descida = limitar(rolado / fim), saida = suave((rolado - fim + vh * .25) / (vh * .9))
  const giro = calmo.matches ? .4 : agora * .00035 + rolado * .0022
  // Zigue-zague: uma volta completa a cada 1,6 tela rolada. O corpo pende um pouco para o lado em que está indo
  const fase = rolado / (vh * 1.6) * Math.PI * 2, onda = calmo.matches ? .4 : Math.cos(fase)
  inclinacao = INCLINACAO + (calmo.matches ? 0 : Math.sin(fase) * .28)

  // Celular: na abertura o diamante fica dentro do palco, atrás da pilha
  if (estreito.matches && saida < 1) {
    const w = vw, h = palco.clientHeight, raio = Math.min(w * .56, h * .5)
    desenhar(preparar(noPalco, w, h), w / 2 + onda * w * .24, h * entre(.52, .57, descida), raio, giro)
  }
  // Fundo da página: forte na abertura do computador, bem claro atrás dos textos
  const raio = estreito.matches ? vw * .52 : Math.min(vw * .26, vh * .42), lado = raio * 2.3
  const forca = estreito.matches ? .13 * saida : entre(1, .13, saida)
  fundo.style.opacity = forca
  if (forca > .01) {
    // Na abertura ele vai do fim da coluna de texto até a borda; depois, como está clarinho, usa a página toda
    const esquerda = abertura.getBoundingClientRect().left + 510 + raio * .95, direita = Math.max(esquerda, vw - raio * .55)
    const x = entre(entre(esquerda, direita, (onda + 1) / 2), vw * (.5 + onda * .36), estreito.matches ? 1 : saida), y = vh * entre(.52, .64, descida)
    fundo.style.width = fundo.style.height = lado + 'px'
    fundo.style.transform = `translate(${x - lado / 2}px, ${y - lado / 2}px)`
    desenhar(preparar(fundo, lado, lado), lado / 2, lado / 2, raio, giro)
  }
  if (!calmo.matches) requestAnimationFrame(quadro)
}
requestAnimationFrame(quadro)
// Com animações reduzidas no aparelho, ele não gira: só redesenha quando algo muda
const parado = () => { if (calmo.matches) requestAnimationFrame(quadro) }
addEventListener('scroll', parado, { passive: true }); addEventListener('resize', parado)
new MutationObserver(parado).observe(document.documentElement, { attributeFilter: ['data-tema'] })
calmo.addEventListener('change', () => requestAnimationFrame(quadro))
}
