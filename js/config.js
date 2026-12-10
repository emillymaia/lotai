/* Lotaí · config.js
   Constantes e premissas. Todas fictícias: mude aqui, e só aqui. */

const CFG={
 limits:{T:[10,300],C:[2,150],P:[1,150],usual:[0.25,0.40],veryLow:0.15,rewardWarn:0.45},
 fee:99, freeCycles:6, returnRate:0.3, minReturn:0.2, minCheckins:5,
 cycle:{base:3,qr:2,team:2,campaign:2,maxCampaigns:2,accepted:1,idleDrop:1},
 emptyIndex:{V:0.9,M:0.5,C:0.2},
 levels:{mid:10,top:30,topCampaigns:2},
 dayOrders:[0.55,0.5,0.6,0.75,1,0.95,0.85], dayDemand:[0.6,0.65,0.7,0.8,1,1,0.85],
 grid:{A:['M','M','M','M','C','C','C'],T:['V','V','V','V','V','M','M'],J:['F','V','V','M','C','C','F']},
 ramos:{
  br:{label:'Brasileira',sug:[25,60],T:40,C:14,orders:{A:1,T:0.25,J:0.7},demand:{A:0.9,T:0.35,J:0.75},reach:1200,
   ex:{Bebida:[7,3],Sobremesa:[14,5],Entrada:[18,6]},
   quem:'um restaurante de comida brasileira',end:'Rua das Flores, 100',bairro:'Bairro Jardim',desc:'Comida caseira em clima de praça'},
  hb:{label:'Hamburgueria',sug:[30,70],T:45,C:17,orders:{A:0.5,T:0.3,J:1},demand:{A:0.55,T:0.4,J:0.95},reach:1500,
   ex:{Bebida:[7,3],Sobremesa:[16,6],Entrada:[20,7]},
   quem:'uma hamburgueria',end:'Av. Central, 250',bairro:'Bairro Novo',desc:'Hambúrguer na brasa e mesa na calçada'},
  pz:{label:'Pizzaria',sug:[35,80],T:50,C:16,orders:{A:0.3,T:0.2,J:1},demand:{A:0.4,T:0.3,J:1},reach:1400,
   ex:{Bebida:[7,3],Sobremesa:[25,9],Entrada:[22,8]},
   quem:'uma pizzaria',end:'Rua do Forno, 45',bairro:'Vila Exemplo',desc:'Pizza de forno a lenha para dividir'},
  jp:{label:'Japonesa',sug:[50,150],T:70,C:28,orders:{A:0.55,T:0.2,J:1},demand:{A:0.6,T:0.3,J:0.9},reach:900,
   ex:{Bebida:[8,3],Sobremesa:[18,6],Entrada:[28,10]},
   quem:'um restaurante japonês',end:'Alameda das Cerejeiras, 12',bairro:'Jardim Exemplo',desc:'Combinados frescos em salão tranquilo'},
  cf:{label:'Café',sug:[15,50],T:28,C:9,orders:{A:0.8,T:1,J:0.3},demand:{A:0.7,T:0.95,J:0.45},reach:800,
   ex:{Bebida:[7,2],Sobremesa:[9,3],Entrada:[12,4]},
   quem:'um café',end:'Praça do Sol, 8',bairro:'Centro',desc:'Café coado, bolo e mesa sem pressa'}
 },
 cases:{br:['Sabor da Vila','Panela Boa','Casa Jardim'],hb:['Chapa 12','Burger do Porto','Quintal Burger'],pz:['Massa Fina','Dona Redonda','Quatro Cantos'],jp:['Mar e Arroz','Sora','Nuvem Sushi'],cf:['Grão da Rua','Xícara Azul','Pão de Tarde']}
};
const DAYS=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'], LONG=['segunda','terça','quarta','quinta','sexta','sábado','domingo'];
const PER={A:'Almoço',T:'Tarde',J:'Jantar'}, PERNO={A:'no almoço',T:'à tarde',J:'no jantar'}, LV={V:'Vazio',M:'Médio',C:'Cheio',F:'Fechado'};
const STEPS=[['simular','Simular'],['resultado','Resultado'],['cadastro','Cadastro'],['preparo','Preparação'],['copiloto','Copiloto'],['campanhas','Campanhas']];
const MEMBER=[['copiloto','Copiloto'],['campanhas','Campanhas'],['preparo','Preparação do salão']];
const PREP=[
 {t:'Conferir os materiais',icon:'qr',tip:'O QR Code e as orientações chegam pela aba do Comer Fora, antes mesmo do kit físico.',items:[['print','Pegar o QR Code na aba do Comer Fora'],['test','Testar a leitura no celular']]},
 {t:'Preparar o salão',icon:'store',tip:'Display nas mesas e no balcão, na altura dos olhos.',items:[['displays','Posicionar os displays do kit'],['sticker','Fixar o adesivo da equipe'],['photo','Fotografar o ambiente']]},
 {t:'Treinar a equipe',icon:'people',tip:'Acompanhe os materiais que o time do iFood pra Comer Fora enviará para treinar a equipe. Ensaiem uma mesa completa antes do primeiro turno.',items:[['confirm','Confirmar o benefício no app'],['checkin','Pedir o check-in'],['apply','Aplicar a oferta ou o selo'],['remind','Lembrar o cliente de voltar']]},
 {t:'Começar',icon:'clock',tip:'O 2 por 1 entra no caixa como promoção; a recompensa, como brinde.',items:[['date','Definir a data de início'],['cashier','Combinar com o caixa como lançar']]}
];
const TONES={desc:'Descontraído',eleg:'Elegante',fam:'Família'};
const CAPS={
 atrair:{desc:['Bora quebrar a rotina? {Dia} {per}: {oferta}. {nome} te espera, chama alguém e vem!','Sua mesa de {dia} já está esperando. {nome}: {oferta}.','Delivery é bom, mas na mesa sai quentinho da cozinha. {nome}, {dia} {per}: {oferta}.'],
  eleg:['{nome} convida você a uma boa mesa {dia} {per}: {oferta}.','Para conhecer sem pressa: {oferta}. {Dia} {per}, {nome}.','Uma pausa bem servida. {nome}, {dia} {per}: {oferta}.'],
  fam:['Junta o pessoal! {Dia} {per} é dia de {nome}: {oferta}.','Mesa cheia de conversa é com {nome}. {Dia}, {oferta}.','{Dia} é dia de comer junto. {nome}: {oferta}.']},
 salao:{desc:['Já está aqui? Escaneia o QR da mesa e garante o seu selo.','Antes de pedir a conta: faz o check-in e começa o seu cartão.','Esse almoço pode valer um selo. Aponta a câmera para o display!'],
  eleg:['Registre sua visita pelo QR da mesa e comece seu cartão fidelidade.','Sua visita de hoje já pode contar. O QR está à sua mesa.','Um selo a cada visita: faça o check-in quando quiser.'],
  fam:['Quem veio junto? Cada um pode juntar os próprios selos pelo QR da mesa.','Enquanto o prato chega, façam o check-in no QR do display.','Voltem sempre: o selo de hoje já está esperando no QR.']},
 voltar:{desc:['Saudade? {nome} guardou seu cartão: {n} selos e {oferta}.','Falta pouco! Volta {dia} {per} e junta mais um selo para {oferta}.','Quem volta ganha. {nome}: {n} selos valem {oferta}.'],
  eleg:['{nome} tem o prazer de receber você de novo: {n} visitas valem {oferta}.','Sua próxima visita conta: {oferta} ao completar o cartão. {nome} espera por você.','{nome} reserva um lugar para você {dia} {per}. Cada visita avança no cartão até {oferta}.'],
  fam:['A família gostou? Voltem {dia}: cada visita soma até {oferta}.','{nome} recompensa quem volta: {n} selos e {oferta}.','Marquem a próxima: {dia} {per}, mais um selo rumo a {oferta}.']}
};
const COLORS={Vermelho:'#C92C30',Vinho:'#8E1D17',Roxo:'#6B4E86',Verde:'#23693F'};
const TYPES={Bebida:['uma bebida','Ex.: suco de laranja'],Sobremesa:['uma sobremesa','Ex.: pudim'],Entrada:['uma entrada','Ex.: porção de pastel'],'Prato principal':['um prato principal','Ex.: prato do dia']};
const PATHS={store:'<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6z"/><path d="M10 20v-5h4v5"/>',gift:'<path d="M4 11h16v9H4z"/><path d="M3 7h18v4H3z"/><path d="M12 7v13"/><path d="M12 7C7 7 7 2 12 7c5-5 5 0 0 0"/>',people:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-8 12-8 12 0"/><path d="M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6"/>',plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4"/>',tag:'<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1"/>',spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
const GAINS=[['store','var(--r)','Mais movimento no salão','Seu restaurante aparece para quem procura onde comer, sem investir em mídia'],['gift','var(--pu)','Cliente que volta','O cartão fidelidade transforma a visita avulsa em hábito'],['people','#A44F77','Sua carteira de clientes','Saiba quem vem, com que frequência, e fale com cada um pelo CRM'],['spark','var(--r)','Reputação','Avaliações depois da visita fortalecem sua nota no app']];
const SALON=[['art','Arte de mesa com QR posicionada'],['displays','Displays do kit nas mesas e no balcão'],['sticker','Adesivo da equipe fixado'],['checkin','Equipe convida a fazer check-in']];
const EXTRA=40;
/* Dados do restaurante que podem entrar no post (padrão: só o endereço). */
const INFO={end:'Endereço',hora:'Horário',desc:'Descrição'};
const INFO_PADRAO={end:true,hora:false,desc:false};
/* Dados do restaurante obrigatórios no Cadastro. */
const REG_OBRIG={'reg.nome':'o nome do restaurante','reg.end':'o endereço','reg.bairro':'o bairro','reg.hora':'o horário de funcionamento','reg.desc':'uma descrição curta'};
/* Campos guardados pelo modo de teste (Voltar / Apagar teste). */
const KEEP=['cycles','camps','checks','accepted','skip','last','kit','slots','near','sel','reservouNoCiclo'];
