(()=> {
  const D=window.WPAdminData;
  const SESSION='wiepay-admin-preview-session';
  const session=(()=>{try{return JSON.parse(localStorage.getItem(SESSION)||'null')}catch{return null}})();
  if(!session){location.replace('login.html');return}
  const main=document.getElementById('a-main');
  const modalRoot=document.getElementById('a-modal-root');
  const crumb=document.getElementById('a-crumb');
  const adminName=document.getElementById('a-admin-name');
  adminName.textContent=session.name||'Platform Admin';
  let view='overview',filter='all',search='',toastTimer=null;
  const titles={overview:'Platform overview',vendors:'Vendor management',customers:'Customer accounts',orders:'Orders & delivery groups',bnpl:'Pay Later applications',settlements:'Settlements oversight',disputes:'Disputes & holds',reports:'Reports & insights',settings:'Settings & access'};
  const esc=value=>String(value===null||value===undefined?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>D.money(n);
  const status=(kind,value)=>'<span class="a-status '+D.statusClass(value)+'">'+esc(D.maps[kind]?.[value]||value)+'</span>';
  const ago=iso=>D.agoLabel(iso);
  const pageHead=(eyebrow,title,description,actions)=>'<div class="a-page-head"><div><span class="a-eyebrow">'+eyebrow+'</span><h1>'+title+'</h1><p>'+description+'</p></div>'+(actions?'<div class="a-page-actions">'+actions+'</div>':'')+'</div>';
  const card=(content,extra='')=>'<section class="a-card '+extra+'">'+content+'</section>';
  const sectionHead=(title,subtitle,link)=>'<div class="a-section-head"><div><h2>'+title+'</h2>'+(subtitle?'<p>'+subtitle+'</p>':'')+'</div>'+(link||'')+'</div>';
  const stat=(icon,tone,label,value,foot)=>'<section class="a-card"><div class="a-stat-top"><span class="a-stat-icon '+tone+'"><i data-lucide="'+icon+'"></i></span></div><div class="a-stat-label">'+label+'</div><div class="a-stat-value">'+value+'</div><div class="a-stat-foot">'+foot+'</div></section>';
  const filterBar=(items)=>'<div class="a-filters">'+items.map(x=>'<button type="button" class="a-filter '+(filter===x[0]?'active':'')+'" data-filter="'+esc(x[0])+'">'+esc(x[1])+'</button>').join('')+'</div>';
  const toolbar=(items,placeholder)=>'<div class="a-toolbar"><input class="a-search" id="a-search" type="search" value="'+esc(search)+'" placeholder="'+esc(placeholder||'Search records')+'">'+filterBar(items)+'</div>';
  const table=(headers,rows)=>'<div class="a-table-wrap"><table class="a-table"><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.join(''):'<tr><td colspan="'+headers.length+'"><div class="a-empty"><i data-lucide="search-x"></i><b>No matching records</b>Try a different search or filter.</div></td></tr>')+'</tbody></table></div>';
  const tr=cells=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
  const action=(id,label)=>'<button type="button" class="a-table-action" data-action="'+id+'">'+label+'</button>';
  const mini=(icon,title,detail,tone='')=>'<div class="a-list-row"><span class="a-mini-icon '+tone+'"><i data-lucide="'+icon+'"></i></span><span class="a-list-copy" style="flex:1"><b>'+title+'</b><small>'+detail+'</small></span></div>';
  const alert=(icon,text,tone='')=>'<div class="a-inline-alert '+tone+'"><i data-lucide="'+icon+'"></i><div>'+text+'</div></div>';
  const stamp=v=>v?new Date(v).toLocaleString('en-NG',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Awaiting action';
  const modal=(title,subtitle,body,actions)=>{modalRoot.innerHTML='<div class="a-modal-backdrop" data-close-modal><section class="a-modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="a-modal-head"><div><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div><button type="button" class="a-close" data-action="close-modal" aria-label="Close"><i data-lucide="x"></i></button></div>'+body+(actions?'<div class="a-modal-actions">'+actions+'</div>':'')+'</section></div>';icons()};
  const closeModal=()=>modalRoot.innerHTML='';
  const icons=()=>{if(window.lucide)window.lucide.createIcons({attrs:{'stroke-width':1.8}})};
  const notify=message=>{const el=document.getElementById('a-toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2600)};
  const get=()=>D.read();
  const change=(key,id,patch)=>{const data=get();const list=data[key].map(x=>x.id===id?Object.assign({},x,patch):x);D.write(key,list);return list.find(x=>x.id===id)};
  const renderOverview=()=>{
    const d=get(),vendorQueue=d.vendors.filter(x=>['pending','more_info'].includes(x.status)).length;
    const bnplQueue=d.applications.filter(x=>x.status==='pending').length;
    const held=d.settlements.filter(x=>['dispute_hold','reconciliation_hold'].includes(x.status)).reduce((a,x)=>a+x.amount,0);
    const open=d.disputes.filter(x=>x.status!=='resolved').length;
    const pendingVendors=d.vendors.filter(x=>['pending','more_info'].includes(x.status));
    const pendingApps=d.applications.filter(x=>x.status==='pending');
    const recent=d.activity.map(x=>'<div class="a-list-row"><span class="a-mini-icon"><i data-lucide="'+esc(x.icon)+'"></i></span><span class="a-list-copy" style="flex:1"><b>'+esc(x.label)+'</b><small>'+esc(x.detail)+' · '+ago(x.when)+'</small></span><button class="a-table-action" data-view="'+x.view+'">Open</button></div>').join('');
    const queue='<div class="a-list">'+(pendingVendors.length?pendingVendors.slice(0,3).map(x=>mini('store',esc(x.name),esc(D.maps.vendor[x.status])+' · '+esc(x.id))).join(''):'')+(pendingApps.length?pendingApps.slice(0,3).map(x=>mini('wallet-cards',esc(x.customer),esc(x.id)+' · Pay Later review')).join(''):'')+mini('shield-alert',open+' open dispute case(s)','Held amount: '+fmt(held),'')+'</div>';
    main.innerHTML=pageHead('PLATFORM OPERATIONS','Good evening, '+esc((session.name||'Admin').split(' ')[0])+'.','A live-style overview of the sample pilot environment. Use this workspace to review queues and monitor platform activity.', '<span class="a-status blue">Platform-wide preview</span>')
      +'<div class="a-grid four">'+stat('store','orange','Vendor applications',vendorQueue,'Applications waiting for operations review')+stat('wallet-cards','green','Pay Later applications',bnplQueue,'Submitted applications awaiting a decision')+stat('shield-alert','orange','Open dispute cases',open,'Affected delivery groups remain on hold')+stat('landmark','blue','Settlement amount on hold',fmt(held),'Dispute and reconciliation holds only')+'</div>'
      +'<div class="a-grid two" style="margin-top:15px"><div>'+card(sectionHead('Needs attention','Items currently waiting for an authorised review')+queue)+card(sectionHead('Recent platform activity','Illustrative operational events')+'<div class="a-list">'+recent+'</div>','')+'</div><div>'+card(sectionHead('Order activity','Sample multi-vendor order snapshot')+'<div class="a-kv"><span>Sample orders</span><b>'+d.orders.length+'</b></div><div class="a-kv"><span>Groups in fulfilment</span><b>'+d.orders.reduce((n,o)=>n+o.groups.filter(g=>['preparing','dispatched'].includes(g.status)).length,0)+'</b></div><div class="a-kv"><span>Pay Later orders</span><b>'+d.orders.filter(x=>x.payment==='Pay Later').length+'</b></div><div class="a-kv"><span>Sample gross order value</span><b>'+fmt(d.orders.reduce((n,o)=>n+o.total,0))+'</b></div><div class="a-footer-note">Values are seeded demonstration records, not live platform performance or financial reporting.</div>')
      +card(sectionHead('Operational guardrails','Key pilot rules visible to platform operations')+mini('truck','Vendor-managed dispatch','Each vendor dispatches their own delivery groups.')+mini('shield-check','Delivery evidence is not settlement release','A photo and recipient record support review; they do not independently complete delivery or release funds.')+mini('lock-keyhole','Restricted customer records','Personal documents and full customer contact details are not shown in general admin lists.'))+'</div></div>';
  };
  const renderVendors=()=>{
    const d=get(),items=d.vendors.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.name,x.owner,x.tenant,x.category].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.name)+'</b><span class="a-cell-sub">'+esc(x.id)+' · '+esc(x.tenant)+'</span>',esc(x.owner)+'<span class="a-cell-sub">'+esc(x.email)+'</span>',esc(x.category),status('vendor',x.status),esc(x.orders),action('vendor:'+x.id,'Review')]));
    main.innerHTML=pageHead('VENDOR NETWORK','Vendor management','Review vendor onboarding, account standing and operational readiness. Vendor records are tenant-scoped in production; this preview uses sample platform-wide records.','<span class="a-status blue">'+d.vendors.length+' sample vendors</span>')
      +card(sectionHead('Vendor applications & accounts','Review registration status and operational details')+toolbar([['all','All vendors'],['pending','Under review'],['more_info','More info'],['active','Active'],['suspended','Suspended']],'Search vendor, owner or tenant')+table(['Vendor / tenant','Primary contact','Category','Status','Orders',''],rows));
  };
  const renderCustomers=()=>{
    const d=get(),items=d.customers.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.name,x.email,x.phone].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.name)+'</b><span class="a-cell-sub">'+esc(x.id)+'</span>',esc(x.email)+'<span class="a-cell-sub">'+esc(x.phone)+'</span>',esc(x.orders),esc(x.credit),status('customer',x.status),action('customer:'+x.id,'View')]));
    main.innerHTML=pageHead('CUSTOMER ACCOUNTS','Customer oversight','View account-level operational status and order history indicators. Personal contact information is masked; sensitive application documents are restricted to the separate authorised review flow.','<span class="a-confidential"><i data-lucide="lock-keyhole"></i> Limited personal data</span>')
      +alert('shield-check','General customer lists intentionally expose only masked contact fields. Access to identity and income documents is a separate, restricted permission.','green')
      +card(sectionHead('Customer accounts','Account state and Pay Later status')+toolbar([['all','All customers'],['active','Active'],['restricted','Restricted'],['closed','Closed']],'Search name or customer reference')+table(['Customer','Masked contact','Orders','Pay Later','Account status',''],rows));
  };
  const renderOrders=()=>{
    const d=get(),items=d.orders.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.customer,x.customerId,x.payment].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.customer)+' · '+esc(x.customerId)+'</span>',stamp(x.date),fmt(x.total),esc(x.payment),status('order',x.status),'<b>'+x.groups.length+'</b><span class="a-cell-sub">vendor delivery groups</span>',action('order:'+x.id,'Inspect')]));
    main.innerHTML=pageHead('COMMERCE OPERATIONS','Orders & delivery groups','One customer checkout remains one customer order. The platform tracks each vendor’s delivery group independently, including its evidence, issues and settlement state.','<span class="a-status blue">Multi-vendor model</span>')
      +alert('package','Inspect the customer order and its separate vendor groups together. A dispute on one group does not automatically erase confirmed amounts on another group.','')
      +card(sectionHead('Customer orders','Sample order lifecycle records')+toolbar([['all','All orders'],['in_fulfilment','In fulfilment'],['delivered','Delivered'],['issue_reported','Issue reported'],['cancelled','Cancelled']],'Search order, customer or ID')+table(['Customer order','Created','Gross value','Payment','Order status','Groups',''],rows));
  };
  const renderBnpl=()=>{
    const d=get(),items=d.applications.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.customer,x.customerId,x.employment].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.customer)+' · '+esc(x.customerId)+'</span>',ago(x.submitted),esc(x.employment),esc(x.income),fmt(x.requested),status('application',x.status),action('application:'+x.id,'Review')]));
    main.innerHTML=pageHead('BNPL FINANCIAL DOMAIN','Pay Later applications','Review salary-based Pay Later applications through a dedicated financial workflow. Eligibility begins only after a customer has applied, supplied required information and received an approved decision.','<span class="a-confidential"><i data-lucide="lock-keyhole"></i> Restricted document access</span>')
      +alert('wallet-cards','Application review is separate from customer sign-up. This prototype shows document metadata only; it does not expose identity or income files, calculate creditworthiness, or connect to a live eligibility engine.','green')
      +card(sectionHead('Application queue','Sample customer applications and current review states')+toolbar([['all','All applications'],['pending','Pending'],['more_info','More info requested'],['approved','Approved'],['rejected','Not approved']],'Search customer or application reference')+table(['Application / customer','Submitted','Employment','Declared income','Requested limit','Status',''],rows));
  };
  const renderSettlements=()=>{
    const d=get(),items=d.settlements.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.vendor,x.order,x.group].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.order)+' · '+esc(x.group)+'</span>',esc(x.vendor),fmt(x.amount),status('settlement',x.status),stamp(x.eligible),action('settlement:'+x.id,'View record')]));
    const held=d.settlements.filter(x=>['dispute_hold','reconciliation_hold'].includes(x.status)).reduce((n,x)=>n+x.amount,0);
    const eligible=d.settlements.filter(x=>x.status==='eligible').reduce((n,x)=>n+x.amount,0);
    main.innerHTML=pageHead('FINANCIAL OPERATIONS','Settlements oversight','Monitor group-level settlement eligibility and holds. Admin visibility does not create a manual release path or permit silent changes to financial records.','<span class="a-status orange">No release controls</span>')
      +'<div class="a-grid three">'+stat('clock','orange','Protection in progress',d.settlements.filter(x=>x.status==='protection_period').length,'Delivery and customer notification flow')+stat('check-circle','green','Eligible for review',fmt(eligible),'Eligibility is not the same as payment')+stat('lock','orange','Held amount',fmt(held),'Dispute and reconciliation holds')+'</div>'
      +alert('shield-alert','Policy: hold unresolved disputes and delivery/settlement mismatches. Preserve confirmed delivery amounts. Do not pay an unreconciled amount, void confirmed goods, or silently adjust financial records. Resolve mismatches only through a separately approved reconciliation process.','red')
      +card(sectionHead('Settlement records','Each vendor delivery group has a separately traceable record')+toolbar([['all','All records'],['protection_period','Protection period'],['eligible','Eligible'],['dispute_hold','Dispute hold'],['reconciliation_hold','Reconciliation hold'],['settled','Settled']],'Search settlement, vendor or order')+table(['Settlement / order group','Vendor','Gross amount','State','Review date',''],rows));
  };
  const renderDisputes=()=>{
    const d=get(),items=d.disputes.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.order,x.customer,x.vendor,x.type].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.order)+' · '+esc(x.group)+'</span>',esc(x.customer),esc(x.vendor),esc(x.type),fmt(x.hold),status('dispute',x.status),action('dispute:'+x.id,'Open case')]));
    main.innerHTML=pageHead('CUSTOMER PROTECTION','Disputes & holds','Track customer issues, vendor evidence and the affected delivery group. A hold protects the disputed amount while the case is investigated.','<span class="a-status red">'+items.filter(x=>x.status!=='resolved').length+' open cases</span>')
      +alert('shield-alert','Resolving a case in this interface does not release a settlement or create a financial adjustment. Settlement state must still follow the approved financial and reconciliation process.','orange')
      +card(sectionHead('Case management','Customer issues and related settlement holds')+toolbar([['all','All cases'],['open','Open'],['reviewing','Under review'],['resolved','Resolved']],'Search case, order, customer or vendor')+table(['Case / order','Customer','Vendor','Issue type','Affected amount','Status',''],rows));
  };
  const renderReports=()=>{
    const d=get(),months=[['Jul',42],['Aug',56],['Sep',48],['Oct',68],['Nov',75],['Dec',91]],max=100;
    const chart=months.map(x=>'<div class="a-chart-col"><div class="a-chart-bar" style="height:'+Math.max(6,x[1]/max*100)+'%"></div><small>'+x[0]+'</small></div>').join('');
    const vendors=d.vendors.filter(x=>x.status==='active').length,customers=d.customers.length,orders=d.orders.length;
    main.innerHTML=pageHead('PLATFORM INTELLIGENCE','Reports & insights','An overview of operational indicators using clearly labelled sample records. Production reports should be sourced from reconciled platform, payment and financial data.','<span class="a-status blue">Illustrative report</span>')
      +'<div class="a-grid four">'+stat('store','green','Active vendors',vendors,'Sample vendor accounts')+stat('users','blue','Customer accounts',customers,'Sample customer records')+stat('package','orange','Orders in sample',orders,'Not production order volume')+stat('wallet-cards','green','Applications',d.applications.length,'Across all sample review states')+'</div>'
      +'<div class="a-grid two" style="margin-top:15px">'+card(sectionHead('Illustrative activity trend','Index, not transaction value')+'<div class="a-chart">'+chart+'</div><div class="a-legend"><span><i></i> Sample index</span><span>Jul – Dec · demo data</span></div>')
      +card(sectionHead('Operations mix','Current sample counts')+'<div class="a-kv"><span>Vendor records</span><b>'+d.vendors.length+'</b></div><div class="a-kv"><span>Pay Later applications</span><b>'+d.applications.length+'</b></div><div class="a-kv"><span>Vendor delivery groups</span><b>'+d.orders.reduce((n,x)=>n+x.groups.length,0)+'</b></div><div class="a-kv"><span>Dispute cases</span><b>'+d.disputes.length+'</b></div><div class="a-kv"><span>Settlement records</span><b>'+d.settlements.length+'</b></div>')
      +'</div><div class="a-footer-note">The report chart is a visual placeholder using synthetic values. Do not use it for business, credit, audit, accounting or settlement decisions.</div>';
  };
  const renderSettings=()=>{
    const s=D.settings();
    main.innerHTML=pageHead('PLATFORM CONTROL PLANE','Settings & access','View the authorised operating defaults, configure the pilot timing values and understand how platform-wide and tenant-scoped permissions should be separated.','<span class="a-status blue">Authorised admin only</span>')
      +'<div class="a-grid two">'+card(sectionHead('Delivery confirmation windows','Configurable review periods for customer confirmation')+'<form id="a-settings-form"><div class="a-form-grid"><label class="a-field">Standard confirmation window (hours)<input name="standardConfirmationHours" type="number" min="1" max="720" value="'+esc(s.standardConfirmationHours)+'" required><small>Default retained: 48 hours.</small></label><label class="a-field">High-value confirmation window (hours)<input name="highValueConfirmationHours" type="number" min="1" max="720" value="'+esc(s.highValueConfirmationHours)+'" required><small>Default retained: 72 hours.</small></label><label class="a-field">Settlement dispute-protection period (days)<input name="settlementProtectionDays" type="number" min="1" max="60" value="'+esc(s.settlementProtectionDays)+'" required><small>Default retained: 7 days after valid delivery and customer notification flow.</small></label><label class="a-field">High-value order threshold (₦)<input name="highValueThreshold" type="number" min="0" step="1000" value="'+esc(s.highValueThreshold)+'" placeholder="Set authorised threshold"><small>Requires an authorised policy value; no threshold is assumed by this preview.</small></label></div><div class="a-form-actions"><button class="a-btn primary" type="submit"><i data-lucide="save"></i> Save preview settings</button></div></form><p class="a-footer-note">Changes are stored in this browser only. This is not a production configuration service or an approval to change live policy.</p>')
      +card(sectionHead('Evidence retention','Restricted data handling')+alert('lock-keyhole','Retain delivery evidence for the applicable customer dispute period, and longer where required for an active dispute, compliance investigation or legal obligation. Access must remain restricted.','green')+'<div class="a-kv"><span>Evidence set</span><b>Photo · Recipient · Server timestamp · Submitting vendor account</b></div><div class="a-kv"><span>GPS or rider registration</span><b>Not required for pilot</b></div><div class="a-kv"><span>Identity / income documents</span><b>Separate restricted permission</b></div>')
      +card(sectionHead('Notification dependencies','Email and SMS provider assumptions')+alert('mail','The pilot design assumes working email and SMS provider interfaces. The prototype does not require a live provider connection to demonstrate admin workflows; production integration must implement delivery, retry and acceptance semantics.','')+'<div class="a-kv"><span>Email / SMS assumption</span><b>'+ (s.emailSmsAssumption?'Enabled in design':'Not enabled')+'</b></div>')
      +card(sectionHead('Access model','Platform-wide and tenant-scoped permissions')+'<div class="a-kv"><span>Platform administrator</span><b>Cross-tenant policy and operational oversight</b></div><div class="a-kv"><span>Operations reviewer</span><b>Assigned vendor, order and dispute queues</b></div><div class="a-kv"><span>Credit reviewer</span><b>Restricted Pay Later application documents</b></div><div class="a-kv"><span>Finance reviewer</span><b>Settlement visibility; controlled processing role</b></div><div class="a-kv"><span>Support agent</span><b>Masked customer and order support context</b></div><div class="a-footer-note">Production RBAC must apply tenant scope at the data-access layer, not only by hiding interface elements.</div>')+'</div>';
  };
  const updateNavCounts=()=>{const d=get();const count=(selector,value)=>{const el=document.querySelector('#a-nav [data-view="'+selector+'"] .nav-count');if(el)el.textContent=String(value)};count('vendors',d.vendors.filter(x=>['pending','more_info'].includes(x.status)).length);count('bnpl',d.applications.filter(x=>['pending','more_info'].includes(x.status)).length);count('disputes',d.disputes.filter(x=>x.status!=='resolved').length)};
  const render=()=>{
    updateNavCounts();
    crumb.textContent=titles[view]||titles.overview;
    document.querySelectorAll('[data-view]').forEach(el=>{if(el.closest('#a-nav'))el.classList.toggle('active',el.dataset.view===view)});
    if(view==='overview')renderOverview();else if(view==='vendors')renderVendors();else if(view==='customers')renderCustomers();else if(view==='orders')renderOrders();else if(view==='bnpl')renderBnpl();else if(view==='settlements')renderSettlements();else if(view==='disputes')renderDisputes();else if(view==='reports')renderReports();else if(view==='settings')renderSettings();
    icons();
  };
  const setView=next=>{view=next;filter='all';search='';closeModal();render();main.focus({preventScroll:true})};
  const vendorModal=id=>{
    const v=get().vendors.find(x=>x.id===id);if(!v)return;
    const actions=[];
    if(v.status==='pending'||v.status==='more_info'){actions.push('<button class="a-btn soft" data-action="vendor-approve:'+id+'">Approve vendor</button>');actions.push('<button class="a-btn warn" data-action="vendor-request:'+id+'">Request more info</button>')}
    if(v.status==='active')actions.push('<button class="a-btn warn" data-action="vendor-suspend:'+id+'">Suspend account</button>');
    if(v.status==='suspended')actions.push('<button class="a-btn soft" data-action="vendor-reactivate:'+id+'">Reactivate account</button>');
    modal('Vendor review · '+v.name,'Vendor registration and account standing',alert('lock-keyhole','Business verification files are represented as restricted metadata only; this general view does not open the documents.','green')+'<div class="a-kv"><span>Vendor reference</span><b>'+esc(v.id)+'</b></div><div class="a-kv"><span>Legal tenant</span><b>'+esc(v.tenant)+'</b></div><div class="a-kv"><span>Primary contact</span><b>'+esc(v.owner)+'</b></div><div class="a-kv"><span>Contact email</span><b>'+esc(v.email)+'</b></div><div class="a-kv"><span>Category</span><b>'+esc(v.category)+'</b></div><div class="a-kv"><span>Dispatch model</span><b>'+esc(v.dispatch)+'</b></div><div class="a-kv"><span>Review pack</span><b>'+esc(v.documents)+'</b></div><div class="a-kv"><span>Account status</span>'+status('vendor',v.status)+'</div><p class="a-footer-note">Approving or changing this sample status does not create a real vendor account or replace production verification and audit controls.</p>',actions.join(''));
  };
  const customerModal=id=>{
    const c=get().customers.find(x=>x.id===id);if(!c)return;
    const act=c.status==='restricted'?'customer-restore':'customer-restrict';
    modal('Customer account · '+c.name,'Masked account overview',alert('shield-check','Sensitive identity and income documents are not available from this customer overview.','green')+'<div class="a-kv"><span>Customer reference</span><b>'+esc(c.id)+'</b></div><div class="a-kv"><span>Masked email</span><b>'+esc(c.email)+'</b></div><div class="a-kv"><span>Masked phone</span><b>'+esc(c.phone)+'</b></div><div class="a-kv"><span>Joined</span><b>'+D.date(c.joined)+'</b></div><div class="a-kv"><span>Orders</span><b>'+c.orders+'</b></div><div class="a-kv"><span>Pay Later</span><b>'+esc(c.credit)+'</b></div><div class="a-kv"><span>Account status</span>'+status('customer',c.status)+'</div><p class="a-footer-note">Account status changes in this preview are local and do not alter production access, credit eligibility or repayment obligations.</p>','<button class="a-btn '+(c.status==='restricted'?'soft':'warn')+'" data-action="'+act+':'+id+'">'+(c.status==='restricted'?'Restore account':'Restrict account')+'</button>');
  };
  const orderModal=id=>{
    const o=get().orders.find(x=>x.id===id);if(!o)return;
    const groups=o.groups.map(g=>'<div class="a-card" style="padding:13px;margin-top:9px;box-shadow:none"><div class="a-detail-head"><div><b style="color:var(--a-navy);font-size:11px">'+esc(g.vendor)+'</b><p>'+esc(g.id)+' · '+esc(g.items)+'</p></div>'+status('group',g.status)+'</div><div class="a-kv"><span>Group amount</span><b>'+fmt(g.amount)+'</b></div><div class="a-kv"><span>Delivery evidence</span><b>'+esc(g.evidence)+'</b></div><div class="a-kv"><span>Settlement state</span><b>'+esc(g.settlement)+'</b></div></div>').join('');
    modal('Order · '+o.id,'One customer order, '+o.groups.length+' vendor delivery group(s)', '<div class="a-kv"><span>Customer</span><b>'+esc(o.customer)+' · '+esc(o.customerId)+'</b></div><div class="a-kv"><span>Created</span><b>'+stamp(o.date)+'</b></div><div class="a-kv"><span>Gross order value</span><b>'+fmt(o.total)+'</b></div><div class="a-kv"><span>Payment method</span><b>'+esc(o.payment)+'</b></div><div class="a-kv"><span>Overall state</span>'+status('order',o.status)+'</div><h3 style="font-size:12px;color:var(--a-navy);margin:17px 0 5px">Vendor delivery groups</h3>'+groups+ '<p class="a-footer-note">Each delivery group has its own delivery, issue and settlement lifecycle. Group-level records are not merged into one vendor payout.</p>','<button class="a-btn" data-action="close-modal">Close</button>');
  };
  const applicationModal=id=>{
    const a=get().applications.find(x=>x.id===id);if(!a)return;
    const actions=[];
    if(a.status==='pending'||a.status==='more_info'){actions.push('<button class="a-btn soft" data-action="application-approve:'+id+'">Approve application</button>');actions.push('<button class="a-btn warn" data-action="application-request:'+id+'">Request more info</button>');actions.push('<button class="a-btn" data-action="application-reject:'+id+'">Decline</button>')}
    modal('Pay Later review · '+a.id,'Salary-based application for '+a.customer,alert('lock-keyhole','Restricted review boundary: documents are not previewed or downloadable in this prototype. Only authorised credit reviewers should access the real document store.','green')+'<div class="a-kv"><span>Customer</span><b>'+esc(a.customer)+' · '+esc(a.customerId)+'</b></div><div class="a-kv"><span>Submitted</span><b>'+stamp(a.submitted)+'</b></div><div class="a-kv"><span>Employment</span><b>'+esc(a.employment)+'</b></div><div class="a-kv"><span>Employer</span><b>'+esc(a.employer)+'</b></div><div class="a-kv"><span>Declared monthly income</span><b>'+esc(a.income)+'</b></div><div class="a-kv"><span>Requested limit</span><b>'+fmt(a.requested)+'</b></div><div class="a-kv"><span>Document set</span><b>'+esc(a.docs)+'</b></div><div class="a-kv"><span>Decision status</span>'+status('application',a.status)+'</div><div class="a-inline-alert orange" style="margin-top:12px"><i data-lucide="clipboard-check"></i><div><b>Review note</b><br>'+esc(a.notes)+'</div></div><p class="a-footer-note">A status change here is a simulated review outcome only. Production decisions must follow the approved credit policy, verification requirements, reason codes, audit trail and separate eligibility activation service.</p>',actions.join(''));
  };
  const settlementModal=id=>{
    const s=get().settlements.find(x=>x.id===id);if(!s)return;
    modal('Settlement record · '+s.id,'Read-only financial oversight',alert('lock','This view cannot release, edit, net, void or adjust a settlement. Eligible means ready for the authorised settlement process, not paid.','orange')+'<div class="a-kv"><span>Vendor</span><b>'+esc(s.vendor)+'</b></div><div class="a-kv"><span>Customer order</span><b>'+esc(s.order)+'</b></div><div class="a-kv"><span>Delivery group</span><b>'+esc(s.group)+'</b></div><div class="a-kv"><span>Confirmed gross amount</span><b>'+fmt(s.amount)+'</b></div><div class="a-kv"><span>Current state</span>'+status('settlement',s.status)+'</div><div class="a-kv"><span>Eligibility review date</span><b>'+D.date(s.eligible)+'</b></div><div class="a-inline-alert '+(s.status.includes('hold')?'red':'green')+'" style="margin-top:12px"><i data-lucide="info"></i><div>'+esc(s.note)+'</div></div><p class="a-footer-note">The settlement protection default is configurable and currently set to 7 days after the valid delivery/customer-notification flow. Any mismatch remains held for separate reconciliation.</p>','<button class="a-btn" data-action="close-modal">Close</button>');
  };
  const disputeModal=id=>{
    const x=get().disputes.find(v=>v.id===id);if(!x)return;
    const timeline=x.events.map((e,i)=>'<div class="a-timeline-row '+(e[1]?'done':'')+'"><span class="a-timeline-dot"></span><div><b>'+esc(e[0])+'</b><small>'+stamp(e[1])+'</small></div></div>').join('');
    const actions=[];
    if(x.status==='open')actions.push('<button class="a-btn primary" data-action="dispute-review:'+id+'">Start review</button>');
    if(x.status!=='resolved')actions.push('<button class="a-btn soft" data-action="dispute-resolve:'+id+'">Mark case resolved</button>');
    modal('Dispute case · '+x.id,'Affected delivery group and customer report',alert('shield-alert','The linked settlement stays held until the separate authorised financial process confirms its next state. Resolving this case does not release funds or adjust a recorded amount.','red')+'<div class="a-kv"><span>Order / group</span><b>'+esc(x.order)+' · '+esc(x.group)+'</b></div><div class="a-kv"><span>Customer / vendor</span><b>'+esc(x.customer)+' · '+esc(x.vendor)+'</b></div><div class="a-kv"><span>Issue type</span><b>'+esc(x.type)+'</b></div><div class="a-kv"><span>Affected amount</span><b>'+fmt(x.hold)+'</b></div><div class="a-kv"><span>Case state</span>'+status('dispute',x.status)+'</div><p style="font-size:10px;line-height:1.65;color:var(--a-muted)">'+esc(x.summary)+'</p><div class="a-timeline">'+timeline+'</div>',actions.join(''));
  };
  const openByToken=token=>{
    const p=token.split(':');const id=p.slice(1).join(':');
    if(p[0]==='vendor')vendorModal(id);
    else if(p[0]==='customer')customerModal(id);
    else if(p[0]==='order')orderModal(id);
    else if(p[0]==='application')applicationModal(id);
    else if(p[0]==='settlement')settlementModal(id);
    else if(p[0]==='dispute')disputeModal(id);
  };
  const act=token=>{
    const p=token.split(':'),kind=p[0],id=p.slice(1).join(':'),d=get();
    if(kind==='close-modal'){closeModal();return}
    if(kind==='vendor-approve'){change('vendors',id,{status:'active'});notify('Sample vendor status changed to active.');vendorModal(id)}
    else if(kind==='vendor-request'){change('vendors',id,{status:'more_info'});notify('Sample vendor marked for more information.');vendorModal(id)}
    else if(kind==='vendor-suspend'){change('vendors',id,{status:'suspended'});notify('Sample vendor account suspended.');vendorModal(id)}
    else if(kind==='vendor-reactivate'){change('vendors',id,{status:'active'});notify('Sample vendor account reactivated.');vendorModal(id)}
    else if(kind==='customer-restrict'){change('customers',id,{status:'restricted'});notify('Sample customer account restricted.');customerModal(id)}
    else if(kind==='customer-restore'){change('customers',id,{status:'active'});notify('Sample customer account restored.');customerModal(id)}
    else if(kind==='application-approve'){change('applications',id,{status:'approved',approved:d.applications.find(x=>x.id===id).requested,notes:'Approved in local prototype. No live credit limit or eligibility was activated.'});notify('Sample application approved in this browser only.');applicationModal(id)}
    else if(kind==='application-request'){change('applications',id,{status:'more_info',notes:'More information requested in local prototype.'});notify('Sample application moved to more information.');applicationModal(id)}
    else if(kind==='application-reject'){change('applications',id,{status:'rejected',notes:'Not approved in local prototype; no production customer communication was sent.'});notify('Sample application marked not approved.');applicationModal(id)}
    else if(kind==='dispute-review'){const x=d.disputes.find(v=>v.id===id);change('disputes',id,{status:'reviewing',events:x.events.map((e,i)=>i===2?['Operations review started',new Date().toISOString()]:e)});notify('Sample dispute moved under review.');disputeModal(id)}
    else if(kind==='dispute-resolve'){const x=d.disputes.find(v=>v.id===id);change('disputes',id,{status:'resolved',events:x.events.map((e,i)=>i===2?['Case marked resolved in preview',new Date().toISOString()]:e)});notify('Case marked resolved in preview. Settlement still requires separate review.');disputeModal(id)}
    else openByToken(token);
    render();
  };
  document.addEventListener('click',event=>{
    const nav=event.target.closest('[data-view]');
    if(nav){setView(nav.dataset.view);return}
    const button=event.target.closest('[data-action]');
    if(button){act(button.dataset.action);return}
    if(event.target.matches('[data-close-modal]'))closeModal();
    const filt=event.target.closest('[data-filter]');
    if(filt){filter=filt.dataset.filter;render();return}
  });
  document.addEventListener('input',event=>{if(event.target.id==='a-search'){search=event.target.value;const pos=event.target.selectionStart;render();const next=document.getElementById('a-search');if(next){next.focus();next.setSelectionRange(pos,pos)}}});
  document.addEventListener('submit',event=>{
    if(event.target.id==='a-settings-form'){
      event.preventDefault();const f=new FormData(event.target),s=D.settings();
      const n={standardConfirmationHours:Number(f.get('standardConfirmationHours')),highValueConfirmationHours:Number(f.get('highValueConfirmationHours')),settlementProtectionDays:Number(f.get('settlementProtectionDays')),highValueThreshold:String(f.get('highValueThreshold')||''),evidenceRetention:s.evidenceRetention,emailSmsAssumption:true,scope:'platform'};
      if(!n.standardConfirmationHours||!n.highValueConfirmationHours||!n.settlementProtectionDays||n.standardConfirmationHours>720||n.highValueConfirmationHours>720||n.settlementProtectionDays>60){notify('Enter valid timing values before saving.');return}
      D.saveSettings(n);notify('Preview settings saved in this browser.');render();
    }
  });
  document.getElementById('a-signout').addEventListener('click',()=>{localStorage.removeItem(SESSION);location.href='login.html'});
  render();
})();