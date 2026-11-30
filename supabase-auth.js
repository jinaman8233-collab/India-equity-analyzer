(function(){
  const cfg=window.IEA_SUPABASE_CONFIG||{};
  const configured=typeof cfg.url==='string'&&/^https:\/\/.+\.supabase\.co$/.test(cfg.url)&&typeof cfg.anonKey==='string'&&cfg.anonKey.length>20&&!cfg.url.includes('YOUR-PROJECT');
  let client=null,user=null,readyResolve;
  const ready=new Promise(resolve=>readyResolve=resolve);
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mount(){
    if(document.getElementById('iea-auth-gate'))return;
    const style=document.createElement('style');
    style.textContent=`
      body:not(.iea-authenticated) .app{visibility:hidden}
      #iea-auth-gate{position:fixed;inset:0;z-index:99999;background:#f5f6f8;display:grid;place-items:center;padding:20px;font-family:Inter,Segoe UI,Arial,sans-serif;color:#171a20}
      #iea-auth-gate .auth-card{width:min(430px,100%);background:#fff;border:1px solid #e1e5ea;border-radius:16px;padding:28px;box-shadow:0 18px 55px rgba(20,25,35,.10)}
      #iea-auth-gate .auth-brand{font-size:11px;font-weight:800;letter-spacing:.12em;color:#59616d;margin-bottom:22px}
      #iea-auth-gate h1{font-size:23px;line-height:1.25;margin:0 0 7px}
      #iea-auth-gate p{color:#69717e;font-size:13px;line-height:1.55;margin:0 0 20px}
      #iea-auth-gate label{display:block;font-size:12px;font-weight:700;margin:13px 0 6px}
      #iea-auth-gate input{width:100%;height:44px;border:1px solid #dce1e7;border-radius:8px;padding:0 12px;font:14px inherit;outline:none}
      #iea-auth-gate input:focus{border-color:#6f7885;box-shadow:0 0 0 3px #eef0f3}
      #iea-auth-gate button{height:43px;border-radius:8px;padding:0 14px;font-weight:750;border:1px solid #222831;background:#222831;color:#fff;cursor:pointer}
      #iea-auth-gate button:disabled{opacity:.55;cursor:wait}
      #iea-auth-gate .auth-primary{width:100%;margin-top:18px}
      #iea-auth-gate .auth-links{display:flex;justify-content:space-between;gap:12px;margin-top:15px}
      #iea-auth-gate .auth-link{border:0;background:transparent;color:#4e5866;padding:4px 0;height:auto;font-size:12px;text-decoration:underline}
      #iea-auth-gate .auth-message{font-size:12px;line-height:1.5;margin-top:14px;color:#4c5663;min-height:18px}
      #iea-auth-gate .auth-warning{padding:11px 12px;background:#fff7e8;border:1px solid #ead9b5;border-radius:8px;color:#76551b;font-size:12px;line-height:1.5;margin-top:16px}
      #iea-user-control{display:flex;align-items:center;gap:9px;font-size:11px;color:#58616d;white-space:nowrap}
      #iea-user-control button{border:1px solid #d5dae1;background:#fff;color:#252b33;border-radius:8px;padding:7px 10px;font-size:11px;font-weight:700;cursor:pointer}
      @media(max-width:700px){#iea-user-control span{display:none}}
    `;
    document.head.appendChild(style);
    const gate=document.createElement('div');gate.id='iea-auth-gate';
    gate.innerHTML=`<div class="auth-card"><div class="auth-brand">INDIA EQUITY ANALYZER</div><h1 id="iea-auth-title">Sign in to your workspace</h1><p id="iea-auth-subtitle">Access your private research workspace and paper-trading portfolio.</p><form id="iea-auth-form"><label for="iea-auth-email">Email address</label><input id="iea-auth-email" type="email" autocomplete="email" required placeholder="you@example.com"><label for="iea-auth-password">Password</label><input id="iea-auth-password" type="password" autocomplete="current-password" minlength="8" required placeholder="At least 8 characters"><button class="auth-primary" id="iea-auth-submit" type="submit">Sign in</button></form><div class="auth-links"><button class="auth-link" id="iea-auth-toggle" type="button">Create an account</button><button class="auth-link" id="iea-auth-reset" type="button">Forgot password?</button></div><div class="auth-message" id="iea-auth-message" role="status"></div>${configured?'':'<div class="auth-warning"><b>Supabase setup required.</b> Add your Project URL and anon/publishable key in <code>supabase-config.js</code>, then run <code>supabase-schema.sql</code> in the Supabase SQL Editor. Do not use a service-role key in the browser.</div>'}</div>`;
    document.body.appendChild(gate);
    const form=gate.querySelector('#iea-auth-form'),submit=gate.querySelector('#iea-auth-submit'),msg=gate.querySelector('#iea-auth-message'),toggle=gate.querySelector('#iea-auth-toggle'),title=gate.querySelector('#iea-auth-title'),subtitle=gate.querySelector('#iea-auth-subtitle'),password=gate.querySelector('#iea-auth-password'),reset=gate.querySelector('#iea-auth-reset');
    let signup=false;
    function message(t){msg.textContent=t||'';}
    function mode(v){signup=v;title.textContent=v?'Create your account':'Sign in to your workspace';subtitle.textContent=v?'Register with your email to create a private workspace.':'Access your private research workspace and paper-trading portfolio.';submit.textContent=v?'Create account':'Sign in';toggle.textContent=v?'Already have an account? Sign in':'Create an account';password.autocomplete=v?'new-password':'current-password';message('');}
    toggle.addEventListener('click',()=>mode(!signup));
    form.addEventListener('submit',async e=>{
      e.preventDefault();if(!configured||!client){message('Supabase is not configured yet. Follow the setup note below.');return;}
      submit.disabled=true;message('Please wait…');
      const email=gate.querySelector('#iea-auth-email').value.trim(),pass=password.value;
      try{
        const result=signup?await client.auth.signUp({email,password:pass}):await client.auth.signInWithPassword({email,password:pass});
        if(result.error)throw result.error;
        if(signup&&!result.data.session){message('Account created. Check your email to confirm the address, then sign in.');mode(false);}
        else if(result.data.user){user=result.data.user;await enterWorkspace();}
      }catch(err){message(err.message||'Authentication failed.');}
      finally{submit.disabled=false;}
    });
    reset.addEventListener('click',async()=>{
      if(!configured||!client){message('Configure Supabase before requesting a password reset.');return;}
      const email=gate.querySelector('#iea-auth-email').value.trim();if(!email){message('Enter your email address first.');return;}
      reset.disabled=true;try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;message('Password reset email sent. Check your inbox.');}catch(e){message(e.message||'Could not send reset email.');}finally{reset.disabled=false;}
    });
    window.IEA_AUTH_UI={show(){document.body.classList.remove('iea-authenticated');gate.style.display='grid';},hide(){gate.style.display='none';document.body.classList.add('iea-authenticated');},message};
  }
  async function loadWorkspace(key){
    await ready;if(!client||!user)return null;
    const {data,error}=await client.from('user_workspaces').select('payload').eq('user_id',user.id).eq('workspace_key',key).maybeSingle();
    if(error){console.warn('Workspace load failed:',error.message);return null;}return data?.payload??null;
  }
  async function saveWorkspace(key,payload){
    await ready;if(!client||!user)return;
    const {error}=await client.from('user_workspaces').upsert({user_id:user.id,workspace_key:key,payload,updated_at:new Date().toISOString()},{onConflict:'user_id,workspace_key'});
    if(error)console.warn('Workspace save failed:',error.message);
  }
  async function enterWorkspace(){
    if(!user)return;
    window.IEA_AUTH.user=user;
    const gate=document.getElementById('iea-auth-gate');if(gate)gate.style.display='none';document.body.classList.add('iea-authenticated');
    const top=document.querySelector('.topbar .top-right');
    if(top&&!document.getElementById('iea-user-control')){const ctl=document.createElement('div');ctl.id='iea-user-control';ctl.innerHTML='<span></span><button type="button">Sign out</button>';top.appendChild(ctl);ctl.querySelector('span').textContent=user.email||'Signed in';ctl.querySelector('button').addEventListener('click',async()=>{await client.auth.signOut();});}
    window.dispatchEvent(new CustomEvent('iea-auth-ready',{detail:{user}}));
  }
  async function signOut(){user=null;window.IEA_AUTH.user=null;document.body.classList.remove('iea-authenticated');const ctl=document.getElementById('iea-user-control');ctl?.remove();window.dispatchEvent(new CustomEvent('iea-auth-ready',{detail:{user:null}}));const gate=document.getElementById('iea-auth-gate');if(gate)gate.style.display='grid';}
  window.IEA_AUTH={user:null,ready,loadWorkspace,saveWorkspace};
  mount();
  (async()=>{
    if(!configured){readyResolve();return;}
    if(!window.supabase?.createClient){document.getElementById('iea-auth-message').textContent='Supabase client library did not load. Check your connection.';readyResolve();return;}
    client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    const {data,error}=await client.auth.getSession();
    if(error)console.warn('Supabase session restore:',error.message);
    if(data?.session?.user){user=data.session.user;await enterWorkspace();}
    client.auth.onAuthStateChange((event,session)=>{if(session?.user){user=session.user;window.IEA_AUTH.user=user;enterWorkspace();}else if(event==='SIGNED_OUT')signOut();});
    readyResolve();
  })();
})(); 
