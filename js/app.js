/* Lotaí · app.js
   Render, navegação e eventos (delegação por data-a / data-v / data-b). */

const allowed=s=>s==='inicio'||S.profile==='membro'&&MEMBER.some(m=>m[0]===s)||S.profile==='novo'&&(s==='simular'||(s==='resultado'||s==='cadastro')&&S.simulated||(s==='preparo'||s==='copiloto'||s==='campanhas')&&S.registered);

function render(focus){if(!V[S.screen]||!allowed(S.screen))S.screen='inicio';
 if(S.profile==='novo'&&!['simular','inicio','cadastro'].includes(S.screen)&&errors().length)S.screen='simular';
 $('nav').innerHTML=S.screen==='inicio'?'':[['inicio','Início'],...(S.profile==='membro'?MEMBER:STEPS)].filter(x=>x[0]!=='campanhas').map(([k,t],i)=>`<button type="button" data-a="go" data-v="${k}" ${S.screen===k||k==='copiloto'&&S.screen==='campanhas'?'aria-current="step"':''} ${allowed(k)?'':'disabled'}>${i&&S.profile==='novo'?i+'. ':''}${t}</button>`).join('');
 $('app').innerHTML=V[S.screen]();live();const ch=document.querySelector('.chart');if(ch)ch.scrollLeft=ch.scrollWidth;
 if(S.screen==='campanhas')drawPost();
 if(focus){const e=document.querySelector(`[data-a="${focus[0]}"][data-v="${focus[1]}"]`);if(e)e.focus({preventScroll:true})}
 save()}
const live=()=>{paintChecks();paintDish();if($('live')&&LIVE[S.screen])$('live').innerHTML=LIVE[S.screen]()};
function go(s){tried=false;S.screen=s;render();window.scrollTo(0,0)}
function enter(profile,screen){save();S=profile==='membro'?(load(MKEY)||member()):(load(KEY)||fresh());S.screen=screen||(profile==='membro'?'copiloto':S.screen==='inicio'?'simular':S.screen);render();window.scrollTo(0,0)}
const keepScroll=fn=>{const y=scrollY;fn();scrollTo(0,y)};

function setCat(k){const r=reward(),art=S.art||preset().art;['nome','end','bairro','hora','desc'].forEach(x=>S.reg[x]=reg(x));delete S.reg.cat;S.art=art;S.ramo=k;S.rw[k+S.type]={name:r.typed,price:r.price,cost:r.cost};render();$('f-cat').focus({preventScroll:true})}
function toggleSim(on){const r=reward(),d=dish();S.useSim=on;
 if(!on)S.snap=copy({d2:S.d2,grid:S.grid,type:S.type,N:S.N,reward:{name:r.typed,price:r.price,cost:r.cost}});
 else if(S.snap){const p=S.snap,same=p.type===S.type;S.d2={...p.d2,name:d.typed||p.d2.name};S.grid=p.grid;S.type=p.type;S.N=p.N;S.rw[S.ramo+S.type]={...p.reward,name:same&&r.typed?r.typed:p.reward.name};S.snap=null}
 keepScroll(render);document.querySelector('[data-b=useSim]').focus({preventScroll:true})}
function setRamo(k){const p=CFG.ramos[k];S.ramo=k;S.T=p.T;S.C=p.C;S.rw={};S.d2={};S.edited=false;S.camp.slot=0;render(['ramo',k])}
const showErrors=e=>{$('errs').innerHTML=`<div class="alert">${e.join('<br>')}</div>`;const bad=document.querySelector('input[aria-invalid=true]');if(bad)bad.focus()};

/* Ações. Devolver false evita o render automático. */
const A={
 go:v=>go(v),
 askReset:()=>modal('Apagar tudo o que foi preenchido e começar de novo?','Reiniciar',()=>{clearAll();S=fresh();go('inicio')}),
 ramo:v=>{if(v===S.ramo)return;S.edited?modal('Trocar o ramo substitui os valores que você editou. Continuar?','Trocar ramo',()=>setRamo(v)):setRamo(v)},
 type:v=>{S.type=v},editRw:v=>{S.editRw=v==='1'},
 cell:v=>{const k=v[0],d=+v.slice(1),o='VMCF';S.grid[k][d]=o[(o.indexOf(S.grid[k][d])+1)%4]},
 text:()=>{const n=applyText();render(['text','']);$('textMsg').textContent=n?n+' horários atualizados. Confira na grade.':'Não reconheci. Cite dias e se ficam vazios, cheios ou fechados.';return false},
 simulate:()=>{const e=errors();if(e.length){showErrors(e);return false}S.simulated=true;S.useSim=true;S.snap=null;$('app').innerHTML=sec(`<div class="col" style="align-items:center;padding:80px 0" role="status">${sticker('spark','var(--pu)',90)}<h2>Calculando o potencial do seu salão…</h2></div>`);window.scrollTo(0,0);setTimeout(()=>go('resultado'),1100);return false},
 occ:v=>{S.occ=S.occ.includes(v)?S.occ.filter(x=>x!==v):[...S.occ,v]},
 stamps:v=>{S.N=Math.max(2,Math.min(5,S.N+ +v))},
 register:()=>{tried=true;const e=errors();if(e.length){paintChecks();showErrors(e);return false}S.registered=true;go('preparo');return false},
 skipPrep:()=>{modal('Sem preparar o salão, menos clientes podem fazer check-in e os resultados podem não crescer. Você pode voltar a esta tela quando quiser.','Pular mesmo assim',()=>go('copiloto'));return false},
 kit:v=>{S.kit=v==='1';if(!S.kit)delete S.checks.displays},
 all:()=>{S.kit=true;PREP.forEach(s=>s.items.forEach(i=>S.checks[i[0]]=true));if(!S.date)S.date=new Date().toISOString().slice(0,10)},
 member:()=>{enter('membro');return false},
 newsim:()=>{enter('novo','simular');return false},
 opp:v=>{S.camp.obj=v;S.camp.slot=0;S.camp.v=0;go('campanhas');return false},
 obj:v=>{S.camp.obj=v;S.camp.v=0},slot:v=>{S.camp.slot=+v},tone:v=>{S.camp.tone=v;S.camp.v=0},color:v=>{S.camp.color=v},photo:v=>{S.camp.photo=v},again:()=>{S.camp.v++},
 copy:()=>{const c=caption(contexto()),t=S.camp.obj==='salao'?c:c+'\n'+link();const no=()=>$('copyMsg').textContent='Não foi possível copiar. Selecione o texto acima.';try{navigator.clipboard.writeText(t).then(()=>$('copyMsg').textContent=S.camp.obj==='salao'?'Convite copiado.':'Legenda copiada.',no)}catch(e){no()}return false},
 publish:()=>{S.camps.push({cycle:S.cycles.length,obj:S.camp.obj});if(S.camp.obj==='salao')S.checks.art=true;render();$('pubMsg').textContent='Registrada! Ela conta no próximo ciclo do copiloto.';return false},
 sel:v=>{S.sel=v;if(!$('mapa'))return;render(['sel',v]);if(!document.activeElement.classList.contains('hm'))$('mapa').scrollIntoView({block:'start'});else document.activeElement.scrollIntoView({block:'nearest'});return false},
 reserve:v=>{modal('No produto, isso abriria a aba do Comer Fora com este horário já preenchido, para você confirmar lá. Nesta demonstração é só ilustrativo.','Simular envio',()=>{reserveSlot(v);keepScroll(render)});return false},
 done:v=>markDone(v),
 campSlot:v=>{S.camp.obj='atrair';S.camp.slot=+v;S.camp.v=0;go('campanhas');return false},
 toMissions:()=>{$('missoes').scrollIntoView({behavior:'smooth',block:'start'});return false},
 download:()=>{baixarArte();return false},
 adv:v=>advance(v),
 undo:()=>undoTest(),
 wipe:()=>wipeTest()
};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v||'';if(!A[a])return;if(A[a](v)===false)return;if(a!=='go'&&a!=='askReset'&&a!=='ramo')render([a,v])});
document.addEventListener('input',e=>{const el=e.target,b=el.dataset.b;if(!b||el.type==='checkbox')return;const v=el.value;
 if(b==='T'||b==='C'){S[b]=v;S.edited=true;const k=b==='T'?'price':'cost',x=document.querySelector(`[data-b="d${k}"]`);if(x&&(S.d2||{})[k]===undefined)x.value=v;const r=document.querySelector(`[data-b="${k}"]`);if(r&&S.type==='Prato principal'&&(S.rw[S.ramo+S.type]||{})[k]===undefined)r.value=v}
 else if(b==='dname'||b==='dprice'||b==='dcost'){S.d2={...S.d2,[b.slice(1)]:v};S.edited=true}
 else if(b==='name'||b==='price'||b==='cost'){const key=S.ramo+S.type;S.rw[key]={...S.rw[key],[b]:v};S.edited=true}
 else if(b.startsWith('reg.'))S.reg[b.slice(4)]=v;
 else if(b==='extra'){S.camp.extra=v;$('count').textContent=`${v.length} de ${EXTRA} caracteres`;const bad=blocked(v);$('block').hidden=!bad;document.querySelector('[data-a=publish]').disabled=bad;drawPost()}
 else S[b]=v;
 if($('errs'))$('errs').innerHTML='';live();save()});
document.addEventListener('change',e=>{const el=e.target;
 if(el.dataset.cat!==undefined){setCat(el.value);return}
 if(el.dataset.check){el.checked?S.checks[el.dataset.check]=true:delete S.checks[el.dataset.check];const k=el.dataset.check;keepScroll(render);document.querySelector(`[data-check="${k}"]`).focus({preventScroll:true})}
 else if(el.dataset.b==='useSim')toggleSim(el.checked);
 else if(el.dataset.b==='terms'){S.terms=el.checked;document.querySelector('[data-a=register]').disabled=!el.checked;save()}
 else if(el.dataset.photo){const f=el.files[0];if(!f)return;if(!/image\/(png|jpeg)/.test(f.type)||f.size>2*1024*1024){$('photoMsg').textContent='Use PNG ou JPG de até 2 MB.';return}const r=new FileReader();r.onload=async()=>{const k=el.dataset.photo,im=await loadImg(r.result);if(!im){$('photoMsg').textContent='Não foi possível ler essa imagem.';return}const f=Math.min(1,(k==='logo'?400:1100)/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*f);c.height=Math.round(im.height*f);c.getContext('2d').drawImage(im,0,0,c.width,c.height);S.photos[k]=c.toDataURL(k==='logo'?'image/png':'image/jpeg',.8);if(k!=='logo'&&S.screen==='campanhas')S.camp.photo=k;render()};r.readAsDataURL(f)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-info]');if(b)b.focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.activeElement.dataset.info)document.activeElement.blur()});
document.addEventListener('wheel',e=>{if(e.target.type==='number'&&e.target===document.activeElement)e.target.blur()},{passive:true,capture:true});

$('logoIcon').innerHTML=icon('store',32);
render();
/* A arte usa as fontes do Google; quando elas chegam, redesenha. */
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(S.screen==='campanhas')drawPost()});
