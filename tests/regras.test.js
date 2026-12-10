/* Testes das regras e da IA simulada. Rodar: node --test
   Carrega config.js, estado.js, regras.js e ia.js com node:vm e um localStorage simulado. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const ARQ=['config.js','estado.js','regras.js','ia.js'].map(f=>fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'));

function novoApp(dados={}){
 const mem={...dados};
 const localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}};
 const ctx=vm.createContext({localStorage,console});
 ARQ.forEach((src,i)=>vm.runInContext(src,ctx,{filename:['config','estado','regras','ia'][i]+'.js'}));
 const run=code=>vm.runInContext(code,ctx);
 return {run,mem};
}
const nomeSlot="topSlots().map(s=>DAYS[s.d].toLowerCase()+' '+{A:'almoço',T:'tarde',J:'jantar'}[s.k])";

/* ---------- Seção 10: valores por ramo ---------- */
const RAMOS={
 br:{M1:12,need:9,card:111,top:['ter jantar','qua jantar','sex tarde']},
 hb:{M1:11,need:9,card:117,top:['ter jantar','sex tarde','qua jantar']},
 pz:{M1:18,need:6,card:145,top:['ter jantar','qua jantar','sex tarde']},
 jp:{M1:14,need:8,card:176,top:['ter jantar','qua jantar','sex tarde']},
 cf:{M1:10,need:10,card:83,top:['ter tarde','qua tarde','qua jantar']}
};
for(const [k,esp] of Object.entries(RAMOS)){
 test(`ramo ${k}: M1, clientes para a mensalidade, cartão e 3 melhores horários`,()=>{
  const {run}=novoApp();
  run(`S=fresh();S.ramo='${k}';S.T=CFG.ramos.${k}.T;S.C=CFG.ramos.${k}.C;`);
  const m=run('calc()');
  assert.equal(m.M1,esp.M1);
  assert.equal(m.need,esp.need);
  assert.equal(m.card,esp.card);
  assert.deepEqual([...run(nomeSlot)],esp.top);
 });
}

/* ---------- Seção 10: perfil de exemplo ---------- */
test('perfil de exemplo começa em Iniciante com 64% de preparação',()=>{
 const {run}=novoApp();
 run('S=member()');
 assert.equal(run('progress()'),64);
 assert.equal(run('level().n'),'Iniciante');
});
test('+2 semanas fazendo as missões: novos 6, voltaram 3, check-ins 9, resultado 147',()=>{
 const {run}=novoApp();
 run("S=member();advance('on')");
 const c=run('S.cycles[S.cycles.length-1]');
 assert.deepEqual([c.nw,c.ret,c.ch,c.res],[6,3,9,147]);
});
test('+2 semanas sem fazer nada: novos 1, voltaram 3, check-ins 4, resultado 87',()=>{
 const {run}=novoApp();
 run("S=member();advance('off')");
 const c=run('S.cycles[S.cycles.length-1]');
 assert.deepEqual([c.nw,c.ret,c.ch,c.res],[1,3,4,87]);
});
test('Voltar e Apagar teste restauram o estado',()=>{
 const {run}=novoApp();
 run("S=member();advance('on');advance('off');advance('on')");
 assert.equal(run('S.cycles.length'),6);
 run('undoTest()');
 assert.equal(run('S.cycles.length'),5);
 run('wipeTest()');
 assert.equal(run('S.cycles.length'),3);
 assert.equal(run('S.hist.length'),0);
 assert.equal(run('S.camps.length'),2);
});
test('mensalidade só depois de 6 ciclos grátis (49,50 por ciclo)',()=>{
 const {run}=novoApp();
 run("S=member();for(let i=0;i<4;i++)advance('on')");
 assert.equal(run('S.cycles[5].fee'),0);
 assert.equal(run('S.cycles[6].fee'),49.5);
});

/* ---------- [NOVO] reservouNoCiclo ---------- */
test('reservouNoCiclo: liga ao reservar, zera ao fechar o ciclo e está no KEEP',()=>{
 const {run}=novoApp();
 run("S=member();reserveSlot(slotKey(topSlots()[0]))");
 assert.equal(run('S.reservouNoCiclo'),true);
 assert.equal(run('contexto().reservou'),true);
 run('runCycle()');
 assert.equal(run('S.reservouNoCiclo'),false);
 assert.ok(run("KEEP.includes('reservouNoCiclo')"));
});

/* ---------- Jornada 3: prejuízo ---------- */
test('prejuízo (preço 50, custo 40 no 2 por 1): M1 negativo e textos de atenção',()=>{
 const {run}=novoApp();
 run("S=fresh();S.d2={price:50,cost:40}");
 const m=run('calc()');
 assert.equal(m.M1,-30);
 assert.equal(m.need,null);
 const h=run('heroTexto(contexto())');
 assert.equal(h.title,'Antes de divulgar, troque o prato do 2 por 1');
 assert.equal(h.prejuizo,true);
 assert.match(run('analysis(contexto())'),/Hoje a oferta não se paga/);
 assert.doesNotMatch(run('analysis(contexto())'),/como convite para a primeira visita/);
 assert.equal(run("check('dcost').level"),'warn');
});

/* ---------- Jornada 4 e seção 6: validações ---------- */
test('nome "50% de desconto" é bloqueado no prato, no brinde e na frase extra',()=>{
 const {run}=novoApp();
 run("S=fresh();S.d2={name:'50% de desconto'}");
 assert.equal(run("check('dname').level"),'error');
 assert.ok(run('errors().length')>0);
 run("S=fresh();S.rw.brSobremesa={name:'50% de desconto'}");
 assert.equal(run("check('name').level"),'error');
 for(const t of ['grátis','R$ 10','leve 3','2 por 1','desconto'])assert.ok(run(`blockedName(${JSON.stringify(t)})`),t);
 assert.ok(!run("blockedName('Pudim de leite')"));
});
test('zero, negativo e vazio são erro; faixas de preço e custo',()=>{
 const {run}=novoApp();
 for(const v of ["0","-5","''","5","301"]){run(`S=fresh();S.T=${v}`);assert.equal(run("check('T').level"),'error',`T=${v}`)}
 run('S=fresh();S.C=40');assert.equal(run("check('C').level"),'error','custo ≥ preço');
 run('S=fresh();S.C=20');assert.equal(run("check('C').level"),'warn','custo acima de 40%');
 run('S=fresh();S.C=4');assert.equal(run("check('C').level"),'warn','custo abaixo de 15%');
 run('S=fresh();S.C=14');assert.equal(run("check('C')"),null);
});
test('brinde: custo ≥ preço é erro, acima de 45% é aviso, preço maior que o prato é aviso',()=>{
 const {run}=novoApp();
 run("S=fresh();S.rw.brSobremesa={price:14,cost:14}");assert.equal(run("check('cost').level"),'error');
 run("S=fresh();S.rw.brSobremesa={price:14,cost:8}");assert.equal(run("check('cost').level"),'warn');
 run("S=fresh();S.rw.brSobremesa={price:60,cost:10}");assert.equal(run("check('price').level"),'warn');
 run("S=fresh();S.rw.brSobremesa={price:200,cost:10}");assert.equal(run("check('price').level"),'error');
 run("S=fresh();S.type='Prato principal';S.rw['brPrato principal']={price:200,cost:10}");assert.equal(run("check('price').level"),'warn','até 300 se prato principal');
});
test('nomes vazios só são erro no Cadastro depois de tentar avançar',()=>{
 const {run}=novoApp();
 run("S=fresh();S.screen='simular';tried=true");assert.equal(run("check('dname')"),null);
 run("S.screen='cadastro'");assert.equal(run("check('dname').level"),'error');assert.equal(run("check('name').level"),'error');
});
test('grade sem nenhum horário aberto é erro',()=>{
 const {run}=novoApp();
 run("S=fresh();for(const k of ['A','T','J'])S.grid[k]=Array(7).fill('F')");
 assert.match(run('errors().join()'),/pelo menos um horário/);
});

/* ---------- Seção 5.2: grade por texto ---------- */
test('preencher a grade por texto',()=>{
 const {run}=novoApp();
 run("S=fresh();S.text='terça e quarta no jantar ficam vazios, sábado lota'");
 assert.ok(run('applyText()')>0);
 assert.equal(run('S.grid.J[1]'),'V');assert.equal(run('S.grid.J[2]'),'V');
 assert.equal(run('S.grid.A[5]'),'C');
 run("S.text='fim de semana fechado no almoço'");run('applyText()');
 assert.equal(run('S.grid.A[5]'),'F');assert.equal(run('S.grid.A[6]'),'F');
 run("S.text='qualquer coisa'");assert.equal(run('applyText()'),0);
 assert.equal(run('gradeMsg(1)'),'1 horário atualizado. Confira na grade.');
 assert.match(run('gradeMsg(0)'),/^Não reconheci/);
});

/* ---------- Seção 5.4: níveis ---------- */
test('níveis: Em movimento com preparação e 10 check-ins; Destaque com 30 e 2 campanhas',()=>{
 const {run}=novoApp();
 run("S=member();PREP.forEach(s=>s.items.forEach(i=>S.checks[i[0]]=true))");
 assert.equal(run('level().n'),'Em movimento');
 run("S.cycles.push({n:4,nw:10,ret:3,ch:13,res:0,fee:0,camps:0})");
 assert.equal(run('level().n'),'Destaque');
 run("S.camps=[]");assert.equal(run('level().n'),'Em movimento');
 run("S=member();S.checks={}");assert.equal(run('level().n'),'Iniciante');
});
test('preparação obrigatória ignora displays enquanto o kit não chegou',()=>{
 const {run}=novoApp();
 run("S=fresh();PREP.forEach(s=>s.items.forEach(i=>{if(i[0]!=='displays')S.checks[i[0]]=true}))");
 assert.equal(run('prepDone()'),true);
 run('S.kit=true');assert.equal(run('prepDone()'),false);
});

/* ---------- Seção 8: textos da IA ---------- */
test('análise do Resultado cita o prato e o brinde (M1 > 0)',()=>{
 const {run}=novoApp();
 run('S=member()');
 assert.match(run('analysis(contexto())'),/Use o 2 por 1 em parmegiana de frango como convite para a primeira visita e pudim no cartão, a cada 5 visitas, como motivo para voltar\./);
 run('S=fresh()');
 assert.match(run('analysis(contexto())'),/Use o 2 por 1 como convite para a primeira visita e uma sobremesa no cartão/);
});
test('bloco IA do Resultado: "Saiba onde atacar" e "Divulgue em minutos"',()=>{
 const {run}=novoApp();
 run('S=member()');
 const b=run('iaBlocos(contexto())');
 assert.equal(b[0][2],'Comece por terça no jantar e veja os próximos horários com mais potencial');
 assert.equal(b[1][2],'Arte e legenda prontas para o 2 por 1 em parmegiana de frango e para pudim no cartão');
});
test('convite de salão termina com o brinde e nunca anuncia o 2 por 1',()=>{
 const {run}=novoApp();
 run("S=member();S.camp.obj='salao'");
 for(const tom of ['desc','eleg','fam'])for(let v=0;v<3;v++){
  run(`S.camp.tone='${tom}';S.camp.v=${v}`);
  const c=run('caption(contexto())');
  assert.match(c,/ Com 5 selos, você ganha pudim\.$/);
  assert.doesNotMatch(c,/2 por 1/);
 }
});
test('legendas não sobram chaves {…} sem preencher',()=>{
 const {run}=novoApp();
 run('S=member()');
 for(const o of ['atrair','voltar','salao'])for(const tom of ['desc','eleg','fam'])for(let v=0;v<3;v++){
  run(`S.camp.obj='${o}';S.camp.tone='${tom}';S.camp.v=${v}`);
  assert.doesNotMatch(run('caption(contexto())'),/[{}]|undefined/);
 }
});
test('missões: publicar cita a oferta; parado ganha o prefixo; chamar de volta cita o brinde',()=>{
 const {run}=novoApp();
 run('S=member()');
 const m=run('missoes(contexto())');
 assert.equal(m[1].w,'Faz tempo que você não divulga. A arte e a legenda para o 2 por 1 em parmegiana de frango saem prontas, você só revisa.');
 assert.equal(m.find(x=>x.t.startsWith('Chamar de volta')).w,'Estão a 1 selo de ganhar pudim.');
 run("S.cycles[2].camps=1");
 assert.equal(run('missoes(contexto())')[1].w,'A arte e a legenda para o 2 por 1 em parmegiana de frango saem prontas, você só revisa.');
});
test('destaque do Copiloto: publicou, reservou, parado, subiu e padrão',()=>{
 const {run}=novoApp();
 run('S=member()');
 assert.match(run('heroTexto(contexto()).title'),/O movimento parou de crescer|caíram/);
 run("reserveSlot(slotKey(topSlots()[0]))");
 let h=run('heroTexto(contexto())');
 assert.equal(h.title,'Horário aberto. Agora conte para as pessoas');
 assert.equal(h.why,'Terça no jantar já está disponível. Divulgue o 2 por 1 em parmegiana de frango para esse horário.');
 run("S.camps.push({cycle:S.cycles.length,obj:'atrair'})");
 h=run('heroTexto(contexto())');
 assert.equal(h.title,'Campanha no ar para terça no jantar');
 assert.equal(h.why,'Na próxima atualização, veja quantos clientes novos vieram com o 2 por 1 em parmegiana de frango.');
 run("advance('on')");
 assert.match(run('heroTexto(contexto()).title'),/^Deu certo: de 3 para 6/);
 run('S=fresh()');
 h=run('heroTexto(contexto())');
 assert.equal(h.title,'Terça no jantar é sua melhor chance de lotar');
 assert.match(h.why,/Leve o 2 por 1 para esse horário\.$/);
});
test('a IA nunca usa desconto, %, R$ ou "grátis" nos textos de campanha',()=>{
 const {run}=novoApp();
 run("S=member();S.d2={name:'50% off'};S.rw.brSobremesa={name:'grátis'}");
 assert.equal(run('contexto().prato'),'','nome bloqueado não entra no texto');
 assert.equal(run('contexto().brinde'),'uma sobremesa');
 for(const o of ['atrair','voltar','salao']){run(`S.camp.obj='${o}'`);assert.doesNotMatch(run('caption(contexto())'),/%|R\$|gr[aá]tis|desconto/i)}
});

/* ---------- Seção 3: persistência ---------- */
test('estado salvo é recuperado; estado inválido volta ao inicial',()=>{
 const a=novoApp();
 a.run("S=fresh();S.T=55;S.screen='simular';save()");
 assert.ok(a.mem['lotai-v1']);
 assert.equal(a.mem['lotai-v1-ultimo'],'novo');
 const b=novoApp(a.mem);
 assert.equal(b.run('S.T'),55);
 const c=novoApp({'lotai-v1':'{quebrado','lotai-v1-ultimo':'novo'});
 assert.equal(c.run('S.T'),40);
 const d=novoApp({'lotai-v1':JSON.stringify({grid:{A:[1]}}),'lotai-v1-ultimo':'novo'});
 assert.equal(d.run('S.grid.A.length'),7);
 const e=novoApp();
 assert.equal(e.run('S.screen'),'inicio','sem perfil salvo começa no Início');
});
test('reiniciar apaga as três chaves',()=>{
 const a=novoApp();
 a.run("S=member();save();S=fresh();save();clearAll()");
 assert.deepEqual(Object.keys(a.mem),[]);
});
test('escape de texto digitado',()=>{
 const {run}=novoApp();
 assert.equal(run(`esc('<img src=x onerror="a">&\\'')`),'&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;');
});

/* ---------- Cadastro: dados do restaurante ---------- */
test('nome do restaurante começa vazio; demais dados vêm preenchidos, sem "(exemplo)"',()=>{
 const {run}=novoApp();
 for(const k of Object.keys(RAMOS)){
  run(`S=fresh();S.ramo='${k}'`);
  assert.equal(run("reg('nome')"),'',k);
  for(const f of ['end','bairro','hora','desc']){const v=run(`reg('${f}')`);assert.ok(v&&v.trim(),`${k}.${f}`);assert.doesNotMatch(v,/\(exemplo\)/i)}
 }
 run('S=member()');
 assert.doesNotMatch(run("JSON.stringify(S.reg)"),/\(exemplo\)/i);
});
test('dados do restaurante são obrigatórios no Cadastro (depois de tentar avançar)',()=>{
 const {run}=novoApp();
 run("S=fresh();S.screen='cadastro';tried=false");
 assert.equal(run("check('reg.nome')"),null,'antes de tentar, sem erro');
 run('tried=true');
 assert.equal(run("check('reg.nome').msg"),'Informe o nome do restaurante.');
 assert.match(run('errors().join()'),/Nome do restaurante/);
 run("S.reg.nome='Bar do Zé'");assert.equal(run("check('reg.nome')"),null);
 for(const f of ['end','bairro','hora','desc']){run(`S.reg.${f}='  '`);assert.equal(run(`check('reg.${f}').level`),'error',f)}
 for(const v of ["''","0","-2","2.5"]){run(`S.tables=${v}`);assert.equal(run("check('tables').level"),'error',`mesas=${v}`)}
 run('S.tables=12');assert.equal(run("check('tables')"),null);
 run("S.screen='simular';S.reg.nome=''");assert.equal(run("check('reg.nome')"),null,'só vale no Cadastro');
});

/* ---------- Campanhas: legenda sem artigo e dados do restaurante ---------- */
test('legendas não usam artigo antes do nome',()=>{
 const {run}=novoApp();
 run("S=member();S.reg.nome='Bar do Zé'");
 for(const o of ['atrair','voltar'])for(const tom of ['desc','eleg','fam'])for(let v=0;v<3;v++){
  run(`S.camp.obj='${o}';S.camp.tone='${tom}';S.camp.v=${v}`);
  assert.doesNotMatch(run('caption(contexto())'),/\b(n[ao]|d[ao]|ao|à|[ao]) Bar do Zé/,`${o}/${tom}/${v}`);
 }
});
test('endereço entra na legenda por padrão; horário e descrição são opcionais; salão não leva',()=>{
 const {run}=novoApp();
 run("S=member();S.camp.obj='atrair'");
 let c=run('caption(contexto())');
 assert.match(c,/ Endereço: Rua do Quintal, 30, Vila Jardim\.$/);
 assert.doesNotMatch(c,/Horário:/);
 run("S.camp.info={end:true,hora:true,desc:true}");
 c=run('caption(contexto())');
 assert.match(c,/Almoço caseiro e jantar no quintal\. Endereço: .+\. Horário: 11h às 23h, todos os dias\.$/);
 run("S.camp.info={end:false,hora:false,desc:false}");
 assert.doesNotMatch(run('caption(contexto())'),/Endereço|Horário/);
 run("S.camp.info={end:true};S.camp.obj='salao'");
 assert.doesNotMatch(run('caption(contexto())'),/Endereço/);
 run("S.camp.obj='voltar';S.camp.info=undefined");
 assert.match(run('caption(contexto())'),/Endereço: Rua do Quintal/,'estado antigo sem info usa o padrão');
});
