(()=> {
  const KEY='wiepay-vendor-session';
  const form=document.getElementById('vendor-login-form');
  if(!form)return;
  const next=new URLSearchParams(location.search).get('next');
  const allowed=['index.html','orders.html','order.html','products.html','inventory.html','payments.html','store.html'];
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(form).entries());
    const email=String(data.email||'').trim(),password=String(data.password||'');
    if(!email||!password)return;
    let storeName='Sample Vendor Store',vendorId='VND-DEMO';
    try{const old=JSON.parse(localStorage.getItem(KEY)||'null');if(old&&old.storeName)storeName=old.storeName}catch{}
    localStorage.setItem(KEY,JSON.stringify({email,storeName,vendorId,signedInAt:new Date().toISOString()}));
    location.href=allowed.includes(next)?next:'index.html';
  });
})();