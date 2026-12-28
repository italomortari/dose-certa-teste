// Some older mobile browsers have AbortController but no timeout helper.
if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout!=='function'&&typeof AbortController==='function'){
 AbortSignal.timeout=ms=>{
  const controller=new AbortController()
  setTimeout(()=>controller.abort(),ms)
  return controller.signal
 }
}
// Identidade e assinatura. Armazenamento local com backup privado opcional.
const config=window.DC_CONFIG || {online:true}, remote=config.online;
const memberKey='dc13.member.', sessionKey='dc13.session.'+(remote?'remote':'local');
const extraFields=['birth','phone','city','state','mainGoal','height','startWeight','treatment','started','clinician','conditions'];
const dayMs=86400000;
let member=null,offerBusiness=false,accountBusiness=false,planChoice='annual',busy=false;
const isBusiness=()=>member?.kind==='professional';
const isTrial=()=>member?.kind==='personal'&&Date.parse(member.trialUntil)>Date.now();
const lifetime22=()=>member?.kind==='personal'&&member.active===true&&member.paidUntil==='infinity';
const paid=()=>lifetime22()||member?.active===true&&Date.parse(member.paidUntil)>Date.now();
const kingEmail='teste2@dosecerta.app';
const secondTester=()=>({id:'king-test',name:'Marina Lima',email:kingEmail,kind:'personal'});
const testProfile=id=>!remote&&['italo','king-test'].includes(id);
const pro122=()=>isBusiness()&&member.verified===true&&paid();
const entitled=()=>pro122()||member?.kind==='personal'&&(testProfile(member.id)||paid()||isTrial());
const shortDate=value=>new Date(value).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
const visible=(id,show)=>{byId(id).hidden=!show;byId(id).classList.toggle('hidden',!show)};
function stored(key,storage=localStorage){try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}}
function persist(key,value,storage=localStorage){storage.setItem(key,JSON.stringify(value))}
const extraKey=id=>'dc13.details.'+id;
function getDetails(){return stored(extraKey(member.id))||{}}
function profileName(){return member?.id==='italo'?'Ítalo Mortari':member?.name||'Visitante'}
function accountStatus(){
 if(!member)return 'Visitante · acesso gratuito';
 if(pro122())return 'Profissional · PRO incluído';
 if(isBusiness())return !member.verified?'Profissional · verificação pendente':'Profissional · plano inativo';
 if(testProfile(member.id))return 'Dose Certa PRO';
 if(lifetime22())return 'PRO vitalício';
 if(paid())return 'PRO '+(member.plan==='annual'?'anual':'mensal')+' · até '+shortDate(member.paidUntil);
 if(isTrial())return 'PRO grátis até '+shortDate(member.trialUntil);
 return member.paidUntil?'Plano gratuito · PRO vencido':'Plano gratuito';
}
function setMember(next){
 clearTimeout(retry101);
 if(byId('restore101'))byId('restore101').hidden=true;
 const ownerChanged=member?.id!==next?.id
 if(ownerChanged){
  photoTicket129++;viewed129.clear()
  byId('professionalForm').reset();byId('professionalForm').querySelector('[type=submit]').disabled=false
  byId('networkEditor').open=false;byId('professionalDrafts').replaceChildren();portrait129('')
  byId('netFavorites').checked=false;byId('networkMessage').textContent=byId('professionalSubmitStatus').textContent=''
  for(const id of ['professionalSearch','professionalCity','professionalCategory','professionalState','netMode'])byId(id).value=''
 }
 member=next;
 if(ownerChanged)filterProfessionalInfo();
 isProActive=entitled();
 const suffix=member?.id==='italo'?'':'.'+(member?.id||'guest');
 STORAGE_KEY='dose_segura_diary_v1'+suffix;RKEY='doseCerta.reminders.v1'+suffix;GKEY='doseCerta.goals.v1'+suffix;
 if(member?.plan&&member.plan!=='network')planChoice=member.plan;
 syncProUI();
}
const rememberKey='dc.reopen.'+new URL('./',location.href).pathname;
let retry101,restoring101=false;
function pending101(){
 return remote&&!member&&!busy&&!!stored(sessionKey,sessionStorage)&&!byId('accountModal').open
}
function retryLogin101(){
 if(pending101())refreshMember(true)
}
function saveSession101(t){
 persist(rememberKey,{device:t.device,refresh:t.refresh,access:t.access,until:t.until})
}
function forget10(t){
 if(t?.device&&stored(rememberKey)?.device===t.device)localStorage.removeItem(rememberKey)
}
function resume10(){
 const active=stored(sessionKey,sessionStorage);
 if(!remote)return active;
 const saved=stored(rememberKey);
 if(active?.device&&active.device!==saved?.device)sessionStorage.removeItem(sessionKey);
 else if(active)return active;
 if(saved?.device&&saved.refresh){
  const token={device:saved.device,refresh:saved.refresh,access:saved.access,until:saved.access?saved.until||0:0};
  persist(sessionKey,token,sessionStorage);return token
 }
}
function keep10(keep){
 const t=stored(sessionKey,sessionStorage);
 if(!t?.refresh||!keep){localStorage.removeItem(rememberKey);return}
 t.device=crypto.randomUUID();
 saveSession101(t);
 persist(sessionKey,t,sessionStorage)
}
function watch10(){
 const here=stored(sessionKey,sessionStorage),saved=stored(rememberKey)
 if(here?.device&&saved?.device===here.device&&saved.refresh&&saved.refresh!==here.refresh&&saved.access&&saved.until>Date.now()){
  persist(sessionKey,saved,sessionStorage)
 }
 const token=stored(sessionKey,sessionStorage);
 if(token?.device&&stored(rememberKey)?.device!==token.device)logoutDemo()
}
// O verificador MFA pode substituir a sessão anterior do mesmo usuário.
let verifying12=false
function adopt12(result,id){
 const old=stored(sessionKey,sessionStorage)
 if(!old||!id||member?.id!==id||result.user?.id!==id||!result.access_token||!result.refresh_token||!(result.expires_in>0))throw Error('Confirme o acesso novamente.')
 const next={access:result.access_token,refresh:result.refresh_token,until:Date.now()+result.expires_in*1000}
 if(old.device&&stored(rememberKey)?.device===old.device){
  next.device=old.device
  saveSession101(next)
 }
 persist(sessionKey,next,sessionStorage)
}
async function renew10(previous){
 const refresh=async()=>{
  const cur=stored(sessionKey,sessionStorage);
  if(!cur||cur.refresh!==previous.refresh)throw Error('Sessão encerrada.');
  const latest=cur.device?stored(rememberKey):cur;
  if(!latest?.refresh||cur.device!==latest.device)throw Error('Entre novamente.');
  const next=latest.access&&latest.refresh!==cur.refresh&&latest.until>Date.now()+60000
   ?{...latest}:await authRequest('token?grant_type=refresh_token',{refresh_token:latest.refresh});
  if(!next?.refresh||stored(sessionKey,sessionStorage)?.refresh!==cur.refresh)throw Error('Sessão encerrada.');
  if(cur.device){
   if(stored(rememberKey)?.device!==cur.device)throw Error('Sessão encerrada.');
   next.device=cur.device;saveSession101(next)
  }
  persist(sessionKey,next,sessionStorage);
  return next
 };
 return previous.device&&navigator.locks?navigator.locks.request(rememberKey,refresh):refresh()
}
function initAccounts(){
 if(remote){
  byId('accountStatus').insertAdjacentHTML('beforebegin','<label id="stayWrap10" class="dc-accept"><input id="stay10" type="checkbox"><span><b>Manter conectado neste aparelho</b><br>Use só em um aparelho pessoal. Para encerrar, toque em Sair.</span></label>');
  byId('stayWrap10').insertAdjacentHTML('beforebegin','<button type="button" class="dc-button dc-secondary" id="forgot103">Esqueci minha senha</button>')
  byId('forgot103').onclick=recover103
  window.addEventListener('storage',e=>{if(!e.key||e.key===rememberKey)watch10()});
  window.addEventListener('pageshow',watch10);
  window.addEventListener('online',retryLogin101);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)retryLogin101()});
  byId('homeAccess').insertAdjacentHTML('afterend','<button type="button" id="restore101" class="dc-button dc-secondary" hidden></button>');
  byId('restore101').onclick=retryLogin101
 }
 if(remote){
  byId('homeAccessText').setAttribute('aria-live','polite');
  byId('personalFields').querySelector('p.fine').textContent='Nome, e-mail e plano ficam no servidor. O Diário e os campos opcionais ficam neste navegador. A cópia privada na nuvem é opcional.';
  const note=byId('accountModal').querySelector('#backPlans + p');
  if(note)note.textContent='Teste online · Use dados fictícios. O perfil público e as interações do Feed ficam no servidor.';
 }
 document.querySelectorAll('.localOnly').forEach(e=>e.hidden=remote);
 byId('accountModal').addEventListener('cancel',e=>{e.preventDefault();closeAccountModal()});
 byId('state').innerHTML=byId('proState').innerHTML;
 for(const id of ['birth','started'])byId(id).max=new Date().toLocaleDateString('sv-SE');
 const old=stored(DEMO_SESSION_KEY,sessionStorage);
 const saved=resume10();
 try{localStorage.removeItem(LEGACY_PRO_KEY);sessionStorage.removeItem(DEMO_SESSION_KEY)}catch{}
 if(remote){
   const fragment=new URLSearchParams(location.hash.slice(1));
   const failed=fragment.has('error')||fragment.has('error_code')||fragment.has('error_description');
   const returned=fragment.has('access_token')||fragment.has('refresh_token');
   const emailReturn=failed||returned||location.hash==='#entrar';
   if(emailReturn){
     // Discard email-link credentials. Only a normal login opens the private diary.
     history.replaceState({},'',location.pathname);
     if(!failed&&fragment.get('type')==='recovery'&&fragment.get('access_token')){
       reset103(fragment.get('access_token'))
     }else{
     openAccountModal('login',sessionStorage.getItem('dc13.pendingKind')==='professional');
     if(failed){
       byId('accountIntro').textContent='O link pode ter expirado ou já ter sido usado. Se você já confirmou o e-mail, tente entrar com sua senha.';
     }else if(fragment.get('access_token')&&fragment.get('type')==='signup'){
       byId('accountModalTitle').textContent='E-mail confirmado!';
       byId('accountIntro').textContent='Entre com o e-mail e a senha que você cadastrou no Dose Certa para concluir seu perfil.';
     }
   }
   }
   if(saved&&!emailReturn)refreshMember(true);
 }
 else if(saved?.email===kingEmail)setMember(secondTester());
 else if(saved?.email===DEMO_EMAIL||(!saved&&old?.email===DEMO_EMAIL&&old.role==='pro')){
   setMember(italo());persist(sessionKey,{email:DEMO_EMAIL},sessionStorage);
 }else if(saved?.email)setMember(stored(memberKey+saved.email));
 byId('accountForm').addEventListener('invalid',e=>{if(byId('healthDetails').contains(e.target))byId('healthDetails').open=true},true);
 const expire=()=>{
   if(member&&isProActive!==entitled()){closeAccountModal();closeReportModal();byId('medicalReportText').value='';syncExpired()}
   if(member&&isBusiness()&&member.active&&!paid()){member.active=false;paintAccount()}
   if(publicProfiles.some(p=>!isListed(p))){publicProfiles=publicProfiles.filter(isListed);filterProfessionalInfo()}
 };
 function syncExpired(){isProActive=entitled();syncProUI();if(byId('proModal').open)planView(false)}
 setInterval(expire,15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){expire();if(remote&&member)refreshMember();if(activeTab==='profissionais')loadProfessionalDirectory()}});
 setInterval(()=>{if(remote&&!document.hidden){if(member)refreshMember();if(activeTab==='profissionais')loadProfessionalDirectory()}},60000);
}
function italo(){return {id:'italo',name:'Ítalo Mortari',email:DEMO_EMAIL,kind:'personal'}}
function paintAccount(){
 vault22.paint();
 const business=isBusiness();
 if(byId('personal122'))visible('personal122',pro122());
 byId('userGreeting').textContent=member?(member.social?.nickname||profileName()):'Acesso gratuito';
 const display=member?.social?.nickname||profileName();
 byId('menuProfileName').textContent=display;
 const section=byId('social110');
 if(section){
  section.hidden=!member;
  byId('bio110').textContent=member?.social?.bio||'';
  byId('edit110').hidden=!(entitled()||business&&paid()&&member.verified);
 }
 if(byId('initials105'))byId('initials105').textContent=member?display.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase():'DC';
 byId('homeAccountCTA').onclick=member?openMenu:handleHomeAccount;
 byId('menuProfileStatus').textContent=accountStatus();
 const avatar=member?.social?.avatar;
 if(section&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(avatar||'')){
  const img=new Image();img.alt='';img.src=avatar;byId('initials105').replaceChildren(img)
 }
 visible('homeStats',isProActive);
 byId('homeHeading').textContent=business?'Seu perfil na Rede':isProActive?'Olá, '+profileName().split(/\s+/)[0]+'!':'Seu cuidado, no seu ritmo.';
 byId('homeCaption').textContent=pro122()?'Seu PRO pessoal está incluído. Use o Diário para seus registros e o Perfil para acompanhar pacientes.':business?'Gerencie seus contatos e a divulgação do seu atendimento.':isProActive?'Veja como está seu acompanhamento.':'Crie seu perfil PRO para acompanhar a evolução, registrar metas e receber lembretes.';
 byId('homeMain').textContent=business?'Minha área profissional':isProActive?'Abrir meu Diário →':member?'Escolher assinatura':'Experimentar 7 dias grátis →';
 byId('homeMain').onclick=business?handleHomeAccount:isProActive?()=>switchTab('diario'):()=>openProModal(false);
 visible('homeAccountCTA',!business);
 byId('homeAccountCTA').textContent=business?'Minha área profissional':member?'Meu perfil e assinatura':'Já tenho uma conta · Entrar';
 byId('menuAccount').textContent=business?'Minha área profissional':isProActive?'Dados privados e assinatura':'Minha assinatura';
 visible('menuLoginBtn',!member);visible('menuLogoutBtn',!!member);visible('menuAccount',!!member);
 byId('headerPlan').textContent=member?'Perfil':'PRO';
 byId('headerPlan').onclick=member?openMenu:()=>openProModal();
 byId('homeAccessText').textContent=member?accountStatus()+(isProActive?' · Conta e Feed no servidor. Backup privado opcional.':''):'O Medidor, o IMC, os guias e a busca de profissionais são gratuitos e dispensam cadastro.';
 byId('homePlans').textContent=business?'Ver minha divulgação':member?'Ver assinatura':'PRO a partir de R$ 8/mês no anual · Ver planos';
 byId('homePlans').onclick=business?handleHomeAccount:()=>openProModal();
 visible('networkJoin',!business);visible('networkLogin',!member);visible('networkPrivate',business);
 byId('proAccessStatus').textContent='Apresente seu trabalho a quem busca profissionais por cidade ou especialidade.';
 if(business)paintListing();
}
function openProModal(professional=isBusiness()){
 closeAccountModal();planView(professional);
 const el=byId('proModal');if(!el.open)el.showModal();el.scrollTop=0;
}
function closeProModal(){byId('proModal').close()}
function planView(biz){
 offerBusiness=!!biz;
 for(const [id,state] of [['businessTab',biz],['personalTab',!biz]])byId(id).setAttribute('aria-pressed',String(state));
 visible('businessOffer',biz);visible('personalOffer',!biz);byId('personalOffer').querySelector('.prices').style.display=lifetime22()?'none':'';
 byId('planHeading').textContent=biz?'Rede profissional':'Dose Certa PRO';
 byId('trialHeadline').textContent=member&&!isBusiness()?accountStatus():'7 dias grátis';
 const different=member&&isBusiness()!==biz;
 const action=byId('activateProBtn');
 visible('planLogin',!member);visible('activateProBtn',true);action.disabled=false;
 byId('proModalStatus').textContent=different?'Para alternar entre as áreas liberadas nesta conta, use Perfil → Alternar perfil. Você também pode entrar com outra conta.':'';
 action.textContent=different?'Acessar com outra conta':biz?(member?'Abrir área profissional':'Criar conta profissional'):!member?'Começar 7 dias grátis':isProActive?'Abrir meu Diário':'Assinar PRO';
 if(member&&!different&&!biz&&remote&&member.managed)action.textContent='Gerenciar assinatura';
 if(member&&!different&&!biz&&!remote&&!isProActive){action.disabled=true;action.textContent='Pagamento indisponível'}
 pickPlan(planChoice);
}
function pickPlan(choice){
 planChoice=choice;
 for(const id of ['annual','monthly'])byId(id).setAttribute('aria-pressed',String(id===choice));
 const cost=choice==='annual'?'R$ 96 em uma cobrança anual. Economia de R$ 24 por ano.':'R$ 10 a cada mês.';
 byId('planNote').textContent=lifetime22()&&!offerBusiness?'Acesso sem vencimento e sem cobrança.':cost+(!member||isTrial()?' Os 7 dias grátis terminam sem cobrança automática.':'');
 if(!offerBusiness&&member&&!isBusiness()&&!isProActive&&remote&&!member.managed)byId('activateProBtn').textContent=choice==='annual'?'Assinar por R$ 96/ano':'Assinar por R$ 10/mês';
}
function planAction(){
 if(member&&offerBusiness!==isBusiness()){openAccountModal('login',offerBusiness);return}
 if(!member){openAccountModal('register',offerBusiness);return}
 if(isBusiness()){closeProModal();handleHomeAccount();return}
 if(remote&&(member.managed||!isProActive)){billingAction(planChoice);return}
 closeProModal();switchTab('diario');
}
function handleHomeAccount(){
 if(isBusiness()){openPart('profissionais','networkPanel');return}
 if(member&&!isProActive){openProModal();return}
 openAccountModal(member?'edit':'login');
}
function requirePro(){if(entitled())return true;openProModal(false);return false}
function openAccountModal(mode='login',professional=false){
 closeProModal();accountBusiness=professional;byId('accountForm').reset();
 setAccountMode(mode);
 if(!byId('accountModal').open)byId('accountModal').showModal();byId('accountModal').scrollTop=0;
}
function closeAccountModal(){
 byId('accountModal').close();byId('accountForm').reset();byId('healthDetails').open=false;
}
function switchAccountKind(){
 if(member&&authMode==='edit'){openProModal();return}
 if(member){closeAccountModal();return}
 const email=byId('accountEmail').value,keep=byId('stay10')?.checked;openAccountModal(authMode,!accountBusiness);byId('accountEmail').value=email;if(remote)byId('stay10').checked=!!keep;
}
function setAccountMode(mode){
 authMode=mode;
 if(remote){byId('forgot103').classList.toggle('hidden',mode!=='login');byId('stayWrap10').hidden=mode!=='login';byId('stay10').checked=false}
 const editing=mode==='edit',registration=mode==='register',personal=!accountBusiness&&(registration||editing);
 byId('accountModalTitle').textContent=editing?'Meu perfil PRO':accountBusiness?'Área profissional':registration?'Criar perfil PRO':'Entrar no Dose Certa';
 byId('accountIntro').textContent=editing?accountStatus():accountBusiness?'Rede profissional · divulgação por R$ 10/mês após verificação.':registration?'7 dias grátis, sem cartão. '+(planChoice==='annual'?'Anual de R$ 96 (R$ 8/mês).':'Mensal de R$ 10.')+' Apenas nome, e-mail e senha são obrigatórios.':'Entre para acessar seu Diário, seus lembretes e suas metas.';
 byId('accountLoginTab').parentElement.hidden=editing;
 byId('accountRegisterTab').textContent=accountBusiness?'Criar conta':'Criar perfil PRO';
 byId('accountRegisterTab').setAttribute('aria-pressed',String(registration));byId('accountLoginTab').setAttribute('aria-pressed',String(!registration));
 visible('accountNameWrap',mode!=='login');byId('accountName').required=mode!=='login';
 byId('accountName').readOnly=testProfile(member?.id)||(editing&&isBusiness());
 byId('accountEmail').readOnly=editing;
 byId('accountPassword').parentElement.hidden=editing;byId('accountPassword').disabled=editing;
 byId('accountPassword').minLength=registration?12:8;
 byId('accountPassword').placeholder=registration?'12 caracteres ou mais':'Sua senha';
 byId('accountPassword').autocomplete=registration?'new-password':'current-password';
 byId('accountPassword').value='';byId('accountConfirm').value='';
 visible('confirmWrap',registration);byId('accountConfirm').required=registration;
 visible('personalFields',personal);byId('personalFields').querySelectorAll('input,select,textarea').forEach(e=>e.disabled=!personal);
 byId('accountAlternate').textContent=editing?'Minha assinatura':accountBusiness?'Acessar perfil pessoal':'Sou profissional';
 if(!editing&&accountBusiness)byId('accountIntro').textContent+=' Use um e-mail diferente do perfil pessoal.';
 if(member&&!editing)byId('accountAlternate').textContent='Voltar à minha conta';
 byId('backPlans').onclick=()=>openProModal(accountBusiness);visible('backPlans',!editing);
 byId('accountSubmit').textContent=editing?'Salvar alterações':!registration?'Entrar':accountBusiness?'Criar conta profissional':'Criar perfil e iniciar 7 dias grátis';
 byId('accountStatus').textContent='';
 if(editing){
   byId('accountName').value=profileName();byId('accountEmail').value=member.email;
   const details=getDetails();
   for(const id of extraFields)byId(id).value=details[id]||'';
   byId('healthConsent').checked=!!details.consent;
 }
 byId('accountModal').scrollTop=0;
}
function getFormDetails(){
 const data=Object.fromEntries(extraFields.map(id=>[id,byId(id).value.trim()]));
 data.consent=byId('healthConsent').checked;
 if(!data.consent&&extraFields.slice(4).some(id=>data[id]))throw Error('Para salvar informações de acompanhamento, autorize o armazenamento ou deixe esses campos em branco.');
 return data;
}
async function derive(password,salt){
 const bytes=new TextEncoder(),key=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveBits']);
 const result=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes.encode(salt),iterations:600000},key,256);
 return btoa(String.fromCharCode(...new Uint8Array(result)));
}
async function handleOptionalAccount(e){
 e.preventDefault();if(busy)return;
 const btn=byId('accountSubmit'),status=byId('accountStatus'),email=byId('accountEmail').value.trim().toLowerCase(),name=byId('accountName').value.trim(),password=byId('accountPassword').value;
 const keep=remote&&authMode==='login'&&byId('stay10').checked;
 const reg=authMode==='register',edit=authMode==='edit',kind=accountBusiness?'professional':'personal';
 busy=true;btn.disabled=true;status.textContent='Aguarde…';
 try{
   if(reg&&member&&email===member.email?.toLowerCase()&&member.kind!==kind)throw Error('Este e-mail já está associado ao perfil '+(isBusiness()?'profissional':'pessoal')+'. Use outro e-mail. Sua sessão continua aberta.');
   if((reg||edit)&&name.length<2)throw Error('Informe seu nome completo.');
   if(reg&&(password.length<12||new TextEncoder().encode(password).length>72))throw Error('Use pelo menos 12 caracteres e no máximo 72 bytes na senha.');
   if(reg&&password!==byId('accountConfirm').value)throw Error('As senhas são diferentes.');
   const details=(reg||edit)&&!accountBusiness?getFormDetails():null;
   let user;
   if(edit){
     if(!entitled())throw Error('Entre em uma conta PRO ativa.');
     user=pro122()?member:remote?await api('rename',{name}):{...member,name};
     if(!remote&&!testProfile(member.id))persist(memberKey+email,user);
   }else if(remote){
     let token=await authenticate(email,password,reg?{name,kind,plan:planChoice}:null);
     if(!token){
       sessionStorage.setItem('dc13.pendingKind',kind);
       if(details)persist('dc13.awaiting.'+kind+'.'+email,details,sessionStorage);
       setAccountMode('login');status.textContent='Se o endereço estiver disponível, confirme o e-mail recebido e entre nesta aba. Se já usa esse e-mail em outra área, escolha outro endereço.';return;
     }
     try{user=await api('account',{},token)}
     catch(err){
       if(reg||err.message!=='Cadastro incompleto.')throw err;
       if(kind!=='personal')throw Error('Selecione a área pessoal para concluir a conta de teste.');
       if(!byId('accountModal').open)return;
       if(!await firstAccess24(token,password))return;
       try{user=await api('account',{},token)}catch{throw Error('Senha atualizada. Entre de novo com a nova senha.')}
     }
     if(!byId('accountModal').open||email!==byId('accountEmail').value.trim().toLowerCase()||accountBusiness!==(kind==='professional'))return;
     if(reg&&user.kind!==kind){
      fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token.access}}).catch(()=>{});
      throw Error('Este e-mail pertence ao perfil '+(user.kind==='personal'?'pessoal. Para a área profissional':'profissional. Para a área pessoal')+', use outro e-mail.')
     }
     const previous=stored(sessionKey,sessionStorage);
     persist(sessionKey,token,sessionStorage);
     try{keep10(keep)}catch{if(previous)persist(sessionKey,previous,sessionStorage);else sessionStorage.removeItem(sessionKey);throw Error('Não foi possível manter a sessão. Desmarque a opção e entre de novo.')}
   }else{throw Error('Conexão indisponível. Reabra o aplicativo.');}
   const pending='dc13.awaiting.'+user.kind+'.'+email;
   const optional=details||(remote&&user.kind==="personal"&&!stored(extraKey(user.id))?stored(pending,sessionStorage):null);
   if(optional)persist(extraKey(user.id),optional);
   sessionStorage.removeItem(pending);sessionStorage.removeItem('dc13.pendingKind');
   byId('accountPassword').value='';byId('accountConfirm').value=''
   closeAccountModal();setMember(user);
   if(!reg&&!edit&&kind==='professional'&&window.requestProfessional13)return window.requestProfessional13()
   if(!reg&&!edit&&isBusiness())return switchTab('home')
   if(edit&&isBusiness())openMenu();
   else if(isBusiness())handleHomeAccount();
   else if(!isProActive)openProModal(false);
   else if(edit||reg)switchTab('home');
   else if(!['diario','lembretes'].includes(activeTab))switchTab('diario');
 }catch(err){status.textContent=err.message||'Não foi possível acessar a conta.'}
 finally{busy=false;btn.disabled=false}
}
function logoutDemo(){
 const token=stored(sessionKey,sessionStorage);
 forget10(token);
 if(remote&&token?.access)fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token.access}}).catch(()=>{});
 closeAccountModal();closeProModal();closeReportModal();byId('medicalReportText').value='';
 sessionStorage.removeItem(sessionKey);sessionStorage.removeItem(DEMO_SESSION_KEY);
 byId('networkEditor').open=false;byId('professionalForm').reset();byId('professionalDrafts').replaceChildren();
 byId('professionalSubmitStatus').textContent='';byId('networkMessage').textContent='';
 setMember(null);switchTab('home');
}
// Rede 1.2.9. Não enviar pesquisas, favoritos ou dados do Diário à contagem.
async function network129(q){
 const id=member?.id,headers=await api('vault22')
 if(!id||member?.id!==id)throw Error('Sessão alterada.')
 const r=await fetch(config.url+'/rest/v1/rpc/care_120',{method:'POST',headers,body:JSON.stringify({q}),cache:'no-store',signal:AbortSignal.timeout(20000)})
 if(!r.ok||member?.id!==id)throw Error('Não foi possível salvar. Confira a sessão, os campos e os links HTTPS.')
 return r.json()
}
const favoriteKey129=()=> 'dc.rede.fav.'+(member?.id||'guest')
const profileId129=p=>JSON.stringify([p.council,p.registration,p.state,p.name])
const viewed129=new Set()
function metric129(p,event){
 if(!remote||!member||!isListed(p))return
 const {council,registration,state,name}=p,key=profileId129(p)
 if(event==='view'){
  if(viewed129.has(key))return
  viewed129.add(key)
 }
 network129({op:'network129',event,council,registration,state,name}).catch(()=>{})
}
const cards129=new WeakMap()
const watch129=typeof IntersectionObserver==='function'?new IntersectionObserver(rows=>{
 for(const row of rows)if(row.isIntersecting&&row.target.isConnected&&activeTab==='profissionais'&&!document.hidden){
  metric129(cards129.get(row.target),'view')
 }
}):null
function portrait129(src){
 const img=byId('proPreview')
 byId('proPortrait').value=src||''
 img.hidden=byId('proRemovePhoto').hidden=!src
 if(src)img.src=src;else img.removeAttribute('src')
}
let photoTicket129=0
async function choosePortrait129(input){
 const file=input.files[0],id=member?.id,status=byId('professionalSubmitStatus')
 input.value=''
 if(!file||!isBusiness()||busy)return
 const t=++photoTicket129
 let src
 const submit=byId('professionalForm').querySelector('[type=submit]')
 submit.disabled=true
 try{
  if(file.size>12000000||!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error()
  src=await createImageBitmap(file)
  if(t!==photoTicket129||member?.id!==id)return
  const size=Math.min(src.width,src.height)
  if(size<80)throw Error()
  const c=document.createElement('canvas');c.width=c.height=Math.min(540,size)
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
  ctx.drawImage(src,(src.width-size)/2,(src.height-size)/2,size,size,0,0,c.width,c.height)
  for(const quality of [.87,.72,.55,.39]){
   const data=c.toDataURL('image/jpeg',quality)
   if(data.length<65000){portrait129(data);status.textContent='';return}
  }
  throw Error()
 }catch{if(t===photoTicket129)status.textContent='Use JPG, PNG ou WebP até 12 MB, com ao menos 80 px por lado.'}
 finally{src?.close();if(t===photoTicket129)submit.disabled=false}
}
function profileCard(p,published=false){
 const card=document.createElement('article');card.className='dc-profile'
 const add=(parent,tag,text,cls)=>{
  const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;parent.append(el);return el
 }
 const header=add(card,'div','','netHead129')
 if(p.portrait?.startsWith('data:image/jpeg;base64,')){
  const img=add(header,'img','','netPhoto129');img.alt='';img.src=p.portrait
 }
 const title=add(header,'div')
 add(title,'h4',p.name)
 if(published)add(title,'small','✓ Credencial verificada','verified129')
 add(card,'strong',category128(p.category))
 add(card,'p',p.specialty)
 add(card,'p',p.city+' · '+p.state+' · '+p.modality)
 const details=add(card,'details')
 add(details,'summary',published?'Ver perfil e contatos':'Prévia do perfil')
 for(const [name,v] of [['',[p.council,p.registration].join(' ')],['',p.about],['Formação',p.training],['Horários',p.hours],['Convênios',p.insurance],['Endereço',p.address]]){
  if(v)add(details,'p',name?name+' · '+v:v)
 }
 const links=add(details,'div','','netLinks129')
 const digits=v=>(v||'').replace(/\D/g,'')
 const wa=digits(p.whatsapp)
 for(const [label,url] of [['WhatsApp',wa?'https://wa.me/'+(wa.length<=11?'55':'')+wa:null],['Ligar','tel:'+digits(p.phone)],['E-mail','mailto:'+encodeURIComponent(p.email).replace('%40','@')],['Instagram',safeUrl(p.instagram)],['Site',safeUrl(p.website)],['Outra rede',safeUrl(p.social)]]){
  if(!url)continue
  const a=add(links,'a',label);a.href=url;a.rel='noopener noreferrer';if(url.startsWith('https:'))a.target='_blank'
  if(published)a.onclick=()=>metric129(p,'contact')
 }
 add(details,'small',[p.phone,p.whatsapp,p.email].filter(Boolean).join(' · '))
 if(published){
  details.ontoggle=()=>{if(details.open)metric129(p,'open')}
  const key=favoriteKey129(),id=profileId129(p)
  const fav=add(card,'button','','dc-link')
  const render=()=>{const on=readList(key).includes(id);fav.textContent=on?'★ Favorito':'☆ Favoritar';fav.setAttribute('aria-pressed',String(on))}
  render()
  fav.onclick=()=>{
   if(key!==favoriteKey129())return filterProfessionalInfo()
   const ids=new Set(readList(key));if(ids.has(id))ids.delete(id);else ids.add(id)
   try{persist(key,[...ids]);if(byId('netFavorites').checked)filterProfessionalInfo();else render()}
   catch{byId('professionalDirectoryState').textContent='Não foi possível salvar os favoritos neste aparelho.'}
  }
  cards129.set(card,p);watch129?.observe(card)
 }
 return card
}


const fieldsNetwork={training:'Training',about:'About',hours:'Hours',insurance:'Insurance',portrait:'Portrait',name:'Name',category:'Category',specialty:'Specialty',council:'Council',registration:'Registration',state:'State',city:'City',address:'Address',modality:'Modality',phone:'Phone',whatsapp:'Whatsapp',email:'Email',instagram:'Instagram',website:'Website',social:'Social'};
function paintListing(){
 const p=member.listing;
 visible('openNetwork129',remote);visible('netDiary129',pro122());
 const view=byId('professionalDrafts');view.replaceChildren();
 if(p)view.append(profileCard(p));
 byId('proAccessStatus').textContent=!p?'Preencha os dados de divulgação. O perfil verificado com mensalidade ativa inclui o Diário PRO.':!remote?'Rascunho neste aparelho. A publicação depende de verificação e pagamento.':!member.verified?'Em análise. Confira os dados do seu registro.':paid()?'Publicado na Rede · mensalidade válida até '+shortDate(member.paidUntil):'Registro conferido. Assine para aparecer na Rede.';
 visible('withdraw',!!p);
 visible('networkPay',remote&&(member.managed||member.verified));
 byId('networkPay').textContent=member.managed?'Gerenciar mensalidade':'Assinar por R$ 10/mês';
 if(!byId('networkEditor').open){
   byId('professionalForm').reset();
   for(const [k,v] of Object.entries(fieldsNetwork)){
     if(p?.[k])byId('pro'+v).value=p[k];
   }
   if(!p){byId('proName').value=profileName();byId('proEmail').value=member.email}
   portrait129(p?.portrait);byId('proConsent').checked=false;updateCouncilHint();byId('networkEditor').open=!p;
 }
 byId('withdraw').textContent=remote?'Retirar perfil da Rede':'Excluir rascunho';
}
async function saveListing(p){
 if(!isBusiness()||busy||byId('professionalForm').querySelector('[type=submit]').disabled)return;
 busy=true;
 const status=byId('networkMessage'),id=member.id;
 try{
   if(remote){
     const updated=p?{...member,...await network129({op:'listing129',listing:p}),verified:false}:await api('withdraw',{listing:null});
     if(member?.id!==id)return;setMember(updated);
   }else{member={...member,listing:p};persist(memberKey+member.email,member)}
   byId('networkEditor').open=false;byId('professionalSubmitStatus').textContent='';
   paintListing();status.textContent=remote?(p?'Dados enviados para análise.':'Perfil removido. Gerencie a assinatura separadamente.'):(p?'Rascunho salvo.':'Rascunho excluído.');
   byId('networkPanel').scrollIntoView({block:'start',behavior:'smooth'});loadProfessionalDirectory();
 }catch(e){if(member?.id!==id)return;status.textContent=e.message;byId('professionalSubmitStatus').textContent=e.message}
 finally{busy=false}
}
async function withdrawListing(){if(await ask23(remote?'Retirar os dados de divulgação? Isso não cancela a mensalidade.':'Excluir o rascunho profissional?'))saveListing(null)}
function isListed(p){
 return p?.verified===true&&p.consent===true&&p.active===true&&Date.parse(p.paidUntil)>Date.now()&&['Médico(a)','Nutricionista','Biomédico(a)','Esteticista','Educador(a) físico(a)'].includes(p.category);
}
let directoryTicket129=0
async function loadProfessionalDirectory(){
 const ticket=++directoryTicket129
 try{
   let rows=[];
   if(remote)rows=await api('directory');
   else if(location.protocol!=='file:'){
     const response=await fetch('./profissionais.json',{cache:'no-store'});
     if(!response.ok)throw Error();rows=await response.json();
   }
   if(ticket!==directoryTicket129)return
   const next=rows.filter(isListed)
   if(directoryAvailable&&JSON.stringify(next)===JSON.stringify(publicProfiles))return
   publicProfiles=next;directoryAvailable=true;
 }catch{if(ticket!==directoryTicket129)return;publicProfiles=[];directoryAvailable=false}
 filterProfessionalInfo();
}
async function authRequest(path,body){
 // GitHub Pages hosts this app in a subdirectory. Never inherit a query or fragment.
 if(path==='signup'){
   const callback=new URL('./',location.href);
   path+='?'+new URLSearchParams({redirect_to:callback.href});
 }
 const r=await fetch(config.url+'/auth/v1/'+path,{referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'application/json',apikey:config.publishableKey},body:JSON.stringify(body)});
 const a=await r.json();
 if(!r.ok)throw Object.assign(Error('Não foi possível entrar. Confira o e-mail, a confirmação e a senha.'),{invalid:[400,401,403].includes(r.status)});
 if(!a.access_token)return null;
 return {access:a.access_token,refresh:a.refresh_token,until:Date.now()+a.expires_in*1000};
}
function authenticate(email,password,data){
 return authRequest(data?'signup':'token?grant_type=password',{email,password,data:data||undefined});
}
let pendingRefresh;
async function api(action,args={},loginToken=null){
 const headers={'Content-Type':'application/json',apikey:config.publishableKey};
 if(loginToken)headers.Authorization='Bearer '+loginToken.access;
 else if(action!=='directory'&&action!=='feedPublic'){
   let t=stored(sessionKey,sessionStorage);if(!t)throw Error('Entre novamente na conta.');
   if(Date.now()+60000>=t.until){
     pendingRefresh??=renew10(t).finally(()=>pendingRefresh=null);
     t=await pendingRefresh;
     if(stored(sessionKey,sessionStorage)?.access!==t.access)throw Error('Sessão encerrada.');
   }
   headers.Authorization='Bearer '+t.access;
 }
 if(action==="vault22")return headers;
 const r=await fetch(config.url+'/functions/v1/dose-certa',{method:'POST',headers,body:JSON.stringify({action,...args}),cache:'no-store',signal:args.payload?.op==='read'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(25000):undefined});
 const result=await r.json();
 if(!r.ok)throw Object.assign(Error(result.error||'Serviço indisponível. Tente novamente.'),{invalid:r.status===401});
 return result;
}
async function refreshMember(boot=false){
 if(busy||restoring101||verifying12)return;
 const session=stored(sessionKey,sessionStorage);
 if(!session)return;
 const same=()=>{const t=stored(sessionKey,sessionStorage);return t&&(session.device?t.device===session.device:!t.device)};
 const hint=byId('restore101');
 restoring101=true;
 try{
  if(boot){hint.hidden=false;hint.textContent='Retomando sua sessão…'}
  let updated;
  try{updated=await api('account')}catch(err){
   if(!err.invalid||!same()||!session.refresh||!session.access||busy)throw err;
   const current=stored(sessionKey,sessionStorage);
   // Uma chamada simultânea pode já ter renovado a sessão.
   if(current.access===session.access)persist(sessionKey,{...current,until:0},sessionStorage);
   updated=await api('account')
  }
  if(!same()||busy||(!boot&&member?.id!==updated.id)||(boot&&member))return;
  if(boot&&byId('accountModal').open)return;
  if(!member||JSON.stringify(member)!==JSON.stringify(updated)){
   setMember(updated);
   if(byId('proModal').open)planView(offerBusiness)
  }
  if(boot&&location.search.includes('assinatura=')){
   history.replaceState({},'',location.pathname);
   if(isBusiness())handleHomeAccount();else openProModal(false)
  }
 }catch(e){
  if(!busy&&!verifying12&&same()){
   if(e.invalid&&(!session.device||stored(rememberKey)?.refresh===session.refresh)&&stored(sessionKey,sessionStorage)?.refresh===session.refresh&&stored(sessionKey,sessionStorage)?.access===session.access){logoutDemo();byId('homeAccessText').textContent='Sua sessão expirou. Entre novamente para continuar.'}
   else if(boot&&!member){
    hint.textContent='Não foi possível conectar. Tentar novamente';
    clearTimeout(retry101);retry101=setTimeout(retryLogin101,8000)
   }
  }
 }finally{restoring101=false}
}
async function billingAction(plan){
 if(!remote||!member||busy)return;
 const message=byId(isBusiness()?'networkMessage':'proModalStatus');
 if(!member.managed&&(paid()||isTrial())){message.textContent='Você já tem acesso ativo. Nenhuma cobrança foi iniciada.';return}
 message.textContent='Abrindo pagamento…';busy=true;
 try{
   const {url}=await api(member.managed?'portal':'checkout',{plan});
   const link=new URL(url);
   if(link.protocol!=='https:'||!['checkout.stripe.com','billing.stripe.com'].includes(link.hostname))throw Error('Link indisponível.');
   location.assign(link.href);
 }catch(e){message.textContent=e.message}
 finally{busy=false}
}

// A senha do cofre é independente da conta. A chave só existe nesta aba.
const vault22=(()=>{
 const enc=new TextEncoder(),rand=n=>crypto.getRandomValues(new Uint8Array(n));
 let id=null,live=null,dialog,pending=false,epoch=0,notice='',lastCheck=0;
 const keys=u=>['dose_segura_diary_v1','doseCerta.reminders.v1','doseCerta.goals.v1','dc14.log','dc15.stock','dc13.details','doseCerta.food114'].map(k=>k+'.'+u);
 const read=u=>keys(u).map((k,i)=>JSON.parse(localStorage.getItem(k)??(i===5?'{}':'[]')));
 const stamp=x=>JSON.stringify([x.rows,x.photos.map(p=>p.id)]);
 const date=x=>new Date(x.at).toLocaleString('pt-BR');
 const valid=n=>n===epoch&&id&&id===member?.id;
 function check(n){if(!valid(n))throw Error('Sessão alterada.')}
 function alert22(text){return Object.assign(new Error(text),{safe:true})}
 function show(msg){
  notice=msg;
  for(const b of document.querySelectorAll('.vaultBtn22'))b.textContent='Backup privado · '+msg;
  const status=dialog?.querySelector('[role=status]');if(status)status.textContent=msg;
 }
 function paint(){
  const user=remote&&(member?.kind==='personal'||isBusiness())?member.id:null;
  if(id!==user||live&&!entitled()){byId('file124')?.close();if(byId('backups124'))byId('backups124').open=false;epoch++;id=user;live=null;notice='';dialog?.close()}
  if(byId('backups124'))byId('backups124').hidden=!id||!entitled();
  for(const anchor of ['homeAccess','accountIntro']){
   const key=anchor+'Vault';
   if(!byId(key)){
    const b=document.createElement('button');b.id=key;b.type='button';b.className='vaultBtn22';
    b.style.cssText='display:block;width:100%;border:1px solid #e0cff6;border-radius:14px;padding:12px 8px;color:#582495;background:#f6f0ff;font-size:12px;font-weight:600;margin:10px 0';
    b.onclick=open;byId(anchor).after(b)
   }
   byId(key).hidden=!id;
  }
  show(notice||'Gerenciar')
 }
 async function rpc(n,op,expected=null,payload=null){
  check(n);
  const headers=await api('vault22');check(n);
  const r=await fetch(config.url+'/rest/v1/rpc/vault22',{method:'POST',headers,cache:'no-store',signal:AbortSignal.timeout(45000),
   body:JSON.stringify({op,owner_id:id,expected,payload,consent:op==='put'})});
  if(!r.ok)throw alert22([401,403].includes(r.status)?'Confira o acesso PRO e entre novamente.':'Não foi possível sincronizar. Tente novamente.');
  const x=await r.json();check(n);
  if(x.conflict){live=null;dialog?.close();throw alert22('Outra versão detectada. Reabra o backup para comparar.')}
  return x
 }
 async function deriveKey(password,salt){
  const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,hash:'SHA-256',iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 function b64(data){
  let s='';for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));
  return btoa(s)
 }
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const algorithm=(iv,u)=>({name:'AES-GCM',iv,additionalData:enc.encode('dose-certa-v1:'+u)});
 function gallery(n,replace){
  const u=id;
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('dc15-gallery',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'}).createIndex('owner','owner');
   req.onerror=reject;
   req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('photos',replace?'readwrite':'readonly'),s=tx.objectStore('photos'),q=s.index('owner').getAll(u);
    let before;
    tx.oncomplete=()=>resolve(q.result);
    tx.onabort=()=>{if(before)keys(u).forEach((k,i)=>{try{before[i]===null?localStorage.removeItem(k):localStorage.setItem(k,before[i])}catch{}});reject(Error())};
    if(replace)q.onsuccess=()=>{
     try{
      check(n);
      if(stamp({rows:read(u),photos:q.result})!==replace.prev)throw Error();
      const existing=new Set(q.result.map(p=>p.id)),keep=new Set(replace.photos.map(p=>p.id));
      for(const p of q.result)if(!keep.has(p.id))s.delete(p.id);
      for(const p of replace.photos)if(!existing.has(p.id))s.add({...p,owner:u});
      before=keys(u).map(k=>localStorage.getItem(k));
      keys(u).forEach((k,i)=>persist(k,replace.rows[i]))
     }catch{tx.abort()}
    };
    db.close()
   }
  })
 }
 async function snapshot(n){
  const photos=await gallery(n);check(n);return {rows:read(id),photos}
 }
 async function compact(file){
  const img=await createImageBitmap(file),c=document.createElement('canvas'),scale=Math.min(1,960/Math.max(img.width,img.height));
  c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();
  return c.toDataURL('image/jpeg',.78).split(',')[1]
 }
 async function upload(n,x,state,portableOnly=false){
  const photos=[];let size=0;
  for(const p of x.photos){
   check(n);const data=await compact(p.file);size+=data.length;
   if(size>3750000)break;
   photos.push({id:p.id,date:p.date,view129:p.view129,time:p.time,data})
  }
  const raw=enc.encode(JSON.stringify({rows:x.rows,photos}));
  check(n);if(size>3750000||raw.length>3749900){if(portableOnly)throw alert22('Arquivo acima de 5 MB. Nenhuma cópia foi criada.');live=null;throw alert22('Sincronização pausada. Limite de 5 MB atingido. A cópia anterior foi preservada.')}
  const iv=rand(12),cipher=await crypto.subtle.encrypt(algorithm(iv,id),state.key,raw);
  const box='v1.'+b64(state.salt)+b64(iv)+b64(new Uint8Array(cipher));
  if(portableOnly)return box;
  const saved=await rpc(n,'put',state.rev,box);
  window.hub123?.backupSaved?.();live={...state,rev:saved.rev,at:saved.at,base:stamp(x)};lastCheck=Date.now();show('Sincronizado em '+date(saved))
 }
 async function unlock(n,cloud,password){
  const salt=bytes(cloud.box.slice(3,27)),iv=bytes(cloud.box.slice(27,43)),key=await deriveKey(password,salt);
  check(n);let x;
  try{
   const raw=await crypto.subtle.decrypt(algorithm(iv,id),key,bytes(cloud.box.slice(43)));
   x=JSON.parse(new TextDecoder().decode(raw))
  }catch{throw alert22('Senha incorreta ou cópia inválida. Nada foi substituído.')}
  if(x.rows.length===6)x.rows.push([]);
  if(x.rows.length!==7||!Array.isArray(x.rows[6])||!x.rows.slice(0,5).every(Array.isArray)||!Array.isArray(x.photos))throw Error();
  x.photos=x.photos.map(p=>({id:p.id,date:p.date,view129:p.view129,time:p.time,file:new Blob([bytes(p.data)],{type:'image/jpeg'})}));
  return {x,state:{key,salt,rev:cloud.rev,at:cloud.at}}
 }
 async function execute(fn){
  if(pending||!id)return;
  const n=epoch;pending=true;
  const card=dialog?.querySelector('.dc-card');if(card)card.inert=true;
  try{await fn(n)}catch(e){if(valid(n))show(e.safe?e.message:'Operação pendente. Confira a conexão e o espaço no aparelho.')}
  finally{pending=false;if(card)card.inert=false}
 }
 function tick(manual=false){
  if(!live||!entitled()||(!manual&&(document.hidden||dialog?.open)))return;
  return execute(async n=>{
   const x=await snapshot(n);
   if(stamp(x)!==live.base){show('Salvando…');await upload(n,x,live)}
   else if(manual||Date.now()-lastCheck>60000){
    const remote=await rpc(n,'status');lastCheck=Date.now();
    if(remote.rev!==live.rev){live=null;show('Cópia alterada em outro aparelho. Reabra para conferir.');dialog?.close()}
    else show('Sincronizado em '+date(remote))
   }
  })
 }
 function open(){
  if(pending||!id)return;
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='dc-sheet';dialog.id='cloud22';dialog.setAttribute('aria-labelledby','cloudTitle22');
   document.body.append(dialog);
   dialog.oncancel=e=>{if(pending)e.preventDefault()};
   dialog.onclose=()=>{if(!dialog.open)dialog.replaceChildren()}
  }
  dialog.innerHTML=`<div class="dc-card">
   <div class="dc-sheet-head"><h2 id="cloudTitle22">Backup privado</h2><button type="button" aria-label="Fechar">×</button></div>
   <p>Seu Diário, alimentação, água, exames registrados, perfil pessoal, metas, lembretes, estoque e fotos de evolução entram em uma única cópia criptografada. Ela fica separada do Feed.</p>
   <p class="fine">Teste com dados fictícios. Fotos reduzidas para até 960 px. Limite total de 5 MB já codificados. Cada sincronização substitui a cópia anterior, inclusive nas exclusões.</p>
   <p role="status">Consultando a nuvem…</p><div id="actions22"></div></div>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
  const a=byId('actions22');
  function btn(label,fn,danger=false){
   const b=document.createElement('button');b.type='button';b.className='dc-button';b.textContent=label;
   b.style.marginTop='10px';if(danger)b.style.cssText+=';background:#fff1f3;color:#982235';
   b.onclick=fn;a.append(b)
  }
  execute(async n=>{
   const meta=await rpc(n,'status');
   if(live&&live.rev!==meta.rev)live=null;
   show(meta.rev?'Última cópia em '+date(meta):'Sem cópia na nuvem');
   if(live){
    a.innerHTML='<p>Sincronização ativa nesta aba. Feche este painel para retomar o envio automático. Aguarde a confirmação antes de sair. Em outro aparelho, abra o backup e confira as versões.</p>';
    btn('Sincronizar agora',()=>tick(true));
    btn('Pausar e bloquear',()=>{live=null;show('Pausado');dialog.close()})
   }else if(entitled()){
    a.innerHTML=`<p>Use uma senha exclusiva para a cópia. Guarde-a bem. Se esquecer, não poderemos recuperar o conteúdo. Ao sair ou recarregar, desbloqueie de novo.</p>
    <label>Senha do backup<input type="password" autocomplete="off" maxlength="128" placeholder="Pelo menos 12 caracteres"></label>
    ${meta.rev?'':'<label>Repita a senha<input type="password" autocomplete="off" maxlength="128"></label>'}
    <label class="dc-accept"><input type="checkbox">Autorizo guardar meus dados de saúde e fotos na nuvem e sincronizar automaticamente nesta aba. Posso pausar e excluir a cópia.</label>`;
    btn(meta.rev?'Desbloquear e comparar':'Criar backup',()=>execute(async n=>{
     const [pass,again]=a.querySelectorAll('input[type=password]'),password=pass.value;
     if(!a.querySelector('[type=checkbox]').checked)throw alert22('Marque a autorização para continuar.');
     if(password.trim().length<12||again&&again.value!==password)throw alert22('Use ao menos 12 caracteres e confira a senha.');
     show('Preparando…');
     const local=await snapshot(n);
     if(!meta.rev){
      const salt=rand(16);await upload(n,local,{salt,key:await deriveKey(password,salt),rev:null});dialog.close();return
     }
     const cloud=await rpc(n,'get');
     if(!cloud.rev)throw alert22('Cópia removida. Reabra o backup.');
     const {x,state}=await unlock(n,cloud,password);check(n);
     const prev=stamp(local);
     if(prev===stamp(x)){live={...state,base:prev};show('Sincronizado em '+date(state));dialog.close();return}
     const summary=summary124;
     show('Versões diferentes');
     a.innerHTML='<p><b>Neste navegador</b><br>'+summary(local)+'</p><p><b>Nuvem · '+date(cloud)+'</b><br>'+summary(x)+'</p><p>Escolha uma versão inteira. Os registros não serão somados. Feche para manter as duas sem sincronizar.</p>';
     dialog.scrollTop=dialog.scrollHeight;
     btn('Restaurar da nuvem',()=>execute(async n=>{
      if(!await ask23('Substituir os dados locais e o álbum deste perfil pela cópia da nuvem? Alterações locais exclusivas serão perdidas.'))return;
      if((await rpc(n,'status')).rev!==state.rev)throw alert22('A versão mudou. Reabra o backup.');
      await gallery(n,{...x,prev});check(n);live={...state,base:stamp(x)};
      dialog.close();closeAccountModal();syncProUI();switchTab('home');show('Restaurado · sincronização ativa')
     }));
     btn('Substituir a nuvem pelos dados locais',()=>execute(async n=>{
      if(!await ask23('Apagar a versão da nuvem e usar apenas os dados deste navegador?'))return;
      const now=await snapshot(n);if(stamp(now)!==prev)throw alert22('Dados locais alterados. Reabra o backup.');
      await upload(n,now,state);dialog.close()
     }),true)
    }))
   }else a.innerHTML='<p>Ative o PRO para criar ou restaurar cópias.</p>';
   if(meta.rev)btn('Excluir cópia da nuvem',()=>execute(async n=>{
    if(!await ask23('Excluir definitivamente a cópia da nuvem? Os dados locais serão mantidos.'))return;
    live=null;await rpc(n,'erase',meta.rev);show('Cópia excluída');dialog.close()
   }),true)
  })
 }
 setInterval(()=>{if(remote)tick()},5000);
 window.addEventListener('online',()=>tick(true));
 function portable(){
  if(!id||pending||!entitled())return
  const d=document.createElement('dialog')
  d.className='dc-sheet';d.id='file124'
  d.innerHTML=`<div class="dc-card"><div class="dc-sheet-head"><h2>Backup em arquivo</h2><button type="button" aria-label="Fechar">×</button></div>
  <p>Leve o Diário, exames registrados, metas, perfil pessoal, lembretes, estoque, alimentação e fotos de evolução para outro aparelho. Fotos reduzidas a até 960 px. Limite de 5 MB por arquivo.</p>
  <p>Use a mesma conta PRO nos dois aparelhos. Guarde a senha separadamente. Sem ela, o arquivo não pode ser recuperado.</p>
  <label>Senha do arquivo<input type="password" maxlength="128" autocomplete="off" placeholder="12 caracteres ou mais"></label>
  <label>Repita para baixar<input type="password" maxlength="128" autocomplete="off"></label>
  <button class="dc-button">Baixar cópia protegida</button>
  <hr><label>Restaurar de um arquivo<input type="file" accept=".dcbackup"></label>
  <button class="dc-button dc-secondary">Conferir arquivo</button><p role="status" aria-live="polite"></p></div>`
  const [close,save,load]=d.querySelectorAll('button'),[pw,again,file]=d.querySelectorAll('input'),msg=d.querySelector('[role=status]')
  document.body.append(d);d.showModal()
  const n=epoch
  close.onclick=()=>d.close()
  d.onclose=()=>d.remove()
  d.oncancel=e=>{if(pending)e.preventDefault()}
  function run(fn){
   if(!valid(n)||!entitled()||pending)return
   execute(async()=>{
    d.querySelector('div').inert=true
    try{
     msg.textContent='Preparando…'
     if(pw.value.trim().length<12)throw alert22('Digite uma senha de pelo menos 12 caracteres.')
     await fn()
    }catch(e){msg.textContent=e.safe?e.message:'Não foi possível concluir. Confira o arquivo, a conta e o espaço disponível.'}
    finally{d.querySelector('div').inert=false;msg.scrollIntoView({block:'nearest'})}
   })
  }
  save.onclick=()=>run(async()=>{
   if(pw.value!==again.value)throw alert22('As senhas precisam ser iguais.')
   const salt=rand(16),key=await deriveKey(pw.value,salt)
   const box=await upload(n,await snapshot(n),{salt,key},true)
   check(n)
   const link=document.createElement('a')
   link.download='Dose-Certa-'+local14().slice(0,10)+'.dcbackup'
   link.href=URL.createObjectURL(new Blob([box],{type:'application/octet-stream'}))
   link.click();window.hub123?.backupSaved?.();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
   msg.textContent='Confira o arquivo em Downloads e guarde uma cópia fora deste celular.'
  })
  load.onclick=()=>run(async()=>{
   const f=file.files[0]
   if(!f||f.size>5000000)throw alert22('Escolha um arquivo .dcbackup de até 5 MB.')
   const box=await f.text()
   if(!box.startsWith('v1.'))throw alert22('Formato inválido.')
   const {x}=await unlock(n,{box},pw.value),local=await snapshot(n)
   if(!await ask23('Neste aparelho • '+summary124(local)+'\nArquivo • '+summary124(x)+'\nSubstituir os dados e fotos locais desta conta? Os registros não serão somados. A sincronização com a nuvem será pausada.','Substituir dados locais')){msg.textContent='Restauração cancelada.';return}
   check(n);live=null
   await gallery(n,{...x,prev:stamp(local)});check(n)
   d.close();syncProUI();switchTab('home');window.hub123?.paint();show('Arquivo restaurado · nuvem pausada')
   await ask23('Dados restaurados. Confira o Diário e reative os avisos no novo aparelho em Lembretes. A cópia da nuvem não mudou.','Entendi')
  })
 }
 function summary124(y){
  return y.rows[0].length+' no Diário, '+y.rows[3].length+' registros de saúde, '+y.rows[1].length+' lembretes, '+y.rows[2].length+' metas, '+y.rows[4].length+' de estoque, '+y.rows[6].length+' de alimentação e '+y.photos.length+' fotos'
 }
 return {paint,portable,open}
})();

// Perfis pessoais criados pelo administrador no painel de autenticação.
function firstAccess24(token,temporary){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.className='dc-sheet';d.setAttribute('aria-label','Primeiro acesso');
  d.innerHTML=`<form class="dc-card">
   <div class="dc-sheet-head"><h2>Primeiro acesso</h2><button type="button" aria-label="Cancelar">×</button></div>
   <p>Bem-vindo ao teste do Dose Certa! Escolha seu nome e substitua a senha provisória. Use dados fictícios durante o teste.</p>
   <label>Nome ou apelido<input name="nick" autocomplete="nickname" required minlength="2" maxlength="80"></label>
   <label>Nova senha<input name="pass" type="password" autocomplete="new-password" required minlength="12" maxlength="72" placeholder="12 caracteres ou mais"></label>
   <label>Repita a nova senha<input name="again" type="password" autocomplete="new-password" required maxlength="72"></label>
   <p class="fine">Perfil pessoal com 7 dias de PRO grátis, sem cobrança automática.</p>
   <p role="status"></p><button class="dc-button" type="submit">Concluir e entrar</button></form>`;
  const form=d.querySelector('form'),msg=d.querySelector('[role=status]');
  form.querySelector('button').onclick=()=>d.close();
  d.oncancel=e=>{if(form.inert)e.preventDefault()};
  d.onclose=()=>{form.reset();d.remove();resolve(d.returnValue==='ready')};
  form.onsubmit=async e=>{
   e.preventDefault();
   const name=form.elements.nick.value.trim(),password=form.elements.pass.value;
   if(name.length<2){msg.textContent='Informe um nome com pelo menos duas letras.';return}
   if(new TextEncoder().encode(password).length>72){msg.textContent='Use uma senha mais curta, de até 72 bytes.';return}
   if(password!==form.elements.again.value||password===temporary){msg.textContent='Escolha uma senha diferente da provisória e repita a nova senha.';return}
   form.inert=true;msg.textContent='Salvando…';
   try{
    const r=await fetch(config.url+'/auth/v1/user',{method:'PUT',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token.access,'Content-Type':'application/json'},body:JSON.stringify({password,data:{name,kind:'personal',plan:'monthly'}}),cache:'no-store',signal:AbortSignal.timeout(25000)});
    if(!r.ok)throw Error();
    d.close('ready')
   }catch{msg.textContent='Não foi possível concluir. Confira a conexão e a senha ou entre novamente.'}
   finally{form.inert=false}
  };
  document.body.append(d);d.showModal()
 })
}

// O link de recuperação serve somente para trocar a senha. Não cria uma sessão local.
async function recover103(){
 const email=byId('accountEmail'),btn=byId('forgot103'),status=byId('accountStatus')
 if(!email.value.trim()||!email.reportValidity()){email.focus();return}
 if(busy)return
 byId('accountPassword').value=''
 busy=true;btn.disabled=true;status.textContent='Solicitando o link…'
 try{
  const redirect=new URL('./',location.href).href
  const r=await fetch(config.url+'/auth/v1/recover?'+new URLSearchParams({redirect_to:redirect}),{
   method:'POST',headers:{apikey:config.publishableKey,'Content-Type':'application/json'},
   body:JSON.stringify({email:email.value.trim().toLowerCase()}),cache:'no-store',signal:AbortSignal.timeout(18000)})
  status.textContent=r.status===429?'Muitas solicitações. Aguarde antes de tentar novamente.':
   r.ok?'Se o endereço estiver cadastrado e autorizado, você receberá um link. Confira também o spam.':'Não foi possível solicitar o link. No teste fechado, o envio de e-mails pode ser restrito à equipe.'
 }catch{status.textContent='Confira a conexão e tente novamente.'}
 finally{busy=false;btn.disabled=false}
}
function reset103(access){
 const d=document.createElement('dialog')
 d.className='dc-sheet';d.setAttribute('aria-label','Recuperar senha')
 d.innerHTML='<form class="dc-card"><div class="dc-sheet-head"><h2>Nova senha</h2><button type="button" aria-label="Cancelar">×</button></div><p>Validando o link…</p><fieldset hidden disabled><label>Nova senha<input type="password" required minlength="12" maxlength="72" autocomplete="new-password" placeholder="12 caracteres ou mais"></label><label>Repita a senha<input type="password" required maxlength="72" autocomplete="new-password"></label><p class="fine">A senha do backup privado continua a mesma.</p><button class="dc-button">Salvar nova senha</button></fieldset><p role="status"></p></form>'
 document.body.append(d)
 const f=d.querySelector('form'),title=f.querySelector('p'),box=f.querySelector('fieldset'),msg=f.querySelector('[role=status]'),[pass,again]=f.querySelectorAll('input')
 const headers={apikey:config.publishableKey,Authorization:'Bearer '+access,'Content-Type':'application/json'}
 let pending=false
 const quit=()=>{if(!pending)d.close()}
 f.querySelector('button').onclick=quit
 d.oncancel=e=>{if(pending)e.preventDefault()}
 d.onclose=()=>{f.reset();d.remove();headers.Authorization='';if(d.returnValue==='ok'){logoutDemo();openAccountModal('login');byId('accountStatus').textContent='Senha alterada. Entre com a nova senha.'}else if(!member)openAccountModal('login')}
 d.showModal()
 const endpoint=config.url+'/auth/v1/user'
 fetch(endpoint,{headers,cache:'no-store',signal:AbortSignal.timeout(15000)}).then(async r=>{
  if(!r.ok)throw Error()
  const user=await r.json()
  if(!user.email)throw Error()
  title.textContent='Alterar a senha de '+user.email
  box.hidden=box.disabled=false;pass.focus()
 }).catch(()=>{title.textContent='Link inválido ou expirado. Feche esta tela e solicite outro link.'})
 f.onsubmit=async e=>{
  e.preventDefault()
  if(pending||box.disabled)return
  if(pass.value!==again.value){msg.textContent='As senhas são diferentes.';return}
  if(new TextEncoder().encode(pass.value).length>72){msg.textContent='Use uma senha mais curta e confira os caracteres especiais.';return}
  pending=true;box.disabled=true;msg.textContent='Salvando…'
  try{
   const r=await fetch(endpoint,{method:'PUT',headers,body:JSON.stringify({password:pass.value}),cache:'no-store',signal:AbortSignal.timeout(20000)})
   if(!r.ok)throw Error()
   fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers}).catch(()=>{})
   d.close('ok')
  }catch{msg.textContent='Não foi possível trocar a senha. Confira o link e use uma senha nova.'}
  finally{pending=false;box.disabled=false}
 }
}
