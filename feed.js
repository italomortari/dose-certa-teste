const social17=(()=>{
const topics=['Rotina','Movimento','Receitas','Evolução'],root=()=>byId('tab-feed'),who=()=>member?.id||'guest',can=()=>entitled()||isBusiness()&&paid()&&member.verified;
let filter126='',data,owner='',view='Tudo',seq=0,expanded='',busy=false,notice='';
const key=()=> 'dc17.'+owner,ownPic=x=>/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(x||'')?x:'';
const icons={heart:'M12 21 3 12A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 9 7Z',chat:'M21 11a9 9 0 0 1-12 9l-6 1 1-6a9 9 0 1 1 17-4Z',save:'M6 3h12v18l-6-4-6 4Z',bell:'M4 17h16l-2-3V9A6 6 0 0 0 6 9v5ZM10 21h4',user:'M4 21a8 7 0 0 1 16 0M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0',refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
function local(p){
 const state=stored(key())||{profile:{name:'Participante',bio:'',pic:''},posts:topics.slice(0,3).flatMap(topic=>readList('dc15.posts.'+topic+'.'+owner).map(x=>({...x,topic}))),blocked:[],alerts:[],links:{}};
 const editorial={id:'capi',name:'Dose Certa',handle:'team',topic:'Rotina',body:'Qual pequena mudança facilitou sua semana? Compartilhe uma ideia que outras pessoas possam experimentar na rotina.',approved:true,team:true};
 const find=()=>state.posts.find(x=>x.id===p.target);
 if(p.op==='unpin')state.profile.highlight=null;
 if(p.op==='profile')state.profile={...p,approved:true};
 if(p.op==='post')state.posts.unshift({...p,id:crypto.randomUUID(),own:true,approved:true,created:new Date().toISOString(),parent:p.target,root:find()?.root||p.target});
 if(p.op==='delete'){
  const gone=new Set([p.target]);for(const x of [...state.posts].reverse())if(gone.has(x.parent))gone.add(x.id);
  state.posts=state.posts.filter(x=>!gone.has(x.id))
 }
 if(p.op==='block'){state.blocked=['team'];state.links.followteam=false}
 if(p.op==='unblock')state.blocked=[];
 if(['like','follow','save','report'].includes(p.op))state.links[p.op+p.target]=p.on;
 if(p.op!=='read')persist(key(),state);
 const posts=[...state.posts,editorial].filter(x=>!state.links['report'+x.id]&&!(x.team&&state.blocked.length)).map(x=>({...x,name:x.anon?'Anônimo':x.team?x.name:state.profile.name,avatar:x.anon||x.team?'':state.profile.pic,bio:x.anon||x.team?'':state.profile.bio,liked:state.links['like'+x.id],likes:+!!state.links['like'+x.id],saved:state.links['save'+x.id],following:x.team&&state.links.followteam}));
 for(const x of posts)if(!x.team&&!x.anon){x.handle='self';x.own=true}
 if(p.author==='self'){
  const items=posts.filter(x=>!x.team&&!x.anon&&x.approved&&!x.parent);
  const ids=new Set(items.slice(p.page*12,p.page*12+12).map(x=>x.id));
  return {...state,author:{...state.profile,own:true,handle:'self',count:items.length},posts:posts.filter(x=>ids.has(x.id)||ids.has(x.root))}
 }
 return {...state,posts}
}
let section5='Para você'
const sections5=['Para você','Seguindo','Explorar','Pessoas']
const nav5=()=>'<div class="tabs17 nav5">'+sections5.map((name,i)=>btn('section5'+i,name,name,(searchMode?'Pessoas':section5)===name)).join('')+'</div>'
const muted5=()=>stored(key()+'.muted')||{}
const draftKey5=()=>key()+'.draft'
function images5(x){return [x?.pic,...(x?.gallery129||[])].map(ownPic).filter(Boolean)}
function carousel5(x){
 if(x?.media13)return '<div class="loading13" role="status">Carregando foto…</div>'
 const list=images5(x)
 if(!list.length)return ''
 if(list.length===1)return '<img loading="lazy" decoding="async" class="photo17" alt="Foto da publicação" src="'+list[0]+'">'
 return '<div class="album5"><div class="slide5" tabindex="0" aria-label="Fotos da publicação">'+list.map((src,i)=>'<img loading="lazy" decoding="async" alt="Foto '+(i+1)+' de '+list.length+'" src="'+src+'">').join('')+'</div><div class="line17">'+btn('prev5','Foto anterior','‹')+'<small>1 / '+list.length+'</small>'+btn('next5','Próxima foto','›')+'</div></div>'
}
function albums5(parent){
 parent.querySelectorAll('.slide5').forEach(s=>{
  const count=s.parentElement.querySelector('small')
  s.onscroll=()=>count.textContent=(Math.round(s.scrollLeft/s.clientWidth)+1)+' / '+s.children.length
  s.parentElement.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>s.scrollBy({left:(i?1:-1)*s.clientWidth,behavior:'smooth'}))
 })
}
function manage5(){
 const pending=data.requests129||[],muted=Object.entries(muted5())
 const d=sheet('Conexões','<h3>Solicitações para seguir</h3><div id="req5"></div><h3>Silenciados neste aparelho</h3><div id="mute5"></div>')
 function action(container,name,actions){
  const row=document.createElement('div');row.className='conn5';row.textContent=name;container.append(row)
  for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;b.onclick=fn;row.append(b)}
 }
 if(!pending.length)byId('req5').textContent='Nenhuma solicitação pendente.'
 for(const u of pending)action(byId('req5'),u.name+(u.username?' @'+u.username:''),['accept','reject'].map((mode129,i)=>[i?'Recusar':'Aceitar',()=>{d.close();send({op:'pin111',target:u.handle,mode129})}]))
 if(!muted.length)byId('mute5').textContent='Nenhum perfil silenciado.'
 for(const [id,name] of muted)action(byId('mute5'),name,[['Voltar a ver',()=>{const m=muted5();delete m[id];persist(key()+'.muted',m);d.close();draw()}]])
}
async function visitor5(){
 const d=sheet('Como visitante','<p>Carregando perfil público…</p>')
 try{
  const res=await api('feedPublic',{payload:{op:'read',author:data.author.handle}})
  if(!d.open)return
  const u=res.author
  d.querySelector('p').outerHTML='<section class="public110">'+(ownPic(u.cover)?'<img class="cover126" src="'+u.cover+'" alt="Capa">':'')+(ownPic(u.pic)?'<img class="avatar17" src="'+u.pic+'" alt="Perfil">':'')+'<b>'+esc(u.name)+'</b>'+tag111(u)+(u.locked129?'<p>Conta privada · somente seguidores aprovados.</p>':'<p>'+esc(u.bio)+'</p>'+progress111(u.showcase)+(u.highlight?'<p>'+esc(u.highlight.title)+' · '+Number(u.highlight.pct)+'%</p><p>'+esc(u.highlight.story)+'</p>':'')+res.posts.filter(x=>!x.parent).map(x=>'<article class="post17"><p>'+esc(x.body)+'</p>'+carousel5(x)+'</article>').join(''))+'</section>'
  albums5(d)
 }catch{if(d.open)d.querySelector('p').textContent='Não foi possível consultar o perfil público.'}
}


let pending24;
function draft24(body,pic){
 if(!entitled())return;
 switchTab('feed');
 pending24={body,pic,topic:'Evolução',anon:false,uid:who(),ticket:seq}
}
let photos=false,searchMode=false,term='',results=[],offset=0,more=false;
const tag111=u=>u.username?'<small class="tag111">@'+esc(u.username)+'</small>':'';
function peoplePage(){
 return nav5()+'<section class="public110"><h2>Pesquisar pessoas</h2><form id="find111"><input type="search" placeholder="Nome ou @usuário" aria-label="Nome ou usuário" maxlength="33" required value="'+esc(term)+'"><button class="dc-button">Buscar</button></form><div id="status17" role="status"></div>'+
 results.map((u,i)=>'<button type="button" class="row111" data-do="person111" data-i="'+i+'"><span class="avatar17">'+(ownPic(u.pic)?'<img alt="" src="'+u.pic+'">':esc(u.name[0]))+'</span><span>'+esc(u.name)+tag111(u)+'</span></button>').join('')+
 (offset?btn('before111','Anterior','← Anterior'):'')+(more?btn('after111','Próxima','Próxima →'):'')+'</section>'
}
async function find111(n){
 const input=byId('find111').querySelector('input'),status=byId('status17')
 term=input.value.trim().replace(/^@/,'')
 const ticket=++seq
 if(term.length<2){results=[];more=false;offset=0;draw();byId('status17').textContent='Digite pelo menos duas letras.';return}
 status.textContent='Buscando…'
 try{
  const res=await api(member?'feed':'feedPublic',{payload:{op:'read',search:term,page:n}})
  if(ticket!==seq||!status.isConnected)return
  results=res.people.slice(0,12);more=res.people.length>12;offset=n;draw()
  if(!results.length)byId('status17').textContent='Nenhum perfil encontrado.'
 }catch{status.textContent='Não foi possível pesquisar. Tente novamente.'}
}
function progress111(v){
 if(!v)return ''
 return (v.badges.length?'<div class="badges111">'+v.badges.map(n=>'<span>★ '+n+(n===1?' dia':' dias')+'</span>').join('')+'</div><small>Dias com registros · informado pelo perfil</small>':'')+
 (v.stats.length?'<div class="summary111"><strong>Minha evolução</strong>'+v.stats.map(({key,delta})=>'<div><span>'+esc(bioFields[key][0])+'</span><b>'+(delta>0?'+':'')+delta.toLocaleString('pt-BR')+' '+(bioFields[key][1]==='%'?'p.p.':bioFields[key][1])+'</b></div>').join('')+'<small>Variação entre exames · atualizada pelo perfil</small></div>':'')
}
function extras111(f,u){
 const name=f.elements.nick.closest('label')
 name.insertAdjacentHTML('afterend','<label>@usuário<input name="username" autocomplete="off" autocapitalize="none" maxlength="25" placeholder="Ex. ana_silva" value="'+esc(u.username||'')+'"></label><small>De 3 a 24 caracteres. Comece com uma letra. Use letras sem acento, números ou _.</small>')
 const v=u.showcase||{badges:[],stats:[]},days=new Set([...trackLog().map(x=>x.at.slice(0,10)),...getDiaryEntries().map(x=>x.date)]).size
 const exams=trackLog().filter(x=>x.kind==='bio'),first=exams[0],last=exams.at(-1)
 const shared=first&&first.at.slice(0,10)!==last.at.slice(0,10)?['weight','fat','muscleKg','lean','fatKg','waist','abdomen','bmi'].filter(k=>[first,last].every(x=>x[k]!=null&&x[k]!==''&&Number.isFinite(+x[k]))).map(key=>({key,delta:Math.round((last[key]-first[key])*100)/100})):[]
 const box=document.createElement('div');box.className='pinEdit110'
 const fmt=x=>x.at.slice(0,10).split('-').reverse().join('/')
 box.innerHTML='<strong>Medalhas públicas</strong><p>Escolha os marcos de dias registrados no Diário.</p>'+
 [1,3,7,30].map(n=>'<label><input type="checkbox" name="medal" value="'+n+'" '+(v.badges.includes(n)?'checked':days<n?'disabled':'')+'> ★ '+n+(n===1?' dia':' dias')+'</label>').join('')+
 '<br><strong>Resumo da bioimpedância</strong><p>Desmarque as medidas e medalhas e salve para retirá-las do perfil. Compartilhe até 3 variações. Os valores originais, as datas e os exames ficam fora do perfil. A cópia só muda ao atualizar e salvar.</p>'+
 (shared.length?'<p>'+fmt(first)+' → '+fmt(last)+'</p><button type="button" class="refresh111">Usar estes exames</button>':'<p>Registre dois exames em dias diferentes com medidas em comum para calcular a variação.</p>')+
 '<div class="choices111"></div><h3>Prévia pública</h3><div class="preview111"></div>'
 f.querySelector('.pinEdit110').after(box)
 let pool
 const selected=()=>({badges:[...box.querySelectorAll('[name=medal]:checked')].map(x=>+x.value),stats:[...box.querySelectorAll('[name=stat]:checked')].map(x=>pool[x.value])})
 function preview(){
  const val=selected()
  box.querySelectorAll('[name=stat]').forEach(x=>x.disabled=!x.checked&&val.stats.length>=3)
  box.querySelector('.preview111').innerHTML=progress111(val)||'Nenhuma medida ou medalha selecionada.'
 }
 function fill(list,keep){
  pool=list
  box.querySelector('.choices111').innerHTML=list.map(({key,delta},i)=>'<label><input type="checkbox" name="stat" value="'+i+'" '+(keep?'checked':'')+'> '+esc(fieldTitle(key))+' · '+(delta>0?'+':'')+delta.toLocaleString('pt-BR')+(key==='fat'?' p.p.':'')+'</label>').join('')
  preview()
 }
 box.onchange=preview
 if(shared.length)box.querySelector('.refresh111').onclick=()=>fill(shared,false)
 fill(v.stats.length?v.stats:shared,!!v.stats.length)
 return selected
}
function cards111(a){
 const items=data.posts.filter(x=>!x.parent&&!x.anon&&x.approved&&x.handle===a.handle)
 if(!items.length)return '<p class="empty17">Nenhuma publicação nesta página.</p>'
 if(!photos)return items.map(x=>card(x)).join('')
 return '<div class="grid111">'+items.filter(x=>ownPic(x.pic)).map(x=>'<button type="button" data-do="photo111" data-i="'+index126.get(x)+'"><img alt="Abrir foto da publicação" src="'+x.pic+'"></button>').join('')+'</div>'
}


let author='',page=0,fromProfile=false,launch=null,editing=false,scrollBack=0;
function mine(edit){
 if(!member)return openAccountModal('login')
 launch={edit};switchTab('feed')
}
function visit(key,n=0){
 if(!author)scrollBack=window.scrollY
 if(author!==key)photos=false;author=key;page=n;expanded='';data=null
 window.scrollTo(0,0);send()
}
function authorPage(){
 const a=data.author
 const back=btn('back110','Voltar','← '+(fromProfile?'Meu perfil':searchMode?'Pessoas':'Feed'))
 if(!a||data.unavailable)return back+'<p class="empty17">Perfil indisponível.</p><div id="status17"></div>'
 const pin=a.highlight
 const avatar=ownPic(a.pic)?'<img src="'+a.pic+'" alt="">':esc(a.name.slice(0,1))
 const actions=a.own?(can()||a.showcase?.stats.length||a.showcase?.badges.length?btn('edit110','Editar perfil','Editar perfil'):''):btn('follow110','Seguir perfil',a.following?'Seguindo':a.requested129?'Cancelar solicitação':a.private129?'Solicitar':'+ Seguir',a.following)
 return `<div class="line17 head17">${back}${btn('refresh','Atualizar',icon('refresh'))}</div>
 <section class="public110">${ownPic(a.cover)?'<img class="cover126" alt="Capa do perfil" src="'+a.cover+'">'+(a.own?btn('noCover126','Remover capa','Remover capa'):''):''}<div class="line17"><div class="portrait110">${avatar}</div><div><h2>${esc(a.name)}</h2>${tag111(a)}<small>${a.count} ${a.count===1?'publicação':'publicações'}</small></div>${actions}</div>
 ${a.own?btn('visitor5','Ver como visitante','Ver como visitante')+btn('connections5','Conexões','Solicitações · '+(data.requests129||[]).length):a.locked129?'<p>Conta privada · solicite acesso para ver as publicações.</p>':''}
 <div class="counts111"><button data-do="followers"><b>${a.followers||0}</b> ${a.followers===1?'seguidor':'seguidores'}</button><button data-do="follows"><b>${a.follows||0}</b> seguindo</button></div>
 ${a.bio?'<p>'+esc(a.bio)+'</p>':a.own?'<p>Adicione uma bio para se apresentar à comunidade.</p>':''}
 ${progress111(a.showcase)}
 ${pin?`<div class="pin110"><small>OBJETIVO EM DESTAQUE</small>
 <div class="line17"><strong>${esc(pin.title)}</strong><b>${Number(pin.pct)}%</b></div>
 <progress max="100" value="${Number(pin.pct)}" aria-label="Progresso do objetivo"></progress>
 ${pin.story?'<h3>O que fiz para chegar até aqui</h3><p>'+esc(pin.story)+'</p>':''}
 ${a.own?btn('unpin','Remover destaque','Remover destaque'):''}</div>`:''}</section>
 <div id="status17" role="status">${esc(notice)}</div>
 <div class="line17 section110"><h3>Publicações</h3>${a.own&&can()?btn('new','Publicar','＋ Publicar'):''}</div>
 ${a.own?'<small>Aqui aparecem seus posts com nome. Em Editar perfil, escolha uma capa e ajuste a privacidade.</small>':''}
 <div class="tabs17">${btn('list111','Publicações','Lista',!photos)}${btn('photos111','Grade de fotos','Fotos · '+(a.photos||0),photos)}</div>
 ${cards111(a)}
 <div class="line17">${page?btn('prev110','Mais recentes','← Mais recentes'):''}${(page+1)*12<(photos?a.photos:a.count)?btn('next110','Mais antigas','Mais antigas →'):''}</div><div id="editor17"></div>`
}
function pinEditor(f,u){
 const a=f.elements, pin=u.highlight,goals=journey23.publicGoals()
 const box=document.createElement('div');box.className='pinEdit110'
 box.innerHTML=`<label><input type="checkbox" name="pinEnabled" ${pin?'checked':''}> Fixar progresso na bio</label>
 <fieldset><p>Esta é uma cópia pública. Ela só muda quando você atualizar e salvar o perfil.</p>
 ${goals.length?'<label>Copiar da Minha Jornada<select name="goal"><option value="">Preencher manualmente</option>'+goals.map((g,i)=>'<option value="'+i+'">'+esc(g.title)+' · '+g.pct+'%</option>').join('')+'</select></label>':''}
 <label>Objetivo público<input name="pinTitle" maxlength="70" minlength="2" required placeholder="Ex. Caminhar 20 dias" value="${esc(pin?.title)}"></label>
 <label>Progresso (%)<input name="pct" type="number" min="0" max="100" step="1" required value="${pin?.pct??0}"></label>
 <label>O que fiz para chegar até aqui<textarea name="story" maxlength="240" rows="3" placeholder="Conte o que funcionou para você">${esc(pin?.story)}</textarea></label></fieldset>`
 f.querySelector('output').after(box)
 const fields=box.querySelector('fieldset')
 a.pinEnabled.onchange=()=>{fields.disabled=fields.hidden=!a.pinEnabled.checked}
 a.pinEnabled.onchange()
 if(a.goal)a.goal.onchange=()=>{const item=goals[a.goal.value];if(item){a.pinTitle.value=item.title.slice(0,70);a.pct.value=item.pct}}
}

let timeline13=0,recent13,expiry13
function clear13(){clearTimeout(expiry13);recent13=null}
function page13(n){
 timeline13=n;expanded='';data=null
 window.scrollTo(0,0);return send()
}
function paging13(){
 if(!remote||(!timeline13&&!data.more13))return ''
 return '<nav class="pages13" aria-label="Páginas da comunidade">'+(timeline13?btn('prev13','Página anterior','Anterior'):'')+'<span>Página '+(timeline13+1)+'</span>'+(data.more13?btn('next13','Próxima página','Próxima'):'')+'</nav>'
}
// Only the default timeline is reused briefly. Never persist posts or profile views.
function read13(p){
 const action=member?'feed':'feedPublic'
 if(author||p.op!=='read'||p.page||p.find126||p.topic13||p.saved13||p.following13){
  clear13()
  return api(action,{payload:p})
 }
 if(!recent13||recent13.owner!==who()||recent13.until<=Date.now()){
  clear13()
  const entry=recent13={owner:who(),until:Date.now()+15000}
  entry.preview=api(action,{payload:p}).catch(e=>{if(entry===recent13)clear13();throw e})
  expiry13=setTimeout(clear13,15000)
 }
 return recent13.full||recent13.preview
}
async function photos13(batch,p,ticket){
 const valid=()=>ticket===seq&&data===batch&&owner===who()
 const entry=recent13
 try{
  const request=api(member?'feed':'feedPublic',{payload:{...p,photos:true}})
  if(entry)entry.full=request
  const full=await request
  if(!valid())return
  const lookup=new Map(full.posts.map(x=>[x.id,x]))
  if(batch.posts.some(x=>!lookup.has(x.id)||lookup.get(x.id).edited129!==x.edited129)){
   clear13()
   const dialog=root().querySelector('dialog[open]')
   if(dialog){
    // A concurrent edit or deletion must never discard an open composition.
    root().querySelectorAll('.post17').forEach(el=>el.remove())
    dialog.addEventListener('close',()=>{if(valid()){data=full;draw()}},{once:true})
   }else{data=full;draw()}
   return
  }
  for(const x of batch.posts){
   if(!x.media13)continue
   const item=lookup.get(x.id)
   x.pic=item.pic;x.gallery129=item.gallery129;x.media13=false
   const article=root().querySelector('article[data-index="'+index126.get(x)+'"]')
   if(!article)continue
   const slot=article.querySelector('.loading13')
   if(slot){slot.insertAdjacentHTML('afterend',carousel5(x));slot.remove();albums5(article)}
   if(x.own&&!x.parent&&ownPic(x.pic)&&!x.anon&&x.approved&&can()&&x.audience==='public')
    article.querySelector('.actions17')?.insertAdjacentHTML('beforeend',btn('cover126','Usar foto como capa','Usar como capa'))
  }
 }catch{
  if(entry&&entry===recent13)clear13()
  if(valid())root().querySelectorAll('.loading13').forEach(el=>el.innerHTML=btn('retry13','Recarregar fotos','Recarregar fotos'))
 }
}

let openAlerts123=false;
function enter(tab){
 if(owner!==who())clear13()
 timeline13=0
 filter126='';section5='Para você'
 openAlerts123=false;
 searchMode=photos=more=false;term='';results=[];offset=0;fromProfile=!!launch;editing=!!launch?.edit;launch=null;author=fromProfile?'self':'';page=0;scrollBack=0;

 pending24=null;
 seq++;busy=false;owner=who();data=null;root().replaceChildren();view='Tudo';expanded='';notice='';
 if(tab==='feed')send()
}
function sync(){if(recent13&&recent13.owner!==who())clear13();if(activeTab==='feed'&&owner!==who())enter('feed')}
function guard(op){if(["like","save","follow"].includes(op)){if(member)return true;openAccountModal("login",false);return false}if(can())return true;openProModal(isBusiness());return false}
async function send(p={op:'read'}){
 if(busy)return;
 if(p.op!=='read'&&!['block','unblock','report','delete','unpin','hide111'].includes(p.op)&&!guard(p.op))return;
 if(!member&&p.op!=='read')return openAccountModal('login',false);
 const ticket=++seq;busy=true;
 if(!data)root().innerHTML='<div class="loading13" role="status">Carregando comunidade…</div>';
 try{
 if(author)p={...p,author,page,photos};
 else if(filter126&&member&&!(p.op==='post'&&!p.target))p.find126=filter126
 const anchor=p.target&&data?.posts.findIndex(x=>x.id===p.target)
 const top126=anchor>=0?root().querySelector('article[data-index="'+anchor+'"]')?.getBoundingClientRect().top:null
 const extra=p.extra||[];delete p.extra
 if(remote&&extra.length){
  const batch129=crypto.randomUUID()
  for(let i=0;i<extra.length;i++){
   if(ticket!==seq||owner!==who())return
   const label=p.op==='profile'?'Capa':'Foto '+(i+2)
   const status=root().querySelector('dialog[open] form [role=alert]')
   if(status)status.textContent='Verificando · '+label
   const result=await api('feed',{payload:{op:'post',topic:'Rotina',body:'Foto',pic:extra[i],mode129:'stage',batch129,slot129:i+1}}).catch(e=>{throw Error(label+' · '+e.message)})
   if(!result.staged)throw Error('Não foi possível preparar a imagem.')
  }
  if(ticket!==seq||owner!==who())return
  p.batch129=batch129;p.size129=extra.length
 }else if(!remote&&extra.length){if(p.op==='profile')p.banner129=extra[0];else p.gallery129=extra}

 if(extra.length){
  const status=root().querySelector('dialog[open] form [role=alert]')
  if(status)status.textContent=p.op==='profile'?'Verificando perfil…':'Verificando texto e primeira foto…'
 }
 if(remote&&!author){
  if(p.op==='post'&&!p.target){timeline13=0;section5='Para você';view='Tudo';filter126=''}
  p.page=timeline13
  if(p.op==='read')p.photos=false
  if(member){
   if(topics.includes(view))p.topic13=view
   if(view==='Salvos')p.saved13=true
   if(section5==='Seguindo')p.following13=true
  }
 }
 const next=remote?await read13(p):local(p);
 if(ticket!==seq||owner!==who())return;
 if(p.op==='profile'&&member&&next.profile){
  const {name,bio,pic}=next.profile;member.social={nickname:name,avatar:pic,bio};paintAccount()
 }
 data=next;window.hub123?.feed(data.alerts||[]);notice=remote&&['post','profile'].includes(p.op)?(p.op==='profile'?'Perfil aprovado e atualizado.':'Publicado após verificação automática.'):p.op==='report'?(remote?'Denúncia enviada.':'Ocultado apenas neste aparelho.'):p.op==='profile'?'Perfil atualizado.':p.op==='post'?'Publicado neste aparelho.':'';
 if(p.clearDraft5)localStorage.removeItem(draftKey5())
 if(p.edit129)notice='Publicação atualizada.'
 if(p.mode126==='cover')notice=p.on?'Capa atualizada. Confira seu perfil.':'Capa removida.'
 if(p.op==='pin111'&&author&&page&&p.on){busy=false;page=0;window.scrollTo(0,0);return send()}
 if(p.op==='post'&&!p.target){section5='Para você';filter126='';view='Tudo';if(author){page=0;photos=false;if(p.anon)author='';busy=false;return send()}}
 draw()
 if(remote&&!author&&p.op==='read'&&next.posts.some(x=>x.media13))photos13(next,p,ticket)
 if(top126!=null&&['post','save','like'].includes(p.op)){
  const idx=data.posts.findIndex(x=>x.id===p.target),el=root().querySelector('article[data-index="'+idx+'"]')
  if(el)window.scrollBy({top:el.getBoundingClientRect().top-top126,behavior:'instant'})
 }
 if(openAlerts123){
  const h=openAlerts123;openAlerts123=false
  if(h===true)alerts()
  else if(data.alerts.some(x=>x.handle===h&&notify89.allow(x.type))){
   if(data.alerts.filter(x=>notify89.allow(x.type)).every(x=>x.handle===h)){persist(key()+'.seen',data.alerts[0].at);window.hub123?.paint()}
   busy=false;return visit(h)
  }
 }
 if(editing&&data.author?.own&&can()){editing=false;editor('profile')}
 if(pending24?.ticket===ticket&&pending24.uid===who()&&entitled()){
  const draft=pending24;pending24=null;editor('new',draft)
 }
 }catch(e){
 if(pending24?.ticket===ticket)pending24=null;
 if(ticket!==seq)return;
 if(['post','profile'].includes(p.op))return e.message||'Não foi possível verificar agora. Tente novamente.';
 const el=byId('status17')||root();el.textContent=!navigator.onLine?'Sem conexão. O Feed precisa de internet. Seu Diário local continua disponível conforme o plano. ':'Não foi possível concluir. Confira a conexão ou o espaço disponível. ';
 const retry=document.createElement('button');retry.textContent='Recarregar';retry.onclick=()=>send();el.append(retry)
 }finally{if(ticket===seq)busy=false}
}
const btn=(a,label,text,active=false)=>`<button type="button" data-do="${a}" aria-label="${label}" aria-pressed="${!!active}">${text}</button>`;
function rich112(x){
 const tags=x.mentions||{}
 return esc(x.body).replace(/@([a-z][a-z0-9_]{2,23})/gi,(full,id)=>{
  const h=tags[id.toLowerCase()]
  return typeof h==='string'?'<button type="button" data-do="tag112" data-key="'+esc(h)+'">'+full+'</button>':full
 })
}
function comments112(x){
 const rows=data.posts.filter(r=>r.root===x.id).reverse()
 const byParent=new Map()
 for(const r of rows){if(!byParent.has(r.parent))byParent.set(r.parent,[]);byParent.get(r.parent).push(r)}
 let html='<section class="thread17"><div class="line17"><strong>Comentários · '+rows.length+'</strong>'+btn('reply','Comentar','＋ Comentar')+'</div>'
 if(!rows.length)html+='<p>Seja a primeira pessoa a comentar.</p>'
 for(const r of byParent.get(x.id)||[]){
  html+=card(r,true)
  const stack=[...(byParent.get(r.id)||[])].reverse()
  if(!stack.length)continue
  let replies='',n=0,open=false
  while(stack.length&&n<rows.length){
   const item=stack.pop(),p=post126.get(item.parent)
   n++;if(item.own)open=true
   replies+='<small>Em resposta a '+esc(p?.name||'participante')+'</small>'+card(item,true)
   stack.push(...(byParent.get(item.id)||[]).slice().reverse())
  }
  html+='<details class="replies112" '+(open?'open':'')+'><summary>'+n+(n===1?' resposta':' respostas')+'</summary>'+replies+'</details>'
 }
 return html+'</section>'
}
async function list112(relation){
 if(!member)return openAccountModal('login',false)
 const person=data.author.handle,d=sheet(relation==='followers'?'Seguidores':'Seguindo','<div class="list112"></div>'),box=d.querySelector('.list112')
 async function show(n){
  box.textContent='Carregando…'
  try{
   const {people}=await api('feed',{payload:{op:'read',person,relation,page:n}})
   if(!d.open||owner!==who())return
   box.innerHTML=people.slice(0,12).map((u,i)=>'<button type="button" class="row111" data-person="'+i+'"><span class="avatar17">'+(ownPic(u.pic)?'<img alt="" src="'+u.pic+'">':esc(u.name[0]))+'</span><span>'+esc(u.name)+tag111(u)+'</span></button>').join('')||'<p>Nenhum perfil público disponível.</p>'
   box.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>{d.close();visit(people[b.dataset.person].handle)})
   if(relation==='followers'&&data.author.own)box.querySelectorAll('[data-person]').forEach((item,i)=>{
    const b=document.createElement('button');b.textContent='Remover seguidor'
    b.onclick=async()=>{if(await ask23('Remover este seguidor?')){d.close();send({op:'pin111',mode129:'remove',target:people[i].handle})}};item.after(b)
   })
   for(const ix of [n-1,n+1])if(ix>=0&&(ix<n||people.length>12)){
    const b=document.createElement('button');b.className='dc-button dc-secondary';b.textContent=ix<n?'Anterior':'Próxima';b.onclick=()=>show(ix);box.append(b)
   }
   d.scrollTop=0
  }catch{box.textContent='Não foi possível carregar a lista.'}
 }
 show(0)
}
function suggest112(field,x){
 const list=document.createElement('div');list.className='list112';list.setAttribute('aria-live','polite')
 field.closest('label').after(list)
 field.placeholder='Escreva aqui. Digite @ e duas letras para buscar alguém.'
 if(x){
  const quote=document.createElement('p');quote.className='quote112'
  quote.textContent='Respondendo a '+x.name+' · '+x.body.slice(0,100)
  field.closest('label').before(quote)
 }
 let timer
 field.addEventListener('input',()=>{
  clearTimeout(timer);list.replaceChildren()
  const before=field.value.slice(0,field.selectionStart),end=field.value.slice(field.selectionStart)
  const m=before.match(/(?:^|\s)@([a-z][a-z0-9_]{1,23})$/i)
  if(!m||!remote)return
  timer=setTimeout(async()=>{
   try{
    const {people}=await api('feed',{payload:{op:'read',search:m[1]}})
    if(!field.isConnected||before+end!==field.value)return
    for(const u of people.filter(p=>p.username).slice(0,5)){
     const b=document.createElement('button');b.type='button';b.className='row111';b.textContent='@'+u.username+' · '+u.name
     b.onclick=()=>{
      const prefix=before.slice(0,-m[1].length)+u.username+' '
      field.value=prefix+end;field.focus();field.setSelectionRange(prefix.length,prefix.length)
      field.dispatchEvent(new Event('input'))
     };list.append(b)
    }
   }catch{}
  },330)
 })
}
async function socialPush112(d){
 const b=d.querySelector('.push112'),status=d.querySelector('.socialStatus112'),uid=member?.id
 if(!uid||!('PushManager'in window)||!('Notification'in window)||!navigator.serviceWorker){status.textContent='Push indisponível neste navegador.';return}
 const call=(op,sub)=>{if(member?.id!==uid||!d.open)throw Error();return api('social112',{payload:{op,sub}})}
 try{
  const reg=await navigator.serviceWorker.getRegistration()
  if(!reg?.active)throw Error()
  let sub=await reg.pushManager.getSubscription()
  const info=await call('status',{endpoint:sub?.endpoint})
  const paint=()=>{
   b.textContent=info.on?'Desativar push social':'Ativar push social'
   status.textContent=info.on?'Ativo neste aparelho durante esta sessão.':'Receba avisos de interações e menções mesmo com o app fechado.'
   b.hidden=false
  }
  paint()
  b.onclick=async()=>{
   b.disabled=true
   try{
    if(!info.on){
     if(await Notification.requestPermission()!=='granted'){status.textContent='Permita notificações nas configurações do navegador e tente de novo.';return}
     sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:info.key})
    }
    const result=await call(info.on?'off':'on',sub.toJSON())
    info.on=result.on;paint()
   }catch{status.textContent='Não foi possível alterar o push. Confira a conexão e as permissões.'}
   finally{b.disabled=false}
  }
 }catch{status.textContent='Push indisponível. Reabra o app para tentar novamente.'}
}


function award12(text){
 const medals=new Map([['Primeiro passo',0],['Conhecendo meu corpo',5],['Construindo hábitos',6],['Consistência',11],['Persistência',14],['Minha evolução',4],['Organização',8],['Movimento',3],['Jornada completa',13]])
 const match=/^Conquistei a medalha ([^!\n]{1,50}) no Dose Certa!(?:\s|$)/.exec(text||'')
 if(!match||!medals.has(match[1]))return ''
 const i=medals.get(match[1])
 return '<figure class="award12"><i aria-label="King comemorando" role="img" class="king129" data-sheet="'+Math.floor(i/4)+'" style="--x:'+i%2*100+'%;--y:'+Math.floor(i/2)%2*100+'%"></i><b>'+esc(match[1])+'</b></figure>'
}
function card(x,reply=false){
 const clickable=!x.anon&&x.handle&&!x.team
 const count=counts126.get(x.id)||0;
 return `<article class="${reply?'reply17':'post17'}" data-index="${index126.get(x)}"><div class="line17">${clickable?'<button type="button" data-do="visit110" aria-label="Ver perfil de '+esc(x.name)+'" class="by110">':''}<span class="avatar17">${x.team?'<img src="./v21-king.webp" alt="">':ownPic(x.avatar)?'<img src="'+x.avatar+'" alt="">':esc(x.name.slice(0,1).toUpperCase())}</span>
 <span class="identity17"><b>${esc(x.name)}${x.badge?' · ✓ '+esc(x.badge):''}</b>${x.anon?'':tag111(x)}<small>${!x.approved?'Somente você · ':''}${x.team?'Equipe':new Date(x.created).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})} · ${esc(x.topic)}</small></span>${clickable?'</button>':''}
 ${!x.own&&x.handle?btn('follow','Seguir perfil',x.following?'Seguindo':'+ Seguir',x.following):''}</div>

 ${!reply&&author&&x.pinned?'<small class="tag111">★ Fixada</small>':''}
 ${!reply?'<small class="scope126">'+(x.private129||x.audience==='followers'?'Só seguidores':'Pública')+'</small>':''}
 <p>${rich112(x)}</p>${!reply?award12(x.body):''}${carousel5(x)}
 ${remote&&x.own&&!x.approved&&!reply?btn("review","Revisar e publicar","Revisar e publicar"):""}
 <div class="line17 actions17">${btn('like','Curtir',icon('heart')+x.likes,x.liked)}
 ${reply?btn('reply','Responder','Responder'):btn('comments','Comentários',icon('chat')+count,expanded===x.id)}
 ${!reply?btn('save','Salvar',icon('save'),x.saved):''}
 ${remote&&x.own&&x.approved&&!reply?btn('edit5','Editar publicação','Editar'):''} ${x.own?btn('delete','Excluir','Excluir'):btn('more','Opções','•••')}</div>
 ${!reply&&x.own&&!x.anon&&x.approved&&can()?btn('pin111','Fixar ou desafixar',x.pinned?'Desafixar do perfil':'Fixar no perfil'):''}
 ${!reply&&x.own&&ownPic(x.pic)&&!x.anon&&x.approved&&can()&&x.audience==='public'?btn('cover126','Usar foto como capa','Usar como capa'):''}
 ${!reply&&expanded===x.id?comments112(x):''}</article>`
}
let index126=new Map(),post126=new Map(),counts126=new Map()
function draw(){
 index126=new Map();post126=new Map();counts126=new Map()
 data.posts.forEach((p,i)=>{index126.set(p,i);post126.set(p.id,p);if(p.root)counts126.set(p.root,1+(counts126.get(p.root)||0))})

 
 const muted=muted5(),filters=['Tudo',...topics,'Salvos'],posts=data.posts.filter(x=>!x.parent&&!muted[x.handle]&&(section5!=='Seguindo'||x.following)&&(member&&remote||!filter126||(x.topic+' '+x.body).toLocaleLowerCase().includes(filter126.toLocaleLowerCase()))&&(view==='Tudo'||view===x.topic||view==='Seguindo'&&x.following||view==='Salvos'&&x.saved));
 if(section5==='Para você'){
  const interests=new Set(data.posts.filter(x=>x.liked||x.saved).map(x=>x.topic))
  const score=x=>(Date.parse(x.created)||0)/36e5+(x.following?8:0)+(interests.has(x.topic)?4:0)+Math.min(6,Number(x.likes)||0)
  posts.sort((a,b)=>score(b)-score(a))
 }
 const days=entitled()?new Set([...trackLog().map(r=>r.at.slice(0,10)),...getDiaryEntries().map(r=>r.date)]).size:0;
 root().innerHTML=author?authorPage():searchMode?peoplePage():`<div class="line17 head17"><h2>Comunidade</h2>${btn('refresh','Atualizar',icon('refresh'))}${btn('profile','Meu perfil público',icon('user'))}</div>
 ${nav5()}
 <div class="conn5">${member?btn('connections5','Conexões','Conexões · '+(data.requests129||[]).length+' solicitações'):''}
 ${stored(draftKey5())?btn('draft5','Retomar rascunho','Retomar rascunho')+btn('discard5','Descartar','Descartar'):''}</div>
 <form ${section5==="Explorar"?"":"hidden"} id="find126"><input type="search" maxlength="80" aria-label="Buscar publicações" placeholder="${member?'Buscar texto ou assunto':'Buscar nesta página'}"  value="${esc(filter126)}"><button>Buscar</button>${filter126?'<button type="button" data-do="clear126">Limpar</button>':''}</form>
 <div class="compose17"><button data-do="new">＋　Compartilhar com a comunidade</button><small>${remote?!member?'Entre para curtir, seguir e salvar gratuitamente.':!can()?'Curta, siga e salve gratuitamente. Publicar e comentar exige PRO.':'Escolha quem pode ver antes de publicar. Filtro automático ativo.':'Modo local · só este perfil vê o que você publica aqui.'}</small></div>
 <div class="tabs17">${filters.map((g,i)=>btn('tab'+i,g,g,g===view)).join('')}</div>
 <div id="status17" role="status">${esc(notice)}</div>
 ${posts.map(x=>card(x)).join('')||'<div class="empty17">Nenhuma publicação aqui ainda.</div>'}
 ${entitled()?'<div class="streak16">★ '+days+' dia(s) de registro · '+[1,3,7,30].filter(x=>days>=x).length+'/4 conquistas<small>Somente você vê estes dados.</small></div>':''}
 ${paging13()}<div id="editor17"></div>`;
 if(byId('find126'))byId('find126').onsubmit=e=>{e.preventDefault();if(busy)return;filter126=e.target.querySelector('input').value.trim();view='Tudo';if(remote&&member)page13(0);else draw()}
 if(byId('find111'))byId('find111').onsubmit=e=>{e.preventDefault();find111(0)}
 albums5(root()); root().onclick=async e=>{
 const b=e.target.closest('button[data-do]');if(!b||busy)return;
 const op=b.dataset.do,x=data.posts[b.closest('article')?.dataset.index];
 if(op==='prev13'||op==='next13')return page13(Math.max(0,timeline13+(op==='next13'?1:-1)))
 if(op==='retry13'){clear13();return send()}
 if(x?.media13&&['review','edit5'].includes(op)){byId('status17').textContent='Aguarde a foto antes de editar.';return}
 if(op==='prev5'||op==='next5')return
 if(op.startsWith('section5')){
  const sel=sections5[+op.slice(-1)]
  searchMode=sel==='Pessoas';view='Tudo';filter126='';expanded=''
  if(searchMode)return draw()
  section5=sel;return page13(0)
 }
 if(op==='draft5'&&guard())return editor('new',stored(draftKey5()))
 if(op==='discard5'){if(await ask23('Descartar o rascunho?')){localStorage.removeItem(draftKey5());draw()}return}
 if(op==='edit5'&&guard())return editor('new',x)
 if(op==='connections5')return manage5()
 if(op==='visitor5')return visitor5()
 if(op==='clear126'){filter126='';return member?page13(0):draw()}
 if(op==='cover126'||op==='noCover126')return send({op:'pin111',mode126:'cover',target:x?.id,on:!!x})
 if(op==='followers'||op==='follows')return list112(op)
 if(op==='tag112')return visit(b.dataset.key)
 if(op==='people111'||op==='home111'){seq++;searchMode=op==='people111';if(searchMode)draw();else send();return}
 if(op==='person111')return visit(results[b.dataset.i].handle)
 if(op==='after111'||op==='before111')return find111(offset+(op==='after111'?1:-1))
 if(op==='pin111')return send({op,target:x.id,on:!x.pinned})
 if(op==='edit110'&&!can()&&data.author?.own){
  const priv=sheet('Editar perfil','<p>Você pode retirar as medidas e medalhas públicas mesmo sem acesso PRO.</p><button class="dc-button">Retirar medidas e medalhas</button>')
  priv.querySelector('.dc-button').onclick=()=>{priv.close();send({op:'hide111'})}
  return
 }
 if(op==='list111'||op==='photos111'){photos=op==='photos111';return visit(author)}
 if(op==='photo111'){
  const item=data.posts[b.dataset.i]
  return albums5(sheet('Publicação',carousel5(item)+'<p>'+esc(item.body)+'</p>'))
 }
 if(op==='back110'){
  if(searchMode){author='';photos=false;page=0;draw();find111(offset);return}
  if(fromProfile)return switchTab('menu')
  author='';page=0;expanded='';data=null;const ticket=seq+1
  send().then(()=>{if(seq===ticket)window.scrollTo(0,scrollBack)});return
 }
 if(op==='visit110'&&x?.handle&&!x.anon)return visit(x.handle)
 if(op==='profile')return member?visit('self'):openAccountModal('login')
 if(op==='edit110'&&guard())return editor('profile')
 if(op==='unpin')return send({op:'unpin'})
 if(op==='next110'||op==='prev110')return visit(author,Math.max(0,page+(op==='next110'?1:-1)))
 if(op==='follow110'&&guard('follow'))return send({op:'follow',target:data.author.handle,on:!data.author.following&&!data.author.requested129})
 if(op.startsWith('tab')){view=filters[+op.slice(3)];notice='';if(remote&&member&&!author)return page13(0);draw();return}
 if(op==='review')return editor('new',x);
 if(op==='refresh'){clear13();return send()}
 if(op==='comments'){
  const article=b.closest('article'),opening=expanded!==x.id
  root().querySelector('.thread17')?.remove()
  root().querySelectorAll('[data-do=comments]').forEach(el=>el.setAttribute('aria-pressed','false'))
  expanded=opening?x.id:''
  if(opening){b.setAttribute('aria-pressed','true');article.insertAdjacentHTML('beforeend',comments112(x));article.querySelector('[data-do=reply]')?.scrollIntoView({block:'nearest'})}
  return
 }
 if(op==='more')return options(x);
 if(op==='delete'){ask23('Excluir publicação e respostas?').then(ok=>{if(ok&&owner===who()&&can())send({op,target:x.id})});return}
 if(op==='alerts'&&member)return alerts();
 if(!guard(op))return;
 if(['new','profile','reply'].includes(op))return editor(op,x);
 if(op==='like'){
  const old=b.innerHTML,pressed=b.getAttribute('aria-pressed')
  b.setAttribute('aria-pressed',String(!x.liked));b.innerHTML=icon('heart')+(Number(x.likes||0)+(x.liked?-1:1))
  return send({op,target:x.id,on:!x.liked}).finally(()=>{if(b.isConnected){b.innerHTML=old;b.setAttribute('aria-pressed',pressed)}})
 }
 if(['save','follow'].includes(op))send({op,target:op==='follow'?x.handle:x.id,on:!x[{like:'liked',save:'saved',follow:'following'}[op]]});
 };
}
function sheet(title,html){
 const dialog=document.createElement('dialog');dialog.className='dc-sheet';dialog.setAttribute('aria-label',title);
 dialog.innerHTML='<div class="dc-card"><div class="dc-sheet-head"><h2>'+title+'</h2><button aria-label="Fechar">×</button></div>'+html+'</div>';
 byId('editor17').replaceChildren(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();dialog.showModal();return dialog
}
function options(x){
 if(!member)return openAccountModal('login',false);
 const d=sheet('Opções','<p>Denúncias ocultam a publicação. Bloquear também oculta outras publicações desse perfil.</p><button class="dc-button">Denunciar</button><button class="dc-button dc-secondary">Bloquear perfil</button>');
 if(x.handle&&!x.anon){
  const b=document.createElement('button');b.textContent='Silenciar no Feed deste aparelho'
  b.onclick=()=>{persist(key()+'.muted',{...muted5(),[x.handle]:x.name});d.close();draw()};d.querySelector('.dc-card').append(b)
 }
 d.querySelectorAll('.dc-button').forEach((b,i)=>b.onclick=async()=>{if(await ask23(b.textContent+'?')){d.close();send({op:i?'block':'report',target:x.id,on:true})}})
}
function alerts(){
 const d=sheet('Notificações',data.alerts.map((x,i)=>!notify89.allow(x.type)?'':'<button class="row111" type="button" data-alert="'+i+'" '+(!x.handle?'disabled':'')+'><span><b>'+esc(x.name||'Alguém')+'</b> '+({like:'curtiu sua publicação',follow:'começou a seguir você',reply:'respondeu a você',mention:'mencionou você'})[x.type]+'<small>'+new Date(x.at).toLocaleString('pt-BR')+'</small></span></button>').join('')||'<p>Sem novas interações. Atualize o Feed para conferir.</p>')
 d.querySelector('.dc-sheet-head').insertAdjacentHTML('afterend','<div class="quote112"><strong>Avisos da comunidade</strong><p class="socialStatus112" role="status">Verificando este aparelho…</p><button type="button" class="dc-button push112" hidden>Ativar push social</button></div>')
 socialPush112(d)
 d.querySelectorAll('[data-alert]').forEach(b=>b.onclick=()=>{const h=data.alerts[b.dataset.alert].handle;if(h){d.onclose=null;d.remove();visit(h)}})
 persist(key()+'.seen',data.alerts[0]?.at||new Date().toISOString());window.hub123?.paint();d.addEventListener('close',()=>{if(data&&activeTab==='feed')draw()},{once:true})
}
const pictogram=path=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg>';
const landscape=pictogram('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/>');
const pencil=pictogram('<path d="M5 16 17 4a2 2 0 0 1 3 3L8 19l-5 2zM15 6l3 3"/>');
function imagePicker(profile){
 return `<div class="pick22 ${profile?'portrait22':''}">
 <input hidden type="file" accept="image/png,image/jpeg,image/webp" aria-label="Selecionar foto">
 <button type="button" class="choose22"><span class="thumb22"><img hidden alt="Prévia da foto">${profile?icon('user'):landscape}</span>
 <span><b>${profile?'Escolher foto de perfil':'Adicionar foto'}</b><small>${profile?'Aparece ao lado do seu nome':'Opcional · JPG, PNG ou WebP até 12 MB'}</small></span><span class="plus22">+</span></button>
 <div class="tools22" hidden><button type="button" class="adjust22">${pencil} Ajustar</button><button type="button" class="swap22">Trocar</button><button type="button" class="remove22">Remover</button></div></div>`;
}
function cropEditor(d,profile,src,initial,done,cover=false){
 const pane=document.createElement('section'),card=d.firstElementChild,scroll=d.scrollTop;
 pane.className='dc-card crop22';
 pane.innerHTML=`<div class="dc-sheet-head"><h2>Ajustar foto</h2><button type="button" aria-label="Cancelar recorte">×</button></div>
 <p class="fine">${profile?"Perfil · 720 × 720 px (1:1). ":cover?"Capa · 1200 × 480 px (5:2). ":""}Arraste a foto e ajuste o zoom com dois dedos ou pela barra.</p>
 <div class="stage22"><canvas aria-label="Enquadramento. Use as setas para mover a foto." tabindex="0"></canvas></div>
 ${profile||cover?'':'<div class="ratios22">'+['Original','1:1','4:5','16:9'].map(x=>'<button type="button">'+x+'</button>').join('')+'</div>'}
 <label class="zoom22">Zoom <input aria-label="Zoom" type="range" min="1" max="4" step="0.01"><output></output></label>
 <div class="tools22"><button type="button" class="turn22">${pictogram('<path d="M21 11a9 9 0 1 1-3-6l3 3M21 2v6h-6"/>')} Girar</button><button type="button" class="reset22">Redefinir</button></div>
 <p role="alert"></p><button type="button" class="dc-button apply22">Usar foto</button><button type="button" class="exit22">Cancelar</button>`;
 card.hidden=true;d.append(pane);d.scrollTop=0;
 const q=s=>pane.querySelector(s),c=q('canvas'),bar=q('input'),buttons=[...pane.querySelectorAll('.ratios22 button')];
 const blank=()=>({rot:0,ratio:profile?1:0,z:1,x:0,y:0});
 let state=initial?{...initial}:blank(),points=new Map(),base;
 const clamp=(n,limit)=>Math.min(limit,Math.max(-limit,n));
 function render(){
  const {rot,ratio,z}=state,w=rot%2?src.height:src.width,h=rot%2?src.width:src.height;
  const r=cover?2.5:[w/h,1,.8,16/9][ratio],side=cover?1200:profile?720:900;
  c.width=Math.max(1,Math.round(side*Math.min(1,r)));c.height=Math.max(1,Math.round(side/Math.max(1,r)));
  c.style.width='min(100%, '+(r*36)+'dvh, '+(profile?270:390)+'px)';
  const k=Math.max(c.width/w,c.height/h)*z;
  state.x=clamp(state.x,Math.max(0,(w*k/c.width-1)/2));
  state.y=clamp(state.y,Math.max(0,(h*k/c.height-1)/2));
  const a=c.getContext('2d');a.fillStyle='#fff';a.fillRect(0,0,c.width,c.height);
  a.translate((.5+state.x)*c.width,(.5+state.y)*c.height);a.rotate(rot*Math.PI/2);
  a.drawImage(src,-src.width*k/2,-src.height*k/2,src.width*k,src.height*k);
  bar.value=z;q('output').value=Math.round(z*100)+'%';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(ratio===i)));
 }
 if(profile)c.style.borderRadius='50%';
 buttons.forEach((b,i)=>b.onclick=()=>{state={...blank(),rot:state.rot,ratio:i};render()});
 q('.turn22').onclick=()=>{state={...blank(),rot:(state.rot+1)%4,ratio:state.ratio};render()};
 q('.reset22').onclick=()=>{state=blank();render()};
 bar.oninput=()=>{const z=Number(bar.value);state.x*=z/state.z;state.y*=z/state.z;state.z=z;render()};
 function gesture(){
  const [a,b=a]=points.values(),box=c.getBoundingClientRect();
  return {x:((a.clientX+b.clientX)/2-box.left)/box.width-.5,y:((a.clientY+b.clientY)/2-box.top)/box.height-.5,len:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),prev:{...state}}
 }
 c.onpointerdown=e=>{if(points.size>=2)return;c.setPointerCapture(e.pointerId);points.set(e.pointerId,e);base=gesture()};
 c.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,e);const g=gesture(),p=base.prev;
  state.z=Math.min(4,Math.max(1,p.z*g.len/base.len));
  for(const axis of ['x','y'])state[axis]=g[axis]+(p[axis]-base[axis])*state.z/p.z;
  render()
 };
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(points.delete(e.pointerId)&&points.size)base=gesture()};
 c.onkeydown=e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();state.x+=e.key==='ArrowRight' ? .04:e.key==='ArrowLeft'?-.04:0;state.y+=e.key==='ArrowDown' ? .04:e.key==='ArrowUp'?-.04:0;render()}};
 function finish(result){
  d.removeEventListener('cancel',cancel);pane.remove();card.hidden=false;d.scrollTop=scroll;done(result,state);
 }
 function cancel(e){e.preventDefault();finish(null)}
 d.addEventListener('cancel',cancel);q('.dc-sheet-head button').onclick=q('.exit22').onclick=cancel;
 q('.apply22').onclick=()=>{
  const dest=document.createElement('canvas');
  for(const shrink of [1,.8,.6]){
   const scale=shrink;
   dest.width=Math.round(c.width*scale);dest.height=Math.round(c.height*scale);
   if(Math.min(dest.width,dest.height)<32)break;
   const ctx=dest.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,dest.width,dest.height);
   if(profile){ctx.beginPath();ctx.arc(dest.width/2,dest.height/2,dest.width/2,0,Math.PI*2);ctx.clip()}
   ctx.drawImage(c,0,0,dest.width,dest.height);
   for(const quality of (profile?[.88,.76,.6,.46]:[.8,.71,.6,.46])){
    const jpg=dest.toDataURL('image/jpeg',quality);
    if(jpg.length<(profile?40000:230000))return finish(jpg);
   }
  }
  q('[role=alert]').textContent='Escolha outro formato ou outra foto.';
 };
 render();q('.dc-sheet-head button').focus({preventScroll:true})
}
function editor(mode,x){
 const profile=mode==='profile',reply=mode==='reply',u=data.profile||{},isNew=mode==='new';
 const edit5=isNew&&x?.approved&&x?.own;
 const d=sheet(profile?'Editar perfil':edit5?'Editar publicação':reply?'Responder':'Nova publicação',`
 <form>${profile?imagePicker(true):''}${profile?`<label class="dc-accept"><input type="checkbox" name="private129" ${u.private129?"checked":""}>Conta privada</label><small>Novos seguidores precisam de aprovação. Os atuais continuam. Nome, @usuário e avatar permanecem visíveis. Ao reabrir a conta, posts públicos voltam a ser visíveis.</small><label>Nome público ou apelido<input name="nick" required minlength="2" maxlength="32" value="${esc(u.approved?u.name:'')}"></label><p class="fine">Seu nome público e sua foto aparecem no perfil e nas publicações identificadas. O nome do cadastro fica privado.</p><label>Biografia<textarea name="bio" placeholder="Conte um pouco sobre você" maxlength="160">${esc(u.bio)}</textarea></label>`:
 `${isNew?'<label>Assunto<select name="topic">'+topics.map(t=>'<option>'+t+'</option>').join('')+'</select></label>':''}
 <label>${reply?'Resposta':'Texto da publicação'}<textarea name="body" required maxlength="500" rows="4" placeholder="Compartilhe sua experiência…"></textarea></label>`}
 ${isNew?'<label>Quem pode ver?<select name="audience"><option value="public">Pública · qualquer pessoa</option><option value="followers">Somente seguidores</option></select></label><small>Qualquer pessoa que começar a seguir você poderá ver seus posts para seguidores. A restrição vale também para fotos e respostas.</small>':''}
 <output class="count22"></output>
 ${isNew?imagePicker(false):''}
 ${isNew&&entitled()?'<button id="progress17" type="button">＋ Incluir minha evolução</button><div id="preview17"></div>':''}
 ${profile?'':'<label class="dc-accept"><input type="checkbox" name="anon">Publicar como anônimo</label><small class="anon22">Seu nome fica oculto. Fotos e texto podem identificar você.</small>'}
 <p class="fine info22">${remote?reply?'A resposta segue a visibilidade da publicação.':'Fotos de evolução sem camisa ou de biquíni são permitidas. O filtro pode errar. Não publique nudez, pornografia ou drogas ilícitas.':'Visível apenas neste aparelho.'} Evite dados pessoais e orientações de dose.</p>
 <p role="alert"></p><button class="dc-button" type="submit">${remote?(profile?'Salvar perfil':reply?'Responder':edit5?'Salvar alterações':'Publicar'):profile?'Salvar perfil':'Publicar aqui'}</button></form>
 ${profile?data.blocked.map((_,i)=>'<button class="unblock17">Desbloquear perfil '+(i+1)+'</button>').join(''):''}`);
 const f=d.querySelector('form'),a=f.elements,err=f.querySelector('[role=alert]'),submit=f.querySelector('[type=submit]');
 d.querySelectorAll('.unblock17').forEach((b,i)=>b.onclick=()=>{d.close();send({op:'unblock',target:data.blocked[i]})});

 if(isNew&&x){a.audience.value=x.audience||'public';a.body.value=x.body;a.topic.value=x.topic;a.anon.checked=x.anon}
 d.classList.add('composer22');
 if(profile)pinEditor(f,u);const selected111=profile?extras111(f,u):null;
 const text=profile?a.bio:a.body,counter=f.querySelector('output');
 if(!profile)suggest112(text,reply?x:null)
 const sticker=!profile&&!reply?document.createElement('div'):null
 if(sticker)counter.after(sticker)
 text.oninput=()=>{counter.value=text.value.length+' / '+text.maxLength;if(sticker)sticker.innerHTML=award12(text.value)};text.oninput();
 const list=profile?[ownPic(u.pic),ownPic(u.banner129)]:images5(x)
 let coverChanged=false
 if(!reply){
  const group=document.createElement('section');group.className='media5'
  f.querySelector('.pick22').replaceWith(group)
  function slot(i){
   const avatar=profile&&i===0,cover=profile&&i===1
   let pic=list[i]||''
   group.insertAdjacentHTML('beforeend',imagePicker(avatar))

  const pick=group.lastElementChild,q=s=>pick.querySelector(s),input=q('input'),img=q('img'),choose=q('.choose22');
  let source,position;
  const title=avatar?'Foto de perfil':cover?'Foto de capa':'Foto '+(i+1)
  const hint=avatar?'Recomendado · 720 × 720 px (1:1). Centralize o rosto.':cover?'Recomendado · 1200 × 480 px (5:2). Mantenha o destaque no centro.':'JPG, PNG ou WebP · até 12 MB por foto'
  if(profile)pick.insertAdjacentHTML('afterbegin','<b>'+title+'</b><small>'+hint+'</small>')
  input.setAttribute('aria-label',title)
  if(!profile){
   const move=document.createElement('button');move.type='button';move.textContent='← Mover para antes'
   pick.append(move)
  }
  pick.read5=()=>pic

  function preview(){
   pick.classList.toggle('ready22',!!pic);img.hidden=!pic;q('.tools22').hidden=!pic;
   if(pic)img.src=pic;else img.removeAttribute('src');
   q('.choose22 b').textContent=pic?'Ajustar foto':avatar?'Escolher foto de perfil':cover?'Escolher capa':'Adicionar foto';
   q('.choose22 small').textContent=pic?'Toque para ajustar o recorte':profile?'JPG, PNG ou WebP · até 12 MB':hint;
  }
  function release(){source?.close?.();source=null;position=null}
  d.addEventListener('close',release,{once:true});
  q('.remove22').onclick=()=>{release();pic='';if(cover)coverChanged=true;preview();order();err.textContent='';choose.focus()};
  async function adjust(file){
   if(submit.disabled)return;
   err.textContent='';submit.disabled=choose.disabled=true;
   let candidate;
   try{
    if(file&&(file.size>12000000||!['image/png','image/jpeg','image/webp'].includes(file.type)))throw Error();
    candidate=file?await createImageBitmap(file):source||await createImageBitmap(await (await fetch(pic)).blob());
    if(!d.open){candidate.close();return}
    if(Math.min(candidate.width,candidate.height)<32)throw Error();
    cropEditor(d,avatar,candidate,file?null:position,(value,pos)=>{
     if(value){if(source!==candidate)release();source=candidate;position=pos;pic=value;if(cover)coverChanged=true;preview();order()}
     else if(candidate!==source)candidate.close();
     choose.disabled=submit.disabled=false;choose.focus({preventScroll:true})
    },cover)
   }catch{
    if(candidate!==source)candidate?.close?.();
    err.textContent='Selecione uma foto JPG, PNG ou WebP de até 12 MB, com pelo menos 32 pixels por lado.';
    choose.disabled=submit.disabled=false;err.scrollIntoView({block:'nearest'})
   }
  }
  choose.onclick=()=>pic?adjust():input.click();
  q('.swap22').onclick=()=>input.click();q('.adjust22').onclick=()=>adjust();
  input.onchange=()=>{const file=input.files[0];input.value='';if(file)adjust(file)};
  preview();
  }
  function order(){
   if(profile)return
   const all=[...group.children]
   all.sort((a,b)=>Number(!!b.read5())-Number(!!a.read5()))
   let empty=false
   all.forEach((p,i)=>{
    group.append(p);p.hidden=empty
    if(!p.read5())empty=true
    p.querySelector('input').setAttribute('aria-label','Foto '+(i+1))
    const move=p.querySelector(':scope > button:not(.choose22)')
    if(move){move.hidden=!i||!p.read5();move.onclick=()=>{group.insertBefore(p,all[i-1]);order()}}
   })
   list.splice(0,list.length,...all.map(p=>p.read5()).filter(Boolean))
   if(!empty&&all.length<5){slot(all.length);order()}
   group.dataset.count=list.length
  }
  for(let i=0;i<(profile?2:Math.max(1,list.length));i++)slot(i)
  order()
 }
 if(edit5){a.anon.disabled=true;if(x.audience==='followers')a.audience.disabled=true}
 if(isNew&&u.private129){
  a.audience.options[0].textContent='Seguidores agora · pública se abrir o perfil'
  if(!x?.audience)a.audience.value='followers'
 }
 if(isNew&&!x?.id){
  const b=document.createElement('button');b.type='button';b.textContent='Salvar rascunho neste aparelho'
  b.onclick=async()=>{
   if(submit.disabled)return
   if(!x?.draft5&&stored(draftKey5())&&!await ask23('Substituir o rascunho anterior?'))return
   try{persist(draftKey5(),{draft5:true,body:a.body.value,anon:a.anon.checked,topic:a.topic.value,audience:a.audience.value,pic:list[0],gallery129:list.slice(1)})}
   catch{err.textContent='Sem espaço para o rascunho. Tente com menos fotos.';return}
   d.close();notice='Rascunho salvo. Retome na página inicial do Feed.';draw()
  };submit.after(b)
 }

 if(byId('progress17'))byId('progress17').onclick=()=>{
 const weights=[...trackLog(),...getDiaryEntries().map(x=>({...x,at:x.date}))].filter(r=>+r.weight>0).sort((a,b)=>a.at.localeCompare(b.at));
 const out=byId('preview17');if(weights.length<2){out.textContent='Registre o peso em duas ocasiões para comparar.';return}
 const start=weights[0],last=weights.at(-1),summary='Minha variação de peso de '+date14(start.at)+' a '+date14(last.at)+' foi de '+delta14(last.weight-start.weight)+' kg.';
 out.textContent=summary;
 const add=document.createElement('button');add.type='button';add.textContent='Incluir este texto na publicação';out.append(add);
 add.onclick=()=>{if(a.body.value.length+summary.length>498){err.textContent='Encurte a mensagem para incluir a evolução.';return}a.body.value=(a.body.value+'\n'+summary).trim();a.body.oninput();a.topic.value='Evolução';out.replaceChildren()}
 };
 f.onsubmit=e=>{
 e.preventDefault();if(submit.disabled||!d.open||!can()||owner!==who())return;
 const pic=reply?'':profile?f.querySelector('.pick22').read5():list[0]||''
 const payload=profile?{op:'profile',name:a.nick.value.trim(),bio:a.bio.value.trim(),pic}:{op:'post',body:a.body.value.trim(),anon:a.anon.checked,topic:reply?x.topic:a.topic.value,pic,target:reply?x?.id:undefined,replace:isNew?x?.id:undefined};
 if(profile){
  payload.private129=a.private129.checked
  if(coverChanged){const cover=f.querySelectorAll('.pick22')[1].read5();if(cover)payload.extra=[cover];else payload.mode129='clearCover'}
 }else if(isNew)payload.extra=list.slice(1)
 if(x?.draft5)payload.clearDraft5=true
 if(edit5){delete payload.replace;payload.edit129=x.id}
 if(isNew)payload.audience=a.audience.value
 if(profile){
  const id=a.username.value.trim().replace(/^@/,'').toLowerCase()
  if(id||u.username)payload.username=id
  payload.showcase=selected111()
 }
 if(profile)payload.highlight=a.pinEnabled.checked?{title:a.pinTitle.value.trim(),pct:Number(a.pct.value),story:a.story.value.trim()}:null;
 if(profile?payload.name.length<2:!payload.body){err.textContent='Confira o preenchimento.';return}

 const policyText=[payload.name,payload.username,payload.bio,payload.highlight?.title,payload.highlight?.story,payload.body].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[01345]/g,c=>({'0':'o','1':'i','3':'e','4':'a','5':'s'})[c])
 if(/\b(\w{3,})(?:\s+\1){5,}\b|\b(renda garantida|lucro garantido|dobro seu dinheiro|mande sua senha|envie sua senha)\b/.test(policyText)){err.textContent='Revise o texto. Evite repetições, promessas financeiras e pedidos de senha.';return}
 if(/\b(cocaina|crack|heroina|ecstasy|mdma|metanfetamina|maconha|lsd|drogas ilicitas)\b/.test(policyText)&&/\b(vendo|venda|comprar|compro|entrego|delivery|fornecedor|encomenda|oferta|preco|chama|experimentem|usem|recomendo|revendo|disponivel|promocao|vendas|compre|trafico)\b|r\$|💵|📲/.test(policyText)){err.textContent='O Feed não permite oferta, compra ou incentivo ao uso de drogas ilícitas.';return}
 submit.disabled=true;err.textContent='Verificando…';f.inert=true;
 send(payload).then(msg=>{if(d.open){f.inert=false;submit.disabled=false;err.textContent=msg||'Atualize o feed antes de reenviar.'}})
 }
}
return {enter,sync,draft24,mine,open123(handle){switchTab('feed');openAlerts123=handle||true},redraw123(){if(data&&activeTab==='feed')draw()}}
})();

navigator.serviceWorker?.addEventListener('message',e=>{
 if(e.data?.kind==='social112'&&!document.querySelector('dialog[open]'))switchTab('feed')
})
window.addEventListener('load',()=>{
 if(location.hash==='#social112'){history.replaceState(null,'',location.pathname+location.search);switchTab('feed')}
})
