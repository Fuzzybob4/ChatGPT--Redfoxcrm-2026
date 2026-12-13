'use strict';
(() => {
  const el=id=>document.getElementById(id);
  const email=el('email'), password=el('password'), code=el('code');
  let mode='login',timer,revision=0;
  function message(text,error=false){
    el('message').textContent=text;
    el('message').classList.toggle('error',error);
  }
  function form(next){
    mode=next;
    const login=mode==='login',reset=mode==='reset';
    el('title').textContent=login?'Client login':reset?'Set password':'Email verification';
    el('go').textContent=login?'Sign in':reset?'Save password':'Email me a code';
    el('switch').textContent=login?'Set up or reset password':'Back to sign in';
    el('passlabel').textContent=login?'Password':'New password · 15+ characters';
    email.readOnly=reset;
    el('verify').hidden=code.disabled=!reset;
    el('pass').hidden=password.disabled=mode==='request';
    password.autocomplete=login?'current-password':'new-password';
    password.minLength=reset?15:1;
    password.value=code.value='';
    password.type='password';
    el('show').textContent='Show';
    message(login?'':reset?'If access is enabled, check your inbox for a code. It expires in 15 minutes.':'Enter the email address Lone Star has enabled for your properties.');
  }
  async function post(action,fields={}){
    const res=await fetch('/customer-portal/lone-star',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({action,...fields})});
    const data=await res.json();
    if(action==='overview'&&res.status===401)return null;
    if(!res.ok)throw new Error(data.message||'Unable to connect. Please try again.');
    return data;
  }
  function add(parent,tag,text,path){
    const item=document.createElement(tag);
    item.textContent=text;
    if(path)item.href=path;
    parent.append(item);
    return item;
  }
  function display(records){
    el('list').replaceChildren();
    for(const record of records){
      const card=add(el('list'),'article','');
      add(card,'small','Lone Star Lighting Displays');
      add(card,'h2',record.title);
      const grid=add(card,'div','');
      grid.className='grid';
      function group(label,rows,format,empty){
        const section=add(grid,'div','');
        add(section,'h3',label);
        if(!rows.length)add(section,'p',empty).className='empty';
        for(const row of rows){
          const line=add(section,'p','');
          const text=format(row).filter(Boolean).join(' · ');
          if(row.path)add(line,'a',text,row.path);
          else line.textContent=text;
        }
      }
      const clean=s=>String(s||'').replace(/[_-]/g,' ');
      const date=s=>new Date(s.slice(0,10)+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
      group('Properties',record.properties,p=>[p.name,p.address],'Contact us to confirm your property.');
      group('Scheduled visits',record.visits,j=>[date(j.date),clean(j.type),j.name],'No upcoming visits.');
      group('Proposals',record.proposals,p=>[p.number,clean(p.status),p.name],'No proposals to display.');
      group('Invoices',record.invoices,i=>[i.number,clean(i.status),i.name],'No invoices to display.');
      if(record.billing)add(card,'a','Billing and service requests →',record.billing);
    }
    el('welcome').hidden=true;
    el('dashboard').hidden=false;
    el('heading').focus();
  }
  function clear(){
    revision++;
    clearTimeout(timer);
    el('dashboard').hidden=true;
    el('list').replaceChildren();
    el('welcome').hidden=false;
    email.value='';
    form('login');
  }
  async function refresh(required=false){
    const id=++revision;
    const data=await post('overview');
    if(id!==revision)return;
    if(!data||Date.parse(data.expires)<=Date.now()){
      if(required){clear();message('Please sign in again.')}
      return;
    }
    display(data.accounts);
    clearTimeout(timer);
    timer=setTimeout(()=>{clear();message('Your session has ended. Please sign in again.')},Math.max(0,Date.parse(data.expires)-Date.now()));
  }
  el('show').onclick=()=>{
    const hidden=password.type==='password';
    password.type=hidden?'text':'password';
    el('show').textContent=hidden?'Hide':'Show';
  };
  el('switch').onclick=()=>{revision++;form(mode==='login'?'request':'login');email.focus()};
  el('entry').onsubmit=async event=>{
    event.preventDefault();
    if(el('go').disabled)return;
    el('go').disabled=el('switch').disabled=true;
    const action=mode,id=++revision;
    const fields={email:email.value.trim()};
    if(action!=='request')fields.password=password.value;
    if(action==='reset')fields.code=code.value.trim();
    email.readOnly=true;
    message('Please wait…');
    try{
      await post(action,fields);
      if(id!==revision)return;
      if(action==='request'){form('reset');code.focus()}
      if(action==='reset'){form('login');message('Password saved. Sign in to see your properties.');password.focus()}
      if(action==='login'){form('login');await refresh(true)}
    }catch(error){message(error.message||'Please try again.',true)}
    finally{email.readOnly=mode==='reset';el('go').disabled=el('switch').disabled=false}
  };
  el('out').onclick=async()=>{
    clear();
    try{await post('logout');message('You’re signed out.')}
    catch{message('Could not confirm sign out. Reload and try signing out again.',true)}
  };
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',()=>refresh().catch(()=>message('Unable to check your session. Please try again.',true)));
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!el('dashboard').hidden)refresh(true).catch(()=>{clear();message('Please sign in again.')});
  });
})();
