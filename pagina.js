const raiz = document.documentElement
const botaoTema = document.getElementById('tema')

function nomearBotao() {
  botaoTema.textContent = raiz.dataset.tema === 'escuro' ? 'Modo claro' : 'Modo escuro'
}
nomearBotao()
botaoTema.addEventListener('click', () => {
  raiz.dataset.tema = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro'
  try { localStorage.setItem('tema', raiz.dataset.tema) } catch (e) {}
  nomearBotao()
})

// Abertura: a rolagem controla a posição p, que vai de 0 (pilha junta) a 3 (Interface)
const abertura = document.getElementById('inicio')
const palcoDaPilha = abertura.querySelector('.palco')
const passos = [...document.querySelectorAll('.passo')]
const placas = ['dados', 'codigo', 'tela'].map(n => document.querySelector('.placa.' + n))
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)')
const telaEstreita = matchMedia('(max-width: 60rem)')
const suavizar = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }

// Onde a página precisa estar para cada texto ficar no lugar de leitura
function posicaoNaRolagem() {
  const y = scrollY
  const pontos = passos.map((passo, i) => {
    if (!i) return 0
    const r = passo.getBoundingClientRect()
    return y + (telaEstreita.matches ? r.top - innerHeight * .47 : r.top + r.height / 2 - innerHeight / 2)
  })
  let i = 0
  while (i < pontos.length - 2 && y > pontos[i + 1]) i++
  return Math.min(3, Math.max(0, i + (y - pontos[i]) / (pontos[i + 1] - pontos[i])))
}

function mostrar(p) {
  // Cada placa fica parada enquanto o texto dela está em leitura e troca no meio do caminho
  const etapa = Math.floor(p), troca = etapa + suavizar((p - etapa - .15) / .7)
  placas.forEach((placa, k) => {
    const perto = Math.max(0, 1 - Math.abs(troca - (k + 1))) // 1 = é a vez desta placa
    const opacidade = troca < 1 ? (k ? 1 - suavizar(troca * 1.8) : 1) : suavizar(perto * 1.7)
    placa.style.setProperty('--t', (1 - perto).toFixed(4))
    placa.style.opacity = opacidade.toFixed(3)
    placa.style.zIndex = troca < .5 ? '' : Math.round(perto * 10)
  })
  passos.forEach((passo, i) => { passo.style.opacity = (1 - suavizar((Math.abs(p - i) - .4) / .4)).toFixed(3) })
  // Ao sair da abertura, a pilha se despede aos poucos
  const altura = palcoDaPilha.offsetHeight, fim = abertura.offsetTop + abertura.offsetHeight - altura
  const despedida = (1 - suavizar((scrollY - fim - altura * .1) / (altura * .6))).toFixed(3)
  for (const parte of palcoDaPilha.children) parte.style.opacity = despedida
}

let posicao = posicaoNaRolagem(), animando = false
function acompanhar() {
  const alvo = posicaoNaRolagem()
  posicao = semMovimento.matches ? Math.round(alvo) : posicao + (alvo - posicao) * .14
  if (Math.abs(alvo - posicao) < .001) posicao = alvo
  mostrar(posicao)
  animando = !semMovimento.matches && posicao !== alvo
  if (animando) requestAnimationFrame(acompanhar)
}
function aoRolar() { if (!animando) { animando = true; requestAnimationFrame(acompanhar) } }
addEventListener('scroll', aoRolar, { passive: true })
addEventListener('resize', aoRolar)
mostrar(posicao)

// As seções seguintes surgem devagar na primeira vez que aparecem
if (!semMovimento.matches && 'IntersectionObserver' in window) {
  const olho = new IntersectionObserver(itens => itens.forEach(item => {
    if (item.isIntersecting) { item.target.classList.add('visto'); olho.unobserve(item.target) }
  }), { threshold: .01 })
  document.querySelectorAll('.projetos > h2, .projeto .telas, .projeto .texto, .outros, .sobre > h2, .colunas > *, .contato > *').forEach(e => {
    e.classList.add('surge'); olho.observe(e)
  })
}
