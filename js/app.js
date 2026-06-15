// Depende de: MercadoUI (js/mercado-ui.js)
const SUBTITULOS = {
  inicio:  'Central da Família',
  mercado: 'Lista de compras',
  contas:  'Contas a pagar',
  gastos:  'Gastos do mês',
};

// módulos com init lazy: só carrega quando a aba é visitada pela 1ª vez
const MODULOS = {
  mercado: () => MercadoUI.init(),
  contas:  () => ContasUI.init(),
  gastos:  () => GastosUI.init(),
};
const _iniciados = {};

function mesAtual() {
  return new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

function navegarPara(id) {
  document.querySelectorAll('.tela').forEach(t => t.classList.remove('ativa'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('ativa'));

  const tela = document.getElementById(id);
  if (tela) tela.classList.add('ativa');

  const botao = document.querySelector(`nav button[data-tela="${id}"]`);
  if (botao) botao.classList.add('ativa');

  const sub = document.getElementById('hdr-sub');
  if (sub) {
    sub.textContent = id === 'inicio'
      ? `Central da Família · ${mesAtual()}`
      : (SUBTITULOS[id] ?? '');
  }

  if (MODULOS[id] && !_iniciados[id]) {
    MODULOS[id]();
    _iniciados[id] = true;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('nav button[data-tela]').forEach(btn => {
    btn.addEventListener('click', () => navegarPara(btn.dataset.tela));
  });

  navegarPara('inicio');
});
