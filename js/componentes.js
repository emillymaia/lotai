/* Lotaí · componentes.js
   Ícones, botões, chips, campos, barras, modal. Devolvem HTML em template string. */

const $=id=>document.getElementById(id);
const V={}; /* telas: V.inicio, V.simular, ... (pasta js/telas) */

const icon=(n,s=28)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PATHS[n]}</svg>`;
const sticker=(n,c='var(--r)',s=76)=>`<div class="st" style="width:${s}px;height:${s}px;color:${c}">${icon(n,s/2)}</div>`;
const btn=(t,a,v='',cls='',extra='')=>`<button type="button" class="btn ${cls}" data-a="${a}" data-v="${v}" ${extra}>${t}</button>`;
const chip=(t,a,v,on)=>`<button type="button" class="chip" aria-pressed="${on}" data-a="${a}" data-v="${v}">${t}</button>`;
const infoBtn=(label,id,text)=>`<button type="button" class="i" data-info="${id}" aria-label="O que é: ${label}" aria-describedby="${id}">i</button><span class="info" id="${id}" role="tooltip">${text}</span>`;
const CHECKED=['T','C','dname','dprice','dcost','name','price','cost','tables',...Object.keys(REG_OBRIG)];
const field=(label,bind,value,type='text',extra='',info='')=>{const checked=CHECKED.includes(bind),id='f-'+bind.replace('.','-');
 return `<div class="f"><span class="lbl"><label for="${id}">${label}</label>${info?infoBtn(label,'info-'+bind,info):''}</span><input id="${id}" type="${type}" data-b="${bind}" value="${esc(value)}" ${type==='number'?'min="0" step="0.5" inputmode="decimal"':''} ${checked?`aria-describedby="tip-${bind}"`:''} ${extra}>${checked?`<span class="tip" id="tip-${bind}" role="status" hidden></span>`:''}</div>`};
const rewardForm=(req=false)=>{const r=reward();return `<div class="row" style="gap:8px">${Object.keys(TYPES).map(t=>chip(t,'type',t,S.type===t)).join('')}</div>
 ${field(req?'Nome do item *':'Nome do item (opcional)','name',r.typed,'text',`maxlength="30" placeholder="${TYPES[S.type][1]}" ${req?'required':''}`,req?'É o nome que o cliente vê no cartão fidelidade.':'É o nome que o cliente vê no cartão fidelidade. Se deixar em branco, aparece só o tipo do item.')}
 <div class="row" style="align-items:flex-start">${field('Preço de venda (R$)','price',r.price,'number','','Quanto esse item custa no seu cardápio. Já vem com um valor de exemplo.')}${field('Custo de preparo (R$)','cost',r.cost,'number','','Quanto você gasta de ingredientes para fazer o item. É esse valor que sai do seu bolso quando o cliente ganha o brinde.')}</div>`};
const sec=(h,cls='')=>`<section class="${cls}"><div class="w">${h}</div></section>`;
const bar=(pct,label,color)=>`<div class="bar" role="progressbar" aria-label="${label}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%${color?';background:'+color:''}"></i></div>`;
const numbered=(n,t,h)=>`<div class="card col"><div class="row mid" style="flex-wrap:nowrap;gap:11px"><span class="badge r" style="font-size:15px;align-self:center">${n}</span><h2>${t}</h2></div>${h}</div>`;
const upBox=(k,t,ic)=>`<label class="up">${S.photos[k]?`<img src="${S.photos[k]}" alt="${t}" style="max-width:100%;max-height:90px;border-radius:8px">`:icon(ic,32)}<span class="small">${S.photos[k]?'Trocar '+t:'Inserir '+t+' (opcional)'}</span><input type="file" accept="image/png,image/jpeg" data-photo="${k}" style="position:absolute;opacity:0;width:1px"></label>`;
const salonBlock=()=>`<p class="small">Toque em um horário para alternar entre vazio, médio, cheio e fechado.</p><div style="overflow-x:auto;padding-bottom:4px"><div class="grid"><span></span>${DAYS.map(d=>`<b style="text-align:center;font-size:13px">${d}</b>`).join('')}${Object.keys(PER).map(k=>`<b style="font-size:13px;align-self:center">${PER[k]}</b>`+S.grid[k].map((v,d)=>`<button type="button" class="cell ${v}" data-a="cell" data-v="${k}${d}" aria-label="${LONG[d]} ${PER[k]}: ${LV[v]}">${LV[v]}</button>`).join('')).join('')}</div></div>
<div class="col iabox"><div class="row mid between" style="gap:8px"><label for="desc" style="font-weight:700;font-size:14px">Prefere descrever? A IA preenche a grade (opcional)</label><span class="badge ia" style="align-self:center">IA simulada</span></div><textarea id="desc" data-b="text" rows="2" placeholder="Ex.: terça e quarta no jantar ficam vazios, sábado lota">${esc(S.text)}</textarea><div class="row mid" style="justify-content:flex-end;gap:10px"><span id="textMsg" class="small" aria-live="polite" style="flex:1 1 200px"></span>${btn(icon('spark',16)+' Preencher a grade','text','','ia')}</div></div>`;

/* Copiloto */
const tabs=on=>`<div class="tabs" role="tablist" aria-label="Copiloto">${[['copiloto','Painel'],['campanhas','Campanhas']].map(([k,t])=>`<button type="button" role="tab" aria-selected="${on===k}" data-a="go" data-v="${k}">${t}</button>`).join('')}</div>`;
const aiTag=(t='IA')=>`<span class="tag-ia">${icon('spark',13)} ${t}</span>`;
const src=t=>`<span class="src">${t}</span>`;
const meter=(label,value,pct)=>`<div class="meter"><span>${label}</span><b>${value}</b><i><u style="width:${pct}%"></u></i></div>`;
const slotMeters=s=>{const x=slotData(s.k,s.d);return meter('Pedidos no delivery',x.delivery+'% do pico',x.delivery)+meter('Salão',x.salon.toLowerCase(),{V:8,M:50,C:95,F:0}[S.grid[s.k][s.d]])+meter('Procura na região',demandWord(x.demand),x.demand)};
const reserveBtn=(s,cls='')=>(S.slots||[]).includes(slotKey(s))?'<span class="done-tag">✓ Enviado para reserva (ilustrativo)</span>':btn('Disponibilizar para reserva','reserve',slotKey(s),cls);
const INS={down:['↓','#B3201F'],up:['↑','var(--ok)'],flat:['=','var(--gr)']};
const insightCard=([ic,t,d,from,act])=>`<div class="ins"><span class="ins-ic" style="color:${INS[ic]?INS[ic][1]:'var(--pu)'}">${INS[ic]?INS[ic][0]:icon(ic,22)}</span><div class="col" style="gap:3px;flex:1"><b>${esc(t)}</b><p class="small">${esc(d)}</p><div class="row mid" style="gap:8px">${src(from)}${act?`<button type="button" class="link" data-a="${act[1]}" data-v="${act[2]}">${act[0]} ›</button>`:''}</div></div></div>`;

/* Modal de confirmação. Esc fecha; o foco volta para quem abriu. */
function modal(text,yes,fn){const back=document.activeElement;
 $('modal').innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="Confirmação"><div class="card col" style="max-width:420px"><p style="font-size:17px">${text}</p><div class="row"><button class="btn" id="mYes">${yes}</button><button class="btn s" id="mNo">Cancelar</button></div></div></div>`;
 const close=()=>{$('modal').innerHTML='';document.removeEventListener('keydown',onKey);if(back&&back.isConnected)back.focus({preventScroll:true})};
 const onKey=e=>{if(e.key==='Escape')close()};
 document.addEventListener('keydown',onKey);
 $('mYes').onclick=()=>{$('modal').innerHTML='';document.removeEventListener('keydown',onKey);fn()};$('mNo').onclick=close;$('mNo').focus()}
