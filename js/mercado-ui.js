// Depende de: Mercado (js/mercado.js)
const MercadoUI = (() => {
  function brl(v) {
    return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let _itens  = [];
  let _totais = {};

  // ── Renderização ──────────────────────────────────────────────────────

  function renderizar() {
    _itens  = Mercado.listarItens();
    _totais = Mercado.calcularTotais(_itens);
    renderBarra();
    renderLista();
  }

  function renderBarra() {
    const { orcamento, totalReal, disponivel } = _totais;
    const pct      = orcamento > 0 ? Math.min((totalReal / orcamento) * 100, 100) : 0;
    const estourou = disponivel < 0;

    let rodape;
    if (estourou) {
      rodape = `<div class="barra-resto barra-alerta">⚠️ Estourou ${brl(Math.abs(disponivel))}</div>`;
    } else if (orcamento > 0) {
      rodape = `<div class="barra-resto">✓ Ainda dá pra gastar ${brl(disponivel)}</div>`;
    } else {
      rodape = `<div class="barra-resto barra-hint">Toque em "Orçamento" para definir um limite</div>`;
    }

    document.getElementById('mercado-barra').innerHTML = `
      <div class="barra-orc">
        <div class="barra-linha">
          <span>Total da compra</span>
          <span id="orc-txt" class="orc-editavel" title="Toque para editar orçamento">
            Orçamento <strong>${brl(orcamento)}</strong>
          </span>
        </div>
        <div class="barra-total">${brl(totalReal)}</div>
        <div class="barra-bg">
          <div class="barra-fill" style="width:${pct}%${estourou ? ';background:var(--alerta)' : ''}"></div>
        </div>
        ${rodape}
      </div>
    `;

    document.getElementById('orc-txt').addEventListener('click', iniciarEdicaoOrcamento);
  }

  function iniciarEdicaoOrcamento() {
    const span = document.getElementById('orc-txt');
    span.innerHTML = `<input id="orc-input" class="orc-input" type="number" min="0" step="0.01" value="${_totais.orcamento}">`;
    const input = document.getElementById('orc-input');
    input.focus();
    input.select();

    const confirmar = () => {
      Mercado.salvarOrcamento(parseFloat(input.value) || 0);
      renderizar();
    };
    input.addEventListener('blur', confirmar);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter')  { e.preventDefault(); input.blur(); }
      if (e.key === 'Escape') { renderizar(); }
    });
  }

  function renderLista() {
    const el = document.getElementById('mercado-lista');

    if (_itens.length === 0) {
      el.innerHTML = `<p class="lista-vazia">Nenhum item na lista.<br>Toque em <strong>+</strong> para adicionar.</p>`;
      return;
    }

    // Agrupar preservando a ordem das categorias do ESCOPO
    const grupos = {};
    Mercado.CATEGORIAS.forEach(c => { grupos[c] = []; });
    _itens.forEach(i => {
      const cat = i.categoria || 'Outros';
      if (!grupos[cat]) grupos[cat] = [];
      grupos[cat].push(i);
    });

    let html = '';
    for (const [cat, itens] of Object.entries(grupos)) {
      if (itens.length === 0) continue;
      // "a comprar" antes de "comprado"
      const ord = [
        ...itens.filter(i => i.status !== 'comprado'),
        ...itens.filter(i => i.status === 'comprado'),
      ];
      html += `<div class="cat-grupo"><div class="cat-titulo">${esc(cat)}</div>`;
      ord.forEach(i => { html += htmlItem(i); });
      html += '</div>';
    }

    el.innerHTML = html;
    // sem listeners aqui — o container já tem delegação (ver init)
  }

  function htmlItem(item) {
    const feito  = item.status === 'comprado';
    const qtd    = item.quantidade || 1;
    const preco  = item.precoEstimado > 0 ? item.precoEstimado : null;
    const total  = preco ? brl(preco * qtd) : '—';
    const det    = `${qtd} ${esc(item.unidade || 'un')}` + (preco ? ` × ${brl(preco)}` : '');
    const tagEss = item.prioridade === 'essencial'
      ? `<span class="tag ess">essencial</span>`
      : '';

    return `
      <div class="item${feito ? ' feito' : ''}" data-id="${esc(item.id)}">
        <div class="check-area check">${feito ? '✓' : ''}</div>
        <div class="it-corpo">
          <div class="it-nome">${esc(item.nome)} ${tagEss}</div>
          <div class="it-det">${det}</div>
        </div>
        <div class="it-preco${preco ? '' : ' it-sem-preco'}">${total}</div>
        <button class="btn-excluir" title="Remover item">🗑</button>
      </div>
    `;
  }

  // ── Modal ─────────────────────────────────────────────────────────────

  function abrirModal() {
    document.getElementById('dlg-item').showModal();
    document.getElementById('f-nome').focus();
  }

  function fecharModal() {
    document.getElementById('dlg-item').close();
    document.getElementById('form-item').reset();
  }

  function onSubmitItem(e) {
    e.preventDefault();
    const f    = e.target;
    const nome = f.nome.value.trim();
    if (!nome) return;

    Mercado.adicionarItem({
      nome,
      categoria:     f.categoria.value,
      quantidade:    parseFloat(f.quantidade.value) || 1,
      unidade:       f.unidade.value.trim() || 'un',
      precoEstimado: parseFloat(f.precoEstimado.value) || 0,
      prioridade:    f.prioridade.value,
    });

    fecharModal();
    renderizar();
  }

  // ── Init ──────────────────────────────────────────────────────────────

  function init() {
    document.querySelector('.fab').addEventListener('click', () => {
      if (document.getElementById('mercado').classList.contains('ativa')) {
        abrirModal();
      }
    });

    const dlg  = document.getElementById('dlg-item');
    const form = document.getElementById('form-item');
    form.addEventListener('submit', onSubmitItem);
    document.getElementById('btn-fechar-dlg').addEventListener('click', fecharModal);
    dlg.addEventListener('click', e => { if (e.target === dlg) fecharModal(); });

    // Delegação única no container — sobrevive ao innerHTML replacement de renderLista.
    // closest() garante que cada ação afeta exatamente o item clicado, sem interferência.
    document.getElementById('mercado-lista').addEventListener('click', e => {
      const itemEl = e.target.closest('.item[data-id]');
      if (!itemEl) return;

      if (e.target.closest('.check-area')) {
        Mercado.toggleComprado(itemEl.dataset.id);
        renderizar();
      } else if (e.target.closest('.btn-excluir')) {
        Mercado.excluirItem(itemEl.dataset.id);
        renderizar();
      }
    });

    renderizar();
  }

  return { init };
})();
