function parseBio16(text){
 const out={},seen=new Set();
 // Alguns laudos dividem o rótulo em duas linhas e alinham o valor à primeira.
 text=text.replace(/(massa muscular)\s+(\d+(?:[.,]\d+)?)\s*\n\s*esquel[eé]tica\s*(\((?:kg|%)\))[^\n]*/gi,'$1 esquelética$3 $2');
 text=text.replace(/^(\s*(?:peso(?: corporal| atual)?\s*\(?kg\)?|imc|bmi|altura(?: atual)?\s*\(?cm\)?))[^\S\n]*\n[ \t]*(?=\d)/gim,'$1 ');
 for(const raw of text.split('\n')){
  const s=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
   .replace(/\s+[-–—|\s”"']+$/,'').replace(/kg\s*\/\s*m\s*[²2?]?/g,'')
   .replace(/\bindice de massa corporal\b/g,'imc');
  if(/(?:saudavel|alto|baixo|excelente|suavemente)\s*[1il!|]*$/.test(s)&&!/[0-9]\s+(?:saudavel|alto|baixo|excelente)/.test(s))continue;
  if(/vo\s*[2₂]|classif|relacao|\brcq\b|risco|abaixo|acima|normal|peso.*altura|idade real|residual/.test(s))continue;
  const numbers=s.replace(/^\d{1,2}\s+(?=(?:percentual|registro) de\s*|percentual da )/,'').match(/\d+(?:[.,]\d+)?/g);
  if(/\d[.,](?!\d)/.test(s))continue;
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
  else if(/^(?:[a-z]\s+)?peso\s*(?:(?:corporal|atual)\s*)?[( ]*kg|^peso\s+\d.*kg/.test(s))k='weight';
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
 // Releitura da tabela em prints longos, sem a coluna de ícones nem as barras de classificação.
 if(H>3*W&&/massa muscular/i.test(data.text)){
  const header=await region(0,0,W*.76,H*.115)
  const measured=examDate23(header)
  if(measured&&/\d+:\d+/.test(header)&&!out.at)out.at={v:measured,raw:'Data do cabeçalho'}
  const topWeight=header.match(/\b(\d{2,3}[.,]\d{1,2})\s*kg\b/)
  if(topWeight&&num(topWeight[1])<600)put('weight',num(topWeight[1]),topWeight[0])
  const start=words.find(a=>a.x<W*.45&&/^peso\s*\(?kg/.test(a.text));
  if(start&&start.x>W*.1){
   const left=Math.max(0,start.x-W*.025),y=Math.max(0,start.y-W*.065);
   const c=document.createElement('canvas');
   c.width=Math.floor((.96*W-left)*2);c.height=Math.floor(Math.min(H-y,W*3.25)*2);
   const ctx=c.getContext('2d');
   ctx.drawImage(canvas,left,y,c.width/2,c.height/2,0,0,c.width,c.height);
   const pixels=ctx.getImageData(0,0,c.width,c.height),p=pixels.data;
   for(let i=0;i<p.length;i+=4){
    const gray=Math.max(p[i],p[i+1],p[i+2])<174?0:255;
    p[i]=p[i+1]=p[i+2]=gray;
   }
   ctx.putImageData(pixels,0,0);
   const table=(await worker.recognize(c)).data.text;
   const extra=parseBio16(table);
   for(const [k,x] of Object.entries(extra)){
    if(!out[k])out[k]=x;
    else if(out[k].v!==x.v)delete out[k];
   }
  }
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
 if(data.confidence<70)for(const x of Object.values(out))x.raw='Leitura incerta · '+x.raw
 return out;
}
function import16(f,dlg,editing=false){
 const box=document.createElement('div');box.className='ocr16';
 f.querySelector('.hint').before(box);
 box.innerHTML=`<label>Importar até 5 imagens do mesmo exame<input type="file" multiple accept="image/jpeg,image/png,image/webp"></label><p>Leitura neste aparelho. Use um recorte nítido da tabela com unidades. A imagem não é salva no Diário.</p><p role="status"></p><div></div>`;
 const file=box.querySelector('input'),status=box.querySelector('[role=status]'),list=box.querySelector('div'),save=f.querySelector('.foot14 button');
 const when=f.elements.at;
 let worker,closed=false,manual=editing,suggested='';
 const initial=when.value;
 when.addEventListener('input',()=>{manual=true});
 dlg.addEventListener('close',()=>{closed=true;worker?.terminate();box.remove()},{once:true});
 file.onchange=async()=>{
  const images=[...file.files];if(!images.length)return;
  if(images.length>5){status.textContent='Selecione até cinco imagens do mesmo exame.';file.value='';return}
  if(suggested&&!manual&&when.value===suggested)when.value=initial;
  suggested='';
  file.disabled=save.disabled=true;list.replaceChildren();status.textContent='Lendo imagem…';
  try{
   const result={},conflicts=new Set()
   for(const img of images){
   if(img.size>12000000||!['image/jpeg','image/png','image/webp'].includes(img.type))throw Error();
   const bitmap=await createImageBitmap(img),canvas=document.createElement('canvas'),scale=Math.min(3,2200/bitmap.width,4500/bitmap.height);
   canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale;
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   if(closed)return;
   const url=x=>new URL('./'+x,location.href).href;
   worker??=await Tesseract.createWorker('por',1,{workerPath:url('worker.min.js'),corePath:url('tesseract-core-lstm.wasm.js'),langPath:url(''),workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{}});
   if(closed)return;
   await worker.setParameters({tessedit_pageseg_mode:'6'});
   const scan=await readExam22(worker,canvas)
   for(const [key,x] of Object.entries(scan)){
    if(result[key]&&result[key].v!==x.v)conflicts.add(key)
    else result[key]=x
   }
   canvas.width=0
   }
   for(const key of conflicts)delete result[key]
   if(closed)return;
   const auto=result.at&&!manual&&when.value===initial;
   if(auto){suggested=result.at.v;when.value=suggested;delete result.at}
   const rows=Object.entries(result).filter(([k])=>k==='at'||!f.elements[k].value).sort(([a],[b])=>Number(b==='at')-Number(a==='at'));
   status.textContent=auto?'Data preenchida pelo exame · '+date14(suggested)+'. Confira antes de salvar.'+(rows.length?' Marque as medidas corretas.':''):rows.length?(result.at?'Confira e marque a data e as medidas corretas.':'Sem data segura na imagem. Confira a data manualmente e marque as medidas corretas.'):'Nenhuma medida nova identificada. Recorte a tabela ou preencha manualmente.';
   if(conflicts.size)status.textContent+=' Valores divergentes, preencha à mão: '+[...conflicts].map(k=>k==='at'?'Data':fieldTitle(k)).join(', ')+'.'
   if(auto&&getExams().some(x=>x.at.startsWith(suggested)))status.textContent+=' Já existe um exame nessa data. Edite o registro anterior.'
   if(rows.length){
    list.innerHTML=rows.map(([k,x])=>`<label><input type="checkbox" value="${k}"> ${k==='at'?'Data do exame':fieldTitle(k)} · ${k==='at'?date14(x.v):fmt14(x.v)}<small>${esc(x.raw)}</small></label>`).join('')+'<button type="button" class="dc-button">Preencher selecionadas</button>';
    list.querySelector('button').onclick=()=>{
     let count=0;
     for(const [k,x] of rows)if(list.querySelector('[value="'+k+'"]').checked&&(k==='at'||!f.elements[k].value)){f.elements[k].value=String(x.v).replace('.',',');count++}
     if(!count){status.textContent='Selecione os campos para preencher.';return}
     list.replaceChildren();status.textContent=(suggested&&!manual?'Data do exame · '+date14(suggested)+'. ':'')+count+' campo(s) preenchido(s). Revise o formulário e salve.';
    };
   }
  }catch{status.textContent=!navigator.onLine?'Para preparar a leitura de imagens pela primeira vez, conecte-se à internet e tente de novo. A imagem fica neste aparelho.':'Falha na leitura. Tente uma imagem PNG, JPEG ou WebP de até 12 MB ou digite os valores.'}
  finally{worker?.terminate();worker=null;file.disabled=save.disabled=false;file.value=''}
 };
}
function openReportModal(){
 if(!requirePro())return;
 diario129.report();byId('reportModal').hidden=false;byId('days16').value='0';byId('notes16').checked=false;render16();byId('days16').focus()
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
 const start=byId('from129').value||(n?local14(d).slice(0,10):'');
 const rows=[...food114.rows(),...trackLog(),...getDiaryEntries().map(x=>({...x,at:x.date,kind:'full'}))].filter(r=>diario129.include(r)&&r.at>=start&&r.at.slice(0,10)<=(byId('to129').value||end)).sort((a,b)=>a.at.localeCompare(b.at));
 diario129.exportRows(rows,notes);const first=rows[0]?.at||start||end,weights=rows.filter(x=>+x.weight>0),exams=rows.filter(x=>x.kind==='bio'),a=exams.length>1?exams[0]:null,b=exams.at(-1);
 const days=new Set(rows.map(r=>r.at.slice(0,10))).size;
 const w=weights.at(-1)?.weight,change=weights.length>1?delta14(w-weights[0].weight)+' kg':'—';
 const stat=(name,v)=>`<div>${name}<strong>${v}</strong></div>`;
 let html=`<div class="hero16">DOSE CERTA　 /　 ${date14(end)}<h2>${esc(profileName())}</h2>Acompanhamento de ${date14(first)} a ${date14(rows.at(-1)?.at||end)}</div>`;
 if(rows.length){
 html+=`<div class="stats16">${stat('Dias com registro',days)}${stat('Último peso',w?fmt14(w)+' kg':'—')}${stat('Variação',change)}</div>`;
 const plot=(points,key,name,unit)=>{
  if(points.length<2)return ''
  const vals=points.map(x=>+x[key]),lo=Math.min(...vals),hi=Math.max(...vals),last=points.length-1
  const dates=points.map(x=>Date.parse(x.at.slice(0,10))),span=dates[last]-dates[0]
  const pts=vals.map((v,i)=>[44+244*(span?(dates[i]-dates[0])/span:i/last),hi===lo?45:77-64*(v-lo)/(hi-lo)])
  const grid=(hi===lo?[45]:[13,45,77]).map(y=>'<path stroke="#ab95c555" d="M44 '+y+'H290"/><text x="38" y="'+(y+3)+'" font-size="9" text-anchor="end" fill="currentColor">'+fmt14(+((77-y)*(hi-lo)/64+lo).toFixed(2))+'</text>').join('')
  return '<section class="plot125"><h3>'+name+' · '+unit+'</h3><svg role="img" aria-label="'+name+' por data" viewBox="0 0 300 92" width="100%" style="max-height:165px">'+grid+'<polygon fill="#9351cf20" points="44,83 '+pts.join(' ')+' 288,83"/><polyline fill="none" points="'+pts.join(' ')+'" stroke="#9856d3" stroke-width="2.3"/>'+pts.map(([x,y],i)=>last>40&&i&&i!==last?'':'<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+(i===last?'#ffa928':'#8040bd')+'"><title>'+date14(points[i].at)+' · '+fmt14(vals[i])+'</title></circle>').join('')+'</svg><div class="filters16">'+[points[0],points[last]].map(x=>'<span>'+date14(x.at)+' · '+fmt14(x[key])+' '+unit+'</span>').join('')+'</div></section>'
 }
 html+=plot(weights,'weight','Peso','kg')+plot(exams.filter(x=>+x.fat>0),'fat','Gordura corporal','%')+plot(exams.filter(x=>+x.muscleKg>0),'muscleKg','Massa muscular','kg')
 const keys=Object.keys(bioFields).filter(k=>exams.some(r=>r[k]!=null));
  const value=(r,k)=>r?.[k]!=null?fmt14(r[k]):'—';
 if(b){
  html+='<h3>Bioimpedância · '+exams.length+(a?' exames':' exame')+'</h3>';
  if(a){
   html+='<p>Primeiro exame em '+date14(a.at)+' · Último em '+date14(b.at)+'</p>';
   html+='<table id="compare101"><thead><tr><th>Indicador</th><th>Inicial</th><th>Final</th><th>Dif.</th></tr></thead><tbody>'+
    keys.filter(k=>a[k]!=null||b[k]!=null).map(k=>'<tr><td>'+fieldTitle(k)+'</td><td>'+value(a,k)+'</td><td>'+value(b,k)+'</td><td>'+(a[k]!=null&&b[k]!=null?delta14(b[k]-a[k])+(bioFields[k][1]==='%'?' p.p.':''):'—')+'</td></tr>').join('')+'</tbody></table>';
   html+='<small>Diferença entre o primeiro e o último exame. p.p. = pontos percentuais. O traço indica que falta uma medida.</small>'
  }
 }
 html+=food114.report(rows.filter(x=>x.kind==='nutrition'),notes);
 html+='<h3>Histórico completo por data</h3>';
 for(const x of rows){
  if(x.kind==='nutrition'){html+=food114.line(x,notes);continue}
  if(x.kind==='bio'){
   const exam=x;
   html+='<div class="line16 exam101"><b>'+date14(exam.at)+' · Bioimpedância</b>'+(exam.source?'<p>'+esc(exam.source)+'</p>':'')+
    '<table><tbody>'+keys.filter(k=>exam[k]!=null).map(k=>'<tr><td style="width:75%">'+fieldTitle(k)+'</td><td>'+value(exam,k)+'</td></tr>').join('')+'</tbody></table>'+(notes&&exam.note?'<p>'+esc(exam.note)+'</p>':'')+'</div>'
   continue
  }
  const parts=[];
  if(x.kind==='full'){
   if(x.med&&x.med!=='Sem medicamento')parts.push([x.med,x.dose&&x.dose+' mg',x.site].filter(Boolean).join(' · '));
   if(x.symptoms?.length)parts.push('Sintomas · '+x.symptoms.join(', '));
   parts.push([x.weight&&'Peso '+fmt14(x.weight)+' kg',x.muscle&&'Músculo '+fmt14(x.muscle)+'%',x.waist&&'Cintura '+x.waist+' cm',x.hip&&'Quadril '+x.hip+' cm',x.height&&'Altura '+x.height+' cm',notes&&x.workout,notes&&x.diet].filter(Boolean).join(' · '))
  }else parts.push(x.section?diario129.describe(x,notes):describe14(x));
  if(notes&&x.note)parts.push(x.note);
  html+='<div class="line16"><b>'+date14(x.at)+' · '+esc(labels14[x.kind]||'Diário')+'</b>'+parts.filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+'</div>'
 }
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
 const primary=new Set(),other=new Set();let previous='';
 for(const line of text.split('\n')){
  const s=line.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if(!s.trim())continue;
  const excluded=/nasc|emiss|impress|validade|agendam|retorno|anterior|comparad|comparacao|ultima vez|historico/;
  const prior=previous;previous=s;
  if(excluded.test(s)||excluded.test(prior)&&!/[0-9]{4}/.test(prior)&&!/[a-z]{3}/.test(s))continue;
  for(const m of s.matchAll(/\b(\d{4}|\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4}|\d{1,2})\b/g)){
   let [,d,mo,y]=m;if(d.length===4)[d,y]=[y,d];
   if(y.length!==4||d.length>2)continue;
   const date=y+'-'+mo.padStart(2,'0')+'-'+d.padStart(2,'0');
   if(date<'1900-01-01'||date>day15()||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)continue;
   (/exame|avaliacao|medicao|realiza|coleta|afericao/.test(s)||/^\s*\d{1,2}:\d{2}(?::\d{2})?\b/.test(s.slice(m.index+m[0].length))&&/\d+[.,]\d+\s*(?:[.]|kg)?\s*$/.test(prior)?primary:other).add(date)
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
 const extra=document.createElement('details');extra.className='entry129'
 extra.innerHTML='<summary>Dias da semana e aviso antecipado</summary><p>Ao criar, cada dia selecionado gera um lembrete semanal separado. O aviso antecipado cria outro lembrete.</p><div></div><label>Avisar antes (minutos)<input type="number" min="0" max="1440" step="1" value="0"></label>'
 byId('period23').after(extra)
 const early=extra.querySelector('input'),weekdays=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((day,i)=>{
  const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=i;l.append(c,day+' ');extra.querySelector('div').append(l);return c
 })
 const days=byId('days23'),date=byId('reminderDate'),time=byId('reminderTime'),title=byId('reminderTitle');
 const med=document.createElement('select');med.id='med115';med.className=repeat.className
 med.innerHTML='<option value="">Lembrete geral</option>'+byId('dMed').innerHTML.split('<option value="Sem medicamento"')[0]
 const label=document.createElement('label');label.className='block text-xs font-semibold';label.textContent='Aplicação no calendário (opcional)';label.append(med);title.parentElement.after(label)
 const kind=byId('kind128')||document.createElement('select');if(!kind.options.length)kind.add(new Option('Lembrete'))
 const notes=document.createElement('textarea');notes.id='notes128';notes.maxLength=2500
 const box128=document.createElement('label');box128.className='block text-xs font-semibold';box128.textContent='Plano ou orientações recebidas (opcional)';box128.append(notes);label.after(box128)
 const planOnly=()=>['Treino','Plano alimentar','Tratamento estético'].includes(kind.value)
 const clockHint=document.createElement('p');clockHint.textContent='Para guardar apenas o plano, deixe o horário em branco. Para receber um lembrete, preencha o horário e a frequência.';clockHint.className='text-xs text-violet-700';box128.after(clockHint)
 kind.onchange=()=>{
  clockHint.hidden=!planOnly()
  title.placeholder=({'Treino':'Ex.: Treino A','Plano alimentar':'Ex.: Plano de segunda a sexta','Tratamento estético':'Nome do procedimento','Consulta':'Nome da consulta','Outro medicamento':'Nome do medicamento'})[kind.value]||'Descrição do lembrete'
  document.querySelector('[onclick="addReminder()"]').textContent=planOnly()?'Salvar plano':'Salvar lembrete'
  label.hidden=kind.selectedIndex!==0
  notes.placeholder=['Detalhes para consultar depois','Treino A · exercícios, séries, repetições e descanso','Refeição, alimentos, porções e substituições','Procedimento, profissional e cuidados','Copie as orientações da receita','Profissional, local e perguntas'][kind.selectedIndex]||''
 };kind.onchange()
 const current=()=>({kind128:kind.value,notes128:notes.value.trim(),med115:kind.selectedIndex===0?med.value:'',title:title.value.trim(),time:time.value,date:date.value,repeat:repeat.value,days:repeat.value==='custom'?Number(days.value):0});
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
 const supported=()=>remote&&'Notification'in window&&'PushManager'in window&&!!navigator.serviceWorker;
 const allowed=()=>supported()&&Notification.permission==='granted';
 const tip=document.createElement('section');
 tip.hidden=true;tip.id='pushTip10';tip.setAttribute('aria-live','polite');
 tip.style.cssText='padding:16px;border-radius:18px;background:#f7f1ff;border:1px solid #e3d2ff;color:#36155c;scroll-margin:90px 0;font-size:13px;line-height:1.5';
 tip.innerHTML='<b style="display:block;font-size:15px"></b><p style="margin:6px 0 10px"></p><button type="button" class="dc-button"></button><button type="button" style="display:block;width:100%;padding:8px;color:#673199;font-weight:600">Agora não</button>';
 status.after(tip);
 const [activate,later]=tip.querySelectorAll('button');
 later.onclick=()=>{tip.hidden=true};
 function prompt10(saved=false,scroll=true){
  const blocked=supported()&&Notification.permission==='denied';
  tip.querySelector('b').textContent=(saved?'Lembrete salvo. ':'')+(!supported()?'Notificações indisponíveis':blocked?'Notificações bloqueadas':'Ative os avisos neste aparelho');
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent);
  tip.querySelector('p').textContent=!supported()?(ios?'Adicione o Dose Certa à Tela de Início pelo Safari. Abra pelo ícone para ativar os avisos.':'Abra o app em um navegador compatível com notificações, como o Chrome no Android.'):
   blocked?(ios?'No iPhone, abra Ajustes → Notificações → Dose Certa e permita as notificações. Depois volte aqui.':'No Chrome, abra o site, toque no ícone ao lado do endereço e escolha Permissões → Notificações → Permitir. No Android, confira também Configurações → Apps → Dose Certa ou Chrome → Notificações. Depois volte aqui.'):
   'Para receber o aviso mesmo com o app fechado, ative as notificações.'+(allowed()?'':' Quando o aparelho perguntar, toque em Permitir.');
  activate.textContent=blocked?'Já permiti · verificar agora':allowed()?'Ativar avisos':'Ativar notificações';
  activate.hidden=!supported();later.textContent=blocked||!supported()?'Entendi':'Agora não';
  tip.hidden=false;
  if(scroll)tip.scrollIntoView({behavior:'smooth',block:'center'})
 }
 activate.onclick=()=>{
  permission(true)
 };
 function paint(){
  enable.textContent=enabled()?'Desativar avisos em segundo plano':'Ativar notificações neste dispositivo';
  if(!entitled()||enabled()&&allowed())tip.hidden=true
 }
 const pack=()=>notify89.schedule(readList(RKEY),zone(),interval23);
 function sync(force=false){
  if(!enabled()||!entitled()||!allowed())return;
  const uid=member.id,body=pack(),hash=JSON.stringify([uid,body]);
  if(!force&&hash===last)return;
  last=hash;
  serial=serial.then(async()=>{
   if(!enabled()||uid!==member?.id)return;
   const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
   if(!sub||sub.endpoint!==stored(deviceKey)?.endpoint||!allowed()){if(uid===member?.id)prompt10(false,false);throw Error()}
   await rpc(uid,'set',{device:sub.endpoint,...body});
   if(enabled()&&uid===member?.id)notice('Avisos em segundo plano ativos · '+body.tz+' · '+body.items.length+' lembrete(s).')
  }).catch(()=>{last='';if(uid===member?.id)notice('Confira a conexão e as permissões. A agenda no servidor pode estar desatualizada. Tente ativar novamente.')});
  return serial
 }
 async function permission(repair=false){
  if(!requirePro())return;
  if(!supported())return prompt10();
  const uid=member.id;activate.disabled=enable.disabled=true;
  try{
   if(enabled()&&!repair){
    await serial;
    await rpc(uid,'off',{device:stored(deviceKey).endpoint});
    localStorage.removeItem(deviceKey);last='';tip.hidden=true;paint();notice('Avisos em segundo plano desativados.');
    return
   }
   if(Notification.permission==='denied'||(!allowed()&&await Notification.requestPermission()!=='granted')){
    if(member?.id===uid){notice('O lembrete continua salvo. Os avisos em segundo plano estão desativados.');prompt10()}
    return
   }
   if(uid!==member?.id||!entitled())return;
   notice('Ativando avisos…');
   const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,12000))]);
   let sub=await reg.pushManager.getSubscription();
   if(sub&&stored(deviceKey)?.uid&&stored(deviceKey)?.uid!==uid){await sub.unsubscribe();sub=null}
   const {key}=await rpc(uid,'key');
   if(!key||member?.id!==uid)throw Error();
   const applicationServerKey=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='),x=>x.charCodeAt(0));
   sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
   await rpc(uid,'set',{device:sub.endpoint,...pack()});
   persist(deviceKey,{uid,endpoint:sub.endpoint});paint();await sync(true)
  }catch{notice('Não foi possível concluir. Confira a conexão, as permissões e tente de novo.')}
  finally{activate.disabled=enable.disabled=false}
 }
 const save=document.querySelector('[onclick="addReminder()"]');
 function reset(){
  window.minhaDose?.stopAlarm();extra.hidden=false;extra.open=false;early.value=0;weekdays.forEach(c=>c.checked=false);edit=null;med.value='';notes.value='';kind.selectedIndex=0;kind.onchange();days.value='';repeat.value='once';date.value=day15();time.value=title.value='';save.textContent='Salvar lembrete';byId('cancelEdit23').hidden=true;preview()
 }
 save.insertAdjacentHTML('afterend','<button id="cancelEdit23" hidden class="dc-button dc-secondary">Cancelar edição</button>');
 byId('cancelEdit23').onclick=reset;
 function add(){
  if(!requirePro())return;
  const r=current(),list=readList(RKEY),priorLength=list.length;
  const warning=window.minhaDose?.beforeAlarm(r,list)
  if(warning)return notice(warning)
  if(planOnly()&&!r.time){r.enabled=false;r.repeat='once';r.days=0;r.date=r.date||day15();if(!r.title)return notice('Preencha a descrição do plano.')}
  else if(!r.title||!r.date||!r.time)return notice('Preencha a descrição, a data e o horário.');
  if(r.repeat==='custom'&&!days.checkValidity())return notice('Escolha um intervalo inteiro de 1 a 3650 dias.');
  if(r.enabled!==false&&!next23(r))return notice('Escolha um horário futuro.');
  if(!edit&&list.length>=40)return notice('Limite de 40 lembretes neste teste.');
  if(edit){const i=list.findIndex(a=>a.id===edit);if(i<0)return reset();list[i]={...r,id:edit}}
  else {
   const chosen=weekdays.filter(c=>c.checked)
   if(!early.checkValidity()||((chosen.length||+early.value)&&r.enabled===false))return notice('Confira o horário e a antecedência.')
   const batch=chosen.length?chosen.map(c=>{
    const dt=new Date(r.date+'T'+r.time)
    dt.setDate(dt.getDate()+(+c.value-dt.getDay()+7)%7)
    return {...r,date:local14(dt).slice(0,10),repeat:'weekly',days:7}
   }):[r]
   for(const row of batch){
    list.push({...row,id:crypto.randomUUID()})
    if(+early.value){
     const dt=new Date(row.date+'T'+row.time);dt.setMinutes(dt.getMinutes()-Number(early.value))
     if(dt<=new Date())return notice('O primeiro aviso antecipado já passou. Ajuste o horário.')
     list.push({...row,topic89:notify89.category(row),date:local14(dt).slice(0,10),time:local14(dt).slice(11,16),med115:'',kind128:'Lembrete',notes128:'',title:('Aviso · '+row.title).slice(0,70),id:crypto.randomUUID()})
    }
   }
   if(list.length>40)return notice('A seleção supera 40 lembretes. Escolha menos dias.')
  }
  persist(RKEY,list);if(!edit)window.minhaDose?.afterAlarm(list.slice(priorLength));reset();notice(r.enabled===false?'Plano salvo no Diário, sem lembrete.':'Lembrete salvo neste navegador.');render();
  if(r.enabled!==false&&(!enabled()||!allowed()))prompt10(true)
 }
 function render(){
  if(!entitled())return;
  if(owner!==member.id){reset();tip.hidden=true;last='';owner=member.id}
  paint();const list=readList(RKEY),box=byId('reminderList');box.replaceChildren();
  if(!list.length)box.textContent='Nenhum lembrete cadastrado.';
  for(const r of list.sort((a,b)=>(next23(a)?.getTime()??Infinity)-(next23(b)?.getTime()??Infinity))){
   const card=document.createElement('div'),dt=next23(r),i=interval23(r);
   card.className='dc-profile';
   card.innerHTML='<b></b><p class="text-xs"></p><p class="text-xs font-bold text-violet-700"></p><div style="display:flex;gap:20px;margin-top:8px"><button class="text-xs font-bold text-violet-700">Editar</button><button class="text-xs text-red-600">Excluir</button></div>';
   card.firstChild.textContent=[r.med115||r.kind128,r.title].filter(Boolean).join(' · ');
   if(r.notes128){const more=document.createElement('details'),sum=document.createElement('summary');sum.textContent='Ver plano';more.append(sum,document.createTextNode(r.notes128));card.append(more)}
   card.children[1].textContent=r.enabled===false?'Plano sem lembrete':(i===1?'Todos os dias':i?'A cada '+i+' dias':'Uma vez')+' · '+r.time;
   card.children[2].textContent=r.enabled===false?'':dt?'Próximo · '+date14(local14(dt)):'Encerrado';
   const [change,remove]=card.querySelectorAll('button');
   change.dataset.edit128=r.id;change.onclick=()=>{window.minhaDose?.stopAlarm();edit=r.id;extra.hidden=true;kind.value=r.kind128||'Lembrete';kind.onchange();notes.value=r.notes128||'';med.value=r.med115||'';title.value=r.title;time.value=r.time;date.value=r.date;days.value=r.days||'';repeat.value=r.repeat;preview();title.focus();save.textContent='Salvar alterações'};
   change.addEventListener('click',()=>byId('cancelEdit23').hidden=false);
   remove.onclick=async()=>{const k=RKEY;if(await ask23('Excluir este item da agenda?','Excluir')&&k===RKEY&&entitled()){if(edit===r.id)reset();persist(k,readList(k).filter(x=>x.id!==r.id));render()}};
   window.minhaDose?.shortcut(card,'alarm',r)
   box.append(card)
  }
  sync();updateHomePanel();if(activeTab==='diario')drawTracking()
 }
 function check(){
  if(!entitled())return;
  sync();
  const today=day15(),now=local14().slice(11),list=readList(RKEY);
  let due=false;
  for(const r of list)if(notify89.enabled(r)&&occurs23(r,today)&&r.time===now&&r.lastNotice!==today){due=true;r.lastNotice=today}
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
 const hub=document.createElement('section');hub.id='path24';hero.after(hub);
 style.textContent+=`
 #path24{display:grid;gap:12px;font-size:13px;color:#311c4d}
 #path24 article{background:white;border:1px solid #ede6f6;border-radius:20px;padding:16px;min-width:0}
 #path24 h4{font-size:16px;font-weight:750;margin:0 0 6px}
 #path24 p{color:#695c79;font-size:12px;margin:6px 0 10px}
 #path24 button{font-weight:650;color:#612993;background:#f6f0ff;border-radius:12px;padding:10px 8px}
 #path24 button:disabled{background:#f4f4f6;color:#7a7381}
 #path24 .badges24{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0}
 #path24 .badges24 button{font-size:11px;line-height:1.5;border:1px solid #e6dcf2;padding:10px 1px}
 #path24 .badges24 strong{display:block;font-size:20px;line-height:1.2}
 #path24 .badges24 .won24{background:#fff4d6;color:#814000;border-color:#f8d692}
 #path24 .actions24{display:flex;gap:6px;flex-wrap:wrap}
 #path24 .actions24 button{flex:1}
 #path24 .send24{background:#642aa0;color:white;width:100%}
 #path24 summary{padding:4px 0}
 #path24 li{padding:6px 0 6px 14px;border-left:2px solid #e7d9fa;margin-left:6px;overflow-wrap:anywhere}
 #path24 li small{display:block;color:#7843a3;font-weight:600}
 #path24 progress,.goal23 progress{width:100%;appearance:none;border:0;background:#eee7f7;border-radius:20px;height:9px;overflow:hidden;margin:8px 0 12px}
 #path24 progress::-webkit-progress-bar,.goal23 progress::-webkit-progress-bar{background:#eee7f7}
 #path24 progress::-webkit-progress-value,.goal23 progress::-webkit-progress-value{background:linear-gradient(90deg,#6329a1,#a470e1);border-radius:20px}
 #path24 progress::-moz-progress-bar,.goal23 progress::-moz-progress-bar{background:#743db2;border-radius:20px}
 #diary-goals{scroll-margin-top:78px}
 #journeyHero23{display:flex;align-items:center;gap:12px}
 #journeyHero23 img{width:24%;max-width:100px}
 #journeyHero23 b{font-size:18px}
 #goalLink24{width:100%;padding:10px;border:1px solid #e6dcf2;border-radius:12px;background:white;margin-top:6px}
 `;
 const link=document.createElement('label');link.className='block text-xs font-semibold';
 link.innerHTML='<span>Atualizar progresso com</span><select id="goalLink24"><option value="">Registro manual</option><option value="log">Dias com registro no Diário</option><option value="weight">Peso registrado (kg)</option><option value="waist">Cintura registrada (cm)</option></select>';
 form.querySelector('button').before(link);
 const source=byId('goalLink24');
 for(const u of ['ml','%'])unit.add(new Option(u,u))
 const names={training:'Dias de treino',water:'Água (ml)',fat:'Gordura corporal (%)',muscleKg:'Massa muscular (kg)',log:'Dias com registro',weight:'Peso',waist:'Cintura'};
 for(const k of ['training','water','fat','muscleKg'])source.add(new Option(names[k],k))
 function configure(){
  const key=source.value;
  unit.disabled=!!key;const habit=['training','log'].includes(key);start.disabled=habit;
  if(key){
   unit.value=habit?'dias':({water:'ml',fat:'%',waist:'cm'})[key]||'kg';
   if(habit)start.value='0';
   else start.value=records().filter(x=>Number(x[key])>0).at(-1)?.[key]||'';
   if(!title.value.trim())title.value=names[key]
  }
  hint();
  if(key)byId('goalHint23').textContent='Atualização automática a partir de hoje. Cada dia conta uma vez. Confira o valor inicial e escolha o objetivo.'
 }
 source.onchange=configure;
 function records(){
  return [...food114.rows().map(r=>({...r,day:r.at})),...getDiaryEntries().map(r=>({...r,water:null,day:r.date,kind:'diary'})),...trackLog().map(r=>({...r,day:r.at.slice(0,10)}))].sort((a,b)=>a.day.localeCompare(b.day))
 }
 function linked(g,rows){
  if(!g.source||g.done||g.paused)return g;
  const days=new Map();
  for(const r of rows){
   if(r.day<g.created||r.day>day15())continue;
   if(g.source==='training'){if(r.kind==='training'||r.workout)days.set(r.day,{day:r.day});continue}
   if(g.source==='log')days.set(r.day,{day:r.day});
   else if(+r[g.source]>0)days.set(r.day,{day:r.day,value:String(r[g.source])})
  }
  const history=[...days.values()];
  return {...g,history,current:g.habit?String(history.length):history.at(-1)?.value}
 }
 function path(list,rows,today){
  const logs=new Set(rows.map(r=>r.day)),days=new Set(logs);
  for(const g of list)for(const h of g.history||[])days.add(h.day);
  const ordered=[...days].sort(),count=ordered.length;
  hero.innerHTML='<img src="./v21-king.webp" alt="King"><div><b></b><p></p><p></p></div>';
  hero.querySelector('b').textContent=count?count+' dia'+(count===1?'':'s')+' de dedicação':'Comece com um registro';
  const [p,q]=hero.querySelectorAll('p');
  p.textContent=list.filter(g=>!g.done).length+' em andamento · '+list.filter(g=>g.done).length+' concluído(s)';
  q.textContent=days.has(today)?'Hoje já conta. Bom trabalho!':'Um registro ou hábito por dia já conta.';
  hub.replaceChildren();
  const article=heading=>{const a=document.createElement('article');a.innerHTML='<h4>'+heading+'</h4>';hub.append(a);return a};
  function line(a,text){const p=document.createElement('p');p.textContent=text;a.append(p);return p}
  function button(a,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;a.append(b);return b}
  const medals=article('Conquistas do King');
  line(medals,'Os dias se acumulam mesmo com pausas. Toque em uma conquista para preparar o cartão.');
  const badges=document.createElement('div');badges.className='badges24';medals.append(badges);
  for(const n of [1,7,15,30]){
   const won=count>=n,b=button(badges,'',()=>share(n));
   b.disabled=!won;b.className=won?'won24':'';
   b.innerHTML='<strong>'+(won?'★ ':'')+n+'</strong>'+(n===1?'dia':'dias');
   b.setAttribute('aria-label',(won?'Compartilhar conquista de ':'Bloqueada · ')+n+(n===1?' dia':' dias'))
  }
  const next=[1,7,15,30].find(n=>n>count);
  line(medals,next?'Próxima conquista · '+count+' de '+next+' dias':'Todas as conquistas liberadas!');
  const challenge=article('Desafio pessoal');
  const active=list.find(g=>g.challenge&&!g.done);
  if(!active){
   line(challenge,'Em quantos dias você quer registrar algo no Diário? Pode fazer pausas. O desafio começa hoje.');
   const actions=document.createElement('div');actions.className='actions24';challenge.append(actions);
   for(const n of [7,15,30])button(actions,n+' dias',()=>{
    if(!entitled())return;
    const items=readList(GKEY);
    if(items.some(g=>g.challenge&&!g.done))return;
    items.unshift({id:crypto.randomUUID(),title:'Desafio de '+n+' dias',type:'Desafio pessoal',created:today,unit:'dias',habit:true,start:'0',target:String(n),source:'log',history:[],challenge:true,done:false});
    persist(GKEY,items);render()
   })
  }else{
   const progress=active.history.length,n=+active.target;
   line(challenge,Math.min(progress,n)+' de '+n+' dias com registros no Diário');
   const bar=document.createElement('progress');bar.max=n;bar.value=progress;bar.setAttribute('aria-label','Desafio pessoal');challenge.append(bar);
   if(progress>=n)button(challenge,'Concluir desafio',()=>finish(active)).className='send24';
   else button(challenge,'Abrir o Diário',()=>{byId('fullLog').open=true;byId('fullLog').scrollIntoView({block:'start'})})
  }
  const timeline=article('Linha do tempo'),events=[];
  for(const r of rows)events.push([r.day,r.kind==='diary'?'Diário preenchido':labels14[r.kind]||'Registro']);
  for(const g of list){
   if(g.created)events.push([g.created,'Início · '+g.title]);
   if(g.completed)events.push([g.completed,'Conquista · '+g.title]);
   if(!g.source)for(const h of g.history||[])events.push([h.day,'Progresso · '+g.title])
  }
  for(const n of [1,7,15,30])if(count>=n)events.push([ordered[n-1],'★ '+n+(n===1?' dia':' dias')+' de dedicação']);
  if(!events.length)line(timeline,'Seus registros e suas conquistas aparecerão aqui.');
  events.reverse().sort((a,b)=>b[0].localeCompare(a[0]));
  const ul=document.createElement('ul');timeline.append(ul);
  let offset=0;
  const more=button(timeline,'Mostrar mais',()=>page());
  function page(){
   for(const [date,text] of events.slice(offset,offset+4)){
    const li=document.createElement('li'),d=document.createElement('small');d.textContent=date14(date);li.append(d,document.createTextNode(text));ul.append(li)
   }
   offset+=4;more.hidden=offset>=events.length
  }
  page()
 }
 function finish(g){
  if(g.challenge&&!g.done&&g.history.length<+g.target)return;
  mutate(g.id,x=>{if(x.done){x.done=false;delete x.completed}
   else{x.history=g.history||[];x.current=g.current;x.completed=day15();x.done=true}})
 }
 async function share(n){
  const uid=member?.id,photo=new Image();photo.src='./v21-king.webp';
  const d=document.createElement('dialog');d.className='dc-sheet';d.setAttribute('aria-label','Cartão de conquista');
  d.innerHTML='<div class="dc-card"><div class="dc-sheet-head"><h2>Minha conquista</h2><button aria-label="Fechar">×</button></div><p>O cartão mostra apenas o marco e o King. Confira seu nome público ou escolha publicar como anônimo na próxima tela.</p><label>Frase do cartão<select id="phrase126"><option>Cada dia conta, no meu ritmo.</option><option>Uma conquista de cada vez.</option><option>Meu esforço, minha história.</option></select></label><label>Cor<select id="color126"><option value="#8644c4">Violeta</option><option value="#007b70">Verde</option><option value="#bd3762">Rosa</option></select></label><canvas width="720" height="720" style="width:100%;border-radius:18px"></canvas><button class="dc-button" disabled>Preparar publicação</button><p role="status"></p></div>';
  document.body.append(d);d.onclose=()=>d.remove();d.showModal();
  const [close,send]=d.querySelectorAll('button');close.onclick=()=>d.close();
  try{
   await photo.decode();if(!d.open)return;
   const c=d.querySelector('canvas'),ctx=c.getContext('2d');function redraw126(){const bg=ctx.createLinearGradient(0,0,720,720);
   bg.addColorStop(0,'#32144e');bg.addColorStop(1,byId('color126').value);ctx.fillStyle=bg;ctx.fillRect(0,0,720,720);
   function text(s,y,size,color='#fff'){ctx.fillStyle=color;ctx.font='700 '+size+'px Poppins, sans-serif';ctx.textAlign='center';ctx.fillText(s,360,y,650)}
   text('DOSE CERTA     /     MINHA JORNADA',68,24,'#ffdd91');
   ctx.drawImage(photo,183,93,354,354);
   const days=n+(n===1?' dia':' dias');
   text(days,555,92);text('de dedicação',615,43);text(byId('phrase126').value,673,26,'#f2dfff');
   const pic=c.toDataURL('image/jpeg',.84);
   if(pic.length>=230000)throw Error();
   send.disabled=false;send.onclick=()=>{
    if(uid!==member?.id||!entitled())return d.close();
    d.close();social17.draft24('Conquistei '+days+' de dedicação na minha jornada!',pic)
   }
   }
   d.querySelectorAll('select').forEach(el=>el.onchange=redraw126);redraw126();
  }catch{d.querySelector('[role=status]').textContent='Não foi possível montar o cartão. Tente novamente.'}
 }
 const templates=[['Hábito','Registrar meu dia','dias',2],['Atividade física','Dias de treino','dias',3],['Peso','Minha meta de peso','kg',0],['Medida','Minha cintura','cm',2],['Personalizar','','livre',5]];
 for(const [label,name,u,i] of templates){
  const b=document.createElement('button');b.textContent=label;b.type='button';b.onclick=()=>{
   title.value=name;type.selectedIndex=i;unit.value=u;start.value=u==='dias'?'0':'';target.value='';source.value='';configure();target.focus()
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
  if(source.value&&!habit&&(target.value===''||start.value===''))return fail('Informe o valor inicial e a meta.');
  const items=readList(GKEY);
  items.unshift({source:source.value,id:crypto.randomUUID(),title:title.value.trim(),start:habit?'0':start.value,target:target.value,unit:unit.value,type:type.value,date:due.value,habit,history:[],created:day15(),done:false});
  persist(GKEY,items);title.value=start.value=target.value=due.value='';fail('');source.value='';configure();editor.open=false;render()
 }
 function render(){
  if(!entitled()){hero.replaceChildren();editor.open=false;return}
  const rows=records(),list=readList(GKEY).map(g=>linked(g,rows)),today=day15();
  path(list,rows,today);
  box.replaceChildren();if(!list.length)box.textContent='Abra Novo objetivo para começar. Você pode acompanhar dias de treino, medidas ou uma meta pessoal.';
  for(const g of list.sort((a,b)=>Number(a.done)-Number(b.done))){
   const card=document.createElement('article');card.className='goal23';box.append(card);
   function el(tag,value){const e=document.createElement(tag);e.textContent=value;card.append(e);return e}
   const action=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn};
   const hist=g.history||[],checked=hist.some(h=>h.day===today),now=g.habit?hist.length:(g.current||g.start),has=x=>x!==''&&x!=null;
   const left=g.date?Math.round((Date.parse(g.date)-Date.parse(today))/86400000):null;
   el('small',g.type+' · '+(g.done?'Concluído':left===null?'Sem prazo':(left<0?'Prazo encerrado':left===0?'Termina hoje':'Faltam '+left+' dia(s)')+' · '+date14(g.date)));
   el('h4',g.title);
   if(!g.done)action(g.paused?'Retomar':'Pausar',()=>mutate(g.id,x=>{x.paused=!x.paused;if(x.paused){x.history=g.history;x.current=g.current}}))
   action('Reiniciar',async()=>{const key=GKEY;if(await ask23('Zerar o progresso da meta a partir de hoje? Os registros do Diário serão mantidos.','Reiniciar')&&key===GKEY)mutate(g.id,x=>{x.history=[];x.current=x.start;x.created=day15();x.done=false;x.paused=false})})
   if(g.paused){el('p','Objetivo pausado. Ao retomar, os registros vinculados serão recalculados.');continue}
   el('p',[has(g.start)?'Início '+g.start:'',has(now)?'Atual '+now:'',has(g.target)?'Meta '+g.target:''].filter(Boolean).join('  ·  ')+(has(now)||has(g.target)?' '+g.unit:''));
   if(has(g.start)&&has(g.target)&&+g.start!==+g.target&&has(now)){
    const pct=Math.round(Math.min(1,Math.max(0,(now-g.start)/(g.target-g.start)))*100);
    const p=el('progress','');p.max=100;p.value=pct;p.setAttribute('aria-label','Progresso');el('small',pct+'% da meta')
   }
   if(g.source)el('small','Automático · '+names[g.source]);
   if(g.habit){
    const week=el('div','');week.className='week23';
    for(let i=6;i>=0;i--){const d=new Date(today+'T12:00');d.setDate(d.getDate()-i);const day=local14(d).slice(0,10),hit=hist.some(h=>h.day===day),s=document.createElement('span');s.textContent=day.slice(-2)+(hit?' ✓':' ·');if(hit)s.className='on23';week.append(s)}
    if(!g.done&&!g.source)action(checked?'Desmarcar hoje':'Marcar hoje',()=>mutate(g.id,x=>{x.history=hist.filter(h=>h.day!==today);if(!checked)x.history.push({day:today});x.current=String(x.history.length)}))
   }else if(!g.done&&!g.source){
    const input=el('input','');input.type='number';input.min='0';input.step='any';input.placeholder='Valor de hoje · '+g.unit;input.setAttribute('aria-label','Valor de hoje');input.required=true;
    action('Salvar evolução',()=>{if(input.reportValidity())mutate(g.id,x=>{x.current=input.value;x.history=[...(x.history||[]).filter(h=>h.day!==today),{day:today,value:x.current}]})})
   }
   if(hist.length){
    const details=el('details','');details.innerHTML='<summary>Histórico · '+hist.length+' dia(s)</summary>';
    for(const h of [...hist].reverse()){const p=document.createElement('p');p.textContent=date14(h.day)+' · '+(g.habit?'Realizado':h.value+' '+g.unit);details.append(p)}
   }
   action('Editar objetivo',()=>{
    if(card.querySelector('form'))return
    const f=el('form','');f.className='goalEdit126'
    f.innerHTML='<label>Nome<input name="label126" maxlength="90" required></label><label>Meta<input name="limit126" type="number" min="0" step="any"></label><label>Prazo opcional<input name="due126" type="date"></label><label>Progresso<select name="mode126"><option value="manual">Marcar manualmente</option><option value="auto">Usar registros do Diário</option></select></label><small></small><button type="submit">Salvar alterações</button><button type="button">Cancelar</button>'
    const {label126:l,limit126:v,due126:d,mode126:m}=f.elements
    l.value=g.title;v.value=g.target||'';d.value=g.date||''
    if(g.habit){v.min='1';v.step='1';v.required=true}
    if(g.source&&!g.habit)v.required=true
    if(g.challenge||g.source==='training'||!g.habit||g.done)m.parentElement.hidden=true
    m.value=g.source?'auto':'manual'
    const hint=f.querySelector('small')
    m.onchange=()=>{hint.textContent=m.value==='auto'?'Conta dias de registro desde a criação. Marcações manuais ficam guardadas separadamente.':'No modo manual, marque apenas os dias em que cumpriu o objetivo.'}
    if(!m.parentElement.hidden)m.onchange()
    f.querySelector('button[type=button]').onclick=()=>f.remove()
    f.onsubmit=e=>{
     e.preventDefault()
     if(!l.value.trim()||(!g.habit&&v.value!==''&&g.start!==''&&+g.start===+v.value)){hint.textContent='Confira o nome e escolha uma meta diferente do valor inicial.';return}
     mutate(g.id,x=>{
      x.title=l.value.trim();x.target=v.value;x.date=d.value
      if(!m.parentElement.hidden&&!!x.source!==(m.value==='auto')){
       if(x.source){x.source='';x.history=x.manual126||[];x.current=String(x.history.length)}
       else{x.manual126=x.history||[];x.source='log'}
      }
     })
    }
    l.focus()
   })
   if(g.source&&!g.done){
    el('small',g.source==='log'?'Cada dia com registro conta uma vez. Para treinos, selecione Dias de treino em um novo objetivo.':'Atualizado pelas medidas registradas no Diário.')
    action('Abrir Diário',()=>{byId('fullLog').open=true;byId('fullLog').scrollIntoView({block:'start'})})
   }
   if(g.habit&&hist.length)action('Criar cartão',()=>share(hist.length))
   if(!g.challenge||g.done||hist.length>=+g.target)action(g.done?'Reabrir':'Concluir',()=>finish(g));
   action('Excluir',async()=>{const key=GKEY;if(await ask23('Excluir este objetivo e o histórico dele?','Excluir')&&key===GKEY&&entitled())delGoal(g.id)})
  }
  updateHomePanel()
 }
 const draw=window.drawTracking;
 window.drawTracking=function(){draw();if(entitled())render()};
 const prior=window.paintAccount;
 window.paintAccount=function(){prior();if(!entitled()){hero.replaceChildren();hub.replaceChildren();editor.open=false;source.value='';configure();byId('cancelEdit23').click();byId('pushTip10').hidden=true;byId('goalError23').textContent='';byId('preview23').textContent='';byId('days23').value='';byId('med115').value='';byId('period23').hidden=true}}
 function publicGoals(){
  if(!entitled())return [];
  const entries=records();
  return readList(GKEY).map(g=>linked(g,entries)).map(g=>{
   const current=g.habit?(g.history||[]).length:(g.current??g.start);
   const pct=g.done?100:g.target!==''&&g.start!==''&&+g.start!==+g.target?Math.round(100*(current-g.start)/(g.target-g.start)):NaN;
   return {title:g.title,pct:Math.max(0,Math.min(100,pct))}
  }).filter(g=>Number.isFinite(g.pct))
 }
 return {add,render,publicGoals}
})();
renderGoals=journey23.render;addGoal=journey23.add;

// Diário alimentar privado
const food114=(()=>{
 const fields={kcal:['Calorias','kcal','#7837b4'],protein:['Proteínas','g','#188363'],carbs:['Carboidratos','g','#bd671c'],fat:['Gorduras','g','#b8416c'],water:['Água','ml','#1979b6']}
 const keys=Object.keys(fields),macros=keys.slice(0,4),types=['Café da manhã','Almoço','Lanche','Jantar','Ceia','Outra refeição']
 const key=()=> 'doseCerta.food114.'+member.id
 const read=()=>readList(key())
 const fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:2})
 const value=(x,k)=>x[k]==null?'—':fmt(x[k])+' '+fields[k][1]
 const detail=x=>keys.filter(k=>x[k]!=null).map(k=>fields[k][0]+' '+value(x,k)).join(' · ')
 const shift=(date,n)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return local14(d).slice(0,10)}
 const dialog=byId('foodDialog114')||document.body.appendChild(Object.assign(document.createElement('dialog'),{id:'foodDialog114',className:'dc-sheet'}))
 let uid='',date='',metric='kcal',period=7,historyOpen=false,lastDay=day15()
 function reset(){uid=date='';metric='kcal';period=7;historyOpen=false;dialog.close();dialog.replaceChildren()}
 function days(items,entries){
  const map=new Map()
  function day(at){
   if(!map.has(at))map.set(at,{at,kind:'nutrition',meals:[]})
   return map.get(at)
  }
  for(const x of entries){
   if(x.date&&x.water!=null&&x.water!==''&&Number.isFinite(+x.water)&&+x.water>=0)day(x.date).water=Math.round(x.water*1000)
  }
  for(const x of items){
   if(x.kind==='water')day(x.date).water=x.water
   if(x.kind!=='meal')continue
   const row=day(x.date)
   row.meals.push(x)
   for(const k of macros)if(x[k]!=null)row[k]=Math.round(((row[k]||0)+x[k])*100)/100
  }
  for(const row of map.values())row.meals.sort((a,b)=>types.indexOf(a.type)-types.indexOf(b.type))
  return map
 }
 function rows(){return [...days(read(),getDiaryEntries()).values()]}
 function report(list,notes){
  if(!list.length)return ''
  const means=keys.map(k=>{
   const valid=list.filter(x=>x[k]!=null)
   if(!valid.length)return ''
   return '<tr><td>'+fields[k][0]+'</td><td>'+value({[k]:valid.reduce((n,x)=>n+x[k],0)/valid.length},k)+'</td><td>'+valid.length+'</td></tr>'
  }).join('')
  return '<h3>Alimentação e hidratação</h3><p>Somente valores informados. Dias com registros parciais entram nas médias.</p>'+
   (means?'<table><thead><tr><th>Indicador</th><th>Média diária</th><th>Dias</th></tr></thead><tbody>'+means+'</tbody></table>':'')
 }
 function line(row,notes){
  return '<div class="line16"><b>'+date14(row.at)+' · Alimentação e hidratação</b><p>'+detail(row)+'</p>'+
   row.meals.map(x=>'<p>'+esc(x.type)+(notes?' · '+esc(x.title)+' '+esc((x.ingredients||[]).map(i=>i.name+' '+i.amount+' '+i.unit).join(', ')):'')+(detail(x)?' · '+detail(x):'')+'</p>').join('')+'</div>'
 }
 function chart(map,goal){
  const points=Array.from({length:period},(_,i)=>shift(date,i+1-period))
  const vals=points.map(d=>map.get(d)?.[metric]),valid=vals.filter(x=>x!=null)
  const cap=Math.max(1,...valid,goal[metric]||0)
  const mean=valid.length?fmt(valid.reduce((n,x)=>n+x,0)/valid.length)+' '+fields[metric][1]:'—'
  return `<div class="controls114"><select aria-label="Indicador do histórico" id="metric114">${keys.map(k=>'<option value="'+k+'" '+(metric===k?'selected':'')+'>'+fields[k][0]+'</option>').join('')}</select><select aria-label="Período" id="period114">${[7,14,30].map(n=>'<option value="'+n+'" '+(n===period?'selected':'')+'>'+n+' dias</option>').join('')}</select></div>
  <p>Média diária <b>${mean}</b> · ${valid.length} de ${period} dias com dados</p>
  <div class="bars114" style="--tone:${fields[metric][2]}">${vals.map((v,i)=>'<div style="height:'+(v==null?0:Math.max(2,100*v/cap))+'%" title="'+date14(points[i])+' · '+value({[metric]:v},metric)+'"></div>').join('')}${goal[metric]?'<span style="bottom:'+100*goal[metric]/cap+'%"></span>':''}</div>
  <div class="row114"><small>${date14(points[0])}</small><small>${date14(date)}</small></div>
  ${goal[metric]?'<small>Linha tracejada · meta atual de '+value(goal,metric)+'</small>':''}
  <p>Toque em uma data para consultar ou alterar o dia.</p>
  ${points.reverse().filter(d=>map.has(d)).map(d=>'<button class="day114" data-day="'+esc(d)+'"><b>'+date14(d)+'</b><span>'+value(map.get(d),metric)+'</span></button>').join('')||'Nenhum registro neste período.'}`
 }
 function render(){
  const box=byId('food114')
  if(!box||!entitled())return
  if(uid!==member.id){reset();uid=member.id;date=day15()}
  if(date===lastDay&&!dialog.open)date=day15()
  lastDay=day15()
  const items=read(),map=days(items,getDiaryEntries()),row=map.get(date)||{meals:[]},goal=items.find(x=>x.kind==='goals')||{}
  const bar=k=>'<progress aria-label="'+fields[k][0]+'" style="--tone:'+fields[k][2]+'" max="'+(goal[k]||1)+'" value="'+(goal[k]?row[k]||0:0)+'"></progress>'
  const target=k=>goal[k]?'<small> de '+value(goal,k)+'</small>':''
  box.innerHTML=`<div class="row114"><h3>Alimentação e água</h3><button data-act="goals">Metas</button></div>
  <div class="nav114"><button data-act="prev" aria-label="Dia anterior">‹</button><input type="date" id="date114" aria-label="Data da alimentação" value="${date}" max="${day15()}"><button data-act="next" aria-label="Próximo dia" ${date>=day15()?'disabled':''}>›</button>${date!==day15()?'<button data-act="today">Hoje</button>':''}</div>
  <section class="energy114"><div class="row114"><span>Energia registrada</span><span>${row.meals.length} ${row.meals.length===1?'refeição':'refeições'}</span></div><strong>${value(row,'kcal')}</strong>${target('kcal')}${goal.kcal?bar('kcal'):''}</section>
  <div class="macros114">${macros.slice(1).map(k=>'<div><small>'+fields[k][0]+'</small><b>'+value(row,k)+'</b>'+bar(k)+(goal[k]?'<small>Meta '+value(goal,k)+'</small>':'')+'</div>').join('')}</div>
  <div class="water114"><div class="row114"><span><b>Água · ${value(row,'water')}</b>${target('water')}</span><button data-act="water">Ajustar</button></div>${goal.water?bar('water'):''}
  <div class="row114">${[150,250,500].map(n=>'<button data-ml="'+n+'">+ '+n+' ml</button>').join('')}</div></div>
  <p id="status114" role="status"></p>
  ${row.meals.map(x=>'<button class="meal114" data-meal="'+esc(x.id)+'"><b>'+esc(x.type)+' · '+esc(x.title)+'</b><small>'+detail(x)+'</small><span>Editar ›</span></button>').join('')}
  <button class="dc-button" data-act="meal">＋ Adicionar refeição</button>
  <p>Totais dos valores preenchidos. O traço indica dado ausente.</p>
  <details id="history114" ${historyOpen?'open':''}><summary>Histórico e gráficos</summary>${chart(map,goal)}</details>`
  diario129.reuse(box,items,x=>edit('meal',{...x,id:null}));byId('history114').ontoggle=e=>{if(e.target.isConnected)historyOpen=e.target.open}
  byId('date114').onchange=e=>{if(e.target.value&&e.target.validity.valid){date=e.target.value;render()}else e.target.value=date}
  byId('metric114').onchange=e=>{metric=e.target.value;historyOpen=true;render()}
  byId('period114').onchange=e=>{period=+e.target.value;historyOpen=true;render()}
  box.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||!entitled()||uid!==member.id)return
   const {act,day,ml,meal}=b.dataset
   if(day||['prev','next','today'].includes(act)){
    date=day||(act==='today'?day15():shift(date,act==='prev'?-1:1));if(day)historyOpen=false
    render();if(day)box.scrollIntoView({block:'start'});return
   }
   if(ml){
    const total=(days(read(),getDiaryEntries()).get(date)?.water||0)+Number(ml)
    save({kind:'water',date,water:total},false,byId('status114'))
   }else if(meal)edit('meal',items.find(x=>x.id===meal))
   else if(act==='water')edit('water',{water:row.water})
   else if(act==='goals')edit('goals',goal)
   else if(act==='meal')edit('meal',{})
  }
 }
 function save(item,remove,out){
  if(!entitled()||member.id!==uid)return
  const list=read().filter(x=>item.kind==='meal'?x.id!==item.id:item.kind==='water'?x.kind!=='water'||x.date!==item.date:x.kind!=='goals')
  if(!remove)list.push(item)
  try{persist(key(),list)}catch{out.textContent='Sem espaço para salvar neste aparelho.';return}
  if(item.date)date=item.date
  dialog.close();dialog.replaceChildren();render();drawTracking();hub123.paint()
  byId('status114').textContent=remove?'Registro excluído.':item.kind==='water'?'Água atualizada.':'Alterações salvas.'
 }
 function edit(kind,x){
  const meal=kind==='meal',water=kind==='water',goal=kind==='goals'
  const title=meal?(x.id?'Editar refeição':'Adicionar refeição'):water?'Ajustar água':'Metas diárias'
  const ids=meal?macros:water?['water']:keys
  dialog.innerHTML=`<div class="dc-card"><div class="dc-sheet-head"><h2>${title}</h2><button aria-label="Fechar">×</button></div>
   <form><p>${goal?'Preencha as metas que você definiu. Deixe em branco para retirar uma meta.':water?'Informe o total do dia em ml. Ele substitui o valor anterior.':'Use os valores da porção consumida. Deixe em branco o que você não souber.'}</p>
   ${!goal?'<label>Data<input type="date" required name="day" max="'+day15()+'" value="'+date+'" '+(water?'readonly':'')+'></label>':''}
   ${meal?'<label>Refeição<select name="type">'+types.map(t=>'<option '+(x.type===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>O que você comeu?<input name="food" required maxlength="120" value="'+esc(x.title)+'" placeholder="Ex. Arroz, feijão e frango"></label>':''}
   <div class="inputs114">${ids.map(k=>'<label>'+fields[k][0]+' ('+fields[k][1]+')<input inputmode="'+(k==='water'?'numeric':'decimal')+'" name="'+k+'" maxlength="10" '+(water?'required':'')+' placeholder="—" value="'+(x[k]!=null?esc(String(x[k]).replace('.',',')):'')+'"></label>').join('')}</div>
   <p role="alert"></p><button class="dc-button">Salvar</button>${meal&&x.id?'<button type="button" class="dc-button dc-secondary">Excluir refeição</button>':''}</form></div>`
  dialog.querySelector('button').onclick=()=>dialog.close()
  const f=dialog.querySelector('form'),a=f.elements,out=f.querySelector('[role=alert]')
  if(meal&&x.id)f.querySelector('[type=button]').onclick=async()=>{if(await ask23('Excluir esta refeição?','Excluir')&&f.isConnected&&dialog.open)save(x,true,out)}
  if(meal){diario129.food(f,x);window.plate128?.(f)}
  f.onsubmit=e=>{
   e.preventDefault()
   const item={kind}
   if(!goal)item.date=a.day.value
   if(meal){
    item.favorite=a.favorite129.checked;item.ingredients=f.ingredients();item.id=x.id||crypto.randomUUID();item.type=a.type.value;item.title=a.food.value.trim()
    if(!item.title){out.textContent='Descreva a refeição.';return}
   }
   for(const k of ids){
    const v=a[k].value.trim().replace(',','.')
    if(!v)continue
    if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(v)||goal&&+v===0||k==='water'&&!Number.isInteger(+v)){
     out.textContent='Confira o valor de '+fields[k][0].toLowerCase()+'.';a[k].focus();return
    }
    item[k]=Number(v)
   }
   save(item,false,out)
  }
  dialog.showModal();dialog.scrollTop=0
 }
 function waterOn(d){if(!entitled())return;date=d&&d<=day15()?d:day15();render();edit('water',days(read(),getDiaryEntries()).get(date)||{})}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&entitled()&&!dialog.open&&lastDay!==day15())render()})
 return {render,reset,rows,report,line,waterOn}
})();


;(()=>{
 const box=byId('check126');if(!box)return
 const fields=[...box.querySelectorAll('input')],out=box.querySelector('textarea')
 const clear=()=>{out.value='';out.hidden=true}
 for(const f of fields){f.autocomplete='off';f.oninput=clear}
 byId('prepare126').onclick=()=>{
  out.hidden=false
  out.value=fields.map((f,i)=>['Produto','Concentração','Receita','Seringa'][i]+' — '+(f.value.trim()||'a confirmar')).join('\n')+'\nPode conferir se a apresentação corresponde à receita, se a seringa é adequada e me mostrar a marcação exata?'
  out.select()
 }
 byId('reset126').onclick=()=>{fields.forEach(f=>f.value='');clear()}
 window.addEventListener('pagehide',byId('reset126').onclick)
 const prev=window.setMember
 window.setMember=function(next){if(member?.id===next?.id)return prev(next);byId('reset126').click();const r=prev(next);window.minhaDose?.reset();return r}
})()
