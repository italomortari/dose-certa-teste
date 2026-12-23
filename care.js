// Vínculo, benefício e relatório são ações independentes.
(()=>{
 const button=byId('care120'),dlg=document.createElement('dialog')
 dlg.className='dc-sheet';dlg.id='careSheet';dlg.setAttribute('aria-labelledby','careTitle')
 dlg.innerHTML='<header><h2 id="careTitle"></h2><button aria-label="Fechar">×</button></header><div id="careBody"></div><p role="status"></p>'
 document.body.append(dlg)
 const body=byId('careBody'),msg=dlg.lastChild
 let owner,seq=0
 dlg.querySelector('button').onclick=()=>dlg.close()
 function reset(){body.onchange=null;seq++;body.replaceChildren();body.inert=false;msg.textContent=''}
 dlg.onclose=()=>{if(!dlg.open)reset()}
 const paint=window.paintAccount
 window.paintAccount=function(){
  paint()
  button.hidden=!member||!remote
  button.textContent=isBusiness()?'Meus pacientes e código de indicação':'Acompanhamento e código de indicação'
  if(dlg.open&&owner!==member?.id){reset();dlg.close()}
 }
 const errors={invalid_code:'Código inválido ou indisponível. Confira com o profissional.',used:'Você já usou um código de teste.',existing_plan:'Seu PRO atual já cobre este benefício.',denied:'Acesso indisponível. Atualize a lista.',linked:'Já existe um vínculo. Confira a lista antes de solicitar novamente.',session:'Entre novamente com uma conta confirmada.'}
 async function call(op,args={}){
  const token=seq,headers=await api('vault22')
  const check=()=>{if(token!==seq||!dlg.open||owner!==member?.id)throw Error()}
  check()
  const r=await fetch(config.url+'/rest/v1/rpc/care_120',{method:'POST',headers,body:JSON.stringify({q:{op,...args}}),cache:'no-store',signal:AbortSignal.timeout(20000)})
  check();const data=await r.json();check()
  if(!r.ok)throw Error(errors[data.message]||'Não foi possível concluir. Atualize para conferir o resultado.')
  return data
 }
 async function run(fn){
  if(body.inert)return
  const token=seq
  body.inert=true;msg.textContent='Aguarde…'
  try{await fn();if(token===seq)msg.textContent=''}
  catch(e){if(token===seq){msg.textContent=e instanceof Error&&Object.values(errors).includes(e.message)?e.message:'Confira sua conexão e atualize para verificar o resultado.';msg.scrollIntoView({block:'nearest'})}}
  finally{if(token===seq)body.inert=false}
 }
 function el(tag,text='',parent=body){const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
 function action(label,fn,parent=body,main=false){
  const b=el('button',label,parent);b.className='dc-button'+(main?'':' dc-secondary');b.type='button';b.onclick=()=>run(fn);return b
 }
 function page(title){body.onchange=null;
  byId('careTitle').textContent=title;body.replaceChildren();dlg.scrollTop=0
 }
 function card(title){const a=el('section');el('h3',title,a);return a}
 async function list(note=''){
  const data=await call('list'),pro=isBusiness()
  page(pro?'Meus pacientes':'Acompanhamento')
  if(note)el('strong',note)
  el('small','Teste fechado · Use apenas dados fictícios.')
  if(pro){
   const a=card('Seu código de indicação')
   if(!data.verified)el('p','Envie seus dados na Rede e aguarde a verificação para gerar seu código.',a)
   else{
    el('p','Cada conta pessoal elegível pode testar o PRO por 30 dias. O código não dá acesso ao Diário.',a)
    if(data.code){
     const code=el('code',data.code,a)
     action('Copiar código',async()=>{try{await navigator.clipboard.writeText(data.code);code.textContent=data.code+' ✓'}catch{code.focus();el('p','Toque e segure o código para copiar.',a)}},a,true)
    }
    action(data.code?'Substituir código':'Gerar código',async()=>{
     if(data.code&&!await ask23('O código antigo deixará de funcionar. Vínculos e testes ativos serão mantidos.','Substituir'))return
     await call('generate');await list()
    },a,!data.code)
   }
  }else{
   const a=card('Recebeu um código?')
   el('p','Confira o nome do profissional antes de continuar. Você escolhe se quer pedir acompanhamento.',a)
   const input=el('input','',a);input.placeholder='Código de indicação';input.setAttribute('aria-label',input.placeholder);input.autocomplete='off';input.maxLength=24
   action('Conferir código',async()=>{
    const code=input.value.toUpperCase().replace(/[\s-]/g,'')
    if(!/^[A-F0-9]{14}$/.test(code))throw Error(errors.invalid_code)
    const info=await call('lookup',{code})
    page('Indicação');const box=card(info.label)
    if(data.used||paid())el('p',data.used?'Teste por indicação já utilizado.':'Você já tem PRO ativo. Seu plano será mantido.',box)
    else{
     el('p','30 dias de PRO a partir de hoje, sem cobrança automática. Uma vez por conta. O prazo inclui os dias restantes do teste inicial. Nenhum vínculo será criado.',box)
     action('Ativar 30 dias grátis',async()=>{
      const r=await call('redeem',{code})
      setMember({...member,trialUntil:r.until})
      box.replaceChildren();el('strong','PRO ativado até '+shortDate(r.until)+'.',box);el('p',info.label,box)
     },box,true)
    }
    if(!info.linked){
     const link=card('Acompanhamento opcional')
     el('p','Ao solicitar, você compartilha seu nome com este profissional. Depois do aceite, você decide se envia um relatório.',link)
     action('Solicitar acompanhamento',async()=>{await call('request',{code});await list('Solicitação enviada.')},link)
    }else el('p','Confira o vínculo na lista de acompanhamento.')
    action('Voltar',()=>list())
   },a,true)
  }
  el('h3',pro?'Solicitações e pacientes':'Meus profissionais')
  if(!data.links.length)el('p','Nenhum vínculo por enquanto.')
  for(const x of data.links){
   const a=card(x.name),id=x.id
   el('small',!x.available?'Profissional indisponível':!x.accepted?'Aguardando aceite':x.sent?'Relatório enviado em '+shortDate(x.sent):'Vínculo ativo · Sem relatório',a)
   if(pro&&!x.accepted)action('Aceitar',async()=>{await call('accept',{id});await list('Vínculo aceito.')},a,true)
   if(x.sent){
    action('Ver relatório',async()=>{
     const r=await call('read',{id});page('Relatório');el('h3',x.name);el('small','Dados informados pelo paciente em '+shortDate(x.sent));el('pre',r.report);action('Voltar',()=>list())
    },a,true)
    if(!pro)action('Retirar relatório',async()=>{if(await ask23('Apagar o relatório compartilhado e manter o vínculo?','Retirar')){await call('clear',{id});await list('Relatório retirado.')}},a)
   }
   if(!pro&&x.accepted&&x.available)action(x.sent?'Atualizar relatório':'Preparar relatório',()=>{if(entitled())prepare(x);else{dlg.close();openProModal(false)}},a,!x.sent)
   const label=x.accepted?'Encerrar vínculo':pro?'Recusar':'Cancelar solicitação'
   action(label,async()=>{if(await ask23(x.accepted?'Encerrar o acesso e apagar o relatório compartilhado? Cópias já feitas não podem ser recuperadas. Seu plano não muda.':label+'?',label)){await call('remove',{id});await list('Vínculo removido.')}},a)
  }
  action('Atualizar lista',()=>list())
 }
 function prepare(x){
  page('Compartilhar relatório');el('h3','Para '+x.name)
  el('p','Selecione o período e as informações. A prévia mostra exatamente o que será enviado.')
  const span=el('select');span.setAttribute('aria-label','Período')
  for(const n of [30,90,0])span.add(new Option(n?'Últimos '+n+' dias':'Todo o histórico',n))
  const chosen={}
  for(const [key,name] of Object.entries({weight:'Peso',bio:'Outras medidas e bioimpedância',dose:'Medicamentos e locais',symptom:'Sintomas'})){
   const line=el('label'),check=el('input','',line);check.type='checkbox';line.append(name);chosen[key]=check
  }
  const view=el('pre')
  el('p','Esta cópia fica no servidor e substitui o relatório anterior. Só será atualizada quando você enviar outra. Você pode retirar o acesso, mas não apagar cópias já feitas pelo destinatário.')
  const send=action('Autorizar e enviar',async()=>{
   if(!entitled())return list()
   await call('send',{id:x.id,report:view.textContent});await list('Relatório enviado para '+x.name+'.')
  },body,true)
  action('Cancelar',()=>list())
  function preview(){
   const d=new Date();d.setDate(d.getDate()-Number(span.value)+1)
   const start=+span.value?local14(d).slice(0,10):'',lines=[]
   for(const r of [...trackLog(),...getDiaryEntries().map(v=>({...v,at:v.date,kind:'full'}))].sort((a,b)=>a.at.localeCompare(b.at))){
    const date=r.at.slice(0,10)
    if(date<start||date>day15())continue
    const bits=[]
    for(const [k,[name,unit]] of Object.entries(bioFields))if(chosen[k==='weight'?'weight':'bio'].checked&&r[k]!=null&&r[k]!==''&&Number.isFinite(+r[k]))bits.push(name+' '+fmt14(r[k])+' '+unit)
    if(chosen.dose.checked&&r.med&&r.med!=='Sem medicamento')bits.push([r.med,+r.dose>0?fmt14(r.dose)+' mg':'',r.route,r.site].filter(Boolean).join(' · '))
    if(chosen.symptom.checked){if(r.kind==='symptom')bits.push(describe14(r));if(Array.isArray(r.symptoms))bits.push(...r.symptoms)}
    if(bits.length)lines.push(date14(date)+' • '+bits.join(' · '))
   }
   const report=lines.join('\n')
   send.disabled=!report||report.length>60000
   view.textContent=report.length>60000?'Reduza o período ou a quantidade de informações.':report||'Nenhum registro selecionado.'
  }
  body.onchange=preview;preview()
 }
 button.onclick=()=>{
  if(!member||!remote)return
  reset();owner=member.id;page('Acompanhamento');action('Atualizar lista',()=>list());dlg.showModal();run(()=>list())
 }
})()
