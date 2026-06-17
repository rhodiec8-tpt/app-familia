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

document.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('nav button[data-tela]').forEach(btn => {
    btn.addEventListener('click', () => navegarPara(btn.dataset.tela));
  });

  // Ao focar qualquer campo numérico, seleciona o conteúdo para que
  // digitar já substitua o valor anterior sem precisar apagar manualmente
  document.addEventListener('focusin', e => {
    if (e.target.matches('input[type="number"]')) e.target.select();
  });

  // ── Configurações / Backup ───────────────────────────────────────────
  const dlgConfig = document.getElementById('dlg-config');

  document.getElementById('btn-config').addEventListener('click', () => {
    document.getElementById('import-status').textContent = '';
    document.getElementById('import-status').className   = 'config-status';
    dlgConfig.showModal();
  });
  document.getElementById('btn-fechar-dlg-config').addEventListener('click', () => dlgConfig.close());
  dlgConfig.addEventListener('click', e => { if (e.target === dlgConfig) dlgConfig.close(); });

  document.getElementById('btn-exportar').addEventListener('click', () => Backup.exportar());

  document.getElementById('btn-importar-trigger').addEventListener('click', () => {
    document.getElementById('inp-backup').click();
  });

  document.getElementById('inp-backup').addEventListener('change', e => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    const statusEl = document.getElementById('import-status');

    Backup.importar(arquivo, resultado => {
      e.target.value = ''; // permite reimportar o mesmo arquivo se necessário
      if (!resultado.msg) return; // usuário cancelou a confirmação
      statusEl.textContent = resultado.ok ? ('✅ ' + resultado.msg) : ('❌ ' + resultado.msg);
      statusEl.className   = 'config-status ' + (resultado.ok ? 'config-ok' : 'config-erro');
      if (resultado.ok) {
        // Recarrega o app para refletir os dados importados em todos os módulos
        setTimeout(() => location.reload(), 1800);
      }
    });
  });

  // Carrega os dados do Firestore para o cache ANTES de montar a 1ª tela.
  // Se falhar (ex.: sem internet no primeiro acesso), o app ainda abre — só
  // sem dados — e o erro fica no console.
  try {
    await DB.init();
  } catch (e) {
    console.error('Não foi possível carregar os dados do Firestore:', e);
  }

  navegarPara('inicio');
});
