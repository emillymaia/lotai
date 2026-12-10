/* Lotaí · tela Início */
V.inicio=()=>sec(`<div class="card col" style="width:100%;max-width:460px;margin:0 auto;padding:34px 28px;gap:18px;align-items:stretch;text-align:center">
 <div style="align-self:center">${sticker('store','var(--r)',72)}</div><h1 class="nome" style="font-size:56px">Lot<span class="ai">aí</span></h1><p style="font-size:17px;font-weight:700">O copiloto de IA para encher o seu salão</p><p>Escolha o seu restaurante para entrar</p>
 <button type="button" class="profile" data-a="member" data-v=""><span class="avatar">Q</span><span style="flex:1;text-align:left"><b style="font-size:17px">Quintal da Nina</b><br><span class="small">Brasileira · no Comer Fora há 6 semanas</span></span><span aria-hidden="true" style="font-size:26px;color:var(--r)">›</span></button>
 <div class="or">ou</div><b>Ainda não está no Comer Fora?</b>${btn('Simular os ganhos do meu salão','newsim','','s')}</div>
 <div class="row" style="justify-content:center;gap:22px">${GAINS.map(g=>`<div class="col" style="flex:1 1 200px;max-width:240px;align-items:center;text-align:center;gap:8px">${sticker(g[0],g[1],56)}<b>${g[2]}</b><p class="small">${g[3]}</p></div>`).join('')}</div>`,'cream');
