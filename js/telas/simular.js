/* Lotaí · tela 1. Simular */
V.simular=()=>{const ci='Escolha o mais próximo do seu. Ele preenche valores de exemplo, que você pode editar.';
return sec(`<div class="narrow row mid between" style="flex-wrap:nowrap"><div class="col" style="flex:1"><h1 style="font-size:clamp(38px,5vw,52px)">Quanto o seu salão pode ganhar?</h1><p style="font-size:18px">Responda 3 blocos e veja se o Comer Fora se paga no seu negócio.</p><p class="small" style="display:flex;align-items:center;gap:6px">${icon('clock',16)} Leva menos de 1 minuto.</p></div><div class="art" aria-hidden="true"><span style="color:var(--r)">${icon('store',104)}</span><span style="color:var(--pu)">${icon('gift',44)}</span><span style="color:#A44F77">${icon('people',50)}</span></div></div>`,'cream')+
sec(`<div class="narrow col" style="gap:20px">
${numbered(1,'Seu negócio',`<div class="f" style="gap:8px"><span class="lbl">Tipo de cozinha ${infoBtn('Tipo de cozinha','info-ramo',ci)}</span><div class="row" style="gap:8px">${Object.entries(CFG.ramos).map(([k,p])=>chip(p.label,'ramo',k,S.ramo===k)).join('')}</div></div><div class="row" style="align-items:flex-start">${field('Preço médio do prato (R$)','T',S.T,'number','','Quanto o cliente paga, em média, por um prato principal. Usamos para estimar as visitas seguintes, sem promoção. O valor preenchido é um exemplo.')}${field('Custo médio do prato (R$)','C',S.C,'number','','Quanto você gasta de ingredientes para fazer esse prato. Não inclua aluguel nem salários. O valor preenchido é um exemplo.')}</div>`)}
${numbered(2,'O que o seu cliente ganha',`<p>Todo restaurante do Comer Fora oferece duas vantagens, que funcionam sempre juntas:</p>
<div class="col how"><b>1ª visita: 2 por 1</b><p class="small">O cliente novo leva 2 pratos e paga 1. É o motivo para ele <b>conhecer</b> a sua casa.</p></div>
<h3 style="font-size:22px">Qual prato entra no 2 por 1?</h3>
<div class="alert" style="font-size:14px"><b>Dica:</b> escolha um prato que se pague. Prefira custo de ingredientes bem abaixo da metade do preço, preparo rápido e insumos que você já usa.</div>
${field('Nome do prato (opcional)','dname',dish().typed,'text','maxlength="30" placeholder="Ex.: parmegiana de frango"','É o prato que o cliente vai ver na oferta.')}
<div class="row" style="align-items:flex-start">${field('Preço do prato no 2 por 1 (R$)','dprice',dish().price,'number','','Preço desse prato no cardápio. Começa igual ao preço médio do bloco 1.')}${field('Custo de preparo dele (R$)','dcost',dish().cost,'number','','Gasto com ingredientes de uma unidade. No 2 por 1 você prepara duas e recebe por uma.')}</div>
<p id="d2res" role="status"></p>
<div class="col how" style="margin-top:8px"><b>Depois: cartão fidelidade</b><p class="small">Cada visita vale um selo no app, e a primeira já conta. Com ${S.N} selos, ele ganha um brinde. É o motivo para ele <b>voltar</b>.</p></div>
<h3 style="font-size:22px">Qual brinde você quer dar no cartão?</h3>${rewardForm()}`)}
${numbered(3,'Como é o movimento do salão?',salonBlock())}
<div class="card col" style="border:2px solid var(--r)"><h2>Sua simulação</h2><div id="live" class="row" style="gap:6px 22px"></div><div id="errs" aria-live="assertive"></div>${btn('Simular','simulate')}</div></div>`)};

/* Resumo ao vivo (texto vem de ia.js) */
const LIVE={simular:()=>{const r=resumoSimulacao(contexto());return `<p><b>${esc(r.ramo)}</b>${esc(r.linha1)}</p>`+r.linhas.map(l=>`<p>${esc(l)}</p>`).join('')}};

/* Frase ao vivo do 2 por 1 */
function paintDish(){const el=$('d2res');if(!el)return;const bad=['dprice','dcost'].some(f=>(check(f)||{}).level==='error');el.hidden=bad;if(bad)return;const m=calc();el.className=m.M1>0?'gain':'loss';el.textContent=`Em cada 2 por 1: o cliente paga ${money(m.P)}, você gasta ${money(2*m.K)} em ingredientes e ${m.M1>0?'ganha '+money(m.M1):m.M1<0?'perde '+money(-m.M1):'não ganha nem perde'}.`}
function paintChecks(){for(const f of CHECKED){const el=document.querySelector(`input[data-b="${f}"]`),tip=$('tip-'+f);if(!el||!tip)continue;const c=check(f);el.className=c?c.level:'';el.setAttribute('aria-invalid',!!c&&c.level==='error');tip.hidden=!c;tip.className='tip '+(c?c.level:'');tip.textContent=c?(c.pre??(c.level==='error'?(f==='name'||f==='dname'?'Nome inválido. ':'Valor inválido. '):'Atenção. '))+c.msg:''}}
