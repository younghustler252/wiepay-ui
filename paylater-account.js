
(()=> {
  const LEDGER_KEY='wiepay-prototype-paylater-ledger';
  const DEMO_LIMIT=250000,PARTS=4,INTERVAL_DAYS=14;
  const read=()=>{try{return JSON.parse(localStorage.getItem(LEDGER_KEY)||'null')}catch{return null}};
  const write=(data)=>localStorage.setItem(LEDGER_KEY,JSON.stringify(data));
  const money=(amount)=>'₦'+Math.round(Number(amount)||0).toLocaleString('en-NG');
  const dateLabel=(value)=>new Date(value).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'});
  const base=()=>({creditLimit:DEMO_LIMIT,purchases:[],installments:[]});
  function newSchedule(purchase){
    const amount=Math.round(Number(purchase.amount)||0);
    const part=Math.floor(amount/PARTS);
    let assigned=0;
    return Array.from({length:PARTS},(_,i)=>{
      const share=i===PARTS-1?amount-assigned:part;assigned+=share;
      return {id:purchase.id+'-R'+(i+1),purchaseId:purchase.id,orderId:purchase.orderId,number:i+1,totalParts:PARTS,amount:share,paidAmount:0,dueAt:new Date(new Date(purchase.createdAt).getTime()+(i+1)*INTERVAL_DAYS*86400000).toISOString(),status:'upcoming'};
    });
  }
  function ledger(){return read()||base()}
  function savePurchase(order){
    const l=ledger(),id=String(order.orderId||'WP-DEMO-CREDIT-01');if(l.accountStatus==='restricted')return;
    if(l.purchases.some(p=>p.orderId===id))return;
    const p={id:'credit-'+id,orderId:id,amount:Math.round(Number(order.amount)||0),createdAt:order.createdAt||new Date().toISOString(),status:'active'};
    l.purchases.unshift(p);l.installments=l.installments.concat(newSchedule(p));write(l);
    render();
  }
  window.recordWiePayLaterPurchase=savePurchase;
  function loadSample(){
    const l=ledger();
    if(!l.purchases.some(p=>p.orderId==='WP-DEMO-CREDIT-01'))savePurchase({orderId:'WP-DEMO-CREDIT-01',amount:48500,createdAt:new Date().toISOString()});
    else render();
  }
  function applyScenario(name){
    const l=ledger();
    if(!l.purchases.length){loadSample();return applyScenario(name)}
    l.installments.forEach(x=>{
      const purchase=l.purchases.find(p=>p.id===x.purchaseId);
      x.status='upcoming';x.paidAmount=0;
      if(purchase)x.dueAt=new Date(new Date(purchase.createdAt).getTime()+x.number*INTERVAL_DAYS*86400000).toISOString();
    });
    l.purchases.forEach(p=>p.status='active');
    l.accountStatus=name==='restricted'?'restricted':'active';
    const first=l.installments.find(x=>x.status==='upcoming');
    if(first){
      if(name==='paid'){first.status='paid';first.paidAmount=first.amount;first.paidAt=new Date().toISOString()}
      if(name==='failed'){first.status='failed';first.lastAttemptAt=new Date().toISOString()}
      if(name==='partial'){first.status='partial';first.paidAmount=Math.floor(first.amount/2);first.lastAttemptAt=new Date().toISOString()}
      if(name==='overdue'){first.status='overdue';first.dueAt=new Date(Date.now()-3*86400000).toISOString()}
      if(name==='early'){first.status='paid_early';first.paidAmount=first.amount;first.paidAt=new Date().toISOString()}
      if(name==='refunded'){
        const purchase=l.purchases.find(p=>p.id===first.purchaseId);
        if(purchase)purchase.status='refunded';
        l.installments.filter(x=>x.purchaseId===first.purchaseId).forEach(x=>{x.status='refunded';x.paidAmount=0});
      }
    }
    l.lastPreviewScenario=name;write(l);render();
  }
  function render(){
    const host=document.getElementById('paylater-demo-ledger');
    if(!host)return;
    const l=ledger();
    const open=l.installments.filter(x=>x.status!=='refunded');
    const outstanding=open.reduce((sum,x)=>sum+Math.max(0,Number(x.amount)-Number(x.paidAmount||0)),0);
    const paid=l.installments.reduce((sum,x)=>sum+Number(x.paidAmount||0),0);
    const next=open.filter(x=>Number(x.amount)>Number(x.paidAmount||0)).sort((a,b)=>new Date(a.dueAt)-new Date(b.dueAt))[0];
    const stats=document.querySelectorAll('#paylater-account-summary .account-stat strong');
    if(stats[0])stats[0].textContent=money(Math.max(0,(l.creditLimit||DEMO_LIMIT)-outstanding));
    if(stats[1])stats[1].textContent=money(outstanding);
    if(stats[2])stats[2].textContent=next?dateLabel(next.dueAt):'—';
    const purchases=l.purchases||[];
    const purchaseMarkup=purchases.length?purchases.map(p=>'<div class="paylater-purchase-row"><span><b>'+p.orderId+'</b><br>'+dateLabel(p.createdAt)+' · '+(p.status==='refunded'?'Refunded':'Pay Later purchase')+'</span><strong>'+money(p.amount)+'</strong></div>').join(''):'<p class="profile-journey-note">No Pay Later purchases have been added in this preview.</p>';
    const scheduleMarkup=l.installments.length?l.installments.map(x=>{
      const due=Math.max(0,Number(x.amount)-Number(x.paidAmount||0));
      const labels={upcoming:'Upcoming',paid:'Paid',paid_early:'Paid early',failed:'Payment failed',partial:'Partially paid',overdue:'Overdue',refunded:'Refunded'};
      let action='';
      if(['upcoming','failed','overdue','partial'].includes(x.status)&&due>0)action='<button type="button" class="paylater-installment-action" data-pay-now="'+x.id+'">'+(x.status==='upcoming'?'Simulate early payment':x.status==='failed'?'Retry payment':x.status==='partial'?'Pay remaining':'Simulate payment')+'</button>';
      return '<div class="paylater-installment"><div class="paylater-installment-main"><b>Repayment '+x.number+' of '+x.totalParts+'</b><small>Order '+x.orderId+' · '+(x.status==='paid_early'?'Paid early':x.status==='paid'?'Paid '+dateLabel(x.paidAt||x.dueAt):x.status==='refunded'?'Cancelled after refund':'Due '+dateLabel(x.dueAt))+'</small><span class="paylater-state '+x.status+'">'+labels[x.status]+'</span></div><div class="paylater-installment-side"><strong>'+money(due>0?due:x.amount)+'</strong>'+action+'</div></div>';
    }).join(''):'<p class="profile-journey-note">Your repayment schedule will appear here after a sample Pay Later purchase.</p>';
    if(!purchases.length){
      host.innerHTML='<div class="paylater-ledger-heading"><div><span class="eyebrow">ACCOUNT ACTIVITY</span><h3>Your Pay Later activity</h3><p>Review purchases and repayment examples in one place.</p></div></div><div class="paylater-ledger-empty"><div><h4>No Pay Later purchases yet</h4><p>Use a sample purchase to preview the account balance, repayment schedule and customer repayment states.</p></div><button type="button" class="account-primary" id="load-paylater-sample">Load sample purchase</button></div><p class="paylater-ledger-disclaimer">Illustrative account limit and sample schedule only. This preview does not define a WiePay credit offer or repayment terms.</p>';
    }else{
      host.innerHTML=(l.accountStatus==='restricted'?'<div class="profile-required-card"><div><h3>Pay Later temporarily unavailable</h3><p>This sample account is restricted in this scenario. New Pay Later purchases are blocked in the checkout preview until the sample restriction is cleared.</p></div><span class="application-status">Restricted</span></div>':'')+'<div class="paylater-ledger-heading"><div><span class="eyebrow">ACCOUNT ACTIVITY</span><h3>Purchases & repayments</h3><p>See your sample credit activity and repayment progress.</p></div><span class="application-status approved">Preview account</span></div><div class="paylater-ledger-layout"><section class="paylater-ledger-card"><h4>Repayment schedule</h4>'+scheduleMarkup+'</section><section class="paylater-ledger-card"><h4>Pay Later purchases</h4>'+purchaseMarkup+'<div class="profile-journey-note">Paid so far: <b>'+money(paid)+'</b><br>Outstanding: <b>'+money(outstanding)+'</b></div></section></div><div class="paylater-preview-controls"><select id="paylater-preview-scenario" aria-label="Choose a repayment scenario"><option value="current">Upcoming repayments</option><option value="paid">Successful repayment</option><option value="failed">Failed payment</option><option value="partial">Partial repayment</option><option value="overdue">Overdue repayment</option><option value="early">Early repayment</option><option value="refunded">Purchase refunded</option><option value="restricted">Account temporarily restricted</option></select><button type="button" id="apply-paylater-scenario">Preview scenario</button><button type="button" id="add-another-paylater-sample" class="text-action" '+(l.accountStatus==='restricted'?'disabled':'')+'>Add another sample purchase</button></div><p class="paylater-ledger-disclaimer">Sample-only scenario controls. The four equal parts and 14-day spacing are sample interface data only; they do not change the repayment terms already approved for WiePay. Payment actions do not move money or contact a payment provider.</p>';
    }
    const load=document.getElementById('load-paylater-sample');
    if(load)load.addEventListener('click',loadSample);
    const apply=document.getElementById('apply-paylater-scenario');
    if(apply)apply.addEventListener('click',()=>applyScenario(document.getElementById('paylater-preview-scenario').value));
    const add=document.getElementById('add-another-paylater-sample');
    if(add)add.addEventListener('click',()=>savePurchase({orderId:'WP-DEMO-CREDIT-'+Date.now().toString().slice(-5),amount:36500,createdAt:new Date().toISOString()}));
    host.querySelectorAll('[data-pay-now]').forEach(button=>button.addEventListener('click',()=>{
      const data=ledger(),row=data.installments.find(x=>x.id===button.dataset.payNow);
      if(!row)return;
      row.paidAmount=row.amount;row.status=new Date()<new Date(row.dueAt)?'paid_early':'paid';row.paidAt=new Date().toISOString();write(data);render();
    }));
  }
  function init(){
    const summary=document.getElementById('paylater-account-summary');
    if(!summary)return;
    const observer=new MutationObserver(()=>{if(!summary.hidden)render()});
    observer.observe(summary,{attributes:true,attributeFilter:['hidden']});
    if(!summary.hidden)render();
    ['demo-approve','demo-reject','demo-reset'].forEach(id=>{
      const button=document.getElementById(id);
      if(button)button.addEventListener('click',()=>setTimeout(()=>{if(id==='demo-reset')localStorage.removeItem(LEDGER_KEY);render()},60));
    });
    render();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
