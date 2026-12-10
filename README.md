# Lotaí

**Copiloto do iFood pra Comer Fora.** Ajuda o dono de um restaurante que hoje vive do delivery a decidir se vale entrar no programa, preparar o salão e encher os horários vazios.

> Projeto de case, **não oficial**. Todos os dados são fictícios e a IA é simulada.

## Para quem

Dono ou gerente de restaurante parceiro de delivery. Ele não sabe se o Comer Fora se paga, nem o que fazer depois de entrar.

## Métricas

| | Métrica |
|---|---|
| Principal | % de restaurantes elegíveis que usam a ferramenta e ativam uma campanha em 14 dias |
| Secundária | % de restaurantes ativos que concluem ações de divulgação no salão em 14 dias |

## O que dá para fazer

1. **Simular**: tipo de cozinha, preço e custo, prato do 2 por 1, brinde do cartão fidelidade e movimento da semana (por grade ou descrevendo em texto).
2. **Resultado**: quantos clientes novos pagam a mensalidade, quanto sobra na 1ª visita e no cartão completo, e a análise da IA.
3. **Cadastro** (fictício): dados do restaurante, fotos e nomes do prato e do brinde.
4. **Preparação**: checklist do salão, kit e equipe.
5. **Copiloto**: insight do dia, mapa de horários, missões, nível, resultados por ciclo e modo de teste para avançar o tempo.
6. **Campanhas**: arte 1080×1080 e legenda prontas, por objetivo, horário, tom e cor. Também dá para baixar o PNG.

Há também o perfil de exemplo **Quintal da Nina**, que já está há 6 semanas no programa.

## Como rodar

Não precisa instalar nada.

```bash
python3 -m http.server 8765
```

Depois, abra http://localhost:8765. Os scripts são clássicos (sem módulos ES), pensados para abrir também pelo `index.html` direto.

Testes (Node 18 ou mais novo, sem pacotes):

```bash
node --test
```

## Arquitetura

HTML, CSS e JavaScript puro. Sem framework, sem build e sem npm.

```
index.html          página única, scripts clássicos com defer (na ordem abaixo)
css/styles.css      estilos (vindos do protótipo)
js/config.js        constantes e premissas (CFG, CAPS, PREP…): mude aqui
js/estado.js        estado, perfis e localStorage
js/regras.js        cálculos, validações, horários, ciclos e nível (sem DOM)
js/ia.js            TODOS os textos "da IA" (funções puras, sem DOM)
js/componentes.js   ícones, botões, campos, modal
js/arte.js          arte da campanha em canvas
js/telas/*.js       uma tela por arquivo
js/app.js           render, navegação e eventos
tests/              node --test com node:vm e localStorage simulado
```

Fluxo: um evento muda o estado `S`, depois `render()` redesenha a tela e salva no `localStorage`. Os eventos usam delegação (`data-a` para ação, `data-v` para valor e `data-b` para o campo ligado).

## Decisões técnicas

- **Sem framework.** O app é pequeno e precisa abrir em qualquer lugar. Assim também não existe etapa de build que possa quebrar no deploy.
- **Regras e IA sem DOM.** `regras.js` e `ia.js` rodam tanto no navegador quanto no Node. Por isso os testes cobrem as contas e os textos sem navegador.
- **IA isolada em `ia.js`.** Toda frase "da IA" sai de funções puras que recebem um contexto (`contexto()`). Para trocar por uma IA real, basta substituir esse módulo mantendo as assinaturas.
- **Premissas em `config.js`.** Mensalidade, retorno, bônus e limites ficam num só lugar.
- **Segurança.** Todo texto digitado é escapado antes de ir para o HTML. Nada sai do navegador: não há backend, chave nem segredo.
- **Persistência.** As chaves são `lotai-v1`, `lotai-v1-membro` e `lotai-v1-ultimo`. As imagens são reduzidas antes de salvar (logo com 400 px, fotos com 1100 px). Um estado inválido volta ao inicial.

## Contas principais

| Nome | Fórmula |
|---|---|
| M1 (ganho no 2 por 1) | preço − 2 × custo do prato do 2 por 1 |
| Clientes para pagar a mensalidade | teto(99 ÷ M1) |
| Cartão completo | M1 + (N − 1) × (preço − custo médio) − custo do brinde |
| Nota de um horário | livre × índice de vazio × procura |

O ciclo do copiloto dura 2 semanas. Os clientes novos dependem de displays, equipe, campanhas e ação aceita. Voltam 30% dos clientes novos acumulados. Os 6 primeiros ciclos são grátis.

## Uso de IA

- **No produto:** a IA é **simulada** por regras e textos prontos (`js/ia.js`). Ela personaliza com o ramo, os horários, o prato e o brinde cadastrados. Ela **nunca inventa desconto ou condição comercial**: só fala do 2 por 1 e do brinde que o restaurante cadastrou. Nomes com %, R$, "grátis", "desconto" ou "x por y" são bloqueados.
- **No desenvolvimento:** o protótipo foi migrado para esta estrutura com apoio do Claude Code, que também escreveu os testes. As jornadas foram conferidas no navegador, em 1100 px e 380 px.

## Premissas e riscos

- O retorno de 30% por ciclo, o bônus de salão e a queda por inatividade são **premissas inventadas**.
- Escolher o prato do 2 por 1 é premissa nossa. A página do programa não confirma isso.
- O cruzamento com dados de delivery depende de o iFood liberar esses dados.
- Os valores consideram só ingredientes (sem equipe, aluguel e outros custos).
- Os casos de sucesso são marcados como "Exemplo fictício".

## Como publicar no Vercel

1. Suba a pasta para um repositório no GitHub.
2. No Vercel: **Add New… › Project** e importe o repositório.
3. Em **Framework Preset**, escolha **Other**. Deixe o build command e o output directory vazios.
4. Clique em **Deploy**.
5. Abra o link de produção numa janela anônima, no computador e no celular.

O `.vercelignore` tira `docs/`, `referencia/`, `tests/` e `CLAUDE.md` do site publicado.
