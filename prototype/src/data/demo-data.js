var $=function(s){return document.querySelector(s)},pg=0,SEV=['Critical','High','Medium','Low'],RK={Low:0,Medium:1,High:2,Critical:3},CV={Low:'--low',Medium:'--med',High:'--high',Critical:'--crit'};
var A=[
{id:1,min:1,src:'auth.log',sev:'Critical',ip:'[IP_1]',msg:'148 failed SSH logins for [USER_1] in 40 s',st:.91,tp:.84,f:.9,sv:.8},
{id:2,min:3,src:'Access.log',sev:'High',ip:'[IP_2]',msg:'Burst of 410 requests to /admin from one client',st:.78,tp:.62,f:.7,sv:.6},
{id:4,min:9,src:'auth.log',sev:'High',ip:'[IP_4]',msg:'Login success after 30 failures for [EMAIL_1]',st:.7,tp:.74,f:.6,sv:.8},
{id:5,min:12,src:'Access.log',sev:'Low',ip:'[IP_5]',msg:'Unusual user agent string on /login',st:.28,tp:.2,f:.2,sv:.2},
{id:7,min:2,src:'Access.log',sev:'Medium',ip:'[IP_15]',msg:'Directory scan: 62 distinct paths in 20 s',st:.52,tp:.48,f:.5,sv:.4},
{id:8,min:4,src:'auth.log',sev:'Low',ip:'[IP_16]',msg:'Password change outside business hours',st:.3,tp:.25,f:.2,sv:.3},
{id:9,min:7,src:'Access.log',sev:'High',ip:'[IP_17]',msg:'Repeated 401 responses on /api/token',st:.72,tp:.58,f:.7,sv:.5},
{id:11,min:11,src:'auth.log',sev:'Medium',ip:'[IP_19]',msg:'Login from new device for [USER_3]',st:.47,tp:.5,f:.3,sv:.4},
{id:12,min:14,src:'Access.log',sev:'Low',ip:'[IP_20]',msg:'Unusual HTTP method (TRACE)',st:.31,tp:.22,f:.2,sv:.3},
{id:14,min:19,src:'auth.log',sev:'Medium',ip:'[IP_22]',msg:'Sudo used by new account [USER_5]',st:.45,tp:.52,f:.4,sv:.5}];
A.sort(function(a,b){return a.min-b.min});
var LG=[
{m:0,s:'auth.log',x:'Failed password for [USER_1] from [IP_1]',a:1},
{m:0,s:'Access.log',x:'GET /health 200 from [IP_11]'},
{m:1,s:'Access.log',x:'POST /admin 403 from [IP_2]',a:2},
{m:2,s:'auth.log',x:'Failed password for [USER_1] from [IP_1]',a:1},
{m:2,s:'Access.log',x:'GET /index.html 200 from [IP_7]'},
{m:3,s:'auth.log',x:'Accepted publickey for [USER_4] from [IP_10]'},
{m:4,s:'auth.log',x:'Login success for [EMAIL_1] from [IP_4] after repeated failures',a:4},
{m:5,s:'Access.log',x:'GET /static/app.js 200 from [IP_7]'},
{m:6,s:'Access.log',x:'GET /api/token 401 from [IP_17]',a:9}];
var NORM=[['Access.log','GET /index.html 200 from [IP_7]'],['auth.log','Accepted publickey for [USER_4] from [IP_10]'],['Access.log','GET /static/logo.svg 200 from [IP_11]'],['auth.log','Accepted password for [USER_6] from [IP_8]']];
var REFS=[{id:'PB-12',t:'SSH brute-force playbook',x:'Repeated failed logins from one source in a short window indicate credential stuffing. Block the source temporarily and review the account.'},{id:'ATT-T1110',t:'MITRE ATT&amp;CK T1110 Brute Force',x:'Adversaries may guess passwords to gain access. Enforce a lockout policy and monitor authentication logs.'},{id:'PB-31',t:'Rate limiting runbook',x:'Apply short-lived firewall rules with automatic expiry and keep an allowlist of critical hosts.'}];
var next=15,sel=A[0],selL=LG[0],pending=[],dry=true,fsev='',lf=0,dOpen=false,hl=null,done={},xs={};
var blocks=[{ip:'[IP_9]',why:'SSH brute force',left:1260}],hist=[{t:'09:12',a:'Block [IP_9] for 30 min',r:'Executed'},{t:'09:02',a:'Block [IP_8] for 30 min',r:'Simulated'}];
