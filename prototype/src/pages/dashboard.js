/* page 1 */
function filt(){var q=$('#q').value.toLowerCase(),s=$('#fs').value||fsev,sr=$('#fsrc').value,t=+$('#ft').value;return A.filter(function(a){return(!q||(a.msg+a.ip+a.src).toLowerCase().indexOf(q)>-1)&&(!s||a.sev==s)&&(!sr||a.src==sr)&&a.min<=t})}
function sm(p){var d='M'+p[0][0]+','+p[0][1];for(var i=1;i<p.length;i++){var x=(p[i-1][0]+p[i][0])/2;d+=' C'+x+','+p[i-1][1]+' '+x+','+p[i][1]+' '+p[i][0]+','+p[i][1]}return d}
function drawDash(){
 // Alert severity distribution replaces the threat-posture gauge.
 var sevColors={Critical:'var(--crit)',High:'var(--high)',Medium:'var(--med)',Low:'var(--low)'},counts={Critical:0,High:0,Medium:0,Low:0};
 A.forEach(function(a){counts[a.sev]=(counts[a.sev]||0)+1});
 var total=A.length,cx=92,cy=91,r=62,circ=2*Math.PI*r,offset=0,arcs='';
 SEV.forEach(function(sev){var n=counts[sev]||0,len=total?circ*n/total:0;arcs+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+sevColors[sev]+'" stroke-width="17" stroke-dasharray="'+len+' '+(circ-len)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 '+cx+' '+cy+')"/>';offset+=len});
 var legend=SEV.map(function(sev){return '<div class="dist-row"><span><i style="background:'+sevColors[sev]+'"></i>'+sev+'</span><b>'+counts[sev]+'</b></div>'}).join('');
 $('#post').innerHTML='<div class="lab">Alert distribution</div><div class="dist-wrap"><svg viewBox="0 0 184 184" role="img" aria-label="Alert severity distribution donut chart">'+arcs+'<text x="92" y="87" text-anchor="middle" font-size="27" font-weight="700" fill="var(--tx)">'+total+'</text><text x="92" y="108" text-anchor="middle" font-size="10" fill="var(--mu)">TOTAL ALERTS</text></svg><div class="dist-legend">'+legend+'</div></div><p class="dist-note">Current alert count by severity</p>';
 $('#sevs').innerHTML=SEV.map(function(s){var n=A.filter(function(a){return a.sev==s}).length;return '<button class="sv '+s+' '+(fsev==s?'on':'')+'" data-s="'+s+'"><span class="sv-label">'+s+'</span><b>'+n+'</b><small>Detected alerts</small><div class="shr"><i style="width:'+100*n/A.length+'%"></i></div></button>'}).join('');
 document.querySelectorAll('.sv').forEach(function(b){b.onclick=function(){fsev=fsev==b.dataset.s?'':b.dataset.s;$('#fs').value='';drawDash()}});
 // Detection activity breakdown replaces the alert-over-time trend.
 var cats=[
  {name:'Failed authentication',test:function(a){return /failed.*(login|ssh|password)|brute.force/i.test(a.msg)}},
  {name:'Suspicious HTTP requests',test:function(a){return /requests to|401 responses|distinct paths|HTTP method|query string/i.test(a.msg)}},
  {name:'Unusual login / account activity',test:function(a){return /login success|new device|password change|sudo used/i.test(a.msg)}},
  {name:'Request metadata anomalies',test:function(a){return /user agent/i.test(a.msg)}}
 ];
 var vals=cats.map(function(c){return A.filter(c.test).length}),maxVal=Math.max(1,Math.max.apply(null,vals)),left=206,right=720,topY=38,rowH=48,barW=right-left;
 var sv='<line x1="'+left+'" y1="20" x2="'+left+'" y2="220" stroke="var(--line)"/>';
 cats.forEach(function(c,i){var y=topY+i*rowH,w=barW*vals[i]/maxVal;sv+='<text x="'+(left-12)+'" y="'+(y+15)+'" text-anchor="end" font-size="12" fill="var(--mu)">'+c.name+'</text><rect x="'+left+'" y="'+y+'" width="'+barW+'" height="19" rx="5" fill="var(--line)"/><rect x="'+left+'" y="'+y+'" width="'+w+'" height="19" rx="5" fill="var(--ac)"/><text x="'+(left+w+9)+'" y="'+(y+15)+'" font-size="12" font-weight="700" fill="var(--tx)">'+vals[i]+'</text>'});
 for(var t=0;t<=4;t++){var gx=left+barW*t/4;sv+='<line x1="'+gx+'" x2="'+gx+'" y1="25" y2="220" stroke="var(--line)" stroke-dasharray="3 5"/><text x="'+gx+'" y="238" text-anchor="middle" font-size="10" fill="var(--mu)">'+Math.round(maxVal*t/4)+'</text>'}
 $('#trend').innerHTML='<div class="tool" style="margin:0 0 8px"><h3 style="margin:0">Detection activity breakdown</h3><span class="lab" style="color:var(--mu)">Alert count by detected activity</span></div><svg viewBox="0 0 780 258" preserveAspectRatio="xMidYMid meet" id="tsvg" role="img" aria-label="Horizontal bar chart showing alert counts by detected activity category">'+sv+'</svg><p style="font-size:11px;color:var(--mu);margin:0">Categories are assigned from the alert descriptions in this prototype; connect them to detector labels in the live pipeline.</p>';
 $('#nbox').innerHTML=pending.length?'<div class="feed-new"><span><i class="dot sus"></i> '+pending.length+' new alert'+(pending.length>1?'s':'')+' waiting to be reviewed</span><button class="text-btn" id="nbb">Add to feed</button></div>':'';
 if(pending.length)$('#nbb').onclick=loadNew;
 var f=filt();$('#cnt').textContent='Showing '+f.length+' of '+A.length;
 $('#feed').innerHTML=f.length?f.map(function(a){return '<button class="fr '+a.sev+' '+(sel.id==a.id?'on':'')+'" data-id="'+a.id+'"><span class="mono time-cell">'+hhmm(a.min)+'</span>'+sevB(a.sev)+'<span class="m">'+tok(a.msg)+'</span><span class="source-cell">'+a.src+'</span>'+tok(a.ip)+'<b class="risk-cell">'+(fin(a)*100).toFixed(0)+'</b><span class="status-cell">'+(done[a.id]?'Mitigated':'Open')+'</span></button>'}).join(''):'<p style="color:var(--mu);padding:12px">No alerts match these filters. Clear a filter to see more.</p>';
 document.querySelectorAll('#feed .fr').forEach(function(r){r.onclick=function(){pick(byId(r.dataset.id),true)}});
 var a=sel,d=$('#drawer');d.classList.toggle('on',pg==0&&dOpen);
 d.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><span class="lab">Alert details</span><button class="ib" id="dx" aria-label="Close details">✕</button></div><h2 class="sg" style="margin:10px 0 6px;font-size:21px">ALR-'+(1040+a.id)+'</h2>'+sevB(a.sev)+'<p style="font-size:15px">'+tok(a.msg)+'</p><div class="kv"><span>Timestamp</span><span class="mono">'+new Date(Date.now()-a.min*60000).toISOString().slice(0,19).replace("T"," ")+'</span><span>Source</span><span>'+a.src+'</span><span>Severity</span><span>'+a.sev+'</span><span>Origin</span><span>'+tok(a.ip)+'</span><span>Final risk</span><span>'+fin(a).toFixed(2)+'</span></div><div class="lab">Related log lines</div><pre>'+tok(hhmm(a.min+1)+'  '+a.src+'  baseline traffic from '+a.ip+'\n'+hhmm(a.min)+'  '+a.src+'  '+a.msg+'\n'+hhmm(a.min)+'  detector flagged template T-'+(20+a.id))+'</pre><div class="acts"><button class="btn pri" id="d1">Investigate</button><button class="btn" id="d2">AI root cause</button><button class="btn" id="d3">Respond</button></div>';
 $('#dx').onclick=function(){dOpen=false;drawDash()};$('#d1').onclick=function(){show(1)};$('#d2').onclick=function(){show(2)};$('#d3').onclick=function(){show(3)};
}
