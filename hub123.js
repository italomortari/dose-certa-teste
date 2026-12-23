window.hub123=(()=>{
 const home=byId('tab-home'),bell=byId('bell123'),dlg=byId('hub123'),body=dlg.querySelector('section'),hero=home.querySelector('#king').closest('#tab-home>div')
 const defaults={theme:'light',agenda:true,med:true,quiz:true,shortcuts:true,quick:true,links:true,first:false}
 const modules={med:home.querySelector(':scope>.bg-gradient-to-br'),quiz:home.querySelector(':scope>button[onclick*="papo"]'),shortcuts:home.querySelector('.dc-shortcuts'),quick:home.querySelector(':scope>.grid'),links:home.querySelector(':scope>.space-y-3')}
 const labels={agenda:'Resumo da agenda',first:'Agenda antes do King',med:'Medidor virtual',quiz:'Papo Reto',shortcuts:'IMC e contracepção',quick:'Conhecimento e Diário',links:'Lembretes, jornada e rede'}
 const who=()=>member?.id||'guest',pref=()=> 'dc123.settings.'+who()
 let uid='',cache={},stamp=0,epoch=0,offline=false,screen='',prefs,filter='Tudo'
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
    if(d)items.push({date:local14(d).slice(0,10),time:r.time,label:r.med115||r.title,detail:r.med115?'Aplicação prevista':'Lembrete',type:'Lembrete'})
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
  node('h3','Minha agenda',line);btn('Personalizar',settings,line)
  if(!member){node('p','Entre para acompanhar seus compromissos.',box);btn('Entrar',()=>openAccountModal('login'),box);return}
  const rows=agenda()
  if(rows.length)item(rows[0],box)
  else node('p',offline?'Agenda online indisponível.':!stamp?'Consultando agenda…':'Nenhum compromisso próximo.',box)
  btn('Ver agenda →',showAgenda,box)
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
   if(msg)add('Perfil','menu',msg,x.name,true,care)
  }
  if(entitled()){
   for(const x of readList('dc15.stock.'+uid))if(x.count<=x.limit)add('Diário','diario','Estoque baixo',x.name+' · '+x.count,true,closeGo(()=>open15('stock')))
   for(const x of agenda())if(x.date===day15()&&x.type==='Lembrete')add('Diário','diario',x.label,x.detail+' · '+x.time,true,()=>calendar(x.date))
  }
  for(const x of cache.alerts||[])add('Feed','feed',(x.name||'Alguém')+' '+(words[x.type]||'interagiu com você'),shortDate(x.at),Date.parse(x.at)>seen,closeGo(()=>social17.open123()))
  for(const x of cache.news||[])add('Perfil','news',x.version?'Versão '+x.version:'Comunicado',x.body,Date.parse(x.created)>news,closeGo(()=>{readNews();byId('menuNews102').click()}))
  return a
 }
 function readNews(){if(member&&cache.news?.length)persist('dc123.news.'+uid,Math.max(...cache.news.map(x=>Date.parse(x.created)||0)));paint()}
 function center(){
  title('Notificações','center')
  if(!member){node('p','Entre para ver suas notificações.');btn('Entrar',closeGo(()=>openAccountModal('login'))).className='dc-button';return}
  const tabs=node('div','');tabs.className='tabs123'
  for(const s of ['Tudo','Feed','Diário','Perfil'])btn(s,()=>{filter=s;center()},tabs).setAttribute('aria-pressed',filter===s)
  const rows=alerts().filter(x=>filter==='Tudo'||filter===x.group)
  if(offline)node('small','Falha ao atualizar. Os avisos online podem estar desatualizados.')
  if(!rows.length)node('p',!stamp&&!offline?'Buscando avisos…':'Nenhum aviso por aqui.')
  for(const x of rows){
   const b=btn('',x.go);b.className='notice123'
   node('small',x.group+(x.unread?' •':'') ,b);node('b',x.label,b);node('span',x.detail,b)
  }
  if(filter==='Tudo'&&rows.some(x=>x.unread&&(x.group==='Feed'||x.tab==='news')))btn('Marcar Feed e comunicados como lidos',()=>{
   if(cache.alerts?.length)persist('dc17.'+uid+'.seen',cache.alerts[0].at)
   readNews();social17.redraw123();center()
  }).className='dc-button dc-secondary'
  btn('Atualizar',()=>refresh(true)).className='dc-button'
  node('small','Pedidos e alertas de hoje ou de estoque ficam destacados enquanto estiverem pendentes.')
 }
 function paint(){
  if(uid!==who())return
  summary()
  const rows=alerts().filter(x=>x.unread)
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
   uid=who();epoch++;stamp=0;cache={};offline=false
   dlg.close();body.replaceChildren()
   prefs={...defaults,...stored(pref())};layout()
  }
  paint();refresh()
 }
 const prior=window.paintAccount
 window.paintAccount=function(){prior();sync()}
 media.addEventListener('change',theme)
 bell.onclick=()=>{filter='Tudo';center();refresh(true)}
 byId('edit123').onclick=settings
 dlg.querySelector('header button').onclick=()=>dlg.close()
 byId('menuNews102')?.addEventListener('click',readNews)
 window.addEventListener('online',()=>refresh(true))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 setInterval(()=>{if(!document.hidden)sync()},60000)
 document.addEventListener('close',e=>{if(e.target.id==='careSheet')refresh(true);paint()},true)
 sync()
 return {visits,refresh,paint,feed(rows){if(uid===who()){cache.alerts=rows;paint()}},showAgenda}
})()
