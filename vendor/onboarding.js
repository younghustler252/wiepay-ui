
(()=> {
  const KEY='wiepay-vendor-onboarding';
  const $=id=>document.getElementById(id);
  const form=$('vendor-onboarding-form'),state=$('onboarding-state');
  if(!form||!state)return;
  let current=null;try{current=JSON.parse(localStorage.getItem(KEY)||'null')}catch{}
  const fields=['businessName','storeName','businessType','category','email','phone','address','description'];
  function values(){return Object.fromEntries(fields.map(name=>[name,form.elements.namedItem(name)?.value||'']))}
  function fill(data){fields.forEach(name=>{const input=form.elements.namedItem(name);if(input&&data&&data[name])input.value=data[name]})}
  function show(status,data){
    const labels={draft:['Draft saved','Your vendor application is saved locally. You can return to complete it.'],under_review:['Application submitted','Your sample application is awaiting review. No real vendor verification has taken place.'],needs_information:['More information requested','This sample state shows how WiePay could request additional business information before completing a review.'],approved:['Sample application approved','Your vendor application is approved in this preview. Continue to the separate vendor workspace to explore the store experience.']};
    const copy=labels[status]||labels.draft;
    $('onboarding-status').textContent=copy[0];
    $('onboarding-status').className='v-status '+(status==='approved'?'green':status==='needs_information'?'orange':status==='under_review'?'blue':'gray');
    $('onboarding-state-title').textContent=copy[0];
    $('onboarding-state-copy').textContent=copy[1];
    $('onboarding-state-date').textContent=data&&data.updatedAt?'Updated '+new Date(data.updatedAt).toLocaleString('en-NG'):'';
    form.hidden=status==='under_review'||status==='approved';
    state.hidden=status==='draft';
    $('request-more-info').hidden=status!=='under_review';
    $('approve-vendor-demo').hidden=status!=='under_review';
    $('open-vendor-portal').hidden=status!=='approved';
    $('edit-vendor-application').hidden=status==='approved';
    if(status==='needs_information'){form.hidden=false;state.hidden=false;$('request-more-info').hidden=true;$('approve-vendor-demo').hidden=true}
  }
  if(current){fill(current);show(current.status,current)}
  const doc=$('vendor-document');
  if(doc)doc.addEventListener('change',()=>{$('vendor-document-name').textContent=doc.files[0]?doc.files[0].name+' · '+(doc.files[0].size/1024/1024).toFixed(2)+' MB':'No sample file selected.'});
  function save(status){
    const data={...(current||{}),...values(),status,documentName:doc&&doc.files[0]?doc.files[0].name:(current&&current.documentName||''),updatedAt:new Date().toISOString()};
    current=data;localStorage.setItem(KEY,JSON.stringify(data));return data;
  }
  $('save-vendor-draft').addEventListener('click',()=>{const data=save('draft');$('onboarding-status').textContent='Draft saved';state.hidden=false;form.hidden=false;$('onboarding-state-title').textContent='Draft saved';$('onboarding-state-copy').textContent='Your application has been saved locally. Continue whenever you are ready.';$('onboarding-state-date').textContent='Saved '+new Date(data.updatedAt).toLocaleString('en-NG');$('request-more-info').hidden=true;$('approve-vendor-demo').hidden=true;$('open-vendor-portal').hidden=true;$('edit-vendor-application').hidden=true});
  form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;const data=save('under_review');show('under_review',data)});
  $('request-more-info').addEventListener('click',()=>{const data=save('needs_information');show('needs_information',data)});
  $('approve-vendor-demo').addEventListener('click',()=>{const data=save('approved');const store={name:data.storeName||data.businessName,tagline:data.category||'Local business',description:data.description,email:data.email,phone:data.phone,address:data.address,status:'active',dispatchModel:'Vendor-managed dispatch'};localStorage.setItem('wiepay-vendor-store',JSON.stringify(store));let users=[];try{users=JSON.parse(localStorage.getItem('wiepay-vendor-users')||'[]')}catch{}let demo=users.find(x=>x.email==='vendor@example.com');if(demo)demo.storeName=store.name;else users.push({email:'vendor@example.com',password:'WiePayVendor123!',storeName:store.name,vendorId:'VND-001'});localStorage.setItem('wiepay-vendor-users',JSON.stringify(users));show('approved',data)});
  $('edit-vendor-application').addEventListener('click',()=>{form.hidden=false;state.hidden=true;form.scrollIntoView({behavior:'smooth',block:'center'})});
})();
