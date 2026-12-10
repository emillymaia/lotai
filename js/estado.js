/* Lotaí · estado.js
   Estado da demonstração, perfis e localStorage. Nada sai do navegador. */

const KEY='lotai-v1', MKEY=KEY+'-membro', LAST=KEY+'-ultimo';
const copy=o=>JSON.parse(JSON.stringify(o));

function fresh(){const r=CFG.ramos.br;return{profile:'novo',near:0,screen:'simular',ramo:'br',T:r.T,C:r.C,grid:copy(CFG.grid),type:'Sobremesa',slots:[],hist:[],sel:null,rw:{},d2:{},useSim:true,snap:null,N:5,edited:false,text:'',simulated:false,reg:{},tables:20,occ:['Ao ar livre'],photos:{},terms:false,registered:false,checks:{},kit:false,date:'',cycles:[],camps:[],accepted:false,skip:0,last:null,reservouNoCiclo:false,camp:{obj:'atrair',slot:0,tone:'desc',v:0,extra:'',color:'Vermelho',info:{...INFO_PADRAO}}}}

/* Perfil de exemplo: Quintal da Nina, há 6 semanas no programa. */
function member(){const m=fresh();return Object.assign(m,{rw:{brSobremesa:{name:'Pudim'}},d2:{name:'Parmegiana de frango'},profile:'membro',screen:'copiloto',simulated:true,registered:true,terms:true,kit:true,near:3,
 reg:{nome:'Quintal da Nina',end:'Rua do Quintal, 30',bairro:'Vila Jardim',desc:'Almoço caseiro e jantar no quintal'},
 checks:{print:true,test:true,photo:true,confirm:true,apply:true,date:true,cashier:true},date:'2026-10-29',
 cycles:[{n:1,nw:5,ret:0,ch:5,res:60,fee:0,camps:1},{n:2,nw:5,ret:1,ch:6,res:85,fee:0,camps:1},{n:3,nw:3,ret:3,ch:6,res:111,fee:0,camps:0}],
 camps:[{cycle:0,obj:'atrair'},{cycle:1,obj:'atrair'}]})}

/* Estado inválido (sem grade, JSON quebrado, tipos errados) volta ao inicial. */
function valid(s){return !!(s&&typeof s==='object'&&s.grid&&['A','T','J'].every(k=>Array.isArray(s.grid[k])&&s.grid[k].length===7)&&CFG.ramos[s.ramo]&&Array.isArray(s.cycles)&&Array.isArray(s.camps))}
const load=k=>{try{const s=JSON.parse(localStorage.getItem(k));if(valid(s)){const o=Object.assign(fresh(),s);o.N=Math.min(5,Math.max(2,+o.N||5));return o}}catch(e){}return null};

let S=fresh();
try{const last=localStorage.getItem(LAST);S=(last==='membro'?load(MKEY):load(KEY))||fresh();if(!last)S.screen='inicio'}catch(e){S.screen='inicio'}

const save=()=>{try{localStorage.setItem(S.profile==='membro'?MKEY:KEY,JSON.stringify(S));localStorage.setItem(LAST,S.profile)}catch(e){}};
const clearAll=()=>{try{[KEY,MKEY,LAST].forEach(k=>localStorage.removeItem(k))}catch(e){}};
const snapState=()=>copy(Object.fromEntries(KEEP.map(k=>[k,S[k]??null])));
