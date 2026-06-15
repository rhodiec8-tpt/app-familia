// Depende de: DB (js/db.js)
const Mercado = (() => {
  const COLECAO      = 'mercado_itens';
  const COLECAO_CONF = 'mercado_config';
  const ID_CONF      = 'principal';

  const CATEGORIAS = [
    'Alimentos', 'Carnes', 'Frutas e verduras', 'Padaria', 'Bebidas',
    'Higiene', 'Limpeza', 'Bebê/criança', 'Congelados', 'Mercearia', 'Outros',
  ];

  const PRIORIDADES = [
    { valor: 'essencial',    rotulo: 'Essencial' },
    { valor: 'importante',   rotulo: 'Importante' },
    { valor: 'pode esperar', rotulo: 'Pode esperar' },
    { valor: 'desejo',       rotulo: 'Desejo' },
  ];

  function listarItens() { return DB.listar(COLECAO); }

  function adicionarItem(dados) {
    return DB.salvar(COLECAO, {
      status: 'a-comprar',
      quantidade: 1,
      unidade: 'un',
      prioridade: 'importante',
      precoEstimado: 0,
      ...dados,
    });
  }

  function toggleComprado(id) {
    const item = DB.obter(COLECAO, id);
    if (!item) return null;
    item.status = item.status === 'comprado' ? 'a-comprar' : 'comprado';
    return DB.salvar(COLECAO, item);
  }

  function excluirItem(id) { return DB.remover(COLECAO, id); }

  function obterOrcamento() {
    const conf = DB.obter(COLECAO_CONF, ID_CONF);
    return conf?.orcamento ?? 0;
  }

  function salvarOrcamento(valor) {
    return DB.salvar(COLECAO_CONF, { id: ID_CONF, orcamento: Number(valor) || 0 });
  }

  function calcularTotais(itens) {
    const orcamento = obterOrcamento();
    const totalEstimado = itens.reduce(
      (s, i) => s + (i.precoEstimado || 0) * (i.quantidade || 1), 0,
    );
    // totalReal: usa precoReal se preenchido, senão cai no estimado
    const totalReal = itens
      .filter(i => i.status === 'comprado')
      .reduce((s, i) => {
        const p = i.precoReal != null ? i.precoReal : (i.precoEstimado || 0);
        return s + p * (i.quantidade || 1);
      }, 0);
    return { orcamento, totalEstimado, totalReal, disponivel: orcamento - totalReal };
  }

  return { CATEGORIAS, PRIORIDADES, listarItens, adicionarItem, toggleComprado, excluirItem, obterOrcamento, salvarOrcamento, calcularTotais };
})();
