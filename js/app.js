// Depende de: MercadoUI (js/mercado-ui.js)
const SUBTITULOS = {
  inicio:  'Central da Família',
  mercado: 'Lista de compras',
  contas:  'Contas a pagar',
  gastos:  'Gastos do mês',
  eventos: 'Eventos e compromissos',
};

// módulos com init lazy: só carrega quando a aba é visitada pela 1ª vez
const MODULOS = {
  inicio:  () => PainelUI.init(),
  mercado: () => MercadoUI.init(),
  contas:  () => ContasUI.init(),
  gastos:  () => GastosUI.init(),
  eventos: () => EventosUI.init(),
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
  } else if (id === 'inicio' && _iniciados['inicio']) {
    // Painel re-renderiza em toda visita: dados de outras abas podem ter mudado
    PainelUI.renderizar();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('nav button[data-tela]').forEach(btn => {
    btn.addEventListener('click', () => navegarPara(btn.dataset.tela));
  });

  // Ao focar qualquer campo numérico, seleciona o conteúdo para que
  // digitar já substitua o valor anterior sem precisar apagar manualmente
  document.addEventListener('focusin', e => {
    if (e.target.matches('input[type="number"]')) e.target.select();
  });

  navegarPara('inicio');
});
