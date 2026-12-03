
// Theme preference is local to this browser and applies across all pages.
function applyTheme(theme){
  const chosen = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', chosen);
  document.querySelectorAll('[data-theme-label]').forEach(el => {
    el.textContent = chosen === 'dark' ? '☀ Light mode' : '☾ Dark mode';
  });
  document.querySelectorAll('[data-theme-toggle]').forEach(el => {
    el.setAttribute('aria-pressed', chosen === 'dark' ? 'true' : 'false');
  });
}
function initTheme(){
  const saved = localStorage.getItem('tjn-theme') || 'light';
  applyTheme(saved);
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem('tjn-theme', next);
      applyTheme(next);
    });
  });
}
function addThemeControl(){
  // Add a theme control to existing authenticated headers without rewriting every page.
  const header = document.querySelector('.header-right');
  if(header && !header.querySelector('[data-theme-toggle]')){
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'theme-toggle';
    btn.setAttribute('data-theme-toggle',''); btn.setAttribute('data-theme-label','');
    btn.setAttribute('aria-label','Switch colour theme');
    btn.textContent = '☾ Dark mode';
    header.prepend(btn);
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem('tjn-theme', next); applyTheme(next);
    });
  }
  const nav = document.querySelector('.topbar .nav-actions');
  if(nav && !nav.querySelector('[data-theme-toggle]')){
    const btn = document.createElement('button');
    btn.type='button'; btn.className='theme-toggle';
    btn.setAttribute('data-theme-toggle',''); btn.setAttribute('data-theme-label','');
    btn.textContent='☾ Dark mode'; btn.setAttribute('aria-label','Switch colour theme');
    nav.prepend(btn);
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem('tjn-theme', next); applyTheme(next);
    });
  }
}

const IN_PAGES = location.pathname.includes('/frontend/pages/');
const IS_LANDING = location.pathname.endsWith('/frontend/index.html') || location.pathname.endsWith('/thejames_network/') || location.pathname.endsWith('/thejames_network/index.php');
const API = IN_PAGES ? '../../backend' : '../backend';
const LOGIN_PAGE = IN_PAGES ? 'login.html' : 'pages/login.html';
let CSRF = '';

async function api(path, options={}) {
  const headers = {'Content-Type':'application/json', ...(options.headers||{})};
  if (CSRF) headers['X-CSRF-Token'] = CSRF;
  const response = await fetch(`${API}/${path}`, {...options, headers, credentials:'same-origin'});
  let data;
  try { data = await response.json(); } catch { data = {ok:false,message:'Unexpected server response.'}; }
  if (data.csrf) CSRF = data.csrf;
  if (response.status === 401) {
    if (!location.pathname.endsWith('login.html') && !location.pathname.endsWith('register.html')) location.href=LOGIN_PAGE;
  }
  return data;
}
function message(form, text, error=false) {
  const box=form.querySelector('.form-message');
  if(box){box.textContent=text;box.classList.toggle('error',error);}
}
function money(value){return '₦'+Number(value||0).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2});}
function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

async function loadMe(){
  const data=await api('auth/me.php');
  if(!data.ok){ if(!location.pathname.endsWith('login.html')&&!location.pathname.endsWith('register.html')) location.href=LOGIN_PAGE; return null; }
  const u=data.user;
  document.querySelectorAll('#userName').forEach(e=>e.textContent=u.full_name);
  document.querySelectorAll('#userInitial').forEach(e=>e.textContent=(u.full_name||'T')[0].toUpperCase());
  const bal=document.querySelector('#balance'); if(bal) bal.textContent=money(u.balance);
  const acct=document.querySelector('#accountNumber'); if(acct) acct.textContent=u.account_number;
  const type=document.querySelector('#accountType'); if(type) type.textContent=u.account_type;
  const status=document.querySelector('#accountStatus'); if(status) status.textContent=u.status;
  const since=document.querySelector('#memberSince'); if(since) since.textContent=new Date(u.created_at).toLocaleDateString('en-NG',{month:'short',year:'numeric'});
  const name=document.querySelector('[name="full_name"]'); if(name&&location.pathname.endsWith('profile.html')) name.value=u.full_name;
  const phone=document.querySelector('[name="phone"]'); if(phone&&location.pathname.endsWith('profile.html')) phone.value=u.phone;
  const email=document.querySelector('#profileEmail'); if(email) email.value=u.email;
  const avatar=document.querySelector('#avatar'); if(avatar) avatar.textContent=(u.full_name||'T')[0].toUpperCase();
  const photo=document.querySelector('#profilePhotoPreview');
  if(photo && u.profile_photo){photo.src='../../'+u.profile_photo;photo.hidden=false;if(avatar)avatar.hidden=true;}
  else if(photo){photo.hidden=true;if(avatar)avatar.hidden=false;}
  return u;
}
function renderRows(rows){
  if(!rows.length) return '<div class="muted">No transactions yet. Your account activity will appear here.</div>';
  return `<table><thead><tr><th>TRANSACTION</th><th>REFERENCE</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>${rows.map(t=>`<tr><td><span class="${t.transaction_type==='deposit'?'type-in':'type-out'}">${t.transaction_type==='deposit'?'↓ Deposit':'↑ Withdrawal'}</span></td><td>${esc(t.reference_code)}</td><td>${new Date(t.created_at).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})}</td><td>${money(t.amount)}</td><td><span class="status-tag">${esc(t.status)}</span></td></tr>`).join('')}</tbody></table>`;
}
async function loadTransactions(){
  const data=await api('transactions/history.php');
  if(!data.ok)return;
  const recent=document.querySelector('#recentTransactions'); if(recent) recent.innerHTML=renderRows(data.transactions.slice(0,5));
  const all=document.querySelector('#allTransactions'); if(all) all.innerHTML=renderRows(data.transactions);
}
document.addEventListener('DOMContentLoaded',async()=>{
  initTheme();
  addThemeControl();
  const isAuth=/login|register/.test(location.pathname);
  // The public landing page must remain accessible without a signed-in session.
  if(!IS_LANDING && !isAuth){const user=await loadMe(); if(user) loadTransactions();}
  const register=document.querySelector('#registerForm');
  if(register) register.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(register));const token=await fetch(`${API}/auth/csrf.php`,{credentials:'same-origin'}).then(r=>r.json()).catch(()=>({}));CSRF=token.csrf||'';const result=await api('auth/register.php',{method:'POST',body:JSON.stringify({...d,csrf:CSRF})});message(register,result.message,!result.ok);if(result.ok)location.href=result.redirect;});
  const login=document.querySelector('#loginForm');
  if(login) login.addEventListener('submit',async e=>{e.preventDefault();const token=await fetch(`${API}/auth/csrf.php`,{credentials:'same-origin'}).then(r=>r.json()).catch(()=>({}));CSRF=token.csrf||'';const result=await api('auth/login.php',{method:'POST',body:JSON.stringify({...Object.fromEntries(new FormData(login)),csrf:CSRF})});message(login,result.message,!result.ok);if(result.ok)location.href=result.redirect;});
  const tx=document.querySelector('#transactionForm');
  if(tx) tx.addEventListener('submit',async e=>{e.preventDefault();const me=await api('auth/me.php');CSRF=me.csrf||CSRF;const result=await api('transactions/create.php',{method:'POST',body:JSON.stringify({type:tx.dataset.type,amount:tx.amount.value,csrf:CSRF})});message(tx,result.message,!result.ok);if(result.ok){tx.reset();setTimeout(()=>location.href='dashboard.html',900);}});
  const profile=document.querySelector('#profileForm');
  if(profile) profile.addEventListener('submit',async e=>{e.preventDefault();const result=await api('customers/update_profile.php',{method:'POST',body:JSON.stringify({...Object.fromEntries(new FormData(profile)),csrf:CSRF})});message(profile,result.message,!result.ok);});
  const photoForm=document.querySelector('#photoForm');
  if(photoForm) photoForm.addEventListener('submit',async e=>{
    e.preventDefault();
    const token=await api('auth/me.php'); CSRF=token.csrf||CSRF;
    const fd=new FormData(photoForm); fd.append('csrf',CSRF);
    const response=await fetch(`${API}/customers/upload_photo.php`,{method:'POST',body:fd,credentials:'same-origin',headers:{'X-CSRF-Token':CSRF}});
    const result=await response.json().catch(()=>({ok:false,message:'Unexpected server response.'}));
    message(photoForm,result.message,!result.ok);
    if(result.ok){const img=document.querySelector('#profilePhotoPreview');const avatar=document.querySelector('#avatar');img.src='../../'+result.profile_photo+'?v='+Date.now();img.hidden=false;if(avatar)avatar.hidden=true;photoForm.reset();}
  });
  const pass=document.querySelector('#passwordForm');
  if(pass) pass.addEventListener('submit',async e=>{e.preventDefault();const result=await api('customers/change_password.php',{method:'POST',body:JSON.stringify({...Object.fromEntries(new FormData(pass)),csrf:CSRF})});message(pass,result.message,!result.ok);if(result.ok)pass.reset();});
  document.querySelectorAll('[data-logout]').forEach(btn=>btn.addEventListener('click',async()=>{await api('auth/logout.php',{method:'POST',body:JSON.stringify({csrf:CSRF})});location.href=LOGIN_PAGE;}));
  document.querySelector('[data-copy-account]')?.addEventListener('click',()=>{const v=document.querySelector('#accountNumber')?.textContent;if(v)navigator.clipboard?.writeText(v);});
  document.querySelector('.menu-toggle')?.addEventListener('click',()=>document.querySelector('.sidebar')?.classList.toggle('open'));
});
