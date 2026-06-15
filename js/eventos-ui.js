// Depende de: Eventos (js/eventos.js)
const EventosUI = (() => {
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
  function formatarDataHora(evento) {
    const partes = [];
    if (evento.data) {
      const [, mes, dia] = evento.data.split('-');
      partes.push(`${dia}/${mes}`);
    }
    if (evento.hora) partes.push(evento.hora);
    if (evento.local) partes.push(esc(evento.local));
    return partes.join(' · ');
  }

  let _mes        = mesAtualStr();
  let _eventos    = [];
  let _editandoId = null;

  const PILLS = {
    planejado:  '<span class="pill ev-plan">planejado</span>',
    confirmado: '<span class="pill ev-conf">confirmado</span>',
    realizado:  '<span class="pill ev-real">realizado</span>',
    cancelado:  '<span class="pill ev-canc">cancelado</span>',
  };

  // ── Renderização ──────────────────────────────────────────────────────

  function renderizar() {
    _eventos = Eventos.listarEventos(_mes);
    renderCabecalho();
    renderLista();
  }

  function renderCabecalho() {
    const resumo = Eventos.calcularResumo(_eventos);
    const el     = document.getElementById('eventos-cabecalho');

    const partes = [];
    if (resumo.contadores.confirmado > 0)
      partes.push(`<strong>${resumo.contadores.confirmado}</strong> confirmado${resumo.contadores.confirmado > 1 ? 's' : ''}`);
    if (resumo.contadores.planejado > 0)
      partes.push(`${resumo.contadores.planejado} planejado${resumo.contadores.planejado > 1 ? 's' : ''}`);
    if (resumo.contadores.realizado > 0)
      partes.push(`${resumo.contadores.realizado} realizado${resumo.contadores.realizado > 1 ? 's' : ''}`);
    if (resumo.contadores.cancelado > 0)
      partes.push(`${resumo.contadores.cancelado} cancelado${resumo.contadores.cancelado > 1 ? 's' : ''}`);
    if (partes.length === 0) partes.push('Nenhum evento cadastrado');

    el.innerHTML = `
      <div class="mes-nav">
        <button class="btn-mes" id="btn-emes-ant">‹</button>
        <span class="mes-label">${esc(mesLabel(_mes))}</span>
        <button class="btn-mes" id="btn-emes-prox">›</button>
      </div>
      <div class="contas-resumo">
        <div class="resumo-item">
          <span class="resumo-rot">Eventos no mês</span>
          <span class="resumo-val">${_eventos.length}</span>
        </div>
        <div class="resumo-item resumo-item-dir">
          <span class="resumo-rot">Custo previsto</span>
          <span class="resumo-val">${brl(resumo.total)}</span>
        </div>
      </div>
      <p class="subtitulo">${partes.join(' · ')}</p>
    `;

    document.getElementById('btn-emes-ant').addEventListener('click', () => {
      _mes = mesAnterior(_mes); renderizar();
    });
    document.getElementById('btn-emes-prox').addEventListener('click', () => {
      _mes = mesSeguinte(_mes); renderizar();
    });
  }

  function renderLista() {
    const el = document.getElementById('eventos-lista');
    if (_eventos.length === 0) {
      el.innerHTML = `<p class="lista-vazia">Nenhum evento em ${esc(mesLabel(_mes))}.<br>Toque em <strong>+</strong> para adicionar.</p>`;
      return;
    }

    // Próximos primeiro: data asc, depois hora asc
    const sorted = [..._eventos].sort((a, b) => {
      const da = `${a.data || ''}${a.hora || ''}`;
      const db = `${b.data || ''}${b.hora || ''}`;
      return da.localeCompare(db);
    });

    el.innerHTML = sorted.map(htmlEvento).join('');
  }

  function htmlEvento(evento) {
    const icone       = Eventos.ICONES_CATEGORIA[evento.categoria] || '📋';
    const detalhe     = formatarDataHora(evento);
    const isCancelado = evento.status === 'cancelado';

    return `
      <div class="evento-card${isCancelado ? ' evento-cancelado' : ''}" data-id="${esc(evento.id)}">
        <div class="ic-circ">${icone}</div>
        <div class="c-corpo">
          <div class="c-nome">${esc(evento.nome)}</div>
          ${detalhe ? `<div class="c-venc">${detalhe}</div>` : ''}
          ${evento.participantes ? `<div class="evento-part">👥 ${esc(evento.participantes)}</div>` : ''}
        </div>
        <div class="c-dir">
          <div class="c-val">${brl(evento.custoPrevisto)}</div>
          ${PILLS[evento.status] || ''}
          <div class="conta-acoes">
            <button class="btn-acao btn-editar-evento"  data-id="${esc(evento.id)}" title="Editar">✏️</button>
            <button class="btn-acao btn-excluir-evento" data-id="${esc(evento.id)}" title="Excluir">🗑</button>
          </div>
        </div>
      </div>
    `;
  }

  // ── Modal ─────────────────────────────────────────────────────────────

  function abrirModal(evento) {
    const dlg    = document.getElementById('dlg-evento');
    const titulo = dlg.querySelector('.dlg-titulo');
    const btnSub = dlg.querySelector('.btn-primario');

    if (evento) {
      _editandoId           = evento.id;
      titulo.textContent    = 'Editar evento';
      btnSub.textContent    = 'Salvar alterações';
      document.getElementById('fe-nome').value   = evento.nome          || '';
      document.getElementById('fe-cat').value    = evento.categoria     || 'Outros';
      document.getElementById('fe-data').value   = evento.data          || '';
      document.getElementById('fe-hora').value   = evento.hora          || '';
      document.getElementById('fe-local').value  = evento.local         || '';
      document.getElementById('fe-part').value   = evento.participantes || '';
      document.getElementById('fe-custo').value  = evento.custoPrevisto != null ? evento.custoPrevisto : 0;
      document.getElementById('fe-status').value = evento.status        || 'planejado';
    } else {
      _editandoId           = null;
      titulo.textContent    = 'Novo evento';
      btnSub.textContent    = 'Adicionar evento';
      const fd = document.getElementById('fe-data');
      if (!fd.value) fd.value = hojeStr();
    }

    dlg.showModal();
    document.getElementById('fe-nome').focus();
  }

  function fecharModal() {
    const dlg = document.getElementById('dlg-evento');
    dlg.close();
    document.getElementById('form-evento').reset();
    _editandoId                                    = null;
    dlg.querySelector('.dlg-titulo').textContent   = 'Novo evento';
    dlg.querySelector('.btn-primario').textContent = 'Adicionar evento';
  }

  function onSubmitEvento(e) {
    e.preventDefault();
    const f = e.target;
    const dados = {
      nome:          f.nome.value.trim(),
      categoria:     f.categoria.value,
      data:          f.data.value,
      hora:          f.hora.value,
      local:         f.local.value.trim(),
      participantes: f.participantes.value.trim(),
      custoPrevisto: parseFloat(f.custoPrevisto.value) || 0,
      status:        f.status.value,
    };

    if (_editandoId) {
      Eventos.editarEvento(_editandoId, dados);
    } else {
      Eventos.adicionarEvento(dados);
    }
    fecharModal();
    renderizar();
  }

  // ── Init ──────────────────────────────────────────────────────────────

  function init() {
    document.querySelector('.fab').addEventListener('click', () => {
      if (document.getElementById('eventos').classList.contains('ativa')) abrirModal();
    });

    const dlg = document.getElementById('dlg-evento');
    document.getElementById('form-evento').addEventListener('submit', onSubmitEvento);
    document.getElementById('btn-fechar-dlg-evento').addEventListener('click', fecharModal);
    dlg.addEventListener('click', e => { if (e.target === dlg) fecharModal(); });

    document.getElementById('eventos-lista').addEventListener('click', e => {
      const btnEditar  = e.target.closest('.btn-editar-evento[data-id]');
      const btnExcluir = e.target.closest('.btn-excluir-evento[data-id]');
      if (btnEditar) {
        const evento = Eventos.obterEvento(btnEditar.dataset.id);
        if (evento) abrirModal(evento);
      } else if (btnExcluir) {
        Eventos.excluirEvento(btnExcluir.dataset.id);
        renderizar();
      }
    });

    renderizar();
  }

  return { init };
})();
