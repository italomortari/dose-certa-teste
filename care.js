// Vínculo, benefício e relatório são ações independentes.
(()=>{
 const button=byId('care120'),dlg=document.createElement('dialog')
 dlg.className='dc-sheet';dlg.id='careSheet';dlg.setAttribute('aria-labelledby','careTitle')
 dlg.innerHTML='<header><h2 id="careTitle"></h2><button aria-label="Fechar">×</button></header><div id="careBody"></div><p role="status"></p>'
 document.body.append(dlg)
 const body=byId('careBody'),msg=dlg.lastChild
 let owner,seq=0
 dlg.querySelector('button').onclick=()=>dlg.close()
 function reset(){demo=null;body.onchange=null;seq++;body.replaceChildren();body.inert=false;msg.textContent=''}
 dlg.onclose=()=>{if(!dlg.open)reset()}
 const banner=el('div','',byId('tab-home'))
 byId('tab-home').prepend(banner);banner.id='invite121';banner.hidden=true
 const key='dc121.invite.'+location.pathname
 const incoming=location.hash.match(/^#convite=([A-F0-9]{14})$/i)
 let invite=incoming?.[1].toUpperCase()||''
 try{
  if(invite)sessionStorage.setItem(key,invite)
  else invite=sessionStorage.getItem(key)||''
 }catch{}
 if(incoming)history.replaceState(null,'',location.pathname+location.search)
 window.addEventListener('hashchange',()=>{
  const m=location.hash.match(/^#convite=([A-F0-9]{14})$/i)
  if(!m)return
  invite=m[1].toUpperCase()
  try{sessionStorage.setItem(key,invite)}catch{}
  history.replaceState(null,'',location.pathname+location.search)
  showInvite()
  if(!isBusiness()&&!document.querySelector('dialog[open]'))switchTab('home')
 })
 function forget(){invite='';banner.hidden=true;try{sessionStorage.removeItem(key)}catch{}}
 function showInvite(){
  banner.hidden=!invite||isBusiness()
  if(banner.hidden)return
  banner.replaceChildren()
  el('b','Convite para o Dose Certa',banner)
  el('p','Código '+invite+' · Confira a indicação com sua conta pessoal. Nenhum vínculo é criado automaticamente.',banner)
  const go=el('button',member?'Abrir indicação':'Entrar ou criar conta',banner);go.className='dc-button'
  go.onclick=()=>member?button.click():openAccountModal('login',false)
  el('button','Dispensar',banner).onclick=forget
 }
 let current='',last=0,count=0
 function badge(n){
  count=n
  const h=byId('headerPlan')
  h.removeAttribute('data-alerts')
  if(isBusiness()&&n)h.dataset.alerts=n>99?'99+':String(n)
  button.textContent=isBusiness()?'Meus pacientes e código de indicação'+(n?' · '+n+' '+(n===1?'aviso':'avisos'):''):'Acompanhamento e código de indicação'
 }
 async function poll(force=false){
  if(document.hidden||!remote||!isBusiness()||!member.verified||(!force&&Date.now()-last<45000))return
  const who=member.id,stamp=last=Date.now()
  try{
   const headers=await api('vault22')
   const r=await fetch(config.url+'/rest/v1/rpc/care_120',{method:'POST',headers,body:JSON.stringify({q:{op:'alerts'}}),cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!r.ok)return
   const data=await r.json()
   if(who===member?.id&&last===stamp)badge(Number(data.count)||0)
  }catch{}
 }
 setInterval(()=>poll(),60000)
 document.addEventListener('visibilitychange',()=>poll(true))
 function stats(data){
  const n=data.links.filter(x=>x.accepted).length,pending=data.links.length-n,fresh=data.links.filter(x=>x.fresh).length
  if(!demo){last=Date.now();badge(fresh+pending)}
  const grid=el('div');grid.className='summary121'
  const checks=data.stats?.checks||0,starts=data.stats?.starts||0
  for(const [value,label] of [...(demo?[]:[[data.stats?.views||0,'Visualizações'],[data.stats?.opens||0,'Acessos ao perfil'],[data.stats?.contacts||0,'Cliques em contatos']]),[n,'Pacientes'],[pending,'Solicitações'],[fresh,'Relatórios novos'],[checks,'Conferências'],[starts,'Testes ativados'],[checks?fmt14(Math.round(1000*starts/checks)/10)+'%':'—','Conversão']]){
   const tile=el('div','',grid);el('b',String(value),tile);el('small',label,tile)
  }
  if(!demo)el('small','A Rede conta exibições do cartão, aberturas do perfil e cliques de contas conectadas. São totais aproximados. Cada cartão conta uma visualização por sessão aberta.')
  el('small','Os avisos aparecem no Perfil enquanto o app está aberto. Atualize a lista para ver as novidades. Conversão em teste grátis desde a versão 1.2.1. Cada conferência válida do código conta, inclusive repetições. Trocar o código mantém os totais.')
 }
 function share(a,code){
  const link=new URL('./',location.href).href+'#convite='+code
  const details=el('details','',a)
  el('summary','QR Code e link de convite',details)
  const qr=qrcode(0,'M');qr.addData(link);qr.make()
  const image=el('div','',details);image.className='qr121';image.innerHTML=qr.createSvgTag(5,20,'Convite para o Dose Certa')
  const addr=el('input','',details);addr.readOnly=true;addr.value=link;addr.setAttribute('aria-label','Link de convite');addr.onclick=()=>addr.select()
  const copy=action('Copiar link',async()=>{try{await navigator.clipboard.writeText(link);copy.textContent='Link copiado ✓'}catch{copy.textContent='Toque no link e copie'}},details)
  const wa=el('a','Compartilhar pelo WhatsApp',details)
  wa.className='dc-button';wa.target='_blank';wa.rel='noopener noreferrer'
  wa.href='https://wa.me/?text='+encodeURIComponent('Convite para o teste fechado do Dose Certa. Confira o código '+code+' para testar o PRO por 30 dias se sua conta for elegível. Use apenas dados fictícios. '+link)
 }
 function patients(data){
  const bar=el('div');bar.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:6px'
  for(const [label,n,i] of [['Ativos',data.links.filter(x=>x.accepted).length,3],['Pedidos',data.links.filter(x=>!x.accepted).length,1],['Novos laudos',data.links.filter(x=>x.fresh).length,2]]){
   const b=el('button','',bar);b.type='button';b.style.cssText='border-radius:14px;padding:10px 2px;background:#9364ce21;font-size:11px;font-weight:600'
   const t=el('b',n,b);t.style.cssText='display:block;font-size:22px';b.append(label)
   b.onclick=()=>{search.value='';select.selectedIndex=select.selectedIndex===i?0:i;select.onchange()}
  }
  const search=el('input');search.type='search';search.placeholder='Pesquisar paciente';search.setAttribute('aria-label',search.placeholder)
  const select=el('select');select.setAttribute('aria-label','Filtrar pacientes')
  for(const item of ['Todos','Solicitações','Relatórios novos','Pacientes ativos'])select.add(new Option(item))
  const empty=el('p','Nenhum resultado.');empty.hidden=true
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
  search.oninput=select.onchange=()=>{
   let visible=0
   body.querySelectorAll('.patient121').forEach((a,i)=>{
    const x=data.links[i]
    a.hidden=!norm(x.name).includes(norm(search.value))||![true,!x.accepted,x.fresh,x.accepted][select.selectedIndex]
    if(!a.hidden)visible++
   })
   empty.hidden=!!visible
  }
 }
 function chart(report){
  const series=new Map()
  for(const line of report.split('\n')){
   const [date,fields]=line.split(' • ')
   if(!/^\d{2}\/\d{2}\/\d{4}$/.test(date)||!fields)continue
   for(const field of fields.split(' · ')){
    for(const [name,unit] of Object.values(bioFields)){
     if(!field.startsWith(name+' ')||!field.endsWith(' '+unit))continue
     const raw=field.slice(name.length+1,-unit.length-1)
     if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(raw))continue
     const value=Number(raw.replaceAll('.','').replace(',','.'))
     if(!Number.isFinite(value))continue
     if(!series.has(name))series.set(name,[])
     series.get(name).push({date,value,unit})
    }
   }
  }
  if(!series.size)return
  const box=card('Evolução no relatório')
  const pick=el('select','',box);pick.setAttribute('aria-label','Indicador de evolução')
  for(const name of series.keys())pick.add(new Option(name))
  const plot=el('div','',box)
  pick.onchange=()=>{
   plot.replaceChildren()
   const points=series.get(pick.value),first=points[0],end=points.at(-1)
   el('b',fmt14(end.value)+' '+end.unit+' em '+end.date,plot)
   if(points.length<2){el('p','Uma medida compartilhada. O gráfico aparece a partir de duas.',plot);return}
   const values=points.map(p=>p.value),lo=Math.min(...values),hi=Math.max(...values)
   const coords=values.map((v,i)=>[8+284*i/(values.length-1),hi===lo?52:95-85*(v-lo)/(hi-lo)])
   const graph=el('div','',plot)
   graph.innerHTML='<svg role="img" aria-label="Evolução por registro" viewBox="0 0 300 105"><path d="M8 10H292 M8 52H292 M8 95H292" stroke="#ded5eb"/><polyline points="'+coords.join(' ')+'" fill="none" stroke="#6730a3" stroke-width="3"/>'+coords.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#6730a3"/>').join('')+'</svg>'
   const diff=end.value-first.value
   el('p','Início em '+first.date+' · '+fmt14(first.value)+' '+end.unit,plot)
   el('small','Variação por período · '+delta14(diff)+' '+(end.unit==='%'?'p.p.':end.unit)+' · '+values.length+' registros',plot)
  }
  pick.onchange()
 }
 let demo=null
 function startDemo(){
  demo={verified:true,stats:{checks:6,starts:2},links:[
   {id:'new',name:'Lucas • Exemplo',accepted:false,available:true},
   {id:'example',name:'Ana • Exemplo',visits124:[{at:new Date(Date.now()-86400000).toISOString(),kind:'Consulta',status:'Realizada'}],accepted:true,available:true,fresh:true,sent:new Date().toISOString(),report:'01/11/2026 • Peso 75 kg\n01/12/2026 • Peso 74 kg',history:[{id:'prev',sent:'2026-11-02T15:00Z',report:'01/11/2026 • Peso 75 kg'}]}
  ]}
  return list()
 }
 function simulate(op,q){
  if(op==='list')return demo
  const x=demo.links.find(a=>a.id===q.id)
  if(op==='remove')demo.links=demo.links.filter(a=>a!==x)
  if(op==='accept')x.accepted=true
  if(op==='note'||op==='goal')x[op]=q.value
  if(op==='ask')x.requested=true
  if(op==='visit')Object.assign(x,{visit:q.when,kind:q.kind})
  if(op==='cancel'||op==='complete124'){
   x.visits124=[{at:x.visit,kind:x.kind,status:op==='cancel'?'Cancelada':'Realizada'},...x.visits124||[]];x.visit=null
  }
  if(op==='read'){x.fresh=false;return {report:x.report}}
  if(op==='history')return x.history[0]
  return {}
 }
 function devices(){
  const box=el('details');el('summary','Avisos com o app fechado',box)
  const line=el('p','Avisos genéricos de acompanhamento durante sua sessão neste aparelho. Dependem de internet e da permissão do sistema.',box)
  let info,sub,reg
  const toggle=action('Verificar notificações',async()=>{
   try{
    if(!info){
     reg=await navigator.serviceWorker.getRegistration()
     if(!reg?.active||!reg.pushManager)throw Error()
     sub=await reg.pushManager.getSubscription()
     info=await call('device',{mode:'status',sub:{endpoint:sub?.endpoint}})
    }else{
     if(!info.on){
      if(await Notification.requestPermission()!=='granted'){line.textContent='Permita notificações nas configurações do navegador.';return}
      sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:info.key})
     }
     info=await call('device',{mode:info.on?'off':'on',sub:sub.toJSON()})
    }
    line.textContent=info.on?'Ativados para esta sessão.':'Desativados neste aparelho.'
    toggle.textContent=info.on?'Desativar avisos':'Ativar avisos'
   }catch{line.textContent='Confira a conexão e as permissões. Reabra o app para tentar de novo.'}
  },box)
 }
 function showReport(x,r,stamp){
  if(!r.report)throw Error(errors.denied)
  page('Relatório');el('h3',x.name);el('small','Dados informados pelo paciente em '+new Date(stamp).toLocaleString('pt-BR'))
  chart(r.report);el('pre',r.report)
  action('Imprimir / Salvar PDF',()=>{
   const paper=el('article','',document.body);paper.id='print122'
   el('h1','Dose Certa · Acompanhamento'+(demo?' · Demonstração':''),paper)
   el('h2',(demo||isBusiness()?x.name:profileName())+' · '+new Date(stamp).toLocaleString('pt-BR'),paper)
   el('pre',r.report,paper);el('p','Registros informados pelo paciente. Sem avaliação clínica.',paper)
   try{window.print()}finally{paper.remove()}
  })
  action('Voltar',()=>list())
 }
 function tools(x,a,pro){
  const id=x.id,box=el('details','',a)
  el('summary','Metas, consultas e histórico',box)
  const update=async(op,args={})=>{await call(op,{id,...args});await list(demo?'Simulação atualizada.':'Acompanhamento atualizado.')}
  if(x.requested){
   el('strong',pro?'Atualização solicitada':'O profissional pediu um novo relatório.',a)
   if(!pro)action('Dispensar pedido',()=>update('dismiss'),a)
  }else if(pro)action('Solicitar novo relatório',()=>update('ask'),box)
  function editor(key,title,max){
   const label=el('label',title,box),field=el('textarea','',box)
   field.id=key+'-'+id;label.htmlFor=field.id;field.maxLength=max;field.value=x[key]||''
   action('Salvar '+(key==='note'?'observação':'meta'),()=>update(key,{value:field.value.trim()}),box)
  }
  if(x.goal){
   el('p',(x.done?'Meta concluída · ':'Meta compartilhada · ')+x.goal,a)
   if(!pro)action(x.done?'Reabrir meta':'Concluir meta',()=>update('done',{goal:x.goal}),a)
  }
  if(pro){
   editor('goal','Meta compartilhada com o paciente',180)
   editor('note','Observação privada do profissional',2000)
   el('small','Apague o texto e salve para remover. A observação não entra no PDF.',box)
  }
  if(x.visit){
   el('p',x.kind+' · '+new Date(x.visit).toLocaleString('pt-BR')+' · '+(Date.parse(x.visit)<=Date.now()?'Aguardando registro do profissional':x.confirmed?'Confirmada':'Aguardando confirmação'),a)
   if(!pro&&!x.confirmed&&Date.parse(x.visit)>Date.now())action('Confirmar horário',()=>update('confirm',{when:x.visit}),a)
   if(pro&&Date.parse(x.visit)<=Date.now())action('Marcar como realizada',async()=>{if(await ask23('Registrar a consulta como realizada no histórico de ambos?','Registrar'))await update('complete124',{when:x.visit})},box,true)
   action('Cancelar horário',async()=>{if(await ask23('Cancelar este horário?','Sim'))await update('cancel',{when:x.visit})},box)
  }else if(pro){
   const kind=el('select','',box);kind.setAttribute('aria-label','Tipo de atendimento')
   for(const k of ['Consulta','Retorno'])kind.add(new Option(k))
   const date=el('input','',box);date.type='datetime-local';date.required=true;date.min=local14();date.setAttribute('aria-label','Data e hora local')
   el('small','Horário local do aparelho · '+Intl.DateTimeFormat().resolvedOptions().timeZone,box)
   action('Propor horário',()=>{if(!date.value||new Date(date.value)<=new Date()){el('p','Escolha data e hora futuras.',box);return}return update('visit',{when:new Date(date.value).toISOString(),kind:kind.value})},box)
  }
  el('b','Relatórios anteriores',box)
  if(!x.history?.length)el('small','Nenhuma versão anterior compartilhada.',box)
  for(const h of x.history||[]){
   action('Abrir · '+new Date(h.sent).toLocaleString('pt-BR'),async()=>showReport(x,await call('history',{id,entry:h.id}),h.sent),box)
   if(!pro)action('Retirar esta versão',async()=>{if(await ask23('Remover esta versão anterior?','Retirar'))await update('erase',{entry:h.id})},box)
  }
 }
 const paint=window.paintAccount
 window.paintAccount=function(){
  paint()
  button.hidden=!member||!remote
  if(current!==member?.id){current=member?.id;last=0;count=0}
  badge(count);showInvite();poll()
  if(dlg.open&&(owner!==member?.id||isBusiness()&&!pro122()&&body.querySelector('.patient121,pre,.summary121'))){reset();dlg.close()}
 }
 const errors={invalid_code:'Código inválido, expirado ou substituído. Confira com o profissional.',used:'Você já usou um código de teste.',existing_plan:'Seu PRO atual já cobre este benefício.',denied:'Acesso indisponível. Atualize a lista.',linked:'Já existe um vínculo. Confira a lista antes de solicitar novamente.',session:'Entre novamente com uma conta confirmada.'}
 async function call(op,args={}){
  if(demo)return simulate(op,args)
  const token=seq,headers=await api('vault22')
  const check=()=>{if(token!==seq||!dlg.open||owner!==member?.id)throw Error()}
  check()
  const r=await fetch(config.url+'/rest/v1/rpc/care_120',{method:'POST',headers,body:JSON.stringify({q:{op,...args}}),cache:'no-store',signal:AbortSignal.timeout(20000)})
  check();const data=await r.json();check()
  if(!r.ok)throw Error(errors[data.message]||'Não foi possível concluir. Atualize para conferir o resultado.')
  return data
 }
 async function run(fn){
  if(body.inert)return
  const token=seq
  body.inert=true;msg.textContent='Aguarde…'
  try{await fn();if(token===seq)msg.textContent=''}
  catch(e){if(token===seq){msg.textContent=e instanceof Error&&Object.values(errors).includes(e.message)?e.message:'Confira sua conexão e atualize para verificar o resultado.';msg.scrollIntoView({block:'nearest'})}}
  finally{if(token===seq)body.inert=false}
 }
 function el(tag,text='',parent=body){const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
 function action(label,fn,parent=body,main=false){
  const b=el('button',label,parent);b.className='dc-button'+(main?'':' dc-secondary');b.type='button';b.onclick=()=>run(fn);return b
 }
 function page(title){dlg.classList.remove("pro13");body.onchange=null;
  byId('careTitle').textContent=title;body.replaceChildren();dlg.scrollTop=0
 }
 function card(title){const a=el('section');el('h3',title,a);return a}
 async function list(note=''){
  const data=await call('list'),pro=!!demo||isBusiness()
  page(pro?'Meus pacientes':'Acompanhamento')
  if(pro){
   dlg.classList.add('pro13')
   const bar=el('div');bar.className='tools13'
   action('Área pessoal',()=>{dlg.close();switchTab('home')},bar)
   action('Sugerir recurso',()=>window.suggest13(),bar)
   action('Atualizar painel',()=>list(),bar)
  }
  if(note)el('strong',note)
  el('small','Teste fechado · Use apenas dados fictícios.')
  if(demo){
   el('strong','Painel de demonstração · Pacientes fictícios. Os exemplos são reiniciados ao fechar. Sugestões enviadas chegam à equipe.')
   action('Voltar à minha conta',()=>{demo=null;return list()})
   stats(data)
  }else{
   if(data.demo)action('Testar painel profissional',startDemo,body,true)
   devices()
  }
  if(pro&&!demo){
   if(data.verified)stats(data)
   const a=card('Seu código de indicação')
   if(!data.verified)el('p','Para gerar o código, é preciso ter perfil verificado e acesso profissional ativo.',a)
   else{
    el('p','Cada conta pessoal elegível pode testar o PRO por 30 dias. O código vale enquanto o perfil estiver verificado e ativo ou até ser substituído. Não dá acesso ao Diário.',a)
    if(data.code){
     const code=el('code',data.code,a);share(a,data.code)
     action('Copiar código',async()=>{try{await navigator.clipboard.writeText(data.code);code.textContent=data.code+' ✓'}catch{code.focus();el('p','Toque e segure o código para copiar.',a)}},a,true)
    }
    action(data.code?'Substituir código':'Gerar código',async()=>{
     if(data.code&&!await ask23('O código antigo deixará de funcionar. Vínculos e testes ativos serão mantidos.','Substituir'))return
     await call('generate');await list()
    },a,!data.code)
   }
  }else if(!demo){
   const a=card('Recebeu um código?')
   el('p','Confira o nome do profissional antes de continuar. Você escolhe se quer pedir acompanhamento.',a)
   const input=el('input','',a);input.placeholder='Código de indicação';input.setAttribute('aria-label',input.placeholder);input.autocomplete='off';input.maxLength=24;input.value=invite
   action('Conferir código',async()=>{
    const code=input.value.toUpperCase().replace(/[\s-]/g,'')
    if(!/^[A-F0-9]{14}$/.test(code))throw Error(errors.invalid_code)
    const info=await call('lookup',{code})
    forget();page('Indicação');const box=card(info.label)
    if(data.used||paid())el('p',data.used?'Teste por indicação já utilizado.':'Você já tem PRO ativo. Seu plano será mantido.',box)
    else{
     el('p','30 dias de PRO a partir de hoje, sem cobrança automática. Uma vez por conta. O prazo inclui os dias restantes do teste inicial. Nenhum vínculo será criado.',box)
     action('Ativar 30 dias grátis',async()=>{
      const r=await call('redeem',{code})
      setMember({...member,trialUntil:r.until})
      box.replaceChildren();el('strong','PRO ativado até '+shortDate(r.until)+'.',box);el('p',info.label,box)
     },box,true)
    }
    if(!info.linked){
     const link=card('Acompanhamento opcional')
     el('p','Ao solicitar, você compartilha seu nome com este profissional. Depois do aceite, você decide se envia um relatório.',link)
     action('Solicitar acompanhamento',async()=>{await call('request',{code});await list('Solicitação enviada.')},link)
    }else el('p','Confira o vínculo na lista de acompanhamento.')
    action('Voltar',()=>list())
   },a,true)
  }
  const timeline=data.links.flatMap(x=>[...(x.visit?[{at:x.visit,kind:x.kind,status:Date.parse(x.visit)<=Date.now()?'Aguardando registro':x.confirmed?'Confirmada':'A confirmar'}]:[]),...(x.visits124||[])].map(v=>({...v,name:x.name})))
  if(timeline.length){
   const a=card('Consultas e retornos')
   const sel=el('select','',a);sel.setAttribute('aria-label','Período das consultas')
   for(const label of ['Próximas','Histórico','Canceladas'])sel.add(new Option(label))
   const rows=el('div','',a)
   const group=v=>v.status==='Cancelada'?2:Date.parse(v.at)>Date.now()?0:1
   sel.selectedIndex=Math.min(...timeline.map(group))
   sel.onchange=()=>{
    rows.replaceChildren()
    const i=sel.selectedIndex
    for(const v of timeline.filter(v=>group(v)===i).sort((a,b)=>(i?-1:1)*(Date.parse(a.at)-Date.parse(b.at)))){
     const row=el('div','',rows);row.style.cssText='padding:12px 0;border-bottom:1px solid #aa91bf55'
     el('b',v.kind+' · '+v.name,row);el('p',new Date(v.at).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})+' · '+v.status,row)
    }
    if(!rows.childElementCount)el('p','Nenhuma consulta nesta seção.',rows)
   }
   sel.onchange()
  }
  el('h3',pro?'Solicitações e pacientes':'Meus profissionais')
  if(!data.links.length)el('p','Nenhum vínculo por enquanto.')
  if(pro&&data.links.length)patients(data)
  for(const x of data.links){
   const a=card(x.name),id=x.id
   if(!pro&&x.category)el('small',category128(x.category),a)
   if(pro){a.className="patient121";if(x.fresh)el("strong","Novo relatório",a)}
   el('small',!x.available?'Profissional indisponível':!x.accepted?'Aguardando aceite':x.sent?'Relatório enviado em '+shortDate(x.sent):'Vínculo ativo · Sem relatório',a)
   if(pro&&!x.accepted)action('Aceitar',async()=>{await call('accept',{id});await list('Vínculo aceito.')},a,true)
   if(x.sent){
    action('Ver relatório',async()=>{
     const r=await call('read',{id});showReport(x,r,x.sent);if(pro&&!demo)poll(true)
    },a,true)
    if(!pro)action('Retirar relatório',async()=>{if(await ask23('Retirar todos os relatórios deste vínculo?','Retirar')){await call('clear',{id});await list('Relatório retirado.')}},a)
   }
   if(!pro&&x.accepted&&x.available)action(x.sent?'Atualizar relatório':'Preparar relatório',()=>{if(entitled())prepare(x);else{dlg.close();openProModal(false)}},a,!x.sent)
   if(x.accepted&&x.available)tools(x,a,pro)
   const label=x.accepted?'Encerrar vínculo':pro?'Recusar':'Cancelar solicitação'
   action(label,async()=>{if(await ask23(x.accepted?'Encerrar o vínculo e apagar relatórios, meta, horários, histórico de consultas e observação privada? Cópias já feitas não podem ser recuperadas. Seu plano não muda.':label+'?',label)){await call('remove',{id});await list('Vínculo removido.')}},a)
  }
  action('Atualizar lista',()=>list())
 }
 function prepare(x){
  page('Compartilhar relatório');el('h3','Para '+x.name)
  el('p','Selecione o período e as informações. A prévia mostra exatamente o que será enviado.')
  const span=el('select');span.setAttribute('aria-label','Período')
  for(const n of [30,90,0])span.add(new Option(n?'Últimos '+n+' dias':'Todo o histórico',n))
  const doctor=x.category==='Médico(a)',limited=!doctor&&x.category!=='Nutricionista'
  el('p',category128(x.category||'Profissional')+' · '+(doctor?'Acompanhamento médico':limited?'Acompanhamento corporal. Apenas peso, altura e circunferências.':'Acompanhamento nutricional. Apenas peso, medidas e bioimpedância.'))
  const chosen={}
  for(const [key,name] of Object.entries({weight:'Peso',bio:'Outras medidas e bioimpedância',dose:'Medicamentos e locais',symptom:'Sintomas'})){
   if(!doctor&&['dose','symptom'].includes(key))continue
   const line=el('label'),check=el('input','',line);check.type='checkbox';line.append(limited&&key==='bio'?'Altura e circunferências':name);chosen[key]=check
  }
  const view=el('pre')
  let keep
  if(x.sent){
   const line=el('label');keep=el('input','',line);keep.type='checkbox';line.append('Manter também os relatórios anteriores disponíveis para este profissional')
  }
  el('p','Esta cópia fica no servidor. Sem marcar a opção de histórico, o envio apaga as versões anteriores. Só será atualizada quando você enviar outra. Você pode retirar o acesso, mas não apagar cópias já feitas pelo destinatário.')
  const consent=el('label'),agree=el('input','',consent);agree.type='checkbox'
  consent.append('Autorizo compartilhar os dados de saúde desta prévia com '+x.name+' para acompanhamento.')
  const send=action('Autorizar e enviar',async()=>{
   if(!entitled())return list()
   await call('send',{id:x.id,report:view.textContent,keep:!!keep?.checked,previous:x.sent});await list('Relatório enviado para '+x.name+'.')
  },body,true)
  action('Cancelar',()=>list())
  function preview(e){
   if(e?.target!==agree)agree.checked=false
   const d=new Date();d.setDate(d.getDate()-Number(span.value)+1)
   const start=+span.value?local14(d).slice(0,10):'',lines=[]
   for(const r of [...trackLog(),...getDiaryEntries().map(v=>({...v,at:v.date,kind:'full'}))].sort((a,b)=>a.at.localeCompare(b.at))){
    const date=r.at.slice(0,10)
    if(date<start||date>day15())continue
    const bits=[]
    for(const [k,[name,unit]] of Object.entries(bioFields))if((!limited||['weight','height','waist','abdomen','hip'].includes(k))&&chosen[k==='weight'?'weight':'bio'].checked&&r[k]!=null&&r[k]!==''&&Number.isFinite(+r[k]))bits.push(name+' '+fmt14(r[k])+' '+unit)
    if(chosen.dose?.checked&&r.med&&r.med!=='Sem medicamento')bits.push([r.med,+r.dose>0?fmt14(r.dose)+' mg':'',r.route,r.site].filter(Boolean).join(' · '))
    if(chosen.symptom?.checked){if(r.kind==='symptom')bits.push(describe14(r));if(Array.isArray(r.symptoms))bits.push(...r.symptoms)}
    if(bits.length)lines.push(date14(date)+' • '+bits.join(' · '))
   }
   const report=lines.join('\n')
   send.disabled=!agree.checked||!report||report.length>60000
   view.textContent=report.length>60000?'Reduza o período ou a quantidade de informações.':report||'Nenhum registro selecionado.'
  }
  body.onchange=preview;preview()
 }
 navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.kind==='care122'&&!document.querySelector('dialog[open]'))switchTab('menu')})
 if(location.hash==='#care122'){history.replaceState(null,'',location.pathname);window.addEventListener('load',()=>switchTab('menu'))}
 window.openPro13=()=>{
  if(!member||!remote||dlg.open)return
  reset();owner=member.id;page('Painel profissional');dlg.showModal()
  run(async()=>{
   if(isBusiness())return list()
   const data=await call('list')
   if(data.demo)return startDemo()
   el('p','Acesso profissional indisponível para esta conta.')
  })
 }
 button.onclick=()=>{
  if(!member||!remote)return
  reset();owner=member.id;page('Acompanhamento');action('Atualizar lista',()=>list());dlg.showModal();run(()=>list())
 }
})()
