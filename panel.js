;(()=>{
 const icon105=path=>'<svg class="icon105" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
 byId('menuLogoutBtn').insertAdjacentHTML('afterbegin',icon105('M9 4H4v16h5 M9 12h12m-4-4 4 4-4 4'))
 const icons105=['M3 4h18v16H3z M7 15v-3m5 3V8m5 7v-5','M3 9v6h4l13 4V5L7 9z M7 9v6l2 5h3l-1-4','M4 4h16v13H9l-5 4z M9 9h6m-6 4h3','M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M9 12l2 2 4-5','M5 3h10l4 4v14H5z M9 11h6m-6 4h6']
 const setupIcons105=()=>Array.from(byId('settings105').children).forEach((b,i)=>b.insertAdjacentHTML('afterbegin',icon105(icons105[i])))
 if(!remote)return
 const el=(tag,parent,text,cls)=>{
  const n=document.createElement(tag)
  if(text!=null)n.textContent=text
  if(cls)n.className=cls
  parent.append(n)
  return n
 }
 el('style',document.head,`
 #panel102{margin:auto;padding:0;background:#f6f3fa;width:min(96vw,620px);max-height:92dvh;border:none;border-radius:24px;color:#25163f;font:14px/1.55 Poppins,sans-serif;overflow:auto;overscroll-behavior:contain}
 #panel102::backdrop{background:#211335aa}
 #panel102 *{box-sizing:border-box;overflow-wrap:anywhere}
 #panel102 header{position:sticky;top:0;background:white;z-index:2;padding:14px 16px 10px;border-bottom:1px solid #eee8f6}
 #panel102 h2{margin:0;font-size:19px;font-weight:800}
 #panel102 h3{font-size:16px;font-weight:700;margin:0}
 #panel102 article{background:white;border:1px solid #eee7f6;padding:15px;border-radius:17px;margin:0 0 10px}
 #panel102 section{padding:12px}
 #panel102 p{margin:5px 0;color:#564969;white-space:pre-line}
 #panel102 button,#panel102 input,#panel102 textarea,#panel102 select{font:inherit;color:inherit;border:1px solid #e6dcef;border-radius:12px;background:white;min-height:42px;padding:8px 11px;max-width:100%}
 #panel102 button{background:#f3eefb;color:#662ba1;border:0;font-size:13px;font-weight:700;cursor:pointer}
 #panel102 button.primary{background:#6930a6;color:white}
 #panel102 button.danger{color:#9c2645;background:#fff0f3}
 #panel102 input:not([type=checkbox]),#panel102 textarea,#panel102 select{width:100%;margin:6px 0 10px}
 #panel102 input[type=checkbox]{vertical-align:middle;margin-right:8px}
 #panel102 .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between}
 #panel102 nav{display:flex;gap:5px;flex-wrap:wrap;margin-top:8px}
 #panel102 nav button{flex:auto;min-height:36px;padding:6px 9px}
 #panel102 .stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
 #panel102 .stats article{margin:0;font-size:12px;padding:11px}
 #panel102 .stats b{display:block;font-size:23px;color:#6930a6}
 #panel102 [role=status]:not(:empty){margin-top:8px;color:#653095;font-weight:600}
 #panel102 img{max-height:300px;width:100%;object-fit:contain}
 #panel102 summary{cursor:pointer;color:#6930a6;font-weight:bold}
 #panel102 small{display:block;color:#675978;margin:6px 0}
 #devices104[hidden],#menuFeedback103[hidden],#menuAdmin102[hidden],#menuNews102[hidden],#homeNews102[hidden]{display:none!important}
 `)
 const dlg=el('dialog',document.body);dlg.id='panel102';dlg.setAttribute('aria-label','Dose Certa')
 const head=el('header',dlg),top=el('div',head,null,'row'),title=el('h2',top)
 const nav=el('nav',head),msg=el('div',head),body=el('section',dlg)
 msg.setAttribute('role','status')
 let desktop12=new URLSearchParams(location.search).get('painel')==='admin'
 let resume12=null
 let uid,epoch=0,token,timer,tab,page,search,info,locked=false
 const btn=(p,t,fn,c='')=>{
  const b=el('button',p,t,c);b.type='button';b.onclick=()=>run(fn);return b
 }
 const close=btn(top,'×',()=>{});close.setAttribute('aria-label','Fechar');close.onclick=()=>dlg.close()
 const menu=(id,label,fn)=>{
  const b=btn(byId('settings105')||byId('menuLogoutBtn').parentNode,label,fn,'dc-button dc-secondary')
  b.id=id;b.hidden=true;return b
 }
 const admin=menu('menuAdmin102','Administração',()=>open(true))
 const news=menu('menuNews102','Comunicados',()=>open(false))
 const feedback=menu('menuFeedback103','Ajuda e feedback',async()=>{
  title.textContent='Ajuda e feedback';dlg.showModal();await tickets(false,0)
 })
 const pref=()=> 'dc.usage103.'+uid
 let marked=''
 async function track(){
  if(!uid||document.hidden||stored(pref())!==true)return
  const key=uid+new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})
  if(marked===key)return
  await rpc('activity');marked=key
 }
 document.addEventListener('visibilitychange',()=>track().catch(()=>{}))
 async function tickets(owner,p){
  msg.textContent='Carregando…'
  const professional=!owner&&feedback.dataset.professional==='yes'
  delete feedback.dataset.professional
  const prefix=professional?'[Recurso profissional] ':''
  const entries=await rpc(owner?'inbox':'mine',{page:p})
  msg.textContent='';body.replaceChildren();dlg.scrollTop=0
  if(!owner){
   const a=card(professional?'Sugira um recurso profissional':'Fale com a equipe')
   line(a,'Só você e a administração podem ler esta conversa. Evite senhas, contatos e informações de saúde.')
   const submit=form(a,'Enviar mensagem',async()=>{
    const body=t.value.trim()
    if(body.length<5)throw Error('Descreva o assunto com pelo menos cinco caracteres.')
    await rpc('feedback',{topic:s.value,body:prefix+body});t.value=''
    await tickets(false,0);msg.textContent='Mensagem enviada. Consulte a resposta aqui.'
   })
   const f=a.lastChild,s=el('select',f);s.setAttribute('aria-label','Assunto')
   for(const type of ['Problema','Sugestão','Dúvida'])el('option',s,type)
   s.value=feedback.dataset.topic||'Dúvida';delete feedback.dataset.topic
   const t=input(f,'Mensagem','textarea');t.rows=4;t.minLength=5;t.maxLength=800
   t.placeholder='O que aconteceu? Em qual tela?'
   if(professional){
    s.value='Sugestão';s.disabled=true;t.maxLength=800-prefix.length
    line(a,'Qual tarefa você gostaria de facilitar? Descreva o recurso e o benefício para o seu trabalho. Não inclua dados de pacientes.')
    t.placeholder='Exemplo — Filtrar a agenda pela modalidade da consulta.'
   }
   el('small',f,'Até '+t.maxLength+' caracteres • 5 mensagens por dia');submit()
   const b=card('Privacidade e uso')
   line(b,'Para medir o uso, podemos registrar no servidor a data em que você abre o app com sua conta. O painel exibe totais. A participação é opcional neste aparelho.')
   const on=stored(pref())===true
   btn(b,on?'Desativar e apagar datas':'Participar das estatísticas',async()=>{
    if(on){persist(pref(),false);marked='';await rpc('optout')}
    else{await rpc('activity');persist(pref(),true)}
    await tickets(false,p)
   })
   el('small',b,'A análise considera os últimos 30 dias. Se ativar em mais de um aparelho, desative em cada um para interromper novos registros.')
   el('h3',body,'Minhas mensagens')
  }else line(body,'Pendências primeiro. A resposta fica disponível na área de ajuda da pessoa.')
  if(!entries.length)line(body,'Nenhuma mensagem por aqui.')
  for(const x of entries.slice(0,15)){
   const a=card(x.topic+' · '+({open:'Recebida',progress:'Em análise',done:'Resolvida'})[x.state])
   el('small',a,date(x.created)+' · #'+x.id.slice(0,6));line(a,x.body)
   if(x.reply){el('b',a,'Resposta • '+date(x.updated));line(a,x.reply)}
   if(owner){
    const cat=choose(a,'Classificação',['Problema','Sugestão','Dúvida']);cat.value=x.topic
    btn(a,'Salvar classificação',async()=>{await board('classify',{id:x.id,stamp:x.updated,topic:cat.value});await tickets(true,p)})
    const log=el('div',a)
    btn(a,'Histórico de atendimento',async()=>{const rows=await board('history',{id:x.id});log.replaceChildren();line(log,'Recebida em '+date(x.created));for(const y of rows)line(log,new Date(y.at).toLocaleString('pt-BR')+' · '+y.topic+' · '+({open:'Recebida',progress:'Em análise',done:'Resolvida'})[y.state])})
    const submit=form(a,'Salvar resposta',async()=>{
     if(t.value.trim().length<2)throw Error('Escreva a resposta.')
     await rpc('reply',{id:x.id,stamp:x.updated,state:s.value,body:t.value.trim()})
     await tickets(true,p);msg.textContent='Resposta salva.'
    })
    const f=a.lastChild,t=input(f,x.reply?'Editar resposta':'Responder','textarea')
    t.value=x.reply||'';t.maxLength=800;t.rows=3
    const s=el('select',f);s.setAttribute('aria-label','Situação')
    el('option',s,'Em análise').value='progress';el('option',s,'Resolvida').value='done'
    if(x.state==='done')s.value='done'
    submit()
   }
  }
  const r=row(body)
  if(p)btn(r,'Anterior',()=>tickets(owner,p-1))
  if(entries.length>15)btn(r,'Próxima',()=>tickets(owner,p+1))
 }
 function analytics(data){
  if(data.owner)pairing104(data.destination||'conta reservada')
  const grid=el('div',body,null,'stats')
  for(const [value,label] of [[data.today,'Hoje'],[data.week,'Últimos 7 dias'],[data.month,'Últimos 30 dias'],[data.pending,'Feedbacks pendentes']]){
   const c=card('',grid);el('b',c,value);el('span',c,label)
  }
  const r=card('Retorno semanal')
  if(data.prior)line(r,data.back+' de '+data.prior+' contas voltaram nos últimos 7 dias ('+Math.round(100*data.back/data.prior)+'%).')
  else line(r,'Ainda não há participantes na semana anterior para comparar.')
  el('small',r,'Compara os últimos 7 dias, incluindo hoje, com os 7 anteriores. Só entram contas que ativaram as estatísticas em Ajuda e feedback. Horário de Brasília.')
  const a=card('Assinaturas ativas')
  for(const [key,label] of Object.entries({monthly:'Mensal • R$ 10',annual:'Anual • R$ 96',network:'Profissional • R$ 10/mês'}))line(a,label+' — '+(data.plans[key]||0))
  el('small',a,'Somente planos gerenciados. Cortesias e testes ficam fora da contagem.')
  const b=data.billing,c=card('Configuração de pagamentos')
  line(c,b.enabled?'Cobrança habilitada na configuração':'Cobrança desativada')
  for(const [k,l] of Object.entries({secret:'Chave Stripe',test:'Modo de teste identificado',webhook:'Chave do webhook',prices:'Três planos configurados',landing:'Retorno ao app de testes'})){
   const z=row(c);el('span',z,l);el('b',z,b[k]?'Sim':'Pendente')
  }
  el('small',c,'Esta lista confere a configuração do servidor. A validação de uma transação exige um teste separado na Stripe.')
 }
 const banner=btn(document.body,'',()=>open(false),'dc-button dc-secondary');banner.id='homeNews102';banner.hidden=true
 byId('homeAccess').after(banner)
 const valid=n=>n===epoch&&uid&&member?.id===uid
 function lock(v){locked=v;nav.inert=body.inert=v;close.disabled=v}
 async function run(fn){
  if(locked||!valid(epoch))return
  const n=epoch;lock(true);msg.textContent=''
  try{await fn()}catch(e){if(valid(n))msg.textContent=e.message||'Tente novamente.'}
  finally{if(n===epoch)lock(false)}
 }
 // Compare session identifiers only to avoid revoking the app's own
 // session after token rotation. Authorization remains server-side.
 function separateSession(access){
  const current=stored(sessionKey,sessionStorage)?.access
  if(!access||access===current)return false
  if(!current)return true
  const session=a=>JSON.parse(atob(a.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).session_id
  try{
   const panelId=session(access),appId=session(current)
   return panelId&&appId&&panelId!==appId
  }catch{return false}
 }
 function leave(){
  epoch++;clearTimeout(timer);lock(false)
  resume12=null;delete dlg.dataset.admin;delete dlg.dataset.view;if(separateSession(token))fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token}}).catch(()=>{})
  token=null;body.replaceChildren();nav.replaceChildren();msg.textContent=''
 }
 dlg.oncancel=e=>{if(locked)e.preventDefault()}
 dlg.onclose=leave
 window.addEventListener('load',()=>setTimeout(()=>{
  if(!desktop12)return
  if(member)status().catch(()=>{})
  else if(!stored(sessionKey,sessionStorage)&&!document.querySelector('dialog[open]'))openAccountModal('login')
 },2300))
 window.addEventListener('online',()=>{if(uid&&!dlg.open)status().catch(()=>{})})
 window.addEventListener('pagehide',()=>{if(dlg.open){dlg.close();leave()}})
 async function rpc(op,args={}){
  const n=epoch
  const headers=['devices','status','subscribe','unsubscribe','mine','feedback','activity','optout'].includes(op)?await api('vault22'):await api('vault22',{}, {access:token})
  if(!valid(n))throw Error()
  const r=await fetch(config.url+'/functions/v1/dc-panel',{method:'POST',headers,cache:'no-store',body:JSON.stringify({op,args}),signal:AbortSignal.timeout(30000)})
  const data=await r.json()
  if(!valid(n))throw Error()
  if(!r.ok){
   if([401,403].includes(r.status)&&token&&dlg.open&&dlg.dataset.admin==='yes'&&!['devices','status','feedback','mine','activity','optout','subscribe','unsubscribe'].includes(op)){
    await renewPanel126()
    throw Error('Confirme o acesso administrativo de novo. Confira os avisos antes de repetir o envio.')
   }
   if(op==='push'&&[401,403].includes(r.status))throw Error('Autorização administrativa vencida. Confira os avisos antes de repetir o envio.')
   throw Error(data.error||'Não foi possível concluir.')
  }
  return data
 }
 async function status(){
  const n=epoch
  const reg=await navigator.serviceWorker?.getRegistration().catch(()=>null)
  const sub=await reg?.pushManager?.getSubscription().catch(()=>null)
  if(!valid(n))throw Error()
  info=await rpc('status',{sub:sub?{endpoint:sub.endpoint}:null})
  admin.hidden=!info.admin
  if(desktop12&&!locked&&!dlg.open){
   desktop12=false
   if(info.admin){closeProModal();switchTab('menu');admin.click()}
   else switchTab('menu')
  }
  const latest=info.news?.[0]
  const newer=latest?.version&&latest.version.localeCompare('1.2.9','pt-BR',{numeric:true})>0
  banner.hidden=!latest
  banner.textContent=latest?(latest.version?(newer?'Nova versão ':'Versão ')+latest.version:'Comunicado')+' · '+latest.body.slice(0,72)+(latest.body.length>72?'…':''):''
  return {reg,sub}
 }
 const prev=window.setMember
 window.setMember=function(next){
  prev(next)
  if(uid!==next?.id){
   if(dlg.open)dlg.close()
   leave();uid=next?.id;info=null;admin.hidden=banner.hidden=true;news.hidden=feedback.hidden=safety.hidden=!uid;marked=''
  }
  if(uid){status().catch(()=>{});track().catch(()=>{})}
 }
 const date=v=>v==='infinity'?'Vitalício':v?new Date(v).toLocaleDateString('pt-BR'):'—'
 const card=(label,p=body)=>{const a=el('article',p);if(label)el('h3',a,label);return a}
 const line=(p,t)=>el('p',p,t)
 const row=p=>el('div',p,null,'row')
 function input(p,label,type='text'){
  const l=el('label',p,label),i=el(type==='textarea'?'textarea':'input',l)
  if(type!=='textarea')i.type=type
  i.required=true;return i
 }
 function form(p,label,fn){
  const f=el('form',p)
  f.onsubmit=e=>{e.preventDefault();run(fn)}
  return ()=>{const b=btn(f,label,()=>{},'primary');b.onclick=null;b.type='submit';return b}
 }
 async function open(owner){
  title.textContent=owner?'Administração':'Comunicados'
  dlg.showModal()
  if(!owner)return updates()
  dlg.dataset.admin='yes';tab='summary';page=0;search='';return reauth('admin')
 }
 const safety=menu('devices104','Segurança e dispositivos',async()=>{
  title.textContent='Segurança e dispositivos';dlg.showModal();await devices()
 })
 async function devices(){
  msg.textContent='Consultando sessões…'
  const data=await rpc('devices');body.replaceChildren();msg.textContent=''
  const a=card('Sessões da conta')
  line(a,'O mesmo aparelho pode ter várias sessões. Encerrar as demais exige novo login nelas. Dados locais e notificações já programadas podem permanecer.')
  for(const item of data.items){
   const b=row(a);el('b',b,item.device+(item.current_session?' • Esta sessão':''));el('small',b,new Date(item.started).toLocaleString('pt-BR'))
  }
  if(data.items.length===1)line(a,'Não há outras sessões conectadas.')
  if(data.items.length>1)btn(a,'Sair das outras sessões',async()=>{
   const n=epoch
   if(!await ask23('Manter apenas esta sessão conectada?','Encerrar outras')||!valid(n))return
   const headers=await api('vault22')
   if(!valid(n))return
   const r=await fetch(config.url+'/auth/v1/logout?scope=others',{method:'POST',headers,signal:AbortSignal.timeout(15000)})
   if(!r.ok)throw Error('Não foi possível encerrar as sessões.')
   if(valid(n)){await devices();msg.textContent='Outras sessões encerradas.'}
  })
  if(data.candidate||data.admin){
   const b=card('Proteção do painel')
   line(b,data.enrolled?'Autenticador configurado.':'A ativação exige um aplicativo autenticador. Guarde a chave de configuração em local seguro.')
   if(data.candidate)btn(b,'Vincular à administração',()=>reauth('pair'),'primary')
   else btn(b,'Abrir administração',()=>reauth('admin'),'primary')
  }
  const c=card('Excluir conta')
  if(data.admin||data.billing){
   line(c,data.admin?'A exclusão está bloqueada para administradores. Remova a permissão antes de excluir a conta.':'Existe um vínculo de cobrança. Solicite a regularização e a exclusão em Ajuda e feedback.')
  }else{
   line(c,'A exclusão é definitiva. Remove perfil, mensagens de ajuda, publicações e respostas vinculadas, registros de notificações e backup privado no servidor. Também apaga o diário e as fotos desta conta neste navegador. Outros aparelhos e arquivos exportados precisam ser limpos separadamente.')
   btn(c,'Solicitar exclusão',()=>reauth('erase'),'danger')
  }
 }
 async function auth104(path,data){
  const n=epoch
  const r=await fetch(config.url+'/auth/v1/'+path,{method:data?'POST':'GET',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store',signal:AbortSignal.timeout(20000)})
  if(!valid(n))throw Error('Sessão encerrada.')
  if(!r.ok)throw Error(r.status===429?'Aguarde antes de tentar novamente.':'Não foi possível confirmar. Confira o código e o horário do aparelho ou reabra a tela.')
  return r.json()
 }

 async function renewPanel126(){
  clearTimeout(timer)
  const old=token;token=null
  if(separateSession(old))fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.publishableKey,Authorization:'Bearer '+old}}).catch(()=>{})
  resume12={tab:tab||'summary',page:page||0,search:search||''};epoch++;lock(false);nav.replaceChildren();delete dlg.dataset.view
  await reauth('admin')
 }
 async function reauth(mode){
  body.replaceChildren();dlg.scrollTop=0
  title.textContent=mode==='export'?'Exportar dados':mode==='password'?'Alterar senha':mode==='factor'?'Verificação em duas etapas':mode==='admin'?'Administração':mode==='pair'?'Segundo administrador':'Excluir conta'
  const a=card('Confirme sua identidade')
  if(mode==='factor')line(a,'O autenticador protege operações sensíveis. Esta configuração não exige código em todo login.')
  line(a,mode==='export'?'Confirme sua senha para baixar o arquivo sem proteção. Autorização válida por 10 minutos.':mode==='erase'?'Esta ação vai apagar sua conta.':'Use sua senha do Dose Certa. A autorização expira em 15 minutos.')
  const submit=form(a,mode==='admin'?'Abrir painel':'Continuar',async()=>{
   const n=epoch,pass=pw.value;pw.value='';msg.textContent='Verificando…'
   const res=await authenticate(member.email,pass)
   if(!valid(n)||!res?.access)return
   token=res.access
   clearTimeout(timer);timer=setTimeout(()=>{if(!valid(n)||!dlg.open)return;if(mode!=='admin')return dlg.close();renewPanel126();msg.textContent='A autorização administrativa expirou. Confirme novamente.'},mode==='erase'?5*60000:15*60000)
   const user=await auth104('user')
   if(user.id!==uid)throw Error('Confira a conta.')
   msg.textContent=''
   const factor=user.factors?.find(x=>x.factor_type==='totp'&&x.status==='verified')
   if(factor)return verify104(mode,factor)
   if(mode==='export')return export13()
   if(mode==='password')return password129()
   if(mode==='erase')return erase104()
   body.replaceChildren()
   const b=card('Ative a verificação em duas etapas')
   line(b,'1. Abra o Google Authenticator ou outro aplicativo autenticador.')
   line(b,'2. Toque no + e escaneie o QR Code ou digite a chave de configuração. Escolha a opção baseada em tempo.')
   line(b,'3. Volte aqui e digite os seis números exibidos no autenticador. Guarde uma cópia segura da chave. Nunca compartilhe a chave nem o código.')
   btn(b,'Gerar QR Code e chave',async()=>{
    const f=await auth104('factors',{factor_type:'totp',issuer:'Dose Certa',friendly_name:'Dose Certa '+Date.now()})
    verify104(mode,f,true)
   },'primary')
  })
  const pw=input(a.lastChild,'Senha','password');pw.autocomplete='current-password';submit()
 }
 function verify104(mode,f,setup=false){
  body.replaceChildren()
  const a=card(setup?'Configure o autenticador':'Código do autenticador')
  if(setup){
   const img=el('img',a);img.alt='QR Code privado de configuração'
   const svg=f.totp.qr_code
   if(svg.startsWith('<'))img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
   else if(svg.startsWith('data:image/svg+xml'))img.src=svg
   else img.remove()
   const key=el('details',a);el('summary',key,'Mostrar chave para digitar neste celular')
   const field=input(key,'Chave privada');field.value=f.totp.secret;field.readOnly=true;field.onclick=()=>field.select()
   line(a,'Após a primeira ativação, entre novamente no Dose Certa.')
  }
  const submit=form(a,'Confirmar código',async()=>{
   const code=i.value.trim();i.value=''
   const challenge=await auth104('factors/'+encodeURIComponent(f.id)+'/challenge',{})
   let verified
   verifying12=true
   try{
    verified=await auth104('factors/'+encodeURIComponent(f.id)+'/verify',{challenge_id:challenge.id,code})
    if(!setup){
     if(!verified.user&&verified.access_token){
      token=verified.access_token
      verified.user=await auth104('user')
     }
     adopt12(verified,uid)
    }
   }finally{verifying12=false}
   if(!verified.access_token)throw Error('Entre novamente.')
   token=verified.access_token;body.replaceChildren()
   if(setup){
    leave();dlg.close();logoutDemo();openAccountModal('login')
    byId('accountStatus').textContent='Autenticador ativado. Entre de novo e volte à mesma opção para continuar.'
    return
   }
   if(mode==='admin'){const k=resume12;resume12=null;return change(k?.tab||'summary',k?.page||0,k?.search||'')}
   if(mode==='export')return export13()
   if(mode==='password')return password129()
   if(mode==='erase')return erase104()
   if(mode==='factor'){line(card('Autenticador ativo'),'Código confirmado. A proteção cobre operações sensíveis, como alteração de senha e exclusão.');return}
   const data=await rpc('pair')
   const b=card('Código de vínculo')
   line(b,'Copie o código. Em até 15 minutos, abra a conta administradora original em outro navegador e vá em Administração → Indicadores. Não envie este código para ninguém.')
   const out=input(b,'Código de uso único');out.readOnly=true;out.value=data.code;out.onclick=()=>out.select()
  })
  const i=input(a.lastChild,'Código de 6 dígitos');i.inputMode='numeric';i.pattern='[0-9]{6}';i.maxLength=6;i.autocomplete='one-time-code';submit()
 }
 function pairing104(destination){
  const a=card('Segundo administrador')
  line(a,'Use apenas o código que você gerou na conta '+destination+' em Segurança e dispositivos. Sua conta atual mantém o acesso.')
  const submit=form(a,'Adicionar administrador',async()=>{
   const n=epoch
   if(!await ask23('Autorizar '+destination+' a gerenciar contas, feed e comunicados?','Autorizar')||!valid(n))return
   await rpc('authorize',{code:code.value.trim()});code.value='';msg.textContent='Segundo administrador autorizado. Reabra o app na outra conta.'
  })
  const code=input(a.lastChild,'Código de vínculo');code.autocomplete='off';code.maxLength=36;submit()
  btn(a,'Remover segundo administrador',()=>act('unpair',{},'Remover acesso','Retirar somente a permissão administrativa do segundo Gmail?'),'danger')
 }
 function owns13(k,id){
  return !!id&&(k==='dc.rede.fav.'+id||k.startsWith('dc17.'+id+'.')||k.endsWith('.'+id)&&/^(dose_segura_diary_v1\.|doseCerta\.|dc13\.details\.|dc(11|14|15|17|89|123|125|129)\.|dc\.usage103\.)/.test(k))
 }
 async function export13(){
  const n=epoch,id=uid,access=token
  const check=()=>{if(!valid(n)||!dlg.open||!access||access!==token)throw Error('Confirme sua identidade novamente.')}
  async function read(section,cursor_id=null){
   check()
   const headers=await api('vault22',{},{access})
   const r=await fetch(config.url+'/rest/v1/rpc/self13',{method:'POST',headers,body:JSON.stringify({section,cursor_id}),cache:'no-store',signal:AbortSignal.timeout(30000)})
   if(!r.ok)throw Error('Exportação indisponível. Confirme sua identidade e tente novamente.')
   const data=await r.json();check();return data
  }
  body.replaceChildren();msg.textContent='Preparando arquivo privado…'
  const conta=await read('account'),publicacoes=[]
  let cursor=null
  for(;;){
   const batch=await read('posts',cursor)
   if(!Array.isArray(batch))throw Error('Falha ao consultar publicações.')
   publicacoes.push(...batch)
   if(batch.length<5)break
   const last=batch.at(-1).id
   if(!last||last===cursor)throw Error('Tente novamente.')
   cursor=last
  }
  check()
  const aparelho=Object.fromEntries(Object.keys(localStorage).filter(k=>owns13(k,id)).map(k=>[k,stored(k)]))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({conta,publicacoes,aparelho})],{type:'application/json'}))
  a.download='dose-certa-privado.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);dlg.close()
 }
 function erase104(){
  body.replaceChildren()
  const a=card('Confirmação definitiva')
  line(a,'A conta '+member.email+' será apagada. Essa ação não pode ser desfeita.')
  const submit=form(a,'Excluir minha conta definitivamente',async()=>{
   const id=uid,email=member.email,kind=member.kind
   if(i.value!=='EXCLUIR')throw Error('Digite EXCLUIR em letras maiúsculas.')
   const result=await rpc('eraseAccount',{id,confirm:i.value})
   if(!result.removed)throw Error('Não foi possível confirmar a exclusão.')
   dlg.close();logoutDemo()
   let ok=true
   try{
    for(const k of Object.keys(localStorage))if(owns13(k,id))localStorage.removeItem(k)
    sessionStorage.removeItem('dc13.awaiting.'+kind+'.'+email)
    if(stored('dc.push23')?.uid===id)localStorage.removeItem('dc.push23')
    await new Promise((resolve,reject)=>{
     const r=indexedDB.open('dc15-gallery',1)
     r.onerror=r.onblocked=reject
     r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'}).createIndex('owner','owner')
     r.onsuccess=()=>{
      const db=r.result,t=db.transaction('photos','readwrite'),store=t.objectStore('photos'),keys=store.index('owner').getAllKeys(id)
      keys.onsuccess=()=>keys.result.forEach(k=>store.delete(k))
      t.oncomplete=()=>{db.close();resolve()};t.onabort=reject
     }
    })
   }catch{ok=false}
   byId('homeAccessText').textContent=ok?'Conta excluída.':'Conta excluída do servidor. Confira os dados locais neste navegador.'
  })
  const i=input(a.lastChild,'Digite EXCLUIR');i.autocomplete='off';submit().className='danger'
 }
 const about=el('button',byId('settings105')||byId('menuLogoutBtn').parentNode,'Privacidade, termos e versões','dc-button dc-secondary')
 about.type='button';about.id='about104';if(byId('settings105'))setupIcons105()
 function showInfo(topic){

  const d=el('dialog',document.body,null,'dc-sheet')
  d.setAttribute('aria-label','Sobre o Dose Certa')
  const a=el('div',d,null,'dc-card')
  a.style.cssText='max-height:82dvh;overflow:auto;line-height:1.6;font-size:14px'
  const h=el('div',a,null,'dc-sheet-head');el('h2',h,'Dose Certa • 1.2.9')
  const close=el('button',h,'×');close.setAttribute('aria-label','Fechar');close.onclick=()=>d.close()
  d.onclose=()=>d.remove()
  function group(label,paragraphs){
   const g=el('details',a);g.style.cssText='border-top:1px solid #e7deef;padding:14px 0'
   const s=el('summary',g,label);s.style.cssText='font-weight:700;color:#642999;cursor:pointer'
   for(const text of paragraphs){const p=line(g,text);p.style.margin='12px 0'}
   g.open=label===topic
  }
  group('Política de privacidade',[
   'Teste fechado • 28/12/2026. Equipe Dose Certa. Use somente dados fictícios. Contato pelo menu Ajuda e feedback.',
   'O GitHub Pages entrega o app. O Supabase mantém o login, o perfil de conta, o plano e as informações necessárias para controlar o acesso. Esses serviços podem processar dados técnicos de conexão. Manter conectado grava credenciais de sessão neste navegador.',
   'Diário, fotos de evolução, medidas e objetivos ficam neste navegador. A leitura de exames é local. O backup opcional envia ao servidor uma cópia cifrada com senha própria. A senha da conta não recupera essa cópia.',
   'O servidor guarda metas, pedidos, consultas e versões de relatórios autorizadas. Observações privadas aparecem só para o profissional. Encerrar o vínculo remove esses dados do painel. Os avisos de acompanhamento usam a inscrição do dispositivo durante a sessão.',
   'A indicação registra o uso do teste e totais de conferências e ativações por profissional. O painel indica relatórios ainda não abertos. O código de convite pode ficar temporariamente nesta aba. A solicitação de acompanhamento identifica o paciente pelo nome. O relatório autorizado fica no servidor para consulta pelo paciente e pelo profissional escolhido. Você pode retirar o relatório ou encerrar o vínculo pelo Perfil.',
   'Fotos e textos publicados passam por moderação e ficam no servidor. Visitantes podem ver o nome público, a foto, a bio, a capa, as publicações públicas e o objetivo que você escolher destacar. Posts restritos aparecem para seguidores atuais e futuros, sem aprovação individual. Remova o destaque no perfil público. Não compartilhe informações de saúde. Anúncios profissionais aprovados e ativos ficam visíveis na rede.',
   'Ao ativar lembretes em segundo plano ou avisos, o servidor registra a inscrição do aparelho e, quando necessário, os horários de envio. O serviço de notificações do navegador participa da entrega.',
   'O administrador gerencia cadastros, planos, anúncios, moderação e respostas privadas. A participação nas estatísticas é opcional e permite registrar datas de uso vinculadas à conta. Para apagar essas datas, desative a opção em Ajuda e feedback.',
   'O seletor consulta os acessos vinculados à conta. A demonstração usa pacientes fictícios. Sugestões profissionais ficam no suporte para análise e resposta pela equipe durante o cadastro.',
   'Em Perfil → Meus dados, exporte seus registros e informações de conta. A exportação ampliada é um arquivo sem senha. Exames originais não são enviados pela leitura local. Um relatório só é enviado ao profissional escolhido após sua autorização na prévia.',
   'Os dados da conta ficam disponíveis durante o cadastro. Solicite acesso, correção ou exclusão em Ajuda e feedback ou use Segurança e dispositivos. Registros de auditoria, cópias técnicas e dados em outros aparelhos podem permanecer após a exclusão.'])
  group('Termos de uso',[
   'Versão de testes para convidados adultos. Use dados fictícios. O Dose Certa organiza registros e lembretes. Consulte um profissional para decisões sobre tratamento ou doses. O app não atende emergências.',
   'Confira as leituras importadas e as datas. Notificações dependem de permissões, rede e disponibilidade do serviço. Mantenha uma alternativa para lembretes importantes.',
   'Proteja sua senha e o autenticador. Publique apenas conteúdo autorizado. Não divulgue dados de terceiros, prescrições, comércio irregular ou material ofensivo. A equipe pode remover publicações ou suspender o acesso após análise.',
   'Cortesias não geram cobranças. Preços apresentados no teste são informativos. As condições comerciais precisam ser revistas antes do lançamento.'])
  group('Histórico de versões',[
   '1.2.9 • Início personalizável, navegação e dicas do King.',
   '1.2.8 • Agenda, avisos por aparelho e Central de Conhecimento.',
   '1.2.6 • Feed, visibilidade, capas, objetivos, Medidor e acesso administrativo.',
   '1.2.5 • Guia do King, resumo semanal, lembretes de backup e gráficos por data.',
   '1.2.4 • Backup em arquivo, evolução por período, conquistas e histórico de consultas.',
   '1.2.3 • Notificações, agenda, início personalizável e modo escuro.',
   '1.2.2 • PRO profissional, consultas, metas, relatórios, PDF e notificações.',
   '1.2.1 • Painel de pacientes, avisos, gráficos e convite por QR Code ou WhatsApp.',
   '1.2.0 • Indicação profissional, 30 dias de PRO e relatórios com autorização.',
   '1.1.5 • Calendário de aplicações, mapa por local, estoque e lembretes vinculados.',
   '1.1.4 • Refeições, metas, água, gráficos e relatório alimentar.',
   '1.1.3 • Álbum privado, linha do tempo, comparador de fotos e compartilhamento opcional.',
   '1.1.2 • Conversas agrupadas, menções, listas de seguidores e push social opcional.',
   '1.1.1 • Busca por @usuário, fotos, posts fixados, medalhas e progresso público opcional.',
   '1.1.0 • Perfil integrado ao Feed, histórico por autor e objetivo em destaque.',
   '1.0.5 • Página de perfil, saída no rodapé e preenchimento da data da bioimpedância.',
   '1.0.4 • Autenticador administrativo, sessões, exclusão de conta, privacidade e termos.',
   '1.0.3 • Feedback privado, recuperação de senha e indicadores de uso.',
   '1.0.2 • Administração, cortesias, moderação e comunicados.',
   '1.0.1 • Ajustes no login e na ordem dos exames no relatório.',
   '1.0 • Lembretes por notificação e opção de manter a sessão.'])
  d.showModal()
 }
 about.onclick=()=>showInfo('Histórico de versões')
 const privacy=el('button',byId('accountForm'),'Privacidade e termos','dc-button dc-secondary')
 privacy.type='button';privacy.onclick=()=>showInfo('Política de privacidade')
 async function updates(){
  msg.textContent='Atualizando…'
  const {reg,sub}=await status()
  msg.textContent='';body.replaceChildren()
  const a=card('Avisos neste aparelho')
  line(a,'Os lembretes pessoais têm uma configuração separada.')
  btn(a,'Configurar notificações',()=>{dlg.close();window.alerts128?.()})
  for(const x of info.news)notice(x,false)
  if(!info.news.length)line(body,'Ainda não há comunicados.')
 }
 window.about129=showInfo
 window.security129=mode=>run(async()=>{
  dlg.showModal()
  if(mode==='sessions'||mode==='delete'){
   title.textContent='Segurança e dispositivos';await devices()
   if(mode==='delete')body.lastChild?.scrollIntoView({block:'start'})
   return
  }
  await reauth(mode)
 })
 function password129(){
  body.replaceChildren()
  const a=card('Alterar senha'),submit=form(a,'Salvar nova senha',async()=>{
   if(pass.value!==again.value||pass.value.length<10||new TextEncoder().encode(pass.value).length>72)throw Error('Confira a repetição e use de 10 a 72 bytes.')
   const n=epoch
   const r=await fetch(config.url+'/auth/v1/user',{method:'PUT',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({password:pass.value}),signal:AbortSignal.timeout(15000)})
   pass.value=again.value=''
   if(!valid(n))return
   if(!r.ok)throw Error('Não foi possível alterar. Confira a senha ou confirme o acesso novamente.')
   dlg.close();logoutDemo();openAccountModal('login');byId('accountStatus').textContent='Senha atualizada. Entre novamente.'
  })
  const pass=input(a.lastChild,'Nova senha','password'),again=input(a.lastChild,'Repita a senha','password')
  pass.autocomplete=again.autocomplete='new-password';pass.minLength=10;submit()
 }
 async function board(op,q={}){
  const n=epoch
  if(!token||!valid(n)||!dlg.open)throw Error('Confirme a identidade.')
  const headers=await api('vault22',{},{access:token})
  const r=await fetch(config.url+'/rest/v1/rpc/board129',{method:'POST',headers,body:JSON.stringify({op,q}),signal:AbortSignal.timeout(12000),cache:'no-store'})
  if(!valid(n))throw Error('Autorização alterada.')
  if([401,403].includes(r.status)&&dlg.dataset.admin==='yes'){await renewPanel126();throw Error('Confirme novamente para continuar.')}
  if(!r.ok)throw Error('Confira os dados, o prazo e a autorização administrativa.')
  const data=await r.json()
  if(!valid(n)||!dlg.open)throw Error('Sessão encerrada.')
  return data
 }
 function choose(parent,label,values){
  const s=el('select',el('label',parent,label))
  for(const v of values)el('option',s,v)
  return s
 }
 async function content129(){
  const list=await board('list')
  msg.textContent=''
  const a=card('Publicação no app')
  line(a,'Agende pela hora deste aparelho. Os usuários elegíveis verão o conteúdo ao atualizar o app online, geralmente em até um minuto. Push é enviado separadamente em Avisos. Use somente informações públicas.')
  const submit=form(a,'Confirmar publicação',async()=>{
   const item={kind:kind.value,audience:aud.value,title:kind.value==='Pausa'?feature.value:t.value.trim(),body:b.value.trim(),source:kind.value==='CDC'?src.value.trim():'',starts:start.value?new Date(start.value).toISOString():null,ends:end.value?new Date(end.value).toISOString():null}
   if(item.ends&&Date.parse(item.ends)<=Date.parse(item.starts||new Date().toISOString()))throw Error('O fim precisa ser posterior ao início.')
   const n=epoch
   if(!await ask23(item.kind+' · '+item.title+' · '+item.audience+' · '+(start.value||'agora'),'Publicar')||!valid(n))return
   await board('publish',item);await change('content');msg.textContent='Publicação salva.'
  })
  const f=a.lastChild,kind=choose(f,'Formato',['Aviso','Banner','FAQ','CDC','Pausa','Manutenção']),aud=choose(f,'Público',['Todos','Gratuito','PRO','Profissional'])
  const feature=choose(f,'Funcionalidade',['Comunidade','Rede','Papo Reto']),t=input(f,'Título ou pergunta'),b=input(f,'Mensagem ou resposta','textarea'),src=input(f,'Fonte oficial HTTPS','url')
  const start=input(f,'Início (em branco para agora)','datetime-local'),end=input(f,'Fim','datetime-local')
  start.required=false;b.rows=4;b.minLength=3;b.maxLength=1000;t.maxLength=100;t.minLength=2;src.maxLength=400;src.pattern='https://.+'
  const hint=el('small',f,'')
  kind.onchange=()=>{
   const pause=kind.value==='Pausa',clinical=kind.value==='CDC'
   feature.parentNode.hidden=!pause;t.disabled=t.parentNode.hidden=pause;src.disabled=src.parentNode.hidden=!clinical
   end.required=pause||kind.value==='Manutenção'
   hint.textContent=end.required?'Fim obrigatório. A manutenção pausa a entrada na Comunidade, Rede e Papo Reto. Diário e segurança continuam disponíveis.':clinical?'Publique apenas conteúdo revisado e com fonte.':''
  }
  kind.onchange();submit()
  for(const x of list){
   const c=card(x.kind+' · '+x.title)
   el('small',c,x.audience+' · '+(Date.parse(x.starts)>Date.now()?'Agendado':Date.parse(x.ends)<=Date.now()?'Encerrado':'Ativo'))
   line(c,new Date(x.starts).toLocaleString('pt-BR')+(x.ends?' até '+new Date(x.ends).toLocaleString('pt-BR'):''))
   line(c,x.body)
   btn(c,'Retirar',async()=>{const n=epoch;if(await ask23('Retirar '+x.title+'?','Retirar')&&valid(n)){await board('archive',{id:x.id});await change('content')}},'danger')
  }
 }
 const tabs={summary:'Resumo',content:'Conteúdo',users:'Contas',professionals:'Profissionais',posts:'Feed',news:'Avisos',inbox:'Feedback',metrics:'Indicadores'}
 const verbs={board_publish:'Conteúdo publicado ou agendado',board_archive:'Conteúdo retirado',board_classify:'Atendimento classificado',authorize:'Administrador autorizado',unpair:'Permissão removida',reply:'Resposta salva',created:'Conta criada',grant:'Acesso concedido',revoke:'Acesso retirado',suspend:'Suspensão',restore:'Reativação',approve:'Anúncio aprovado',reject:'Anúncio retirado',dismiss:'Denúncia revisada',delete:'Publicação removida',publish:'Aviso publicado',hide:'Aviso ocultado',push:'Envio solicitado'}
 async function change(key,p=0,q=''){
  dlg.dataset.view=key;tab=key;page=p;search=q;nav.replaceChildren();body.replaceChildren();dlg.scrollTop=0
  for(const k in tabs)btn(nav,tabs[k],()=>change(k),k===key?'primary':'')
  msg.textContent='Carregando…'
  if(key==='content')return content129()
  if(key==='inbox')return tickets(true,p)
  const data=await rpc(key==='news'?'summary':key,{page,search})
  msg.textContent=''
  if(key==='metrics')return analytics(data)
  if(key==='summary'){
   const link=el('a',body,'Abrir painel no computador ↗')
   link.href='./?painel=admin';link.className='dc-source'
   link.onclick=e=>{e.preventDefault();navigator.clipboard.writeText(link.href).then(()=>msg.textContent='Link copiado. Abra no computador e confirme sua identidade.').catch(()=>msg.textContent=link.href)}
   link.textContent='Copiar link do painel para o computador'
   const grid=el('div',body,null,'stats')
   for(const [k,l] of Object.entries({total:'Contas',newUsers:'Novas em 7 dias',recent:'Com login em 7 dias',pro:'PRO com acesso ativo¹',paid:'Assinaturas gerenciadas',pending:'Anúncios pendentes',reports:'Itens denunciados',devices:'Inscrições em avisos'})){
    const a=card('',grid);el('b',a,data[k]);el('span',a,l)
   }
   el('small',body,'¹ Inclui cortesias pessoais e exclui testes gratuitos. Logins contam contas distintas. Assinaturas gerenciadas incluem profissionais.')
   try{
    const start=performance.now(),more=await board('stats')
    for(const [k,l] of Object.entries({free:'Pessoais gratuitas',trial:'Em teste',profiles:'Profissionais',ending:'Acessos vencendo em 7 dias',posts:'Publicações e respostas aprovadas',sent:'Comunicados com envio solicitado',tickets:'Atendimentos em aberto'})){
     const cell=card('',grid);el('b',cell,more[k]);el('span',cell,l)
    }
    const health=card('Funcionamento')
    line(health,'Banco respondeu em '+Math.round(performance.now()-start)+' ms · '+(navigator.serviceWorker?.controller?'Cache do app ativo':'Sem controle do cache'))
    line(health,'Falhas dos últimos 7 dias · contas participantes por dia')
    for(const event of more.errors)line(health,event.day+' · '+event.kind+' · '+event.n)
    if(!more.errors.length)line(health,'Sem falhas registradas.')
   }catch{if(!dlg.open)return;line(body,'Indicadores adicionais indisponíveis.')}
   const a=card('Últimas ações')
   if(!data.audit.length)line(a,'Nenhuma ação registrada.')
   for(const x of data.audit)line(a,date(x.at)+' · '+(verbs[x.op]||x.op)+' · '+(x.target||'').slice(0,8))
   return
  }
  if(key==='news')return compose(data)
  if(key==='users')create()
  if(key==='posts')line(body,'Denúncias pendentes aparecem primeiro. A identidade de quem denunciou fica protegida.')
  const a=card(),submit=form(a,'Buscar',()=>change(key,0,i.value.trim()))
  const i=input(a.lastChild,key==='posts'?'Texto no feed':'Nome ou e-mail','search');i.required=false;i.maxLength=100;i.value=q;submit()
  for(const x of data.slice(0,15))key==='posts'?post(x):person(x)
  if(!data.length)line(body,'Nenhum resultado.')
  const r=row(body)
  if(p)btn(r,'Anterior',()=>change(key,p-1,q))
  el('span',r,'Página '+(p+1))
  if(data.length>15)btn(r,'Próxima',()=>change(key,p+1,q))
 }
 async function act(op,args,label,question){
  const n=epoch
  if(!await ask23(question,label)||!valid(n))return
  if(op==='push')msg.textContent='Enviando comunicado…'
  const res=await rpc(op,args)
  if(!valid(n))return
  if(op==='push'){
   const send=body.querySelector('[data-news-id="'+args.id+'"]')
   if(send){send.disabled=true;send.textContent='Envio solicitado'}
   msg.textContent=res.accepted+' de '+res.total+' envios aceitos pelo serviço.'
   return
  }
  await change(tab,page,search);msg.textContent='Alteração salva.'
 }
 function create(){
  const a=el('details',card());el('summary',a,'＋ Criar conta de teste')
  line(a,'Perfil pessoal. No primeiro acesso, a pessoa escolhe o nome e troca a senha provisória. O teste dura 7 dias.')
  const submit=form(a,'Criar conta',async()=>{
   const email=i.value.trim()
   const n=epoch
   if(!await ask23('Criar conta pessoal com e-mail já confirmado para '+email+'?','Criar')||!valid(n))return
   const res=await rpc('create',{email,checked:check.checked})
   a.replaceChildren();el('summary',a,'Conta criada');a.open=true
   line(a,'Envie a senha de '+email+' em particular. Ela só aparece aqui até você sair desta tela.')
   const pw=input(a,'Senha provisória','password');pw.readOnly=true;pw.autocomplete='off';pw.value=res.temporary
   const toggle=btn(a,'Mostrar',()=>{pw.type=pw.type==='text'?'password':'text';toggle.textContent=pw.type==='text'?'Ocultar':'Mostrar'})
   btn(a,'Concluir',()=>change('users'))
  })
  const f=a.lastChild,i=input(f,'E-mail','email'),check=input(f,'Conferi o endereço e tenho autorização para criar a conta.','checkbox');check.parentNode.prepend(check);submit()
 }
 function person(x){
  const prof=x.kind==='professional',a=card(x.name||'Primeiro acesso pendente')
  line(a,x.email)
  el('small',a,[x.banned?'Suspensa':x.confirmed?'Confirmada':'A confirmar',prof?'Profissional':x.kind?'Pessoal':'Sem perfil',date(x.created_at)].join(' · '))
  if(x.trial_until)line(a,'Teste até '+date(x.trial_until))
  if(x.active)line(a,(x.managed?'Assinatura':'Acesso')+' · '+date(x.paid_until))
  if(x.own){line(a,'Sua conta administrativa');return}
  const id=x.id
  function action(op,label,question,args={},cls=''){
   btn(a,label,()=>act(op,{id,...args},label,question+' • '+x.email),cls)
  }
  if(tab==='professionals'){
   if(!x.listing)return line(a,'Sem anúncio enviado.')
   line(a,x.verified?'Verificado':'Aguardando verificação')
   const labels={about:'Biografia',training:'Formação',hours:'Horários',insurance:'Convênios',name:'Nome',category:'Categoria',registration:'Registro',council:'Conselho',state:'UF',specialty:'Especialidade',city:'Cidade',phone:'Telefone',email:'Contato',address:'Endereço'}
   if(x.listing.portrait?.startsWith('data:image/jpeg;base64,')){
    const img=el('img',a,'','netPhoto129');img.alt='Foto profissional';img.src=x.listing.portrait
   }
   for(const [k,v] of Object.entries(x.listing))if(k!=='portrait'&&typeof v==='string'&&v)line(a,(labels[k]||k)+' · '+(k==='category'&&window.category128?category128(v):v))
   const stamp=x.consent_at
   if(!x.verified&&!x.banned)action('approve','Aprovar','Conferiu o registro no conselho? A divulgação também exige acesso ativo.',{stamp},'primary')
   action('reject','Retirar anúncio','Excluir o anúncio e exigir novo envio? A cobrança continua separada.',{stamp},'danger')
   return
  }
  if(x.managed)return line(a,'Assinatura gerenciada pelo serviço de pagamento.')
  if(x.linked)line(a,'Cortesia indisponível enquanto houver vínculo com o serviço de pagamento.')
  if(x.kind&&!x.banned&&!x.linked){
   el('small',a,'Cortesia sem cobrança e sem renovação automática.')
   const s=el('select',a);s.setAttribute('aria-label','Período de cortesia')
   for(const d of prof?[30]:[7,30,90,0])el('option',s,d?d+' dias':'Vitalício').value=d
   if(!prof&&x.paid_until!=='infinity'){
    el('option',s,'Personalizado').value='custom'
    const days=input(a,'Dias de cortesia (1 a 3650)','number');days.min=1;days.max=3650;days.step=1
    s.onchange=()=>days.parentNode.hidden=s.value!=='custom';s.onchange()
    s.customDays=days
   }
   if(x.paid_until!=='infinity')btn(a,prof?'Conceder divulgação':'Conceder PRO',()=>{
    if(s.value==='custom'&&!s.customDays.reportValidity())return
    const days=s.value==='custom'?s.customDays.valueAsNumber:Number(s.value)
    return act('grant',{id,days},'Conceder','Conceder '+(days?days+' dias':'PRO vitalício')+' a '+x.email+' sem cobrança? O tempo é somado ao saldo de cortesia.')},'primary')
   else s.remove()
   if(x.active)action('revoke','Encerrar cortesia','Retirar acesso manual? O período de teste permanece.',{},'danger')
  }
  if(x.banned)action('restore','Reativar','Permitir login novamente? Os lembretes precisarão ser reativados.')
  else action('suspend','Suspender','Bloquear novos acessos e retirar avisos do servidor? Registros locais permanecem no aparelho.',{},'danger')
 }
 function post(x){
  const a=card(x.nickname||'Participante')
  el('small',a,date(x.created)+' · '+(x.parent?'Resposta':'Publicação')+' · '+x.reports+' denúncia(s)')
  line(a,x.body)
  if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.pic)){const im=el('img',a);im.alt='Imagem da publicação';im.src=x.pic}
  const id=x.id
  if(x.reports)btn(a,'Manter',()=>act('dismiss',{id},'Manter','Concluir a análise e manter o conteúdo?'))
  btn(a,'Remover',()=>act('delete',{id},'Remover','Excluir definitivamente o conteúdo e as respostas vinculadas?'),'danger')
 }
 function compose(data){
  const a=card('Novo comunicado')
  line(a,'Ao enviar push, a mensagem ficará pública, inclusive para visitantes. Não inclua informações pessoais.')
  const submit=form(a,'Publicar no app',()=>act('publish',{body:'[Público] '+t.value.trim(),version:v.value.trim()},'Publicar','Publicar para todas as contas?'))
  const f=a.lastChild,t=input(f,'Mensagem','textarea');t.maxLength=390;t.minLength=3;t.rows=3
  const v=input(f,'Versão anunciada (opcional)');v.required=false;v.placeholder='1.2.9';v.pattern='[0-9]{1,3}[.][0-9]{1,3}[.][0-9]{1,3}'
  el('small',f,'Anunciar a versão não atualiza o código. O app mostra os cinco avisos mais recentes.')
  submit()
  line(body,data.devices+' inscrição(ões) de push')
  data.news.forEach((x,i)=>notice(x,true,i<5&&data.devices>0))
 }
 function notice(x,manage,send){
  const a=card(x.version?'Versão '+x.version:'Comunicado')
  el('small',a,date(x.created));line(a,x.body)
  if(manage){
   if(x.sent)el('small',a,'Envio solicitado em '+date(x.sent))
   else if(send&&x.body.startsWith('[Público] '))btn(a,'Enviar push',()=>act('push',{id:x.id},'Enviar','Publicar para visitantes e enviar a todos os aparelhos inscritos? Esse envio só pode ser feito uma vez.'),'primary').dataset.newsId=x.id
   btn(a,'Ocultar',()=>act('hide',{id:x.id},'Ocultar','Retirar este comunicado do app?'))
  }
 }
})()
