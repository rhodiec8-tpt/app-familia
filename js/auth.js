/**
 * Camada de autenticação — Fase 2, Passo 2.
 *
 * Inicializa o Firebase (app) e cuida do login/logout. Só existe "entrar" e
 * "sair": NÃO há cadastro, de propósito — o app é público e só as contas
 * criadas manualmente no console do Firebase podem acessar.
 *
 * O resto do app reage via Auth.init({ aoEntrar, aoSair }), chamados pelo
 * onAuthStateChanged do Firebase (dispara no boot e a cada login/logout).
 */
const Auth = (() => {
  const firebaseConfig = {
    apiKey:            'AIzaSyBGmGee6-r3VW7fJVObsPqZKi2xgUzeXAg',
    authDomain:        'app-almeida-araujo.firebaseapp.com',
    projectId:         'app-almeida-araujo',
    storageBucket:     'app-almeida-araujo.firebasestorage.app',
    messagingSenderId: '42872931534',
    appId:             '1:42872931534:web:55b24094aa1554e54d3c9f',
  };

  let _auth    = null;
  let _usuario = null;

  /**
   * Inicializa o Firebase e começa a observar o estado de login.
   * @param {{aoEntrar: (usuario)=>void, aoSair: ()=>void}} callbacks
   */
  function init({ aoEntrar, aoSair }) {
    firebase.initializeApp(firebaseConfig);
    _auth = firebase.auth();

    // A sessão fica salva localmente (padrão): continua logado após fechar.
    _auth.onAuthStateChanged(usuario => {
      _usuario = usuario;
      if (usuario) { aoEntrar(usuario); } else { aoSair(); }
    });
  }

  // Devolve a Promise do Firebase — quem chama trata sucesso/erro.
  function entrar(email, senha) {
    return _auth.signInWithEmailAndPassword(email, senha);
  }

  function sair() {
    return _auth.signOut();
  }

  function usuarioAtual() {
    return _usuario;
  }

  return { init, entrar, sair, usuarioAtual };
})();
