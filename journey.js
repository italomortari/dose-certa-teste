const tools15=[['calendar','Calendário','Datas e registros','calendar-days'],['stock','Estoque','Itens disponíveis','package'],['photos','Fotos','Comparar datas','images']];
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
 d.showModal();d.scrollTop=0;({calendar:calendar15,stock:stock15,photos:photos15})[id]();
}
byId('journeyDialog').oncancel=e=>{e.preventDefault();end15()};
function calendar15(){
 const day=new Date(selected15+'T12:00'),y=day.getFullYear(),m=day.getMonth(),first=new Date(y,m,1,12),count=new Date(y,m+1,0).getDate();
 const rows=trackLog(),full=getDiaryEntries(),alarms=readList(RKEY).filter(a=>a.enabled!==false);
 function events(date){
  const dow=new Date(date+'T12:00').getDay();
  return [...rows.filter(x=>x.at.startsWith(date)).map(x=>['',labels14[x.kind],describe14(x)]),
  ...full.filter(x=>x.date===date).map(x=>['','Diário',[x.med,x.weight?fmt14(x.weight)+' kg':'',...(x.symptoms||[])].filter(Boolean).join(' · ')]),
  ...alarms.filter(a=>occurs23(a,date)).map(a=>[a.time,'Lembrete',a.title])].sort((a,b)=>a[0].localeCompare(b[0]));
 }
 let days='<span></span>'.repeat(first.getDay());
 for(let i=1;i<=count;i++){
  const date=local14(new Date(y,m,i,12)).slice(0,10),all=events(date);
  days+=`<button aria-label="${date14(date)}, ${all.length} eventos" aria-pressed="${date===selected15}" class="${date===day15()?'today15':''}" onclick="selected15='${date}';calendar15()">${i}<span>${all.some(x=>x[1]!=='Lembrete')?'●':''}${all.some(x=>x[1]==='Lembrete')?'<i>●</i>':''}</span></button>`;
 }
 const month=n=>local14(new Date(y,m+n,1,12)).slice(0,10);
 byId('panel15').innerHTML=`<div class="row15"><button aria-label="Mês anterior" onclick="selected15='${month(-1)}';calendar15()">‹</button><b>${first.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</b><button aria-label="Próximo mês" onclick="selected15='${month(1)}';calendar15()">›</button></div>
 <div class="cal15">${[...'DSTQQSS'].map(c=>'<b>'+c+'</b>').join('')}${days}</div><div class="row15"><small>● Registro　<i>●</i> Lembrete</small><button onclick="selected15=day15();calendar15()">Hoje</button></div>
 <h3>${date14(selected15)}</h3>${events(selected15).map(([t,k,v])=>`<div class="entry15"><b>${esc(t)} ${k}</b><p>${esc(v)}</p></div>`).join('')||'<p>Sem registros ou lembretes para este dia.</p>'}
 <button class="dc-button" onclick="const d=selected15;end15();switchTab('lembretes');byId('reminderDate').value=d">Abrir lembretes nesta data</button>`;
}
function stock15(){
 const rows=readList(key15('stock'));
 byId('panel15').innerHTML='<p>Atualize a quantidade de embalagens ou dispositivos manualmente. Registrar uma dose não altera o estoque.</p>'+rows.map((r,i)=>`<div class="entry15"><strong>${esc(r.name)}</strong><div class="row15"><button aria-label="Retirar unidade" ${r.count?'':'disabled'} onclick="adjust15(${i},-1)">−</button><b>${r.count} · ${esc(r.unit)}</b><button aria-label="Adicionar unidade" onclick="adjust15(${i},1)">+</button></div><small>${r.count<=r.limit?'Estoque baixo · ':''}Avisar com ${r.limit} ou menos</small><div class="row15"><button onclick="editStock15(${i})">Editar</button><button onclick="adjust15(${i},0)">Excluir</button></div></div>`).join('')+
 `<form id="stockForm"><h3 id="stockHeading">Adicionar item</h3><label>Princípio ativo ou insumo<input required name="itemName" maxlength="70"></label><label>Unidade<select name="unit"><option>Canetas</option><option>Frascos</option><option>Caixas</option><option>Comprimidos</option><option>Agulhas</option><option>Seringas</option><option>Unidades</option></select></label><div class="dc-row"><label>Quantidade<input name="qty" required type="number" min="0" max="9999" step="1"></label><label>Aviso de estoque baixo<input name="limit" type="number" min="0" max="9999" required value="1"></label></div><button class="dc-button">Salvar item</button></form>`;
 const f=byId('stockForm');f.onsubmit=e=>{
  e.preventDefault();if(!current15(epoch15))return;
  const a=f.elements;if(!a.itemName.value.trim())return;
  rows[f.dataset.index??rows.length]={name:a.itemName.value.trim(),unit:a.unit.value,count:+a.qty.value,limit:+a.limit.value};
  persist(key15('stock'),rows);stock15();byId('journeyDialog').scrollTop=0;
 };
}
function editStock15(i){
 const f=byId('stockForm'),e=f.elements,r=readList(key15('stock'))[i];f.dataset.index=i;
 e.itemName.value=r.name;e.qty.value=r.count;e.unit.value=r.unit;e.limit.value=r.limit;byId('stockHeading').textContent='Editar item';e.itemName.focus();
}
async function adjust15(i,d){
 if(!current15(epoch15))return;
 const rows=readList(key15('stock'));
 if(!d){if(!await ask23('Excluir item do estoque?', 'Excluir'))return;rows.splice(i,1)}
 else rows[i].count=Math.max(0,Math.min(9999,rows[i].count+d));
 persist(key15('stock'),rows);stock15();
}
const sites15=['Braço (direito)','Braço (esquerdo)','Abdômen (direito)','Abdômen (esquerdo)','Coxa (direita)','Coxa (esquerda)'];
function pastSites15(el,id){
 return [...trackLog().filter(r=>r.id!==id&&r.kind==='dose'&&r.site&&r.at<el.at.value),
 ...getDiaryEntries().filter(r=>r.dose&&r.site&&r.date<el.at.value.slice(0,10)).map(r=>({site:r.site,at:r.date}))].sort((a,b)=>b.at.localeCompare(a.at));
}
function map15(el,id){
 let box=byId('map15');
 if(!box){box=document.createElement('div');box.id='map15';byId('site14').after(box)}
 box.hidden=el.route.value!=='Injetável';if(box.hidden)return;
 const past=pastSites15(el,id);
 box.innerHTML=`<div class="body15"><svg viewBox="0 0 150 230" width="150" height="230" aria-hidden="true"><circle cx="75" cy="19" r="17"/><path d="M64 38Q36 39 28 57L9 125Q8 136 20 133L47 76L43 126L46 215Q53 228 64 217L75 146L86 217Q97 228 104 215L107 126L103 76L130 133Q142 136 141 125L122 57Q114 39 86 38Z"/></svg>${sites15.map((s,i)=>`<button type="button" aria-label="${s}" aria-pressed="${el.site.value===s}" class="${past.some(r=>r.site===s)?'used15':''}" style="left:${[31,119,56,94,53,97][i]}px;top:${[64,64,105,105,155,155][i]}px"></button>`).join('')}</div><div><b>Vista frontal</b><p>Toque no local que usou. Direita e esquerda são as do seu corpo.</p><p>● Já registrado<br>○ Sem registro</p><strong>${esc(el.site.value)}</strong></div>`;
 box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{el.site.value=sites15[i];el.site.onchange()});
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
 <form id="photoForm"><label>Data da foto<input name="date" type="date" required max="${day15()}" value="${day15()}"></label>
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
   await db15('add',{id,owner:owner15,date:f.elements.date.value,time:Date.now(),file:chosen})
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
 const timeline=items.map((x,i)=>'<button type="button" data-photo="'+i+'"><img loading="lazy" alt="" src="'+images[i]+'"><b>'+esc(date14(x.date))+'</b><small>'+short(i)+'</small></button>').reverse().join('')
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
  <p>Arraste para comparar. No Feed as fotos aparecem lado a lado.</p>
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

