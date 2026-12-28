// Minha Dose · ficha local, sem conversão de unidades ou escrita no Diário.
window.minhaDose=(()=>{
 const root=byId('meterMinePanel'), key=()=>member?'dc129.minhaDose.'+member.id:null
 let guest=[],selected='',pending=null,session='',revision=''
 const read=()=>key()?readList(key()):guest
 const active=id=>read().find(x=>x.id===id&&!x.closed)
 const normal=s=>String(s||'').trim().toLocaleLowerCase('pt-BR').normalize('NFC').replace(/\s+/g,' ')
 const number=s=>/^\d{1,6}([,.]\d{1,3})?$/.test(s)?Math.round(Number(s.replace(',','.'))*1000):0
 const comma=s=>String(s).replace('.',',')
 const unit=x=>x.type==='Seringa graduada em mL'?'mL':'unidades da escala'
 const types=['Seringa graduada em mL','Seringa de insulina U-100','Seringa de insulina U-40']
 const roles=['Médico','Farmacêutico']
 const fields={med:'Medicamento',form:'Apresentação exata do frasco ou ampola',strength:'Concentração como no rótulo',rx:'Dose prescrita com unidade',type:'Tipo de seringa',capacity:'Capacidade',step:'Menor divisão',mark:'Marcação confirmada',role:'Orientação recebida de',note:'Orientações recebidas (opcional)'}
 function validate(x){
  for(const k of Object.keys(fields))if(k!=='note'&&!x[k])return 'Preencha '+fields[k].toLowerCase()+'.'
  if(!roles.includes(x.role)||!types.includes(x.type))return 'Confira a seringa e o profissional.'
  if(/caneta|cliques?/i.test(x.form+' '+x.med+' '+x.rx))return 'Esta ficha é para seringas. Consulte a aba Canetas.'
  if(!/^(?:\d+(?:[.,]\d+)?\s*(?:mg|mcg|μg|µg|g|UI|U|unidades?)\s*(?:\/|por|em)\s*(?:\d+(?:[.,]\d+)?\s*)?(?:ml|l)|\d+(?:[.,]\d+)?\s*%)$/i.test(x.strength)||x.strength.match(/\d+(?:[.,]\d+)?/g).some(v=>!/[1-9]/.test(v)))return 'Confira a concentração completa, com unidades e referência de volume ou percentual.'
  if(!/^\d+(?:[,.]\d+)?\s*(?:mg|mcg|µg|μg|g|mL|UI|U|unidades?)$/i.test(x.rx)||!/[1-9]/.test(x.rx))return 'Copie uma única dose prescrita com a unidade. Não use intervalos.'
  const [cap,step,mark]=[x.capacity,x.step,x.mark].map(number)
  if(!cap||!step||!mark)return 'Informe valores positivos com até três casas decimais, sem intervalos.'
  if(step>cap||cap%step||mark>cap||mark%step)return 'A marcação precisa existir nessa escala e estar dentro da capacidade. Não arredonde. Confirme os dados com o profissional.'
  if(x.type!==types[0]&&(cap%1000||cap>(x.type===types[1]?100000:40000)))return 'Confira o tipo e a capacidade da seringa em unidades da própria escala.'
  return ''
 }
 function el(parent,tag,label='',cls=''){
  const a=document.createElement(tag);a.className=cls;a.textContent=label;parent.append(a);return a
 }
 function button(p,label,go,primary=false){
  const b=el(p,'button',label,primary?'dc-button':'dc-button dc-secondary')
  b.type='button';b.onclick=go;return b
 }
 function message(text){
  const status=root.querySelector('[role=alert]')
  if(status){status.textContent=text;status.scrollIntoView({block:'nearest'})}
 }
 function write(rows){
  try{if(key()){if(rows.length)persist(key(),rows);else localStorage.removeItem(key())}else guest=rows;return true}
  catch{message('Não foi possível salvar. Confira o espaço disponível.');return false}
 }
 function validNow(){
  if(session!==key()||revision!==JSON.stringify(read())){render('Os dados mudaram. Confira a ficha novamente.');return false}
  return true
 }
 function section(title){
  const a=el(root,'section','','dc-card md7');el(a,'h3',title);return a
 }
 function notice(a){
  const n=el(a,'p','','mdError');n.setAttribute('role','alert');return n
 }
 function summary(a,x,all=false){
  const dl=el(a,'dl')
  for(const k of ['med','form','strength','rx','type','capacity','step',...(all?['mark','role','note']:[])]){
   if(!x[k])continue
   el(dl,'dt',fields[k]);el(dl,'dd',['capacity','step','mark'].includes(k)?comma(x[k])+' '+unit(x):x[k])
  }
 }
 function editor(prev={}){
  root.replaceChildren()
  const a=section('Cadastrar orientação'),f=el(a,'form');f.autocomplete='off'
  el(f,'p','Copie os dados da receita, do rótulo e da seringa. Não deduza uma marcação a partir da dose.')
  const inputs={}
  function field(k,options){
   const label=el(f,'label'),caption=el(label,'span',fields[k])
   const i=inputs[k]=el(label,options?'select':k==='note'?'textarea':'input')
   i.name=k;i.required=k!=='note';i.autocomplete='off'
   if(options){i.add(new Option('Selecione',''));for(const s of options)i.add(new Option(s,s))}
   else i.maxLength=k==='note'?400:100
   if(['capacity','step','mark'].includes(k)){i.inputMode='decimal';i.maxLength=10}
   i.value=prev[k]||''
   return caption
  }
  for(const k of ['med','form','strength','rx'])field(k)
  inputs.strength.placeholder='Valor e unidades do rótulo'
  inputs.rx.placeholder='Valor e unidade da receita'
  field('type',types)
  const captions=['capacity','step'].map(k=>field(k))
  el(f,'small','Use a mesma unidade impressa na seringa nos três campos. Se a seringa não estiver na lista, não use outra como substituta.')
  field('note')
  el(f,'h4','Confirmação profissional')
  captions.push(field('mark'));field('role',roles)
  const lines=['capacity','step','mark']
  function units(){lines.forEach((k,i)=>captions[i].textContent=fields[k]+(inputs.type.value?' · '+unit({type:inputs.type.value}):''))}
  units()
  const label=el(f,'label','','mdCheck'),check=el(label,'input')
  check.type='checkbox';check.required=true
  label.append('O médico ou farmacêutico confirmou esta marcação para este medicamento, apresentação, concentração, seringa e prescrição.')
  f.oninput=e=>{
   if(e.target===check)return
   check.checked=false
   if(['med','form','strength','rx','type','step','capacity'].includes(e.target.name)){
    inputs.mark.value='';inputs.role.value=''
    if(e.target.name==='type'){inputs.capacity.value='';inputs.step.value='';units()}
   }
  }
  notice(f)
  const submit=el(f,'button',member?'Salvar medida confirmada':'Consultar nesta sessão','dc-button');submit.type='submit'
  button(f,'Cancelar',()=>render())
  f.onsubmit=e=>{
   e.preventDefault();if(!validNow()||!check.checked)return
   const x=Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.value.trim()]))
   const error=validate(x);if(error)return message(error)
   const rows=read()
   if(rows.some(r=>!r.closed&&normal(r.med)===normal(x.med)))return message('Já há uma ficha ativa para este medicamento. Abra a ficha e escolha Alterar dados.')
   Object.assign(x,{id:crypto.randomUUID(),at:new Date().toISOString(),confirmed:true,links:[]})
   if(write([x,...rows])){selected=x.id;render('Orientação registrada. Nenhuma aplicação ou notificação foi criada.')}
  }
  a.scrollIntoView({block:'start'})
 }
 function visual(a,x){
  const area=el(a,'div','','mdVisual')
  el(area,'small','MARCAÇÃO INFORMADA POR VOCÊ')
  el(area,'strong',comma(x.mark)+' '+unit(x))
  el(area,'p',x.type+' · capacidade '+comma(x.capacity)+' '+unit(x))
  const rail=el(area,'div','','mdRail');rail.setAttribute('aria-hidden','true')
  const line=el(rail,'i');line.style.left=100*number(x.mark)/number(x.capacity)+'%'
  const ends=el(area,'div','','mdEnds');el(ends,'span','0');el(ends,'span',comma(x.capacity))
  el(area,'small','Esquema fora de escala física. Não alinhe a seringa à tela. Não há cálculo de dose.')
  const zoom=button(area,'Ampliar marcação',()=>{const on=area.classList.toggle('mdZoom');zoom.textContent=on?'Tamanho normal':'Ampliar marcação';zoom.setAttribute('aria-pressed',String(on))})
  return area
 }
 function matches(x,r){
  if(!fits(x,r)||r.route&&r.route!=='Injetável')return false
  const data=r.data||{}
  if(data.Apresentação&&normal(data.Apresentação)!==normal(x.form))return false
  const same=v=>normal(v).replace(',','.').replace(/\s/g,'')
  if(data['Quantidade prescrita']&&same(data['Quantidade prescrita'])!==same(x.rx))return false
  if(r.dose&&(!/mg$/i.test(x.rx)||Number(String(r.dose).replace(',','.'))!==Number(x.rx.replace(/mg$/i,'').trim().replace(',','.'))))return false
  return true
 }
 const today=()=>local14(new Date()).slice(0,10)
 const generic=x=>!['Tirzepatida','Semaglutida','Liraglutida'].some(n=>normal(n)===normal(x.med))||!/^\d+(?:[,.]\d{1,3})?\s*mg$/i.test(x.rx)
 const medName=x=>['Tirzepatida','Semaglutida','Liraglutida'].find(n=>normal(n)===normal(x.med))||x.med
 const fits=(x,r)=>normal(r.med||r.data?.Nome)===normal(x.med)
 function records(x){
  const rows=trackLog().filter(r=>['meds','dose'].includes(r.kind)&&fits(x,r))
  return rows.concat(getDiaryEntries().filter(r=>fits(x,r)).map(r=>({...r,at:r.date,id:'full-'+(r.id||r.date)})))
 }
 function alarms(x){return readList(RKEY).filter(r=>r.enabled!==false&&(!r.med115||fits(x,{med:r.med115}))&&(!r.kind128||['Lembrete','Outro medicamento'].includes(r.kind128)))}
 function linked(x,kind,r){return x.links?.some(l=>l.kind===kind&&l.id===r.id&&l.stamp===stamp(kind,r))}
 function stamp(kind,r){return kind==='alarm'?JSON.stringify([r.title,r.med115||'',r.kind128||'']):JSON.stringify([r.at,r.route||'',r.med||r.data?.Nome,r.dose||r.data?.['Quantidade prescrita']||'',r.data?.Apresentação||''])}
 function attach(x,kind,rows){
  const all=read(),live=all.find(v=>v.id===x.id&&!v.closed)
  if(!live||!entitled())return false
  if(rows.some(r=>all.some(v=>v.id!==x.id&&linked(v,kind,r)))){message('Item já vinculado a outro medicamento. Desvincule-o antes.');return false}
  for(const row of rows){
   for(const v of all)v.links=(v.links||[]).filter(l=>l.kind!==kind||l.id!==row.id)
   live.links.push({kind,id:row.id,stamp:stamp(kind,row)})
  }
  return write(all)
 }
 function connect(a,x){
  el(a,'h4','Diário e lembretes')
  if(!entitled()){button(a,'Conhecer o Diário PRO',()=>openProModal(false));return}
  const log=records(x),rem=alarms(x),existing=rem.filter(r=>linked(x,'alarm',r))
  const pick=(kind,items,title,format)=>{
   if(!items.length)return
   const label=el(a,'label',title),sel=el(label,'select')
   sel.add(new Option('Selecione um item',''))
   items.forEach((r,i)=>sel.add(new Option((linked(x,kind,r)?'✓ ':'')+format(r),String(i))))
   const b=button(a,'Vincular sem duplicar',()=>{
    if(!validNow()||sel.value==='')return
    const row=items[+sel.value],now=(kind==='alarm'?alarms(x):records(x)).find(r=>r.id===row.id)
    if(!now||kind==='log'&&!matches(x,now)||stamp(kind,now)!==stamp(kind,row))return render('O registro mudou. Confira novamente.')
    if(linked(x,kind,row)){
     const rows=read(),v=rows.find(z=>z.id===x.id)
     v.links=v.links.filter(l=>l.id!==row.id||l.kind!==kind)
     if(write(rows))render('Vínculo retirado. Registro original preservado.')
    }else if(attach(x,kind,[row]))render('Vinculado sem criar outro registro.')
   })
   b.disabled=true;sel.onchange=()=>{b.disabled=sel.value==='';b.textContent=!b.disabled&&linked(x,kind,items[+sel.value])?'Desvincular':'Vincular sem duplicar'}
  }
  pick('log',log.filter(r=>matches(x,r)),'Registros deste medicamento',r=>date14(r.at)+' · '+(r.data?.Apresentação||r.med||x.med))
  pick('alarm',rem,'Lembretes disponíveis',r=>r.title+' · '+r.time)
  el(a,'small','✓ indica um vínculo. Confira se o item corresponde à ficha. Vincular não altera horários ou registros.')
  button(a,'Registrar uso já realizado',()=>{
   if(!validNow()||!entitled())return
   if(records(x).some(r=>r.at?.slice(0,10)===today()))return message('Já existe um registro de hoje. Confira o Histórico no Diário.')
   switchTab('diario')
   if(generic(x))diario129.editor('meds',{kind:'meds',id:crypto.randomUUID(),data:{Nome:x.med,Apresentação:x.form,'Quantidade prescrita':x.rx}})
   else{dose115(today(),medName(x));byId('record14').elements.dose.value=x.rx.replace(/\s*mg$/i,'')}
   const dlg=byId('trackDialog')
   if(dlg.open)dlg.querySelector('form').dataset.md7=x.id
  })
  button(a,existing.length?'Abrir lembretes vinculados':'Preparar lembrete',()=>{
   if(!validNow()||!entitled())return
   if(existing.length){
    switchTab('lembretes');renderReminders()
    byId('reminderList').scrollIntoView({block:'start'});return
   }
   if(alarms(x).some(r=>next23(r)&&(normal(r.med115)===normal(x.med)||normal(r.title)===normal(x.med.slice(0,70)))))return message('Já há um lembrete ativo para este medicamento. Selecione-o na lista para vincular.')
   reminder115(today(),x.med.slice(0,70),generic(x)?'':medName(x))
   pending={id:x.id,uid:key()}
  })
 }
 function render(msg=''){
  session=key();const rows=read();revision=JSON.stringify(rows)
  root.replaceChildren()
  const list=rows.filter(x=>!x.closed&&x.confirmed&&!validate(x)),x=list.find(v=>v.id===selected)||list[0]
  const a=section('Minha Dose')
  el(a,'p',member?'Ficha privada neste navegador, separada por conta. Não entra no backup, no Feed ou no relatório.':'Sem login, a ficha é temporária. Entre antes de cadastrar para salvá-la neste navegador.')
  el(a,'small','Registros e lembretes que você salvar à parte seguem as configurações do Diário.')
  notice(a).textContent=msg
  if(list.length>1){
   const sel=el(el(a,'label','Escolha o medicamento'),'select')
   for(const v of list)sel.add(new Option(v.med,v.id));sel.value=x.id
   sel.onchange=()=>{selected=sel.value;render()}
  }
  if(x){
   selected=x.id
   summary(a,x)
   el(a,'small','Confirmação declarada por você · '+x.role+' · '+new Date(x.at).toLocaleDateString('pt-BR'))
   if(x.note)el(a,'p',x.note,'dc-note')
   el(a,'p','Mudou o rótulo, a concentração, a receita ou a seringa? Não reutilize a marcação. Solicite nova confirmação.','dc-note dc-alert')
   const show=button(a,'Conferi os dados · ver marcação',()=>{
    if(!validNow())return
    if(area){area.remove();area=null;show.textContent='Conferi os dados · ver marcação'}
    else{area=visual(a,x);show.after(area);show.textContent='Ocultar marcação'}
   },true)
   let area
   button(a,'Alterar dados e confirmar novamente',async()=>{
    if(!await ask23('A marcação anterior será desativada agora, mesmo se cancelar a edição. Os lembretes antigos continuam agendados. Revise-os separadamente.','Desativar e editar')||!validNow())return
    const old=rows.find(v=>v.id===x.id)
    const archived={med:old.med,form:old.form,strength:old.strength,type:old.type,at:old.at,id:old.id,closed:true}
    if(!write(rows.map(v=>v===old?archived:v)))return
    revision=JSON.stringify(read());pending=null
    editor({...old,mark:'',role:'',note:''})
   })
   connect(a,x)
  }else el(a,'p','Registre apenas a marca que o profissional já confirmou para a sua seringa. O app não indica quanto aspirar.','dc-note')
  button(a,x?'Cadastrar outro medicamento':'Cadastrar orientação',()=>editor(),!x)
  if(rows.length){
   const history=el(a,'details');el(history,'summary','Histórico de apresentações · '+rows.length)
   for(const item of rows){
    const row=el(history,'div','','mdRow')
    el(row,'b',item.med+' · '+item.form)
    el(row,'p',item.strength+' · '+item.type+' · '+new Date(item.at).toLocaleDateString('pt-BR'))
    el(row,'small',item.closed?'Desativada':'Ficha ativa')
    button(row,'Excluir ficha',async()=>{
     if(await ask23('Excluir esta ficha local? Os registros e lembretes continuam no Diário.','Excluir')&&validNow()&&write(rows.filter(v=>v.id!==item.id)))render('Ficha removida.')
    })
   }
  }
 }
 function reset(){guest=[];pending=null;selected='';root.replaceChildren();if(activeTab==='medidor')render()}
 window.addEventListener('storage',e=>{if(e.key===key()||e.key===null)reset()})
 window.addEventListener('pagehide',()=>{guest=[];root.replaceChildren()})
 window.addEventListener('pageshow',()=>{if(activeTab==='medidor')render()})
 return {render,reset,leave(){root.replaceChildren()},
  stopAlarm(){pending=null},
  beforeAlarm(r,list){
   if(!pending)return ''
   const x=active(pending.id)
   if(!x||pending.uid!==key()||normal(r.title)!==normal(x.med.slice(0,70))||r.med115&&r.med115!==medName(x)||r.kind128!=='Lembrete')return 'Dados diferentes da ficha. Cancele a edição e confira Minha Dose.'
   if(list.some(z=>z.enabled!==false&&(z.med115&&normal(z.med115)===normal(x.med)||normal(z.title)===normal(r.title))&&z.date===r.date&&z.time===r.time))return 'Já existe um lembrete para este horário. Vincule-o em Minha Dose.'
   return ''
  },
  afterAlarm(rows){if(pending&&pending.uid===key()){const x=active(pending.id);if(x)attach(x,'alarm',rows.filter(r=>normal(r.title)===normal(x.med.slice(0,70))))}pending=null},
  afterRecord(id,r){const x=id&&active(id);if(x&&matches(x,r))attach(x,'log',[r])},
  duplicate(id,item){const x=id&&active(id);return !!id&&(!x||!matches(x,item)||records(x).some(r=>r.at.slice(0,10)===item.at.slice(0,10)))},
  shortcut(parent,kind,r){
   if(!entitled())return
   const x=read().find(v=>!v.closed&&v.confirmed&&linked(v,kind,r))
   if(x)button(parent,'Minha Dose · '+x.med,()=>{if(!active(x.id))return;selected=x.id;switchTab('medidor')})
  }
 }
})()
