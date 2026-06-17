# Central da Família Almeida & Araújo 🏡

Site familiar privado para organizar **contas, mercado, gastos e eventos** da casa,
com **saldo projetado do mês**. Feito para uso no celular e no PC, simples o
suficiente para virar rotina.

🔗 **App:** https://rhodiec8-tpt.github.io/app-familia/

---

## O que faz

- **🏡 Início** — saldo projetado do mês (herói da tela), situação (Boa / Atenção /
  Crítica) em tom de casa, e avisos de contas vencendo e eventos próximos.
- **🛒 Mercado** — lista de compras com soma em tempo real: total estimado, total
  real, orçamento e quanto ainda dá pra gastar.
- **📄 Contas a pagar** — com status (aberta / paga / atrasada / cancelada) e contas
  recorrentes que se repetem automaticamente nos meses seguintes.
- **💸 Gastos** — registro de gastos já feitos, por categoria, planejado ou não.
- **📅 Eventos** — compromissos com data, hora, local, participantes e custo previsto.
- **⚙️ Backup** — exporta tudo num arquivo `.json` e reimporta — serve de backup e de
  sincronização manual entre celulares.

## Saldo projetado

```
saldo = receita do mês − contas abertas − gastos realizados
        − mercado estimado − eventos previstos
```

A receita do mês é definida tocando no card 💰 do painel.

---

## Privacidade e dados

Todos os dados ficam **apenas no navegador** (localStorage), no próprio aparelho.
Nada vai para a internet e o app funciona **100% offline**. O repositório contém só
o código — nenhuma informação financeira. Para passar os dados de um aparelho para
outro, use ⚙️ → Exportar/Importar.

## Instalar no celular

O app é um PWA: abra o link no Chrome (Android) ou Safari (iPhone) e use
**"Adicionar à tela inicial"**. Ele abre em tela cheia, com cara de aplicativo, e
funciona sem internet.

---

## Como rodar localmente

Não precisa de build nem servidor — é HTML, CSS e JavaScript puro.

- **Rápido:** abra o `index.html` direto no navegador.
- **Com offline/PWA ativo:** sirva por http (ex.: extensão *Live Server* do VS Code),
  porque service workers não rodam em `file://`.

## Stack

HTML + CSS + JavaScript (vanilla, sem framework). Hospedagem no GitHub Pages.

Todo acesso a dados passa por uma camada única (`js/db.js`). Hoje ela usa o
armazenamento local do navegador; numa fase futura pode passar a usar nuvem (Firebase)
sem mexer no resto do app.

## Estrutura

```
index.html              # tela única, troca de abas
css/base.css            # paleta, layout mobile, navegação
css/componentes.css     # cartões, modais, botões
js/db.js                # camada de dados (localStorage)
js/<modulo>.js          # regra de negócio (mercado, contas, gastos, eventos, painel)
js/<modulo>-ui.js       # interface de cada módulo
js/backup.js            # exportar / importar JSON
js/app.js               # navegação e inicialização
sw.js                   # service worker (offline)
manifest.webmanifest    # PWA
```
