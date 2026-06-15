// Depende de: Gastos (js/gastos.js)
const GastosUI = (() => {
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
  function hojeStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function formatarData(dataStr) {
    const [, mes, dia] = dataStr.split('-');
    return `${dia}/${mes}`;
  }

  let _mes        = mesAtualStr();
  let _gastos     = [];
  let _editandoId = null;

  // ── Renderização ──────────────────────────────────────────────────────

  function renderizar() {
    _gastos = Gastos.listarGastos(_mes);
    renderCabecalho();
    renderLista();
  }

  function renderCabecalho() {
    const resumo = Gastos.calcularResumo(_gastos);
    const el     = document.getElementById('gastos-cabecalho');

    el.innerHTML = `
      <div class="mes-nav">
        <button class="btn-mes" id="btn-gmes-ant">‹</button>
        <span class="mes-label">${esc(mesLabel(_mes))}</span>
        <button class="btn-mes" id="btn-gmes-prox">›</button>
      </div>
      <div class="gasto-total-card">
        <div class="gasto-total-rot">Total gasto em ${esc(mesLabel(_mes))}</div>
        <div class="gasto-total-val">${brl(resumo.total)}</div>
      </div>
      <div class="contas-resumo">
        <div class="resumo-item">
          <span class="resumo-rot">Planejado</span>
          <span class="resumo-val resumo-val-ok">${brl(resumo.planejado)}</span>
        </div>
        <div class="resumo-item resumo-item-dir">
          <span class="resumo-rot">Não planejado</span>
          <span class="resumo-val${resumo.naoPlanejado > 0 ? ' resumo-val-alerta' : ''}">${brl(resumo.naoPlanejado)}</span>
        </div>
      </div>
    `;

    document.getElementById('btn-gmes-ant').addEventListener('click', () => {
      _mes = mesAnterior(_mes); renderizar();
    });
    document.getElementById('btn-gmes-prox').addEventListener('click', () => {
      _mes = mesSeguinte(_mes); renderizar();
    });
  }

  function renderLista() {
    const el = document.getElementById('gastos-lista');
    if (_gastos.length === 0) {
      el.innerHTML = `<p class="lista-vazia">Nenhum gasto em ${esc(mesLabel(_mes))}.<br>Toque em <strong>+</strong> para registrar.</p>`;
      return;
    }

    // Mais recente primeiro
    const sorted = [..._gastos].sort((a, b) => b.data.localeCompare(a.data));
    el.innerHTML = sorted.map(htmlGasto).join('');
  }

  function htmlGasto(gasto) {
    const icone  = Gastos.ICONES_CATEGORIA[gasto.categoria] || '📋';
    const tagTipo = gasto.tipo === 'não planejado'
      ? `<span class="tag-nao-plan">não planejado</span>`
      : '';
    const detalhe = [
      esc(gasto.categoria),
      gasto.data ? formatarData(gasto.data) : '',
      gasto.formaPagamento ? esc(gasto.formaPagamento) : '',
    ].filter(Boolean).join(' · ');

    return `
      <div class="gasto-card" data-id="${esc(gasto.id)}">
        <div class="ic-circ">${icone}</div>
        <div class="c-corpo">
          <div class="c-nome">${esc(gasto.descricao)} ${tagTipo}</div>
          <div class="c-venc">${detalhe}</div>
          ${gasto.quemPagou ? `<div class="gasto-quem">${esc(gasto.quemPagou)}</div>` : ''}
        </div>
        <div class="c-dir">
          <div class="c-val">${brl(gasto.valor)}</div>
          <div class="conta-acoes">
            <button class="btn-acao btn-editar-gasto" data-id="${esc(gasto.id)}" title="Editar gasto">✏️</button>
            <button class="btn-acao btn-excluir-gasto" data-id="${esc(gasto.id)}" title="Excluir gasto">🗑</button>
          </div>
        </div>
      </div>
    `;
  }

  // ── Modal ─────────────────────────────────────────────────────────────

  function abrirModal(gasto) {
    const dlg    = document.getElementById('dlg-gasto');
    const titulo = dlg.querySelector('.dlg-titulo');
    const btnSub = dlg.querySelector('.btn-primario');

    if (gasto) {
      _editandoId           = gasto.id;
      titulo.textContent    = 'Editar gasto';
      btnSub.textContent    = 'Salvar alterações';
      document.getElementById('fg-data').value  = gasto.data           || '';
      document.getElementById('fg-tipo').value  = gasto.tipo           || 'planejado';
      document.getElementById('fg-desc').value  = gasto.descricao      || '';
      document.getElementById('fg-cat').value   = gasto.categoria      || 'Mercado';
      document.getElementById('fg-val').value   = gasto.valor          || '';
      document.getElementById('fg-pag').value   = gasto.formaPagamento || 'Débito';
      document.getElementById('fg-quem').value  = gasto.quemPagou      || '';
    } else {
      _editandoId           = null;
      titulo.textContent    = 'Novo gasto';
      btnSub.textContent    = 'Registrar gasto';
      const fd = document.getElementById('fg-data');
      if (!fd.value) fd.value = hojeStr();
    }

    dlg.showModal();
    document.getElementById('fg-desc').focus();
  }

  function fecharModal() {
    const dlg = document.getElementById('dlg-gasto');
    dlg.close();
    document.getElementById('form-gasto').reset();
    _editandoId                              = null;
    dlg.querySelector('.dlg-titulo').textContent  = 'Novo gasto';
    dlg.querySelector('.btn-primario').textContent = 'Registrar gasto';
  }

  function onSubmitGasto(e) {
    e.preventDefault();
    const f = e.target;
    const dados = {
      data:           f.data.value,
      descricao:      f.descricao.value.trim(),
      categoria:      f.categoria.value,
      valor:          parseFloat(f.valor.value) || 0,
      formaPagamento: f.formaPagamento.value,
      quemPagou:      f.quemPagou.value.trim(),
      tipo:           f.tipo.value,
    };

    if (_editandoId) {
      Gastos.editarGasto(_editandoId, dados);
    } else {
      Gastos.adicionarGasto(dados);
    }
    fecharModal();
    renderizar();
  }

  // ── Init ──────────────────────────────────────────────────────────────

  function init() {
    document.querySelector('.fab').addEventListener('click', () => {
      if (document.getElementById('gastos').classList.contains('ativa')) abrirModal();
    });

    const dlg = document.getElementById('dlg-gasto');
    document.getElementById('form-gasto').addEventListener('submit', onSubmitGasto);
    document.getElementById('btn-fechar-dlg-gasto').addEventListener('click', fecharModal);
    dlg.addEventListener('click', e => { if (e.target === dlg) fecharModal(); });

    // Delegação única no container
    document.getElementById('gastos-lista').addEventListener('click', e => {
      const btnEditar  = e.target.closest('.btn-editar-gasto[data-id]');
      const btnExcluir = e.target.closest('.btn-excluir-gasto[data-id]');
      if (btnEditar) {
        const gasto = Gastos.obterGasto(btnEditar.dataset.id);
        if (gasto) abrirModal(gasto);
      } else if (btnExcluir) {
        Gastos.excluirGasto(btnExcluir.dataset.id);
        renderizar();
      }
    });

    renderizar();
  }

  return { init };
})();
