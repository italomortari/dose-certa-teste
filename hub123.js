window.hub123=(()=>{
 const home=byId('tab-home'),bell=byId('bell123'),dlg=byId('hub123'),body=dlg.querySelector('section'),hero=home.querySelector('#king').closest('#tab-home>div')
 const defaults={stats129:true,quick129:true,alerts129:true,hide129:false,theme:'light',agenda:true,med:true,quiz:true,shortcuts:true,quick:true,links:true,first:false}
 const modules={med:home.querySelector(':scope>.bg-gradient-to-br'),quiz:home.querySelector(':scope>button[onclick*="papo"]'),shortcuts:home.querySelector('.dc-shortcuts'),quick:home.querySelector(':scope>.grid'),links:home.querySelector(':scope>.space-y-3')}
 const labels={stats129:'Evolução e metas PRO',quick129:'Ações rápidas',alerts129:'Últimos avisos',hide129:'Ocultar dados pessoais no início',agenda:'Resumo da agenda',first:'Agenda antes do King',med:'Medidor virtual',quiz:'Papo Reto',shortcuts:'IMC e contracepção',quick:'Conhecimento e Diário',links:'Lembretes, jornada e rede'}
 const who=()=>member?.id||'guest',pref=()=> 'dc123.settings.'+who()
 let uid='',cache={},stamp=0,epoch=0,offline=false,screen='',prefs,filter='Todas'
 const media=matchMedia('(prefers-color-scheme: dark)')
 const node=(tag,label,parent=body)=>{const n=document.createElement(tag);n.textContent=label;parent.append(n);return n}
 function btn(label,fn,parent=body){const b=node('button',label,parent);b.type='button';b.onclick=fn;return b}
 let darkRules=false
 // Reuse the app's component selectors to adapt light surfaces, borders and text.
 function darkPalette(){
  if(darkRules)return
  darkRules=true
  const sheet=document.createElement('style')
  const out=[]
  for(const ss of document.styleSheets){
   if(ss.href?.includes('hub123.css'))continue
   let rules;try{rules=ss.cssRules}catch{continue}
   for(const rule of rules){
    const s=rule.style,sel=rule.selectorText
    if(!sel||!s||sel.includes('kingCover')||sel.includes('::backdrop')||s.backgroundImage?.includes('gradient'))continue
    const props=[]
    for(const key of ['background-color','color','border-color']){
     const raw=s.getPropertyValue(key)
     const m=raw.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([.\d]+))?\)$/)||raw.match(/^rgb\((\d+) (\d+) (\d+) \/ var\(/)
     if(!m||+m[4]<.65)continue
     const [r,g,b]=m.slice(1,4).map(Number),avg=(r+g+b)/3
     let val
     if(key==='color'&&avg<161)val=r>g*1.6&&r>b?'#ffb7ba':g>r*1.4&&g>b?'#8be3c5':b-r>34&&b-g>44?'var(--purple)':avg>98?'var(--hint)':'var(--ink)'
     if(key==='background-color'&&avg>185)val=avg>248?'var(--surface)':r>g+23&&g>b+15?'#463322':r>g+18?'#492437':g>r+18?'#183c39':'var(--sub)'
     if(key==='border-color'&&avg>175)val='#493e5c'
     if(val)props.push(key+':'+val)
    }
    if(props.length)out.push(':is(html.night123) :is('+sel+'){'+props.join(';')+'}')
   }
  }
  sheet.media='screen';sheet.textContent=out.join('\n');document.head.append(sheet)
 }
 function theme(){
  const dark=prefs.theme==='dark'||prefs.theme==='auto'&&media.matches
  if(dark)darkPalette()
  document.documentElement.classList.toggle('night123',dark)
  document.querySelector('meta[name=theme-color]').content=dark?'#171222':'#351358'
 }
 function layout(){
  theme()
  for(const [key,n] of Object.entries(modules))if(n)n.hidden=!prefs[key]
  if(prefs.first)hero.before(box);else hero.after(box)
  box.hidden=!prefs.agenda
 }
 const box=node('div','',home);box.id='today123'
 function title(t,mode){
  screen=mode;byId('hubTitle').textContent=t;body.replaceChildren()
  if(!dlg.open){dlg.showModal();dlg.scrollTop=0}
 }
 function settings(){
  title('Personalizar início','settings')
  const draft={...prefs}
  const label=node('label','Aparência'),select=node('select','',label)
  for(const [val,name] of [['light','Claro'],['dark','Escuro'],['auto','Seguir o celular']])select.add(new Option(name,val))
  select.value=draft.theme
  node('h3','Mostrar no início')
  const checks={}
  for(const [key,name] of Object.entries(labels)){
   const row=node('label',name),c=node('input','',row);c.type='checkbox';c.checked=draft[key];checks[key]=c
  }
  btn('Salvar preferências',()=>{
   const next={theme:select.value};for(const [k,c] of Object.entries(checks))next[k]=c.checked
   try{persist(pref(),next)}catch{return node('p','Sem espaço para salvar neste aparelho.')}
   prefs=next;layout();dlg.close();switchTab('home')
  }).className='dc-button'
  btn('Restaurar padrão',()=>{select.value=defaults.theme;for(const [k,c] of Object.entries(checks))c.checked=defaults[k]}).className='dc-button dc-secondary'
  node('small','Preferências deste perfil neste navegador. O SOS e as orientações de segurança continuam disponíveis.')
 }
 const links=()=>cache.links||[]
 const visits=()=>links().filter(x=>x.visit&&Number.isFinite(Date.parse(x.visit))).map(x=>({date:local14(new Date(x.visit)).slice(0,10),time:local14(new Date(x.visit)).slice(11,16),label:(x.kind||'Consulta')+' · '+x.name,detail:x.confirmed?'Confirmada':'Aguardando confirmação',type:'Consulta'}))
 function agenda(){
  const now=new Date(),today=day15(),items=visits().filter(x=>x.date>=today)
  if(entitled()){
   const logs=applications115()
   for(const r of readList(RKEY)){
    let d=next23(r,now)
    if(!d)continue
    if(r.med115&&logs.some(x=>x.med===r.med115&&x.at.startsWith(local14(d).slice(0,10))))d=next23(r,new Date(+d+60000))
    if(d)items.push({date:local14(d).slice(0,10),time:r.time,label:r.med115||r.title,detail:r.med115?'Aplicação prevista':r.kind128||'Lembrete',pref89:notify89.category(r),type:'Lembrete'})
   }
  }
  return items.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 }
 const closeGo=fn=>()=>{dlg.close();fn()}
 const care=closeGo(()=>byId('care120').click())
 function calendar(date){
  dlg.close()
  if(!entitled()){if(member)care();else openAccountModal('login');return}
  open15('calendar')
  if(date){selected15=date;calendar15()}
  refresh()
 }
 function item(x,parent){
  const b=btn('',x.type==='Consulta'?care:()=>calendar(x.date),parent);b.className='event123'
  const when=node('span',x.date===day15()?'Hoje':date14(x.date).slice(0,5),b)
  node('b',x.time,when)
  const text=node('div','',b);node('b',x.label,text);node('small',x.detail,text);node('span','›',b)
 }
 function summary(){
  if(!prefs)return
  box.replaceChildren()
  const line=node('div','',box);line.className='line123'
  node('h3','Minha agenda',line);if(!window.dc129)btn('Personalizar',settings,line)
  box.hidden=!prefs.agenda||!member
  if(!member)return
  const rows=agenda()
  if(prefs.hide129)node('p','Detalhes ocultos.',box)
  else if(rows.length)for(const x of rows.filter((x,i)=>!i||x.date===day15()).slice(0,3))item(x,box)
  else node('p',offline?'Agenda online indisponível.':!stamp?'Consultando agenda…':'Nenhum compromisso próximo.',box)
  btn('Ver agenda →',showAgenda,box)
  if(entitled()){const w=btn('Minha semana',()=>week(),box);w.style.marginLeft='16px'}
 }
 function showAgenda(fetchLatest=true){
  title('Minha agenda','agenda')
  if(entitled())btn('Calendário completo',()=>calendar(),body).className='dc-button'
  node('h3','Próximos compromissos')
  node('small','Horário local. Mostramos a próxima ocorrência de cada lembrete. As repetições ficam no calendário.')
  const rows=agenda()
  rows.forEach(x=>item(x,body))
  if(!rows.length)node('p','Nenhum compromisso disponível.')
  if(offline)node('p','Sem conexão com a agenda de consultas. Confira de novo ao reconectar.')
  if(entitled())btn('Gerenciar lembretes',closeGo(()=>switchTab('lembretes'))).className='dc-button dc-secondary'
  if(member)btn('Abrir acompanhamento',care).className='dc-button dc-secondary'
  if(fetchLatest)refresh()
 }
 function alerts(){
  if(!member)return []
  const a=[],seen=Date.parse(stored('dc17.'+uid+'.seen'))||0,news=stored('dc123.news.'+uid)||0
  const words={mention:'mencionou você',reply:'respondeu à sua publicação',follow:'começou a seguir você',like:'curtiu sua publicação'}
  const add=(group,tab,label,detail,unread,go)=>a.push({group,tab,label,detail,unread,go})
  for(const x of links()){
   const msg=x.pending?'Solicitação de acompanhamento':x.fresh?'Novo relatório':x.requested?'Atualização solicitada':x.visit&&!x.confirmed&&!isBusiness()&&Date.parse(x.visit)>Date.now()?'Horário para confirmar':''
   if(msg&&(!msg.startsWith('Horário')||notify89.allow('visit')))add('Acompanhamento profissional','menu',msg,x.name,true,care)
  }
  if(entitled()){
   const freq=stored(key125('freq'))??7
   if(freq&&(trackLog().length||getDiaryEntries().length||readList(GKEY).length||readList(RKEY).length||readList('dc15.stock.'+uid).length||readList('doseCerta.food114.'+uid).length)){
    if(!stored(key125('since')))try{persist(key125('since'),Date.now())}catch{}
    if(Date.now()-(stored(key125('last'))||stored(key125('since'))||Date.now())>=freq*86400000)add('Conta','menu','Revise seu backup','Confira se você guardou uma cópia recente.',true,cadence)
   }
   for(const x of readList('dc15.stock.'+uid))if(notify89.allow('med')&&x.count<=x.limit)add('Agenda','diario','Estoque baixo',x.name+' · '+x.count,true,closeGo(()=>open15('stock')))
   for(const x of agenda())if(x.date===day15()&&notify89.allow(x.pref89||'visit'))add('Agenda','diario',x.label,x.detail+' · '+x.time,true,()=>calendar(x.date))
  }
  for(const x of cache.alerts||[])if(notify89.allow(x.type))add('Comunidade','feed',(x.name||'Alguém')+' '+(words[x.type]||'interagiu com você'),shortDate(x.at),Date.parse(x.at)>seen,closeGo(()=>social17.open123(x.handle)))
  if(notify89.allow('news'))for(const x of window.boardNotices129?.()||[])add('Comunicados','menu',x.title,x.body,!(stored('dc11.seen.'+uid)||[]).includes(x.id),closeGo(()=>boardRead129(x)))
  for(const x of cache.news||[])if(notify89.allow(x.version?'version':'news'))add('Comunicados','news',x.version?'Versão '+x.version:'Comunicado',x.body,Date.parse(x.created)>news,closeGo(()=>{readNews();byId('menuNews102').click()}))
  return a
 }
 function readNews(){if(member&&cache.news?.length)persist('dc123.news.'+uid,Math.max(...cache.news.map(x=>Date.parse(x.created)||0)));paint()}

 function preferences(){
  title('Preferências de avisos','prefs89')
  const current=uid,inputs={}
  node('small','Comunidade e comunicados seguem a conta. Os lembretes seguem este aparelho. A agenda continua completa mesmo com avisos desligados.')
  for(const [k,label] of Object.entries(notify89.labels)){
   const row=node('label',label);row.className='pref89'
   const c=inputs[k]=node('input','',row)
   c.type='checkbox';c.checked=notify89.allow(k);c.dataset.pref=k
  }
  node('small','Os comunicados públicos têm uma inscrição separada em “Avisos neste aparelho”, que continua após sair.')
  const msg=node('p','');msg.setAttribute('role','status')
  const save=btn('Salvar preferências',async()=>{
   save.disabled=true
   try{
    await notify89.sync(Object.fromEntries(Object.entries(inputs).map(([k,c])=>[k,c.checked])))
    if(current!==uid)return
    renderReminders();paint()
    if(dlg.open&&screen==='prefs89')center()
   }catch{msg.textContent='Falha ao salvar. Confira sua conexão e tente novamente.'}
   finally{save.disabled=false}
  })
  save.className='dc-button'
  btn('Voltar',center).className='dc-button dc-secondary'
 }
 function center(){
  title('Notificações','center')
  const controls=node('div','');controls.className='tabs123 filters89'
  if(member)btn('Preferências',preferences,controls)
  btn('Avisos neste aparelho',closeGo(()=>alerts128()),controls)
  if(!member){
   node('h3','Comunicados públicos')
   for(const x of window.boardNotices129?.()||[])btn(x.title,closeGo(()=>boardRead129(x))).className='notice123'
   const box=node('div','Buscando avisos…')
   visitor128('check',null).then(({news})=>{
    box.replaceChildren()
    for(const x of news){
     const b=node('article','',box);b.className='notice123'
     node('b',x.version?'Versão '+x.version:shortDate(x.sent),b)
     node('span',x.body.replace(/^\[Público\] /,''),b)
    }
    if(!news.length)box.textContent='Nenhum comunicado público.'
   }).catch(()=>box.textContent='Não foi possível atualizar os comunicados.')
   btn('Entrar para ver avisos pessoais',closeGo(()=>openAccountModal('login'))).className='dc-button'
   return
  }
  const tabs=node('div','');tabs.className='tabs123 filters89'
  for(const s of ['Todas','Comunidade','Agenda','Comunicados','Conta','Acompanhamento profissional'])btn(s,()=>{filter=s;center()},tabs).setAttribute('aria-pressed',filter===s)
  const rows=alerts().filter(x=>filter==='Todas'||filter===x.group)
  if(offline)node('small','Falha ao atualizar. Os avisos online podem estar desatualizados.')
  if(!rows.length)node('p',remote&&!stamp&&!offline?'Buscando avisos…':'Nenhum aviso por aqui.')
  for(const x of rows){
   const b=btn('',x.go);b.className='notice123'
   node('small',x.group+(x.unread?' •':'') ,b);node('b',x.label,b);node('span',x.detail,b)
  }
  if(filter==='Todas'&&rows.some(x=>x.unread&&(x.group==='Comunidade'||x.tab==='news')))btn('Marcar Feed e comunicados como lidos',()=>{
   if(cache.alerts?.length)persist('dc17.'+uid+'.seen',cache.alerts[0].at)
   readNews();social17.redraw123();center()
  }).className='dc-button dc-secondary'
  btn('Atualizar',()=>refresh(true)).className='dc-button'
  node('small','Pedidos e alertas de hoje ou de estoque ficam destacados enquanto estiverem pendentes.')
 }
 function paint(){
  if(uid!==who())return
  if(openWeek&&openWeek.hidden===!!entitled())intro()
  summary()
  const all=alerts(),rows=all.filter(x=>x.unread)
  window.dc129?.paint({prefs,hero,box,settings,all,agenda:agenda()})
  for(const n of [bell,...document.querySelectorAll('.dc-nav .nav-btn')]){
   const count=rows.filter(x=>n===bell||(x.tab==='news'?'menu':x.tab)===n.dataset.tab).length
   n.classList.toggle('dot123',!!count)
   if(n===bell)n.setAttribute('aria-label','Notificações · '+count+' pendentes')
  }
 }
 async function refresh(force=false){
  if(!member||!remote||document.hidden||(!force&&Date.now()-stamp<45000))return
  const n=++epoch
  try{
   const headers=await api('vault22')
   if(n!==epoch)return
   const r=await fetch(config.url+'/rest/v1/rpc/updates123',{method:'POST',headers,body:'{}',cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!r.ok)throw Error()
   const x=await r.json()
   if(n!==epoch)return
   cache={links:x.links||[],news:x.news||[],alerts:x.alerts||[]};offline=false;stamp=Date.now()
  }catch{if(n!==epoch)return;cache={};offline=true}
  paint()
  if(dlg.open&&screen==='center')center()
  if(dlg.open&&screen==='agenda')showAgenda(false)
  if(byId('journeyDialog').open&&byId('panel15')?.querySelector('.cal15'))calendar15()
 }
 function sync(){
  if(uid!==who()){
   uid=who();filter='Todas';central89.reset()
   if(member)notify89.sync().then(()=>{paint();if(dlg.open&&screen==='center')center()}).catch(()=>{})
   epoch++;stamp=0;cache={};offline=false
   dlg.close();body.replaceChildren()
   prefs={...defaults,...stored(pref())};layout();intro()
  }
  paint();refresh()
 }
 const key125=part=>'dc125.'+part+'.'+who()
 const welcome=node('div','',home);welcome.id='hello125'
 const openGuide=byId('guide125'),openWeek=byId('week125')
 function intro(){
  if(!openGuide)return
  const start=!stored(key125('intro'))&&(!member||entitled()&&!trackLog().length&&!getDiaryEntries().length&&!readList(GKEY).length)
  openWeek.hidden=!entitled()
  byId('backupFreq125').hidden=!entitled()
  byId('new125').classList.toggle('dot123',!!member&&stored(key125('release'))!=='1.2.9')
  welcome.hidden=!start
  if(!start)return
  hero.after(welcome)
  welcome.replaceChildren()
  const pose=node('i','',welcome);pose.className='king-pose';pose.dataset.pose='1'
  const copy=node('div','',welcome)
  node('b','Primeiros passos com o King',copy)
  btn('Conhecer o app →',guide,copy)
  const skip=btn('×',dismiss,welcome);skip.setAttribute('aria-label','Dispensar guia')
 }
 function dismiss(){persist(key125('intro'),true);welcome.hidden=true}
 function guide(){
  const steps=[
   ['Seu espaço','No Início, toque no King para ver dicas. O sino reúne avisos e compromissos. Em Perfil, você escolhe a aparência e os atalhos.'],
   ['Seu Diário PRO','Registre medidas e refeições no Diário. Em Bioimpedância, confira os dados lidos antes de salvar. No calendário, consulte seus lembretes e aplicações.'],
   ['Você decide o que compartilhar','O Feed é a área social. O Diário fica neste aparelho, com backup opcional. Em Perfil, você pode autorizar e retirar relatórios de acompanhamento.']
  ]
  if(isBusiness())steps.push(['Painel profissional','Abra o acompanhamento em Perfil para ver solicitações, consultas e relatórios compartilhados. O Diário PRO é para seus próprios registros.'])
  let i=0
  function step(){
   title('Guia do King','guide')
   const art=node('i','');art.className='king-pose art125';art.dataset.pose=String(i%3+1)
   node('small','Passo '+(i+1)+' de '+steps.length)
   node('h3',steps[i][0]);node('p',steps[i][1])
   const next=i<steps.length-1
   btn(next?'Continuar':'Configurar meu início',()=>{if(next){i++;step()}else setup()}).className='dc-button'
   if(i)btn('Voltar',()=>{i--;step()}).className='dc-button dc-secondary'
   btn('Fazer depois',()=>{dismiss();dlg.close()})
   dlg.scrollTop=0
  }
  step()
 }
 function setup(){
  title('Seu primeiro passo','guide')
  function select(name,opts,val){
   const row=node('label',name),s=node('select','',row)
   for(const [v,n] of opts)s.add(new Option(n,v))
   s.value=val;return s
  }
  const mode=select('Aparência',[['light','Claro'],['dark','Escuro'],['auto','Seguir o celular']],prefs.theme)
  const order=select('Agenda',[['after','Após o King'],['before','Antes do King'],['off','Ocultar']],prefs.agenda?prefs.first?'before':'after':'off')
  const goal=entitled()?select('Meta de registro',[['','Agora não'],['3','3 dias'],['7','7 dias'],['14','14 dias'],['30','30 dias']],''):null
  if(goal)node('p','A meta conta dias diferentes com registros no Diário ou nas medidas, a partir de hoje. Você pode acompanhá-la em Minha Jornada.')
  else node('p','As preferências ficam neste navegador. Para criar metas, entre com seu perfil PRO e reabra o guia.')
  const err=node('small','');err.setAttribute('role','alert')
  btn('Salvar e começar',()=>{
   try{
    if(goal?.value&&entitled()){
     const goals=readList(GKEY)
     if(goals.some(g=>g.source==='log'&&!g.done)){err.textContent='Já existe uma meta de registro. Escolha “Agora não” e revise sua meta em Minha Jornada.';return}
     goals.unshift({source:'log',id:crypto.randomUUID(),title:'Registrar minha rotina',type:'Saúde e bem-estar',start:'0',target:goal.value,unit:'dias',date:'',habit:true,history:[],created:day15(),done:false})
     persist(GKEY,goals);renderGoals()
    }
    prefs={...prefs,theme:mode.value,first:order.value==='before',agenda:order.value!=='off'}
    persist(pref(),prefs);dismiss();layout();dlg.close();switchTab('home')
   }catch{err.textContent='Não foi possível salvar tudo. Confira o espaço no aparelho.'}
  }).className='dc-button'
 }
 function week(offset=0){
  if(!entitled())return
  title('Resumo semanal','week')
  const day=i=>{const d=new Date();d.setDate(d.getDate()-offset*7+i);return local14(d).slice(0,10)}
  const dates=Array.from({length:7},(_,i)=>day(i-6)),within=x=>dates.includes(x.at.slice(0,10))
  const log=trackLog().filter(within),food=food114.rows().filter(within),diary=getDiaryEntries().map(x=>({...x,at:x.date})).filter(within)
  const all=[...diary,...log,...food].sort((a,b)=>a.at.localeCompare(b.at))
  const days=new Set(all.map(x=>x.at.slice(0,10)))
  const bar=node('div','');bar.className='tabs123'
  btn('‹ Anterior',()=>week(offset+1),bar)
  btn('Hoje',()=>week(),bar)
  btn('Próxima ›',()=>week(offset-1),bar).disabled=!offset
  node('small',date14(dates[0])+' a '+date14(dates[6]))
  node('h3',days.size+' de 7 dias com registros')
  const ribbon=node('div','');ribbon.className='days125'
  for(const date of dates){
   const cell=node('span',date.slice(8),ribbon);cell.classList.toggle('logged',days.has(date))
   cell.setAttribute('aria-label',date14(date)+(days.has(date)?' com registro':' sem registro'))
  }
  if(!days.size)node('p','Nenhum registro neste intervalo.')
  else{
   const weights=all.filter(x=>Number(x.weight)>0)
   for(const [name,val] of [['Refeições',food.reduce((s,x)=>s+x.meals.length,0)],['Aplicações registradas',applications115().filter(within).length],['Exames',log.filter(x=>x.kind==='bio').length],['Dias com água registrada',food.filter(x=>x.water>0).length]]){
    const line=node('div',name);line.className='line125';node('b',val,line)
   }
   if(weights.length>1)node('p','Peso entre a primeira e a última medida · '+delta14(weights.at(-1).weight-weights[0].weight)+' kg')
  }
  if(!offset)btn('Relatório dos últimos 7 dias',closeGo(()=>{openReportModal();byId('days16').value='7';render16()})).className='dc-button'
  btn('Abrir Diário',closeGo(()=>switchTab('diario'))).className='dc-button dc-secondary'
 }
 function cadence(){
  title('Lembrete de backup','backup')
  node('p','O sino avisa neste aparelho quando estiver na hora de revisar sua cópia. O prazo reinicia ao gerar um arquivo ou concluir um envio à nuvem neste navegador.')
  const row=node('label','Avisar a cada'),s=node('select','',row)
  for(const v of [7,14,30,0])s.add(new Option(v?v+' dias':'Desativado',v))
  s.value=stored(key125('freq'))??7
  const at=stored(key125('last'))
  node('small',at?'Última cópia gerada aqui em '+new Date(at).toLocaleDateString('pt-BR')+'. Confira se o arquivo foi guardado.':'Nenhuma cópia gerada aqui desde a versão 1.2.8.')
  btn('Salvar frequência',()=>{persist(key125('freq'),+s.value);dlg.close();paint()}).className='dc-button'
  btn('Abrir backup e restauração',closeGo(()=>{openPart('menu','backups124');byId('backups124').open=true})).className='dc-button dc-secondary'
 }
 function releases(){
  title('Novidades','news125')
  persist(key125('release'),'1.2.9');byId('new125').classList.remove('dot123')
  node('small','VERSÃO 1.2.9');node('h3','Seu início, do seu jeito');node('p','Personalize os atalhos, o resumo e os avisos. Toque no King para conhecer as novas dicas.');btn('Personalizar início',settings);btn('Conferir frasco e seringa',closeGo(()=>switchTab('medidor'))).className='dc-button dc-secondary'
  node('h3','Agenda, notificações e conhecimento');btn('Notificações neste aparelho',closeGo(()=>alerts128()));btn('Central de Conhecimento',closeGo(()=>switchTab('guia')));if(entitled())btn('Minha agenda',closeGo(()=>switchTab('lembretes')))
  for(const [name,desc,go] of [
   ['Comunidade','Escolha quem vê o post, pesquise publicações e use uma foto pública como capa.',closeGo(()=>switchTab('feed'))],
   ['Minha Jornada','Edite metas e crie cartões de conquista.',closeGo(()=>openPart('diario','diary-goals'))],
   ['Resumo semanal','Confira dias com registros, refeições e medidas.',()=>week()],
   ['Lembrete de backup','Escolha a frequência do aviso no sino.',cadence],
   ['Relatório e gráficos','Compare medidas e confira o novo PDF.',closeGo(()=>openReportModal())]
  ].filter((_,i)=>i===0||entitled())){
   const b=btn('',go);b.className='notice123';node('b',name+' ›',b);node('span',desc,b)
  }
  btn('Histórico de versões',closeGo(()=>byId('about104').click())).className='dc-button dc-secondary'
 }
 if(openGuide){openGuide.onclick=guide;openWeek.onclick=()=>week()
 byId('new125').onclick=releases;byId('backupFreq125').onclick=cadence}
 function backupSaved(){
  try{persist(key125('last'),Date.now());paint()}catch{}
 }
 const prior=window.paintAccount
 window.paintAccount=function(){prior();sync()}
 media.addEventListener('change',theme)
 bell.onclick=()=>{filter='Todas';center();refresh(true)}
 byId('edit123').onclick=settings
 dlg.querySelector('header button').onclick=()=>dlg.close()
 byId('menuNews102')?.addEventListener('click',readNews)
 window.addEventListener('online',()=>refresh(true))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 setInterval(()=>{if(!document.hidden)sync()},60000)
 document.addEventListener('close',e=>{if(e.target.id==='careSheet')refresh(true);paint()},true)
 sync()
 return {openFilter(name){filter=name;center();refresh(true)},backupSaved,visits,refresh,paint,feed(rows){if(uid===who()){cache.alerts=rows;paint()}},showAgenda}
})()
;(()=>{
 const destinations={agenda89:'Agenda',social89:'Comunidade',care89:'Acompanhamento profissional'}
 let pending=destinations[location.hash.slice(1)]
 if(pending)history.replaceState(null,'',location.pathname+location.search)
 function route(){
  if(!pending||document.querySelector('dialog[open]'))return
  const target=pending;pending=null
  if(target==='Agenda'){
   if(member)hub123.showAgenda()
   else switchTab('lembretes')
  }else if(member)hub123.openFilter(target)
  else switchTab(target==='Comunidade'?'feed':'menu')
 }
 navigator.serviceWorker?.addEventListener('message',e=>{
  if(Object.hasOwn(destinations,e.data?.kind)){pending=destinations[e.data.kind];route()}
 })
 document.addEventListener('close',()=>setTimeout(route,0),true)
 window.addEventListener('load',()=>setTimeout(route,2300))
})()
