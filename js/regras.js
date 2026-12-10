/* Lotaí · regras.js
   Cálculos, validações, horários, ciclos e nível. Sem DOM: roda no navegador e no node. */

/* ---------- Formatação ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=v=>(v<0?'−':'')+'R$ '+Math.abs(Math.round(v)).toLocaleString('pt-BR');
const money=v=>'R$ '+Number(v).toLocaleString('pt-BR',{maximumFractionDigits:2});
const cap=s=>s[0].toUpperCase()+s.slice(1);
const num=v=>v===''||v===null?NaN:Number(v);

/* ---------- Dados do restaurante ---------- */
const preset=()=>CFG.ramos[S.ramo];
const blockedName=t=>/%|r\$|gr[aá]tis|descont|\d\s*por\s*\d|leve\s*\d/i.test(t);
const blocked=blockedName;
function reward(){const main=S.type==='Prato principal',ex=main?[S.T,S.C]:preset().ex[S.type],r=S.rw[S.ramo+S.type]||{},typed=r.name||'';
 return{typed,name:typed.trim()&&!blockedName(typed)?typed.trim():TYPES[S.type][0],price:r.price??ex[0],cost:r.cost??ex[1]}}
function dish(){const d=S.d2||{},typed=d.name||'';return{typed,name:typed.trim()&&!blockedName(typed)?typed.trim():'',price:d.price??S.T,cost:d.cost??S.C}}
/* M1 = P − 2K (ganho no 2 por 1) · Mn = T − C · cartão = M1 + (N−1)·Mn − R */
function calc(){const T=num(S.T),C=num(S.C),R=num(reward().cost),d=dish(),P=num(d.price),K=num(d.cost),M1=P-2*K,Mn=T-C;const need=M1>0?Math.ceil(CFG.fee/M1):null;return{T,C,P,K,R,M1,Mn,need,card:M1+(S.N-1)*Mn-R}}
const regDefault=k=>{const p=preset();if(k==='nome')return '';if(k==='cat')return p.label;if(k==='hora'){const closed=DAYS.map((d,i)=>Object.keys(PER).every(x=>S.grid[x][i]==='F')?LONG[i]:null).filter(Boolean);const lunch=S.grid.A.some(v=>v!=='F'),din=S.grid.J.some(v=>v!=='F');return `${lunch?'11h':'15h'} às ${din?'23h':'18h'}`+(closed.length?`, fecha ${closed.join(' e ')}`:', todos os dias')}return p[k]};
const reg=k=>S.reg[k]!==undefined?S.reg[k]:regDefault(k);

/* ---------- Validações (mensagens literais do protótipo) ---------- */
const err=msg=>({level:'error',msg}), warn=msg=>({level:'warn',msg});
let tried=false;
function check(f){const L=CFG.limits,T=num(S.T),r=reward();
 /* Dados do restaurante: obrigatórios no Cadastro, depois de tentar avançar. */
 if(f in REG_OBRIG)return S.screen==='cadastro'&&tried&&!String(reg(f.slice(4))??'').trim()?{level:'error',pre:'Obrigatório. ',msg:`Informe ${REG_OBRIG[f]}.`}:null;
 if(f==='tables'){if(S.screen!=='cadastro'||!tried)return null;const v=num(S.tables);return isNaN(v)||v<=0||v%1?err('Informe o número de mesas, um número inteiro maior que zero.'):null}
 if(S.screen==='cadastro'&&tried&&(f==='dname'&&!dish().typed.trim()||f==='name'&&!r.typed.trim()))return{level:'error',pre:'Obrigatório. ',msg:f==='dname'?'Informe o nome do prato.':'Informe o nome do item.'};
 if(f==='dname')return blockedName(dish().typed)?err('Escreva só o nome do prato, sem desconto, %, R$ ou “grátis”. As ofertas são as autorizadas pelo programa.'):null;
 if(f==='dprice'||f==='dcost'){const d=dish(),pr=f==='dprice',v=num(pr?d.price:d.cost),lim=pr?L.T:L.C,P=num(d.price),faixa=`Use um valor entre ${money(lim[0])} e ${money(lim[1])}.`;
  if(isNaN(v))return err(`Informe ${pr?'o preço':'o custo'} do prato do 2 por 1. ${faixa}`);
  if(v<=0)return err(`Não pode ser zero nem negativo. ${faixa}`);
  if(v<lim[0]||v>lim[1])return err(`Valor ${v<lim[0]?'baixo':'alto'} demais para a simulação. ${faixa}`);
  if(!pr&&P>0&&v>=P)return err(`O custo não pode ser igual ou maior que o preço do prato (${money(P)}).`);
  if(!pr&&P>0&&v/P>0.5)return warn(`O custo passa de metade do preço: no 2 por 1 este prato daria prejuízo. Escolha um com custo abaixo de ${money(P/2)}.`);
  return null}
 if(f==='name')return blockedName(r.typed)?err('Escreva só o nome do item, sem desconto, %, R$ ou “grátis”. As ofertas são as autorizadas pelo programa.'):null;
 const v=num(f==='T'?S.T:f==='C'?S.C:f==='price'?r.price:r.cost);
 const nome={T:'o preço do prato',C:'o custo do prato',price:'o preço da recompensa',cost:'o custo da recompensa'}[f];
 const P2=S.type==='Prato principal'?[L.P[0],L.T[1]]:L.P;const range=f==='price'||f==='cost'?P2:L[f];
 const ideal=f==='T'?`Para simular, use um valor entre ${money(L.T[0])} e ${money(L.T[1])}. Neste ramo, é comum ficar entre ${money(preset().sug[0])} e ${money(preset().sug[1])}.`
  :f==='C'?(T>=L.T[0]&&T<=L.T[1]?`Para um prato de ${money(T)}, o custo costuma ficar entre ${money(T*L.usual[0])} e ${money(T*L.usual[1])} (25% a 40%).`:'O custo costuma ficar entre 25% e 40% do preço do prato.')
  :f==='price'?`Use o preço do cardápio, entre ${money(range[0])} e ${money(range[1])}.`
  :`O custo de preparo precisa ser maior que zero e menor que o preço de venda (${money(num(r.price)||0)}).`;
 if(isNaN(v))return err(`Informe ${nome}. ${ideal}`);
 if(v<=0)return err(`Não pode ser zero nem negativo. ${ideal}`);
 if(f==='cost'){const P=num(r.price);if(P>0&&v>=P)return err(`O custo não pode ser igual ou maior que o preço de venda. Use um custo menor que ${money(P)} ou revise o preço.`);if(P>0&&v/P>L.rewardWarn)return warn(`O custo é ${Math.round(v/P*100)}% do preço: pouca margem para uma recompensa. Dá para simular, e o copiloto vai sugerir alternativas.`);return null}
 if(v<range[0]||v>range[1])return err(`Valor ${v<range[0]?'baixo':'alto'} demais para a simulação. ${ideal}`);
 if(f==='C'&&T>0){if(v>=T)return err(`O custo do prato não pode ser igual ou maior que o preço do prato: cada venda daria prejuízo, mesmo sem promoção. ${ideal}`);
   if(v/T>L.usual[1])return warn(`Custo acima do usual. ${ideal}`);
  if(v/T<L.veryLow)return warn(`Custo muito baixo. Confira se inclui todos os ingredientes. ${ideal}`)}
 if(f==='price'&&T>0&&v>T)return warn('A recompensa custa mais que o prato principal. Confira se é isso mesmo.');
 return null}
function errors(){const e=[],n={T:'Preço do prato',C:'Custo do prato',price:'Preço da recompensa',cost:'Custo da recompensa',name:'Nome do brinde',dname:'Nome do prato do 2 por 1',dprice:'Preço do prato do 2 por 1',dcost:'Custo do prato do 2 por 1','reg.nome':'Nome do restaurante','reg.end':'Endereço','reg.bairro':'Bairro','reg.hora':'Horário','reg.desc':'Descrição',tables:'Número de mesas'};for(const f in n){const c=check(f);if(c&&c.level==='error')e.push(`<b>${n[f]}:</b> ${c.msg.split('. ')[0].replace(/\.$/,'')}.`)}if(!openSlots().length)e.push('Marque pelo menos um horário em que o salão abre.');return e}
function rewardAlert(){const r=reward(),ratio=num(r.cost)/num(r.price);return ratio>CFG.limits.rewardWarn?{r,ratio}:null}

/* ---------- Horários (seção 5.1) ---------- */
function peakOrders(){const p=preset();let peak=0;for(const k in PER)for(let d=0;d<7;d++)peak=Math.max(peak,p.orders[k]*CFG.dayOrders[d]);return peak}
function openSlots(){const p=preset(),out=[],peak=peakOrders();
 for(const k in PER)for(let d=0;d<7;d++){const l=S.grid[k][d];if(l==='F')continue;const free=1-p.orders[k]*CFG.dayOrders[d]/peak,dem=p.demand[k]*CFG.dayDemand[d];out.push({d,k,l,score:free*CFG.emptyIndex[l]*dem,label:cap(LONG[d])+', '+PER[k].toLowerCase()})}return out}
const topSlots=()=>openSlots().sort((a,b)=>b.score-a.score).slice(0,3);
const emptyCount=()=>openSlots().filter(s=>s.l==='V').length;
const popular=()=>openSlots().filter(s=>s.l==='C');
const slotKey=s=>s.k+s.d;
function slotData(k,d){const p=preset(),peak=peakOrders();
 return{delivery:Math.round(p.orders[k]*CFG.dayOrders[d]/peak*100),demand:Math.round(p.demand[k]*CFG.dayDemand[d]*100),salon:LV[S.grid[k][d]]}}
const demandWord=v=>v>=60?'alta':v>=35?'média':'baixa';
const when=s=>cap(LONG[s.d])+' '+PERNO[s.k];

/* Preencher a grade por texto (seção 5.2). Devolve quantos horários mudaram. */
function applyText(){const t=S.text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');let changed=0;
 for(const part of t.split(/[.;,\n]| mas | e (?=o |a |no |na )/)){
  const l=/fechad|fecha|nao abr/.test(part)?'F':/vazi|parad|fraco|pouc/.test(part)?'V':/chei|lotad|movimentad|bomb/.test(part)?'C':/medi|razoavel|normal/.test(part)?'M':null;if(!l)continue;
  let days=['segunda','terca','quarta','quinta','sexta','sabado','domingo'].map((d,i)=>new RegExp(d).test(part)?i:-1).filter(i=>i>=0);
  if(/fim de semana|fds/.test(part))days=[5,6];if(/durante a semana|dias de semana/.test(part))days=[0,1,2,3,4];
  const per=[/almoc/,/tarde/,/jantar|noite/].map((r,i)=>r.test(part)?'ATJ'[i]:null).filter(Boolean);
  if(!days.length&&!per.length)continue;
  for(const k of per.length?per:['A','T','J'])for(const d of days.length?days:[0,1,2,3,4,5,6]){S.grid[k][d]=l;changed++}}
 return changed}

/* ---------- Preparação ---------- */
const isDone=id=>!!S.checks[id];
const required=()=>PREP.flatMap(s=>s.items.map(i=>i[0])).filter(id=>id!=='displays'||S.kit);
const progress=()=>{const all=PREP.flatMap(s=>s.items.map(i=>i[0]));return Math.round(all.filter(isDone).length/all.length*100)};
const prepDone=()=>required().every(isDone);
/* Disponibilizar um horário para reserva (ilustrativo). */
const reserveSlot=v=>{if(!(S.slots||[]).includes(v))S.slots=[...(S.slots||[]),v];S.reservouNoCiclo=true};
const markDone=v=>{if(v==='displays')S.kit=true;S.checks[v]=true};

/* ---------- Ciclos (seção 5.3) ---------- */
const campsNow=()=>S.camps.filter(c=>c.cycle===S.cycles.length).length;
const totals=()=>S.cycles.reduce((a,c)=>({nw:a.nw+c.nw,ch:a.ch+c.ch,res:a.res+c.res}),{nw:0,ch:0,res:0});
const idleStreak=()=>{let n=0;for(let i=S.cycles.length-1;i>=0&&!S.cycles[i].camps;i--)n++;return n};
const nearClients=()=>S.near||Math.floor(totals().nw*0.2);
function runCycle(){const c=CFG.cycle,m=calc(),n=S.cycles.length+1;
 const nw=c.base+(isDone('displays')?c.qr:0)+(PREP[2].items.every(i=>isDone(i[0]))?c.team:0)+c.campaign*Math.min(campsNow(),c.maxCampaigns)+(S.accepted?c.accepted:0);
 const idle=!campsNow()&&!S.accepted,nwF=idle?Math.max(1,nw-c.idleDrop*(idleStreak()+1)):nw;
 const ret=Math.floor(CFG.returnRate*totals().nw), fee=n<=CFG.freeCycles?0:CFG.fee/2;
 const res=nwF*m.M1+ret*(m.Mn-m.R/S.N)-fee;
 S.last=actions()[0];
 S.cycles.push({n,nw:nwF,ret,ch:nwF+ret,res,fee,camps:campsNow()});S.accepted=false;S.skip=0;S.reservouNoCiclo=false}

/* Modo de teste: +2 semanas, Voltar, Apagar teste. */
function advance(v){S.hist=[...(S.hist||[]),snapState()];
 if(v==='on'){if(!campsNow())S.camps.push({cycle:S.cycles.length,obj:'atrair'});S.accepted=true;const p=SALON.find(i=>!isDone(i[0]));if(p)markDone(p[0]);S.checks.remind=true;reserveSlot(slotKey(topSlots()[0]))}
 else{S.camps=S.camps.filter(c=>c.cycle!==S.cycles.length);S.accepted=false}
 runCycle()}
const undoTest=()=>{const h=(S.hist||[]).pop();if(h)Object.assign(S,h)};
const wipeTest=()=>{if(S.hist&&S.hist.length){Object.assign(S,S.hist[0]);S.hist=[]}};

/* ---------- Nível (seção 5.4) ---------- */
function level(){const t=totals().ch,p=S.camps.length,pd=prepDone();
 if(pd&&t>=CFG.levels.top&&p>=CFG.levels.topCampaigns)return{n:'Destaque',next:'Nível máximo alcançado',pct:100};
 if(pd&&t>=CFG.levels.mid)return{n:'Em movimento',next:`${Math.min(t,CFG.levels.top)} de ${CFG.levels.top} check-ins e ${Math.min(p,2)} de 2 campanhas para Destaque do salão`,pct:Math.min(100,Math.round((Math.min(t/CFG.levels.top,1)+Math.min(p/2,1))*50))};
 return{n:'Iniciante',next:`Para Em movimento: ${pd?'preparação completa':'concluir a preparação'} e ${Math.min(t,10)} de ${CFG.levels.mid} check-ins`,pct:Math.round(((pd?1:0)+Math.min(t/CFG.levels.mid,1))*50)}}

/* ---------- Campanhas ---------- */
const artPhoto=()=>{const c=S.camp;if(c.obj==='salao'||c.photo==='none')return '';if(c.photo&&S.photos[c.photo])return c.photo;const first=c.obj==='atrair'?['prato','salao']:['salao','prato'];return first.find(k=>S.photos[k])||''};
const campInfo=()=>({...INFO_PADRAO,...(S.camp.info||{})});
const campSlot=()=>topSlots()[S.camp.slot]||topSlots()[0];
const link=()=>{const s=campSlot();return 'exemplo.test/c/'+reg('nome').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+DAYS[s.d].toLowerCase().normalize('NFD').replace(/[^a-z]/g,'')};

/* ---------- Contexto para a IA simulada (seção 8.1) ---------- */
function contexto(){const p=preset(),m=calc(),t=topSlots(),c=S.cycles,l=c[c.length-1],pv=c[c.length-2],r=reward(),d=dish(),idle=idleStreak(),ra=rewardAlert();
 return{
  quem:p.quem,ramo:S.ramo,ramoLabel:p.label,
  nome:String(reg('nome')||'').trim(),end:String(reg('end')||'').trim(),bairro:String(reg('bairro')||'').trim(),hora:String(reg('hora')||'').trim(),desc:String(reg('desc')||'').trim(),info:campInfo(),
  prato:d.name.toLowerCase(),brinde:r.name.toLowerCase(),pratoNome:d.name,brindeNome:r.name,
  N:S.N,T:m.T,C:m.C,M1:m.M1,Mn:m.Mn,P:m.P,K:m.K,R:m.R,precisa:m.need,cartao:m.card,
  top:t.map(s=>({d:s.d,k:s.k,key:slotKey(s),score:s.score,texto:LONG[s.d]+' '+PERNO[s.k],data:slotData(s.k,s.d)})),
  vazios:emptyCount(),
  reservou:!!S.reservouNoCiclo,publicou:campsNow()>0,
  tendencia:l&&pv?(l.nw>pv.nw?'subiu':l.nw<pv.nw?'caiu':'igual'):null,
  parado:idle,ciclos:c.length,ultimo:l||null,anterior:pv||null,
  perto:nearClients(),displays:isDone('displays'),brindeCaro:ra?ra.ratio:null,
  salaoPendente:SALON.find(i=>!isDone(i[0]))||null,prepDone:prepDone(),progresso:progress(),
  campanhas:campsNow(),reservados:S.slots||[],perfil:S.profile,last:S.last,
  tom:S.camp.tone,objetivo:S.camp.obj,variacao:S.camp.v,slot:campSlot()
 }}
