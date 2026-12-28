'use strict';
const ios128=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const install128=ios128&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
const decode128=key=>Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-key.length%4)%4)),c=>c.charCodeAt(0));
async function visitor128(mode,sub){
 const r=await fetch(config.url+'/rest/v1/rpc/dc_visitor128',{method:'POST',headers:{apikey:config.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({mode,device:sub?{...sub.toJSON(),topics129:stored('dc89.public')||{}}:{}}),signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('Serviço indisponível.')
 return r.json()
}
async function alerts128(){
 if(byId('alerts128'))return
 const d=document.createElement('dialog');d.className='dc-sheet';d.id='alerts128';d.setAttribute('aria-label','Notificações')
 d.innerHTML='<div class="dc-card"><div class="dc-sheet-head"><h2>Notificações</h2><button aria-label="Fechar">×</button></div><p role="status"></p><div class="controls128"></div><h3>Comunicados públicos</h3><div class="public128">Carregando…</div></div>'
 document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()
 const msg=d.querySelector('p'),box=d.querySelector('.controls128'),news=d.querySelector('.public128'),uid=member?.id
 const line=(t,parent=box,tag='p')=>{let e=document.createElement(tag);e.textContent=t;parent.append(e);return e}
 const available=!install128&&window.Notification&&navigator.serviceWorker&&window.PushManager
 const denied='Permissão bloqueada. '+(ios128?'Abra Ajustes → Notificações → Dose Certa e permita avisos.':'Abra as configurações do site no navegador e permita notificações.')
 msg.textContent=install128?'No iPhone com iOS 16.4 ou posterior, abra o link no Safari. Toque em Compartilhar → Adicionar à Tela de Início. Abra pelo ícone e volte a Perfil → Notificações neste aparelho.':!available?'Este navegador não oferece notificações. Use o app instalado e verifique a versão do sistema.':Notification.permission==='denied'?denied:'Escolha os avisos que deseja receber neste aparelho.'
 try{
  const reg=available?await Promise.race([navigator.serviceWorker.ready,new Promise(resolve=>setTimeout(resolve,4500))]):null
  if(reg){
   const test=line('Testar neste aparelho',box,'button');test.className='dc-button dc-secondary'
   test.onclick=async()=>{
    test.disabled=true
    try{
     if(Notification.permission!=='granted'){msg.textContent=Notification.permission==='denied'?denied:'Ative uma categoria de avisos primeiro.';return}
     await reg.showNotification('Dose Certa',{body:'Teste local de notificações.',tag:'dc-local-test'})
     msg.textContent='Teste local solicitado. Ele verifica a exibição no aparelho, sem testar a entrega pelo servidor.'
    }catch{msg.textContent='Confira a permissão de notificações do aparelho.'}
    finally{test.disabled=false}
   }
  }
  let sub=await reg?.pushManager.getSubscription().catch(()=>null)
  const info=await visitor128('check',sub)
  if(!d.open)return
  news.replaceChildren()
  for(const n of info.news){line(new Date(n.sent).toLocaleDateString('pt-BR'),news,'small');line(n.body.replace(/^\[Público\] /,''),news)}
  if(!info.news.length)line('Nenhum comunicado público enviado.',news)
  if(!reg){if(available)line('Reabra o app para concluir a instalação.');return}
  function toggle(name,on,save){
   const b=line('',box,'button');b.className='dc-button dc-secondary'
   const paint=()=>{b.textContent=(on?'Desativar ':'Ativar ')+name};paint()
   b.onclick=async()=>{
    box.inert=true
    try{
     if(!on){
      if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted'){msg.textContent=denied;return}
      sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode128(info.key)})
     }
     if(!d.open||!sub)throw Error()
     const state=await save(!on,sub)
     if(state===on)throw Error()
     on=state;paint();msg.textContent=on?'Ativado neste aparelho.':'Desativado neste aparelho.'
    }catch{msg.textContent='Não foi possível confirmar a alteração. Confira a permissão e a internet e tente de novo.'}
    finally{box.inert=false}
   }
  }
  line('Comunicados públicos continuam após sair da conta. Você pode desligá-los aqui.')
  line('Escolha quais avisos públicos receber neste aparelho, inclusive sem login.')
  const topics=stored('dc89.public')||{}
  for(const name of ['version','news']){
   const l=line(notify89.labels[name],box,'label'),c=line('',l,'input')
   l.style.cssText='display:flex;justify-content:space-between;padding:8px 0'
   c.type='checkbox';c.checked=topics[name]!==false
   c.onchange=async()=>{
    box.inert=true
    const next={...topics,[name]:c.checked}
    try{
     persist('dc89.public',next)
     if(info.enabled&&sub&&!(await visitor128('on',sub)).enabled)throw Error()
     Object.assign(topics,next)
     msg.textContent='Preferência pública salva.'
    }catch{c.checked=!c.checked;msg.textContent='Não foi possível confirmar a alteração.';persist('dc89.public',topics)}
    finally{box.inert=false}
   }
  }
  toggle('comunicados públicos',info.enabled,async(on,s)=>info.enabled=(await visitor128(on?'on':'off',s)).enabled)
  if(uid&&uid===member?.id){
   const social=(op,s)=>{if(member?.id!==uid)throw Error();return api('social112',{payload:{op,sub:s?.toJSON()}})}
   try{
    const state=await social('status',sub)
    line('O Feed avisa sobre novos seguidores, respostas, curtidas e menções durante a sessão.')
    toggle('avisos do Feed',state.on,async(on,s)=>(await social(on?'on':'off',s)).on)
   }catch{line('Reabra as notificações do aparelho para tentar novamente.')}
   if(entitled()){const b=line('Configurar lembretes da agenda',box,'button');b.className='dc-button dc-secondary';b.onclick=()=>{d.close();switchTab('lembretes')}}
  }
 }catch{news.textContent='Não foi possível carregar. Confira sua conexão e tente novamente.'}
}
;(()=>{
 const a=document.createElement('button');a.className='dc-button dc-secondary';a.id='shortcut128';a.onclick=alerts128
 a.textContent=install128?'Como ativar avisos no iPhone':'Notificações neste aparelho'
 byId('homeAccess').after(a)
 navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.kind==='avisos128'&&!document.querySelector('dialog[open]'))alerts128()})
 if(location.hash==='#avisos128'){history.replaceState({},'',location.pathname);alerts128()}
 const css=document.createElement('style')
 css.textContent=`
 #tab-feed .head17 button[data-do=back110]{flex:0 0 auto;width:auto;max-width:none;white-space:nowrap;overflow-wrap:normal;display:inline-flex;align-items:center;padding:8px 14px;border-radius:24px}
 #tab-feed .head17 button:not([data-do=back110]){position:relative;flex:0 0 36px;width:36px;height:36px;display:grid;place-items:center;padding:0;overflow:visible}
 #tab-feed .head17 svg{width:21px;height:21px;flex:none}
 #tab-feed .head17 .unread111{position:absolute;top:-6px;right:-5px;font-size:10px;border:2px solid white;line-height:16px;border-radius:15px;min-width:20px;padding:0 4px}
 #pharma128 summary{font-weight:700;color:#6830a8;padding:12px 0;cursor:pointer}
 #pharma128 details{border-top:1px solid #9567b32b;padding-bottom:5px}
 .controls128,.public128{display:grid;gap:10px;overflow-wrap:anywhere}
 .public128 small{margin-top:10px;color:#70439c;font-weight:700}
 #king{position:relative}
 #king .king-pose[data-pose="0"]{background-image:url('./v21-king-poses.webp');background-size:280% auto;background-position:49% 46%;clip-path:polygon(14% 0%,95% 0%,95% 42%,88% 49%,98% 91%,91% 99%,77% 92%,69% 98%,54% 92%,39% 99%,3% 81%,4% 63%,20% 57%);transform:scaleX(-1)}
 #king[data-theme="4"]:after,#king[data-theme="5"]:after,#king[data-theme="6"]:after,#king[data-theme="7"]:after{content:"🏆";position:absolute;right:0;top:0;background:#fff4d3;border:2px solid white;border-radius:50%;font-size:20px;line-height:34px;width:38px;box-shadow:0 4px 10px #24124240}
 #king[data-theme="5"]:after{content:"🥗"}#king[data-theme="6"]:after{content:"📅"}#king[data-theme="7"]:after{content:"💧"}
 #king:is([data-theme="5"],[data-theme="6"],[data-theme="7"]) .king-pose{transform:scaleX(-1) rotate(-5deg)}
 #notes128{min-height:100px;width:100%;border:1px solid #ddd4ec;border-radius:15px;padding:12px;font-size:14px}
 #reminderList .dc-profile{overflow-wrap:anywhere}
 #reminderList details{white-space:pre-wrap;margin:8px 0;font-size:14px}
 #reminderList summary{font-weight:700;color:#6830a8}
 .plate128{padding:12px;border-radius:16px;background:#9763df12;font-size:13px}
 .plate128 summary{font-weight:700;color:#6830a8;cursor:pointer}
 .plate128 canvas{width:100%;border-radius:12px;cursor:crosshair;margin:6px 0}
 .plate128 input{max-width:100%}
 `
 document.head.append(css)
})()
function plate128(form){
 const d=document.createElement('details');d.className='plate128'
 d.innerHTML=`<summary>Estimar porção pela foto · experimental</summary>
 <p>Fotografe de cima com o prato inteiro à vista. A foto fica neste aparelho e é descartada ao fechar.</p>
 <label>Foto do prato<input type="file" accept="image/*"></label>
 <label>Diâmetro real do prato (cm)<input inputmode="decimal" placeholder="Meça de borda a borda"></label>
 <label>Altura média da comida (cm)<input inputmode="decimal" placeholder="Estime a espessura da porção"></label>
 <p role="status"></p><canvas hidden></canvas>
 <button type="button" class="dc-button dc-secondary">Desfazer ponto</button>
 <output></output><button type="button" class="dc-button" hidden>Usar na descrição</button>
 <p>Volume aproximado pela área marcada e altura informada. A inclinação da foto e o relevo alteram o resultado. A imagem sozinha não determina peso nem calorias.</p>`
 form.querySelector('.inputs114').before(d)
 const [file,diam,height]=d.querySelectorAll('input'),[undo,apply]=d.querySelectorAll('button'),out=d.querySelector('output'),msg=d.querySelector('[role=status]'),canvas=d.querySelector('canvas'),ctx=canvas.getContext('2d')
 let points=[],photo,volume
 const number=i=>Number(i.value.trim().replace(',','.'))
 function draw(){
  apply.hidden=true;out.textContent='';volume=null
  if(!photo)return
  ctx.drawImage(photo,0,0,canvas.width,canvas.height)
  const n=points.length
  msg.textContent=n<2?'Toque em duas bordas opostas do prato, passando pelo centro.':'Toque em volta da comida, em ordem, para traçar o contorno. Use pelo menos três pontos.'
  for(const [i,group] of [points.slice(0,2),points.slice(2)].entries()){
   ctx.beginPath();ctx.lineWidth=4;ctx.strokeStyle=i?'#ffd047':'#7021d2'
   for(const [x,y] of group)ctx.lineTo(x,y)
   if(i){ctx.closePath();ctx.fillStyle='#ffcd383d';ctx.fill()}
   ctx.stroke()
   for(const [x,y] of group){ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle=ctx.strokeStyle;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle=i?'#ffd047':'#7021d2'}
  }
  if(n<5)return
  const [[x,y],[u,v],...polygon]=points,px=Math.hypot(x-u,y-v),cm=number(diam),h=number(height)
  const area=Math.abs(polygon.reduce((a,[x,y],i)=>{const [u,v]=polygon[(i+1)%polygon.length];return a+x*v-y*u},0))/2
  if(px<canvas.width*.15||area<1||area>Math.PI*px*px/4||polygon.some(([a,b])=>Math.hypot(a-(x+u)/2,b-(y+v)/2)>px*.54)){out.textContent='Confira as bordas do prato e o contorno da porção.';return}
  if(!(cm>=5&&cm<=60&&h>0&&h<=20)){out.textContent='Confira o diâmetro e a altura em centímetros.';return}
  volume=Math.round(area*(cm/px)**2*h)
  if(volume<1)return
  out.textContent='Volume estimado · cerca de '+volume+' mL';apply.hidden=false
 }
 file.onchange=async()=>{
  photo=null;points=[];canvas.hidden=true;draw();msg.textContent=''
  const f=file.files[0];if(!f)return
  if(f.size>15*1024*1024){msg.textContent='Escolha uma foto de até 15 MB.';return}
  const url=URL.createObjectURL(f)
  try{const img=new Image();img.src=url;await img.decode();if(file.files[0]!==f)return
   photo=img;const scale=Math.min(1000/img.width,1800/img.height);canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.hidden=false;draw()
  }catch{msg.textContent='Use uma foto em JPEG ou PNG.'}finally{URL.revokeObjectURL(url)}
 }
 canvas.onclick=e=>{const r=canvas.getBoundingClientRect();points.push([(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]);draw()}
 const reset=document.createElement('button');reset.type='button';reset.className='dc-button dc-secondary';reset.textContent='Refazer contorno';undo.after(reset)
 reset.onclick=()=>{points=points.slice(0,2);draw()}
 undo.onclick=()=>{points.pop();draw()};diam.oninput=height.oninput=draw
 apply.onclick=()=>{const food=form.elements.food;if(!volume||!food.value.trim()){msg.textContent='Descreva primeiro o alimento.';return}
 const value=food.value.replace(/ · ≈ \d+ mL$/,'')+' · ≈ '+volume+' mL'
 if(value.length>food.maxLength){msg.textContent='Encurte a descrição para incluir a estimativa.';return}
 food.value=value;d.open=false;food.focus()}
}
