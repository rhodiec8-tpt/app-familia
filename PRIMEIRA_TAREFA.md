# PRIMEIRA TAREFA — como iniciar no Claude Code

Este arquivo é só para você, Rondiele. Não é lido pelo app. É o seu roteiro
da primeira sessão. Faça na ordem.

---

## Passo 1 — Preparar a pasta (uma vez só)

1. Crie uma pasta no PC, ex.: `central-familia`.
2. Coloque dentro dela os 3 arquivos: `CLAUDE.md`, `ESCOPO_V1.md`, `prototipo.html`.
3. Abra o terminal nessa pasta e rode:
   ```
   git init
   git add .
   git commit -m "Documentos iniciais do projeto"
   ```
   (Git é sua rede de segurança: se o Claude Code fizer besteira, você volta atrás.)

## Passo 2 — Abrir o Claude Code

Na mesma pasta, digite `claude` e aguarde abrir. Ele vai ler o CLAUDE.md sozinho.

## Passo 3 — Colar este prompt (a primeira tarefa)

Cole EXATAMENTE isto na primeira mensagem:

---

Leia o CLAUDE.md e o ESCOPO_V1.md desta pasta. Abra também o prototipo.html — ele é a
referência visual aprovada, siga a paleta e o estilo dele.

Vamos começar SOMENTE pelo passo 1 da ordem de construção: a estrutura base do projeto.
Nada de módulos ainda. Quero, ao final deste passo:

1. A estrutura de pastas e arquivos do site (index.html, css, js).
2. O CSS com a paleta e o estilo do prototipo.html (mobile-first).
3. A navegação inferior com as abas Início, Mercado, Contas, Gastos, trocando de tela.
4. A camada de dados js/db.js com as funções salvar, listar, obter e remover, usando
   localStorage por enquanto (conforme a "Arquitetura de dados" do CLAUDE.md).
5. As telas ainda vazias, só com o título de cada uma, para eu ver a navegação funcionando.

Antes de escrever código, me explique em poucas linhas como você vai organizar os arquivos
e por quê. Depois que eu aprovar, construa. Não avance para o módulo Mercado nesta tarefa.

---

## Passo 4 — Depois que ele terminar

- Abra o `index.html` no navegador, ative o modo celular (F12 → ícone de celular) e teste
  a navegação entre as abas.
- Se estiver bom, faça commit:
  ```
  git add .
  git commit -m "Estrutura base e navegacao"
  ```
- Só então peça o próximo passo: "Agora vamos para o passo 2: o módulo Mercado, conforme
  o ESCOPO_V1.md."

## Regras de ouro para todas as sessões

- **Um passo por vez.** Nunca peça "faça o app todo". Peça um módulo, teste, commit, próximo.
- **Commit sempre que algo funcionar.** É o que te deixa experimentar sem medo.
- **Teste no modo celular antes de aprovar.** O app é da sua esposa, no celular dela.
- **Se ele errar, diga o que está errado em vez de aceitar.** O Claude Code corrige bem
  quando você aponta o problema concreto.
- **Ao fim de cada sessão**, peça: "Atualize a seção 'Estado atual' do CLAUDE.md com o que
  fizemos e o que falta." Assim a próxima sessão começa com contexto.
