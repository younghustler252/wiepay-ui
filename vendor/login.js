
(()=> {
  const KEY='wiepay-vendor-session',USERS='wiepay-vendor-users';
  let users=[];try{users=JSON.parse(localStorage.getItem(USERS)||'[]')}catch{}
  if(!users.some(x=>x.email==='vendor@example.com')){
    users.push({email:'vendor@example.com',password:'WiePayVendor123!',storeName:'Northside Footwear',vendorId:'VND-001'});
    localStorage.setItem(USERS,JSON.stringify(users));
  }
  const form=document.getElementById('vendor-login-form');
  if(!form)return;
  const next=new URLSearchParams(location.search).get('next');
  const allowed=['index.html','orders.html','order.html','products.html','inventory.html','payments.html','store.html'];
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(form).entries());
    const user=users.find(x=>x.email.toLowerCase()===String(data.email).toLowerCase()&&x.password===data.password);
    const error=document.getElementById('vendor-login-error');
    if(!user){error.textContent='Those details did not match the demo vendor account. Try the sample access details below.';return}
    localStorage.setItem(KEY,JSON.stringify({...user,signedInAt:new Date().toISOString()}));
    location.href=allowed.includes(next)?next:'index.html';
  });
})();
