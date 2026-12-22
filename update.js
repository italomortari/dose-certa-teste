function parseBio16(text){
 const out={},seen=new Set();
 text=text.replace(/^(\s*(?:peso(?: corporal| atual)?\s*\(?kg\)?|imc|bmi|altura(?: atual)?\s*\(?cm\)?))[^\S\n]*\n[ \t]*(?=\d)/gim,'$1 ');
 for(const raw of text.split('\n')){
  const s=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
   .replace(/\s+[-–—|\s”"']+$/,'').replace(/kg\s*\/\s*m\s*[²2?]?/g,'')
   .replace(/\bindice de massa corporal\b/g,'imc');
  if(/vo\s*[2₂]|classif|relacao|\brcq\b|risco|abaixo|acima|normal|peso.*altura|idade real|residual/.test(s))continue;
  const numbers=s.match(/\d+(?:[.,]\d+)?/g);
  if(numbers?.length!==1||/[-+]|meta|ideal|controle|variacao|anterior|recomend|diferenca|objetivo/.test(s))continue;
  const v=Number(numbers[0].replace(',','.')),pct=s.includes('%'),kg=/kg/.test(s);
  if(pct&&kg)continue;
  let k;
  if(/\b(imc|bmi)\b/.test(s))k='bmi';
  else if(/visceral/.test(s))k='visceral';
  else if(/esquelet/.test(s))k=pct?'skeletal':kg?'skeletalKg':'';
  else if(/muscul/.test(s))k=pct?'muscle':kg?'muscleKg':'';
  else if(/magra|livre de gordura|lbm/.test(s)&&kg)k='lean';
  else if(/gordura/.test(s))k=pct?'fat':kg?'fatKg':'';
  else if(/agua/.test(s))k=pct?'waterPct':kg?'waterKg':'';
  else if(/proteina/.test(s))k=pct?'protein':kg?'proteinKg':'';
  else if(/osso|ossea/.test(s)&&kg)k='bone';
  else if(/idade metabolica/.test(s))k='metAge';
  else if(/metabolismo|basal/.test(s))k='basal';
  else if(/altura/.test(s)&&/cm/.test(s))k='height';
  else if(/abdomen/.test(s)&&/cm/.test(s))k='abdomen';
  else if(/quadril/.test(s)&&/cm/.test(s))k='hip';
  else if(/cintura/.test(s)&&/cm/.test(s))k='waist';
  else if(/^peso\s*(?:(?:corporal|atual)\s*)?[( ]*kg|^peso\s+\d.*kg/.test(s))k='weight';
  if(!k||k==="bmi"&&(v<5||v>120)||k==="weight"&&v>600||k==="height"&&(v<40||v>260)||v<=0||pct&&v>100||numbers[0].length>9)continue;
  if(out[k]?.v===v)continue;
  if(seen.has(k)){delete out[k];continue}
  seen.add(k);out[k]={v,raw};
 }
 return out;
}
async function readExam22(worker,canvas){
 const {data}=await worker.recognize(canvas,{}, {text:true,tsv:true});
 const out=parseBio16(data.text);const date=examDate23(data.text);if(date)out.at={v:date,raw:"Data sugerida · confira no laudo"};
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const words=(data.tsv||'').split('\n').map(line=>line.split('\t')).filter(a=>a[0]==='5').map(a=>({x:+a[6],y:+a[7],h:+a[9],text:norm(a[11]||'')}));
 const num=s=>Number(s.replace(',','.'));
 const put=(k,v,raw)=>{if(!out[k]&&v>0)out[k]={v,raw}};
 const W=canvas.width,H=canvas.height;
 async function region(x,y,w,h){
  const c=document.createElement('canvas');
  c.width=Math.floor(w*1.5);c.height=Math.floor(h*1.5);
  c.getContext('2d').drawImage(canvas,x,y,w,h,0,0,c.width,c.height);
  return norm((await worker.recognize(c)).data.text);
 }
 // Cards with adjacent columns: read just the three headings and their data row.
 const header=words.find(a=>a.text==='peso'&&a.x<W*.3&&words.some(b=>b.text==='imc'&&Math.abs(a.y-b.y)<a.h));
 if(header&&/peso.*altura.*imc/i.test(data.text)){
  const line=words.filter(a=>Math.abs(a.y-header.y)<header.h);
  const imc=line.find(a=>a.text==='imc'),height=line.find(a=>a.text==='altura');
  if(height&&imc.x>height.x&&height.x>header.x){
   const left=Math.max(0,header.x-header.h*2);
   const right=Math.min(W,imc.x+(height.x-header.x)*.76);
   const card=await region(left,Math.max(0,header.y-2.3*header.h),right-left,9*header.h);
   let values=card;
   if(!/\d[.,]\d+\s+\d[.,]\d+\s+\d\d[.,]\d+/.test(card)){
    const pair=card.match(/(\d{2,3}[.,]\d{1,2})\s+([12][.,]\d{1,2})/);
    const col=line.find(a=>a.text==="seu")||imc;
    const single=await region(col.x-header.h*1.9,header.y+header.h*1.2,header.h*9.5,header.h*2.8);
    if(pair&&/^\s*\d{2}[.,]\d{1,2}\s*$/.test(single))values="peso altura imc\n"+pair[0]+" "+single.trim();
   }
   const row=values.match(/peso.*altura.*imc\s*\n\s*(\d{2,3}(?:[.,]\d{1,2})?)\s+([12][.,]\d{1,2})\s+(\d{2}(?:[.,]\d{1,2})?)(?!\d)/);
   if(row){
    const [kg,m,bmi]=row.slice(1).map(num);
    if(Math.abs(kg/(m*m)-bmi)<.6){
     put('weight',kg,'Peso (kg) · '+row[1]);put('height',Math.round(m*100),'Altura (m) · '+row[2]);put('bmi',bmi,'IMC · '+row[3]);
    }
   }
  }
  const fat=words.find(a=>a.text==='gordura'&&a.x<W*.21&&a.y>header.y&&words.some(b=>b.text==='%'&&b.x<a.x&&Math.abs(a.y-b.y)<a.h));
  if(fat){
   const part=await region(0,Math.max(0,fat.y-fat.h*1.5),Math.min(W,fat.x+fat.h*10),fat.h*7);
   const f=part.match(/gordura\s*\n\s*(\d{1,2}[.,]\d{1,2})%/);
   if(f)put('fat',num(f[1]),'Gordura · '+f[1]+'%');
  }
  if(/peso gordura/i.test(data.text)){
   const label=words.find(a=>a.text==='gordura'&&Math.abs(a.y-header.y)<header.h);
   const v=label&&words.find(a=>a.x>label.x-header.h*4&&a.x<label.x+header.h*4&&a.y>label.y&&a.y<label.y+header.h*8&&/^\d+[.,]\d+$/.test(a.text));
   if(v&&out.fat&&out.weight&&Math.abs(num(v.text)-out.fat.v*out.weight.v/100)<.2)put('fatKg',num(v.text),'Peso gordura (kg) · '+v.text);
  }
  if(/circunfer.*cm|m[eê]s\s+m[eê]s/i.test(data.text)){
   for(const m of norm(data.text).matchAll(/\b(quadril|abdomen|cintura)\s+(\d{2,3}[.,]\d{1,2})\s+0[.,]00/g)){
    put(({quadril:'hip',abdomen:'abdomen',cintura:'waist'})[m[1]],num(m[2]),m[1]+' · '+m[2]+' cm');
   }
  }
 }
 return out;
}
function import16(f,dlg){
 const box=document.createElement('div');box.className='ocr16';
 f.querySelector('.hint').before(box);
 box.innerHTML=`<label>Importar foto ou print do exame<input type="file" accept="image/jpeg,image/png,image/webp"></label><p>Leitura neste aparelho. Use um recorte nítido da tabela com unidades. A imagem não é salva no Diário.</p><p role="status"></p><div></div>`;
 const file=box.querySelector('input'),status=box.querySelector('[role=status]'),list=box.querySelector('div'),save=f.querySelector('.foot14 button');
 let worker,closed=false;
 dlg.addEventListener('close',()=>{closed=true;worker?.terminate();box.remove()},{once:true});
 file.onchange=async()=>{
  const img=file.files[0];if(!img)return;
  file.disabled=save.disabled=true;list.replaceChildren();status.textContent='Lendo imagem…';
  try{
   if(img.size>12000000||!['image/jpeg','image/png','image/webp'].includes(img.type))throw Error();
   const bitmap=await createImageBitmap(img),canvas=document.createElement('canvas'),scale=Math.min(3,2200/bitmap.width,4500/bitmap.height);
   canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale;
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   if(closed)return;
   const url=x=>new URL('./'+x,location.href).href;
   worker=await Tesseract.createWorker('por',1,{workerPath:url('worker.min.js'),corePath:url('tesseract-core-lstm.wasm.js'),langPath:url(''),workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{}});
   if(closed)return;
   await worker.setParameters({tessedit_pageseg_mode:'6'});
   const result=await readExam22(worker,canvas);
   if(closed)return;
   const rows=Object.entries(result).filter(([k])=>k==='at'||!f.elements[k].value);
   status.textContent=rows.length?'Marque apenas as leituras corretas. Confira a data e as unidades antes de salvar.':'Nenhuma medida nova identificada. Recorte a tabela ou preencha manualmente.';
   if(rows.length){
    list.innerHTML=rows.map(([k,x])=>`<label><input type="checkbox" value="${k}"> ${k==='at'?'Data do exame':fieldTitle(k)} · ${k==='at'?date14(x.v):fmt14(x.v)}<small>${esc(x.raw)}</small></label>`).join('')+'<button type="button" class="dc-button">Preencher selecionadas</button>';
    list.querySelector('button').onclick=()=>{
     let count=0;
     for(const [k,x] of rows)if(list.querySelector('[value="'+k+'"]').checked&&(k==='at'||!f.elements[k].value)){f.elements[k].value=String(x.v).replace('.',',');count++}
     if(!count){status.textContent='Selecione os campos para preencher.';return}
     list.replaceChildren();status.textContent=count+' campo(s) preenchido(s). Revise o formulário e salve.';
    };
   }
  }catch{status.textContent='Falha na leitura. Tente uma imagem PNG, JPEG ou WebP de até 12 MB ou digite os valores.'}
  finally{worker?.terminate();worker=null;file.disabled=save.disabled=false;file.value=''}
 };
}
function openReportModal(){
 if(!requirePro())return;
 byId('reportModal').hidden=false;byId('days16').value='0';byId('notes16').checked=false;render16();byId('days16').focus()
}
function closeReportModal(){
 byId('reportModal').hidden=true;byId('paper16').replaceChildren();byId('medicalReportText').value='';
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeReportModal()});
async function copyMedicalReport(){
 if(!entitled())return;
 try{await navigator.clipboard.writeText(byId('medicalReportText').value);byId('copy16').textContent='Copiado ✓'}
 catch{byId('copy16').textContent='Selecione o texto';getSelection().selectAllChildren(byId('paper16'))}
}
function render16(){
 if(!entitled())return closeReportModal();
 const n=+byId('days16').value,d=new Date(),end=day15(),notes=byId('notes16').checked;
 d.setDate(d.getDate()-n+1);
 const start=n?local14(d).slice(0,10):'';
 const rows=[...trackLog(),...getDiaryEntries().map(x=>({...x,at:x.date,kind:'full'}))].filter(r=>r.at>=start&&r.at.slice(0,10)<=end).sort((a,b)=>a.at.localeCompare(b.at));
 const first=start||rows[0]?.at||end,weights=rows.filter(x=>+x.weight>0),exams=rows.filter(x=>x.kind==='bio'),a=exams.at(-2),b=exams.at(-1);
 const days=new Set(rows.map(r=>r.at.slice(0,10))).size;
 const w=weights.at(-1)?.weight,change=weights.length>1?delta14(w-weights[0].weight)+' kg':'—';
 const stat=(name,v)=>`<div>${name}<strong>${v}</strong></div>`;
 let html=`<div class="hero16">DOSE CERTA　 /　 ${date14(end)}<h2>${esc(profileName())}</h2>Acompanhamento de ${date14(first)} a ${date14(end)}</div>`;
 if(rows.length){
 html+=`<div class="stats16">${stat('Dias com registro',days)}${stat('Último peso',w?fmt14(w)+' kg':'—')}${stat('Variação',change)}</div>`;
 if(weights.length>1){
 const vals=weights.map(x=>+x.weight),min=Math.min(...vals),range=Math.max(...vals)-min;
 const pts=vals.map((v,i)=>[6+i*288/(vals.length-1),range?66-56*(v-min)/range:38]);
 html+=`<section><h3>Peso por registro</h3><svg viewBox="0 0 300 75" width="100%" style="max-height:145px"><path stroke="#e9ddf8" d="M0 10H300 M0 38H300 M0 66H300"/><polyline fill="none" points="${pts.join(' ')}" stroke="#7231ab" stroke-width="2.5"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#7231ab"/>`).join('')}</svg><div class="filters16">${[weights[0],weights.at(-1)].map(x=>'<span>'+date14(x.at)+' · '+fmt14(x.weight)+' kg</span>').join('')}</div></section>`;
 }
 if(b){
 const value=(r,k)=>r?.[k]!=null?fmt14(r[k]):'—';
 html+=`<h3>Bioimpedância</h3><p>${a?time14(a.at)+' → ':''}${time14(b.at)}</p><table><thead><tr><th>Indicador</th><th>Anterior</th><th>Atual</th><th>Dif.</th></tr></thead><tbody>${Object.keys(bioFields).filter(k=>a?.[k]!=null||b[k]!=null).map(k=>`<tr><td>${fieldTitle(k)}</td><td>${value(a,k)}</td><td>${value(b,k)}</td><td>${a?.[k]!=null&&b[k]!=null?delta14(b[k]-a[k])+(bioFields[k][1]==='%'?' p.p.':''):'—'}</td></tr>`).join('')}</tbody></table><small>p.p. = pontos percentuais. Traço indica dado ausente.</small>`;
 }
 const events=rows.slice().reverse();
 const section=(title,items,describe)=>items.length?'<h3>'+title+'</h3>'+items.map(x=>'<div class="line16"><b>'+(x.kind==='full'?date14(x.at):time14(x.at))+'</b><p>'+esc(describe(x))+'</p></div>').join(''):'';
 html+=section('Medicamentos registrados',events.filter(x=>x.kind==='dose'||x.kind==='full'&&x.dose&&x.med!=='Sem medicamento'),x=>x.kind==='dose'?describe14(x):[x.med,x.dose+' mg',x.site].filter(Boolean).join(' · '));
 html+=section('Sintomas relatados',events.filter(x=>x.kind==='symptom'||x.symptoms?.length),x=>x.kind==='symptom'?describe14(x):x.symptoms.join(', '));
 html+=section('Medidas e hábitos',events.filter(x=>['weight','bio','full'].includes(x.kind)),x=>x.kind==='full'?[x.weight&&x.weight+' kg',x.muscle&&'Músculo '+x.muscle+'%',x.waist&&'Cintura '+x.waist+' cm',x.hip&&'Quadril '+x.hip+' cm',x.water&&'Água '+x.water+' L',notes&&x.workout,notes&&x.diet].filter(Boolean).join(' · ')||'Registro diário':[x.source,describe14(x)].filter(Boolean).join(' · '));
 if(notes)html+=section('Observações',events.filter(x=>x.note),x=>x.note);
 }else html+='<p>Nenhum registro neste período.</p>';
 const paper=byId('paper16');paper.innerHTML=html+'<p>Informações registradas pelo usuário para conversar com o profissional de saúde. Sem avaliação clínica.</p>';
 paper.scrollTop=0;byId('copy16').textContent='Copiar texto';byId('medicalReportText').value=paper.innerText;
}

function ask23(message,label='Confirmar'){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.className='dc-sheet';
  d.innerHTML='<div class="dc-card"><h2 style="font-weight:700">Dose Certa</h2><p></p><button class="dc-button"></button><button class="dc-button dc-secondary">Cancelar</button></div>';
  d.querySelector('p').textContent=message;
  const [ok,cancel]=d.querySelectorAll('button');ok.textContent=label;
  ok.onclick=()=>d.close('ok');cancel.onclick=()=>d.close();
  d.onclose=()=>{d.remove();resolve(d.returnValue==='ok')};
  document.body.append(d);d.showModal();cancel.focus()
 })
}
function examDate23(text){
 const primary=new Set(),other=new Set();
 for(const line of text.split('\n')){
  const s=line.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if(/nasc|emiss|impress|validade|agendam|retorno|anterior/.test(s))continue;
  for(const m of s.matchAll(/\b(\d{4}|\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4}|\d{1,2})\b/g)){
   let [,d,mo,y]=m;if(d.length===4)[d,y]=[y,d];
   if(y.length!==4||d.length>2)continue;
   const date=y+'-'+mo.padStart(2,'0')+'-'+d.padStart(2,'0');
   if(date<'1900-01-01'||date>day15()||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)continue;
   (/exame|avaliacao|medicao|realiza|coleta|afericao/.test(s)?primary:other).add(date)
  }
 }
 const found=primary.size?primary:other;return found.size===1?[...found][0]:null
}
const interval23=r=>r.repeat==='daily'?1:r.repeat==='weekly'?7:r.repeat==='custom'?Number(r.days):0;
function occurs23(r,date){
 const diff=(Date.parse(date)-Date.parse(r.date))/86400000;
 return r.enabled!==false&&diff>=0&&(diff===0||diff%interval23(r)===0)
}
function next23(r,now=new Date()){
 if(r.enabled===false)return null;
 const dt=new Date(r.date+'T'+r.time),step=interval23(r);
 if(!isFinite(dt))return null;
 if(dt>=now)return dt;
 if(!Number.isInteger(step)||step<1)return null;
 const elapsed=(Date.parse(local14(now).slice(0,10))-Date.parse(r.date))/86400000;
 dt.setDate(dt.getDate()+Math.max(0,Math.floor(elapsed/step))*step);
 if(dt<now)dt.setDate(dt.getDate()+step);
 return dt
}
const alarm23=(()=>{
 const repeat=byId('reminderRepeat'),status=byId('reminderPermissionStatus'),enable=document.querySelector('[onclick="requestReminderPermission()"]');
 const notice=msg=>status.textContent=msg,deviceKey='dc.push23',zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;
 repeat.add(new Option('Personalizada · a cada X dias','custom'));
 repeat.parentElement.insertAdjacentHTML('afterend','<label id="period23" class="block text-xs font-semibold" hidden>Repetir a cada quantos dias?<input id="days23" type="number" inputmode="numeric" required min="1" max="3650" step="1" placeholder="Ex.: 10" class="mt-1 w-full rounded-xl border p-3 text-sm"></label><p id="preview23" class="text-xs font-bold text-violet-700"></p>');
 const days=byId('days23'),date=byId('reminderDate'),time=byId('reminderTime'),title=byId('reminderTitle');
 const current=()=>({title:title.value.trim(),time:time.value,date:date.value,repeat:repeat.value,days:repeat.value==='custom'?Number(days.value):0});
 function preview(){
  const r=current();byId('period23').hidden=r.repeat!=='custom';
  let dt=r.time&&r.date&&next23(r),dates=[];
  if(r.repeat==='custom'&&!days.checkValidity())dt=null;
  while(dt&&dates.length<3){dates.push(date14(local14(dt)));if(!interval23(r))break;dt.setDate(dt.getDate()+interval23(r))}
  byId('preview23').textContent=dates.length?'Próximos avisos · '+dates.join(' → ')+' às '+r.time:''
 }
 for(const input of [date,time,repeat,days])input.oninput=preview;
 byId('remindersProBanner').querySelector('p').textContent='Organize avisos únicos ou recorrentes, inclusive a cada X dias.';
 byId('remindersContent').firstElementChild.textContent='Para receber avisos com o app fechado, ative as notificações. Enviaremos ao servidor o identificador de entrega deste navegador, datas, horários, fuso e intervalos. A descrição fica fora do aviso.';
 status.nextElementSibling.textContent='Avisos dependem de internet, permissão e do sistema do celular. Mantenha um alarme de apoio. A ativação continua após sair da conta, até ser desativada aqui.';
 const enabled=()=>remote&&member?.id&&stored(deviceKey)?.uid===member.id;
 let serial=Promise.resolve(),last='',owner='',edit=null;
 async function rpc(uid,op,args={}){
  const headers=await api('vault22');if(member?.id!==uid)throw Error();
  const r=await fetch(config.url+'/rest/v1/rpc/dc_schedule23',{headers,method:'POST',body:JSON.stringify({owner_id:uid,op,...args}),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error();return r.json()
 }
 function paint(){enable.textContent=enabled()?'Desativar avisos em segundo plano':'Ativar notificações neste dispositivo'}
 const pack=()=>({tz:zone(),items:readList(RKEY).filter(r=>r.enabled!==false).map(r=>({d:r.date,t:r.time,i:interval23(r)}))});
 function sync(force=false){
  if(!enabled()||!entitled())return;
  const uid=member.id,body=pack(),hash=JSON.stringify([uid,body]);
  if(!force&&hash===last)return;
  last=hash;
  serial=serial.then(async()=>{
   if(!enabled()||uid!==member?.id)return;
   const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
   if(!sub||sub.endpoint!==stored(deviceKey)?.endpoint||Notification.permission!=='granted')throw Error();
   await rpc(uid,'set',{device:sub.endpoint,...body});
   if(enabled()&&uid===member?.id)notice('Avisos em segundo plano ativos · '+body.tz+' · '+body.items.length+' lembrete(s).')
  }).catch(()=>{last='';if(uid===member?.id)notice('Confira a conexão e as permissões. A agenda no servidor pode estar desatualizada. Tente ativar novamente.')});
  return serial
 }
 async function permission(){
  if(!requirePro())return;
  if(!remote||!('Notification'in window)||!('PushManager'in window)||!navigator.serviceWorker)return notice('Use um navegador compatível. No iPhone, adicione o app à tela de início e abra por lá.');
  const uid=member.id;enable.disabled=true;
  try{
   if(enabled()){
    await serial;
    await rpc(uid,'off',{device:stored(deviceKey).endpoint});
    localStorage.removeItem(deviceKey);last='';paint();notice('Avisos em segundo plano desativados.');
    const s=await (await navigator.serviceWorker.ready).pushManager.getSubscription();await s?.unsubscribe();return
   }
   if(await Notification.requestPermission()!=='granted')return notice('Permita notificações nas configurações deste site e tente de novo.');
   const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,12000))]);
   let sub=await reg.pushManager.getSubscription();
   if(sub&&stored(deviceKey)?.uid!==uid){await sub.unsubscribe();sub=null}
   const {key}=await rpc(uid,'key');
   if(!key||member?.id!==uid)throw Error();
   const applicationServerKey=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='),x=>x.charCodeAt(0));
   sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
   await rpc(uid,'set',{device:sub.endpoint,...pack()});
   persist(deviceKey,{uid,endpoint:sub.endpoint});paint();await sync(true)
  }catch{notice('Não foi possível concluir. Confira a conexão, as permissões e tente de novo.')}
  finally{enable.disabled=false}
 }
 const save=document.querySelector('[onclick="addReminder()"]');
 function reset(){
  edit=null;days.value='';repeat.value='once';date.value=day15();time.value=title.value='';save.textContent='Salvar lembrete';byId('cancelEdit23').hidden=true;preview()
 }
 save.insertAdjacentHTML('afterend','<button id="cancelEdit23" hidden class="dc-button dc-secondary">Cancelar edição</button>');
 byId('cancelEdit23').onclick=reset;
 function add(){
  if(!requirePro())return;
  const r=current(),list=readList(RKEY);
  if(!r.title||!r.date||!r.time)return notice('Preencha a descrição, a data e o horário.');
  if(r.repeat==='custom'&&!days.checkValidity())return notice('Escolha um intervalo inteiro de 1 a 3650 dias.');
  if(!next23(r))return notice('Escolha um horário futuro.');
  if(!edit&&list.length>=40)return notice('Limite de 40 lembretes neste teste.');
  if(edit){const i=list.findIndex(a=>a.id===edit);if(i<0)return reset();list[i]={...r,id:edit}}
  else list.push({...r,id:crypto.randomUUID()});
  persist(RKEY,list);reset();notice('Lembrete salvo neste navegador.');render()
 }
 function render(){
  if(!entitled())return;
  if(owner!==member.id){reset();last='';owner=member.id}
  paint();const list=readList(RKEY),box=byId('reminderList');box.replaceChildren();
  if(!list.length)box.textContent='Nenhum lembrete cadastrado.';
  for(const r of list){
   const card=document.createElement('div'),dt=next23(r),i=interval23(r);
   card.className='dc-profile';
   card.innerHTML='<b></b><p class="text-xs"></p><p class="text-xs font-bold text-violet-700"></p><div style="display:flex;gap:20px;margin-top:8px"><button class="text-xs font-bold text-violet-700">Editar</button><button class="text-xs text-red-600">Excluir</button></div>';
   card.firstChild.textContent=r.title;
   card.children[1].textContent=(i===1?'Todos os dias':i?'A cada '+i+' dias':'Uma vez')+' · '+r.time;
   card.children[2].textContent=dt?'Próximo · '+date14(local14(dt)):'Encerrado';
   const [change,remove]=card.querySelectorAll('button');
   change.onclick=()=>{edit=r.id;title.value=r.title;time.value=r.time;date.value=r.date;days.value=r.days||'';repeat.value=r.repeat;preview();title.focus();save.textContent='Salvar alterações'};
   change.addEventListener('click',()=>byId('cancelEdit23').hidden=false);
   remove.onclick=async()=>{const k=RKEY;if(await ask23('Excluir este lembrete?','Excluir')&&k===RKEY&&entitled()){if(edit===r.id)reset();persist(k,readList(k).filter(x=>x.id!==r.id));render()}};
   box.append(card)
  }
  sync();updateHomePanel();if(activeTab==='diario')drawTracking()
 }
 function check(){
  if(!entitled())return;
  sync();
  const today=day15(),now=local14().slice(11),list=readList(RKEY);
  let due=false;
  for(const r of list)if(occurs23(r,today)&&r.time===now&&r.lastNotice!==today){due=true;r.lastNotice=today}
  if(due){persist(RKEY,list);notice('Você tem um lembrete para este horário. Confira seu planejamento.');render()}
 }
 window.addEventListener('online',()=>sync(true));
 return {permission,add,render,check}
})();
requestReminderPermission=alarm23.permission;addReminder=alarm23.add;renderReminders=alarm23.render;checkReminders=alarm23.check;
const journey23=(()=>{
 const root=byId('diary-goals'),hero=root.children[2],form=root.children[3],box=byId('goalList');
 const title=byId('goalTitle'),target=byId('goalTarget'),start=byId('goalStart'),unit=byId('goalUnit'),type=byId('goalType'),due=byId('goalDate');
 const style=document.createElement('style');
 style.textContent=`
 #diary-goals .goal23{padding:16px 0;border-bottom:1px solid #ece5f5;overflow-wrap:anywhere;font-size:13px}
 .goal23 h4{font-size:16px;font-weight:700;margin:4px 0}.goal23 small{font-weight:600;color:#71449d}
 .goal23 p,.goal23 details{margin:8px 0;font-size:12px}.goal23 progress{display:block;accent-color:#7834bd;height:14px;width:100%}
 .goal23 .week23{display:flex;justify-content:space-between;margin:12px 0;gap:3px}
 .week23 span{flex:1;text-align:center;border-radius:12px;padding:7px 1px;background:#f4f1f8;font-size:11px}
 .week23 span.on23{background:#e2f7ef;color:#126348;font-weight:700}
 .goal23 button,.templates23 button{background:#f2eafa;color:#613096;border-radius:12px;font-weight:600;font-size:12px;padding:10px;margin:6px 5px 0 0}
 .goal23 button:last-child{background:none;color:#9f2544}
 .templates23{margin:10px 0}.templates23 button{border:1px solid #e4d5f3}
 .goal23 input{min-width:0;width:100%;padding:10px;border:1px solid #decfec;border-radius:12px}
 #diary-goals summary{cursor:pointer;font-weight:600;color:#57268a}
 #journeyHero23{background:linear-gradient(125deg,#482180,#8243bd);border-radius:22px;color:white;padding:18px}
 #journeyHero23 b{font-size:22px}#journeyHero23 p{font-size:12px;margin-top:6px}
 `;document.head.append(style);
 hero.id='journeyHero23';
 const editor=document.createElement('details');editor.className='rounded-3xl bg-white p-4 shadow-card';
 editor.innerHTML='<summary>＋ Novo objetivo</summary><div class="templates23"></div>';
 form.before(editor);editor.append(form);
 const templates=[['Hábito','Registrar meu dia','dias',2],['Atividade física','Dias de treino','dias',3],['Peso','Minha meta de peso','kg',0],['Medida','Minha cintura','cm',2],['Personalizar','','livre',5]];
 for(const [label,name,u,i] of templates){
  const b=document.createElement('button');b.textContent=label;b.type='button';b.onclick=()=>{
   title.value=name;type.selectedIndex=i;unit.value=u;start.value=u==='dias'?'0':'';target.value='';hint();target.focus()
  };editor.querySelector('div').append(b)
 }
 form.querySelector('button').insertAdjacentHTML('beforebegin','<p class="text-xs" id="goalHint23"></p><p style="color:#99365a" role="alert" id="goalError23"></p>');
 function hint(){byId('goalHint23').textContent=unit.value==='dias'?'Informe quantos dias deseja registrar. Cada dia marcado conta uma vez.':'Informe o valor inicial e o objetivo para visualizar seu progresso.'}
 unit.onchange=hint;hint();
 const mutate=(id,fn)=>{if(!entitled())return;const items=readList(GKEY),g=items.find(x=>x.id===id);if(!g)return;fn(g);persist(GKEY,items);render()};
 function add(){
  if(!requirePro())return;
  const fail=msg=>byId('goalError23').textContent=msg;
  if(!title.value.trim())return fail('Dê um nome ao objetivo.');
  if(!start.checkValidity()||!target.checkValidity()||+start.value<0||+target.value<0)return fail('Confira os valores.');
  const habit=unit.value==='dias';
  if(habit&&(!Number.isInteger(+target.value)||+target.value<1||+start.value!==0))return fail('Comece em zero e escolha um total inteiro de dias.');
  if(!habit&&target.value!==''&&start.value!==''&&+start.value===+target.value)return fail('Escolha um objetivo diferente do valor inicial.');
  const items=readList(GKEY);
  items.unshift({id:crypto.randomUUID(),title:title.value.trim(),start:habit?'0':start.value,target:target.value,unit:unit.value,type:type.value,date:due.value,habit,history:[],created:day15(),done:false});
  persist(GKEY,items);title.value=start.value=target.value=due.value='';fail('');editor.open=false;render()
 }
 function render(){
  if(!entitled()){hero.replaceChildren();editor.open=false;return}
  const list=readList(GKEY),done=list.filter(x=>x.done).length,today=day15();
  hero.innerHTML='<b>'+ (list.length-done)+' em andamento</b><p>'+done+' concluído(s) · '+list.filter(g=>g.history?.some(x=>x.day===today)).length+' atualizado(s) hoje</p><p>Escolha um hábito para marcar por dia ou acompanhe uma medida ao longo do tempo.</p>';
  box.replaceChildren();if(!list.length)box.textContent='Abra Novo objetivo para começar. Você pode acompanhar dias de treino, medidas ou uma meta pessoal.';
  for(const g of list.sort((a,b)=>Number(a.done)-Number(b.done))){
   const card=document.createElement('article');card.className='goal23';box.append(card);
   function el(tag,value){const e=document.createElement(tag);e.textContent=value;card.append(e);return e}
   const action=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn};
   const hist=g.history||[],checked=hist.some(h=>h.day===today),now=g.habit?hist.length:(g.current||g.start),has=x=>x!==''&&x!=null;
   const left=g.date?Math.round((Date.parse(g.date)-Date.parse(today))/86400000):null;
   el('small',g.type+' · '+(g.done?'Concluído':left===null?'Sem prazo':(left<0?'Prazo encerrado':left===0?'Termina hoje':'Faltam '+left+' dia(s)')+' · '+date14(g.date)));
   el('h4',g.title);
   el('p',[has(g.start)?'Início '+g.start:'',has(now)?'Atual '+now:'',has(g.target)?'Meta '+g.target:''].filter(Boolean).join('  ·  ')+(has(now)||has(g.target)?' '+g.unit:''));
   if(has(g.start)&&has(g.target)&&+g.start!==+g.target&&has(now)){
    const pct=Math.round(Math.min(1,Math.max(0,(now-g.start)/(g.target-g.start)))*100);
    const p=el('progress','');p.max=100;p.value=pct;p.setAttribute('aria-label','Progresso');el('small',pct+'% da meta')
   }
   if(g.habit){
    const week=el('div','');week.className='week23';
    for(let i=6;i>=0;i--){const d=new Date(today+'T12:00');d.setDate(d.getDate()-i);const day=local14(d).slice(0,10),hit=hist.some(h=>h.day===day),s=document.createElement('span');s.textContent=day.slice(-2)+(hit?' ✓':' ·');if(hit)s.className='on23';week.append(s)}
    if(!g.done)action(checked?'Desmarcar hoje':'Marcar hoje',()=>mutate(g.id,x=>{x.history=hist.filter(h=>h.day!==today);if(!checked)x.history.push({day:today});x.current=String(x.history.length)}))
   }else if(!g.done){
    const input=el('input','');input.type='number';input.min='0';input.step='any';input.placeholder='Valor de hoje · '+g.unit;input.setAttribute('aria-label','Valor de hoje');input.required=true;
    action('Salvar evolução',()=>{if(input.reportValidity())mutate(g.id,x=>{x.current=input.value;x.history=[...(x.history||[]).filter(h=>h.day!==today),{day:today,value:x.current}]})})
   }
   if(hist.length){
    const details=el('details','');details.innerHTML='<summary>Histórico · '+hist.length+' dia(s)</summary>';
    for(const h of [...hist].reverse()){const p=document.createElement('p');p.textContent=date14(h.day)+' · '+(g.habit?'Realizado':h.value+' '+g.unit);details.append(p)}
   }
   action(g.done?'Reabrir':'Concluir',()=>mutate(g.id,x=>x.done=!x.done));
   action('Excluir',async()=>{const key=GKEY;if(await ask23('Excluir este objetivo e o histórico dele?','Excluir')&&key===GKEY&&entitled())delGoal(g.id)})
  }
  updateHomePanel()
 }
 const prior=window.paintAccount;
 window.paintAccount=function(){prior();if(!entitled()){hero.replaceChildren();editor.open=false;byId('cancelEdit23').click();byId('goalError23').textContent='';byId('preview23').textContent='';byId('days23').value='';byId('period23').hidden=true}}
 return {add,render}
})();
renderGoals=journey23.render;addGoal=journey23.add;
