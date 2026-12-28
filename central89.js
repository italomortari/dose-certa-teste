window.central89=(()=>{
 const sources=["https://www.gov.br/saude/pt-br/assuntos/saude-brasil/publicacoes-para-promocao-a-saude/guia_alimentar_populacao_brasileira_2ed.pdf/view","https://www.gov.br/saude/pt-br/assuntos/saude-brasil/eu-quero-me-exercitar/documentos/pdf/guia_atividade_fisica_populacao_brasileira.pdf/%40%40download/file#page=25","https://bvsms.saude.gov.br/transtornos-da-alimentacao-5/","https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2025/anvisa-determina-apreensao-de-lotes-de-medicamentos-falsificados/","https://www.gov.uk/government/publications/glp-1-medicines-for-weight-loss-and-diabetes-what-you-need-to-know/glp-1-medicines-for-weight-loss-and-diabetes-what-you-need-to-know","https://pmc.ncbi.nlm.nih.gov/articles/PMC8399582/","https://www.niddk.nih.gov/health-information/weight-management/prescription-medications-treat-overweight-obesity"]
 sources.push('https://consultas.anvisa.gov.br/#/bulario/')
 const names=['Ministério da Saúde · Guia alimentar','Ministério da Saúde · Atividade física','Biblioteca Virtual em Saúde · MS','Anvisa · Falsificações','MHRA · Reino Unido','PubMed Central · Revisão sobre composição corporal','NIDDK · Medicamentos','Anvisa · Bulário Eletrônico']
 const articles=[
 ['Medicamentos','Como agem os princípios ativos?','Semaglutida e liraglutida atuam no receptor de GLP-1. A tirzepatida atua também no receptor de GIP. Esses sinais participam da regulação do apetite e da saciedade. Confira as diferenças entre os medicamentos no guia completo.',6,[1,2],'pharma128'],
 ['Segurança','Como conferir o medicamento?','Confira o nome, a concentração e a apresentação na embalagem e na receita. Se houver diferença, esclareça com o farmacêutico ou médico antes de usar.',7,[8,10]],
 ['Efeitos adversos','O que observar durante o tratamento?','Náusea, diarreia e prisão de ventre podem ocorrer com medicamentos que atuam no GLP-1. Anote quando começaram e converse com a equipe. Dor abdominal intensa e persistente exige atendimento urgente.',4,[1,6]],
 ['Alimentação','Como organizar as refeições?','Planeje as compras e reserve tempo para comer com atenção. Arroz, feijão, frutas e verduras são exemplos de alimentos in natura ou minimamente processados que podem compor as refeições.',0,[4,7]],
 ['Atividade física','Como incluir movimento no dia?','Caminhar até uma loja, dançar e pedalar são formas de se movimentar. Escolha uma atividade que você aprecia e respeite seus limites. Registre no Diário como se sentiu.',1,[3,5]],
 ['Bioimpedância','O que muda entre exames?','A balança usa a passagem de uma corrente elétrica para estimar a composição corporal. A hidratação pode alterar a estimativa de gordura e massa livre de gordura. Compare exames em condições semelhantes.',5,[4,9]],
 ['Gravidez','Quando falar com a equipe?','Ao planejar uma gravidez, suspeitar de gestação ou amamentar, avise quem acompanha o tratamento. Confira as restrições da bula e converse sobre contracepção antes de usar esses medicamentos.',4,[1,10],'pregnancyCard'],
 ['Saúde mental','Quando buscar apoio para comer melhor?','Se episódios de perda de controle ao comer se repetem ou causam sofrimento, procure acolhimento em uma unidade de saúde. Anotar como você se sentiu pode ajudar na conversa, sem culpa ou julgamento.',2,[3,4]],
 ['Procedência','Como checar a origem?','Verifique o registro, o lote e os alertas de falsificação da Anvisa. Guarde a nota fiscal. Em caso de suspeita, não use o produto e procure orientação na farmácia.',3,[10,1]],
 ['Papo Reto','Mito ou verdade? Toda mudança no peso é gordura?','Mito. Água e outros componentes também fazem parte do peso. Uma pesagem isolada não mostra o que mudou. Veja mais perguntas no Papo Reto.',5,[5,3],'papo'],
 ['Fontes oficiais','Onde encontrar a bula?','Busque pelo nome do produto ou princípio ativo no Bulário Eletrônico da Anvisa. Confira o fabricante e a apresentação antes de abrir a bula do paciente. Na biblioteca você também encontra estudos e referências.',7,[8,0],'informacoes']
 ]
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const host=document.createElement('section')
 host.id='library89';host.className='dc-card'
 byId('pharma128').before(host)
 const add=(parent,tag,str,fn)=>{
  const el=document.createElement(tag);el.textContent=str;parent.append(el)
  if(fn){el.type='button';el.onclick=fn}
  return el
 }
 let owner
 function reset(){
  const id=member?.id||'guest'
  if(owner===id)return
  owner=id;host.replaceChildren()
  const key='dc89.cdc.'+id,storage=member?localStorage:sessionStorage
  const state=stored(key,storage)||{fav:[],recent:[]}
  const save=()=>{try{persist(key,state,storage)}catch{status.textContent='Não foi possível salvar neste aparelho.'}}
  const search=add(host,'input','');search.type='search';search.placeholder='Pesquisar assunto ou medicamento';search.setAttribute('aria-label','Pesquisar na Central')
  const tabs=add(host,'div','');tabs.className='tabs123'
  const status=add(host,'small','');status.setAttribute('role','status')
  const list=add(host,'div','')
  let mode='Todos'
  function draw(active=-1){
   tabs.replaceChildren();list.replaceChildren()
   for(const s of ['Todos','Favoritos','Histórico'])add(tabs,'button',s,()=>{mode=s;draw()}).setAttribute('aria-pressed',mode===s)
   const ids=mode==='Histórico'?state.recent:mode==='Favoritos'?state.fav:articles.map((_,i)=>i)
   const terms=normalize(search.value.trim()).split(/\s+/)
   const matches=ids.filter(i=>{
    if(!articles[i])return false
    const [cat,q,a,src,,deep]=articles[i]
    const hay=normalize([cat,q,a,names[src],byId(deep||'')?.textContent].join(' '))
    return terms.every(w=>hay.includes(w))
   })
   status.textContent=(matches.length?matches.length+' de 11 temas':'Nenhum resultado')+' · '+(member?'Salvos neste aparelho':'Nesta sessão de visitante')
   if(mode==='Histórico'&&ids.length)add(list,'button','Limpar histórico',()=>{state.recent=[];save();draw()})
   for(const i of matches){
    const [cat,q,a,src,related,deep]=articles[i]
    const d=add(list,'details',''),summary=add(d,'summary',cat)
    add(summary,'span',q)
    add(d,'p',a)
    const link=add(d,'a',names[src]+' ↗');link.href=sources[src];link.target='_blank';link.rel='noopener noreferrer';link.className='dc-source'
    const date='2026-12-28'
    add(d,'small','Revisão editorial · '+date.split('-').reverse().join('/')+(Date.now()>Date.parse(date)+180*86400000?' · Revisão vencida. Confira a fonte atualizada.':'')+' · Revisão clínica pendente.')
    const fav=add(d,'button','',()=>{
     state.fav=state.fav.includes(i)?state.fav.filter(x=>x!==i):[i,...state.fav]
     save();if(mode==='Favoritos')draw();else mark()
    })
    function mark(){fav.textContent=state.fav.includes(i)?'★ Remover dos favoritos':'☆ Favoritar';fav.setAttribute('aria-pressed',state.fav.includes(i))}
    mark()
    if(deep)add(d,'button','Abrir conteúdo completo',()=>byId(deep)?openPart('guia',deep):switchTab(deep))
    add(d,'small','Leia também')
    for(const j of related)add(d,'button',articles[j][0],()=>{mode='Todos';search.value='';draw(j)})
    d.ontoggle=()=>{
     if(!d.open||!d.isConnected||owner!==id)return
     state.recent=[i,...state.recent.filter(x=>x!==i)];save()
    }
    if(active===i){d.open=true;summary.focus();summary.scrollIntoView({block:'center'})}
   }
  }
  search.oninput=()=>draw();draw()
 }
 reset()
 return {reset}
})()
window.notify89=(()=>{
 const labels={med:'Medicamentos',visit:'Consultas',training:'Treinos',food:'Alimentação',water:'Hidratação',procedure:'Procedimentos',other:'Outros lembretes',follow:'Novos seguidores',like:'Curtidas',reply:'Comentários',mention:'Menções',version:'Atualizações do app',news:'Comunicados administrativos'}
 const account=['follow','like','reply','mention','version','news']
 const key=()=> 'dc89.notify.'+(member?.id||'guest')
 const read=()=>stored(key())||{}
 const allow=k=>read()[k]!==false
 function category(r){
  if(r.med115)return 'med'
  return r.topic89||({'Outro medicamento':'med',Consulta:'visit',Treino:'training','Plano alimentar':'food','Tratamento estético':'procedure','Hidratação':'water','Alimentação':'food'})[r.kind128]||'other'
 }
 const enabled=r=>r.enabled!==false&&allow(category(r))
 function schedule(rows,tz,interval){
  const slots=rows.filter(enabled).map(r=>({d:r.date,t:r.time,i:interval(r)}))
  return {tz,items:[...new Map(slots.map(x=>[JSON.stringify(x),x])).values()]}
 }
 let ticket=0
 async function sync(draft){
  const id=member?.id,k=key(),n=++ticket
  if(!id)return
  let copy={...draft}
  if(remote){
   const headers=await api('vault22')
   if(n!==ticket||id!==member?.id)return
   const settings=draft?Object.fromEntries(account.map(a=>[a,draft[a]!==false])):null
   const r=await fetch(config.url+'/rest/v1/rpc/preferences129',{method:'POST',headers,body:JSON.stringify({settings}),cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!r.ok)throw Error()
   const values=await r.json()
   if(n!==ticket||id!==member?.id)return
   copy={...(draft||read())}
   for(const a of account)copy[a]=values[a]!==false
  }
  if(draft||remote)persist(k,copy)
 }
 return {labels,category,enabled,allow,schedule,sync}
})()
