$('#go').onclick=function(){$('#modal').classList.remove('on');run('Executed')};$('#no').onclick=function(){$('#modal').classList.remove('on')};
$('#mode').onclick=function(){dry=!dry;render()};
$('#theme').onclick=function(){var r=document.documentElement,d=r.dataset.theme?r.dataset.theme=='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.theme=d?'light':'dark'};
['q','fs','fsrc','ft'].forEach(function(i){$('#'+i).oninput=function(){if(i=='fs')fsev='';drawDash()}});
function render(){drawHdr();drawDash();drawInv();drawRca();drawResp()}
var pool=[['Access.log','High','[IP_12]','SQL-like payload in query string',.74,.6],['auth.log','Medium','[IP_13]','Unusual login hour for [USER_2]',.5,.55]];
setInterval(function(){var p=pool[next%pool.length];pending.unshift({id:next++,min:0,src:p[0],sev:p[1],ip:p[2],msg:p[3],st:p[4],tp:p[5],f:.5,sv:.6});toast('New '+p[1]+' alert from '+p[0]);drawHdr();if(pg==0)drawDash()},12000);
setInterval(function(){var n=NORM[Math.floor(Math.random()*NORM.length)];LG.forEach(function(l){l.m+=.1});LG.unshift({m:0,s:n[0],x:n[1]});if(LG.length>40)LG.pop();if(pg==1)drawInv()},4000);
setInterval(function(){blocks.forEach(function(b){if(b.left>0)b.left--});blocks=blocks.filter(function(b){return b.left>0});if(pg==3)drawBH()},1000);
render();
