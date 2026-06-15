// Depende de: Painel (js/painel.js)
const PainelUI = (() => {
  function brl(v) {
    return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ── Situação do mês ───────────────────────────────────────────────────

  function _situacao(dados) {
    const { saldoProjetado, receitaMes, temAtrasada } = dados;

    if (saldoProjetado < 0 || temAtrasada) {
      let msg = '';
      if (saldoProjetado < 0 && temAtrasada)
        msg = 'Mês crítico: saldo negativo e conta atrasada. Priorize o que é urgente.';
      else if (saldoProjetado < 0)
        msg = 'Atenção! O mês pode fechar no vermelho. Reveja os gastos.';
      else
        msg = 'Tem conta atrasada. Regularize antes que cresça.';
      return { classe: 'critica', emoji: '🚨', label: 'Crítica', msg };
    }

    const limiar = receitaMes > 0 ? receitaMes * 0.15 : 1;
    if (saldoProjetado > limiar) {
      return {
        classe: 'boa', emoji: '✅', label: 'Boa',
        msg: 'Mês tranquilo! Vocês estão com folga pra fechar bem.',
      };
    }
    return {
      classe: '', emoji: '⚠️', label: 'Atenção',
      msg: 'Dá pra fechar no azul, mas segura as compras extras por enquanto.',
    };
  }

  // ── Avisos ────────────────────────────────────────────────────────────

  function _htmlAvisos(dados) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    function diasAte(dataStr) {
      return Math.round((new Date(dataStr + 'T00:00:00') - hoje) / (1000 * 60 * 60 * 24));
    }

    const avisos = [];

    dados.contasUrgentas.forEach(c => {
      const d = diasAte(c.vencimento);
      let txt;
      if (d < 0)      txt = `A conta <strong>${esc(c.nome)}</strong> está atrasada!`;
      else if (d === 0) txt = `A conta <strong>${esc(c.nome)}</strong> vence hoje!`;
      else if (d === 1) txt = `A conta <strong>${esc(c.nome)}</strong> vence amanhã.`;
      else              txt = `A conta <strong>${esc(c.nome)}</strong> vence em ${d} dias.`;
      avisos.push(`<div class="aviso">🔔 ${txt}</div>`);
    });

    dados.eventosProximos.forEach(e => {
      const d = diasAte(e.data);
      const quando = d === 0 ? 'hoje' : d === 1 ? 'amanhã' : `em ${d} dias`;
      avisos.push(
        `<div class="aviso aviso-evento">📅 <strong>${esc(e.nome)}</strong> ${quando}`
        + ` — custo previsto ${brl(e.custoPrevisto)}.</div>`
      );
    });

    return avisos.join('');
  }

  // ── Renderização ──────────────────────────────────────────────────────

  function renderizar() {
    const dados    = Painel.calcularPainel();
    const el       = document.getElementById('inicio');
    const negativo = dados.saldoProjetado < 0;
    const semReceita = dados.receitaMes === 0;
    const sit      = semReceita ? null : _situacao(dados);

    el.innerHTML = `
      <div class="saldo-card">
        <div class="saldo-rotulo">Saldo projetado de ${new Date().toLocaleDateString('pt-BR', { month: 'long' })}</div>
        <div class="saldo-valor${negativo && !semReceita ? ' negativo' : ''}">${brl(dados.saldoProjetado)}</div>
        ${sit
          ? `<div class="situacao ${sit.classe}">${sit.emoji} ${sit.label}</div>
             <div class="reco">${sit.msg}</div>`
          : `<div class="reco painel-hint">Toque em 💰 Receita abaixo para definir a renda do mês e ver o saldo real.</div>`
        }
      </div>

      <div class="grid2">
        <div class="mini painel-mini-receita" id="painel-mini-receita" title="Toque para editar a receita">
          <div class="ic">💰</div>
          <div class="rot">Receita <span class="painel-edit-ic">✏️</span></div>
          <div class="val" id="painel-receita-val">${brl(dados.receitaMes)}</div>
        </div>
        <div class="mini">
          <div class="ic">📄</div>
          <div class="rot">Contas em aberto</div>
          <div class="val">${brl(dados.contasAbertas)}</div>
        </div>
        <div class="mini">
          <div class="ic">🛒</div>
          <div class="rot">Mercado estimado</div>
          <div class="val">${brl(dados.supermercadoEstimado)}</div>
        </div>
        <div class="mini">
          <div class="ic">💸</div>
          <div class="rot">Já gasto</div>
          <div class="val">${brl(dados.gastosRealizados)}</div>
        </div>
      </div>

      ${_htmlAvisos(dados)}
    `;
  }

  // ── Edição inline da receita ──────────────────────────────────────────

  function iniciarEdicaoReceita() {
    const valEl = document.getElementById('painel-receita-val');
    if (!valEl || valEl.querySelector('input')) return;

    const atual = Painel.obterReceita();
    valEl.innerHTML =
      `<input class="orc-input" id="inp-receita" type="number"
         min="0" step="0.01" value="${atual}" style="width:100%">`;

    const inp = document.getElementById('inp-receita');
    inp.select();
    inp.focus();

    function salvar() {
      Painel.salvarReceita(parseFloat(inp.value) || 0);
      renderizar();
    }
    inp.addEventListener('blur', salvar);
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter')  { e.preventDefault(); inp.blur(); }
      if (e.key === 'Escape') { renderizar(); }
    });
  }

  // ── Init ──────────────────────────────────────────────────────────────

  function init() {
    // Delegação no #inicio (o elemento persiste; só o innerHTML muda a cada render)
    document.getElementById('inicio').addEventListener('click', e => {
      if (e.target.closest('#painel-mini-receita')) iniciarEdicaoReceita();
    });
    renderizar();
  }

  return { init, renderizar };
})();
