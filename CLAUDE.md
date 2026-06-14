# CLAUDE.md — Central da Família Almeia & Araújo

> Lido automaticamente pelo Claude Code no início de cada sessão.
> Curto de propósito. Detalhe de produto fica em ESCOPO_V1.md.

## O que é

Site familiar privado para organizar contas, mercado, gastos e eventos da casa,
com saldo projetado do mês. Uso por 2 adultos (Rondiele e esposa), no celular e no PC.
Regra de ouro: **simples o suficiente para virar rotina.** Tela complicada no celular
está errada, mesmo que o código esteja certo.

## Stack

- HTML + CSS + JavaScript (JS vanilla; Vite só se facilitar, sem framework pesado)
- Hospedagem: GitHub Pages
- **Dados: ver seção "Arquitetura de dados" abaixo — começa local, sem nuvem.**

## Arquitetura de dados (IMPORTANTE)

Todo acesso a dados passa por UMA camada isolada (ex.: `js/db.js`) com funções
genéricas: `salvar(colecao, obj)`, `listar(colecao)`, `obter(colecao, id)`,
`remover(colecao, id)`. O resto do app NUNCA fala direto com o armazenamento.

- **Fase 1 (agora):** essa camada usa armazenamento LOCAL do navegador (localStorage
  ou IndexedDB). Sem login, sem Firebase, sem internet. App funciona 100% offline.
- **Sincronização entre aparelhos na Fase 1:** via backup — exportar JSON num aparelho,
  importar no outro.
- **Fase 2 (só quando o app provar que vale):** trocar a implementação interna de `db.js`
  por Firebase (Auth + Firestore), SEM mexer no resto do app.

Razão: validar o app na vida real antes de pagar o custo de configurar nuvem e login.
NÃO implementar Firebase agora.

## Identidade visual (APROVADA — seguir à risca)

Aconchegante, "cara de casa", mobile-first. Há um protótipo de referência: `prototipo.html`.
Use-o como fonte visual.

Paleta (CSS variables):
- `--uva: #6B4C9A` (roxo principal: títulos, ações, saldo)
- `--uva-claro: #9B7EC8` (destaque secundário)
- `--lavanda: #EFE9F7` (fundo de cartões)
- `--pessego: #F6C6A8` / `--pessego-fundo: #FBEDE3` (cor quente de apoio, aconchego)
- `--creme: #FBF8FC` (fundo geral)
- `--carvao: #3A3340` (texto) / `--cinza: #8B838F` (texto secundário)
- `--alerta: #D6453E` (vermelho — SÓ para alerta/atraso)
- `--ok: #4E9A6B` (verde — situação boa)

Regras visuais:
- Roxo = cor de AÇÃO (onde o usuário age). Pêssego = aconchego/avisos suaves. Vermelho = só alerta.
- Cantos bem arredondados (raio ~16-20px). Sombra suave roxa.
- O saldo projetado é o HERÓI do painel: número grande no topo.
- Ícones = emoji (leve e familiar; ok para V1).
- Navegação inferior fixa com abas: Início, Mercado, Contas, Gastos.
- Botão flutuante (+) para adicionar.
- Tom de voz humano, de casa, não de banco. Ex.: "Dá pra fechar o mês no azul, mas
  segura as compras extras" em vez de "Situação: Atenção".

## Convenções de código

- Domínio do negócio em português (`contas`, `saldoProjetado`, `marcarComoPaga`).
- Valores em R$ formatados pt-BR (vírgula decimal). Datas dd/mm/aaaa.
- Um módulo por arquivo. Sem arquivos gigantes.
- Comentar regra de negócio, não o óbvio. Perguntar antes de adicionar biblioteca.

## O que NÃO fazer

- NÃO implementar Firebase/login agora (é Fase 2).
- NÃO construir V2+ (viagens, compras futuras, relatórios, gráficos, Google Agenda/Maps,
  notificações, leitura de cupom, app nativo, CSV).
- NÃO construir tudo de uma vez. Seguir a ordem do ESCOPO_V1.md.
- NÃO guardar senha bancária / dado de cartão.

## Como rodar / testar

- (definir na 1ª sessão — abrir index.html direto, ou `npm run dev` se usar Vite)
- SEMPRE testar no modo celular do navegador antes de dar algo por pronto.

## Ordem de construção (resumo — detalhe em ESCOPO_V1.md)

1. Estrutura + layout responsivo + menu + camada db.js (local)
2. Mercado (entrega valor primeiro)
3. Contas a Pagar (com recorrência)
4. Gastos
5. Eventos
6. Painel + Saldo Projetado
7. Backup JSON (export/import)
8. [Fase 2, depois] Firebase por trás do db.js

## Estado atual

Projeto iniciando. Nada construído. Existe só o protótipo visual de referência.
Atualizar esta seção ao fim de cada sessão: o que foi feito, o que falta.
