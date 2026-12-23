
(()=> {
  const read=(key)=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
  const clean=(v)=>String(v||'').trim();
  function profileData(){
    const saved=read('wiepay-prototype-profile')||{};
    const form=document.getElementById('profile-form');
    const value=(key)=>clean(saved[key]||(form&&form.elements.namedItem(key)?form.elements.namedItem(key).value:''));
    return {firstName:value('firstName'),lastName:value('lastName'),email:value('email'),phone:value('phone')};
  }
  function addressData(){
    const saved=read('wiepay-prototype-address')||{};
    const get=(key,id)=>clean(saved[key]||(document.getElementById(id)?document.getElementById(id).value:''));
    return {street:get('street','address-input'),city:get('city','city-input'),state:get('state','state-input')};
  }
  function evaluate(){
    const p=profileData(),a=addressData();
    const personal=!!(p.firstName&&p.lastName&&p.email&&p.phone);
    const address=!!(a.street&&a.city&&a.state);
    return {personal,address,complete:personal&&address};
  }
  function refresh(){
    const result=evaluate();
    const card=document.getElementById('profile-completion-card');
    if(card){
      card.hidden=result.complete;
      const personalStep=card.querySelector('[data-profile-step="personal"]');
      const addressStep=card.querySelector('[data-profile-step="address"]');
      if(personalStep){personalStep.classList.toggle('complete',result.personal);personalStep.querySelector('i').textContent=result.personal?'✓':'1'}
      if(addressStep){addressStep.classList.toggle('complete',result.address);addressStep.querySelector('i').textContent=result.address?'✓':'2'}
      const status=document.querySelector('.account-stat .stat-status');
      const note=status&&status.closest('.account-stat')?.querySelector('.stat-footnote');
      if(status){status.textContent=result.complete?'Complete':'Needs attention';status.style.color=result.complete?'#23966e':'#ad7628'}
      if(note)note.textContent=result.complete?'Your personal and delivery details are ready':'Complete your details and add a delivery address';
    }
    const required=document.getElementById('profile-required');
    const start=document.getElementById('application-start');
    const current=localStorage.getItem('wiepay-prototype-paylater-status')||'not-applied';
    if(required&&start&&current==='not-applied'){
      required.hidden=result.complete;
      start.hidden=!result.complete;
    }
    return result;
  }
  document.addEventListener('DOMContentLoaded',()=>{
    refresh();
    ['save-profile','save-address'].forEach(id=>{
      const button=document.getElementById(id);
      if(button)button.addEventListener('click',()=>setTimeout(refresh,40));
    });
    const observer=document.getElementById('application-start');
    if(observer&&window.MutationObserver){
      const mo=new MutationObserver(()=>refresh());
      mo.observe(observer,{attributes:true,attributeFilter:['hidden']});
    }
    window.refreshWiePayProfileCompletion=refresh;
  });
  window.refreshWiePayProfileCompletion=refresh;
})();
