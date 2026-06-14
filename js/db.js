/**
 * Camada de dados — Fase 1: localStorage.
 * O resto do app nunca acessa localStorage diretamente.
 * Para migrar para Firebase (Fase 2), só este arquivo muda.
 */

const PREFIXO = 'familia_';

function _chave(colecao) {
  return PREFIXO + colecao;
}

function _carregar(colecao) {
  const raw = localStorage.getItem(_chave(colecao));
  return raw ? JSON.parse(raw) : [];
}

function _persistir(colecao, lista) {
  localStorage.setItem(_chave(colecao), JSON.stringify(lista));
}

/**
 * Salva ou atualiza um objeto na coleção.
 * Se obj não tiver `id`, gera um automaticamente.
 * Retorna o objeto salvo (com id preenchido).
 */
export function salvar(colecao, obj) {
  const lista = _carregar(colecao);

  if (!obj.id) {
    obj.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  const idx = lista.findIndex(i => i.id === obj.id);
  if (idx >= 0) {
    lista[idx] = obj;
  } else {
    lista.push(obj);
  }

  _persistir(colecao, lista);
  return obj;
}

/** Retorna todos os objetos de uma coleção. */
export function listar(colecao) {
  return _carregar(colecao);
}

/** Retorna um objeto pelo id, ou null se não encontrar. */
export function obter(colecao, id) {
  return _carregar(colecao).find(i => i.id === id) ?? null;
}

/** Remove um objeto pelo id. Retorna true se removeu, false se não achou. */
export function remover(colecao, id) {
  const lista = _carregar(colecao);
  const nova = lista.filter(i => i.id !== id);
  if (nova.length === lista.length) return false;
  _persistir(colecao, nova);
  return true;
}
