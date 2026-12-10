/* Lotaí · arte.js
   Arte 1080×1080 em canvas (drawPost do protótipo). */

function wrap(x,text,px,y,w,lh){let line='';for(const word of text.split(' ')){if(x.measureText(line+word).width>w&&line){x.fillText(line.trim(),px,y);y+=lh;line=''}line+=word+' '}x.fillText(line.trim(),px,y);return y}
function fit(x,text,size,min,w,weight='700',fam='"Barlow Condensed", sans-serif'){let z=size;for(;z>min;z-=4){x.font=`${weight} ${z}px ${fam}`;if(x.measureText(text).width<=w)break}x.font=`${weight} ${z}px ${fam}`;return z}
/* Uma linha só: diminui a fonte e, se ainda não couber, corta com reticências. */
function oneLine(x,text,size,min,w,weight,fam,px,y){fit(x,text,size,min,w,weight,fam);let t=text;while(t.length>1&&x.measureText(t).width>w)t=t.slice(0,-2)+'…';x.fillText(t,px,y)}
const loadImg=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});

let drawTurn=0;
function drawPost(){const el=$('post');if(!el)return;const cv=document.createElement('canvas');cv.width=cv.height=1080;const x=cv.getContext('2d'),ctx=contexto(),o=campOffer(ctx),ip=S.camp.obj==='salao'?[]:infoPost(ctx),info=ip.filter(l=>l.id!=='desc').map(l=>l.arte).join(' · '),up=info?20:0,s=campSlot(),color=COLORS[S.camp.color],extra=blocked(S.camp.extra)?'':S.camp.extra.trim().slice(0,EXTRA),salon=S.camp.obj==='salao',ph=artPhoto(),body='Figtree, sans-serif';
 const turn=++drawTurn;
 Promise.all([loadImg(S.photos.logo),loadImg(ph&&S.photos[ph])]).then(([logo,photo])=>{if(turn!==drawTurn)return;
  x.fillStyle=color;x.fillRect(0,0,1080,1080);
  if(photo){const h=560,k=Math.max(1080/photo.width,h/photo.height),w=photo.width*k,hh=photo.height*k;x.save();x.beginPath();x.rect(0,0,1080,h);x.clip();x.drawImage(photo,(1080-w)/2,(h-hh)/2,w,hh);const g=x.createLinearGradient(0,0,0,280);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,1080,280);x.restore()}
  else{x.fillStyle='rgba(255,255,255,.1)';x.beginPath();x.arc(960,120,330,0,7);x.fill()}
  x.fillStyle='#fff';x.beginPath();x.arc(150,140,75,0,7);x.fill();
  if(logo){x.save();x.beginPath();x.arc(150,140,70,0,7);x.clip();x.drawImage(logo,80,70,140,140);x.restore()}else{x.fillStyle=color;x.textAlign='center';x.font='700 76px "Barlow Condensed", sans-serif';x.fillText(reg('nome').slice(0,1),150,167);x.textAlign='left'}
  x.fillStyle='#fff';fit(x,reg('nome'),46,28,760,'700',body);x.fillText(reg('nome'),260,155);
  const dsc=ip.find(l=>l.id==='desc');if(dsc){x.fillStyle='rgba(255,255,255,.88)';oneLine(x,dsc.arte,30,20,760,'400',body,260,200)}
  const line=(t,y,size,min,w,px=80,weight,fam)=>{fit(x,t,size,min,w,weight,fam);wrap(x,t,px,y,w,size)};
  if(photo){x.fillStyle='#fff';line(o.big,735,S.camp.obj==='atrair'?190:120,64,920);x.fillStyle='#FFE3A3';line(o.sub,825,66,40,920);x.fillStyle='#fff';line(cap(LONG[s.d])+' '+PERNO[s.k],915-up,44,30,920,80,'700',body);if(extra)line(extra,975-up*1.5,38,26,920,80,'400',body)}
  else{x.fillStyle='#fff';line(o.big,salon?390:S.camp.obj==='atrair'?520:450,salon?130:S.camp.obj==='atrair'?260:150,70,920);x.fillStyle='#FFE3A3';line(o.sub,salon?500:S.camp.obj==='atrair'?665:595,84,40,920);x.fillStyle='#fff';
   if(salon){x.fillRect(80,640,320,320);const q=document.createElement('div');if(window.QRCode){new QRCode(q,{text:'Demonstracao LotAi - check-in ficticio',width:280,height:280});const c=q.querySelector('canvas');if(c)x.drawImage(c,100,660,280,280)}else{x.fillStyle='#1F2233';x.font='700 40px Figtree, sans-serif';x.fillText('QR de exemplo',105,815);x.fillStyle='#fff'}x.font='700 46px Figtree, sans-serif';wrap(x,'Aponte a câmera, faça o check-in e ganhe o selo de hoje',440,720,560,58);if(extra)line(extra,945,34,22,560,440,'400',body)}
   else{line(cap(LONG[s.d])+' '+PERNO[s.k],885,46,30,920,80,'700',body);if(extra)line(extra,950,38,26,920,80,'400',body)}}
  if(info){x.fillStyle='#fff';oneLine(x,info,30,20,920,'700',body,80,1010)}
  x.fillStyle='#fff';x.font='400 24px Figtree, sans-serif';x.fillText((salon?'Check-in pelo app':'Peça pelo app')+' · material demonstrativo de protótipo',80,1050);
  el.src=cv.toDataURL('image/png')})}

/* Baixar a arte como PNG. Se o navegador não deixar, vale o clique direito. */
function baixarArte(){const img=$('post'),msg=$('dlMsg');if(!img||!img.src){if(msg)msg.textContent='A arte ainda está sendo gerada. Tente de novo em instantes.';return}
 const a=document.createElement('a');a.href=img.src;a.download='lotai-arte-'+(S.camp.obj)+'.png';document.body.appendChild(a);a.click();a.remove();
 if(msg)msg.textContent='Arte baixada (PNG 1080×1080).'}
