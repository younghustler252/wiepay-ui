
(()=> {
  const SESSION='wiepay-vendor-session';
  const file=location.pathname.split('/').pop()||'index.html';
  const publicPages=['login.html','onboarding.html'];
  const session=()=>{try{return JSON.parse(localStorage.getItem(SESSION)||'null')}catch{return null}};
  const safeNext=(value)=>['index.html','orders.html','order.html','products.html','inventory.html','payments.html','store.html','help.html'].includes(value||'');
  if(!publicPages.includes(file)&&!session()){
    location.replace('login.html?next='+encodeURIComponent(safeNext(file)?file:'index.html'));
    return;
  }
  if(file==='login.html'&&session()&&!new URLSearchParams(location.search).has('force')){
    location.replace('index.html');return;
  }
  const nav=[
    ['index.html','layout-dashboard','Overview','overview'],
    ['orders.html','package','Orders','orders'],
    ['products.html','package-open','Products','products'],
    ['inventory.html','boxes','Inventory','inventory'],
    ['payments.html','wallet-cards','Payments & settlements','payments'],
    ['store.html','store','Store profile','store']
  ];
  function render(){
    const side=document.getElementById('v-sidebar');
    const top=document.getElementById('v-topbar');
    if(!side||!top)return;
    const active=file==='order.html'?'orders':file.replace('.html','');
    side.innerHTML='<a class="v-brand" href="index.html"><img src="../wiepay-logo.png" alt="WiePay"></a><div class="v-sidebar-label">WORKSPACE</div><nav class="v-side-nav">'+nav.map(([href,icon,label,id])=>'<a href="'+href+'" class="'+(active===id?'active':'')+'"><i data-lucide="'+icon+'"></i><span>'+label+'</span></a>').join('')+'</nav><div class="v-side-bottom"><a href="help.html"><i data-lucide="life-buoy"></i>Vendor help centre</a><a href="store.html#settings"><i data-lucide="settings-2"></i>Settings</a></div>';
    const s=session()||{},name=s.storeName||'Northside Footwear';
    top.innerHTML='<span class="v-topbar-title">Vendor workspace <span style="color:#c0c7d0">/</span> '+(nav.find(x=>x[3]===active)?.[2]||'Order details')+'</span><div class="v-topbar-actions"><span class="v-status green">Preview account</span><div class="v-store-chip"><span class="v-store-avatar">'+name.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()+'</span><span class="v-store-name"><b>'+name+'</b><small>Vendor account</small></span></div><button type="button" class="v-logout" id="v-logout">Sign out</button></div>';
    const logout=document.getElementById('v-logout');
    if(logout)logout.addEventListener('click',()=>{localStorage.removeItem(SESSION);location.href='login.html'});
    if(window.lucide)window.lucide.createIcons({attrs:{'stroke-width':1.8}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
  window.WPVendorSession={get:session,KEY:SESSION};
})();
