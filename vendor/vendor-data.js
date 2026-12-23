
(()=> {
  const KEYS={orders:'wiepay-vendor-orders',products:'wiepay-vendor-products',settlements:'wiepay-vendor-settlements',store:'wiepay-vendor-store'};
  const money=value=>'₦'+Number(value||0).toLocaleString('en-NG');
  const read=(key,fallback=[])=>{try{const x=JSON.parse(localStorage.getItem(key));return x===null?fallback:x}catch{return fallback}};
  const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  const demoItems=[
    {name:'Everyday runner sneakers',sku:'NSF-001',price:48500,quantity:1,image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=180&q=80'},
    {name:'Classic leather crossbody',sku:'NSF-002',price:36500,quantity:1,image:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=180&q=80'},
    {name:'Minimal smart watch',sku:'NSF-003',price:72500,quantity:1,image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=180&q=80'},
    {name:'Everyday canvas tote',sku:'NSF-004',price:18500,quantity:2,image:'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=180&q=80'}
  ];
  function seed(){
    if(!localStorage.getItem(KEYS.orders)){
      const now=Date.now();
      const make=(id,customerRef,status,itemIndex,total,daysAgo,settlementStatus='not_ready')=>{
        const item={...demoItems[itemIndex%demoItems.length]};
        return {id,customerOrderId:customerRef,deliveryGroupId:'DG-'+id.slice(-4),createdAt:new Date(now-daysAgo*86400000).toISOString(),status,items:[item],total:total||item.price*item.quantity,currency:'NGN',customer:{name:'Adaeze Okafor',phone:'+234 801 234 5678',email:'adaeze@example.com',address:'12 Akinola Street',city:'Ikeja',state:'Lagos State'},delivery:{method:'Vendor-managed dispatch',recipientName:'',evidenceFile:'',evidenceAt:null,events:[{label:'Order received by store',date:new Date(now-daysAgo*86400000).toISOString()}]},settlementStatus};
      };
      write(KEYS.orders,[
        make('WP-V-2601','WP-ORDER-7811','new',0,48500,0),
        make('WP-V-2602','WP-ORDER-7812','accepted',1,36500,1),
        make('WP-V-2603','WP-ORDER-7813','preparing',2,72500,1),
        make('WP-V-2604','WP-ORDER-7814','ready_for_dispatch',3,37000,2),
        make('WP-V-2605','WP-ORDER-7815','dispatched',0,48500,2),
        make('WP-V-2606','WP-ORDER-7816','evidence_submitted',1,36500,4),
        make('WP-V-2607','WP-ORDER-7817','delivered',2,72500,11,'protection_period'),
        make('WP-V-2608','WP-ORDER-7818','delivered',0,48500,12,'eligible'),
        make('WP-V-2609','WP-ORDER-7819','issue_reported',3,37000,8,'dispute_hold'),
        make('WP-V-2610','WP-ORDER-7820','delivered',1,36500,15,'reconciliation_hold'),
        make('WP-V-2611','WP-ORDER-7821','delivered',2,72500,19,'settled')
      ]);
      const orders=read(KEYS.orders);
      orders.find(x=>x.id==='WP-V-2602').delivery.events.push({label:'Order accepted by store',date:new Date(now-20*3600000).toISOString()});
      orders.find(x=>x.id==='WP-V-2603').delivery.events.push({label:'Order accepted by store',date:new Date(now-22*3600000).toISOString()},{label:'Store preparation started',date:new Date(now-16*3600000).toISOString()});
      orders.find(x=>x.id==='WP-V-2604').delivery.events.push({label:'Order accepted by store',date:new Date(now-44*3600000).toISOString()},{label:'Items packed and ready for dispatch',date:new Date(now-8*3600000).toISOString()});
      orders.find(x=>x.id==='WP-V-2605').delivery.events.push({label:'Order accepted by store',date:new Date(now-42*3600000).toISOString()},{label:'Dispatched by store',date:new Date(now-12*3600000).toISOString()});
      orders.find(x=>x.id==='WP-V-2606').delivery={method:'Vendor-managed dispatch',recipientName:'Chika Okoro',evidenceFile:'sample-delivery-photo.jpg',evidenceAt:new Date(now-3*86400000).toISOString(),events:[{label:'Order received by store',date:new Date(now-4*86400000).toISOString()},{label:'Dispatched by store',date:new Date(now-3.5*86400000).toISOString()},{label:'Delivery evidence submitted',date:new Date(now-3*86400000).toISOString()}]};
      orders.find(x=>x.id==='WP-V-2607').delivery={method:'Vendor-managed dispatch',recipientName:'Adaeze Okafor',evidenceFile:'delivery-confirmation-sample.jpg',evidenceAt:new Date(now-3*86400000).toISOString(),events:[{label:'Order received by store',date:new Date(now-11*86400000).toISOString()},{label:'Dispatched by store',date:new Date(now-3.5*86400000).toISOString()},{label:'Delivery evidence submitted',date:new Date(now-3*86400000).toISOString()},{label:'Customer notified',date:new Date(now-3*86400000).toISOString()}]};
      orders.find(x=>x.id==='WP-V-2608').delivery={method:'Vendor-managed dispatch',recipientName:'Tunde Adebayo',evidenceFile:'delivery-confirmation-sample.jpg',evidenceAt:new Date(now-11*86400000).toISOString(),events:[{label:'Order received by store',date:new Date(now-12*86400000).toISOString()},{label:'Dispatched by store',date:new Date(now-11.5*86400000).toISOString()},{label:'Delivery evidence submitted',date:new Date(now-11*86400000).toISOString()},{label:'Customer notified',date:new Date(now-11*86400000).toISOString()},{label:'Dispute window completed',date:new Date(now-2*86400000).toISOString()}]};
      orders.find(x=>x.id==='WP-V-2609').delivery={method:'Vendor-managed dispatch',recipientName:'Adaeze Okafor',evidenceFile:'delivery-photo-sample.jpg',evidenceAt:new Date(now-7*86400000).toISOString(),events:[{label:'Delivery confirmed',date:new Date(now-7*86400000).toISOString()},{label:'Customer reported an issue',date:new Date(now-6*86400000).toISOString()}]};
      orders.find(x=>x.id==='WP-V-2610').delivery={method:'Vendor-managed dispatch',recipientName:'Chika Okoro',evidenceFile:'delivery-photo-sample.jpg',evidenceAt:new Date(now-14*86400000).toISOString(),events:[{label:'Delivery confirmed',date:new Date(now-14*86400000).toISOString()},{label:'Settlement mismatch identified',date:new Date(now-12*86400000).toISOString()}]};
      orders.find(x=>x.id==='WP-V-2611').delivery={method:'Vendor-managed dispatch',recipientName:'Tunde Adebayo',evidenceFile:'delivery-complete-sample.jpg',evidenceAt:new Date(now-18*86400000).toISOString(),events:[{label:'Order received by store',date:new Date(now-19*86400000).toISOString()},{label:'Dispatched by store',date:new Date(now-18.5*86400000).toISOString()},{label:'Delivery evidence submitted',date:new Date(now-18*86400000).toISOString()},{label:'Customer notified',date:new Date(now-18*86400000).toISOString()},{label:'Protection period completed',date:new Date(now-10*86400000).toISOString()},{label:'Settlement processed',date:new Date(now-7*86400000).toISOString()}]};
      orders.push(make('WP-V-2612','WP-ORDER-7822','return_requested',3,37000,6,'dispute_hold'),make('WP-V-2613','WP-ORDER-7823','returned',1,36500,9,'not_ready'),make('WP-V-2614','WP-ORDER-7824','cancelled',0,48500,4,'not_ready'));
      orders.find(x=>x.id==='WP-V-2612').delivery={method:'Vendor-managed dispatch',recipientName:'Adaeze Okafor',evidenceFile:'return-delivery-sample.jpg',evidenceAt:new Date(now-5*86400000).toISOString(),events:[{label:'Delivery completed',date:new Date(now-5*86400000).toISOString()},{label:'Customer requested a return',date:new Date(now-4*86400000).toISOString()}]};
      orders.find(x=>x.id==='WP-V-2613').delivery={method:'Vendor-managed dispatch',recipientName:'Chika Okoro',evidenceFile:'return-received-sample.jpg',evidenceAt:new Date(now-8*86400000).toISOString(),events:[{label:'Delivery completed',date:new Date(now-8*86400000).toISOString()},{label:'Return received by store',date:new Date(now-2*86400000).toISOString()}]};
      orders.find(x=>x.id==='WP-V-2614').delivery.events.push({label:'Order cancelled',date:new Date(now-3*86400000).toISOString()});
      write(KEYS.orders,orders);
    }
    if(!localStorage.getItem(KEYS.products)){
      write(KEYS.products,[
        {id:'PR-001',name:'Everyday runner sneakers',sku:'NSF-001',category:'Footwear',price:48500,stock:24,status:'active',image:demoItems[0].image,updatedAt:new Date().toISOString()},
        {id:'PR-002',name:'Classic leather crossbody',sku:'NSF-002',category:'Bags',price:36500,stock:7,status:'active',image:demoItems[1].image,updatedAt:new Date().toISOString()},
        {id:'PR-003',name:'Minimal smart watch',sku:'NSF-003',category:'Electronics',price:72500,stock:3,status:'active',image:demoItems[2].image,updatedAt:new Date().toISOString()},
        {id:'PR-004',name:'Everyday canvas tote',sku:'NSF-004',category:'Accessories',price:18500,stock:0,status:'out_of_stock',image:demoItems[3].image,updatedAt:new Date().toISOString()},
        {id:'PR-005',name:'Weekend slip-on shoes',sku:'NSF-005',category:'Footwear',price:29500,stock:18,status:'draft',image:demoItems[0].image,updatedAt:new Date().toISOString()}
      ]);
    }
    if(!localStorage.getItem(KEYS.settlements)){
      write(KEYS.settlements,[
        {id:'SET-2601',orderId:'WP-V-2607',gross:72500,status:'protection_period',date:'Awaiting protection period'},
        {id:'SET-2602',orderId:'WP-V-2608',gross:48500,status:'eligible',date:'Eligible for settlement review'},
        {id:'SET-2603',orderId:'WP-V-2609',gross:37000,status:'dispute_hold',date:'Held while customer issue is unresolved'},
        {id:'SET-2604',orderId:'WP-V-2610',gross:36500,status:'reconciliation_hold',date:'Held pending separate reconciliation'},
        {id:'SET-2605',orderId:'WP-V-2611',gross:72500,status:'settled',date:'Sample settlement completed'}
      ]);
    }
    if(!localStorage.getItem(KEYS.store)){
      write(KEYS.store,{name:'Northside Footwear',tagline:'Everyday footwear and accessories',description:'Comfortable everyday essentials, selected with care.',email:'hello@northside.example',phone:'+234 801 234 5678',address:'12 Akinola Street, Ikeja, Lagos State',status:'active',dispatchModel:'Vendor-managed dispatch'});
    }
  }
  seed();
  const statusLabels={new:'New order',accepted:'Accepted',preparing:'Preparing',ready_for_dispatch:'Ready to dispatch',dispatched:'Dispatched',evidence_submitted:'Evidence submitted',delivered:'Delivered',issue_reported:'Issue reported',return_requested:'Return requested',returned:'Returned',cancelled:'Cancelled'};
  const settlementLabels={not_ready:'Awaiting delivery flow',protection_period:'Protection period',eligible:'Eligible',dispute_hold:'Dispute hold',reconciliation_hold:'Reconciliation hold',settled:'Settled'};
  window.WPVendorData={
    KEYS,money,read,write,
    orders:()=>read(KEYS.orders),saveOrders:value=>write(KEYS.orders,value),
    products:()=>read(KEYS.products),saveProducts:value=>write(KEYS.products,value),
    settlements:()=>read(KEYS.settlements),saveSettlements:value=>write(KEYS.settlements,value),
    store:()=>read(KEYS.store),saveStore:value=>write(KEYS.store,value),
    order:id=>read(KEYS.orders).find(x=>x.id===id),
    statusLabels,settlementLabels,
    statusClass:value=>({new:'orange',accepted:'blue',preparing:'blue',ready_for_dispatch:'orange',dispatched:'blue',evidence_submitted:'green',delivered:'green',issue_reported:'red',return_requested:'orange',returned:'gray',cancelled:'gray',protection_period:'orange',eligible:'green',dispute_hold:'red',reconciliation_hold:'red',settled:'green'}[value]||'gray'),
    toast(message){const host=document.getElementById('v-toast');if(!host)return;host.textContent=message;host.hidden=false;clearTimeout(window.vToastTimer);window.vToastTimer=setTimeout(()=>host.hidden=true,2600)}
  };
})();
