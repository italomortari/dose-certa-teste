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
 const out=parseBio16(data.text);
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
   const rows=Object.entries(result).filter(([k])=>!f.elements[k].value);
   status.textContent=rows.length?'Marque apenas as leituras corretas. Confira a data e as unidades antes de salvar.':'Nenhuma medida nova identificada. Recorte a tabela ou preencha manualmente.';
   if(rows.length){
    list.innerHTML=rows.map(([k,x])=>`<label><input type="checkbox" value="${k}"> ${fieldTitle(k)} · ${fmt14(x.v)}<small>${esc(x.raw)}</small></label>`).join('')+'<button type="button" class="dc-button">Preencher selecionadas</button>';
    list.querySelector('button').onclick=()=>{
     let count=0;
     for(const [k,x] of rows)if(list.querySelector('[value="'+k+'"]').checked&&!f.elements[k].value){f.elements[k].value=String(x.v).replace('.',',');count++}
     if(!count){status.textContent='Selecione medidas que ainda estão em branco.';return}
     list.replaceChildren();status.textContent=count+' medida(s) preenchida(s). Revise o formulário e salve.';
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
