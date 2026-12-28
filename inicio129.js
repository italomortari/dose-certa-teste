// 1.2.9 • Resumo local. As ações reutilizam os editores do Diário.
window.dc129=(()=>{
 const make=(parent,tag,label='',cls='')=>{
  const el=document.createElement(tag);el.textContent=label;el.className=cls;parent.append(el);return el
 }
 function button(parent,label,fn){
  const b=make(parent,'button',label);b.type='button';b.onclick=fn;return b
 }
 function message(text){
  const d=make(document.body,'dialog','','dc-sheet')
  d.setAttribute('aria-label','Dose Certa')
  const card=make(d,'div','','dc-card')
  make(card,'h2','Dose Certa');make(card,'p',text)
  button(card,'Entendi',()=>d.close()).className='dc-button'
  d.onclose=()=>d.remove();d.showModal()
 }
 const home=byId('tab-home'),king=byId('king'),art=king.querySelector('span')
 const panel=make(home,'section','','dash129')
 panel.setAttribute('aria-label','Resumo do dia')
 const tips=[
 'Toque em Personalizar para escolher o que aparece aqui.',
 'Você pode registrar a água de hoje direto no Início.',
 'No Diário, registre as atividades que fazem parte da sua rotina.',
 'Consulte seu treino na agenda e anote como foi.',
 'Na CDC você encontra as fontes de cada tema.',
 'Antes de salvar um exame, confira a data e as unidades.',
 'Cada registro ajuda a contar a sua história.',
 'Você pode voltar amanhã. Seu histórico fica aqui.',
 'Use a agenda para conferir o próximo compromisso.',
 'Registre suas refeições em Alimentação e água.',
 'No Perfil, escolha quais notificações quer receber.',
 'Em Minha Jornada, acompanhe os objetivos que fazem sentido para você.',
 'Em um local público? Oculte os dados no Início.',
 'Tem algo para celebrar? Anote essa conquista no Diário.',
 'Faça uma pausa quando precisar. Siga no seu ritmo.',
 'Abra o sino para conferir os comunicados do app.'
 ]
 let pose=0,owner,returning=false,first=false
 function show(i){
  pose=i;art.dataset.sheet=Math.floor(i/4);art.style.setProperty('--x',i%2*100+'%');art.style.setProperty('--y',Math.floor(i/2)%2*100+'%')
 }
 function next(){
  show((pose+1)%tips.length)
  byId('kingTips').hidden=false;king.setAttribute('aria-expanded','true')
  byId('kingText').textContent=tips[pose];byId('kingCount').textContent=(pose+1)+' de '+tips.length
 }
 function trend(parent,weights){
  if(weights.length<2)return
  const values=weights.map(x=>+x.weight),low=values.reduce((a,b)=>Math.min(a,b)),high=values.reduce((a,b)=>Math.max(a,b))
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 300 48');svg.setAttribute('role','img')
  svg.setAttribute('aria-label','Peso por registro. '+values.map(x=>window.weight129?.(x)||fmt14(x)+' kg').join(' · '))
  const path=document.createElementNS(svg.namespaceURI,'polyline')
  path.setAttribute('points',values.map((v,i)=>[4+292*i/(values.length-1),low===high?24:42-36*(v-low)/(high-low)].join(',')).join(' '))
  svg.append(path);parent.append(svg)
  make(parent,'small',date14(weights[0].at)+'  →  '+date14(weights.at(-1).at)+' · por registro')
 }
 function meal(){
  switchTab('diario')
  const date=byId('date114')
  if(date){date.value=day15();date.dispatchEvent(new Event('change'))}
  document.querySelector('#food114 [data-act="meal"]')?.click()
 }
 const positions=new Map()
 function paint({prefs,hero,box,settings,all,agenda}){
  const uid=member?.id||'guest',today=day15(),hour=new Date().getHours()
  if(uid!==owner){
   owner=uid;positions.clear();byId('kingTips').hidden=true;king.setAttribute('aria-expanded','false')
   const key='dc129.visit.'+uid,prior=stored(key)
   returning=!!prior&&Date.parse(today)-Date.parse(prior)>=7*dayMs
   first=!prior
  }
  if(activeTab==='home'&&!document.hidden&&stored('dc129.visit.'+uid)!==today)try{persist('dc129.visit.'+uid,today)}catch{}
  const pro=!!entitled(),privateView=prefs.hide129,details=pro&&!privateView
  const diary=details?getDiaryEntries():[],log=details?trackLog():[],food=details?food114.rows():[]
  const rows=[...diary.map(x=>({...x,at:x.date})),...log,...food].filter(x=>x.at&&x.at.slice(0,10)<=today).sort((a,b)=>a.at.localeCompare(b.at))
  const weights=rows.filter(x=>Number.isFinite(+x.weight)&&+x.weight>0)
  const exam=log.filter(x=>x.kind==='bio').at(-1),water=food.find(x=>x.at===today)?.water
  const goals=details?journey23.publicGoals():[],latest=weights.at(-1)
  const greeting=hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite'
  byId('homeHeading').textContent=greeting+(member&&!privateView?', '+profileName().trim().split(/\s+/)[0]:'')+'!'
  const soon=agenda.find(x=>x.date===today&&x.time>=local14().slice(11,16))
  const birthday=member&&stored(extraKey(uid))?.birth?.slice(5)===today.slice(5)
  const [pic,caption]=[
   [!privateView&&birthday,13,'Feliz aniversário! Que seu novo ciclo seja leve.'],
   [exam?.at.startsWith(today),5,'Exame registrado. Veja sua evolução no Diário.'],
   [log.some(x=>x.kind==='training'&&x.at===today)||diary.some(x=>x.date===today&&x.workout),3,'Treino registrado. Como foi hoje?'],
   [goals.some(g=>g.pct===100),11,'Uma meta alcançada! Veja sua Jornada.'],
   [returning,14,'Que bom ter você de volta!'],
   [soon&&!privateView,8,'Hoje às '+soon?.time+' · '+soon?.detail],
   [all.some(x=>x.tab==='news'&&x.unread)&&!privateView,15,'Tem novidade na central de avisos.'],
   [first,0,'Boas-vindas! Toque no King para conhecer o app.'],
   [true,hour>=22||hour<6?7:hour<12?1:hour<18?2:4,pro?'Seu dia em um só lugar.':'Explore gratuitamente a CDC e o Medidor.']
  ].find(x=>x[0]).slice(1)
  if(byId('kingTips').hidden)show(pic)
  byId('homeCaption').textContent=caption
  ;hero.after(panel)
  const focus=panel.contains(document.activeElement)?document.activeElement.textContent:null
  panel.replaceChildren()
  const bar=make(panel,'div','','line129')
  make(bar,'h3',new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'short'}))
  button(bar,'Personalizar',settings)
  if(privateView)make(panel,'small','Dados ocultos no Início. Altere em Personalizar.')
  if(prefs.quick129){
   const actions=make(panel,'div','','actions129')
   const shortcuts=pro?[
    ['Peso',()=>trackerForm('weight')],['Água',()=>food114.waterOn(today)],['Refeição',meal],
    ['Exame',()=>trackerForm('bio')],['Medicação',()=>trackerForm('dose')],['Lembrete',()=>switchTab('lembretes')]
   ]:[['Medidor',()=>switchTab('medidor')],['CDC',()=>switchTab('guia')],['Rede',()=>switchTab('profissionais')]]
   for(const [name,fn] of shortcuts)button(actions,(pro?'＋ ':'')+name,fn)
  }
  if(details&&prefs.stats129){
   const card=make(panel,'div','','summary129')
   make(card,'h3','Minha evolução')
   if(latest){
    const diff=+latest.weight-weights[0].weight
    const head=make(card,'div','','line129')
    make(head,'strong',(window.weight129?.(+latest.weight)||fmt14(+latest.weight)+' kg'))
    make(head,'small',weights.length>1?(diff>0?'+':'')+(window.weight129?.(diff)||fmt14(diff)+' kg')+' desde o início':date14(latest.at))
    trend(card,weights)
   }else make(card,'p','Registre o primeiro peso para acompanhar a evolução.')
   const line=make(card,'div','','line129'),days=new Set(rows.map(x=>x.at.slice(0,10))).size
   make(line,'b',days+(days===1?' dia com registro':' dias com registros'))
   make(line,'b',water==null?'Água · sem registro':'Água · '+fmt14(water)+' ml')
   if(exam)make(card,'p','Bioimpedância · '+date14(exam.at)+['fat','muscleKg'].filter(k=>exam[k]!=null).map(k=>' · '+bioFields[k][0]+' '+fmt14(exam[k])+' '+bioFields[k][1]).join(''))
   for(const g of goals.slice(0,3)){
    make(card,'p',g.title+' · '+g.pct+'%')
    const meter=make(card,'progress');meter.max=100;meter.value=g.pct;meter.setAttribute('aria-label',g.title)
   }
   button(card,'Minha Jornada →',()=>openPart('diario','diary-goals'))
  }
  if(prefs.alerts129&&!privateView&&member){
   const news=all.find(x=>x.tab==='news')
   const selected=[news,...all.filter(x=>x!==news&&x.unread)].filter(Boolean).slice(0,3)
   if(selected.length){
    const card=make(panel,'div','','summary129')
    make(card,'h3','Avisos')
    for(const x of selected)button(card,x.label+' · '+x.detail,()=>byId('bell123').click())
   }
  }
  if(focus)[...panel.querySelectorAll('button')].find(b=>b.textContent===focus)?.focus({preventScroll:true})
 }
 let back=false
 function navigate(from,to){
  if(from===to)return back?positions.get(to)||0:0
  positions.set(from,scrollY)
  if(!back&&history.state?.dc129!==to)history.pushState({dc129:to},'')
  return positions.get(to)||0
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual'
 history.replaceState({...history.state,dc129:activeTab},'')
 addEventListener('popstate',e=>{
  const dialog=[...document.querySelectorAll('dialog[open]')].at(-1)
  if(dialog){history.pushState({dc129:activeTab},'');dialog.requestClose?.();return}
  if(byId('tab-'+e.state?.dc129)){back=true;try{switchTab(e.state.dc129)}finally{back=false}}
 })
 let touch
 document.addEventListener('touchstart',e=>{
  const header=e.target.closest('.dc-sheet-head')
  touch=header&&!e.target.closest('button,input')?{d:header.closest('dialog'),y:e.touches[0].clientY}:null
 },{passive:true})
 document.addEventListener('touchend',e=>{
  const d=touch?.d
  if(d?.open&&!d.querySelector('form,input,textarea')&&d.scrollTop<=0&&e.changedTouches[0].clientY-touch.y>95)d.requestClose?.()
  touch=null
 })
 const status=make(document.body,'div','','notice129')
 status.setAttribute('role','status')
 let update=false
 function network(){
  status.hidden=navigator.onLine&&!update
  status.textContent=!navigator.onLine?'Sem conexão · serviços online pausados':update?'Nova versão disponível. ':''
  if(update&&navigator.onLine)button(status,'Atualizar',()=>location.reload())
 }
 if(navigator.serviceWorker?.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{update=true;network()})
 addEventListener('online',network);addEventListener('offline',network);network()
 return {paint,navigate,next,message}
})()
hub123.paint()
