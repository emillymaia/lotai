/* Lotaí · ia.js
   TODOS os textos "da IA". Funções puras: recebem o contexto (regras.js › contexto())
   e devolvem texto simples, sem HTML. Quem exibe escapa o texto.
   Uma IA real pode substituir este módulo mantendo as mesmas assinaturas.
   Regra inviolável: nunca inventar desconto ou condição comercial. */

const nota=v=>v.toFixed(2).replace('.',',');

/* "o 2 por 1 em {prato}" ou "o 2 por 1" */
const oferta2x1=x=>x.prato?'o 2 por 1 em '+x.prato:'o 2 por 1';

/* Resultado · Análise da IA */
function analysis(x){const where=x.top.slice(0,2).map(s=>s.texto).join(' e ');
 let a=`Para ${x.quem}, o melhor espaço para crescer é ${where}: cozinha mais livre, mesas disponíveis e procura na região. `;
 if(x.M1<=0)a+=`Hoje a oferta não se paga: cada 2 por 1 usado dá ${brl(x.M1)}. Reveja o custo ou o preço antes de divulgar.`;
 else if(x.precisa<=6)a+=`Com um ganho de ${brl(x.M1)} em cada 2 por 1, ${x.precisa===1?'basta 1 cliente novo':'bastam '+x.precisa+' clientes novos'} no mês para cobrir a mensalidade. Há folga para testar mais de um horário.`;
 else a+=`Com um ganho de ${brl(x.M1)} em cada 2 por 1, são precisos ${x.precisa} clientes novos no mês para cobrir a mensalidade. Concentre a divulgação em um horário e meça antes de ampliar.`;
 if(x.vazios>=8)a+=` Você marcou ${x.vazios} horários vazios, então há bastante lugar para receber gente nova.`;
 if(x.M1>0)a+=` Use ${oferta2x1(x)} como convite para a primeira visita e ${x.brinde} no cartão, a cada ${x.N} visitas, como motivo para voltar.`;
 return a}

/* Resultado · bloco "IA do Lotaí" */
const iaBlocos=x=>[
 ['spark','Saiba onde atacar',`Comece por ${x.top[0].texto} e veja os próximos horários com mais potencial`],
 ['tag','Divulgue em minutos',`Arte e legenda prontas para ${oferta2x1(x)} e para ${x.brinde} no cartão`],
 ['people','Veja o que dá resultado','Clientes novos, retornos e missões atualizadas a cada 2 semanas']];

/* Simular · resumo ao vivo: [rótulo em destaque, resto da linha] + linhas */
const resumoSimulacao=x=>({ramo:x.ramoLabel,linha1:` · prato ${brl(x.T||0)} · custo ${brl(x.C||0)}`,linhas:[`2 por 1: ${x.pratoNome||'prato médio'}`,`Brinde: ${x.brinde}`,`${x.vazios} horários vazios na semana`]});

/* Simular · resposta do "Preencher a grade" */
const gradeMsg=n=>n===1?'1 horário atualizado. Confira na grade.':n?n+' horários atualizados. Confira na grade.':'Não reconheci. Cite dias e se ficam vazios, cheios ou fechados.';

/* Campanhas · oferta exibida na arte e usada na legenda */
const campOffer=x=>x.objetivo==='salao'?{big:'Junte selos',sub:`${x.N} selos valem ${x.brinde}`,txt:x.brinde+' ao completar o cartão'}
 :x.objetivo==='atrair'?{big:'2 por 1',sub:x.pratoNome?x.pratoNome+' · 1ª visita':'na primeira visita',txt:`2 por 1${x.prato?' em '+x.prato:''} na primeira visita pelo app`}
 :{big:cap(x.brindeNome),sub:`ao completar ${x.N} selos`,txt:x.brinde+' ao completar o cartão'};

/* Campanhas · legenda ou convite de salão (3 variações por objetivo e tom) */
function caption(x){const s=x.slot,o=campOffer(x),map={dia:LONG[s.d],Dia:cap(LONG[s.d]),per:PERNO[s.k],nome:x.nome,oferta:o.txt,n:x.N};
 const txt=CAPS[x.objetivo][x.tom][x.variacao%3].replace(/\{(\w+)\}/g,(_,k)=>map[k]);
 /* Convite de salão: lembra o brinde do cartão (nunca o 2 por 1). */
 if(x.objetivo==='salao')return `${txt} Com ${x.N} selos, você ganha ${x.brinde}.`;
 return [txt,...infoPost(x).map(l=>l.legenda)].join(' ')}

/* Dados do restaurante escolhidos para o post: texto da arte e da legenda. */
const ponto=t=>/[.!?]$/.test(t)?t:t+'.';
function infoPost(x){const i=x.info||{},out=[];
 if(i.desc&&x.desc)out.push({id:'desc',arte:x.desc,legenda:ponto(cap(x.desc))});
 if(i.end&&x.end){const e=[x.end,x.bairro].filter(Boolean).join(', ');out.push({id:'end',arte:e,legenda:`Endereço: ${ponto(e)}`})}
 if(i.hora&&x.hora)out.push({id:'hora',arte:x.hora,legenda:`Horário: ${ponto(x.hora)}`});
 return out}

/* Copiloto · destaque "Insight da IA de hoje" (vale a primeira condição verdadeira) */
function heroTexto(x){const t=x.top[0],T=cap(t.texto),l=x.ultimo,pv=x.anterior;
 if(x.M1<=0)return{title:'Antes de divulgar, troque o prato do 2 por 1',why:`Hoje cada uso dá ${brl(x.M1)}. Trazer mais gente agora aumentaria o prejuízo.`,prejuizo:true};
 if(x.publicou)return{title:`Campanha no ar para ${t.texto}`,why:`Na próxima atualização, veja quantos clientes novos vieram com ${oferta2x1(x)}.`};
 if(x.reservou)return{title:'Horário aberto. Agora conte para as pessoas',why:`${T} já está disponível. Divulgue ${oferta2x1(x)} para esse horário.`};
 if(x.parado&&x.ciclos)return{title:`${x.tendencia==='caiu'?`Clientes novos caíram de ${pv.nw} para ${l.nw}.`:'O movimento parou de crescer.'} ${T} é a chance de recuperar`,why:`Foram ${x.parado*2} semanas sem campanha. Comece por um passo só: abrir esse horário para reserva leva um minuto.`};
 if(x.tendencia==='subiu')return{title:`Deu certo: de ${pv.nw} para ${l.nw} clientes novos. Agora ataque ${t.texto}`,why:'Você divulgou no último ciclo. Mantenha o ritmo e leve a próxima campanha para o horário mais livre.'};
 return{title:`${T} é sua melhor chance de lotar`,why:`O delivery fica em ${t.data.delivery}% do pico, então a cozinha tem folga, e há procura ${demandWord(t.data.demand)} por perto. Leve ${oferta2x1(x)} para esse horário.`}}

/* Copiloto · "O que a IA percebeu" (até 4). Cada item: [ícone, título, texto, fonte, ação?] */
function insights(x){const l=x.ultimo,pv=x.anterior,tp=x.top,list=[],near=x.perto;
 if(l&&pv){const d=l.nw-pv.nw;list.push([d<0?'down':d>0?'up':'flat',d<0?`${-d} clientes novos a menos que no ciclo anterior`:d>0?`${d} clientes novos a mais que no ciclo anterior`:'Clientes novos estáveis',d<0?'Nesta demo, ciclos sem campanha perdem fôlego.':d>0?'Campanha e salão preparado estão puxando o resultado.':'Teste outro horário ou outro tom de campanha.','Check-ins'])}
 if(near)list.push(['people',`${near} ${near===1?'cliente está':'clientes estão'} a 1 selo do brinde`,`Um convite agora tende a trazer de volta quem quer ${x.brinde}.`,'Cartão fidelidade',['Chamar de volta','opp','voltar']]);
 if(tp[1])list.push(['clock',`${cap(tp[1].texto)} também tem espaço`,`Delivery em ${tp[1].data.delivery}% do pico. É o seu segundo melhor horário.`,'Delivery + salão',['Ver no mapa','sel',tp[1].key]]);
 if(!x.displays)list.push(['qr','Suas mesas ainda não têm o display',`Nesta demo, posicionar vale até +${CFG.cycle.qr} clientes novos por ciclo.`,'Preparação do salão',['Marcar como feito','done','displays']]);
 if(x.brindeCaro)list.push(['gift','O brinde do cartão está caro',`O custo é ${Math.round(x.brindeCaro*100)}% do preço de venda.`,'Seus custos']);
 else if(x.precisa)list.push(['tag',`${x.precisa} ${x.precisa===1?'cliente novo cobre':'clientes novos cobrem'} a mensalidade`,x.ciclos<CFG.freeCycles?`E você ainda tem ${CFG.freeCycles-x.ciclos} ciclos de 2 semanas sem pagar.`:'A mensalidade já está sendo cobrada.','Seus custos']);
 return list.slice(0,4)}

/* Copiloto · missões da semana. Cada item: {done,t,w,time,a:[rótulo,ação,valor]} */
function missoes(x){const t=x.top[0],near=x.perto,pend=x.salaoPendente,list=[];
 list.push({done:x.reservados.includes(t.key),t:`Abrir ${t.texto} para reserva`,w:'É o horário com mais folga cruzando delivery e salão.',time:'1 min',a:['Disponibilizar','reserve',t.key]});
 list.push({done:x.publicou,t:'Publicar uma campanha neste ciclo',w:(x.parado?'Faz tempo que você não divulga. ':'')+`A arte e a legenda para ${oferta2x1(x)} saem prontas, você só revisa.`,time:'5 min',a:['Criar campanha','campSlot','0']});
 list.push(pend?{done:false,t:pend[1],w:'Quem já está na mesa também precisa saber do Comer Fora.',time:'10 min',a:['Marcar como feito','done',pend[0]]}:{done:true,t:'Divulgação no salão completa',w:'Display, adesivo, arte e equipe prontos.'});
 if(near)list.push({done:false,t:`Chamar de volta ${near} ${near===1?'cliente':'clientes'}`,w:`Estão a 1 selo de ganhar ${x.brinde}.`,time:'5 min',a:['Criar convite','opp','voltar']});
 if(!x.prepDone)list.push({done:false,t:'Concluir a preparação do salão',w:`Está em ${x.progresso}% e é um dos requisitos para subir de nível.`,time:'',a:['Abrir preparação','go','preparo']});
 return list}
const missoesIntro=(foco,parado)=>foco?'A IA reduziu a lista: depois de algumas semanas paradas, um passo de cada vez funciona melhor.':parado?'Você ficou sem divulgar. Comece pela primeira, é a mais rápida.':'Cumprir as missões faz você subir de nível.';

/* Copiloto · mapa da semana, "O que fazer" */
const oQueFazer=(rank,cheio)=>rank>=0?'abra esse horário para reserva e divulgue.':cheio?'o salão já lota. Não precisa de oferta aqui.':'há opções melhores. Comece pelos marcados com 1º, 2º e 3º.';

/* Ação sugerida guardada a cada ciclo (S.last). */
function actions(x=contexto()){const t=x.top,list=[],l=x.ultimo,pv=x.anterior;
 if(x.M1<=0)list.push({id:'prato',t:'Revise o prato da oferta',why:`Cada 2 por 1 usado dá ${brl(x.M1)}: o custo (${brl(x.K)}) passa da metade do preço do prato (${brl(x.P)}).`,go:'simular',btn:'Ajustar dados'});
 const pend=PREP.flatMap(s=>s.items).find(i=>required().includes(i[0])&&!isDone(i[0]));
 if(pend)list.push({id:'pend',t:'Conclua: '+pend[1],why:`A preparação está em ${x.progresso}%.`,go:'preparo',btn:'Ir para a preparação'});
 if(!x.campanhas&&t[0])list.push({id:'camp',t:`Divulgue ${t[0].texto}`,why:`É o seu horário com maior nota (${nota(t[0].score)}) e não há campanha neste ciclo.`,go:'campanhas',btn:'Criar campanha',obj:'atrair',slot:0});
 if(l&&l.ch<CFG.minCheckins&&x.last)list.push(Object.assign({},x.last,{why:`Foram só ${l.ch} check-ins no último ciclo: poucos dados para mudar de plano. `+x.last.why.replace(/^Foram só.*?plano\. /,'')}));
 if(pv&&l.ret<CFG.minReturn*pv.nw)list.push({id:'crm',t:'Convide quem já veio a voltar',why:`Só ${l.ret} clientes voltaram, de ${pv.nw} novos no ciclo anterior.`,go:'campanhas',btn:'Criar mensagem de retorno',obj:'voltar',slot:0});
 const s=t[1]||t[0];
 if(s)list.push({id:'second',t:`Promova ${s.texto}`,why:`É o seu segundo melhor horário (nota ${nota(s.score)}).`+(l?` No último ciclo: ${l.ch} check-ins.`:''),go:'campanhas',btn:'Criar campanha',obj:'atrair',slot:t[1]?1:0});
 list.push({id:'crm2',t:'Lembre os clientes do cartão fidelidade',why:`Cada cartão completo deixa ${brl(x.cartao)} de saldo estimado.`,go:'campanhas',btn:'Criar mensagem de retorno',obj:'voltar',slot:0});
 return list}
