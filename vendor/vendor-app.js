
(()=> {
  const D=window.WPVendorData;if(!D)return;
  const $=id=>document.getElementById(id);
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const date=value=>value?new Date(value).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'}):'—';
  const dateTime=value=>value?new Date(value).toLocaleString('en-NG',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
  const badge=(status)=>'<span class="v-status '+D.statusClass(status)+'">'+esc(D.statusLabels[status]||D.settlementLabels[status]||status)+'</span>';
  const imgFallback='https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=140&q=80';
  function renderDashboard(){
    if(!$('dash-new-orders'))return;
    const orders=D.orders(),products=D.products(),settlements=D.settlements();
    $('dash-new-orders').textContent=orders.filter(x=>x.status==='new').length;
    $('dash-active-orders').textContent=orders.filter(x=>['accepted','preparing','ready_for_dispatch','dispatched','evidence_submitted'].includes(x.status)).length;
    $('dash-active-products').textContent=products.filter(x=>x.status==='active').length;
    $('dash-low-stock').textContent=products.filter(x=>x.stock<=8&&x.stock>0||x.stock===0).length+' need stock attention';
    $('dash-eligible-settlements').textContent=settlements.filter(x=>x.status==='eligible').length;
    $('dash-held-settlements').textContent=settlements.filter(x=>['dispute_hold','reconciliation_hold'].includes(x.status)).length+' currently on hold';
    $('dash-protection-count').textContent=settlements.filter(x=>x.status==='protection_period').length+' orders';
    $('dash-eligible-count').textContent=settlements.filter(x=>x.status==='eligible').length+' orders';
    $('dash-hold-count').textContent=settlements.filter(x=>['dispute_hold','reconciliation_hold'].includes(x.status)).length+' orders';
    $('vendor-today').textContent=new Date().toLocaleDateString('en-NG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const rows=orders.slice(0,5).map(o=>'<tr><td><a class="v-order-number" href="order.html?id='+encodeURIComponent(o.id)+'">'+esc(o.id)+'</a><span class="v-muted-line">'+esc(o.customerOrderId)+'</span></td><td>'+esc(o.customer.name)+'</td><td>'+badge(o.status)+'</td><td><b>'+D.money(o.total)+'</b></td></tr>').join('');
    $('dash-recent-orders').innerHTML=rows;
  }
  function renderOrderList(){
    const host=$('vendor-orders-table');if(!host)return;
    let filter='all';
    const search=$('vendor-order-search');
    function draw(){
      const q=(search?.value||'').toLowerCase();
      const all=D.orders();
      const list=all.filter(o=>{
        const text=[o.id,o.customerOrderId,o.customer.name,o.customer.phone,o.items.map(x=>x.name).join(' ')].join(' ').toLowerCase();
        const matches=filter==='all'||(filter==='new'&&o.status==='new')||(filter==='active'&&['accepted','preparing','ready_for_dispatch'].includes(o.status))||(filter==='dispatched'&&['dispatched','evidence_submitted'].includes(o.status))||(filter==='issues'&&['issue_reported','return_requested'].includes(o.status))||(filter==='completed'&&['delivered','returned','cancelled'].includes(o.status));
        return matches&&text.includes(q);
      });
      $('vendor-orders-count').textContent=list.length+' order'+(list.length===1?'':'s');
      $('vendor-orders-empty').hidden=list.length>0;
      host.innerHTML=list.map(o=>'<tr><td><a class="v-order-number" href="order.html?id='+encodeURIComponent(o.id)+'">'+esc(o.id)+'</a><span class="v-muted-line">'+esc(o.customerOrderId)+'</span></td><td><b>'+esc(o.customer.name)+'</b><span class="v-muted-line">'+esc(o.customer.city)+', '+esc(o.customer.state)+'</span></td><td>'+o.items.reduce((n,x)=>n+x.quantity,0)+' item(s)<span class="v-muted-line">'+esc(o.items[0]?.name||'Store item')+'</span></td><td>'+date(o.createdAt)+'</td><td>'+badge(o.status)+'</td><td><b>'+D.money(o.total)+'</b></td><td><a class="v-link" href="order.html?id='+encodeURIComponent(o.id)+'">Open →</a></td></tr>').join('');
    }
    document.querySelectorAll('[data-vorder-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.vorderFilter;document.querySelectorAll('[data-vorder-filter]').forEach(x=>x.classList.toggle('active',x===button));draw()}));
    if(search)search.addEventListener('input',draw);draw();
  }
  function settlementMessage(order){
    const state=order.settlementStatus||'not_ready';
    const messages={
      not_ready:'Delivery evidence submission is not enough to start settlement. The approved delivery and customer-notification flow must be completed first.',
      protection_period:'Valid delivery and customer notification are represented in this sample. The default 7-day dispute-protection period applies unless an authorised admin configures a different period. Settlement is not yet eligible.',
      eligible:'The sample protection period has completed and no active dispute or hold is shown. This delivery group is eligible for platform settlement processing; vendors cannot trigger or release it.',
      dispute_hold:'Settlement is on hold while the customer issue remains unresolved. Do not attempt to release or adjust this amount.',
      reconciliation_hold:'Settlement is held because delivery and settlement records disagree. The mismatch requires a separate reconciliation process; confirmed delivery values are preserved and no automatic adjustment is made.',
      settled:'This is a sample completed settlement state. It does not represent a real transfer to your bank.'
    };
    return {state,label:D.settlementLabels[state]||'Awaiting delivery flow',message:messages[state]||messages.not_ready};
  }
  function renderOrderDetail(){
    const host=$('vendor-order-content');if(!host)return;
    const id=new URLSearchParams(location.search).get('id'),order=D.order(id);
    if(!order){$('vendor-order-not-found').hidden=false;return}
    host.hidden=false;
    $('vendor-order-title').textContent=order.id;
    $('vendor-order-subtitle').textContent='Customer checkout '+order.customerOrderId+' · your store delivery group '+order.deliveryGroupId;
    $('vendor-order-status').outerHTML=badge(order.status).replace('<span ','<span id="vendor-order-status" ');
    $('vendor-group-reference').textContent=order.deliveryGroupId;
    $('vendor-customer-order-ref').textContent=order.customerOrderId;
    $('vendor-order-total').textContent=D.money(order.total);
    $('vendor-customer-name').textContent=order.customer.name;
    $('vendor-customer-phone').textContent=order.customer.phone;
    $('vendor-customer-address').textContent=[order.customer.address,order.customer.city,order.customer.state].filter(Boolean).join(', ');
    $('vendor-order-items').innerHTML=order.items.map(item=>'<div class="v-product-card"><img src="'+esc(item.image||imgFallback)+'" alt=""><div><b>'+esc(item.name)+'</b><small>SKU '+esc(item.sku||'—')+' · Qty '+item.quantity+'</small></div><strong>'+D.money(item.price*item.quantity)+'</strong></div>').join('');
    const actionBox=$('vendor-order-actions');actionBox.innerHTML='';
    const addAction=(label,next,desc)=>{const btn=document.createElement('button');btn.className='v-primary';btn.type='button';btn.textContent=label;btn.addEventListener('click',()=>{const latest=D.orders(),target=latest.find(x=>x.id===id);if(!target)return;target.status=next;target.delivery.events=target.delivery.events||[];target.delivery.events.push({label:desc,date:new Date().toISOString()});D.saveOrders(latest);renderOrderDetail();D.toast('Order preview updated.');});actionBox.appendChild(btn)};
    const description={
      new:'Review the order assigned to your store. Accept it to begin preparing the products.',
      accepted:'Your store has accepted this delivery group. Start preparing the products.',
      preparing:'Pack and check the items, then mark this delivery group ready for dispatch.',
      ready_for_dispatch:'Your store is ready to dispatch. Use your own rider, driver or logistics provider.',
      dispatched:'Once the items reach the recipient, submit the required delivery evidence.',
      evidence_submitted:'Evidence is submitted. The platform/customer-notification flow continues from here.',
      delivered:'This delivery has completed the customer-facing delivery flow in this sample.',
      issue_reported:'A customer issue has been reported. The affected settlement remains on hold while it is unresolved.',
      return_requested:'A return has been requested for this delivery group.',
      returned:'The returned items have been recorded in this sample.',
      cancelled:'This delivery group is cancelled in the sample data.'
    };
    $('vendor-action-description').textContent=description[order.status]||'Review this delivery group.';
    if(order.status==='new')addAction('Accept order','accepted','Order accepted by vendor');
    if(order.status==='accepted')addAction('Start preparing','preparing','Store preparation started');
    if(order.status==='preparing')addAction('Mark ready to dispatch','ready_for_dispatch','Items packed and ready for dispatch');
    if(order.status==='ready_for_dispatch')addAction('Mark as dispatched','dispatched','Dispatched by vendor using its own logistics');
    $('vendor-evidence-panel').hidden=order.status!=='dispatched';
    const existingEvidence=['evidence_submitted','delivered','issue_reported','return_requested','returned'].includes(order.status)&&!!order.delivery.evidenceAt;
    $('vendor-evidence-submitted').hidden=!existingEvidence;
    if(existingEvidence){
      $('vendor-evidence-recipient').textContent=order.delivery.recipientName||'—';
      $('vendor-evidence-file').textContent=order.delivery.evidenceFile||'—';
      $('vendor-evidence-time').textContent=dateTime(order.delivery.evidenceAt)+' (sample local time)';
    }
    const settle=settlementMessage(order);
    $('vendor-settlement-badge').textContent=settle.label;
    $('vendor-settlement-badge').className='v-status '+D.statusClass(settle.state);
    $('vendor-settlement-copy').textContent=settle.message;
    if(order.status==='issue_reported')$('vendor-settlement-copy').textContent='Settlement is on hold while the customer issue is unresolved. '+settle.message;
    $('vendor-order-timeline').innerHTML=(order.delivery.events||[]).map((event,i)=>'<div class="v-timeline-row done"><i class="v-timeline-dot"></i><div><b>'+esc(event.label)+'</b><small>'+dateTime(event.date)+'</small></div></div>').join('');
    const form=$('vendor-evidence-form');
    if(form&&!form.dataset.bound){
      form.dataset.bound='1';
      const photo=$('vendor-evidence-photo');
      photo.addEventListener('change',()=>{
        const file=photo.files[0],preview=$('vendor-evidence-preview');
        if(!file){preview.hidden=true;return}
        if(!file.type.startsWith('image/')){photo.value='';$('vendor-evidence-error').textContent='Please choose an image for the sample evidence.';preview.hidden=true;return}
        $('vendor-evidence-error').textContent='';
        $('vendor-evidence-image').src=URL.createObjectURL(file);
        $('vendor-evidence-file-name').textContent=file.name+' · local preview only';
        preview.hidden=false;
      });
      form.addEventListener('submit',event=>{
        event.preventDefault();
        const file=photo.files[0],recipient=$('vendor-recipient-name').value.trim();
        if(!recipient||!file){$('vendor-evidence-error').textContent='Enter the recipient name and choose a delivery photo.';return}
        if(file.size>5*1024*1024){$('vendor-evidence-error').textContent='Choose a sample image smaller than 5 MB.';return}
        const latest=D.orders(),target=latest.find(x=>x.id===id);if(!target)return;
        const stamp=new Date().toISOString();
        target.delivery.recipientName=recipient;target.delivery.evidenceFile=file.name;target.delivery.evidenceAt=stamp;target.status='evidence_submitted';target.settlementStatus='not_ready';
        target.delivery.events.push({label:'Delivery evidence submitted',date:stamp});
        D.saveOrders(latest);renderOrderDetail();D.toast('Sample delivery evidence recorded. Settlement has not been triggered.');
      });
    }
  }
  function renderProducts(){
    const host=$('vendor-products-table');if(!host)return;
    let filter='all';const search=$('vendor-product-search');
    function draw(){
      const q=(search?.value||'').toLowerCase(),all=D.products();
      const list=all.filter(p=>(filter==='all'||p.status===filter)&&[p.name,p.sku,p.category].join(' ').toLowerCase().includes(q));
      $('products-total').textContent=all.length;$('products-live').textContent=all.filter(p=>p.status==='active').length;$('products-draft').textContent=all.filter(p=>p.status!=='active').length;
      $('vendor-products-empty').hidden=list.length>0;
      host.innerHTML=list.map(p=>'<tr><td><div class="v-order-products"><img class="v-order-thumb" src="'+esc(p.image||imgFallback)+'" alt=""><div><b>'+esc(p.name)+'</b><span class="v-muted-line">'+esc(p.sku)+'</span></div></div></td><td>'+esc(p.category)+'</td><td><b>'+D.money(p.price)+'</b></td><td>'+p.stock+'</td><td>'+(p.status==='active'?'<span class="v-status green">Published</span>':p.status==='draft'?'<span class="v-status orange">Draft</span>':'<span class="v-status gray">Out of stock</span>')+'</td><td><button class="v-secondary" data-toggle-product="'+esc(p.id)+'" '+(p.status==='out_of_stock'?'disabled':'')+'>'+(p.status==='active'?'Pause listing':p.status==='out_of_stock'?'Restock first':'Publish')+'</button></td></tr>').join('');
      host.querySelectorAll('[data-toggle-product]').forEach(button=>button.addEventListener('click',()=>{
        const products=D.products(),p=products.find(x=>x.id===button.dataset.toggleProduct);if(!p)return;
        p.status=p.status==='active'?'draft':(p.stock>0?'active':'out_of_stock');p.updatedAt=new Date().toISOString();D.saveProducts(products);draw();D.toast('Product listing updated in this preview.');
      }));
    }
    document.querySelectorAll('[data-product-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.productFilter;document.querySelectorAll('[data-product-filter]').forEach(x=>x.classList.toggle('active',x===button));draw()}));
    if(search)search.addEventListener('input',draw);
    const panel=$('add-product-panel');
    $('show-add-product')?.addEventListener('click',()=>{panel.hidden=false;panel.scrollIntoView({behavior:'smooth',block:'center'})});
    $('hide-add-product')?.addEventListener('click',()=>panel.hidden=true);
    $('cancel-product')?.addEventListener('click',()=>{$('vendor-product-form').reset();panel.hidden=true});
    $('vendor-product-form')?.addEventListener('submit',event=>{
      event.preventDefault();const data=Object.fromEntries(new FormData(event.currentTarget).entries());
      if(!data.name||!data.sku||!data.category||Number(data.price)<=0||Number(data.stock)<0){$('product-form-error').textContent='Complete the product details before saving.';return}
      const products=D.products();if(products.some(p=>p.sku.toLowerCase()===data.sku.toLowerCase())){$('product-form-error').textContent='This SKU already exists in the sample catalogue.';return}
      products.unshift({id:'PR-'+Date.now().toString().slice(-6),name:data.name,sku:data.sku,category:data.category,price:Number(data.price),stock:Number(data.stock),status:data.stock==='0'?'out_of_stock':data.status,image:data.image||imgFallback,updatedAt:new Date().toISOString()});
      D.saveProducts(products);event.currentTarget.reset();panel.hidden=true;$('product-form-error').textContent='';draw();D.toast('Sample product added to your catalogue.');
    });
    draw();
  }
  function renderInventory(){
    const host=$('vendor-inventory-table');if(!host)return;
    let filter='all';const search=$('vendor-inventory-search');
    function draw(){
      const all=D.products(),q=(search?.value||'').toLowerCase();
      $('inventory-total').textContent=all.length;$('inventory-low').textContent=all.filter(p=>p.stock>0&&p.stock<=8).length;$('inventory-out').textContent=all.filter(p=>p.stock===0).length;
      const list=all.filter(p=>(filter==='all'||(filter==='low'&&p.stock>0&&p.stock<=8)||(filter==='out'&&p.stock===0))&&[p.name,p.sku].join(' ').toLowerCase().includes(q));
      host.innerHTML=list.map(p=>'<tr><td><div class="v-order-products"><img class="v-order-thumb" src="'+esc(p.image||imgFallback)+'" alt=""><div><b>'+esc(p.name)+'</b><span class="v-muted-line">'+esc(p.category)+'</span></div></div></td><td>'+esc(p.sku)+'</td><td><b>'+p.stock+' units</b></td><td><span class="v-status '+(p.stock===0?'red':p.stock<=8?'orange':'green')+'">'+(p.stock===0?'Out of stock':p.stock<=8?'Low stock':'In stock')+'</span></td><td><div style="display:flex;gap:7px;align-items:center;min-width:160px"><input type="number" min="0" max="99999" value="'+p.stock+'" data-stock-input="'+esc(p.id)+'" style="width:82px;border:1px solid #dde3e9;border-radius:9px;padding:9px;font-size:11px"><button class="v-secondary" data-stock-save="'+esc(p.id)+'">Save</button></div></td></tr>').join('');
      host.querySelectorAll('[data-stock-save]').forEach(button=>button.addEventListener('click',()=>{
        const input=host.querySelector('[data-stock-input="'+button.dataset.stockSave+'"]'),value=Number(input?.value);
        if(!Number.isInteger(value)||value<0){D.toast('Enter a valid stock quantity.');return}
        const products=D.products(),p=products.find(x=>x.id===button.dataset.stockSave);if(!p)return;
        p.stock=value;if(value===0)p.status='out_of_stock';else if(p.status==='out_of_stock')p.status='active';p.updatedAt=new Date().toISOString();D.saveProducts(products);draw();D.toast('Stock quantity updated.');
      }));
    }
    document.querySelectorAll('[data-stock-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.stockFilter;document.querySelectorAll('[data-stock-filter]').forEach(x=>x.classList.toggle('active',x===button));draw()}));
    if(search)search.addEventListener('input',draw);draw();
  }
  function renderPayments(){
    const host=$('vendor-settlements-table');if(!host)return;
    let filter='all';
    function draw(){
      const all=D.settlements(),orders=D.orders();
      $('settle-gross').textContent=D.money(all.reduce((sum,x)=>sum+x.gross,0));
      $('settle-protection').textContent=all.filter(x=>x.status==='protection_period').length;
      $('settle-eligible').textContent=all.filter(x=>x.status==='eligible').length;
      $('settle-hold').textContent=all.filter(x=>['dispute_hold','reconciliation_hold'].includes(x.status)).length;
      const list=all.filter(x=>filter==='all'||(filter==='holds'&&['dispute_hold','reconciliation_hold'].includes(x.status))||x.status===filter);
      host.innerHTML=list.map(s=>'<tr><td><b>'+esc(s.id)+'</b></td><td><a class="v-order-number" href="order.html?id='+encodeURIComponent(s.orderId)+'">'+esc(s.orderId)+'</a></td><td><b>'+D.money(s.gross)+'</b><span class="v-muted-line">Sample gross order value</span></td><td>'+badge(s.status)+'</td><td>'+esc(s.date)+'</td></tr>').join('');
    }
    document.querySelectorAll('[data-settlement-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.settlementFilter;document.querySelectorAll('[data-settlement-filter]').forEach(x=>x.classList.toggle('active',x===button));draw()}));
    draw();
  }
  function renderStore(){
    const form=$('vendor-store-form');if(!form)return;
    const store=D.store();
    Object.entries(store).forEach(([key,value])=>{const input=form.elements.namedItem(key);if(input&&typeof value==='string')input.value=value});
    const badgeEl=$('vendor-store-status');if(badgeEl)badgeEl.textContent=store.status==='active'?'Active preview':'Setup in progress';
    form.addEventListener('submit',event=>{
      event.preventDefault();const data=Object.fromEntries(new FormData(form).entries());
      if(!data.name||!data.description||!data.email||!data.phone||!data.address){$('vendor-store-error').textContent='Complete the required store information.';return}
      const updated={...store,...data};D.saveStore(updated);try{const key='wiepay-vendor-session',session=JSON.parse(localStorage.getItem(key)||'null');if(session){session.storeName=updated.name;localStorage.setItem(key,JSON.stringify(session))}}catch{}$('vendor-store-error').textContent='';D.toast('Store profile saved in this preview.');
    });
  }
  document.addEventListener('DOMContentLoaded',()=>{
    renderDashboard();renderOrderList();renderOrderDetail();renderProducts();renderInventory();renderPayments();renderStore();
    if(window.lucide)window.lucide.createIcons({attrs:{'stroke-width':1.8}});
  });
})();
