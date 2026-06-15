// Depende de: DB (js/db.js)
const Eventos = (() => {
  const COLECAO = 'eventos';

  const CATEGORIAS = [
    'Aniversário', 'Saúde', 'Escola', 'Igreja',
    'Lazer', 'Compras', 'Reunião', 'Outros',
  ];

  const ICONES_CATEGORIA = {
    'Aniversário': '🎂',
    'Saúde':       '❤️',
    'Escola':      '🎒',
    'Igreja':      '⛪',
    'Lazer':       '🎉',
    'Compras':     '🛒',
    'Reunião':     '👥',
    'Outros':      '📋',
  };

  const STATUS_LISTA = ['planejado', 'confirmado', 'realizado', 'cancelado'];

  function _mesDeData(dataStr) {
    return dataStr ? dataStr.slice(0, 7) : '';
  }

  function _mesAtualStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function listarEventos(mes) {
    const ref = mes || _mesAtualStr();
    return DB.listar(COLECAO).filter(e => _mesDeData(e.data) === ref);
  }

  function obterEvento(id) {
    return DB.obter(COLECAO, id);
  }

  function adicionarEvento(dados) {
    return DB.salvar(COLECAO, {
      hora: '', local: '', participantes: '', observacao: '', custoPrevisto: 0,
      ...dados,
    });
  }

  function editarEvento(id, dados) {
    return DB.salvar(COLECAO, { ...dados, id });
  }

  function excluirEvento(id) {
    return DB.remover(COLECAO, id);
  }

  function calcularResumo(eventos) {
    const contadores = { planejado: 0, confirmado: 0, realizado: 0, cancelado: 0 };
    let total = 0;
    eventos.forEach(e => {
      if (contadores[e.status] !== undefined) contadores[e.status]++;
      total += (e.custoPrevisto || 0);
    });
    return { total, contadores };
  }

  return {
    CATEGORIAS, ICONES_CATEGORIA, STATUS_LISTA,
    listarEventos, obterEvento, adicionarEvento, editarEvento, excluirEvento, calcularResumo,
  };
})();
