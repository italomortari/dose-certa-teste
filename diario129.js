/* Diário 1.2.9. Fichas ficam separadas das atividades realizadas. */
const diario129=(()=>{
 function card(box,log){
  const panel=el(box,'details','','entry129');el(panel,'summary','Cartão de evolução')
  const choices=[]
  for(const [k,[label,unit]] of Object.entries(bioFields)){
   const data=log.filter(x=>x[k]!=null&&x[k]!==''&&Number.isFinite(+x[k]))
   if(data.length<2)continue
   const a=data[0],b=data.at(-1)
   const c=field(panel,label,'','checkbox')
   choices.push({c,label,value:delta14(b[k]-a[k])+' '+(unit==='%'?'p.p.':unit),dates:date14(a.at)+' → '+date14(b.at)})
  }
  if(!choices.length){el(panel,'p','Registre duas medidas do mesmo indicador para montar o cartão.');return}
  el(panel,'p','Selecione até quatro indicadores. O cartão mostra apenas variações e datas.')
  const canvas=el(panel,'canvas');canvas.width=900;canvas.height=900;canvas.style.width='100%'
  const save=btn(panel,'Baixar cartão',()=>{const a=document.createElement('a');a.download='evolucao.png';a.href=canvas.toDataURL();a.click()})
  function draw(){
   const list=choices.filter(x=>x.c.checked)
   for(const x of choices)x.c.disabled=list.length>=4&&!x.c.checked
   save.hidden=canvas.hidden=!list.length
   const g=canvas.getContext('2d')
   g.fillStyle='#341955';g.fillRect(0,0,900,900)
   g.fillStyle='#ffffff';g.font='bold 56px sans-serif';g.fillText('Minha evolução',56,112)
   list.forEach(({label,value,dates},i)=>{
    const y=225+i*150
    g.fillStyle='#ffffff';g.font='bold 36px sans-serif';g.textAlign='left';g.fillText(label,56,y,490)
    g.textAlign='right';g.fillText(value,844,y,260);g.textAlign='left';g.fillStyle='#efdefc';g.font='30px sans-serif';g.fillText(dates,56,y+50)
   })
   g.font='bold 34px sans-serif';g.fillStyle='#ffcf78';g.fillText('Dose Certa',56,844)
  }
  panel.onchange=draw;draw()
 }
 const fields={
  training:['Treino','Nome do treino','Dias da semana','Aeróbico','Distância (km)','Duração (min)','Observações do personal'],
  procedure:['Procedimento','Procedimento','Profissional','Clínica','Sessões contratadas','Sessões realizadas','Próxima sessão','Valor pago (R$)','Orientações recebidas'],
  care:['Consulta','Profissional','Especialidade','Clínica e endereço','Horário','Dúvidas','Orientações recebidas','Exames solicitados','Exames realizados','Retorno','Vencimento da receita','Avisar quantos dias antes'],
  meds:['Medicamento','Nome','Categoria','Apresentação','Quantidade prescrita','Frequência','Horários','Término','Validade','Efeitos percebidos'],
  food:['Plano alimentar','Refeição','Dias da semana','Alimentos e quantidades','Alternativas']
 }
 const helpers=['training','food','meds']
 const el=(p,t,s='',cls='')=>{const n=document.createElement(t);n.className=cls;n.textContent=s;p.append(n);return n}
 function btn(p,t,go){const b=el(p,'button',t,'minor129');b.type='button';b.onclick=go;return b}
 const storeKey=()=> 'doseCerta.food114.'+member.id
 const plans=()=>readList(storeKey()).filter(x=>x.kind==='plan129')
 function put(x,remove=false){
  const key=x.kind==='plan129'?storeKey():trackKey()
  const list=readList(key).filter(y=>y.id!==x.id)
  if(!remove)list.push(x)
  try{persist(key,list)}catch{dc129.message('Sem espaço para salvar. Libere espaço e tente de novo.');return false}
  return true
 }
 const refresh=()=>{drawTracking();renderGoals();hub123.paint();updateHomePanel()}
 function field(p,label,value='',type='text',required=false){
  const l=el(p,'label',label),i=el(l,type==='textarea'?'textarea':'input')
  if(type!=='textarea')i.type=type
  i.required=required;i.maxLength=type==='textarea'?1000:120
  if(type==='number'){i.min=0;i.step='any'}
  i.value=value??'';return i
 }
 function editor(k,x={},copy=false,run=false){
  if(!entitled())return
  const uid=member.id,d=byId('trackDialog'),plan=!run&&(x.kind==='plan129'||(!x.id&&helpers.includes(k)))
  trackOwner=uid;d.replaceChildren()
  const f=el(d,'form','','dc-card form129'),h=el(f,'div','','dc-sheet-head')
  el(h,'h2',run?(k==='training'?'Treino em andamento':'Registrar utilização'):(plan?'Ficha · ':'Registro · ')+fields[k][0])
  btn(h,'×',()=>d.close()).setAttribute('aria-label','Fechar')
  const at=field(f,plan?'Início':'Data',run||copy?day15():x.at||day15(),'date',true)
  if(!plan)at.max=day15()
  const inputs={}
  for(const name of fields[k].slice(1)){
   const type=['Retorno','Próxima sessão','Vencimento da receita','Validade','Término'].includes(name)?'date':name==='Horário'?'time':/Sessões|dias antes|Distância|Duração|Valor pago/.test(name)?'number':/Exames|Orientações|Dúvidas|Observações|Alternativas|Alimentos|Efeitos/.test(name)?'textarea':'text'
   if(name==='Categoria'){
    const sel=el(el(f,'label',name),'select')
    for(const option of ['Principal','Uso contínuo','Vitamina','Suplemento','Outro medicamento'])sel.add(new Option(option,option))
    sel.value=x.data?.[name]||'Principal';inputs[name]=sel
   }else{
    const i=inputs[name]=field(f,name,x.data?.[name],type,name===fields[k][1])
    if(name==='Dias da semana')i.placeholder='Ex. Segunda, quarta e sexta'
    if(/Sessões|dias antes/.test(name))i.step='1'
   }
  }
  const start=Date.now(),list=el(f,'div')
  let timer
  function exercise(v={}){
   const a=el(list,'fieldset','','exercise129')
   const name=field(a,'Exercício',v.name,'text',true),sets=field(a,'Séries',v.sets||1,'number',true),reps=field(a,'Repetições',v.reps),load=field(a,'Carga (kg)',v.load,'number'),rest=field(a,'Descanso (s)',v.rest,'number')
   sets.step='1';sets.min=1;sets.max=50
   const checks=el(a,'div','','sets129')
   function update(){
    const prev=[...checks.querySelectorAll('input')].map(b=>b.checked)
    checks.replaceChildren()
    if(!plan)for(let i=0;i<Math.min(50,+sets.value);i++){
     const l=el(checks,'label','Série '+(i+1)),c=el(l,'input');c.type='checkbox';c.checked=prev[i]??(!run&&v.done?.[i]||false)

    }
   }
   sets.oninput=update;update()
   if(!plan)btn(a,'Iniciar descanso',()=>{
    const end=Date.now()+1000*Number(rest.value)
    clearInterval(timer)
    const tick=()=>{const n=Math.max(0,Math.ceil((end-Date.now())/1000));clock.textContent=n?'Descanso · '+n+' s':'Descanso concluído';if(!n)clearInterval(timer)}
    timer=setInterval(tick,500);tick()
   })
   btn(a,'Remover exercício',()=>a.remove())
   a.read=()=>({name:name.value.trim(),sets:sets.value,reps:reps.value,load:load.value,rest:rest.value,done:[...checks.querySelectorAll('input')].map(c=>c.checked)})
  }
  const clock=el(f,'output')
  if(k==='training'){
   for(const v of x.moves||[])exercise(v)
   btn(f,'＋ Exercício',()=>exercise())
   if(run){inputs['Duração (min)'].value='';inputs['Duração (min)'].placeholder='Automática ao finalizar'}
  }
  const debit=k==='meds'&&!plan&&(run||!x.data)?el(el(f,'label','Estoque opcional'),'select'):null
  if(debit){
   debit.add(new Option('Sem baixa',''))
   for(const row of inventory115())if(row.count>0)debit.add(new Option('Retirar 1 · '+row.name+' ('+row.unit+')',row.id))
  }
  const note=field(f,'Notas privadas',run?'':x.note,'textarea')
  el(f,'button',run&&k==='training'?'Finalizar treino':plan?'Salvar ficha':'Salvar registro','dc-button').type='submit'
  d.addEventListener('close',()=>clearInterval(timer),{once:true})
  f.onsubmit=e=>{
   e.preventDefault();if(!entitled()||uid!==member.id||!d.open)return
   const data=Object.fromEntries(Object.entries(inputs).map(([key,i])=>[key,i.value.trim()]))
   if(!data[fields[k][1]])return inputs[fields[k][1]].focus()
   if(run&&k==='training'&&!data['Duração (min)'])data['Duração (min)']=String(Math.max(1,Math.round((Date.now()-start)/60000)))
   const item={kind:plan?'plan129':k,section:k,at:at.value,id:run||copy||!x.id?crypto.randomUUID():x.id,data,note:note.value.trim(),moves:[...list.children].map(a=>a.read())}
   if(f.dataset.md7&&minhaDose.duplicate(f.dataset.md7,item))return dc129.message('Dados diferentes da ficha ou registro já existente. Confira Minha Dose.')
   if(x.stockName&&!copy&&!run)item.stockName=x.stockName
   if(debit?.value){
    const rows=inventory115(),stock=rows.find(r=>r.id===debit.value)
    if(!stock||stock.count<1)return dc129.message('Confira o saldo do estoque.')
    item.stockName=stock.name+' · '+stock.unit
    try{stock.count--;persist('dc15.stock.'+uid,rows)}catch{return dc129.message('Falha ao salvar o estoque.')}
    if(!put(item)){stock.count++;persist('dc15.stock.'+uid,rows);return}
   }else if(!put(item))return
   if(f.dataset.md7)minhaDose.afterRecord(f.dataset.md7,item)
   d.close();refresh()
  }
  d.showModal();d.scrollTop=0
 }
 function describe(x,notes=false){
  const lines=Object.entries(x.data||{}).filter(([k,v])=>v&&(notes||k===fields[x.section]?.[1]||['Duração (min)','Distância (km)','Sessões realizadas','Categoria'].includes(k))).map(([k,v])=>k+' · '+v)
  for(const m of x.moves||[])lines.push(m.name+' · '+(m.done?.length?m.done.filter(Boolean).length+'/':'')+m.sets+' séries'+(m.reps?' × '+m.reps:'')+(m.load?' · '+m.load+' kg':''))
  return lines.join('\n')
 }
 function schedule(x,k,date){
  reminder115(date||day15(),x.data[fields[k][1]].slice(0,70))
  const sel=byId('kind128');sel.value=({training:'Treino',food:'Plano alimentar',meds:'Outro medicamento',care:'Consulta',procedure:'Tratamento estético'})[k]
  sel.dispatchEvent(new Event('change'))
  if(x.data.Horário)byId('reminderTime').value=x.data.Horário
 }
 function attach(k,box){
  btn(box,helpers.includes(k)?'＋ Criar ficha':'＋ Registrar '+fields[k][0].toLowerCase(),()=>editor(k))
  if(k==='meds')btn(box,'＋ Registrar utilização',()=>editor(k,{kind:'meds',id:crypto.randomUUID()}))
  const records=trackLog().filter(x=>x.kind===k).reverse()
  for(const x of [...plans().filter(x=>x.section===k),...records]){
   const item=el(box,'details','','entry129'),plan=x.kind==='plan129'
   el(item,'summary',(plan?'Ficha':date14(x.at))+' · '+x.data[fields[k][1]])
   el(item,'p',describe(x,true)+(x.note?'\n'+x.note:''))
   if(plan&&k==='training')btn(item,'Iniciar treino',()=>editor(k,x,false,true))
   if(!plan&&k==='meds')window.minhaDose?.shortcut(item,'log',x)
   if(plan&&k==='meds')btn(item,'Registrar utilização',()=>editor(k,x,false,true))
   btn(item,'Editar',()=>editor(k,x))
   btn(item,'Duplicar',()=>editor(k,x,true))
   btn(item,'Criar lembrete',()=>schedule(x,k,x.data.Retorno||x.data['Próxima sessão']||x.at))
   if(x.data['Vencimento da receita'])btn(item,'Lembrar vencimento',()=>{
    const day=new Date(x.data['Vencimento da receita']+'T12:00')
    day.setDate(day.getDate()-Number(x.data['Avisar quantos dias antes']||0))
    reminder115(local14(day).slice(0,10),'Vencimento da receita')
   })
   btn(item,'Excluir',async()=>{if(await ask23(x.stockName?'Excluir o registro? A baixa do estoque será mantida.':'Excluir este item?','Excluir')&&item.isConnected&&entitled()&&put(x,true))refresh()})
  }
 }
 function enhance(){
  const area=k=>byId('fold-'+k).querySelector('.body128')
  for(const k of Object.keys(fields))attach(k,area(k))
  btn(area('procedure'),'Fotos de acompanhamento',()=>open15('photos'))
  btn(area('agenda'),'Minha semana',()=>byId('week125').click())
  calendar(area('agenda'))
  const log=trackLog(),food=food114.rows(),full=getDiaryEntries()
  const days=new Set([...log,...food].map(x=>x.at.slice(0,10)).concat(full.map(x=>x.date))).size
  const awards=byId('fold-awards'),exams=getExams()
  if(awards){
   const markers=[['Primeiro passo',days,0],['Conhecendo meu corpo',exams.length,5],['Construindo hábitos',days>=7,6],['Consistência',days>=30,11],['Persistência',days>=100,14],['Minha evolução',exams.length>=2,4],['Organização',plans().some(x=>x.data?.['Dias da semana'])||readList(RKEY).some(r=>interval23(r)>0),8],['Movimento',log.some(x=>x.kind==='training')||full.some(x=>x.workout),3],['Jornada completa',days>=365,13]]
   awards.replaceChildren();el(awards,'summary','Minhas conquistas · '+markers.filter(m=>m[1]).length+'/9')
   el(awards,'p',days+' dia(s) com registros · medalhas privadas neste painel.')
   const grid=el(awards,'div','','medals129')
   for(const [label,ok,i] of markers){
    const cell=el(grid,'div');const art=el(cell,'i','','king129')
    art.dataset.sheet=Math.floor(i/4);art.style.setProperty('--x',i%2*100+'%');art.style.setProperty('--y',Math.floor(i/2)%2*100+'%')
    if(!ok)art.style.filter='grayscale(1) opacity(.45)'
    el(cell,'b',(ok?'✓ ':'')+label)
    if(ok)btn(cell,'Compartilhar',()=>social17.draft24('Conquistei a medalha '+label+' no Dose Certa!',''))
   }
  }
  const ordered=[...log,...food,...full.map(x=>({...x,at:x.date}))].sort((a,b)=>a.at.localeCompare(b.at))
  card(area('graph'),ordered.filter(x=>['weight','bio'].includes(x.kind)||x.date))
  const recent={food:food.concat(log.filter(x=>x.kind==='food')).sort((a,b)=>a.at.localeCompare(b.at)).at(-1),bio:exams[0],graph:ordered.filter(x=>x.weight).at(-1),training:ordered.filter(x=>x.kind==='training'||x.workout).at(-1),procedure:log.filter(x=>x.kind==='procedure').at(-1),care:log.filter(x=>['care','symptom'].includes(x.kind)).at(-1),meds:ordered.filter(x=>['meds','dose'].includes(x.kind)||x.med&&x.med!=='Sem medicamento').at(-1)}
  for(const [k,r] of Object.entries(recent)){
   const dest=byId('fold-'+k).querySelector('summary span')
   el(dest,'small',r?'Último registro · '+date14(r.at):'Sem registros','last129')
  }
  const list=byId('quickHistory128')
  const h=el(list,'details','','entry129');el(h,'summary','Alimentação e água por data')
  for(const x of [...food].sort((a,b)=>b.at.localeCompare(a.at)))el(h,'p',date14(x.at)+' · '+[x.water!=null?x.water+' ml':'',...x.meals.map(m=>m.title)].filter(Boolean).join(' · '))
 }
 function food(f,x){
  const box=el(f,'section','','items129');f.querySelector('.inputs114').before(box)
  const fav=field(box,'Favorita','','checkbox');fav.name='favorite129';fav.checked=!!x.favorite
  const foods=el(box,'div')
  function add(row={}){
   const p=el(foods,'fieldset','','exercise129')
   const name=field(p,'Alimento',row.name,'text',true),amount=field(p,'Quantidade',row.amount,'number',true),u=el(el(p,'label','Unidade'),'select')
   amount.min='.01'
   for(const unit of ['g','unidade(s)','porção(ões)','ml'])u.add(new Option(unit,unit))
   u.value=row.unit||'g';p.read=()=>({name:name.value.trim(),amount:amount.value,unit:u.value})
   btn(p,'Remover',()=>p.remove())
  }
  for(const i of x.ingredients||[])add(i)
  btn(box,'＋ Alimento',()=>add());el(box,'small','Informe abaixo os nutrientes totais da refeição.')
  f.ingredients=()=>[...foods.children].map(e=>e.read())
 }
 function reuse(box,items,copy){
  const list=items.filter(x=>x.kind==='meal').sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||b.date.localeCompare(a.date))
  if(!list.length)return
  const panel=el(box,'details','','entry129')
  el(panel,'summary','Favoritas e refeições anteriores')
  const s=el(panel,'select');s.setAttribute('aria-label','Refeição para copiar')
  list.forEach((m,i)=>s.add(new Option((m.favorite?'★ ':'')+date14(m.date)+' · '+m.title,i)))
  btn(panel,'Duplicar na data selecionada',()=>copy(list[s.selectedIndex]))
 }
 function report(){
  const panel=byId('select129'),group=panel.querySelector('div')
  panel.open=false;group.replaceChildren()
  byId('from129').value=byId('to129').value=''
  for(const i of panel.querySelectorAll('input')){
   i.max=day15();i.onchange=()=>{byId('days16').value='0';render16()}
  }
  byId('days16').onchange=()=>{byId('from129').value=byId('to129').value='';render16()}
  for(const [k,label] of Object.entries({...labels14,nutrition:'Alimentação e água',full:'Registros completos'})){
   const c=el(el(group,'label',label),'input');c.type='checkbox';c.value=k;c.checked=true;c.onchange=render16
  }
  el(group,'p','Registros completos podem incluir medicamentos, medidas e sintomas juntos. Desmarque para excluir esse bloco.')
  byId('share129').onclick=async()=>{
   if(!entitled())return
   const text=byId('medicalReportText').value
   if(!navigator.share)return copyMedicalReport()
   try{await navigator.share({title:'Dose Certa',text})}catch(e){if(e.name!=='AbortError')dc129.message('Não foi possível compartilhar. Use Copiar texto.')}
  }
  byId('share129').hidden=!navigator.share
 }
 function include(r){return [...document.querySelectorAll('#select129 input:checked')].some(x=>x.value===r.kind)}
 function exportRows(rows,notes){
  byId('csv129').onclick=()=>{
   if(!entitled()||byId('reportModal').hidden)return
   const data=[['Data','Categoria','Registro','Notas']]
   for(const r of rows){
    const label=labels14[r.kind]||(r.kind==='full'?'Registro completo':'Alimentação e água')
    let detail
    if(r.kind==='nutrition')detail=[...r.meals.map(m=>notes?m.title+' '+(m.ingredients||[]).map(i=>i.name+' '+i.amount+' '+i.unit).join(', '):m.type),...['water','kcal','protein','carbs','fat'].map((k,i)=>r[k]!=null?['Água ml','kcal','Proteína g','Carboidrato g','Gordura g'][i]+' '+r[k]:'')].filter(Boolean).join(' · ')
    else if(r.kind==='full')detail=[r.med,r.dose&&r.dose+' mg',r.site,r.symptoms?.join(', '),describe14(r),notes&&r.workout,notes&&r.diet].filter(Boolean).join(' · ')
    else detail=r.section?describe(r,notes):describe14(r)
    data.push([date14(r.at),label,detail,notes?r.note||'':''])
   }
   const quote=v=>'"'+String(v).replace(/^\s*[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"'
   const blob=new Blob(['\ufeff',data.map(r=>r.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})
   const a=document.createElement('a');a.download='diario-'+day15()+'.csv';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
 }
 function calendar(box){
  const date=field(box,'Ver dia',day15(),'date'),filter=el(box,'select')
  filter.setAttribute('aria-label','Categoria')
  const records=readList(RKEY),kind=r=>r.med115?'Medicamentos':r.kind128||'Lembrete'
  for(const label of ['Todas',...new Set(records.map(kind).concat('Consulta'))])filter.add(new Option(label,label))
  const list=el(box,'div')
  function paint(){
   list.replaceChildren()
   const day=date.value
   if(!day)return
   const entries=records.filter(x=>occurs23(x,day)).map(x=>({...x,category:kind(x)}))
   for(const visit of hub123.visits().filter(x=>x.date===day))entries.push({...visit,title:visit.label,category:'Consulta',visit:true})
   for(const r of entries.sort((a,b)=>a.time.localeCompare(b.time))){
    if(filter.value!=='Todas'&&filter.value!==r.category)continue
    const item=el(list,'article','','entry129'),id='agenda129-'+r.id+'-'+day
    item.style.borderLeft='4px solid '+['#6831a6','#139075','#c67921','#3771a8','#b9417b','#66713c'][[...filter.options].findIndex(o=>o.value===r.category)%6]
    el(item,'b',r.time+' · '+r.category+' · '+r.title)
    if(r.visit){btn(item,'Ver consulta',()=>byId('care120').click());continue}
    const done=readList(storeKey()).some(x=>x.id===id)
    if(day<=day15())btn(item,done?'✓ Desfazer conclusão':'Marcar realizado',()=>{
     if(put({id,kind:'check129',date:day},done))paint()
    })
    if(!interval23(r)&&!done)btn(item,'Adiar 15 min',()=>{
     const dt=new Date(day+'T'+r.time)
     dt.setTime(Math.max(Date.now(),dt.getTime())+900000)
     const rows=readList(RKEY),current=rows.find(x=>x.id===r.id)
     if(!current)return
     current.date=local14(dt).slice(0,10);current.time=local14(dt).slice(11,16)
     persist(RKEY,rows);renderReminders();refresh()
    })
    btn(item,'Reagendar ou cancelar',()=>{
     switchTab('lembretes')
     const b=[...byId('reminderList').querySelectorAll('button')].find(b=>b.dataset.edit128===r.id)
     b?.click();byId('reminderDate').scrollIntoView({block:'center'})
    })
   }
   if(!list.children.length)el(list,'p','Sem compromissos nesta seleção.')
   else el(list,'small','Concluir aqui marca apenas a agenda. Registre a utilização em Medicamentos.')
  }
  date.onchange=filter.onchange=paint;paint()
 }
 return {enhance,fields,editor,describe,food,reuse,report,include,exportRows}
})()
