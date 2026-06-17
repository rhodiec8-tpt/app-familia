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

// Mensagens de erro de login em tom de casa. Senha errada e e-mail
// inexistente dão a MESMA mensagem, de propósito — não revela a estranhos
// quais e-mails existem.
function mensagemErroLogin(err) {
  switch (err && err.code) {
    case 'auth/invalid-email':
      return 'Esse e-mail não parece certo. Confere se digitou direitinho.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha não conferem. Tenta de novo.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Espera um pouquinho e tenta de novo.';
    case 'auth/network-request-failed':
      return 'Sem internet agora. Verifica a conexão e tenta de novo.';
    default:
      return 'Não consegui entrar agora. Tenta de novo daqui a pouco.';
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

  // ── Login ─────────────────────────────────────────────────────────────
  const formLogin = document.getElementById('form-login');
  const erroLogin = document.getElementById('login-erro');
  const btnEntrar = document.getElementById('btn-entrar');

  formLogin.addEventListener('submit', async e => {
    e.preventDefault();
    erroLogin.textContent = '';
    btnEntrar.disabled    = true;
    btnEntrar.textContent = 'Entrando…';
    try {
      await Auth.entrar(
        document.getElementById('login-email').value.trim(),
        document.getElementById('login-senha').value
      );
      // Sucesso: o onAuthStateChanged (aoEntrar) cuida de montar o app.
    } catch (err) {
      erroLogin.textContent = mensagemErroLogin(err);
      btnEntrar.disabled    = false;
      btnEntrar.textContent = 'Entrar';
      document.getElementById('login-senha').value = '';
    }
  });

  // Sair: recarrega a página para voltar limpo à tela de login.
  document.getElementById('btn-sair').addEventListener('click', () => {
    Auth.sair().then(() => location.reload());
  });

  // ── Portão de autenticação ────────────────────────────────────────────
  Auth.init({
    aoEntrar: async (usuario) => {
      // Só agora o db.js toca no Firestore.
      try {
        await DB.init();
      } catch (e) {
        console.error('Não foi possível carregar os dados do Firestore:', e);
      }
      const u = document.getElementById('config-usuario');
      if (u) u.textContent = 'Conectado como ' + (usuario.email || '');

      document.body.classList.remove('auth-deslogado');
      document.body.classList.add('auth-logado');
      navegarPara('inicio');
    },
    aoSair: () => {
      document.body.classList.remove('auth-logado');
      document.body.classList.add('auth-deslogado');
    },
  });
});
