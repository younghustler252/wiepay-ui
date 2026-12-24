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
  const titles={overview:'Platform overview',vendors:'Vendor management',customers:'Customer accounts',orders:'Orders & delivery groups',returns:'Returns & refunds',products:'Product catalogue',support:'Customer support',repayments:'Repayment monitoring',transactions:'Payment transactions',notifications:'Notifications',bnpl:'Pay Later applications',settlements:'Settlements & payouts',disputes:'Disputes & holds',audit:'Admin activity log',reports:'Reports & insights',settings:'Settings & access'};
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
  const logAudit=(actionName,entity,id,detail)=>{const d=get();const entry={id:'AUD-'+String(Date.now()),action:actionName,entity,entityId:id,detail,actor:session.name||'Platform Admin',at:new Date().toISOString()};D.write('audit',[entry,...(d.audit||[])]);return entry};
  const hasActiveDispute=(order,group)=>get().disputes.some(x=>x.order===order&&x.group===group&&x.status!=='resolved');
  const canReleaseSettlement=s=>['eligible','release_failed'].includes(s.status)&&!hasActiveDispute(s.order,s.group);
  const canRecheckSettlement=s=>s.status==='dispute_hold'&&!hasActiveDispute(s.order,s.group);
  const canRefundReturn=r=>r.status==='received'&&!hasActiveDispute(r.order,r.group);
  const renderOverview=()=>{
    const d=get(),vendorQueue=d.vendors.filter(x=>['pending','more_info'].includes(x.status)).length;
    const bnplQueue=d.applications.filter(x=>x.status==='pending').length;
    const held=d.settlements.filter(x=>['dispute_hold','reconciliation_hold'].includes(x.status)).reduce((a,x)=>a+x.amount,0);
    const open=d.disputes.filter(x=>x.status!=='resolved').length;
    const pendingVendors=d.vendors.filter(x=>['pending','more_info'].includes(x.status));
    const pendingApps=d.applications.filter(x=>x.status==='pending');
    const pendingReturns=d.returns.filter(x=>!['refunded','declined'].includes(x.status));
    const readySettlements=d.settlements.filter(x=>canReleaseSettlement(x));
    const activeTickets=d.tickets.filter(x=>!['resolved','closed'].includes(x.status)).length;
    const repaymentWatch=d.repayments.filter(x=>['due','partial','failed','overdue'].includes(x.status)).length;
    const failedTransactions=d.transactions.filter(x=>x.status==='failed').length;
    const failedNotifications=d.notifications.filter(x=>x.status==='failed').length;
    const recent=d.activity.map(x=>'<div class="a-list-row"><span class="a-mini-icon"><i data-lucide="'+esc(x.icon)+'"></i></span><span class="a-list-copy" style="flex:1"><b>'+esc(x.label)+'</b><small>'+esc(x.detail)+' · '+ago(x.when)+'</small></span><button class="a-table-action" data-view="'+x.view+'">Open</button></div>').join('');
    const queue='<div class="a-list">'+(pendingVendors.length?pendingVendors.slice(0,3).map(x=>mini('store',esc(x.name),esc(D.maps.vendor[x.status])+' · '+esc(x.id))).join(''):'')+(pendingApps.length?pendingApps.slice(0,3).map(x=>mini('wallet-cards',esc(x.customer),esc(x.id)+' · Pay Later review')).join(''):'')+mini('shield-alert',open+' open dispute case(s)','Held amount: '+fmt(held),'')+(pendingReturns.length?mini('package-open',pendingReturns.length+' return cases','Items awaiting approval, receipt or refund'):'')+(readySettlements.length?mini('landmark',readySettlements.length+' eligible settlement(s)','Ready for finance review'):'')+(activeTickets?mini('messages-square',activeTickets+' active support tickets','Customer cases awaiting action'):'')+(repaymentWatch?mini('calendar-clock',repaymentWatch+' repayment entries to monitor','Due, partial, failed or overdue'):'')+(failedTransactions?mini('credit-card',failedTransactions+' failed payment transactions','Provider result needs review'):'')+(failedNotifications?mini('send',failedNotifications+' failed notifications','Retry delivery when appropriate'):'')+'</div>';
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
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.order)+' · '+esc(x.group)+'</span>',esc(x.vendor),fmt(x.amount),status('settlement',x.status),stamp(x.eligible),action('settlement:'+x.id,'Review')]));
    const held=d.settlements.filter(x=>['dispute_hold','reconciliation_hold'].includes(x.status)).reduce((n,x)=>n+x.amount,0);
    const eligible=d.settlements.filter(x=>canReleaseSettlement(x)).reduce((n,x)=>n+x.amount,0);
    const inFlight=d.settlements.filter(x=>x.status==='release_initiated').reduce((n,x)=>n+x.amount,0);
    main.innerHTML=pageHead('FINANCIAL OPERATIONS','Settlements & payouts','Review eligible vendor settlements and initiate a controlled payout request. A release request is not proof of payment; the payment provider must confirm the outcome.','<span class="a-status blue">Finance workflow · preview</span>')
      +'<div class="a-grid four">'+stat('clock','orange','Protection in progress',d.settlements.filter(x=>x.status==='protection_period').length,'Delivery and notification flow')+stat('check-circle','green','Ready for release',fmt(eligible),'Only eligible, unheld delivery groups')+stat('send','blue','Release requests in progress',fmt(inFlight),'Awaiting provider confirmation')+stat('lock','orange','Held amount',fmt(held),'Disputes and mismatches')+'</div>'
      +alert('shield-alert','Release is available only for an eligible, fully resolved delivery group. An active dispute or reconciliation mismatch blocks release. Confirmed delivery amounts remain preserved; no automatic adjustment, void or netting is performed.','red')
      +card(sectionHead('Settlement records','Release eligible records; inspect protected and held records separately')+toolbar([['all','All records'],['protection_period','Protection period'],['eligible','Eligible'],['release_initiated','Release initiated'],['release_failed','Release failed'],['dispute_hold','Dispute hold'],['reconciliation_hold','Reconciliation hold'],['settled','Settled']],'Search settlement, vendor or order')+table(['Settlement / order group','Vendor','Gross amount','State','Review date','Action'],rows));
  };
  const renderReturns=()=>{
    const d=get(),items=d.returns.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.order,x.group,x.vendor,x.customer,x.item,x.reason].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.order)+' · '+esc(x.group)+'</span>',esc(x.customer),esc(x.vendor)+'<span class="a-cell-sub">'+esc(x.item)+' × '+x.quantity+'</span>',fmt(x.amount),esc(x.reason),status('return',x.status),action('return:'+x.id,'Manage')]));
    const open=d.returns.filter(x=>!['refunded','declined'].includes(x.status)).length;
    const refundValue=d.returns.filter(x=>x.status==='received').reduce((n,x)=>n+x.amount,0);
    main.innerHTML=pageHead('AFTER-SALES OPERATIONS','Returns & refunds','Manage item-level return requests within the correct vendor delivery group. Review, approve or decline requests, record the return journey and initiate a refund only when the returned item is received and checks are complete.','<span class="a-status orange">'+open+' active return cases</span>')
      +'<div class="a-grid three">'+stat('package-x','orange','Active return cases',open,'Across separate vendor delivery groups')+stat('package-check','green','Received and awaiting review',d.returns.filter(x=>x.status==='received').length,'Returned items recorded by vendor')+stat('wallet','blue','Refund value awaiting review',fmt(refundValue),'Sample amounts only')+'</div>'
      +alert('undo-2','Returns and refunds are tracked separately from settlement release. A return does not silently alter a vendor settlement. Active disputes keep the affected group protected until the case is resolved.','orange')
      +card(sectionHead('Return requests','Item-level return and refund lifecycle')+toolbar([['all','All returns'],['requested','Requested'],['approved','Approved'],['in_transit','In transit'],['received','Received'],['refund_initiated','Refund initiated'],['refunded','Refunded'],['declined','Declined']],'Search return, order, customer or vendor')+table(['Return / order group','Customer','Vendor / item','Value','Reason','State',''],rows));
  };
  const renderProducts=()=>{
    const d=get(),items=d.products.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.name,x.sku,x.vendor,x.category].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.name)+'</b><span class="a-cell-sub">'+esc(x.id)+' · '+esc(x.sku)+'</span>',esc(x.vendor),esc(x.category),fmt(x.price),'<b>'+x.stock+'</b>',status('product',x.status),action('product:'+x.id,'Manage')]));
    main.innerHTML=pageHead('CATALOGUE OPERATIONS','Product catalogue','Review vendor-submitted product listings, pause or resume visibility and adjust sample inventory. Changes here are local prototype actions; production catalogue and stock rules remain server-authoritative.','<span class="a-status blue">'+d.products.length+' sample listings</span>')
      +card(sectionHead('Product moderation & inventory','Keep marketplace listings accurate and available')+toolbar([['all','All products'],['pending_review','Pending review'],['active','Active'],['paused','Paused'],['rejected','Rejected']],'Search product, SKU or vendor')+table(['Product / SKU','Vendor','Category','Price','Stock','Status',''],rows));
  };
  const renderSupport=()=>{
    const d=get(),items=d.tickets.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.customer,x.customerId,x.subject,x.category,x.assigned].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.subject)+'</b><span class="a-cell-sub">'+esc(x.id)+' · '+esc(x.customer)+'</span>',esc(x.category),esc(x.assigned),status('ticket',x.status),'<span class="a-status '+(x.priority==='high'?'red':'gray')+'">'+esc(x.priority==='high'?'High':'Normal')+'</span>',ago(x.lastReply),action('ticket:'+x.id,'Open')]));
    const open=d.tickets.filter(x=>!['resolved','closed'].includes(x.status)).length;
    const waiting=d.tickets.filter(x=>['waiting_customer','waiting_vendor','waiting_internal'].includes(x.status)).length;
    main.innerHTML=pageHead('CUSTOMER EXPERIENCE','Customer support','Review customer requests, assign an owner, add internal notes and move cases through the support workflow. This preview does not send emails, SMS or customer messages.','<span class="a-status blue">'+open+' active tickets</span>')
      +'<div class="a-grid three">'+stat('messages-square','orange','Active tickets',open,'Open, escalated or waiting')+stat('clock','blue','Waiting for a response',waiting,'Customer, vendor or internal team')+stat('alert-circle','red','Escalated',d.tickets.filter(x=>x.status==='escalated').length,'Requires support lead attention')+'</div>'
      +alert('info','Messages shown here are sample content. Admin notes stay internal; changing a ticket state does not send a customer or vendor notification.','')
      +card(sectionHead('Support queue','Ticket ownership and status')+toolbar([['all','All tickets'],['open','Open'],['in_progress','In progress'],['waiting_customer','Waiting customer'],['waiting_vendor','Waiting vendor'],['waiting_internal','Waiting internally'],['escalated','Escalated'],['resolved','Resolved'],['closed','Closed']],'Search ticket, subject, customer or assignee')+table(['Ticket / customer','Category','Assigned to','Status','Priority','Last update',''],rows));
  };
  const renderRepayments=()=>{
    const d=get(),items=d.repayments.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.customer,x.customerId,x.purchase,x.order].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.purchase)+' · '+esc(x.order)+'</span>',esc(x.customer)+'<span class="a-cell-sub">'+esc(x.customerId)+'</span>',fmt(x.amountDue),fmt(x.amountPaid),'<b>'+fmt(x.outstanding)+'</b>',D.date(x.due),status('repayment',x.status),action('repayment:'+x.id,'View')]));
    const outstanding=d.repayments.filter(x=>!['paid','early','refunded','restricted'].includes(x.status)).reduce((n,x)=>n+x.outstanding,0);
    main.innerHTML=pageHead('BNPL ACCOUNT OPERATIONS','Repayment monitoring','Monitor each Pay Later purchase repayment separately, including upcoming, due, partial, failed, overdue, early, refunded and restricted states. Amounts remain tied to the purchase ledger.','<span class="a-confidential"><i data-lucide="wallet-cards"></i> Financial records · preview</span>')
      +'<div class="a-grid four">'+stat('calendar-clock','blue','Upcoming',d.repayments.filter(x=>x.status==='upcoming').length,'Scheduled sample entries')+stat('clock-alert','orange','Due / overdue',d.repayments.filter(x=>['due','overdue'].includes(x.status)).length,'Requires the defined collection process')+stat('alert-triangle','red','Failed attempts',d.repayments.filter(x=>x.status==='failed').length,'Review provider result and retry state')+stat('wallet','green','Sample outstanding',fmt(outstanding),'Illustrative repayment ledger total')+'</div>'
      +alert('shield-check','Repayments are not the same as checkout payments or vendor settlements. This page is monitoring-first: a collection attempt is simulated, and only a simulated provider success changes the sample repayment balance.','green')
      +card(sectionHead('Purchase repayment ledger','Each row belongs to a customer purchase')+toolbar([['all','All entries'],['upcoming','Upcoming'],['due','Due'],['paid','Paid'],['partial','Partial'],['failed','Failed'],['overdue','Overdue'],['early','Paid early'],['refunded','Refunded'],['restricted','Restricted']],'Search repayment, customer or purchase')+table(['Repayment / purchase','Customer','Amount due','Paid','Outstanding','Due date','State',''],rows));
  };
  const renderTransactions=()=>{
    const d=get(),items=d.transactions.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.type,x.customer,x.customerId,x.order,x.providerRef,x.related].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.type.replaceAll('_',' '))+' · '+esc(x.related)+'</span>',esc(x.customer)+'<span class="a-cell-sub">'+esc(x.order)+'</span>',fmt(x.amount),esc(x.provider),'<b>'+esc(x.providerRef)+'</b>',status('transaction',x.status),stamp(x.created),action('transaction:'+x.id,'Inspect')]));
    const successful=d.transactions.filter(x=>x.status==='successful').reduce((n,x)=>n+x.amount,0);
    const failed=d.transactions.filter(x=>x.status==='failed').length;
    main.innerHTML=pageHead('PAYMENT INTEGRATION','Payment transactions','Inspect checkout collections, Pay Later repayment collections and refunds with their individual provider references and attempts. Transaction state does not automatically release settlements or change credit eligibility.','<span class="a-status blue">Payment layer · preview</span>')
      +'<div class="a-grid three">'+stat('check-circle','green','Successful transaction value',fmt(successful),'Sample records only')+stat('alert-triangle','red','Failed transactions',failed,'Review provider reference and retry where appropriate')+stat('activity','blue','Total transactions',d.transactions.length,'Checkout, repayment and refund types')+'</div>'
      +alert('info','Provider success/failure buttons simulate callbacks in this browser only. A repayment-collection result updates only its linked purchase repayment; checkout results do not advance delivery, release settlements or change credit eligibility.','')
      +card(sectionHead('Transaction ledger','Gateway references and outcomes')+toolbar([['all','All transactions'],['pending','Pending'],['retrying','Retrying'],['successful','Successful'],['failed','Failed'],['reversed','Reversed'],['refunded','Refunded'],['partially_refunded','Partial refund']],'Search transaction, order, customer or provider reference')+table(['Transaction / type','Customer / order','Amount','Provider','Provider reference','State','Created',''],rows));
  };
  const renderNotifications=()=>{
    const d=get(),items=d.notifications.filter(x=>(filter==='all'||x.status===filter)&&[x.id,x.channel,x.recipient,x.event,x.reference,x.providerRef].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.id)+'</b><span class="a-cell-sub">'+esc(x.event)+' · '+esc(x.reference)+'</span>',esc(x.channel),esc(x.recipient),esc(x.provider),esc(x.attempts),status('notification',x.status),stamp(x.lastAttempt||x.created),action('notification:'+x.id,'Inspect')]));
    const failed=d.notifications.filter(x=>x.status==='failed').length;
    const pending=d.notifications.filter(x=>['queued','retrying','sent'].includes(x.status)).length;
    main.innerHTML=pageHead('COMMUNICATION OPERATIONS','Notification delivery','Monitor email and SMS delivery attempts, inspect provider references and retry failed notifications. This preview does not send messages to customers or vendors.','<span class="a-status blue">Email & SMS</span>')
      +'<div class="a-grid three">'+stat('send','blue','Pending delivery',pending,'Queued, sent or retrying')+stat('alert-triangle','red','Failed notifications',failed,'Available for a simulated retry')+stat('check-circle','green','Delivered',d.notifications.filter(x=>x.status==='delivered').length,'Provider delivery confirmation sample')+'</div>'
      +alert('mail','The pilot assumes working email/SMS provider interfaces. The UI uses sample provider outcomes only; production must implement provider acceptance, delivery callbacks, retry rules and audit records.','green')
      +card(sectionHead('Notification log','Email and SMS messages across platform workflows')+toolbar([['all','All notifications'],['queued','Queued'],['sent','Sent'],['delivered','Delivered'],['retrying','Retrying'],['failed','Failed']],'Search notification, event, recipient or reference')+table(['Notification / event','Channel','Recipient','Provider','Attempts','Delivery state','Last attempt',''],rows));
  };
  const renderAudit=()=>{
    const d=get(),items=(d.audit||[]).filter(x=>[x.action,x.entity,x.entityId,x.detail,x.actor].join(' ').toLowerCase().includes(search.toLowerCase()));
    const rows=items.map(x=>tr(['<b>'+esc(x.action)+'</b><span class="a-cell-sub">'+esc(x.entity)+' · '+esc(x.entityId)+'</span>',esc(x.detail),esc(x.actor),stamp(x.at)]));
    main.innerHTML=pageHead('GOVERNANCE & TRACEABILITY','Admin activity log','Review the local record of admin actions performed in this prototype. Production must use an append-only, server-side audit log with actor, timestamp, reason and immutable references.','<span class="a-status blue">'+items.length+' logged actions</span>')
      +card(sectionHead('Recent admin activity','Actions taken in this browser preview')+toolbar([['all','All activity']],'Search action, record or admin')+table(['Action / record','Details','Performed by','Timestamp'],rows));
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
  const updateNavCounts=()=>{const d=get();const count=(selector,value)=>{const el=document.querySelector('#a-nav [data-view="'+selector+'"] .nav-count');if(el)el.textContent=String(value)};count('vendors',d.vendors.filter(x=>['pending','more_info'].includes(x.status)).length);count('bnpl',d.applications.filter(x=>['pending','more_info'].includes(x.status)).length);count('disputes',d.disputes.filter(x=>x.status!=='resolved').length);count('returns',d.returns.filter(x=>!['refunded','declined'].includes(x.status)).length);count('products',d.products.filter(x=>x.status==='pending_review').length);count('support',d.tickets.filter(x=>!['resolved','closed'].includes(x.status)).length);count('repayments',d.repayments.filter(x=>['due','failed','overdue','partial'].includes(x.status)).length);count('transactions',d.transactions.filter(x=>['pending','failed','retrying'].includes(x.status)).length);count('notifications',d.notifications.filter(x=>['queued','failed','retrying'].includes(x.status)).length)};
  const render=()=>{
    updateNavCounts();
    crumb.textContent=titles[view]||titles.overview;
    document.querySelectorAll('[data-view]').forEach(el=>{if(el.closest('#a-nav'))el.classList.toggle('active',el.dataset.view===view)});
    if(view==='overview')renderOverview();else if(view==='vendors')renderVendors();else if(view==='customers')renderCustomers();else if(view==='orders')renderOrders();else if(view==='returns')renderReturns();else if(view==='products')renderProducts();else if(view==='support')renderSupport();else if(view==='repayments')renderRepayments();else if(view==='transactions')renderTransactions();else if(view==='notifications')renderNotifications();else if(view==='bnpl')renderBnpl();else if(view==='settlements')renderSettlements();else if(view==='disputes')renderDisputes();else if(view==='audit')renderAudit();else if(view==='reports')renderReports();else if(view==='settings')renderSettings();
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
    const releasable=canReleaseSettlement(s),recheck=canRecheckSettlement(s);
    let actions='<button class="a-btn" data-action="close-modal">Close</button>';
    if(releasable)actions='<button class="a-btn primary" data-action="settlement-confirm:'+id+'"><i data-lucide="send"></i> '+(s.status==='release_failed'?'Retry payout request':'Initiate payout release')+'</button>';
    else if(recheck)actions='<button class="a-btn soft" data-action="settlement-recheck:'+id+'">Re-review eligibility</button>';
    else if(s.status==='release_initiated')actions='<button class="a-btn soft" data-action="settlement-provider-success:'+id+'">Simulate provider success</button><button class="a-btn warn" data-action="settlement-provider-failure:'+id+'">Simulate provider failure</button>';
    const warning=s.status==='eligible'&&!releasable?'An active dispute is linked to this exact delivery group. Release is blocked.':s.status==='release_initiated'?'The payout request is awaiting the payment provider.':s.status==='dispute_hold'?'The dispute is closed. Re-review is available; this does not release funds.':s.status==='reconciliation_hold'?'A delivery/settlement mismatch remains held for separate reconciliation.':'This record is not currently eligible for release.';
    modal('Settlement record · '+s.id,'Authorised finance workflow · local preview only',alert('lock','Payout requests are simulated. The settlement is not marked as paid until a provider success response is represented.','orange')+'<div class="a-kv"><span>Vendor</span><b>'+esc(s.vendor)+'</b></div><div class="a-kv"><span>Customer order</span><b>'+esc(s.order)+'</b></div><div class="a-kv"><span>Delivery group</span><b>'+esc(s.group)+'</b></div><div class="a-kv"><span>Confirmed gross amount</span><b>'+fmt(s.amount)+'</b></div><div class="a-kv"><span>Current state</span>'+status('settlement',s.status)+'</div><div class="a-kv"><span>Eligibility review date</span><b>'+D.date(s.eligible)+'</b></div><div class="a-inline-alert '+(releasable?'green':'orange')+'" style="margin-top:12px"><i data-lucide="info"></i><div>'+esc(releasable?'Eligibility conditions passed for this sample record.':warning)+' '+esc(s.note)+'</div></div><p class="a-footer-note">An unresolved dispute or reconciliation mismatch remains held. Re-reviewing a closed dispute only returns the record to eligibility review; it does not release the payout. Each vendor delivery group remains separately accounted for.</p>',actions);
  };
  const confirmSettlementRelease=id=>{
    const s=get().settlements.find(x=>x.id===id);if(!s||!canReleaseSettlement(s)){notify('This settlement is not eligible for release.');closeModal();return}
    modal('Confirm payout request · '+id,'Review the vendor delivery group and amount before continuing',alert('shield-check','You are initiating a simulated payout request. This does not move real funds.','orange')+'<div class="a-kv"><span>Vendor</span><b>'+esc(s.vendor)+'</b></div><div class="a-kv"><span>Delivery group</span><b>'+esc(s.group)+'</b></div><div class="a-kv"><span>Amount</span><b>'+fmt(s.amount)+'</b></div><div class="a-kv"><span>Release reference</span><b>REL-'+esc(s.id)+'</b></div><label class="a-field" style="margin-top:14px">Release note<input id="a-release-note" value="Eligible settlement reviewed by finance" maxlength="160"></label><p class="a-footer-note">The state becomes “Release initiated” pending provider confirmation. A failure returns it to a reviewable state; it will never be silently marked paid.</p>','<button class="a-btn" data-action="settlement:'+id+'">Back</button><button class="a-btn primary" data-action="settlement-release:'+id+'">Confirm simulated release</button>');
  };
  const returnModal=id=>{
    const r=get().returns.find(x=>x.id===id);if(!r)return;
    const blocked=hasActiveDispute(r.order,r.group);
    const actions=[];
    if(r.status==='requested'){actions.push('<button class="a-btn soft" data-action="return-approve:'+id+'">Approve return</button>');actions.push('<button class="a-btn warn" data-action="return-decline:'+id+'">Decline request</button>')}
    if(r.status==='approved')actions.push('<button class="a-btn primary" data-action="return-dispatch:'+id+'">Record customer dispatch</button>');
    if(r.status==='in_transit')actions.push('<button class="a-btn primary" data-action="return-received:'+id+'">Record item received</button>');
    if(r.status==='received'&&canRefundReturn(r))actions.push('<button class="a-btn primary" data-action="return-refund:'+id+'">Initiate refund</button>');
    if(r.status==='refund_initiated')actions.push('<button class="a-btn soft" data-action="return-provider-confirm:'+id+'">Simulate provider confirmation</button>');
    if(r.status==='received'&&blocked)actions.push('<button class="a-btn" disabled>Refund blocked by active dispute</button>');
    const timeline=r.timeline.map(e=>'<div class="a-timeline-row done"><span class="a-timeline-dot"></span><div><b>'+esc(e[0])+'</b><small>'+stamp(e[1])+'</small></div></div>').join('');
    modal('Return case · '+r.id,'Item-level return and refund journey',alert('package','The return belongs to one vendor delivery group under the customer order. Other groups and their confirmed amounts remain separate.','green')+'<div class="a-kv"><span>Order / delivery group</span><b>'+esc(r.order)+' · '+esc(r.group)+'</b></div><div class="a-kv"><span>Customer</span><b>'+esc(r.customer)+'</b></div><div class="a-kv"><span>Vendor</span><b>'+esc(r.vendor)+'</b></div><div class="a-kv"><span>Returned item</span><b>'+esc(r.item)+' × '+r.quantity+'</b></div><div class="a-kv"><span>Requested value</span><b>'+fmt(r.amount)+'</b></div><div class="a-kv"><span>Reason</span><b>'+esc(r.reason)+'</b></div><div class="a-kv"><span>Status</span>'+status('return',r.status)+'</div>'+(blocked?alert('shield-alert','A dispute is still open on this exact delivery group. The return can be reviewed, but the refund action remains blocked until the dispute is resolved.','red'):'')+'<div class="a-timeline">'+timeline+'</div><p class="a-footer-note">Refund initiation is a simulated provider request. “Refunded” should only follow a confirmed payment-provider result. No real refund or financial adjustment occurs in this prototype.</p>',actions.join('')||'<button class="a-btn" data-action="close-modal">Close</button>');
  };
  const productModal=id=>{
    const p=get().products.find(x=>x.id===id);if(!p)return;
    const actions=[];
    if(p.status==='pending_review'){actions.push('<button class="a-btn soft" data-action="product-approve:'+id+'">Approve listing</button>');actions.push('<button class="a-btn warn" data-action="product-reject:'+id+'">Reject listing</button>')}
    if(p.status==='active')actions.push('<button class="a-btn warn" data-action="product-pause:'+id+'">Pause listing</button>');
    if(p.status==='paused')actions.push('<button class="a-btn soft" data-action="product-resume:'+id+'">Resume listing</button>');
    if(p.status==='rejected')actions.push('<button class="a-btn" data-action="product-re-review:'+id+'">Return to review</button>');
    actions.push('<button class="a-btn" data-action="product-stock-add:'+id+'">+ Add stock</button>');
    actions.push('<button class="a-btn" data-action="product-stock-remove:'+id+'">− Remove stock</button>');
    modal('Product listing · '+p.id,'Catalogue moderation and inventory oversight',alert('package','Product approval and stock changes in this workspace are local preview actions. Production inventory must be protected against concurrent updates and overselling.','orange')+'<div class="a-kv"><span>Product</span><b>'+esc(p.name)+'</b></div><div class="a-kv"><span>Vendor / SKU</span><b>'+esc(p.vendor)+' · '+esc(p.sku)+'</b></div><div class="a-kv"><span>Category</span><b>'+esc(p.category)+'</b></div><div class="a-kv"><span>Price</span><b>'+fmt(p.price)+'</b></div><div class="a-kv"><span>Available stock</span><b>'+p.stock+'</b></div><div class="a-kv"><span>Listing status</span>'+status('product',p.status)+'</div><div class="a-kv"><span>Submitted</span><b>'+D.date(p.submitted)+'</b></div><p class="a-footer-note">'+esc(p.note)+'</p>',actions.join(''));
  };
  const ticketModal=id=>{
    const t=get().tickets.find(x=>x.id===id);if(!t)return;
    const actions=[];
    if(t.assigned!==(session.name||'Platform Admin'))actions.push('<button class="a-btn" data-action="ticket-assign:'+id+'">Assign to me</button>');
    if(t.status==='open'||t.status==='waiting_customer'||t.status==='waiting_vendor'||t.status==='waiting_internal')actions.push('<button class="a-btn primary" data-action="ticket-start:'+id+'">Move to in progress</button>');
    if(t.status!=='waiting_customer'&&t.status!=='resolved'&&t.status!=='closed')actions.push('<button class="a-btn" data-action="ticket-wait-customer:'+id+'">Wait for customer</button>');
    if(t.status!=='waiting_vendor'&&t.status!=='resolved'&&t.status!=='closed')actions.push('<button class="a-btn" data-action="ticket-wait-vendor:'+id+'">Wait for vendor</button>');
    if(t.status!=='waiting_internal'&&t.status!=='resolved'&&t.status!=='closed')actions.push('<button class="a-btn" data-action="ticket-wait-internal:'+id+'">Wait internally</button>');
    if(t.status!=='escalated'&&t.status!=='resolved'&&t.status!=='closed')actions.push('<button class="a-btn warn" data-action="ticket-escalate:'+id+'">Escalate</button>');
    if(t.status!=='resolved'&&t.status!=='closed')actions.push('<button class="a-btn soft" data-action="ticket-resolve:'+id+'">Resolve ticket</button>');
    if(t.status==='resolved'||t.status==='closed')actions.push('<button class="a-btn" data-action="ticket-reopen:'+id+'">Reopen ticket</button>');
    const messages=t.messages.map(m=>'<div class="a-ticket-message"><div><b>'+esc(m.by)+'</b><small>'+stamp(m.at)+'</small></div><p>'+esc(m.body)+'</p></div>').join('');
    modal('Support ticket · '+t.id,t.subject,alert('message-circle','This case thread is sample data. Adding a note is internal to this prototype and does not send an external message.','green')+'<div class="a-kv"><span>Customer</span><b>'+esc(t.customer)+' · '+esc(t.customerId)+'</b></div><div class="a-kv"><span>Category / priority</span><b>'+esc(t.category)+' · '+esc(t.priority)+'</b></div><div class="a-kv"><span>Assigned to</span><b>'+esc(t.assigned)+'</b></div><div class="a-kv"><span>Linked order / group</span><b>'+esc(t.order||'—')+' · '+esc(t.group||'—')+'</b></div><div class="a-kv"><span>Status</span>'+status('ticket',t.status)+'</div><div class="a-ticket-thread">'+messages+'</div><label class="a-field" style="margin-top:14px">Add internal note<textarea id="a-ticket-note" placeholder="Write an internal note for the support team..."></textarea></label><div class="a-form-actions"><button class="a-btn soft" data-action="ticket-note:'+id+'">Add internal note</button></div><p class="a-footer-note">Use status changes to coordinate customer/vendor follow-up. The matching communication should be sent through the configured support/notification workflow, not from this local preview.</p>',actions.join('')||'<button class="a-btn" data-action="close-modal">Close</button>');
  };
  const repaymentModal=id=>{
    const p=get().repayments.find(x=>x.id===id);if(!p)return;
    const canStart=['due','partial','failed','overdue'].includes(p.status)&&p.collectionState!=='initiated'&&p.outstanding>0;
    const actions=[];
    if(canStart)actions.push('<button class="a-btn primary" data-action="repayment-collect:'+id+'">Initiate sample collection</button>');
    if(p.collectionState==='initiated'){
      actions.push('<button class="a-btn soft" data-action="repayment-provider-success:'+id+'">Simulate provider success</button>');
      actions.push('<button class="a-btn warn" data-action="repayment-provider-failure:'+id+'">Simulate provider failure</button>');
    }
    modal('Repayment · '+p.id,'Purchase-level Pay Later ledger entry',alert('wallet-cards','This is a repayment entry for one purchase. Collection attempts and their provider results are simulated; no real salary deduction, debit or credit action occurs.','green')+'<div class="a-kv"><span>Customer</span><b>'+esc(p.customer)+' · '+esc(p.customerId)+'</b></div><div class="a-kv"><span>Purchase reference</span><b>'+esc(p.purchase)+'</b></div><div class="a-kv"><span>Order reference</span><b>'+esc(p.order)+'</b></div><div class="a-kv"><span>Amount due</span><b>'+fmt(p.amountDue)+'</b></div><div class="a-kv"><span>Amount paid</span><b>'+fmt(p.amountPaid)+'</b></div><div class="a-kv"><span>Outstanding</span><b>'+fmt(p.outstanding)+'</b></div><div class="a-kv"><span>Due date</span><b>'+D.date(p.due)+'</b></div><div class="a-kv"><span>Repayment state</span>'+status('repayment',p.status)+'</div><div class="a-kv"><span>Collection attempt</span><b>'+esc(p.collectionState||'No active attempt')+' · '+p.attempts+' attempt(s)</b></div><div class="a-kv"><span>Linked transaction</span><b>'+esc(p.collectionTransactionId||'—')+'</b></div><p class="a-footer-note">A successful provider result updates this sample repayment record. This screen does not change the customer BNPL eligibility, credit limit or any other purchase repayment.</p>',actions.join('')||'<button class="a-btn" data-action="close-modal">Close</button>');
  };
  const transactionModal=id=>{
    const t=get().transactions.find(x=>x.id===id);if(!t)return;
    const actions=[];
    if(t.status==='failed'&&t.type!=='refund')actions.push('<button class="a-btn primary" data-action="transaction-retry:'+id+'">Retry transaction</button>');
    if(t.status==='pending'||t.status==='retrying'){
      actions.push('<button class="a-btn soft" data-action="transaction-provider-success:'+id+'">Simulate provider success</button>');
      actions.push('<button class="a-btn warn" data-action="transaction-provider-failure:'+id+'">Simulate provider failure</button>');
    }
    modal('Payment transaction · '+t.id,'Payment integration record · local preview only',alert('credit-card','A repayment-collection transaction updates only its linked purchase repayment after provider confirmation. Checkout transactions do not advance delivery, release vendor settlements or change credit eligibility.','orange')+'<div class="a-kv"><span>Type</span><b>'+esc(t.type.replaceAll('_',' '))+'</b></div><div class="a-kv"><span>Customer</span><b>'+esc(t.customer)+' · '+esc(t.customerId)+'</b></div><div class="a-kv"><span>Order</span><b>'+esc(t.order||'—')+'</b></div><div class="a-kv"><span>Amount</span><b>'+fmt(t.amount)+' '+esc(t.currency)+'</b></div><div class="a-kv"><span>Provider</span><b>'+esc(t.provider)+'</b></div><div class="a-kv"><span>Provider reference</span><b>'+esc(t.providerRef)+'</b></div><div class="a-kv"><span>Related record</span><b>'+esc(t.related)+'</b></div><div class="a-kv"><span>Attempts</span><b>'+t.attempts+'</b></div><div class="a-kv"><span>Current result</span>'+status('transaction',t.status)+'</div><div class="a-kv"><span>Created</span><b>'+stamp(t.created)+'</b></div><p class="a-footer-note">Retrying a failed sample transaction creates a new pending attempt. Only the separately simulated provider success/failure control changes its result. Refund-type transactions are read-only here and are managed from the return workflow.</p>',actions.join('')||'<button class="a-btn" data-action="close-modal">Close</button>');
  };
  const notificationModal=id=>{
    const n=get().notifications.find(x=>x.id===id);if(!n)return;
    const actions=[];
    if(n.status==='failed'||n.status==='queued')actions.push('<button class="a-btn primary" data-action="notification-retry:'+id+'">Retry notification</button>');
    if(n.status==='retrying'||n.status==='sent'){
      actions.push('<button class="a-btn soft" data-action="notification-delivered:'+id+'">Simulate delivery success</button>');
      actions.push('<button class="a-btn warn" data-action="notification-failed:'+id+'">Simulate delivery failure</button>');
    }
    modal('Notification · '+n.id,'Email/SMS delivery record · local preview only',alert('mail','The retry and delivery buttons are simulations. Nothing is sent to the displayed recipient from this prototype.','green')+'<div class="a-kv"><span>Channel / event</span><b>'+esc(n.channel)+' · '+esc(n.event)+'</b></div><div class="a-kv"><span>Recipient</span><b>'+esc(n.recipient)+'</b></div><div class="a-kv"><span>Linked record</span><b>'+esc(n.reference)+'</b></div><div class="a-kv"><span>Provider</span><b>'+esc(n.provider)+'</b></div><div class="a-kv"><span>Provider reference</span><b>'+esc(n.providerRef)+'</b></div><div class="a-kv"><span>Attempts</span><b>'+n.attempts+'</b></div><div class="a-kv"><span>Delivery state</span>'+status('notification',n.status)+'</div><div class="a-kv"><span>Last attempt</span><b>'+stamp(n.lastAttempt||n.created)+'</b></div><div class="a-card" style="margin-top:13px;padding:14px;box-shadow:none"><b style="font-size:12px;color:var(--a-navy)">Message preview</b><p style="font-size:12px;color:var(--a-muted);line-height:1.7;margin:7px 0 0">'+esc(n.message)+'</p></div><p class="a-footer-note">Production delivery relies on the configured email/SMS provider interfaces, acceptance results, delivery receipts and retry semantics.</p>',actions.join('')||'<button class="a-btn" data-action="close-modal">Close</button>');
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
    else if(p[0]==='return')returnModal(id);
    else if(p[0]==='product')productModal(id);
    else if(p[0]==='ticket')ticketModal(id);
    else if(p[0]==='repayment')repaymentModal(id);
    else if(p[0]==='transaction')transactionModal(id);
    else if(p[0]==='notification')notificationModal(id);
    else if(p[0]==='dispute')disputeModal(id);
  };
  const handleTicketAction=(kind,id)=>{
 const d=get(),t=d.tickets.find(x=>x.id===id),now=new Date().toISOString();
 if(!t)return false;
 const states={
  'ticket-assign':()=>({assigned:session.name||'Platform Admin'}),
  'ticket-start':()=>({status:'in_progress'}),
  'ticket-wait-customer':()=>({status:'waiting_customer'}),
  'ticket-wait-vendor':()=>({status:'waiting_vendor'}),
  'ticket-wait-internal':()=>({status:'waiting_internal'}),
  'ticket-escalate':()=>({status:'escalated',assigned:'Support Lead'}),
  'ticket-resolve':()=>({status:'resolved'}),
  'ticket-reopen':()=>({status:'open'})
 };
 if(states[kind]){
  change('tickets',id,states[kind]());
  logAudit(kind.replaceAll('ticket-','Ticket '),'Ticket',id,'Support state updated in local prototype.');
  notify('Support ticket updated.');ticketModal(id);return true;
 }
 if(kind==='ticket-note'){
  const body=document.getElementById('a-ticket-note')?.value.trim();
  if(!body){notify('Write an internal note first.');ticketModal(id);return true}
  change('tickets',id,{messages:[...t.messages,{by:'Internal note · '+(session.name||'Admin'),at:now,body}]});
  logAudit('Support internal note added','Ticket',id,body.slice(0,120));
  notify('Internal note added.');ticketModal(id);return true;
 }
 return false;
};
const handleRepaymentAction=(kind,id)=>{
 const d=get(),p=d.repayments.find(x=>x.id===id),now=new Date().toISOString();
 if(!p)return false;
 if(kind==='repayment-collect'){
  if(!['due','partial','failed','overdue'].includes(p.status)||p.outstanding<=0||p.collectionState==='initiated'){
   notify('This repayment is not available for collection.');repaymentModal(id);return true;
  }
  const txId='TXN-'+Date.now();
  const tx={id:txId,type:'repayment_collection',customer:p.customer,customerId:p.customerId,order:p.order,amount:p.outstanding,currency:'NGN',provider:'Sample gateway',providerRef:'gw_demo_'+p.id+'_'+(p.attempts+1),status:'pending',created:now,attempts:1,related:p.id};
  change('repayments',id,{collectionState:'initiated',attempts:p.attempts+1,collectionTransactionId:txId});
  D.write('transactions',[tx,...get().transactions]);
  logAudit('Repayment collection initiated','Repayment',id,fmt(p.outstanding)+' · '+txId);
  notify('Sample collection attempt initiated.');repaymentModal(id);return true;
 }
 if(kind==='repayment-provider-success'||kind==='repayment-provider-failure'){
  if(p.collectionState!=='initiated'){notify('No collection attempt is awaiting provider confirmation.');repaymentModal(id);return true}
  const success=kind==='repayment-provider-success';
  if(success)change('repayments',id,{amountPaid:p.amountDue,outstanding:0,status:'paid',collectionState:'succeeded',paidAt:now});
  else change('repayments',id,{collectionState:'failed',lastFailureAt:now});
  const txId=p.collectionTransactionId;
  D.write('transactions',get().transactions.map(x=>x.id===txId?Object.assign({},x,{status:success?'successful':'failed',providerResultAt:now}):x));
  logAudit(success?'Repayment provider success simulated':'Repayment provider failure simulated','Repayment',id,success?fmt(p.outstanding):fmt(p.outstanding)+' remains outstanding');
  notify(success?'Sample repayment marked paid.':'Collection failed; outstanding balance remains.');repaymentModal(id);return true;
 }
 return false;
};
const handleTransactionAction=(kind,id)=>{
 const d=get(),t=d.transactions.find(x=>x.id===id),now=new Date().toISOString();
 if(!t)return false;
 if(kind==='transaction-retry'){
  if(t.status!=='failed'||t.type==='refund'){notify('This transaction cannot be retried here.');transactionModal(id);return true}
  change('transactions',id,{status:'retrying',attempts:t.attempts+1,providerRef:t.providerRef+'-R'+(t.attempts+1),retryStartedAt:now});
  if(t.type==='repayment_collection'){
   const p=d.repayments.find(x=>x.id===t.related);
   if(p)change('repayments',p.id,{collectionState:'initiated',attempts:p.attempts+1,collectionTransactionId:t.id});
  }
  logAudit('Payment transaction retry initiated','Transaction',id,t.providerRef);
  notify('New sample transaction attempt started.');transactionModal(id);return true;
 }
 if(kind==='transaction-provider-success'||kind==='transaction-provider-failure'){
  if(!['pending','retrying'].includes(t.status)){notify('No transaction attempt is awaiting provider confirmation.');transactionModal(id);return true}
  const success=kind==='transaction-provider-success';
  change('transactions',id,{status:success?'successful':'failed',providerResultAt:now});
  if(t.type==='repayment_collection'){
   const p=d.repayments.find(x=>x.id===t.related);
   if(p&&success)change('repayments',p.id,{amountPaid:p.amountDue,outstanding:0,status:'paid',collectionState:'succeeded',paidAt:now});
   else if(p)change('repayments',p.id,{collectionState:'failed',lastFailureAt:now});
  }
  logAudit(success?'Payment provider success simulated':'Payment provider failure simulated','Transaction',id,fmt(t.amount)+' · '+t.related);
  notify(success?'Sample provider success recorded.':'Sample provider failure recorded.');transactionModal(id);return true;
 }
 return false;
};
const handleNotificationAction=(kind,id)=>{
 const d=get(),n=d.notifications.find(x=>x.id===id),now=new Date().toISOString();
 if(!n)return false;
 if(kind==='notification-retry'){
  if(!['failed','queued'].includes(n.status)){notify('This notification is not available for retry.');notificationModal(id);return true}
  change('notifications',id,{status:'retrying',attempts:n.attempts+1,lastAttempt:now});
  logAudit('Notification retry initiated','Notification',id,n.channel+' · '+n.reference);
  notify('Notification retry started in preview.');notificationModal(id);return true;
 }
 if(kind==='notification-delivered'||kind==='notification-failed'){
  if(!['retrying','sent'].includes(n.status)){notify('No notification attempt is awaiting a delivery result.');notificationModal(id);return true}
  const success=kind==='notification-delivered';
  change('notifications',id,{status:success?'delivered':'failed',lastAttempt:now,providerResultAt:now});
  logAudit(success?'Notification delivery simulated':'Notification delivery failure simulated','Notification',id,n.channel+' · '+n.reference);
  notify(success?'Sample delivery confirmed.':'Sample delivery failed.');notificationModal(id);return true;
 }
 return false;
};
const act=token=>{
    const p=token.split(':'),kind=p[0],id=p.slice(1).join(':'),d=get();
    if(kind==='close-modal'){closeModal();return}
    else if(handleTicketAction(kind,id)){}
    else if(handleRepaymentAction(kind,id)){}
    else if(handleTransactionAction(kind,id)){}
    else if(handleNotificationAction(kind,id)){}
    else if(kind==='settlement-confirm'){confirmSettlementRelease(id)}
    else if(kind==='settlement-release'){
      const s=d.settlements.find(x=>x.id===id);
      if(!s||!canReleaseSettlement(s)){notify('Release blocked: the record is no longer eligible.');closeModal()}
      else{const note=document.getElementById('a-release-note')?.value||'Reviewed by finance';change('settlements',id,{status:'release_initiated',releaseReference:'REL-'+id,releaseInitiatedAt:new Date().toISOString(),releaseNote:note,note:'Payout request initiated in preview. Awaiting payment-provider confirmation.'});logAudit('Settlement release initiated','Settlement',id,fmt(s.amount)+' · '+s.vendor+' · '+note);notify('Simulated payout request initiated.');settlementModal(id)}
    }
    else if(kind==='settlement-recheck'){
      const s=d.settlements.find(x=>x.id===id);
      if(!s||!canRecheckSettlement(s)){notify('This settlement cannot be re-reviewed yet.');settlementModal(id)}
      else{change('settlements',id,{status:'eligible',note:'Dispute closed. Settlement returned to eligibility review; no payout initiated.'});logAudit('Dispute hold re-reviewed','Settlement',id,fmt(s.amount)+' · '+s.group);notify('Settlement returned to eligibility review.');settlementModal(id)}
    }
    else if(kind==='settlement-provider-success'){
      const s=d.settlements.find(x=>x.id===id);
      if(!s||s.status!=='release_initiated'){notify('No payout request is awaiting confirmation.');settlementModal(id)}
      else{change('settlements',id,{status:'settled',providerConfirmedAt:new Date().toISOString(),note:'Provider success simulated in local prototype.'});logAudit('Provider payout success simulated','Settlement',id,fmt(s.amount)+' · '+s.vendor);notify('Provider success simulated; sample settlement marked settled.');settlementModal(id)}
    }
    else if(kind==='settlement-provider-failure'){
      const s=d.settlements.find(x=>x.id===id);
      if(!s||s.status!=='release_initiated'){notify('No payout request is awaiting confirmation.');settlementModal(id)}
      else{change('settlements',id,{status:'release_failed',providerFailedAt:new Date().toISOString(),note:'Provider failure simulated. No payment was completed; review and retry if eligible.'});logAudit('Provider payout failure simulated','Settlement',id,fmt(s.amount)+' · '+s.vendor);notify('Provider failure simulated; settlement remains unpaid.');settlementModal(id)}
    }
    else if(kind==='return-approve'){const r=d.returns.find(x=>x.id===id);change('returns',id,{status:'approved',timeline:[...r.timeline,['Return approved',new Date().toISOString()]]});logAudit('Return approved','Return',id,r.order+' · '+r.group);notify('Return approved in preview.');returnModal(id)}
    else if(kind==='return-decline'){const r=d.returns.find(x=>x.id===id);change('returns',id,{status:'declined',timeline:[...r.timeline,['Return declined',new Date().toISOString()]]});logAudit('Return declined','Return',id,r.order+' · '+r.group);notify('Return declined in preview.');returnModal(id)}
    else if(kind==='return-dispatch'){const r=d.returns.find(x=>x.id===id);change('returns',id,{status:'in_transit',timeline:[...r.timeline,['Customer dispatch recorded',new Date().toISOString()]]});logAudit('Return dispatch recorded','Return',id,r.group);notify('Return dispatch recorded.');returnModal(id)}
    else if(kind==='return-received'){const r=d.returns.find(x=>x.id===id);change('returns',id,{status:'received',timeline:[...r.timeline,['Return received by vendor',new Date().toISOString()]]});logAudit('Return received','Return',id,r.group);notify('Return receipt recorded.');returnModal(id)}
    else if(kind==='return-refund'){const r=d.returns.find(x=>x.id===id);if(!r||!canRefundReturn(r)){notify('Refund blocked until the item is received and any linked dispute is resolved.');returnModal(id)}else{change('returns',id,{status:'refund_initiated',refundReference:'RF-'+id,timeline:[...r.timeline,['Refund request initiated with provider (simulated)',new Date().toISOString()]]});logAudit('Refund request initiated','Return',id,fmt(r.amount)+' · '+r.order);notify('Simulated refund request sent.');returnModal(id)}}
    else if(kind==='return-provider-confirm'){const r=d.returns.find(x=>x.id===id);if(!r||r.status!=='refund_initiated'){notify('No refund request is awaiting provider confirmation.');returnModal(id)}else{change('returns',id,{status:'refunded',timeline:[...r.timeline,['Payment provider confirmation simulated',new Date().toISOString()]]});logAudit('Refund provider confirmation simulated','Return',id,fmt(r.amount));notify('Return marked refunded in the local preview.');returnModal(id)}}
    else if(kind==='product-approve'){change('products',id,{status:'active',note:'Listing approved in local prototype.'});logAudit('Product listing approved','Product',id,'Vendor listing made active in preview.');notify('Product listing approved in preview.');productModal(id)}
    else if(kind==='product-reject'){change('products',id,{status:'rejected',note:'Listing rejected in local prototype.'});logAudit('Product listing rejected','Product',id,'Listing rejected in preview.');notify('Product listing rejected in preview.');productModal(id)}
    else if(kind==='product-pause'){change('products',id,{status:'paused',note:'Listing paused in local prototype.'});logAudit('Product listing paused','Product',id,'Listing visibility paused in preview.');notify('Listing paused in preview.');productModal(id)}
    else if(kind==='product-resume'){change('products',id,{status:'active',note:'Listing resumed in local prototype.'});logAudit('Product listing resumed','Product',id,'Listing visibility resumed in preview.');notify('Listing resumed in preview.');productModal(id)}
    else if(kind==='product-re-review'){change('products',id,{status:'pending_review',note:'Returned to review in local prototype.'});logAudit('Product sent for re-review','Product',id,'Resubmitted to catalogue review in preview.');notify('Product returned to review.');productModal(id)}
    else if(kind==='product-stock-add'||kind==='product-stock-remove'){
      const p=d.products.find(x=>x.id===id);if(!p)return;
      const delta=kind==='product-stock-add'?1:-1;
      if(delta<0&&p.stock===0){notify('Stock cannot go below zero.');productModal(id)}
      else{change('products',id,{stock:p.stock+delta});logAudit(delta>0?'Stock increased':'Stock decreased','Product',id,p.name+' · '+(delta>0?'+1':'-1')+' unit');notify('Sample stock updated.');productModal(id)}
    }
    else if(kind==='vendor-approve'){change('vendors',id,{status:'active'});logAudit('Vendor approved','Vendor',id,'Vendor account activated in prototype.');notify('Sample vendor status changed to active.');vendorModal(id)}
    else if(kind==='vendor-request'){change('vendors',id,{status:'more_info'});logAudit('Vendor information requested','Vendor',id,'Additional information requested in prototype.');notify('Sample vendor marked for more information.');vendorModal(id)}
    else if(kind==='vendor-suspend'){change('vendors',id,{status:'suspended'});logAudit('Vendor suspended','Vendor',id,'Account suspension preview action.');notify('Sample vendor account suspended.');vendorModal(id)}
    else if(kind==='vendor-reactivate'){change('vendors',id,{status:'active'});logAudit('Vendor reactivated','Vendor',id,'Account reactivation preview action.');notify('Sample vendor account reactivated.');vendorModal(id)}
    else if(kind==='customer-restrict'){change('customers',id,{status:'restricted'});logAudit('Customer restricted','Customer',id,'Account restriction preview action.');notify('Sample customer account restricted.');customerModal(id)}
    else if(kind==='customer-restore'){change('customers',id,{status:'active'});logAudit('Customer restored','Customer',id,'Account restoration preview action.');notify('Sample customer account restored.');customerModal(id)}
    else if(kind==='application-approve'){change('applications',id,{status:'approved',approved:d.applications.find(x=>x.id===id).requested,notes:'Approved in local prototype. No live credit limit or eligibility was activated.'});logAudit('Pay Later application approved','Application',id,'Sample application approved. Production eligibility not activated.');notify('Sample application approved in this browser only.');applicationModal(id)}
    else if(kind==='application-request'){change('applications',id,{status:'more_info',notes:'More information requested in local prototype.'});logAudit('Pay Later information requested','Application',id,'Additional information requested in preview.');notify('Sample application moved to more information.');applicationModal(id)}
    else if(kind==='application-reject'){change('applications',id,{status:'rejected',notes:'Not approved in local prototype; no production customer communication was sent.'});logAudit('Pay Later application declined','Application',id,'Sample decision only; no live eligibility changed.');notify('Sample application marked not approved.');applicationModal(id)}
    else if(kind==='dispute-review'){const x=d.disputes.find(v=>v.id===id);change('disputes',id,{status:'reviewing',events:x.events.map((e,i)=>i===2?['Operations review started',new Date().toISOString()]:e)});logAudit('Dispute review started','Dispute',id,x.order+' · '+x.group);notify('Sample dispute moved under review.');disputeModal(id)}
    else if(kind==='dispute-resolve'){const x=d.disputes.find(v=>v.id===id);change('disputes',id,{status:'resolved',events:x.events.map((e,i)=>i===2?['Case marked resolved in preview',new Date().toISOString()]:e)});logAudit('Dispute resolved','Dispute',id,x.order+' · '+x.group+' · settlement requires separate review');notify('Case marked resolved in preview. Settlement still requires separate review.');disputeModal(id)}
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