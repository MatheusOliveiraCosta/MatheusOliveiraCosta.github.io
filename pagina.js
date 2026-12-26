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

const legendas = {
  todas: 'Um fundo do CoinView visto por dentro. Escolha uma camada para abrir.',
  dados: 'O que a coleta grava: preço de hoje, variação e os preços do último mês.',
  codigo: 'Trecho simplificado do código em Python que calcula quanto o preço mudou em 30 dias.',
  tela: 'O que a pessoa vê: o preço, a tendência e uma explicação em português simples.'
}
const pilha = document.getElementById('pilha')
const botoes = document.querySelectorAll('[data-ver]')

function abrir(camada) {
  pilha.dataset.camada = camada
  botoes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ver === camada)))
  document.getElementById('legenda').textContent = legendas[camada]
}
botoes.forEach(b => b.addEventListener('click', () => abrir(b.dataset.ver)))
// Clicar na própria camada também abre; clicar de novo volta para a pilha
pilha.addEventListener('click', e => {
  const placa = e.target.closest('[data-placa]')
  if (placa) abrir(pilha.dataset.camada === 'todas' ? placa.dataset.placa : 'todas')
})
