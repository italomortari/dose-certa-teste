;(()=>{
 const menu=byId('moreMenu'),footer=byId('bottom105')
 const el=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
 const button=(parent,label,fn)=>{const b=el(parent,'button',label);b.type='button';b.onclick=fn;return b}
 function modal(name){
  const d=el(document.body,'dialog');d.className='dc-sheet profile129'
  const card=el(d,'section');card.className='dc-card'
  const h=el(card,'header');h.className='dc-sheet-head';el(h,'h2',name)
  button(h,'×',()=>d.close()).setAttribute('aria-label','Fechar')
  d.onclose=()=>d.remove();d.setAttribute('aria-label',name);d.showModal()
  return card
 }
 const group=(label,open=false)=>{
  const d=el(menu,'details');d.className='dc-menu-group group129';d.open=open
  el(d,'summary',label);return d
 }
 const add=(p,label,fn,auth=false)=>{
  const b=button(p,label,fn);b.className='dc-menu-row'
  if(auth)b.dataset.private129='yes'
  return b
 }
 const click=id=>()=>byId(id).click()
 const [follow,explore,help]=menu.querySelectorAll(':scope > details:not(#backups124)')
 const mine=group('Minha conta',true)
 mine.append(byId('menuAdmin102'))
 add(mine,'Dados pessoais',()=>{
  if(entitled())return openAccountModal('edit',false)
  const a=modal('Dados pessoais');el(a,'b',member.name);el(a,'p',member.email)
 },true)
 add(mine,'Meu perfil na comunidade',()=>social17.mine(false),true)
 add(mine,'Minha assinatura',()=>openProModal(isBusiness()))

 add(mine,'Cadastro e plano profissional',()=>isBusiness()?handleHomeAccount():openProModal(true))
 mine.append(byId('care120'))
 const pref=group('Preferências')
 add(pref,'Aparência e personalização do início',click('edit123'))
 add(pref,'Notificações',click('bell123'))
 add(pref,'Avisos neste aparelho',alerts128)
 const unit=()=> 'dc11.unit.'+(member?.id||'guest')
 window.weight129=kg=>stored(unit())==='lb'?fmt14(kg*2.20462262185)+' lb':fmt14(kg)+' kg'
 add(pref,'Unidades de medida',()=>{
  const a=modal('Unidades de medida')
  el(a,'p','Escolha a unidade de peso no Início. O Diário e os relatórios mantêm kg e cm. As unidades dos medicamentos permanecem como foram registradas.')
  for(const [v,l] of [['kg','Quilogramas (kg)'],['lb','Libras (lb)']]){
   const label=el(a,'label',l),c=el(label,'input');c.type='radio';c.name='unit';c.checked=(stored(unit())||'kg')===v
   c.onchange=()=>{persist(unit(),v);hub123.paint()}
  }
 })
 add(pref,'Privacidade do perfil',()=>entitled()?social17.mine(true):social17.mine(false),true)
 const data=group('Meus dados')
 data.append(byId('backups124'),byId('backupFreq125'))
 add(data,'Restaurar backup em arquivo',()=>{if(requirePro())vault22.portable()},true)
 add(data,'Exportar informações',()=>{
  const a=modal('Exportar informações')
  el(a,'p','Baixe uma cópia dos seus dados de conta e preferências locais. Guarde o arquivo em local privado. Para levar o Diário a outro aparelho, use o backup protegido.')
  el(a,'p','A exportação ampliada inclui publicações, mensagens de suporte e registros locais de saúde em JSON sem senha. Use um aparelho privado. Para a galeria local, use o backup protegido.')
  button(a,'Exportar conta, publicações e registros',()=>{a.closest('dialog').close();window.security129('export')}).className='dc-button'
  button(a,'Baixar resumo da conta',()=>{
   const u=URL.createObjectURL(new Blob([JSON.stringify({nome:member.name,email:member.email,tipo:member.kind,inicio:stored('dc123.settings.'+member.id),avisos:stored('dc89.notify.'+member.id),biblioteca:stored('dc89.cdc.'+member.id),peso:stored(unit())||'kg'},null,2)],{type:'application/json'}))
   const link=document.createElement('a');link.href=u;link.download='dose-certa-conta.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000)
  }).className='dc-button'
  if(entitled())button(a,'Exportar Diário protegido',()=>{a.closest('dialog').close();vault22.portable()}).className='dc-button dc-secondary'
 },true)
 add(data,'Dispositivos conectados',click('devices104'),true)
 const support=group('Suporte')
 support.append(byId('guide125'))
 add(support,'Perguntas frequentes',()=>{
  const a=modal('Perguntas frequentes')
  for(const [q,r] of [...rows.filter(x=>x.kind==='FAQ').map(x=>[x.title,x.body]),
   ['Onde ativo as notificações?','Em Perfil → Preferências → Avisos neste aparelho. Ative os canais desejados e toque em Testar neste aparelho.'],
   ['Como trocar de aparelho?','Em Meus dados, faça um backup em arquivo. Entre na mesma conta PRO no outro aparelho e escolha Restaurar backup.'],
   ['Como deixar meu perfil privado?','Abra Preferências → Privacidade do perfil. Marque Conta privada e salve.'],
   ['Como consultar a minha medida?','Abra Medidor → Minha Dose para consultar a medida que você registrou após confirmação profissional.']]){
   const d=el(a,'details');el(d,'summary',q);el(d,'p',r)
  }
 })
 for(const [l,t] of [['Ajuda e minhas mensagens','Dúvida'],['Reportar problema','Problema'],['Enviar sugestão','Sugestão']])add(support,l,()=>{byId('menuFeedback103').dataset.topic=t;byId('menuFeedback103').click()},true)
 add(support,'Comunicados',()=>member?hub123.openFilter('Comunicados'):alerts128())
 support.append(byId('new125'))
 const sec=group('Segurança')
 for(const [l,m] of [['Alterar senha','password'],['Autenticação em duas etapas','factor'],['Encerrar outras sessões','sessions'],['Excluir conta','delete']])add(sec,l,()=>window.security129(m),true)
 const info=group('Sobre o Dose Certa')
 for(const t of ['Termos de uso','Política de privacidade','Histórico de versões'])add(info,t,()=>window.about129(t))
 el(info,'small','Versão 1.2.9')
 follow.firstElementChild.after(byId('week125'))
 support.append(...help.querySelectorAll('button'));help.remove()
 support.before(follow,explore)
 menu.append(footer)
 for(const n of [byId('settings105'),byId('menuAccount'),byId('personal122'),byId('edit123'),menu.querySelector('[onclick="alerts128()"]'),menu.querySelector('.start125')])if(n)n.style.setProperty('display','none','important')
 const reported=new Set()
 async function report(kind){
  const id=member?.id,tag=id+kind+day15()
  if(!id||!remote||reported.has(tag)||stored('dc11.diagnostics.'+id)!==true)return
  reported.add(tag)
  try{
   const headers=await api('vault22')
   if(id!==member?.id||stored('dc11.diagnostics.'+id)!==true)return
   await fetch(config.url+'/rest/v1/rpc/board129',{method:'POST',headers,body:JSON.stringify({op:'error',q:{kind}}),signal:AbortSignal.timeout(7000)})
  }catch{}
 }
 window.addEventListener('error',e=>{if(e instanceof ErrorEvent)report('interface')})
 window.addEventListener('unhandledrejection',e=>report(e.reason?.name==='QuotaExceededError'?'armazenamento':'interface'))
 add(pref,'Diagnóstico opcional',()=>{
  const key='dc11.diagnostics.'+member.id,a=modal('Diagnóstico opcional')
  el(a,'p','Se ativar, o servidor registra sua conta, o dia e a categoria de falha. O painel mostra apenas totais dos últimos sete dias. Não enviamos textos de erro, campos ou exames. Desativar interrompe os próximos envios.')
  const c=el(el(a,'label','Compartilhar falhas técnicas'),'input');c.type='checkbox';c.checked=stored(key)===true;c.onchange=()=>persist(key,c.checked)
 },true)
 const banners=el(byId('tab-home'),'div');byId('homeAccess').before(banners)
 const articles=el(byId('tab-guia'),'div');byId('library89').after(articles)
 let rows=[],stamp=0,epoch=0,who
 function show(){
  rows=rows.filter(x=>!x.ends||Date.parse(x.ends)>Date.now())
  banners.replaceChildren();articles.replaceChildren()
  for(const x of rows){
   if(!['CDC','Manutenção','Banner'].includes(x.kind))continue
   const card=el(x.kind==='CDC'?articles:banners,'article');card.className='dc-card entry11'
   el(card,'small',x.kind+' · '+new Date(x.starts).toLocaleDateString('pt-BR'));el(card,'h3',x.title);el(card,'p',x.body)
   if(x.kind==='CDC'&&/^https:\/\//.test(x.source)){const a=el(card,'a','Consultar fonte ↗');a.href=x.source;a.target='_blank';a.rel='noopener noreferrer';a.className='dc-source'}
  }
  banners.hidden=!banners.childElementCount;articles.hidden=!articles.childElementCount
  match();hub123.paint()
 }
 window.boardNotices129=()=>rows.filter(x=>x.kind==='Aviso')
 window.boardRead129=x=>{const a=modal(x.title);el(a,'p',x.body);persist('dc11.seen.'+(member?.id||'guest'),[...new Set([...(stored('dc11.seen.'+(member?.id||'guest'))||[]),x.id])].slice(-100));hub123.paint()}
 const search=byId('library89')
 function match(){
  const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  for(const a of articles.children)a.hidden=!norm(search.querySelector('input').value).trim().split(/\s+/).every(term=>norm(a.textContent).includes(term))
 }
 search.addEventListener('input',match)
 const previous=window.switchTab
 window.switchTab=function(tab){
  const name={feed:'Comunidade',profissionais:'Rede',papo:'Papo Reto'}[tab]
  const pause=name&&rows.find(x=>(x.kind==='Manutenção'||x.kind==='Pausa'&&x.title===name)&&Date.parse(x.ends)>Date.now())
  if(pause){el(modal('Em manutenção'),'p',pause.body);return}
  return previous(tab)
 }
 async function sync(){
  const id=member?.id||'guest'
  if(who!==id){
   who=id;stamp=0;epoch++;rows=[];show()
   document.querySelectorAll('.profile129[open]').forEach(d=>d.close())
   menu.querySelectorAll('[data-private129]').forEach(b=>b.hidden=!member)
   sec.hidden=data.hidden=!member
  }
  if(!remote||document.hidden||Date.now()-stamp<55000)return
  stamp=Date.now();const n=++epoch
  try{
   const headers=member?await api('vault22'):{apikey:config.publishableKey,'Content-Type':'application/json'}
   const r=await fetch(config.url+'/rest/v1/rpc/board129',{method:'POST',headers,body:'{"op":"read"}',cache:'no-store',signal:AbortSignal.timeout(9000)})
   if(!r.ok)throw Error()
   const list=await r.json();if(n===epoch&&Array.isArray(list)){rows=list;show()}
  }catch{if(n===epoch){show();report('conexao')}}
 }
 const old=window.paintAccount
 window.paintAccount=function(){old();sync()}
 document.addEventListener('visibilitychange',sync);setInterval(sync,60000);sync()
})()
