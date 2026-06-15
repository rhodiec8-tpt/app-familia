// Depende de: DB (js/db.js)
const Contas = (() => {
  const COLECAO = 'contas';

  const CATEGORIAS = [
    'Moradia', 'Educação', 'Saúde', 'Transporte', 'Alimentação',
    'Serviços', 'Assinaturas', 'Financiamentos', 'Outros',
  ];

  const TIPOS = [
    'fixa mensal', 'variável mensal', 'assinatura', 'parcela', 'conta única',
  ];

  const ICONES_CATEGORIA = {
    'Moradia':        '🏠',
    'Educação':       '🎓',
    'Saúde':          '❤️',
    'Transporte':     '🚗',
    'Alimentação':    '🍽️',
    'Serviços':       '🌐',
    'Assinaturas':    '📱',
    'Financiamentos': '🏦',
    'Outros':         '📋',
  };

  function _hojeStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function _mesDeData(dataStr) {
    return dataStr ? dataStr.slice(0, 7) : '';
  }

  // 'atrasada' é calculado em tempo de exibição — não é armazenado
  function statusEfetivo(conta) {
    if (conta.status !== 'aberta') return conta.status;
    return conta.vencimento < _hojeStr() ? 'atrasada' : 'aberta';
  }

  function listarContas(mes) {
    const ref = mes || _mesDeData(_hojeStr());
    return DB.listar(COLECAO).filter(c => _mesDeData(c.vencimento) === ref);
  }

  function adicionarConta(dados) {
    return DB.salvar(COLECAO, {
      valorReal:      null,
      recorrente:     false,
      tipo:           'conta única',
      formaPagamento: '',
      responsavel:    '',
      observacao:     '',
      ...dados,
      status: 'aberta',
    });
  }

  function marcarPaga(id) {
    const conta = DB.obter(COLECAO, id);
    if (!conta) return null;
    conta.status   = 'paga';
    if (conta.valorReal == null) conta.valorReal = conta.valorPrevisto;
    return DB.salvar(COLECAO, conta);
  }

  function reabrirConta(id) {
    const conta = DB.obter(COLECAO, id);
    if (!conta) return null;
    conta.status   = 'aberta';
    conta.valorReal = null;
    return DB.salvar(COLECAO, conta);
  }

  function cancelarConta(id) {
    const conta = DB.obter(COLECAO, id);
    if (!conta) return null;
    conta.status = 'cancelada';
    return DB.salvar(COLECAO, conta);
  }

  function excluirConta(id) {
    return DB.remover(COLECAO, id);
  }

  function calcularResumo(contas) {
    let abertas = 0, atrasadas = 0, pagas = 0, canceladas = 0;
    let totalAberto = 0, totalPago = 0;
    contas.forEach(c => {
      const s = statusEfetivo(c);
      if      (s === 'atrasada')  { atrasadas++; totalAberto += c.valorPrevisto || 0; }
      else if (s === 'aberta')    { abertas++;   totalAberto += c.valorPrevisto || 0; }
      else if (s === 'paga')      { pagas++;     totalPago   += c.valorReal ?? c.valorPrevisto ?? 0; }
      else                        { canceladas++; }
    });
    return { abertas, atrasadas, pagas, canceladas, totalAberto, totalPago };
  }

  // Gera para mesDestino ('YYYY-MM') as contas recorrentes do mês anterior
  // que ainda não existem no mês destino (deduplicação por nome).
  function gerarRecorrentes(mesDestino) {
    const [ano, mes] = mesDestino.split('-').map(Number);
    const mesSrc = mes === 1
      ? `${ano - 1}-12`
      : `${ano}-${String(mes - 1).padStart(2, '0')}`;

    const fontes = DB.listar(COLECAO).filter(
      c => c.recorrente && _mesDeData(c.vencimento) === mesSrc && c.status !== 'cancelada',
    );
    if (fontes.length === 0) return 0;

    const existentes = listarContas(mesDestino);
    let geradas = 0;

    fontes.forEach(src => {
      const jaExiste = existentes.some(
        d => d.nome.trim().toLowerCase() === src.nome.trim().toLowerCase(),
      );
      if (jaExiste) return;

      // Preserva o dia do mês; ajusta se o mês destino tiver menos dias
      const diaOrig   = parseInt(src.vencimento.slice(8), 10);
      const ultimoDia = new Date(ano, mes, 0).getDate();
      const dia       = String(Math.min(diaOrig, ultimoDia)).padStart(2, '0');

      adicionarConta({
        nome:           src.nome,
        categoria:      src.categoria,
        valorPrevisto:  src.valorPrevisto,
        vencimento:     `${mesDestino}-${dia}`,
        tipo:           src.tipo,
        recorrente:     true,
        formaPagamento: src.formaPagamento || '',
      });
      geradas++;
    });

    return geradas;
  }

  return {
    CATEGORIAS, TIPOS, ICONES_CATEGORIA,
    statusEfetivo,
    listarContas, adicionarConta,
    marcarPaga, reabrirConta, cancelarConta, excluirConta,
    calcularResumo, gerarRecorrentes,
  };
})();
