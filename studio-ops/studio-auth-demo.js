(() => {
  const role = document.title.includes('客户门户') ? 'client' : 'admin';
  const label = role === 'client' ? '客户' : '管理员';
  const key = 'studio-demo-accounts-v1';
  const session = 'studio-demo-session-' + role;
  const style = document.createElement('style');
  style.textContent = `
    #demo-auth{position:fixed;inset:0;z-index:99999;background:#eef2f8;display:grid;place-items:center;padding:18px;font:15px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#203047}
    #demo-auth *{box-sizing:border-box}#demo-auth .box{width:min(420px,100%);background:white;border:1px solid #d6dfeb;border-radius:20px;padding:26px;box-shadow:0 16px 50px #17253b18}
    #demo-auth h2{margin:8px 0;font-size:26px}#demo-auth p{color:#62738a;font-size:13px}
    #demo-auth label{display:block;margin:12px 0;font-size:13px;font-weight:600}
    #demo-auth input{display:block;width:100%;border:1px solid #cbd6e5;border-radius:8px;padding:11px;font:inherit;margin-top:5px}
    #demo-auth button{font:inherit;border:1px solid #cbd6e5;background:white;border-radius:8px;padding:10px 14px;cursor:pointer;color:#284778}
    #demo-auth .primary{background:#315fdf;color:white;width:100%;border:0}
    #demo-auth .error{color:#a23b2a;min-height:18px}#demo-auth .tabs{display:flex;gap:8px;margin:15px 0}
    #demo-auth .selected{background:#e0e9ff}#demo-auth a{color:#315fdf}
  `;
  document.head.append(style);
  function accounts() {
    let saved=[];
    try { saved=JSON.parse(localStorage.getItem(key)) || []; } catch {}
    return [
      {role:'client',user:'client_demo',pass:'Demo123456'},
      {role:'admin',user:'admin_demo',pass:'Demo123456'},
      ...saved
    ];
  }
  function show() {
    const overlay = document.createElement('div');
    overlay.id = 'demo-auth';
    document.body.append(overlay);
    let mode = 'login';
    function draw() {
      overlay.innerHTML = `<div class="box"><div style="font-size:11px;letter-spacing:.18em;color:#315fdf">STUDIOOPS · ${label}入口</div>
        <h2>${mode === 'login' ? label+'登录' : label+'注册'}</h2>
        <p>本地演示账号，仅供体验。请勿使用真实密码。</p>
        <p>演示账号 <b>${role==='client'?'client_demo':'admin_demo'}</b><br>演示密码 <b>Demo123456</b></p>
        <div class="tabs"><button type="button" id="login-tab" class="${mode==='login'?'selected':''}">登录</button><button type="button" id="register-tab" class="${mode==='register'?'selected':''}">注册</button></div>
        <form id="auth-form"><label>账号<input name="user" required maxlength="80" autocomplete="username"></label>
        <label>密码<input name="pass" type="password" required minlength="6" autocomplete="${mode==='login'?'current-password':'new-password'}"></label>
        ${mode==='register'?'<label>确认密码<input name="confirm" type="password" required minlength="6" autocomplete="new-password"></label>':''}
        <p class="error" id="auth-error"></p><button class="primary">${mode==='login'?'进入工作空间':'创建演示账号'}</button></form>
        <p><a href="${role==='client'?'studio-ops.html':'studio-client.html'}">${role==='client'?'管理员入口':'客户入口'} →</a></p></div>`;
      overlay.querySelector('#login-tab').onclick=()=>{mode='login';draw()};
      overlay.querySelector('#register-tab').onclick=()=>{mode='register';draw()};
      overlay.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        const f=new FormData(e.target), user=String(f.get('user')).trim(), pass=String(f.get('pass'));
        const error=overlay.querySelector('#auth-error');
        if(!user){error.textContent='请输入账号';return}
        const list=accounts(), existing=list.find(a=>a.role===role&&a.user===user);
        if(mode==='register'){
          if(existing){error.textContent='该角色账号已存在';return}
          if(pass!==f.get('confirm')){error.textContent='两次密码不一致';return}
          list.push({role,user,pass});localStorage.setItem(key,JSON.stringify(list.slice(2)));
          if(role==='client'){
            let workspace;
            try{workspace=JSON.parse(localStorage.getItem('studio-ops-v1'))}catch{}
            workspace=workspace||{clients:[],projects:[],tasks:[],quotes:[],requests:[],payments:[]};
            if(workspace){
              workspace.clients.push({id:Date.now(),name:user,contact:user,account:user});
              localStorage.setItem('studio-ops-v1',JSON.stringify(workspace));
            }
          }
          mode='login';draw();overlay.querySelector('#auth-error').textContent='注册完成，请登录。';return;
        }
        if(!existing||existing.pass!==pass){error.textContent='账号或密码错误';return}
        if(role==='client'&&user==='client_demo'){
          let workspace;
          try{workspace=JSON.parse(localStorage.getItem('studio-ops-v1'))}catch{}
          workspace=workspace||{clients:[],projects:[],tasks:[],quotes:[],requests:[],payments:[]};
          if(!workspace.clients.some(c=>c.account===user)){
            workspace.clients.push({id:Date.now(),name:'演示客户',contact:user,account:user});
            localStorage.setItem('studio-ops-v1',JSON.stringify(workspace));
          }
        }
        sessionStorage.setItem(session,user);location.reload();
      };
    }
    draw();
  }
  function showLogout(user){
    const bar=document.createElement('div');
    bar.style.cssText='position:fixed;right:12px;top:8px;z-index:1000;background:#17253b;color:white;padding:5px 9px;border-radius:8px;font:12px system-ui';
    const name=document.createElement('span');name.textContent=label+' · '+user+' ';
    const button=document.createElement('button');button.textContent='退出';button.onclick=()=>{sessionStorage.removeItem(session);location.reload()};
    bar.append(name,button);document.body.append(bar);
  }
  const user=sessionStorage.getItem(session);
  if(user)showLogout(user);else show();
})();
