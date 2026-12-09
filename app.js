/* DiaCare AI app logic. No build step, no dependencies. */
(function(){
"use strict";
const {T,LEARN,DIET,MOVE,LIFE}=window;
const TABS=[
  ["today",'<path d="M3 12h4l3-8 4 16 3-8h4"/>'],
  ["medicines",'<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="m9.5 8.5 5 7"/>'],
  ["learn",'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>'],
  ["ask",'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>'],
  ["progress",'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>']];
const PERIOD_ICON={morning:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  afternoon:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',
  evening:'<path d="M17 18a5 5 0 0 0-10 0M12 2v7M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1"/>',
  night:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'};
const ICON_OK='<path d="M20 6 9 17l-5-5"/>',ICON_NO='<path d="M18 6 6 18M6 6l12 12"/>';
const svg=(p,c="i")=>`<svg class="${c}" viewBox="0 0 24 24">${p}</svg>`;
const LOC={en:"en-IN",hi:"hi-IN",mr:"mr-IN"};

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const dk=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const hm=d=>pad(d.getHours())+":"+pad(d.getMinutes());
const stamp=()=>{const d=new Date();return dk(d)+" "+hm(d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};

/* ---------- state (saved on this device) ---------- */
const KEY="diacareAI.v1";
const fresh=()=>({lang:"en",pid:"",enrol:"",use:{days:{},ev:[]},sound:false,sampleMeds:true,meds:[
  {id:"m1",name:"Metformin",dose:"500 mg, 1 tablet",times:["08:00","20:00"],note:"After food",from:dk(addDays(new Date(),-1))},
  {id:"m2",name:"Glimepiride",dose:"1 mg, 1 tablet",times:["08:00"],note:"Before breakfast",from:dk(addDays(new Date(),-1))}],log:{},alerted:{}});
let S;
try{S=JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){S=fresh()}
S.alerted=S.alerted||{};S.log=S.log||{};S.use=S.use||{days:{},ev:[]};if(!LOC[S.lang])S.lang="en";
/* engagement log for the secondary outcomes (no chat text is stored) */
function track(type,detail){const d=new Date();S.use.days[dk(d)]=1;S.use.ev.push({at:stamp(),type,detail:detail==null?"":String(detail)});if(S.use.ev.length>3000)S.use.ev.shift();save()}
const daysBetween=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const t=(k,v)=>{let s=(T[S.lang]&&T[S.lang][k])??T.en[k]??k;if(v&&typeof s==="string")for(const x in v)s=s.replace("{"+x+"}",v[x]);return s};

/* ---------- schedule maths ---------- */
const slot=tm=>{const h=+tm.slice(0,2);return h>=5&&h<11?"morning":h>=11&&h<16?"afternoon":h>=16&&h<20?"evening":"night"};
const doseKey=(day,m,tm)=>day+"|"+m.id+"|"+tm;
function dosesOn(day){const out=[];for(const m of S.meds){if(m.from>day)continue;for(const tm of m.times)out.push({m,tm,k:doseKey(day,m,tm)})}return out.sort((a,b)=>a.tm.localeCompare(b.tm))}
function adherence(n){
  const now=new Date(),today=dk(now),nowT=hm(now);let due=0,ok=0;
  for(let i=0;i<n;i++){const day=dk(addDays(now,-i));for(const d of dosesOn(day)){if(day===today&&d.tm>nowT&&!S.log[d.k])continue;due++;if(S.log[d.k]?.s==="taken")ok++}}
  return due?Math.round(ok/due*100):null;
}
function adhSinceEnrol(){if(!S.enrol)return null;const n=daysBetween(S.enrol,dk(new Date()))+1;return n>0?adherence(Math.min(n,28)):null}
function streak(){let n=0;const now=new Date();for(let i=0;i<365;i++){const ds=dosesOn(dk(addDays(now,-i)));if(!ds.length)break;if(ds.every(d=>S.log[d.k]?.s==="taken"))n++;else if(i===0)continue;else break}return n}

/* ---------- navigation ---------- */
function currentView(){const v=location.hash.slice(1);return TABS.some(x=>x[0]===v)?v:"today"}
function show(){
  const v=currentView();
  document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.dataset.v===v));
  document.querySelectorAll(".tab").forEach(a=>{if(a.dataset.tab===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  if(v==="ask"){const c=$("#chat");c.scrollTop=c.scrollHeight}
  window.scrollTo(0,0);
}
function applyLang(){
  const root=document.documentElement;root.lang=S.lang;root.dir="ltr";
  $("#lang").value=S.lang;
  document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));
  $("#tabs").innerHTML=TABS.map(([id,ic])=>`<a class="tab" href="#${id}" data-tab="${id}">${svg(ic)}<span>${esc(t(id))}</span></a>`).join("");
  $("#askIn").placeholder=t("sugs")[0];
  if(lastDue)$("#toastText").textContent=t("time",{m:lastDue});
  renderAll();show();
}

/* ---------- views ---------- */
function renderToday(){
  const now=new Date(),day=dk(now),nowT=hm(now);
  $("#hiLine").textContent=S.pid?t("hiName",{n:S.pid}):t("hi");
  $("#dateLine").textContent=now.toLocaleDateString(LOC[S.lang],{weekday:"long",day:"numeric",month:"long"});
  if(S.enrol){const d=daysBetween(S.enrol,day)+1;$("#studyLine").textContent=d>28?t("studyDone"):d>=1?t("studyDay",{d}):""}else $("#studyLine").textContent="";
  const sw=$("#soundBtn");sw.setAttribute("aria-checked",String(!!S.sound));
  const ds=dosesOn(day),taken=ds.filter(d=>S.log[d.k]?.s==="taken").length;
  $("#ringNum").textContent=taken+"/"+ds.length;
  $("#ringArc").setAttribute("stroke-dasharray",(ds.length?taken/ds.length*100:0)+" 100");
  $("#doseCount").textContent=t("doseCount",{a:taken,b:ds.length});
  const nx=ds.find(d=>!S.log[d.k]&&d.tm>=nowT)||ds.find(d=>!S.log[d.k]);
  $("#nextDose").textContent=nx?nx.tm+"  "+nx.m.name:t("allDone");
  if(!ds.length){$("#timeline").innerHTML=`<div class="card empty" style="margin-top:16px"><p>${esc(t("empty"))}</p><a class="btn pri" href="#medicines" style="margin-top:12px">${esc(t("addFirst"))}</a></div>`;return}
  $("#timeline").innerHTML=["morning","afternoon","evening","night"].map(p=>{
    const list=ds.filter(d=>slot(d.tm)===p);if(!list.length)return"";
    return `<div class="period">${svg(PERIOD_ICON[p])}${esc(t(p))}</div><div class="card">${list.map(d=>{
      const st=S.log[d.k]?.s||"";
      const right=st?`<div style="display:grid;justify-items:end"><span class="state ${st}">${svg(st==="taken"?ICON_OK:ICON_NO)}${esc(t(st))}</span><button class="undo" data-undo="${esc(d.k)}">${esc(t("undo"))}</button></div>`
        :`<div class="acts"><button class="ic no" data-miss="${esc(d.k)}" aria-label="${esc(t("missed"))}" title="${esc(t("missed"))}">${svg(ICON_NO)}</button><button class="ic yes" data-take="${esc(d.k)}" aria-label="${esc(t("taken"))}" title="${esc(t("taken"))}">${svg(ICON_OK)}</button></div>`;
      return `<div class="dose"${st?` data-st="${st}"`:""}><span class="time">${esc(d.tm)}</span><div><div class="nm">${esc(d.m.name)}</div><div class="ds">${esc(d.m.dose)}${d.m.note?" · "+esc(d.m.note):""}</div></div>${right}</div>`}).join("")}</div>`}).join("");
}
function renderMeds(){
  $("#sampleNote").innerHTML=S.sampleMeds?`<div class="note" style="margin-bottom:12px">${svg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>')}<p>${esc(t("sample"))}</p></div>`:"";
  $("#medList").innerHTML=S.meds.length?S.meds.map(m=>`<div class="medrow"><span class="pill">${svg(TABS[1][1])}</span><div class="body"><div style="font-weight:600">${esc(m.name)}</div><div class="sm muted">${esc(m.dose)}${m.note?" · "+esc(m.note):""}</div><div>${m.times.map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div></div><button class="ic" data-rm="${esc(m.id)}" aria-label="${esc(t("remove"))}" title="${esc(t("remove"))}">${svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>')}</button></div>`).join("")
    :`<div class="empty">${esc(t("empty"))}</div>`;
}
let seg="lessons";
function renderLearn(){
  document.querySelectorAll("[data-seg]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.seg===seg)));
  $("#segLessons").hidden=seg!=="lessons";$("#segLife").hidden=seg!=="life";
  const open=[...document.querySelectorAll("details.lesson")].map(d=>d.open);
  $("#topics").innerHTML=LEARN.map((L,i)=>{const [h,ps]=L[S.lang];return `<details class="lesson${L.warn?" warn":""}"${open[i]?" open":""}><summary><span class="n">${L.warn?"!":i+1}</span><span>${esc(h)}</span>${svg('<path d="m6 9 6 6 6-6"/>',"i chev")}</summary><div class="lbody"><ul>${ps.map(p=>`<li>${esc(p)}</li>`).join("")}</ul><button class="btn" data-say="${i}">${svg('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>')}${esc(t("listen"))}</button></div></details>`}).join("");
  const F=LIFE[S.lang];
  $("#plateLegend").innerHTML=F.plate.map(([c,x])=>`<div><i style="background:${c==="#3a9d5d"?"#2f9e5b":c==="#c4614a"?"#d0654c":"#e0a43a"}"></i><span>${esc(x)}</span></div>`).join("");
  $("#plateTips").innerHTML=F.plateTips.map(x=>`<li>${esc(x)}</li>`).join("");
  $("#dayPlan").innerHTML=F.day.map(([a,b])=>`<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("");
  $("#moveList").innerHTML=F.move.map(x=>`<li>${esc(x)}</li>`).join("");
  const dn=t("days").split(",");
  $("#weekPlan").innerHTML=F.week.map((w,i)=>`<div><b>${esc(dn[i])}</b><span>${esc(w[0])}</span></div>`).join("");
}
function renderProgress(){
  const a7=adherence(7),a30=adhSinceEnrol();
  $("#p7").textContent=a7==null?"-":a7+"%";$("#p30").textContent=a30==null?"-":a30+"%";
  if(document.activeElement!==$("#enrol"))$("#enrol").value=S.enrol||"";
  const ev=S.use.ev,cnt=ty=>ev.filter(e=>ty.includes(e.type)).length;
  $("#usage").innerHTML=[["uDays",Object.keys(S.use.days).length],["uR",cnt(["dose_taken","dose_missed"])],["uL",cnt(["lesson_open"])],["uQ",cnt(["question"])]].map(([k,v])=>`<div><b>${v}</b><span>${esc(t(k))}</span></div>`).join("");$("#pStreak").textContent=streak();
  if(document.activeElement!==$("#pid"))$("#pid").value=S.pid;
  const now=new Date();let h="";
  for(let i=13;i>=0;i--){const d=addDays(now,-i),ds=dosesOn(dk(d));const tk=ds.filter(x=>S.log[x.k]?.s==="taken").length;const p=ds.length?Math.round(tk/ds.length*100):0;
    h+=`<div class="bar" title="${esc(dk(d))}: ${tk}/${ds.length}"><div class="col${p<80&&ds.length?" low":""}"><span style="height:${p}%"></span></div><small>${d.getDate()}</small></div>`}
  $("#bars").innerHTML=h;
}
function renderAll(){renderToday();renderMeds();renderLearn();renderProgress();
  if(!chatLog.length)chatLog=[{r:"b",x:t("greet")}];drawChat();
  $("#sugs").innerHTML=t("sugs").map(s=>`<button type="button" data-sug="${esc(s)}">${esc(s)}</button>`).join("");
  setMode();}

/* ---------- actions ---------- */
function mark(k,s){S.log[k]={s,at:stamp()};const tm=k.split("|")[2],[hh,mm]=tm.split(":").map(Number),now=new Date();track("dose_"+s,k+" delay_min="+Math.max(0,now.getHours()*60+now.getMinutes()-(hh*60+mm)));save();renderToday();renderProgress()}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.take)mark(b.dataset.take,"taken");
  else if(b.dataset.miss)mark(b.dataset.miss,"missed");
  else if(b.dataset.undo){delete S.log[b.dataset.undo];save();renderToday();renderProgress()}
  else if(b.dataset.rm){S.meds=S.meds.filter(m=>m.id!==b.dataset.rm);save();renderAll()}
  else if(b.dataset.say){const L=LEARN[+b.dataset.say],[h,ps]=L[S.lang];speak(h+". "+ps.join(" "));track("lesson_listen",L.id)}
  else if(b.dataset.sug)ask(b.dataset.sug);
  else if(b.dataset.seg){seg=b.dataset.seg;renderLearn()}
});
$("#lang").addEventListener("change",e=>{S.lang=e.target.value;save();chatLog=[];track("language",S.lang);applyLang()});
document.addEventListener("toggle",e=>{const d=e.target;if(d.matches&&d.matches("details.lesson")&&d.open){const i=[...document.querySelectorAll("details.lesson")].indexOf(d);if(LEARN[i])track("lesson_open",LEARN[i].id)}},true);
function speak(text){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=LOC[S.lang];u.rate=.9;speechSynthesis.speak(u)}catch(e){}}

const dlg=$("#addDlg");
const resetForm=()=>{$("#medForm").reset();$("#fTimes").innerHTML='<input class="input" type="time" value="08:00" required>'};
$("#openAdd").onclick=()=>{resetForm();try{dlg.showModal()}catch(e){dlg.setAttribute("open","")}setTimeout(()=>$("#fName").focus(),50)};
$("#closeAdd").onclick=()=>dlg.close();
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
$("#addTime").onclick=()=>{const i=document.createElement("input");i.type="time";i.value="20:00";i.className="input";$("#fTimes").append(i)};
$("#medForm").addEventListener("submit",e=>{e.preventDefault();
  const times=[...$("#fTimes").querySelectorAll("input")].map(i=>i.value).filter(Boolean);if(!times.length)return;
  if(S.sampleMeds){S.meds=[];S.sampleMeds=false}
  S.meds.push({id:"m"+Date.now(),name:$("#fName").value.trim(),dose:$("#fDose").value.trim(),times:[...new Set(times)].sort(),note:$("#fNote").value.trim(),from:dk(new Date())});
  save();dlg.close();renderAll();
});

/* ---------- reminders ---------- */
let actx=null,lastDue="",swReg=null;
function beep(){try{actx=actx||new AudioContext();[0,.35,.7].forEach(o=>{const g=actx.createGain(),os=actx.createOscillator();os.frequency.value=880;g.gain.setValueAtTime(.0001,actx.currentTime+o);g.gain.exponentialRampToValueAtTime(.25,actx.currentTime+o+.02);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+o+.28);os.connect(g).connect(actx.destination);os.start(actx.currentTime+o);os.stop(actx.currentTime+o+.3)})}catch(e){}}
$("#soundBtn").onclick=async()=>{
  S.sound=!S.sound;save();renderToday();
  if(S.sound){beep();try{if("Notification" in window&&Notification.permission==="default")await Notification.requestPermission()}catch(e){}}
};
$("#toastOk").onclick=()=>{$("#toast").classList.remove("on");lastDue=""};
function notify(text){
  try{if(!("Notification" in window)||Notification.permission!=="granted")return;
    if(swReg)swReg.showNotification(t("app"),{body:text,icon:"icon.svg",tag:"dose",renotify:true});
    else new Notification(t("app"),{body:text,icon:"icon.svg"})}catch(e){}
}
function checkDue(){
  const now=new Date(),day=dk(now),nowT=hm(now);
  const due=dosesOn(day).filter(d=>d.tm<=nowT&&!S.log[d.k]&&!S.alerted[d.k]);
  if(!due.length)return;
  due.forEach(d=>{S.alerted[d.k]=1;track("reminder_shown",d.k)});save();
  lastDue=due.map(d=>d.m.name+" ("+d.m.dose+")").join(", ");
  const msg=t("time",{m:lastDue});
  $("#toastText").textContent=msg;$("#toast").classList.add("on");
  if(S.sound){beep();speak(msg);notify(msg)}
  try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}
  renderToday();
}
setInterval(checkDue,20000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){checkDue();renderToday()}});

/* ---------- AI assistant ----------
   1. Inside Claude: uses the built-in "sample" capability.
   2. On Vercel: POST /api/chat (Gemini key kept on the server).
   3. Otherwise: answers from the lessons (offline). */
let sample=null,apiOn=false,chatLog=[],busy=false;
function setMode(){const on=!!(sample||apiOn);$("#aiMode").textContent=on?t("aiOn"):t("aiOff");$("#aiDot").classList.toggle("on",on)}
function drawChat(){const c=$("#chat");c.innerHTML=chatLog.map(m=>`<div class="msg ${m.r}${m.x==="..."?" typing":""}">${esc(m.x)}</div>`).join("");c.scrollTop=c.scrollHeight}
function offline(q){
  const s=q.toLowerCase();
  if(/\b(dose|mg|how much|increase|decrease)\b|कितनी|मात्रा|बढ़ा|घटा|کتنی|مقدار|بڑھا|گھٹا/.test(s))return t("doseQ");
  const hit=k=>k.some(w=>s.includes(w.toLowerCase()));
  for(const id of ["urgent","hypo","miss","why","foot","what"]){const L=LEARN.find(x=>x.id===id);if(hit(L.k)){const [h,ps]=L[S.lang];return h+"\n• "+ps.join("\n• ")}}
  const F=LIFE[S.lang];
  if(hit(DIET.k))return t("plateH")+"\n• "+F.plate.map(p=>p[1]).concat(F.plateTips).join("\n• ");
  if(hit(MOVE.k))return t("moveH")+"\n• "+F.move.join("\n• ");
  return t("noMatch");
}
const LANGNAME={en:"simple English",hi:"simple Hindi in Devanagari script",mr:"simple Marathi in Devanagari script"};
const RULES=lang=>`You are DiaCare AI, a friendly diabetes education assistant in a research study for adults with type 2 diabetes in India.
Rules:
- Reply ONLY in ${LANGNAME[lang]}, in 2 to 5 short sentences, plain words for someone with little schooling. No markdown.
- Give general education only: taking medicines regularly, missed doses (never double up), low sugar signs and first aid (15 g fast sugar, recheck after 15 minutes), healthy Indian food, walking and activity, foot care, sick-day basics.
- Never tell the patient to start, stop, change or adjust any medicine or dose, and never diagnose. For dose questions, say to ask their doctor or pharmacist.
- For emergency signs (unconscious, chest pain, severe breathlessness, one-sided weakness, confusion, low sugar not improving), tell them to call 108 or 112 now.
- If unsure, say so and suggest asking their doctor or the study investigator.`;
async function viaApi(q,hist){
  const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lang:S.lang,history:hist,question:q})});
  if(!r.ok)throw new Error("api "+r.status);
  const j=await r.json();if(!j.text)throw new Error("empty");return j.text;
}
async function ask(q){
  q=q.trim();if(!q||busy)return;busy=true;track("question",S.lang);
  const hist=chatLog.slice(-8).map(m=>({role:m.r==="u"?"user":"model",text:m.x}));
  chatLog.push({r:"u",x:q});const bot={r:"b",x:"..."};chatLog.push(bot);drawChat();
  try{
    if(sample){
      const p=RULES(S.lang)+`\nConversation so far:\n${hist.map(h=>(h.role==="user"?"Patient: ":"Assistant: ")+h.text).join("\n")}\nPatient: ${q}\nAssistant:`;
      const r=await sample(p,{cache:false,modelTier:"quick",onText:({text})=>{bot.x=text;drawChat()}});bot.x=(r.text||"").trim()||t("noMatch");
    }else if(apiOn)bot.x=await viaApi(q,hist);
    else bot.x=offline(q);
  }catch(err){if(err&&err.code==="not_granted")sample=null;bot.x=offline(q)}
  busy=false;drawChat();setMode();
}
$("#askForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#askIn").value;$("#askIn").value="";ask(v)});

/* ---------- research tools ---------- */
$("#pid").addEventListener("change",e=>{S.pid=e.target.value.trim();save();renderToday()});
$("#enrol").addEventListener("change",e=>{S.enrol=e.target.value;for(const m of S.meds)if(S.enrol&&m.from>S.enrol)m.from=S.enrol;save();renderAll()});
function useCsv(){const q=v=>/[",\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':v;return [["study_code","enrolment_date","recorded_at","event","detail"]].concat(S.use.ev.map(e=>[S.pid,S.enrol,e.at,e.type,e.detail])).map(r=>r.map(q).join(",")).join("\n")}
async function copyText(c){try{await navigator.clipboard.writeText(c);$("#resMsg").textContent=t("copied");$("#csvOut").hidden=true}catch(e){$("#resMsg").textContent=t("copyFail");$("#csvOut").hidden=false;$("#csvOut").value=c}}
$("#copyUse").onclick=()=>copyText(useCsv());
function csv(){
  const rows=[["study_code","date","scheduled_time","medicine","dose","status","recorded_at"]];
  const byId=Object.fromEntries(S.meds.map(m=>[m.id,m]));
  for(const k of Object.keys(S.log).sort()){const [day,id,tm]=k.split("|");const m=byId[id]||{name:id,dose:""};rows.push([S.pid,day,tm,m.name,m.dose,S.log[k].s,S.log[k].at])}
  return rows.map(r=>r.map(v=>/[",\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':v).join(",")).join("\n");
}
$("#copyCsv").onclick=()=>copyText(csv());
$("#demo").onclick=()=>{const now=new Date();S.enrol=dk(addDays(now,-13));if(!S.pid)S.pid="DEMO-01";for(const m of S.meds)m.from=S.enrol;
  for(let i=1;i<14;i++){const day=dk(addDays(now,-i));if(Math.random()<.85){S.use.days[day]=1;S.use.ev.push({at:day+" 08:05",type:"open",detail:"demo"});if(Math.random()<.3)S.use.ev.push({at:day+" 08:10",type:"lesson_open",detail:"demo"});if(Math.random()<.2)S.use.ev.push({at:day+" 21:00",type:"question",detail:"demo"})}}
  for(let i=1;i<14;i++){const day=dk(addDays(now,-i));for(const d of dosesOn(day)){if(S.log[d.k])continue;const s=Math.random()<.82?"taken":"missed";S.log[d.k]={s,at:day+" "+d.tm};S.use.ev.push({at:day+" "+d.tm,type:"dose_"+s,detail:"demo"})}}
  save();renderAll();$("#resMsg").textContent=t("demoDone")};
let armed=false;
$("#reset").onclick=()=>{if(!armed){armed=true;$("#resMsg").textContent=t("resetQ");setTimeout(()=>armed=false,5000);return}
  const lang=S.lang;S=fresh();S.lang=lang;save();armed=false;chatLog=[];applyLang();$("#resMsg").textContent=t("resetDone")};

/* ---------- start ---------- */
window.addEventListener("hashchange",show);
track("open","");applyLang();checkDue();
try{if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").then(r=>{swReg=r}).catch(()=>{})}catch(e){}
fetch("/api/chat").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.configured){apiOn=true;setMode()}}).catch(()=>{});
if(window.claude&&window.claude.use)window.claude.use("sample").then(s=>{if(s){sample=s;setMode()}}).catch(()=>{});
})();
