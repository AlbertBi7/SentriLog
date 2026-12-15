function tok(s){return s.replace(/\[[A-Z_0-9]+\]/g,function(m){return '<span class="tok">'+m+'</span>'})}
function sevB(s){return '<span class="sev '+s+'">'+s+'</span>'}
function hhmm(m){return new Date(Date.now()-m*60000).toTimeString().slice(0,5)}
function fin(a){return Math.max(a.st,a.tp)*.8+.1*a.f+.1*a.sv}
function byId(i){return A.filter(function(a){return a.id==i})[0]}
function pick(a,open){sel=a;if(open!==undefined)dOpen=open;render()}
function show(i){pg=i;document.querySelectorAll('.pg').forEach(function(p,k){p.classList.toggle('on',k==i)});$('#main').scrollTop=0;render()}
function toast(t){var e=$('#toast');e.textContent=t;e.style.display='block';setTimeout(function(){e.style.display='none'},2800)}
