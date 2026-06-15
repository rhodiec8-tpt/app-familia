// Depende de: Contas (js/contas.js)
const ContasUI = (() => {
  function brl(v) {
    return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function mesLabel(mesStr) {
    const [ano, mes] = mesStr.split('-').map(Number);
    return new Date(ano, mes - 1, 1)
      .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }
  function mesAtualStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  function mesAnterior(m) {
    const [a, mm] = m.split('-').map(Number);
    return mm === 1 ? `${a - 1}-12` : `${a}-${String(mm - 1).padStart(2, '0')}`;
  }
  function mesSeguinte(m) {
    const [a, mm] = m.split('-').map(Number);
    return mm === 12 ? `${a + 1}-01` : `${a}-${String(mm + 1).padStart(2, '0')}`;
  }

  let _mes    = mesAtualStr();
  let _contas = [];

  const PILLS = {
    aberta:    '<span class="pill aberta">aberta</span>',
    paga:      '<span class="pill paga">paga</span>',
    atrasada:  '<span class="pill atras">atrasada</span>',
    cancelada: '<span class="pill cancelada">cancelada</span>',
  };

  const ORDEM_STATUS = { atrasada: 0, aberta: 1, paga: 2, cancelada: 3 };

  // ── Renderização ──────────────────────────────────────────────────────

  function renderizar() {
    // Gera recorrentes para qualquer mês visitado (encadeado: busca no mês anterior)
    Contas.gerarRecorrentes(_mes);
    _contas = Contas.listarContas(_mes);
    renderCabecalho();
    renderLista();
  }

  function renderCabecalho() {
    const resumo = Contas.calcularResumo(_contas);
    const el     = document.getElementById('contas-cabecalho');

    const partes = [];
    if (resumo.atrasadas > 0)
      partes.push(`<span class="resumo-alerta">${resumo.atrasadas} atrasada${resumo.atrasadas > 1 ? 's' : ''}</span>`);
    if (resumo.abertas > 0)
      partes.push(`${resumo.abertas} aberta${resumo.abertas > 1 ? 's' : ''}`);
    if (resumo.pagas > 0)
      partes.push(`${resumo.pagas} paga${resumo.pagas > 1 ? 's' : ''}`);
    if (resumo.canceladas > 0)
      partes.push(`${resumo.canceladas} cancelada${resumo.canceladas > 1 ? 's' : ''}`);
    if (partes.length === 0)
      partes.push('Nenhuma conta cadastrada');

    el.innerHTML = `
      <div class="mes-nav">
        <button class="btn-mes" id="btn-mes-ant">‹</button>
        <span class="mes-label">${esc(mesLabel(_mes))}</span>
        <button class="btn-mes" id="btn-mes-prox">›</button>
      </div>
      <div class="contas-resumo">
        <div class="resumo-item">
          <span class="resumo-rot">Em aberto</span>
          <span class="resumo-val${resumo.atrasadas > 0 ? ' resumo-val-alerta' : ''}">${brl(resumo.totalAberto)}</span>
        </div>
        <div class="resumo-item resumo-item-dir">
          <span class="resumo-rot">Pago</span>
          <span class="resumo-val resumo-val-ok">${brl(resumo.totalPago)}</span>
        </div>
      </div>
      <p class="subtitulo">${partes.join(' · ')}</p>
    `;

    // Botões de navegação — criados frescos a cada render, sem acúmulo
    document.getElementById('btn-mes-ant').addEventListener('click', () => {
      _mes = mesAnterior(_mes); renderizar();
    });
    document.getElementById('btn-mes-prox').addEventListener('click', () => {
      _mes = mesSeguinte(_mes); renderizar();
    });
  }

  function renderLista() {
    const el = document.getElementById('contas-lista');
    if (_contas.length === 0) {
      el.innerHTML = `<p class="lista-vazia">Nenhuma conta em ${esc(mesLabel(_mes))}.<br>Toque em <strong>+</strong> para adicionar.</p>`;
      return;
    }

    const sorted = [..._contas].sort((a, b) => {
      const oa = ORDEM_STATUS[Contas.statusEfetivo(a)];
      const ob = ORDEM_STATUS[Contas.statusEfetivo(b)];
      return oa !== ob ? oa - ob : a.vencimento.localeCompare(b.vencimento);
    });

    el.innerHTML = sorted.map(htmlConta).join('');
  }

  function htmlConta(conta) {
    const st    = Contas.statusEfetivo(conta);
    const icone = Contas.ICONES_CATEGORIA[conta.categoria] || '📋';
    const dia   = conta.vencimento ? conta.vencimento.slice(8) : '';
    const tagRec = conta.recorrente
      ? `<span class="tag-rec">↺ rec</span>`
      : '';

    const btnPagar = (st === 'aberta' || st === 'atrasada')
      ? `<button class="btn-acao btn-pagar"    data-id="${esc(conta.id)}" title="Marcar paga">✓</button>` : '';
    const btnReabrir = st === 'paga'
      ? `<button class="btn-acao btn-reabrir"  data-id="${esc(conta.id)}" title="Reabrir">↩</button>` : '';
    const btnCancelar = (st !== 'cancelada' && st !== 'paga')
      ? `<button class="btn-acao btn-cancelar" data-id="${esc(conta.id)}" title="Cancelar">✕</button>` : '';
    const btnExcluir =
      `<button class="btn-acao btn-excluir-conta" data-id="${esc(conta.id)}" title="Excluir">🗑</button>`;

    return `
      <div class="conta${st === 'cancelada' ? ' conta-cancelada' : ''}" data-id="${esc(conta.id)}">
        <div class="ic-circ">${icone}</div>
        <div class="c-corpo">
          <div class="c-nome">${esc(conta.nome)} ${tagRec}</div>
          <div class="c-venc${st === 'atrasada' ? ' atras' : ''}">${dia ? `Vence dia ${dia}` : ''}</div>
        </div>
        <div class="c-dir">
          <div class="c-val">${brl(conta.valorPrevisto)}</div>
          ${PILLS[st] || ''}
          <div class="conta-acoes">
            ${btnPagar}${btnReabrir}${btnCancelar}${btnExcluir}
          </div>
        </div>
      </div>
    `;
  }

  // ── Modal ─────────────────────────────────────────────────────────────

  function abrirModal() {
    const fc = document.getElementById('fc-venc');
    if (!fc.value) fc.value = `${_mes}-05`;
    document.getElementById('dlg-conta').showModal();
    document.getElementById('fc-nome').focus();
  }

  function fecharModal() {
    document.getElementById('dlg-conta').close();
    document.getElementById('form-conta').reset();
  }

  function onSubmitConta(e) {
    e.preventDefault();
    const f = e.target;
    Contas.adicionarConta({
      nome:          f.nome.value.trim(),
      categoria:     f.categoria.value,
      valorPrevisto: parseFloat(f.valorPrevisto.value) || 0,
      vencimento:    f.vencimento.value,
      tipo:          f.tipo.value,
      recorrente:    f.recorrente.checked,
    });
    fecharModal();
    renderizar();
  }

  // ── Init ──────────────────────────────────────────────────────────────

  function init() {
    document.querySelector('.fab').addEventListener('click', () => {
      if (document.getElementById('contas').classList.contains('ativa')) abrirModal();
    });

    const dlg = document.getElementById('dlg-conta');
    document.getElementById('form-conta').addEventListener('submit', onSubmitConta);
    document.getElementById('btn-fechar-dlg-conta').addEventListener('click', fecharModal);
    dlg.addEventListener('click', e => { if (e.target === dlg) fecharModal(); });

    // Delegação única no container — sobrevive ao innerHTML replacement
    document.getElementById('contas-lista').addEventListener('click', e => {
      const btn = e.target.closest('[data-id]');
      if (!btn) return;
      const id = btn.dataset.id;
      if      (e.target.closest('.btn-pagar'))         { Contas.marcarPaga(id);    renderizar(); }
      else if (e.target.closest('.btn-reabrir'))        { Contas.reabrirConta(id);  renderizar(); }
      else if (e.target.closest('.btn-cancelar'))       { Contas.cancelarConta(id); renderizar(); }
      else if (e.target.closest('.btn-excluir-conta'))  { Contas.excluirConta(id);  renderizar(); }
    });

    renderizar();
  }

  return { init };
})();
