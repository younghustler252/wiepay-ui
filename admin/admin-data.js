(()=> {
  const KEY='wiepay-admin-preview-data';
  const SETTINGS='wiepay-admin-preview-settings';
  const now=Date.now();
  const ago=(days,hours=0)=>new Date(now-days*86400000-hours*3600000).toISOString();
  const seed={
    vendors:[
      {id:'VEN-1042',name:'Northside Footwear',owner:'Tomi Adebayo',email:'tomi@northside.example',category:'Fashion & footwear',tenant:'Northside Retail Ltd',joined:ago(2),status:'pending',orders:0,volume:0,dispatch:'Vendor-managed',documents:'Restricted review pack'},
      {id:'VEN-1038',name:'Luma Home Studio',owner:'Amara Nwosu',email:'ops@lumahome.example',category:'Home & living',tenant:'Luma Home Limited',joined:ago(1),status:'more_info',orders:12,volume:426500,dispatch:'Vendor-managed',documents:'Restricted review pack'},
      {id:'VEN-1021',name:'Everyday Tech',owner:'Femi Balogun',email:'team@everydaytech.example',category:'Electronics',tenant:'Everyday Tech NG',joined:ago(18),status:'active',orders:184,volume:12845000,dispatch:'Vendor-managed',documents:'Verified'},
      {id:'VEN-1009',name:'Mellow Beauty',owner:'Zainab Yusuf',email:'hello@mellowbeauty.example',category:'Beauty & personal care',tenant:'Mellow Beauty Stores',joined:ago(47),status:'active',orders:96,volume:6240000,dispatch:'Vendor-managed',documents:'Verified'},
      {id:'VEN-0997',name:'Urban Threads',owner:'Chidi Okeke',email:'sales@urbanthreads.example',category:'Fashion',tenant:'Urban Threads NG',joined:ago(76),status:'suspended',orders:43,volume:2890000,dispatch:'Vendor-managed',documents:'Restricted review pack'},
      {id:'VEN-0988',name:'Olive Market',owner:'Kemi Ojo',email:'support@olivemarket.example',category:'Food & groceries',tenant:'Olive Market',joined:ago(98),status:'active',orders:231,volume:19450000,dispatch:'Vendor-managed',documents:'Verified'}
    ],
    customers:[
      {id:'CUS-20841',name:'Adaeze Okafor',email:'adaeze.o•••@mail.example',phone:'+234 80• ••• 2148',joined:ago(12),status:'active',orders:8,credit:'Approved',tenant:'Platform'},
      {id:'CUS-20713',name:'Tunde Adebayo',email:'tunde.a•••@mail.example',phone:'+234 81• ••• 9031',joined:ago(32),status:'active',orders:4,credit:'Not applied',tenant:'Platform'},
      {id:'CUS-20580',name:'Chika Okoro',email:'chika.o•••@mail.example',phone:'+234 80• ••• 7784',joined:ago(42),status:'restricted',orders:11,credit:'Restricted',tenant:'Platform'},
      {id:'CUS-20496',name:'Ifeoma Eze',email:'ifeoma.e•••@mail.example',phone:'+234 90• ••• 6320',joined:ago(65),status:'active',orders:2,credit:'Pending review',tenant:'Platform'},
      {id:'CUS-20317',name:'Musa Ibrahim',email:'musa.i•••@mail.example',phone:'+234 70• ••• 1876',joined:ago(91),status:'active',orders:17,credit:'Approved',tenant:'Platform'}
    ],
    orders:[
      {id:'WP-ORD-7811',customer:'Adaeze Okafor',customerId:'CUS-20841',date:ago(0,5),total:133500,payment:'Pay Later',status:'in_fulfilment',groups:[{id:'DG-7811-A',vendor:'Everyday Tech',items:'Wireless headphones · 1',amount:72500,status:'dispatched',evidence:'Evidence pending',settlement:'Protection period'},{id:'DG-7811-B',vendor:'Mellow Beauty',items:'Daily glow skincare · 1',amount:61000,status:'preparing',evidence:'Not submitted',settlement:'Awaiting delivery'}]},
      {id:'WP-ORD-7808',customer:'Tunde Adebayo',customerId:'CUS-20713',date:ago(1),total:48500,payment:'Card',status:'delivered',groups:[{id:'DG-7808-A',vendor:'Northside Footwear',items:'Everyday runner sneakers · 1',amount:48500,status:'delivered',evidence:'Recorded',settlement:'Eligible'}]},
      {id:'WP-ORD-7799',customer:'Chika Okoro',customerId:'CUS-20580',date:ago(3),total:109000,payment:'Pay Later',status:'issue_reported',groups:[{id:'DG-7799-A',vendor:'Urban Threads',items:'Everyday denim · 2',amount:73000,status:'issue_reported',evidence:'Recorded',settlement:'Dispute hold'},{id:'DG-7799-B',vendor:'Olive Market',items:'Home essentials · 1',amount:36000,status:'delivered',evidence:'Recorded',settlement:'Eligible'}]},
      {id:'WP-ORD-7782',customer:'Ifeoma Eze',customerId:'CUS-20496',date:ago(6),total:36500,payment:'Card',status:'delivered',groups:[{id:'DG-7782-A',vendor:'Luma Home Studio',items:'Ceramic table lamp · 1',amount:36500,status:'delivered',evidence:'Recorded',settlement:'Protection period'}]}
    ],
    applications:[
      {id:'BNPL-4108',customer:'Ifeoma Eze',customerId:'CUS-20496',submitted:ago(0,4),status:'pending',employment:'Salaried',employer:'Employer details submitted',income:'₦420,000 / month',requested:250000,docs:'Restricted · 3 files',risk:'Awaiting manual review',notes:'New application. Review identity and income evidence under the approved credit policy.'},
      {id:'BNPL-4104',customer:'Chika Okoro',customerId:'CUS-20580',submitted:ago(1),status:'more_info',employment:'Salaried',employer:'Employer details submitted',income:'₦310,000 / month',requested:180000,docs:'Restricted · 2 files',risk:'Additional information requested',notes:'Customer has been asked to provide an updated income document.'},
      {id:'BNPL-4097',customer:'Musa Ibrahim',customerId:'CUS-20317',submitted:ago(3),status:'pending',employment:'Salaried',employer:'Employer details submitted',income:'₦560,000 / month',requested:300000,docs:'Restricted · 4 files',risk:'Awaiting manual review',notes:'Application submitted for review.'},
      {id:'BNPL-4076',customer:'Adaeze Okafor',customerId:'CUS-20841',submitted:ago(11),status:'approved',employment:'Salaried',employer:'Employer details submitted',income:'₦480,000 / month',requested:220000,approved:200000,docs:'Restricted · 3 files',risk:'Approved under sample policy',notes:'Sample approval. Existing credit account shown in customer view.'},
      {id:'BNPL-4051',customer:'Tunde Adebayo',customerId:'CUS-20713',submitted:ago(14),status:'rejected',employment:'Salaried',employer:'Employer details submitted',income:'₦260,000 / month',requested:180000,docs:'Restricted · 2 files',risk:'Not approved',notes:'Sample previous decision.'}
    ],
    settlements:[
      {id:'SET-6601',vendor:'Everyday Tech',order:'WP-ORD-7811',group:'DG-7811-A',amount:72500,status:'protection_period',eligible:ago(-4),note:'Valid delivery/customer notification flow in progress.'},
      {id:'SET-6594',vendor:'Northside Footwear',order:'WP-ORD-7808',group:'DG-7808-A',amount:48500,status:'eligible',eligible:ago(0),note:'Protection period completed. Awaiting authorised settlement processing.'},
      {id:'SET-6587',vendor:'Urban Threads',order:'WP-ORD-7799',group:'DG-7799-A',amount:73000,status:'dispute_hold',eligible:ago(0),note:'Customer issue remains unresolved. Keep the affected amount on hold.'},
      {id:'SET-6586',vendor:'Olive Market',order:'WP-ORD-7799',group:'DG-7799-B',amount:36000,status:'eligible',eligible:ago(0),note:'Separate vendor delivery group; unaffected by the other group dispute.'},
      {id:'SET-6572',vendor:'Luma Home Studio',order:'WP-ORD-7782',group:'DG-7782-A',amount:36500,status:'reconciliation_hold',eligible:ago(0),note:'Delivery and settlement records do not agree. Hold pending separate reconciliation.'},
      {id:'SET-6540',vendor:'Mellow Beauty',order:'WP-ORD-7751',group:'DG-7751-A',amount:61000,status:'settled',eligible:ago(8),note:'Sample historical settlement record.'}
    ],
    disputes:[
      {id:'DSP-3107',order:'WP-ORD-7799',group:'DG-7799-A',customer:'Chika Okoro',vendor:'Urban Threads',type:'Item not as described',opened:ago(2),status:'open',hold:73000,summary:'Customer reported a product issue. Evidence and conversation review are pending.',events:[['Customer issue reported',ago(2)],['Affected delivery group placed on settlement hold',ago(2)],['Operations review pending',null]]},
      {id:'DSP-3094',order:'WP-ORD-7768',group:'DG-7768-A',customer:'Musa Ibrahim',vendor:'Everyday Tech',type:'Delivery not received',opened:ago(5),status:'reviewing',hold:84500,summary:'Vendor delivery evidence submitted; customer response still required.',events:[['Customer dispute opened',ago(5)],['Vendor evidence received',ago(4)],['Customer follow-up pending',null]]}
    ],
    activity:[
      {label:'New Pay Later application submitted',detail:'BNPL-4108 · Ifeoma Eze',when:ago(0,4),icon:'wallet-cards',tone:'green',view:'bnpl'},
      {label:'Customer issue placed on hold',detail:'DSP-3107 · Urban Threads delivery group',when:ago(2),icon:'shield-alert',tone:'orange',view:'disputes'},
      {label:'Vendor requested to update application',detail:'VEN-1038 · Luma Home Studio',when:ago(1),icon:'store',tone:'blue',view:'vendors'},
      {label:'Settlement became eligible for review',detail:'SET-6594 · Northside Footwear',when:ago(0,8),icon:'landmark',tone:'green',view:'settlements'}
    ],
    returns:[
      {id:'RTN-9031',order:'WP-ORD-7808',group:'DG-7808-A',vendor:'Northside Footwear',customer:'Tunde Adebayo',item:'Everyday runner sneakers',quantity:1,amount:48500,reason:'Size does not fit',status:'requested',requested:ago(0,3),timeline:[['Return requested',ago(0,3)]]},
      {id:'RTN-9028',order:'WP-ORD-7799',group:'DG-7799-A',vendor:'Urban Threads',customer:'Chika Okoro',item:'Everyday denim',quantity:2,amount:73000,reason:'Item not as described',status:'requested',requested:ago(1),timeline:[['Return requested',ago(1)]]},
      {id:'RTN-9017',order:'WP-ORD-7782',group:'DG-7782-A',vendor:'Luma Home Studio',customer:'Ifeoma Eze',item:'Ceramic table lamp',quantity:1,amount:36500,reason:'Arrived damaged',status:'approved',requested:ago(2),timeline:[['Return requested',ago(2)],['Return approved',ago(1)]]},
      {id:'RTN-9004',order:'WP-ORD-7774',group:'DG-7774-A',vendor:'Mellow Beauty',customer:'Adaeze Okafor',item:'Daily glow skincare set',quantity:1,amount:28900,reason:'Wrong item received',status:'in_transit',requested:ago(4),timeline:[['Return requested',ago(4)],['Return approved',ago(3)],['Customer dispatched return',ago(1)]]},
      {id:'RTN-8972',order:'WP-ORD-7759',group:'DG-7759-A',vendor:'Olive Market',customer:'Musa Ibrahim',item:'Home essentials bundle',quantity:1,amount:36000,reason:'Item damaged',status:'received',requested:ago(9),timeline:[['Return requested',ago(9)],['Return approved',ago(8)],['Return received by vendor',ago(5)]]},
      {id:'RTN-8802',order:'WP-ORD-7610',group:'DG-7610-A',vendor:'Everyday Tech',customer:'Tunde Adebayo',item:'Wireless headphones',quantity:1,amount:72500,reason:'Faulty on arrival',status:'refunded',requested:ago(30),timeline:[['Return requested',ago(30)],['Return received',ago(25)],['Refund initiated',ago(24)],['Provider confirmed refund',ago(24)]]}
    ],
    products:[
      {id:'PRD-9001',name:'Everyday runner sneakers',sku:'NSF-001',vendor:'Northside Footwear',category:'Fashion & footwear',price:48500,stock:24,status:'active',submitted:ago(30),note:'Live sample catalogue listing.'},
      {id:'PRD-9002',name:'Ceramic table lamp',sku:'LHS-014',vendor:'Luma Home Studio',category:'Home & living',price:36500,stock:13,status:'pending_review',submitted:ago(0,6),note:'New product listing awaiting catalogue review.'},
      {id:'PRD-9003',name:'Everyday denim',sku:'UT-208',vendor:'Urban Threads',category:'Fashion',price:36500,stock:8,status:'paused',submitted:ago(12),note:'Paused listing. No stock is sold while paused.'},
      {id:'PRD-9004',name:'Wireless headphones',sku:'ET-040',vendor:'Everyday Tech',category:'Electronics',price:72500,stock:3,status:'active',submitted:ago(22),note:'Low stock sample listing.'},
      {id:'PRD-9005',name:'Home essentials bundle',sku:'OM-102',vendor:'Olive Market',category:'Home & living',price:36000,stock:0,status:'pending_review',submitted:ago(1),note:'Listing submitted with zero sample stock.'}
    ],
    audit:[],
  };
  const safeRead=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v===null?fallback:v}catch{return fallback}};
  const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  if(!localStorage.getItem(KEY))save(KEY,seed);
  else {
    const existing=safeRead(KEY,{});
    ['returns','products','audit'].forEach(key=>{if(!Array.isArray(existing[key]))existing[key]=seed[key]});
    save(KEY,existing);
  }
  const settingsDefault={standardConfirmationHours:48,highValueConfirmationHours:72,settlementProtectionDays:7,highValueThreshold:'',evidenceRetention:'dispute_period_plus_active_case',emailSmsAssumption:true,scope:'platform'};
  if(!localStorage.getItem(SETTINGS))save(SETTINGS,settingsDefault);
  const read=()=>safeRead(KEY,seed);
  const write=(key,value)=>{const d=read();d[key]=value;save(KEY,d)};
  const money=n=>'₦'+Number(n||0).toLocaleString('en-NG');
  const date=v=>v?new Date(v).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'}):'Pending';
  const agoLabel=v=>{if(!v)return'Awaiting action';const days=Math.floor((Date.now()-new Date(v).getTime())/86400000);if(days<=0)return'Today';if(days===1)return'Yesterday';return days+' days ago'};
  const maps={
    vendor:{pending:'Under review',more_info:'More info requested',active:'Active',suspended:'Suspended'},
    customer:{active:'Active',restricted:'Restricted',closed:'Closed'},
    order:{in_fulfilment:'In fulfilment',delivered:'Delivered',issue_reported:'Issue reported',cancelled:'Cancelled'},
    group:{preparing:'Preparing',dispatched:'Dispatched',delivered:'Delivered',issue_reported:'Issue reported'},
    application:{pending:'Pending review',more_info:'More info requested',approved:'Approved',rejected:'Not approved'},
    settlement:{protection_period:'Protection period',eligible:'Eligible for review',release_initiated:'Release initiated',release_failed:'Release failed',dispute_hold:'Dispute hold',reconciliation_hold:'Reconciliation hold',settled:'Settled'},
    return:{requested:'Requested',approved:'Approved',in_transit:'In transit',received:'Received by vendor',refund_initiated:'Refund initiated',refunded:'Refunded',declined:'Declined'},
    product:{active:'Active',pending_review:'Pending review',paused:'Paused',rejected:'Rejected'},
    dispute:{open:'Open',reviewing:'Under review',resolved:'Resolved'}
  };
  const statusClass=value=>({active:'green',approved:'green',delivered:'green',settled:'green',eligible:'green',refunded:'green',received:'green',active:'green',release_initiated:'blue',release_failed:'red',approved:'green',pending:'orange',more_info:'orange',protection_period:'orange',in_fulfilment:'blue',preparing:'blue',dispatched:'blue',reviewing:'blue',issue_reported:'red',restricted:'red',suspended:'red',rejected:'red',dispute_hold:'red',reconciliation_hold:'red',open:'orange',requested:'orange',in_transit:'blue',refund_initiated:'blue',pending_review:'orange',paused:'gray',declined:'gray',rejected:'red',cancelled:'gray',resolved:'green'}[value]||'gray');
  window.WPAdminData={KEY,SETTINGS,read,write,money,date,agoLabel,maps,statusClass,settings:()=>safeRead(SETTINGS,settingsDefault),saveSettings:value=>save(SETTINGS,value)};
})();