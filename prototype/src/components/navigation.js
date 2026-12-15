/* header + sidebar */
var N=['Security Dashboard','Threat Investigation','AI Root Cause','Threat Response'],IC=['▦','⌕','✧','⬡'],TT=['Security Monitoring Dashboard','Threat Detection & Investigation','AI Root Cause Analysis','Automated Threat Response'],TS=['Live alerts, severity trends and system health','Log monitoring, detection scores and explainability','Evidence-grounded explanations and verified recommendations','Safety checks, supervised mitigation and audit history'];
function drawHdr(){
 $('#tabs').innerHTML=N.map(function(n,k){return '<button class="tab '+(k==pg?'on':'')+'" data-k="'+k+'" data-n="'+n+'" aria-label="'+n+'" aria-current="'+(k==pg?'page':'false')+'"><span class="ti">'+IC[k]+'</span><span class="tab-copy"><b>'+n+'</b><small>'+['Overview and alerts','Inspect suspicious events','Grounded AI analysis','Controlled response'][k]+'</small></span></button>'}).join('');
 document.querySelectorAll('.tab').forEach(function(b){b.onclick=function(){show(+b.dataset.k)}});
 $('#title').innerHTML=TT[pg].replace('&','&amp;')+'<small>'+TS[pg]+'</small>';
 var m=$('#mode');m.textContent=dry?'DRY-RUN':'LIVE';m.classList.toggle('live',!dry);

}
function loadNew(){A=pending.concat(A);pending=[];sel=A[0];render()}
