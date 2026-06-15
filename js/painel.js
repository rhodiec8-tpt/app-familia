// Depende de: DB (js/db.js)
// Lê direto do DB para não depender de outros módulos serem inicializados.
const Painel = (() => {
  const COLECAO_CFG = 'painel_config';

  function _hojeStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function _mesAtualStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function _statusEfetivo(conta, hoje) {
    if (conta.status !== 'aberta') return conta.status;
    return conta.vencimento < hoje ? 'atrasada' : 'aberta';
  }

  function _diasAte(dataStr, hoje) {
    const d = new Date(dataStr + 'T00:00:00');
    const h = new Date(hoje  + 'T00:00:00');
    return Math.round((d - h) / (1000 * 60 * 60 * 24));
  }

  function obterReceita() {
    const cfg = DB.obter(COLECAO_CFG, 'principal');
    return cfg ? (cfg.receitaMes || 0) : 0;
  }

  function salvarReceita(valor) {
    DB.salvar(COLECAO_CFG, { id: 'principal', receitaMes: Number(valor) || 0 });
  }

  function calcularPainel() {
    const mes  = _mesAtualStr();
    const hoje = _hojeStr();

    const receitaMes = obterReceita();

    // Contas do mês — status efetivo calculado aqui, sem depender de Contas.js
    const todasContas   = DB.listar('contas').filter(c => c.vencimento?.slice(0, 7) === mes);
    const contasAbertas = todasContas
      .filter(c => { const st = _statusEfetivo(c, hoje); return st === 'aberta' || st === 'atrasada'; })
      .reduce((s, c) => s + (c.valorPrevisto || 0), 0);
    const temAtrasada   = todasContas.some(c => _statusEfetivo(c, hoje) === 'atrasada');

    // Contas que merecem aviso: atrasadas + vencendo em ≤ 3 dias
    const contasUrgentas = todasContas
      .filter(c => {
        const st = _statusEfetivo(c, hoje);
        if (st === 'atrasada') return true;
        if (st === 'aberta') { const d = _diasAte(c.vencimento, hoje); return d >= 0 && d <= 3; }
        return false;
      })
      .sort((a, b) => a.vencimento.localeCompare(b.vencimento));

    // Gastos realizados no mês
    const gastosRealizados = DB.listar('gastos')
      .filter(g => g.data?.slice(0, 7) === mes)
      .reduce((s, g) => s + (g.valor || 0), 0);

    // Mercado: soma estimada de todos os itens da lista
    const supermercadoEstimado = DB.listar('mercado_itens')
      .reduce((s, i) => s + ((i.precoEstimado || 0) * (i.quantidade || 1)), 0);

    // Eventos do mês com custo previsto (planejado/confirmado)
    const todosEventos = DB.listar('eventos').filter(e => e.data?.slice(0, 7) === mes);
    const eventosPrevistos = todosEventos
      .filter(e => e.status === 'planejado' || e.status === 'confirmado')
      .reduce((s, e) => s + (e.custoPrevisto || 0), 0);

    // Eventos próximos (≤ 7 dias, com custo, não cancelados/realizados)
    const eventosProximos = todosEventos
      .filter(e => {
        if (e.status === 'cancelado' || e.status === 'realizado') return false;
        if (!e.custoPrevisto) return false;
        const d = _diasAte(e.data, hoje);
        return d >= 0 && d <= 7;
      })
      .sort((a, b) => a.data.localeCompare(b.data));

    const saldoProjetado = receitaMes - contasAbertas - gastosRealizados
                         - supermercadoEstimado - eventosPrevistos;

    return {
      receitaMes, contasAbertas, gastosRealizados,
      supermercadoEstimado, eventosPrevistos,
      saldoProjetado, temAtrasada,
      contasUrgentas, eventosProximos,
    };
  }

  return { obterReceita, salvarReceita, calcularPainel };
})();
