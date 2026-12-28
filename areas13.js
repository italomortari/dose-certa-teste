;(()=>{
 const direct=new URLSearchParams(location.search).get('painel')==='profissional'
 let pending=direct,owner,seq=0,roles,ready=false
 const picker=document.createElement('section'),network=document.createElement('section')
 byId('moreMenu').querySelector('.hero105').after(picker)
 byId('tab-profissionais').firstElementChild.after(network)
 for(const a of [picker,network])a.className='dc-card areas13'
 function node(p,tag,text,fn){
  const b=document.createElement(tag);b.textContent=text;p.append(b)
  if(fn){b.type='button';b.onclick=fn;b.className='dc-button dc-secondary'}
  return b
 }
 const button=(p,label,fn)=>node(p,'button',label,fn)
 function permitted(){return owner&&owner===member?.id&&(roles?.professional||roles?.demo)}
 window.suggest13=()=>{
  if(!permitted())return
  const f=byId('menuFeedback103');f.dataset.professional='yes';f.click()
 }
 function open(){
  if(!permitted())return
  switchTab('profissionais');window.openPro13()
 }
 function paint(error=false){
  picker.replaceChildren();network.replaceChildren()
  picker.hidden=!owner;network.hidden=!pending&&!direct&&!permitted()&&!error
  if(owner){
   node(picker,'h3','Alternar perfil')
   button(picker,'Pessoal',()=>switchTab('home'))
   if(permitted())button(picker,roles.professional?'Profissional':'Profissional · demonstração',open)
   if(roles?.admin)button(picker,'Administração',()=>byId('menuAdmin102').click())
   if(!roles&&!error)node(picker,'small','Consultando acessos…')
   if(error)button(picker,'Recarregar acessos',sync)
  }
  if(network.hidden)return
  node(network,'h3','Painel profissional')
  if(!owner){
   node(network,'p','Entre com a conta vinculada ao painel. Para testar a demonstração autorizada, use o acesso pessoal.')
   button(network,'Entrar como profissional',()=>openAccountModal('login',true))
   button(network,'Entrar com conta pessoal',()=>openAccountModal('login',false))
  }else if(error)button(network,'Tentar consultar acessos novamente',sync)
  else if(permitted()){
   node(network,'p',roles.professional?'Acompanhe vínculos, agenda e relatórios compartilhados.':'Demonstração com pacientes fictícios. Sugestões chegam à equipe.')
   button(network,'Abrir painel',open).className='dc-button'
   button(network,'Sugerir recurso',window.suggest13)
   const url=new URL('./?painel=profissional',location.href).href
   const copy=button(network,'Copiar link para o computador',async()=>{
    try{await navigator.clipboard.writeText(url);copy.textContent='Link copiado'}
    catch{copy.replaceWith(document.createTextNode(url))}
   })
  }else if(roles)node(network,'p','Esta conta não possui acesso profissional. Consulte Cadastro e plano profissional em Perfil.')
  else node(network,'p','Consultando acessos…')
 }
 function route(){
  if(!ready||!pending)return
  switchTab('profissionais')
  if(!roles||document.querySelector('dialog[open]'))return
  pending=false
  if(permitted())open()
 }
 async function sync(){
  const n=++seq;owner=member?.id;roles=null;paint()
  if(!owner)return
  try{
   const headers=await api('vault22')
   if(n!==seq)return
   const r=await fetch(config.url+'/rest/v1/rpc/self13',{method:'POST',headers,body:JSON.stringify({section:'roles'}),cache:'no-store',signal:AbortSignal.timeout(15000)})
   if(!r.ok)throw Error()
   const data=await r.json()
   if(n!==seq||owner!==member?.id)return
   roles=data;paint();route()
  }catch{if(n===seq)paint(true)}
 }
 window.requestProfessional13=()=>{
  pending=true;ready=true;paint();route()
 }
 const prior=window.paintAccount
 window.paintAccount=function(){prior();if(owner!==member?.id){if(owner)pending=false;sync()}}
 window.addEventListener('online',sync)
 window.addEventListener('load',()=>setTimeout(()=>{ready=true;route()},2200))
 document.addEventListener('close',()=>{if(pending&&roles)route()},true)
 sync()
})()
