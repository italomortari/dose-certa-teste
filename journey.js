const tools15=[['calendar','Calendário','Datas e registros','calendar-days'],['stock','Estoque','Itens disponíveis','package'],['photos','Fotos','Comparar datas','images'],['sites','Mapa corporal','Histórico por local','user']];
const glyphs15=['M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M9 15h1 M14 15h1','M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M8 4l9 5','M6 3h15v14H6z M3 7v14h14 M6 14l5-5 4 4 3-3 3 3 M16 7h.2','M3 20v-2a6 5 0 0 1 12 0v2 M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M16 4a3 3 0 0 1 0 6 M17 13q5 1 4 7'];
const dock15=()=>'<div class="dock15">'+tools15.map(([id,name,detail],i)=>`<button onclick="open15('${id}')"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.85"><path d="${glyphs15[i]}"/></svg><span>${name}<small>${detail}</small></span></button>`).join('')+'</div>';
const day15=()=>local14().slice(0,10);
let selected15='',group15=0,epoch15=0,owner15='',urls15=[];
const key15=part=>'dc15.'+part+'.'+owner15;
function release15(){urls15.forEach(u=>URL.revokeObjectURL(u));urls15=[]}
function end15(){
 epoch15++;release15();owner15='';const dialog=byId('journeyDialog');dialog.close();dialog.replaceChildren();

}
function current15(n){return n===epoch15&&entitled()&&member.id===owner15&&byId('journeyDialog').open}
function open15(id){if(id==='community')return switchTab('feed');
 if(!requirePro())return;
 end15();owner15=member.id;selected15=day15();group15=0;
 const d=byId('journeyDialog');
 d.innerHTML=`<div class="dc-card"><div class="dc-sheet-head"><h2 id="title15">${tools15.find(t=>t[0]===id)[1]}</h2><button aria-label="Fechar" onclick="end15()">×</button></div><div id="panel15"></div><p id="msg15" role="status"></p></div>`;
 d.showModal();d.scrollTop=0;only115=false;if(id==="calendar")window.hub123?.refresh();({sites:sites115,calendar:calendar15,stock:stock15,photos:photos15})[id]();
}
byId('journeyDialog').oncancel=e=>{e.preventDefault();end15()};
let only115=false
function applications115(){
 const rows=trackLog().filter(r=>r.kind==='dose'&&r.route==='Injetável')
 for(const r of getDiaryEntries()){
  if(!sites15.includes(r.site)||!r.med||r.med==='Sem medicamento')continue
  if(rows.some(x=>x.at.slice(0,10)===r.date&&x.med===r.med&&x.site===r.site&&(!r.dose||Number(x.dose)===Number(r.dose))))continue
  rows.push({...r,at:r.date,kind:'dose',route:'Injetável',full:true})
 }
 return rows.sort((a,b)=>b.at.localeCompare(a.at))
}
function desc115(r){
 return [r.med,+r.dose>0?fmt14(r.dose)+' mg':'',r.site||'Local não informado'].filter(Boolean).join(' · ')
}
function reminder115(date,title='',med=''){
 end15();switchTab('lembretes')
 byId('cancelEdit23').click()
 byId('reminderDate').value=date<day15()?day15():date
 byId('reminderTitle').value=title
 byId('med115').value=med
 byId('reminderDate').dispatchEvent(new Event('input'))
 byId('reminderTitle').scrollIntoView({block:'center'})
}
function dose115(date,med='',site=''){
 if(!entitled()||date>day15())return
 end15();trackerForm('dose')
 const a=byId('record14').elements
 a.at.value=date;a.med.value=med;a.route.value='Injetável';a.site.value=site;a.route.onchange()
}
function calendar15(){
 const day=new Date(selected15+'T12:00'),y=day.getFullYear(),m=day.getMonth(),first=new Date(y,m,1,12),count=new Date(y,m+1,0).getDate()
 const shots=applications115(),alarms=readList(RKEY).filter(a=>a.enabled!==false)
 const other=trackLog().filter(x=>x.kind!=='dose'||x.route!=='Injetável').map(x=>({at:x.at,title:labels14[x.kind],text:describe14(x)}))
 for(const x of getDiaryEntries()){
  const label=[!sites15.includes(x.site)&&x.med!=='Sem medicamento'?x.med:'',+x.weight?fmt14(x.weight)+' kg':'',...(x.symptoms||[])].filter(Boolean).join(' · ')
  if(label||!sites15.includes(x.site))other.push({at:x.date,title:'Diário',text:label})
 }
 const visits123=window.hub123?.visits()||[]
 function events(date){
  const done=shots.filter(x=>x.at.startsWith(date))
  const all=done.map(x=>({kind:'done',title:'Aplicação registrada',text:desc115(x)}))
  for(const r of alarms.filter(a=>occurs23(a,date)).sort((a,b)=>a.time.localeCompare(b.time))){
   if(r.med115){
    if(!done.some(x=>x.med===r.med115))all.push({kind:'plan',title:date<day15()?'Previsão sem registro':'Aplicação prevista',text:r.time+' · '+r.med115+' · '+r.title,med:r.med115})
   }else if(!only115)all.push({kind:'other',title:'Lembrete',text:r.time+' · '+r.title})
  }
  if(!only115)all.push(...visits123.filter(x=>x.date===date).map(x=>({kind:'visit',title:x.label,text:x.time+' · '+x.detail})))
  if(!only115)all.push(...other.filter(x=>x.at.startsWith(date)).map(x=>({...x,kind:'other'})))
  return all
 }
 let days='<span></span>'.repeat(first.getDay()),logged=0,planned=0
 for(let i=1;i<=count;i++){
  const date=local14(new Date(y,m,i,12)).slice(0,10),all=events(date)
  logged+=all.filter(x=>x.kind==='done').length
  if(date>=day15())planned+=all.filter(x=>x.kind==='plan').length
  const dots=['done','plan','visit','other'].filter(k=>all.some(x=>x.kind===k)).map(k=>'<i class="'+k+'115"></i>').join('')
  days+='<button aria-label="'+date14(date)+', '+all.length+' eventos" data-date="'+date+'" aria-pressed="'+(date===selected15)+'" class="'+(date===day15()?'today15':'')+'">'+i+'<span>'+dots+'</span></button>'
 }
 const month=n=>local14(new Date(y,m+n,1,12)).slice(0,10)
 const list=events(selected15),box=byId('panel15')
 box.innerHTML=`<div class="modes113"><button aria-pressed="${!only115}" data-mode="all">Todos</button><button aria-pressed="${only115}" data-mode="shots">Aplicações</button></div>
 <div class="row15"><button aria-label="Mês anterior" data-date="${month(-1)}">‹</button><b>${first.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</b><button aria-label="Próximo mês" data-date="${month(1)}">›</button></div>
 <div class="month115"><b>${logged} registradas</b><span>${planned} previstas de hoje em diante</span></div>
 <div class="cal15">${[...'DSTQQSS'].map(c=>'<b>'+c+'</b>').join('')}${days}</div>
 <div class="row15"><small><i class="done115"></i> Registrada　<i class="plan115"></i> Prevista ${only115?'':'　<i class="visit115"></i> Consultas　<i class="other115"></i> Outros'}</small><button data-date="${day15()}">Hoje</button></div>
 <h3>${date14(selected15)}</h3>${list.map((r,i)=>'<div class="entry15"><b><i class="'+r.kind+'115"></i> '+esc(r.title)+'</b><p>'+esc(r.text)+'</p>'+(r.kind==='visit'?'<button data-visit>Ver acompanhamento</button>':'')+(r.med&&selected15<=day15()?'<button data-log="'+i+'">Registrar aplicação realizada</button>':'')+'</div>').join('')||'<p>Nenhum evento nesta data.</p>'}
 <p class="fine">As previsões vêm dos lembretes vinculados a medicamentos. Registrar uma aplicação não altera o horário dos avisos.</p>
 ${selected15<=day15()&&!list.some(x=>x.med)?'<button class="dc-button dc-secondary" data-log="">Registrar aplicação realizada</button>':''}
 <button class="dc-button" id="schedule115">Novo lembrete${selected15<day15()?'':' nesta data'}</button>`
 box.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{selected15=b.dataset.date;calendar15()})
 box.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{only115=b.dataset.mode==='shots';calendar15()})
 box.querySelectorAll('[data-log]').forEach(b=>b.onclick=()=>dose115(selected15,list[b.dataset.log]?.med))
 box.querySelectorAll('[data-visit]').forEach(b=>b.onclick=()=>{end15();byId('care120').click()})
 byId('schedule115').onclick=()=>reminder115(selected15)
}

function stock15(){
 const rows=inventory115();
 byId('panel15').innerHTML='<p>Ajuste as unidades aqui ou escolha retirar uma unidade ao registrar uma nova dose. O aviso de estoque baixo aparece no Diário.</p>'+rows.map((r,i)=>`<div class="entry15 ${r.count<=r.limit?"warn115":""}"><strong>${esc(r.name)}</strong>${r.expiry?" · Validade "+esc(date14(r.expiry)):""}<div class="row15"><button aria-label="Retirar unidade" ${r.count?'':'disabled'} onclick="adjust15(${i},-1)">−</button><b>${r.count} · ${esc(r.unit)}</b><button aria-label="Adicionar unidade" onclick="adjust15(${i},1)">+</button></div><small>${r.count<=r.limit?'Estoque baixo · ':''}Avisar com ${r.limit} ou menos</small><button class="restock115" data-restock="${i}">Lembrar de repor</button><div class="row15"><button onclick="editStock15(${i})">Editar</button><button onclick="adjust15(${i},0)">Excluir</button></div></div>`).join('')+
 `<form id="stockForm"><label>Validade opcional<input name="expiry" type="date"></label><h3 id="stockHeading">Adicionar item</h3><label>Princípio ativo ou insumo<input required name="itemName" maxlength="70"></label><label>Unidade<select name="unit"><option>Canetas</option><option>Frascos</option><option>Caixas</option><option>Comprimidos</option><option>Agulhas</option><option>Seringas</option><option>Unidades</option></select></label><div class="dc-row"><label>Quantidade<input name="qty" required type="number" min="0" max="9999" step="1"></label><label>Aviso de estoque baixo<input name="limit" type="number" min="0" max="9999" required value="1"></label></div><button class="dc-button">Salvar item</button></form>`;
 byId('panel15').querySelectorAll('[data-restock]').forEach(b=>b.onclick=()=>reminder115(day15(),('Repor '+rows[b.dataset.restock].name).slice(0,70)))
 const f=byId('stockForm');f.onsubmit=e=>{
  e.preventDefault();if(!current15(epoch15))return;
  const a=f.elements;if(!a.itemName.value.trim())return;
  rows[f.dataset.index??rows.length]={id:rows[f.dataset.index]?.id||crypto.randomUUID(),name:a.itemName.value.trim(),unit:a.unit.value,count:+a.qty.value,expiry:a.expiry.value,limit:+a.limit.value};
  persist(key15('stock'),rows);stock15();drawTracking();byId('journeyDialog').scrollTop=0;
 };
}
function editStock15(i){
 const f=byId('stockForm'),e=f.elements,r=readList(key15('stock'))[i];f.dataset.index=i;
 e.expiry.value=r.expiry||"";e.itemName.value=r.name;e.qty.value=r.count;e.unit.value=r.unit;e.limit.value=r.limit;byId('stockHeading').textContent='Editar item';e.itemName.focus();
}
async function adjust15(i,d){
 if(!current15(epoch15))return;
 const rows=readList(key15('stock'));
 if(!d){const n=epoch15;if(!await ask23('Excluir item do estoque?', 'Excluir')||!current15(n))return;rows.splice(i,1)}
 else rows[i].count=Math.max(0,Math.min(9999,rows[i].count+d));
 persist(key15('stock'),rows);stock15();drawTracking();
}
const sites15=['Braço (direito)','Braço (esquerdo)','Abdômen (direito)','Abdômen (esquerdo)','Coxa (direita)','Coxa (esquerda)'];
function pastSites15(el,id){
 return applications115().filter(r=>r.id!==id&&r.site&&r.at.slice(0,10)<=el.at.value)
}
function paintMap115(box,past,site,choose){
 const latest=past.find(r=>sites15.includes(r.site))?.at.slice(0,10)
 const selected=past.filter(r=>r.site===site)
 const body='<div class="body15"><svg viewBox="0 0 150 230" width="150" height="230" aria-hidden="true"><circle cx="75" cy="19" r="17"/><path d="M64 38Q36 39 28 57L9 125Q8 136 20 133L47 76L43 126L46 215Q53 228 64 217L75 146L86 217Q97 228 104 215L107 126L103 76L130 133Q142 136 141 125L122 57Q114 39 86 38Z"/></svg>'+
 sites15.map((s,i)=>{
  const prev=past.find(r=>r.site===s),last=prev?.at.slice(0,10)
  return '<button type="button" aria-label="'+s+'" aria-pressed="'+(site===s)+'" class="'+(last===latest&&last?'latest115':prev?'used15':'')+'" style="left:'+ [31,119,55,95,53,97][i]+'px;top:'+ [64,64,105,105,155,155][i]+'px"></button>'
 }).join('')+'</div>'
 box.innerHTML='<div class="map115">'+body+'<div><b>Vista frontal</b><p>Direita e esquerda do seu corpo.</p><p><i class="done115"></i> Última data<br><i class="other115"></i> Anteriores<br>○ Sem registro</p><strong>'+esc(site||'Toque em um local')+'</strong></div></div>'+
 (site?'<details class="locations115" open><summary>'+selected.length+' registro(s) neste local</summary>'+selected.map(r=>'<div><b>'+date14(r.at)+'</b> · '+esc([r.med,+r.dose>0?fmt14(r.dose)+' mg':''].filter(Boolean).join(' · '))+'</div>').join('')+'</details>':'')
 box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(sites15[i]))
}
function map15(el,id){
 let box=byId('map15')
 if(!box){box=document.createElement('div');box.id='map15';byId('site14').after(box)}
 box.hidden=el.route.value!=='Injetável';if(box.hidden)return
 paintMap115(box,pastSites15(el,id),el.site.value,s=>{el.site.value=s;el.site.onchange()})
}
function sites115(){
 const panel=byId('panel15'),past=applications115()
 let site=''
 panel.innerHTML='<p>Consulte os locais registrados. As cores mostram apenas o histórico.</p><div id="atlas115"></div><button class="dc-button" id="log115">Registrar aplicação realizada</button>'
 function draw(){paintMap115(byId('atlas115'),past,site,s=>{site=s;draw()})}
 draw()
 byId('log115').onclick=()=>dose115(day15(),'',site)
}
function inventory115(){
 const key='dc15.stock.'+member.id,rows=readList(key)
 let changed=false
 for(const r of rows)if(!r.id){r.id=crypto.randomUUID();changed=true}
 if(changed)persist(key,rows)
 return rows
}
function low115(){
 if(!entitled())return ''
 const low=readList('dc15.stock.'+member.id).filter(r=>r.count<=r.limit)
 return low.length?'<button type="button" class="low115" onclick="open15(\'stock\')"><b>Estoque baixo · '+low.length+'</b><span>'+low.map(r=>esc(r.name)+' ('+r.count+')').join(' · ')+'</span>Ver estoque ›</button>':''
}
function stockChoice115(f,x){
 const rows=inventory115()
 if(x.id){
  if(x.stockName)f.querySelector('.foot14').insertAdjacentHTML('beforebegin','<p class="hint">Baixa registrada · '+esc(x.stockName)+'. Ajuste o estoque manualmente se precisar corrigir a quantidade.</p>')
  return
 }
 if(!rows.length)return
 const label=document.createElement('label')
 label.innerHTML='Estoque (opcional)<select id="debit115"><option value="">Manter as quantidades</option>'+rows.map(r=>'<option value="'+esc(r.id)+'" '+(!r.count?'disabled':'')+'>−1 · '+esc(r.name)+' · '+esc(r.unit)+' ('+r.count+')</option>').join('')+'</select><small>Retire uma unidade apenas se usou o item inteiro. Editar ou excluir o registro depois não repõe o item.</small>'
 f.querySelector('.foot14').before(label)
}
function saveLog115(all,obj,x){
 if(x.stockName)obj.stockName=x.stockName
 const id=byId('debit115')?.value
 const key='dc15.stock.'+member.id,prev=localStorage.getItem(key)
 if(id){
  const rows=inventory115(),r=rows.find(r=>r.id===id)
  if(!r||r.count<1)throw Error()
  r.count--;obj.stockName=r.name+' · '+r.unit
  persist(key,rows)
 }
 try{persist(trackKey(),[...all,obj])}catch(e){
  if(id&&prev!=null)localStorage.setItem(key,prev)
  throw e
 }
}

function db15(op,item){
 const uid=owner15;
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('dc15-gallery',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'}).createIndex('owner','owner');
  req.onerror=reject;
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('photos',op?'readwrite':'readonly'),s=tx.objectStore('photos');
   const r=op==='add'?s.add(item):op==='remove'?s.delete(item.id):s.index('owner').getAll(uid);
   tx.oncomplete=()=>resolve(r.result);tx.onabort=reject;db.close();
  };
 });
}
async function photos15(selectedId,compare=false){
 const n=++epoch15,p=byId('panel15'),msg=byId('msg15')
 release15();msg.textContent=''
 p.innerHTML=`<div class="album113">
 <div class="intro113"><span>ÁLBUM PRIVADO</span><h3>Minha evolução</h3><p>Fotos neste aparelho e no backup privado, se ativado. Limpar os dados do navegador apaga o álbum local.</p></div>
 <details id="add113"><summary>＋ Adicionar foto</summary>
 <form id="photoForm"><label>Vista<select name="view129"><option>Frente</option><option>Perfil</option><option>Costas</option><option>Procedimento</option></select></label><label>Data da foto<input name="date" type="date" required max="${day15()}" value="${day15()}"></label>
 <label>JPG, PNG ou WebP · até 10 MB<input required name="imageFile" type="file" accept="image/jpeg,image/png,image/webp"></label>
 <img hidden class="sample113" alt="Prévia da foto escolhida"><p role="alert"></p><button class="dc-button" disabled>Salvar no álbum privado</button></form></details>
 <div id="album15">Carregando fotos…</div></div>`
 const f=byId('photoForm'),box=byId('album15'),viewer=byId('journeyDialog'),save=f.querySelector('button'),preview=f.querySelector('img'),err=f.querySelector('[role=alert]')
 const url=file=>{const u=URL.createObjectURL(file);urls15.push(u);return u}
 let items
 try{items=(await db15()).sort((a,b)=>a.date.localeCompare(b.date)||a.time-b.time)}
 catch{box.textContent='Álbum indisponível. Confira o armazenamento do aparelho.';return}
 if(!current15(n))return
 let chosen=null
 const fileInput=f.elements.imageFile
 fileInput.onchange=async()=>{
  const file=fileInput.files[0]
  chosen=null;save.disabled=true;preview.hidden=true;err.textContent=''
  if(!file)return
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10000000){err.textContent='Escolha uma imagem JPG, PNG ou WebP de até 10 MB.';return}
  try{
   const img=await createImageBitmap(file)
   img.close()
   if(!current15(n)||fileInput.files[0]!==file)return
   preview.src=url(file);preview.hidden=false;chosen=file;save.disabled=false
  }catch{err.textContent='Não foi possível abrir a imagem.'}
 }
 f.onsubmit=async e=>{
  e.preventDefault()
  if(!chosen||!current15(n)||save.disabled)return
  save.disabled=true
  try{
   const id=crypto.randomUUID()
   await db15('add',{id,owner:owner15,view129:f.elements.view129.value,date:f.elements.date.value,time:Date.now(),file:chosen})
   if(current15(n)){viewer.scrollTop=0;photos15(id)}
  }catch{err.textContent='Não foi possível salvar. Confira o espaço no aparelho.';save.disabled=false}
 }
 if(!items.length){byId('add113').open=true;box.textContent='Adicione duas fotos para comparar sua evolução.';return}
 const log=trackLog(),diary=getDiaryEntries()
 const num=v=>v!=null&&v!==''&&Number.isFinite(Number(v))
 const fmt=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:2})
 const links=items.map(x=>{
  const rows=log.filter(r=>r.at.slice(0,10)===x.date),exam=rows.filter(r=>r.kind==='bio').at(-1)
  const weight=exam?.weight??rows.filter(r=>r.kind==='weight').at(-1)?.weight??diary.filter(r=>r.date===x.date).at(-1)?.weight
  return {exam,weight}
 })
 const images=items.map(x=>url(x.file))
 let focus=items.findIndex(x=>x.id===selectedId)
 if(focus<0)focus=items.length-1
 let left=0,right=items.length-1
 const opts=items.map((x,i)=>'<option value="'+i+'">'+esc(date14(x.date))+' · '+(i+1)+'</option>').join('')
 const short=i=>num(links[i].weight)?fmt(links[i].weight)+' kg':''
 const stats=i=>{
  const {exam,weight}=links[i]
  const rows=Object.keys(bioFields).filter(k=>k!=='weight'&&num(exam?.[k])).map(k=>'<div><span>'+esc(bioFields[k][0])+'</span><b>'+fmt(exam[k])+' '+esc(bioFields[k][1])+'</b></div>')
  return '<section class="metrics113"><b>'+esc(date14(items[i].date))+'</b><strong>'+(short(i)||'')+'</strong>'+
   (exam?'<details><summary>Ver exame</summary>'+rows.join('')+'</details>':!num(weight)?'<p>Sem medidas nesta data.</p>':'')+'</section>'
 }
 const timeline=items.map((x,i)=>'<button type="button" data-photo="'+i+'"><img loading="lazy" alt="" src="'+images[i]+'"><b>'+esc(date14(x.date))+' '+esc(x.view129||'')+'</b><small>'+short(i)+'</small></button>').reverse().join('')
 box.innerHTML=`<div class="modes113"><button>Linha do tempo</button><button ${items.length<2?'disabled':''}>Comparar</button></div><div id="view113"></div>
 <p>As medidas vêm dos registros do mesmo dia. Se houver mais de um exame, usamos o último do dia.</p>
 <div class="share113"><label>Visibilidade<select id="visibility113"><option value="private">Privado · só no álbum</option><option value="public">Público · preparar para o Feed</option></select></label>
 <div hidden id="publish113"><p>O Feed é público. Uma cópia da imagem vai para o editor, sem acrescentar datas ou medidas. Confira o que aparece na foto antes de publicar.</p><button class="dc-button">Revisar no Feed</button></div>
 <p role="status"></p></div>`
 const [single,pair]=box.querySelectorAll('.modes113 button'),v=byId('view113'),visibility=byId('visibility113'),publish=byId('publish113'),share=publish.querySelector('button')
 let revision=0
 visibility.onchange=()=>{revision++;publish.hidden=visibility.value!=='public';share.disabled=false;publish.nextElementSibling.textContent=''}
 function draw(){
  visibility.value='private';visibility.onchange()
  single.setAttribute('aria-pressed',!compare);pair.setAttribute('aria-pressed',compare)
  if(!compare){
   v.innerHTML='<div class="strip113">'+timeline+'</div><img class="sample113" alt="Foto selecionada" src="'+images[focus]+'">'+stats(focus)+'<button class="remove113">Excluir foto</button>'+(items.length===1?'<p>Adicione mais uma foto para comparar.</p>':'')
   const strip=v.querySelector('.strip113')
   for(const b of strip.children){
    const i=Number(b.dataset.photo)
    b.setAttribute('aria-pressed',i===focus)
    if(i===focus)strip.scrollLeft=b.offsetLeft-strip.offsetLeft
    b.onclick=()=>{focus=i;draw()}
   }
   v.querySelector('.remove113').onclick=async()=>{
    const item=items[focus]
    if(!await ask23('Excluir esta foto do álbum e do próximo backup? Publicações no Feed continuam disponíveis.')||!current15(n))return
    try{await db15('remove',item);if(current15(n))photos15()}catch{msg.textContent='Não foi possível excluir.'}
   }
   return
  }
  v.innerHTML=`<div class="select113"><label>Antes<select>${opts}</select></label><label>Depois<select>${opts}</select></label></div>
  <div class="slide113"><img alt="Depois" src="${images[right]}"><img alt="Antes" src="${images[left]}"><span aria-hidden="true">↔</span>
  <input type="range" aria-label="Divisor entre antes e depois" min="0" max="100" value="50"></div>
  <p>Arraste para comparar.</p><details><summary>Ver lado a lado</summary><div style="display:flex"><img style="width:50%;object-fit:contain" alt="Antes" src="${images[left]}"><img style="width:50%;object-fit:contain" alt="Depois" src="${images[right]}"></div></details>
  <div class="select113">${stats(left)}${stats(right)}</div>`
  const [a,b]=v.querySelectorAll('select')
  a.value=left;b.value=right;a.options[items.length-1].disabled=true;b.options[0].disabled=true
  a.onchange=()=>{left=+a.value;right=Math.max(right,left+1);draw()}
  b.onchange=()=>{right=+b.value;left=Math.min(left,right-1);draw()}
  const range=v.querySelector('input')
  const move=e=>{
   const rect=range.getBoundingClientRect()
   range.value=Math.round((e.clientX-rect.left)*100/rect.width)
   range.oninput()
  }
  range.onpointerdown=e=>{e.preventDefault();range.setPointerCapture(e.pointerId);move(e)}
  range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))move(e)}
  range.oninput=()=>range.parentElement.style.setProperty('--cut',range.value+'%')
 }
 single.onclick=()=>{compare=false;draw()}
 pair.onclick=()=>{compare=true;if(focus===0)left=0;else{right=focus;left=Math.min(left,right-1)}draw()}
 draw()
 share.onclick=async()=>{
  if(visibility.value!=='public'||!current15(n))return
  const seq=revision,ids=compare?[left,right]:[focus]
  share.disabled=true
  try{
   const c=document.createElement('canvas'),g=c.getContext('2d')
   c.width=1080;c.height=compare?810:1080
   g.fillStyle='#f4effb';g.fillRect(0,0,c.width,c.height)
   const w=c.width/ids.length,h=compare?740:c.height
   for(const [i,id] of ids.entries()){
    const img=await createImageBitmap(items[id].file)
    const scale=Math.min(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale
    g.drawImage(img,i*w+(w-dw)/2,(h-dh)/2,dw,dh);img.close()
    if(compare){g.fillStyle='#492271';g.font='bold 32px sans-serif';g.textAlign='center';g.fillText(i?'Depois':'Antes',i*w+w/2,786)}
   }
   let pic
   for(const size of [1080,864,648]){
    const out=document.createElement('canvas');out.width=size;out.height=Math.round(c.height*size/1080)
    out.getContext('2d').drawImage(c,0,0,out.width,out.height)
    pic=out.toDataURL('image/jpeg',.81)
    if(pic.length<=230000)break
   }
   if(!current15(n)||seq!==revision)return
   if(pic.length>230000)throw Error()
   end15();social17.draft24(compare?'Minha evolução · antes e depois':'Minha evolução',pic)
  }catch{publish.nextElementSibling.textContent='Não foi possível preparar a imagem. Tente uma foto menor.';share.disabled=false}
 }
}

