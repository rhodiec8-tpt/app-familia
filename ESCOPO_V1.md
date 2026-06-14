# ESCOPO V1 — Central da Família Almeia & Araújo

Este documento é a fonte de verdade do que entra na **Versão 1**. Tudo que não está
aqui é V2 ou depois — não construir agora.

---

## Decisão de arquitetura: ordem de construção

A V1 inclui 4 módulos + painel. Os dados começam LOCAIS no navegador, atrás de uma
camada trocável (`js/db.js`) — ver CLAUDE.md, seção "Arquitetura de dados". Firebase NÃO
entra na V1; fica para a Fase 2, quando o app provar que vale, e entrará só trocando o
interior do db.js.

**Ordem obrigatória:**

1. **Estrutura + layout + camada de dados** — arquivos base, CSS responsivo mobile-first
   (paleta e estilo do CLAUDE.md / prototipo.html), menu inferior, troca de telas, e o
   `js/db.js` com salvar/listar/obter/remover usando localStorage ou IndexedDB.
2. **Mercado** — entrega valor imediato (soma em tempo real na hora da compra).
3. **Contas a Pagar** — com lógica de contas recorrentes.
4. **Gastos do mês.**
5. **Eventos e compromissos.**
6. **Painel Inicial + Saldo Projetado** — depende dos 4 módulos acima.
7. **Backup em JSON** — exportar/importar (também serve de sincronização manual entre
   aparelhos na Fase 1).

> Razão: se o desenvolvimento parar em qualquer ponto a partir do passo 2, o que existe
> já é útil de verdade. Nada de começar pela parte mais chata e invisível.

## Fase 2 (depois, NÃO agora): nuvem e login

Quando a família estiver usando o app de fato e quiser sincronização automática entre
celulares, trocar o interior de `js/db.js` por Firebase: Authentication (e-mail/senha,
usuários Rondiele e esposa) + Firestore + REGRAS DE SEGURANÇA (cada um só acessa os dados
da própria família — obrigatório, sem isso o banco fica aberto na internet). O resto do
app não muda, porque tudo passa pela camada db.js.

---

## Módulo 1: Mercado (PRIORIDADE)

Lista de compras com acompanhamento de gasto em tempo real durante a compra.

Campos de cada item: nome, categoria, quantidade, unidade, preço estimado, preço real,
prioridade (essencial / importante / pode esperar / desejo), status (a comprar / comprado),
observação.

Funções:
- Criar lista, adicionar/editar/remover itens.
- Marcar item como comprado.
- **Soma automática:** total estimado, total real (só do que já foi marcado/preenchido),
  orçamento da lista, disponível restante = orçamento − total real.
- Separar itens por categoria na exibição.
- Alerta visual quando o total real passar do orçamento (mostrar quanto passou).

Categorias: Alimentos, Carnes, Frutas e verduras, Padaria, Bebidas, Higiene, Limpeza,
Bebê/criança, Congelados, Mercearia, Outros.

---

## Módulo 2: Contas a Pagar

Campos: nome, categoria, valor previsto, valor real, vencimento, mês de referência,
status, tipo, forma de pagamento, responsável, observação.

Status: aberta / paga / atrasada / cancelada.
Tipos: fixa mensal / variável mensal / assinatura / parcela / conta única.

**Contas recorrentes:** conta marcada como recorrente deve poder gerar automaticamente
a previsão do mês seguinte, sem recadastrar. Regra: ao virar o mês, contas recorrentes
do mês anterior viram contas "abertas" no novo mês com o mesmo valor previsto e dia de
vencimento.

Regra de negócio: toda conta tem vencimento e status. Conta com vencimento passado e
status "aberta" deve ser exibida como "atrasada".

---

## Módulo 3: Gastos do Mês

Registro de gastos já realizados.

Campos: data, descrição, categoria, valor, forma de pagamento, quem pagou,
tipo (planejado / não planejado), observação.

Categorias: Mercado, Casa, Filho, Transporte, Saúde, Igreja, Lazer, Educação,
Alimentação fora, Assinaturas, Emergência, Outros.

Regra: todo gasto tem categoria.

---

## Módulo 4: Eventos e Compromissos

Campos: nome, data, hora, local, participantes, custo previsto (pode ser 0),
categoria, status, observação.

Status: planejado / confirmado / realizado / cancelado.

Regra: todo evento pode ter custo previsto, mesmo que zero.

---

## Painel Inicial + Saldo Projetado

Tela principal. Sempre mostra a visão do **mês atual**.

Exibe: receita prevista do mês, total de contas abertas, total de contas pagas,
contas vencendo nos próximos dias, total estimado do supermercado, total gasto no mês,
eventos próximos com custo, saldo projetado, situação do mês.

**Cálculo do saldo projetado:**
```
saldoProjetado = receitaMes
  − contasAbertas
  − gastosRealizados
  − supermercadoEstimado
  − eventosPrevistos
```

**Classificação da situação** (definir limiares com o usuário; sugestão inicial):
- Boa: saldo projetado folgado (ex.: > 15% da receita)
- Atenção: saldo baixo mas positivo
- Crítica: saldo negativo OU existe conta atrasada

Recomendação textual conforme a situação (ex.: "comprar somente o necessário").

---

## Backup JSON (passo 7)

Botão para exportar todos os dados da família em um arquivo `.json` e botão para
reimportar. Backup simples, sem servidor.

---

## Fora da V1 (NÃO construir agora)

Viagens, assinaturas como módulo separado, lista padrão de mercado, compras futuras,
relatórios e gráficos, histórico de preços, Google Agenda/Drive/Maps/Tasks/Gmail,
clima, notificações push, leitura de cupom, app nativo, importação de CSV/extrato.

> Observação honesta: "compras futuras" e "viagens" estavam no resumo, mas mesmo a V1
> já está grande. Foram deixados para depois de propósito. Se quiser trazer um deles
> para a V1, tire outro em troca — não some sem tirar.
