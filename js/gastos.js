// Depende de: DB (js/db.js)
const Gastos = (() => {
  const COLECAO = 'gastos';

  const CATEGORIAS = [
    'Mercado', 'Casa', 'Filho', 'Transporte', 'Saúde',
    'Igreja', 'Lazer', 'Educação', 'Alimentação fora',
    'Assinaturas', 'Emergência', 'Outros',
  ];

  const FORMAS_PAGAMENTO = ['Débito', 'Crédito', 'Pix', 'Dinheiro', 'Outro'];

  const ICONES_CATEGORIA = {
    'Mercado':          '🛒',
    'Casa':             '🏠',
    'Filho':            '👶',
    'Transporte':       '🚗',
    'Saúde':            '❤️',
    'Igreja':           '⛪',
    'Lazer':            '🎉',
    'Educação':         '🎓',
    'Alimentação fora': '🍽️',
    'Assinaturas':      '📱',
    'Emergência':       '🚨',
    'Outros':           '📋',
  };

  function _hojeStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function _mesDeData(dataStr) {
    return dataStr ? dataStr.slice(0, 7) : '';
  }

  function listarGastos(mes) {
    const ref = mes || _mesDeData(_hojeStr());
    return DB.listar(COLECAO).filter(g => _mesDeData(g.data) === ref);
  }

  function adicionarGasto(dados) {
    return DB.salvar(COLECAO, { observacao: '', ...dados });
  }

  function obterGasto(id) {
    return DB.obter(COLECAO, id);
  }

  function editarGasto(id, dados) {
    return DB.salvar(COLECAO, { ...dados, id });
  }

  function excluirGasto(id) {
    return DB.remover(COLECAO, id);
  }

  function calcularResumo(gastos) {
    const total        = gastos.reduce((s, g) => s + (g.valor || 0), 0);
    const planejado    = gastos.filter(g => g.tipo === 'planejado')
                               .reduce((s, g) => s + (g.valor || 0), 0);
    const naoPlanejado = total - planejado;

    const porCategoria = {};
    gastos.forEach(g => {
      porCategoria[g.categoria] = (porCategoria[g.categoria] || 0) + (g.valor || 0);
    });

    return { total, planejado, naoPlanejado, porCategoria };
  }

  return {
    CATEGORIAS, FORMAS_PAGAMENTO, ICONES_CATEGORIA,
    listarGastos, obterGasto, adicionarGasto, editarGasto, excluirGasto, calcularResumo,
  };
})();
