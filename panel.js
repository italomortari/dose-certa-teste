;(()=>{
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
 #menuFeedback103[hidden],#menuAdmin102[hidden],#menuNews102[hidden],#homeNews102[hidden]{display:none!important}
 `)
 const dlg=el('dialog',document.body);dlg.id='panel102';dlg.setAttribute('aria-label','Dose Certa')
 const head=el('header',dlg),top=el('div',head,null,'row'),title=el('h2',top)
 const nav=el('nav',head),msg=el('div',head),body=el('section',dlg)
 msg.setAttribute('role','status')
 let uid,epoch=0,token,timer,tab,page,search,info,locked=false
 const btn=(p,t,fn,c='')=>{
  const b=el('button',p,t,c);b.type='button';b.onclick=()=>run(fn);return b
 }
 const close=btn(top,'×',()=>{});close.setAttribute('aria-label','Fechar');close.onclick=()=>dlg.close()
 const menu=(id,label,fn)=>{
  const b=btn(byId('menuLogoutBtn').parentNode,label,fn,'dc-button dc-secondary')
  byId('menuLogoutBtn').before(b);b.id=id;b.hidden=true;return b
 }
 const admin=menu('menuAdmin102','Administração',()=>open(true))
 const news=menu('menuNews102','Comunicados',()=>open(false))
 const feedback=menu('menuFeedback103','Ajuda e feedback',async()=>{
  closeMenu(false);title.textContent='Ajuda e feedback';dlg.showModal();await tickets(false,0)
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
  const entries=await rpc(owner?'inbox':'mine',{page:p})
  msg.textContent='';body.replaceChildren();dlg.scrollTop=0
  if(!owner){
   const a=card('Fale com a equipe')
   line(a,'Só você e a administração podem ler esta conversa. Evite senhas, contatos e informações de saúde.')
   const submit=form(a,'Enviar mensagem',async()=>{
    const body=t.value.trim()
    if(body.length<5)throw Error('Descreva o assunto com pelo menos cinco caracteres.')
    await rpc('feedback',{topic:s.value,body});t.value=''
    await tickets(false,0);msg.textContent='Mensagem enviada. Consulte a resposta aqui.'
   })
   const f=a.lastChild,s=el('select',f);s.setAttribute('aria-label','Assunto')
   for(const type of ['Problema','Sugestão','Dúvida'])el('option',s,type)
   const t=input(f,'Mensagem','textarea');t.rows=4;t.minLength=5;t.maxLength=800
   t.placeholder='O que aconteceu? Em qual tela?'
   el('small',f,'Até 800 caracteres • 5 mensagens por dia');submit()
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
 function leave(){
  epoch++;clearTimeout(timer);lock(false)
  if(token)fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token}}).catch(()=>{})
  token=null;body.replaceChildren();nav.replaceChildren();msg.textContent=''
 }
 dlg.oncancel=e=>{if(locked)e.preventDefault()}
 dlg.onclose=leave
 window.addEventListener('online',()=>{if(uid&&!dlg.open)status().catch(()=>{})})
 window.addEventListener('pagehide',()=>{if(dlg.open){dlg.close();leave()}})
 async function rpc(op,args={}){
  const n=epoch
  const headers=['status','subscribe','unsubscribe','mine','feedback','activity','optout'].includes(op)?await api('vault22'):await api('vault22',{}, {access:token})
  if(!valid(n))throw Error()
  const r=await fetch(config.url+'/functions/v1/dc-panel',{method:'POST',headers,cache:'no-store',body:JSON.stringify({op,args}),signal:AbortSignal.timeout(30000)})
  const data=await r.json()
  if(!valid(n))throw Error()
  if(!r.ok)throw Error(data.error||'Não foi possível concluir.')
  return data
 }
 async function status(){
  const n=epoch
  const reg=await navigator.serviceWorker?.getRegistration().catch(()=>null)
  const sub=await reg?.pushManager?.getSubscription().catch(()=>null)
  if(!valid(n))throw Error()
  info=await rpc('status',{sub:sub?{endpoint:sub.endpoint}:null})
  admin.hidden=!info.admin
  const latest=info.news?.[0]
  const newer=latest?.version&&latest.version.localeCompare('1.0.3','pt-BR',{numeric:true})>0
  banner.hidden=!latest
  banner.textContent=latest?(latest.version?(newer?'Nova versão ':'Versão ')+latest.version:'Comunicado')+' · '+latest.body.slice(0,72)+(latest.body.length>72?'…':''):''
  return {reg,sub}
 }
 const prev=window.setMember
 window.setMember=function(next){
  prev(next)
  if(uid!==next?.id){
   if(dlg.open)dlg.close()
   leave();uid=next?.id;info=null;admin.hidden=banner.hidden=true;news.hidden=feedback.hidden=!uid;marked=''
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
  closeMenu(false);title.textContent=owner?'Administração':'Comunicados'
  dlg.showModal()
  if(!owner)return updates()
  const a=card('Confirme sua identidade')
  line(a,'Use sua senha pessoal. O painel fecha após 15 minutos.')
  const submit=form(a,'Abrir painel',async()=>{
   const n=epoch,pass=pw.value;pw.value=''
   msg.textContent='Verificando…'
   const res=await authenticate(member.email,pass)
   if(!valid(n)||!res?.access)return
   token=res.access
   timer=setTimeout(()=>dlg.close(),15*60000)
   await change('summary')
  })
  const pw=input(a.lastChild,'Senha','password');pw.autocomplete='current-password';submit();pw.focus()
 }
 async function updates(){
  msg.textContent='Atualizando…'
  const {reg,sub}=await status()
  msg.textContent='';body.replaceChildren()
  const a=card('Avisos neste aparelho')
  line(a,'Os lembretes pessoais têm uma configuração separada.')
  if(reg?.pushManager&&info.key&&window.Notification){
   const on=info.enabled
   btn(a,on?'Desativar comunicados push':'Ativar comunicados push',async()=>{
    const n=epoch
    if(!on&&await Notification.requestPermission()!=='granted')throw Error('Permita notificações nas configurações do navegador.')
    const s=sub||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:info.key})
    if(!valid(n))return
    await rpc(on?'unsubscribe':'subscribe',{sub:s.toJSON()});await updates()
   })
  }else line(a,'Push indisponível neste navegador.')
  for(const x of info.news)notice(x,false)
  if(!info.news.length)line(body,'Ainda não há comunicados.')
 }
 const tabs={summary:'Resumo',users:'Contas',professionals:'Profissionais',posts:'Feed',news:'Avisos',inbox:'Feedback',metrics:'Indicadores'}
 const verbs={reply:'Resposta salva',created:'Conta criada',grant:'Acesso concedido',revoke:'Acesso retirado',suspend:'Suspensão',restore:'Reativação',approve:'Anúncio aprovado',reject:'Anúncio retirado',dismiss:'Denúncia revisada',delete:'Publicação removida',publish:'Aviso publicado',hide:'Aviso ocultado',push:'Envio solicitado'}
 async function change(key,p=0,q=''){
  tab=key;page=p;search=q;nav.replaceChildren();body.replaceChildren();dlg.scrollTop=0
  for(const k in tabs)btn(nav,tabs[k],()=>change(k),k===key?'primary':'')
  msg.textContent='Carregando…'
  if(key==='inbox')return tickets(true,p)
  const data=await rpc(key==='news'?'summary':key,{page,search})
  msg.textContent=''
  if(key==='metrics')return analytics(data)
  if(key==='summary'){
   const grid=el('div',body,null,'stats')
   for(const [k,l] of Object.entries({total:'Contas',newUsers:'Novas em 7 dias',recent:'Com login em 7 dias',pro:'PRO com acesso ativo¹',paid:'Assinaturas gerenciadas',pending:'Anúncios pendentes',reports:'Itens denunciados',devices:'Inscrições em avisos'})){
    const a=card('',grid);el('b',a,data[k]);el('span',a,l)
   }
   el('small',body,'¹ Inclui cortesias pessoais e exclui testes gratuitos. Logins contam contas distintas. Assinaturas gerenciadas incluem profissionais.')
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
  const res=await rpc(op,args)
  await change(tab,page,search)
  msg.textContent=op==='push'?res.accepted+' de '+res.total+' envios aceitos pelo serviço.':'Alteração salva.'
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
   const labels={name:'Nome',category:'Categoria',registration:'Registro',council:'Conselho',state:'UF',specialty:'Especialidade',city:'Cidade',phone:'Telefone',email:'Contato',address:'Endereço'}
   for(const [k,v] of Object.entries(x.listing))if(typeof v==='string'&&v)line(a,(labels[k]||k)+' · '+v)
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
   if(x.paid_until!=='infinity')btn(a,prof?'Conceder divulgação':'Conceder PRO',()=>act('grant',{id,days:+s.value},'Conceder','Conceder '+s.selectedOptions[0].textContent+' a '+x.email+' sem cobrança? O tempo é somado ao saldo de cortesia.'),'primary')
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
  line(a,'Visível para contas conectadas. O envio de push é opcional e separado.')
  const submit=form(a,'Publicar no app',()=>act('publish',{body:t.value.trim(),version:v.value.trim()},'Publicar','Publicar para todas as contas?'))
  const f=a.lastChild,t=input(f,'Mensagem','textarea');t.maxLength=400;t.minLength=3;t.rows=3
  const v=input(f,'Versão anunciada (opcional)');v.required=false;v.placeholder='1.0.3';v.pattern='[0-9]{1,3}[.][0-9]{1,3}[.][0-9]{1,3}'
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
   else if(send)btn(a,'Enviar push',()=>act('push',{id:x.id},'Enviar','Enviar uma notificação a todos os aparelhos inscritos? Esse envio só pode ser feito uma vez.'),'primary')
   btn(a,'Ocultar',()=>act('hide',{id:x.id},'Ocultar','Retirar este comunicado do app?'))
  }
 }
})()
