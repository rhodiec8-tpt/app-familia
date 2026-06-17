/**
 * Camada de dados — Fase 2: Firestore (via CDN compat).
 *
 * A interface pública (salvar, listar, obter, remover) continua SÍNCRONA e
 * idêntica à da Fase 1, então nenhum outro módulo precisa mudar.
 *
 * Como concilia o Firestore (assíncrono) com a interface síncrona:
 *  - No boot, DB.init() lê todo o Firestore UMA vez e enche um cache em memória.
 *  - listar/obter leem do cache (instantâneo).
 *  - salvar/remover atualizam o cache na hora E espelham no Firestore em
 *    segundo plano (sem travar a tela).
 *
 * Login/Auth e sincronização ao vivo (onSnapshot) entram em passos seguintes.
 * Por enquanto, tudo fica sob uma família fixa: familias/almeida_araujo.
 */
const DB = (() => {
  const FAMILIA = 'almeida_araujo';

  // Coleções conhecidas — hidratadas no boot.
  const COLECOES = [
    'contas', 'gastos', 'mercado_itens', 'mercado_config', 'eventos', 'painel_config',
  ];

  const firebaseConfig = {
    apiKey:            'AIzaSyBGmGee6-r3VW7fJVObsPqZKi2xgUzeXAg',
    authDomain:        'app-almeida-araujo.firebaseapp.com',
    projectId:         'app-almeida-araujo',
    storageBucket:     'app-almeida-araujo.firebasestorage.app',
    messagingSenderId: '42872931534',
    appId:             '1:42872931534:web:55b24094aa1554e54d3c9f',
  };

  // Cache em memória: { colecao: [obj, ...] }
  const _cache = {};
  COLECOES.forEach(c => { _cache[c] = []; });

  let _db = null;

  function _colRef(colecao) {
    return _db.collection('familias').doc(FAMILIA).collection(colecao);
  }

  function _lista(colecao) {
    if (!_cache[colecao]) _cache[colecao] = [];
    return _cache[colecao];
  }

  /**
   * Conecta no Firestore e hidrata o cache com tudo que já existe lá.
   * Deve ser chamado (e aguardado) UMA vez antes do app montar a 1ª tela.
   */
  async function init() {
    firebase.initializeApp(firebaseConfig);
    _db = firebase.firestore();

    // Persistência offline: guarda os dados localmente e enfileira gravações
    // feitas sem internet. Best-effort — pode falhar com várias abas abertas.
    try {
      await _db.enablePersistence({ synchronizeTabs: true });
    } catch (e) {
      console.warn('Persistência offline do Firestore indisponível:', e.code || e);
    }

    // Carrega cada coleção para o cache.
    await Promise.all(COLECOES.map(async colecao => {
      try {
        const snap = await _colRef(colecao).get();
        _cache[colecao] = snap.docs.map(d => d.data());
      } catch (e) {
        console.error(`Falha ao carregar "${colecao}" do Firestore:`, e);
        _cache[colecao] = [];
      }
    }));
  }

  /**
   * Salva ou atualiza um objeto na coleção.
   * Se obj não tiver `id`, gera um automaticamente.
   */
  function salvar(colecao, obj) {
    const lista = _lista(colecao);
    if (!obj.id) {
      obj.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }
    const idx = lista.findIndex(i => i.id === obj.id);
    if (idx >= 0) { lista[idx] = obj; } else { lista.push(obj); }

    // Espelha no Firestore sem travar a UI.
    if (_db) {
      _colRef(colecao).doc(obj.id).set(obj)
        .catch(e => console.error(`Erro ao salvar em "${colecao}":`, e));
    }
    return obj;
  }

  // Cópia rasa do array (novo array, mesmos objetos) — preserva a semântica
  // antiga de "cada listar devolve um array próprio" e evita bugs de mutação
  // durante iteração (ex.: o import de backup que remove enquanto percorre).
  function listar(colecao) {
    return _lista(colecao).slice();
  }

  function obter(colecao, id) {
    return _lista(colecao).find(i => i.id === id) ?? null;
  }

  function remover(colecao, id) {
    const lista = _lista(colecao);
    const nova  = lista.filter(i => i.id !== id);
    if (nova.length === lista.length) return false;
    _cache[colecao] = nova;

    if (_db) {
      _colRef(colecao).doc(id).delete()
        .catch(e => console.error(`Erro ao remover de "${colecao}":`, e));
    }
    return true;
  }

  return { init, salvar, listar, obter, remover };
})();
