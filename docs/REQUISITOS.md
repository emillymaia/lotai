# Lotaí: requisitos do MVP

Lotaí é o copiloto do iFood pra Comer Fora. Ajuda o dono de um restaurante que hoje vive do delivery a decidir se vale entrar no programa, preparar o salão e encher os horários vazios.

Projeto de case, não oficial. Todos os dados são fictícios.

## 0. Como ler este documento

- **Referência visual:** `referencia/prototipo.html`. Layout, cores, tipografia, ícones, espaçamentos e textos fixos vêm dele.
- **Referência de comportamento:** este documento. Se ele e o protótipo divergirem, vale este documento.
- Itens marcados com **[NOVO]** não existem no protótipo e precisam ser implementados.
- Constantes (`CFG`, `PREP`, `CAPS`, `TONES`, `COLORS`, `PATHS`, `GAINS`, `SALON`, `TYPES`) devem ser copiadas literalmente do protótipo.

## 1. Produto

| Item | Definição |
|---|---|
| Usuário | Dono ou gerente de restaurante parceiro de delivery |
| Problema | Não sabe se o Comer Fora se paga, nem o que fazer depois de entrar |
| Métrica principal | % de restaurantes elegíveis que usam a ferramenta e ativam uma campanha em 14 dias |
| Métrica secundária | % de restaurantes ativos que concluem ações de divulgação no salão em 14 dias |
| Fora do escopo | Login real, integração com iFood, publicação automática em redes, pagamento, dados pessoais |

### Regras invioláveis

1. A IA **nunca inventa desconto ou condição comercial**. Só usa o 2 por 1 e o brinde do cartão cadastrados pelo restaurante dentro do que o programa autoriza.
2. O 2 por 1 (1ª visita) e o cartão fidelidade ficam sempre ligados juntos.
3. O aviso "Protótipo de case, não oficial · dados fictícios · IA simulada" aparece em todas as telas.
4. Benefícios são descritos do ponto de vista do restaurante.
5. Nenhum dado sai do navegador.

## 2. Tecnologia e arquitetura

**HTML, CSS e JavaScript puro, sem framework, sem etapa de build e sem npm.** O Vercel publica os arquivos como site estático.

Dependências externas, só duas, ambas já usadas no protótipo:
- Google Fonts: Barlow Condensed (600, 700) e Figtree.
- `qrcodejs` 1.0.0 pelo cdnjs. Se não carregar, a arte mostra "QR de exemplo".

```
lotai/
├── index.html
├── css/styles.css
├── js/
│   ├── config.js        constantes e premissas
│   ├── estado.js        estado, perfis, localStorage
│   ├── regras.js        cálculos, validações, horários, ciclos, nível (sem DOM)
│   ├── ia.js            TODOS os textos "da IA" (sem DOM)
│   ├── componentes.js   ícones, botões, chips, campos, barras, modal
│   ├── arte.js          arte 1080×1080 em canvas
│   ├── telas/           inicio, simular, resultado, cadastro, preparacao, copiloto, campanhas
│   └── app.js           render, navegação, eventos
├── assets/favicon.svg
├── tests/regras.test.js
├── docs/REQUISITOS.md
├── referencia/prototipo.html
├── CLAUDE.md
├── README.md
├── .gitignore
└── .vercelignore        exclui docs, referencia, tests, CLAUDE.md
```

- Scripts clássicos (`<script defer>`) na ordem acima, para abrir também por `file://`. Não usar módulos ES.
- Testes com `node --test`, sem pacotes. Carregar `config.js`, `estado.js`, `regras.js` e `ia.js` com `node:vm`, com `localStorage` simulado.
- Renderização por template string e delegação de eventos (`data-a`, `data-v`, `data-b`), como no protótipo.

## 3. Estado e persistência

- Chaves de `localStorage`: `lotai-v1` (restaurante novo), `lotai-v1-membro` (exemplo), `lotai-v1-ultimo` (último perfil).
- Campos do estado: os de `fresh()` no protótipo, mais **[NOVO]** `reservouNoCiclo` (booleano).
- Perfil de exemplo: `member()` no protótipo. **[NOVO]** definir também `d2:{name:'Parmegiana de frango'}`, para os textos saírem mais personalizados.
- Todo acesso ao `localStorage` fica em `try/catch`. Estado inválido volta ao inicial.
- "Reiniciar demonstração" pede confirmação, apaga as três chaves e volta ao Início.

## 4. Navegação

- Perfil novo: Início · 1. Simular · 2. Resultado · 3. Cadastro · 4. Preparação · 5. Copiloto.
- Perfil membro: Início · Copiloto · Preparação do salão.
- Campanhas é uma aba dentro do Copiloto (Painel | Campanhas), não um item do menu.
- Início não mostra o menu.
- Etapas bloqueadas ficam desabilitadas: Resultado e Cadastro exigem simulação feita; Preparação e Copiloto exigem cadastro.
- Perfil novo com erro de validação volta para Simular, exceto em Início e Cadastro.
- Trocar de tela rola para o topo.

## 5. Cálculos

| Nome | Fórmula |
|---|---|
| P, K | preço e custo do prato do 2 por 1 (se não informados, iguais a T e C) |
| T, C | preço e custo médio do prato |
| R | custo do brinde |
| N | selos do cartão, de 2 a 5 (padrão 5) |
| M1 (ganho no 2 por 1) | P − 2K |
| Mn (visita normal) | T − C |
| Clientes para pagar a mensalidade | teto(99 ÷ M1); sem valor se M1 ≤ 0 |
| Cartão completo | M1 + (N − 1) × Mn − R |

- Mensalidade R$ 99; 3 primeiros meses (6 ciclos de 2 semanas) grátis; sem comissão no salão.
- Valores consideram só ingredientes. A tela de Resultado diz isso.

### 5.1 Horários

Para cada dia `d` e período `k` (almoço, tarde, jantar) aberto:

- `livre = 1 − pedidos[ramo][k] × dayOrders[d] ÷ pico`
- `procura = demand[ramo][k] × dayDemand[d]`
- `nota = livre × emptyIndex[nível da grade] × procura` (Vazio 0,9 · Médio 0,5 · Cheio 0,2 · Fechado sai)

Os 3 horários com maior nota alimentam Resultado, Campanhas e Copiloto.

### 5.2 Preencher a grade por texto

Copiar `applyText()`: reconhece dias, "fim de semana", "durante a semana", períodos e as palavras que indicam vazio, médio, cheio ou fechado. Informa quantos horários mudaram ou pede uma descrição mais clara.

### 5.3 Ciclo do copiloto (2 semanas)

```
novos = 3
      + 2 se os displays estão posicionados
      + 2 se os 4 itens de treino da equipe estão feitos
      + 2 × mín(campanhas do ciclo, 2)
      + 1 se aceitou a ação sugerida
se não houve campanha nem ação aceita:
      novos = máx(1, novos − (ciclos seguidos sem campanha + 1))
voltaram    = piso(0,3 × total de novos anteriores)
check-ins   = novos + voltaram
mensalidade = 0 nos 6 primeiros ciclos; depois 49,50
resultado   = novos × M1 + voltaram × (Mn − R ÷ N) − mensalidade
```

Ao fechar o ciclo: `accepted=false`, `skip=0` e **[NOVO]** `reservouNoCiclo=false`.

### 5.4 Níveis

| Nível | Requisito |
|---|---|
| Iniciante | padrão |
| Em movimento | preparação obrigatória concluída e 10 check-ins |
| Destaque | preparação concluída, 30 check-ins e 2 campanhas |

"Preparação obrigatória" é todos os itens, exceto displays enquanto o kit não chegou.

## 6. Validações

Copiar `check()` e `errors()` com as mensagens literais.

| Campo | Erro (bloqueia) | Aviso (permite) |
|---|---|---|
| Preço médio e preço no 2 por 1 | fora de R$ 10 a 300 | |
| Custo médio | fora de R$ 2 a 150, ou ≥ preço | acima de 40% ou abaixo de 15% do preço |
| Custo no 2 por 1 | fora de R$ 2 a 150, ou ≥ preço | acima de 50% do preço (prejuízo) |
| Preço do brinde | fora de R$ 1 a 150 (até 300 se prato principal) | maior que o preço médio |
| Custo do brinde | ≤ 0 ou ≥ preço do brinde | acima de 45% do preço |
| Nomes de prato e brinde | contêm %, R$, grátis, desconto, "x por y", "leve x"; vazios só no Cadastro | |
| Frase extra da arte | mesma lista; desabilita publicar | |
| Grade | nenhum horário aberto | |
| Imagem | não é PNG ou JPG, ou passa de 2 MB | |

- Zero, negativo e vazio são erro em todos os números.
- Campos numéricos sem setas; a rolagem do mouse não altera o valor.
- Cada campo mostra a mensagem logo abaixo, com `aria-invalid`.

## 7. Requisitos funcionais

### RF1. Início
1. Cartão central com logo "Lot" (preto) + "aí" (vermelho) e a frase do protótipo.
2. Entrar como "Quintal da Nina" (membro) ou "Simular os ganhos do meu salão" (novo).
3. Quatro benefícios do restaurante abaixo do cartão.
4. Cabeçalho em todas as telas com "Copiloto do iFood pra Comer Fora" abaixo do logo.

### RF2. Simular
1. Bloco 1: tipo de cozinha (5), preço e custo médio, cada campo com "i" explicativo.
2. O "i" abre a explicação ao passar o mouse ou focar, por cima do conteúdo, sem mover o layout.
3. Trocar o ramo preenche exemplos; se houve edição, pede confirmação.
4. Bloco 2: explica 2 por 1 e cartão; prato do 2 por 1 (nome opcional, preço, custo) com dica; frase ao vivo com quanto o cliente paga, quanto se gasta e quanto se ganha ou perde.
5. Bloco 2: brinde (bebida, sobremesa, entrada ou prato principal), nome opcional, preço e custo.
6. Bloco 3: grade 7×3 que alterna Vazio, Médio, Cheio e Fechado; caixa para descrever em texto.
7. "Sua simulação" no fim da página, com resumo ao vivo, erros e botão Simular.
8. Simular mostra "Calculando…" por cerca de 1 segundo e vai ao Resultado.

### RF3. Resultado
1. Título "Bastam N clientes novos por mês para a mensalidade valer a pena" (singular para 1; "São precisos" acima de 20). Com M1 ≤ 0, título de atenção.
2. "Quanto fica para você": 3 meses grátis primeiro, depois 1ª visita e cartão completo, com as parcelas da conta.
3. Análise da IA (seção 8).
4. "Você oferece ao cliente" versus "Seu restaurante ganha" (6 itens, 3 meses grátis primeiro).
5. Três casos marcados como "Exemplo fictício", com nomes por ramo.
6. Bloco "IA do Lotaí" com 3 ganhos e os botões dentro: "Quero me cadastrar!" e "Ajustar dados"; no prejuízo, "Ajustar dados" e "Cadastrar mesmo assim".

### RF4. Cadastro
1. Dados do restaurante editáveis e **obrigatórios** (nome, endereço, bairro, horário, descrição, número de mesas). **[NOVO]** O nome começa vazio; os demais vêm pré-preenchidos por ramo, sem "(exemplo)". Categoria é uma lista dos 5 ramos e trocar preserva o que foi digitado.
2. Mesas, ocasiões e imagens opcionais (logo, salão, prato).
3. "Usar dados da simulação" marcado por padrão: mostra o resumo e pede nome do prato e do brinde (obrigatórios).
4. Desmarcado: mostra grade, prato, brinde e selos (2 a 5) para editar. Marcar de novo restaura os valores da simulação e mantém os nomes.
5. Botão ativa só com os termos aceitos; valida tudo antes de avançar.
6. Aviso final "Sobre esta etapa": em produção seria pulada.

### RF5. Preparação
1. Título "Quase lá!". Materiais vêm da aba do Comer Fora; aqui é só organização.
2. Progresso em %, estado do kit (A caminho ou Recebido) e 4 etapas com checklist e dica.
3. Displays ficam desabilitados até o kit ser marcado como recebido.
4. "Marcar tudo (atalho da demo)".
5. "Pular por agora" abre confirmação com o aviso; concluído, o botão vira "Ir para o copiloto".

### RF6. Copiloto, aba Painel
1. Barra "Modo de teste": +2 semanas fazendo as missões, +2 semanas sem fazer nada, Voltar, Apagar teste.
2. Destaque "Insight da IA de hoje" (seção 8) com medidores de delivery, salão e procura.
3. Botão "Disponibilizar para reserva": confirmação, depois selo "Enviado (ilustrativo)".
4. "O que a IA percebeu": até 4 cartões com fonte e ação.
5. Cartão de nível com requisitos, barras e botão que rola até as missões.
6. Alerta de brinde caro (custo acima de 45%) com troca de recompensa na própria tela.
7. Mapa de calor da semana com 1º, 2º e 3º e painel de detalhe.
8. Missões da semana; com 2 ou mais ciclos parados, mostra só uma.
9. Resultados: clientes novos, que voltaram, ganho acumulado e gráfico por ciclo.

Regras do modo de teste: copiar `adv`, `undo`, `wipe` e a lista `KEEP`; **[NOVO]** incluir `reservouNoCiclo` em `KEEP`.

### RF7. Copiloto, aba Campanhas
1. Objetivo: Atrair, Fazer voltar, Divulgar no salão.
2. Horário (os 3 melhores), tom (Descontraído, Elegante, Família), cor (4).
3. Foto na arte: prato, salão ou sem foto; envio das imagens na própria tela.
4. Frase extra com até 40 caracteres e contador.
4a. **[NOVO]** "Incluir no post": endereço (ligado por padrão), horário e descrição entram na arte e na legenda. Material de salão não leva esses dados.
5. Prévia da arte 1080×1080 (copiar `drawPost()`); texto se ajusta para não quebrar.
6. Legenda, "Gerar outra", "Copiar" e "Marcar como publicada" (ou "colocada nas mesas").
7. Material de salão não anuncia o 2 por 1 e mantém o QR de demonstração.
8. Imagens são reduzidas antes de salvar (logo 400 px, fotos 1100 px).
9. **[NOVO]** Botão "Baixar arte" que salva o PNG, mantendo a orientação de clique direito.

## 8. IA simulada e personalização

Todo texto "da IA" sai de `js/ia.js`, por funções puras que recebem um **contexto** montado do estado. Nenhuma tela escreve texto de IA por conta própria. Assim, uma IA real pode substituir o módulo depois.

### 8.1 Contexto

| Variável | Origem |
|---|---|
| `quem`, `ramo` | tipo de cozinha |
| `nome`, `end`, `bairro`, `hora`, `desc` | cadastro (sem artigo: as legendas foram reescritas para funcionar com qualquer nome) |
| `prato` | nome do prato do 2 por 1 (pode ser vazio) |
| `brinde` | nome do brinde, ou o tipo ("uma sobremesa") |
| `N`, `M1`, `precisa`, `cartao` | cálculos |
| `top` | 3 melhores horários, no formato "terça no jantar" |
| `vazios` | quantidade de horários vazios |
| `reservou`, `publicou` | ações no ciclo atual |
| `tendencia`, `parado` | comparação entre os 2 últimos ciclos |
| `tom`, `objetivo` | tela de Campanhas |

`oferta2x1` = "o 2 por 1 em {prato}" se houver prato; senão, "o 2 por 1".

### 8.2 Textos por superfície

| Superfície | Regra |
|---|---|
| Análise do Resultado | `analysis()` do protótipo. **[NOVO]** se M1 > 0, acrescentar: "Use {oferta2x1} como convite para a primeira visita e {brinde} no cartão, a cada {N} visitas, como motivo para voltar." |
| Resultado, bloco IA, "Saiba onde atacar" | "Comece por {top1} e veja os próximos horários com mais potencial" |
| Resultado, bloco IA, "Divulgue em minutos" | **[NOVO]** "Arte e legenda prontas para {oferta2x1} e para {brinde} no cartão" |
| Resumo do Simular | ramo, prato, custo, 2 por 1, brinde, horários vazios, atualizados a cada tecla |
| Legendas | `CAPS` por objetivo e tom, com dia, período, nome, artigo, oferta e selos; 3 variações |
| Convite de salão | **[NOVO]** acrescentar ao fim: "Com {N} selos, você ganha {brinde}." |
| Missão "publicar campanha" | **[NOVO]** "A arte e a legenda para {oferta2x1} saem prontas, você só revisa." (parado: "Faz tempo que você não divulga. " na frente) |
| Missão "chamar de volta" | **[NOVO]** "Estão a 1 selo de ganhar {brinde}." |
| Insights | `insights()` do protótipo |

### 8.3 Destaque do Copiloto (vale a primeira condição verdadeira)

| Condição | Título | Explicação |
|---|---|---|
| M1 ≤ 0 | "Antes de divulgar, troque o prato do 2 por 1" | quanto cada uso perde |
| **[NOVO]** publicou no ciclo | "Campanha no ar para {top1}" | "Na próxima atualização, veja quantos clientes novos vieram com {oferta2x1}." |
| **[NOVO]** reservou e não publicou | "Horário aberto. Agora conte para as pessoas" | "{top1} já está disponível. Divulgue {oferta2x1} para esse horário." |
| parado | texto do protótipo | |
| subiu | texto do protótipo | |
| padrão | "{top1} é sua melhor chance de lotar" | texto do protótipo, **[NOVO]** mais "Leve {oferta2x1} para esse horário." |

No prejuízo, o botão "Ajustar o prato" leva a Simular (perfil novo). Para o membro, **[NOVO]** mostrar só o texto, sem botão.

### 8.4 Cada botão responde na hora

| Ação | Resposta imediata | Também atualiza |
|---|---|---|
| Preencher a grade | quantos horários mudaram | resumo e horários sugeridos |
| Disponibilizar para reserva | confirmação e selo "Enviado" | destaque, mapa, missão concluída |
| Marcar como publicada | "Registrada! Conta no próximo ciclo" | destaque, missão, nível |
| Marcar item do salão | marca e progresso | insights, missões, nível |
| Criar campanha (de um horário) | abre Campanhas com o horário e o objetivo escolhidos | |
| Chamar de volta | abre Campanhas em "Fazer voltar" | |
| +2 semanas | novo ciclo | destaque, insights, missões, gráfico, nível |
| Voltar / Apagar teste | restaura o estado | tudo acima |

## 9. Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF1 | Sem backend, build ou npm; publica no Vercel como site estático |
| RNF2 | Fiel ao protótipo em 1100 px e 380 px; sem rolagem horizontal de 360 a 1440 px |
| RNF3 | Funciona em Chrome, Edge, Firefox e Safari atuais, no computador e no celular |
| RNF4 | Acessível: teclado, foco visível, rótulos, `aria-live` nas mensagens, contraste legível |
| RNF5 | Todo texto digitado é escapado antes de ir para o HTML |
| RNF6 | Nenhum dado enviado para fora; nenhuma chave ou segredo no código |
| RNF7 | Sem erros no console; se fontes ou QR não carregarem, o app continua funcionando |
| RNF8 | Premissas concentradas em `config.js` |
| RNF9 | Textos em português do Brasil |
| RNF10 | `index.html` com `lang="pt-BR"`, viewport, título "Lotaí", favicon e descrição |
| RNF11 | Link de produção abre sem login, testado em janela anônima |

## 10. Critérios de aceite

Valores com os padrões de cada ramo e a grade inicial:

| Ramo | M1 | Clientes p/ mensalidade | Cartão completo | 3 melhores horários |
|---|---|---|---|---|
| br | 12 | 9 | 111 | ter jantar, qua jantar, sex tarde |
| hb | 11 | 9 | 117 | ter jantar, sex tarde, qua jantar |
| pz | 18 | 6 | 145 | ter jantar, qua jantar, sex tarde |
| jp | 14 | 8 | 176 | ter jantar, qua jantar, sex tarde |
| cf | 10 | 10 | 83 | ter tarde, qua tarde, qua jantar |

Perfil de exemplo: começa em Iniciante com 64% de preparação.
- "+2 semanas fazendo as missões": novos 6, voltaram 3, check-ins 9, resultado 147.
- "+2 semanas sem fazer nada": novos 1, voltaram 3, check-ins 4, resultado 87.

Jornadas que precisam funcionar:
1. Novo: Simular → Resultado → Cadastro → Preparação → Copiloto → Campanha publicada.
2. Membro: Copiloto → reservar horário → criar e publicar campanha → avançar ciclos → voltar e apagar teste.
3. Prejuízo (preço 50, custo 40 no 2 por 1): título de atenção e botões trocados.
4. Nome "50% de desconto" é bloqueado.
5. Recarregar a página mantém o estado e as imagens.

## 11. Premissas e riscos (para a apresentação)

- Retorno de 30% por ciclo, bônus de salão e queda por inatividade são premissas inventadas.
- Escolher o prato do 2 por 1 é premissa nossa; a página do programa não confirma isso.
- O cruzamento com dados de delivery depende de o iFood liberar esses dados.
- A IA é simulada por regras e textos prontos.
