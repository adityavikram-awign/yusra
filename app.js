/* DiaCare AI app logic. Plain JavaScript, no build step, no dependencies. */
(function(){
"use strict";
const {T,LEARN,DIET,MOVE,LIFE,KB}=window;

/* ---------- icons ---------- */
const I={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 medicines:'<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="m9.5 8.5 5 7"/>',
 health:'<path d="M12 2.7S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.7 12 2.7Z"/><path d="M8.5 15h1.8l1-2 1.4 4 1-2h1.8"/>',
 learn:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
 ask:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
 progress:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 about:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
 sos:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
 ok:'<path d="M20 6 9 17l-5-5"/>',no:'<path d="M18 6 6 18M6 6l12 12"/>',
 edit:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 speak:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
 cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
 bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
 chev:'<path d="m6 9 6 6 6-6"/>',
};
const PERIOD_ICON={morning:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 afternoon:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',
 evening:'<path d="M17 18a5 5 0 0 0-10 0M12 2v7M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1"/>',
 night:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'};
const svg=(p,c="i")=>`<svg class="${c}" viewBox="0 0 24 24">${p}</svg>`;
const TABS=["home","medicines","health","learn","ask"],EXTRA=["progress","settings","about"],VIEWS=TABS.concat(EXTRA,["sos"]);
const LOC={en:"en-IN",hi:"hi-IN",mr:"mr-IN",ur:"ur-IN"};
const TITLE={en:"Effectiveness of a Multilingual AI-Based Medication Reminder and Educational Intervention on Medication Adherence Among Patients with Type 2 Diabetes Mellitus",
 hi:"टाइप 2 मधुमेह के रोगियों में दवा नियमितता पर बहुभाषी AI-आधारित दवा अनुस्मारक एवं शैक्षिक हस्तक्षेप की प्रभावशीलता",
 mr:"टाइप 2 मधुमेह रुग्णांमध्ये औषधोपचार नियमिततेवर बहुभाषिक AI-आधारित औषध स्मरण व शैक्षणिक हस्तक्षेपाची परिणामकारकता",
 ur:"ٹائپ 2 ذیابیطس کے مریضوں میں دوا کی پابندی پر کثیر لسانی AI پر مبنی دوا یاد دہانی اور تعلیمی مداخلت کی تاثیر"};

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const dk=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const hm=d=>pad(d.getHours())+":"+pad(d.getMinutes());
const stamp=()=>{const d=new Date();return dk(d)+" "+hm(d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const daysBetween=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);
const mins=tm=>{const [h,m]=tm.split(":").map(Number);return h*60+m};

/* ---------- state (saved on this phone only) ---------- */
const KEY="diacareAI.v1";
const fresh=()=>({lang:"en",pid:"",enrol:"",name:"",ec:{name:"",phone:""},onboarded:false,ts:"n",rate:.9,sound:false,voiceRem:true,autoRead:false,
 use:{days:{},ev:[]},sampleMeds:true,sugar:[],habits:{},appt:null,snooze:{},log:{},alerted:{},
 meds:[{id:"m1",name:"Metformin",dose:"500 mg, 1 tablet",times:["08:00","20:00"],note:"",food:"after",stock:24,from:dk(addDays(new Date(),-1))},
       {id:"m2",name:"Glimepiride",dose:"1 mg, 1 tablet",times:["08:00"],note:"",food:"before",stock:9,from:dk(addDays(new Date(),-1))}]});
let S;
try{S=JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){S=fresh()}
S=Object.assign(fresh(),S);S.ec=Object.assign({name:"",phone:""},S.ec||{});S.use=S.use||{days:{},ev:[]};
if(!LOC[S.lang])S.lang="en";
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const t=(k,v)=>{let s=(T[S.lang]&&T[S.lang][k])??T.en[k]??k;if(v&&typeof s==="string")for(const x in v)s=s.split("{"+x+"}").join(v[x]);return s};
function track(type,detail){const d=new Date();S.use.days[dk(d)]=1;S.use.ev.push({at:stamp(),type,detail:detail==null?"":String(detail)});if(S.use.ev.length>4000)S.use.ev.shift();save()}

/* ---------- schedule maths ---------- */
const slot=tm=>{const h=+tm.slice(0,2);return h>=5&&h<11?"morning":h>=11&&h<16?"afternoon":h>=16&&h<20?"evening":"night"};
const doseKey=(day,m,tm)=>day+"|"+m.id+"|"+tm;
function dosesOn(day){const out=[];for(const m of S.meds){if(m.from>day)continue;for(const tm of m.times)out.push({m,tm,k:doseKey(day,m,tm)})}return out.sort((a,b)=>a.tm.localeCompare(b.tm))}
function adherence(n){const now=new Date(),today=dk(now),nowT=hm(now);let due=0,ok=0;
  for(let i=0;i<n;i++){const day=dk(addDays(now,-i));for(const d of dosesOn(day)){if(day===today&&d.tm>nowT&&!S.log[d.k])continue;due++;if(S.log[d.k]?.s==="taken")ok++}}
  return due?Math.round(ok/due*100):null}
function adhSinceEnrol(){if(!S.enrol)return null;const n=daysBetween(S.enrol,dk(new Date()))+1;return n>0?adherence(Math.min(n,28)):null}
function streak(){let n=0;const now=new Date();for(let i=0;i<365;i++){const ds=dosesOn(dk(addDays(now,-i)));if(!ds.length)break;if(ds.every(d=>S.log[d.k]?.s==="taken"))n++;else if(i===0)continue;else break}return n}
const daysLeft=m=>(m.stock==null||m.stock==="")?null:Math.floor(Number(m.stock)/Math.max(1,m.times.length));
const foodLabel=f=>({before:t("foodBefore"),after:t("foodAfter"),with:t("foodWith"),any:t("foodAny")}[f]||"");
const medSub=m=>[m.dose,foodLabel(m.food),m.note].filter(Boolean).map(esc).join(" · ");
function rel(ms){const h=Math.floor(ms/36e5),m=Math.max(1,Math.round((ms%36e5)/6e4));return h?t("hm",{h,m}):t("mOnly",{m})}
function whenDay(date){const d=daysBetween(dk(new Date()),date);return d===0?t("today2"):d===1?t("tomorrow"):t("inDays",{d})}

/* ---------- speech ---------- */
let voices=[];
const loadVoices=()=>{try{voices=speechSynthesis.getVoices()}catch(e){}};
try{loadVoices();speechSynthesis.onvoiceschanged=()=>{loadVoices();renderSettings()}}catch(e){}
const hasVoice=l=>voices.some(v=>v.lang&&v.lang.toLowerCase().startsWith(l));
function speak(text){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=LOC[S.lang];u.rate=S.rate;
  const v=voices.find(v=>v.lang&&v.lang.replace("_","-").toLowerCase()===LOC[S.lang].toLowerCase())||voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith(S.lang));if(v)u.voice=v;
  speechSynthesis.speak(u);track("tts",S.lang)}catch(e){}}

/* ---------- navigation ---------- */
const curView=()=>{const v=location.hash.slice(1);return VIEWS.includes(v)?v:"home"};
function show(){const v=curView();
  document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.dataset.v===v));
  document.querySelectorAll(".tab").forEach(a=>{if(a.dataset.tab===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  if(v==="ask"){const c=$("#chat");c.scrollTop=c.scrollHeight}
  if(v==="health")drawChart();
  if(v==="sos")track("sos_view","");
  window.scrollTo(0,0)}
function applyLang(){
  const root=document.documentElement;root.lang=S.lang;root.dir=S.lang==="ur"?"rtl":"ltr";root.dataset.ts=S.ts;
  $("#lang").value=S.lang;
  document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));
  $("#tabs").innerHTML=TABS.map(id=>`<a class="tab" href="#${id}" data-tab="${id}">${svg(I[id])}<span>${esc(t(id))}</span></a>`).join("")
    +EXTRA.map((id,i)=>`<a class="tab x${i?"":" first"}" href="#${id}" data-tab="${id}">${svg(I[id])}<span>${esc(t(id==="about"?"aboutH":id))}</span></a>`).join("");
  $("#menuList").innerHTML=EXTRA.concat(["sos"]).map(id=>`<a class="medrow" href="#${id}" data-close style="text-decoration:none;color:inherit;align-items:center"><span class="pill">${svg(I[id])}</span><span class="body" style="font-weight:600">${esc(t(id==="about"?"aboutH":id==="sos"?"qSos":id))}</span>${svg('<path d="m9 18 6-6-6-6"/>')}</a>`).join("");
  $("#askIn").placeholder=t("sugs")[0];
  $("#aboutTitle").textContent=TITLE[S.lang];
  if(lastDue.length)$("#toastText").textContent=t("time",{m:dueNames(lastDue)});
  renderAll();show()}

/* ---------- home ---------- */
function nextDose(){const now=new Date(),day=dk(now),nowT=hm(now);const ds=dosesOn(day).filter(d=>!S.log[d.k]);
  return ds.find(d=>d.tm<=nowT)||ds.find(d=>d.tm>nowT)||null}
function renderHome(){
  const now=new Date(),day=dk(now),h=now.getHours();
  $("#hGreet").textContent=t(h<12?"gm":h<17?"ga":"ge");
  $("#hName").textContent=S.name||"DiaCare AI";
  $("#hDate").textContent=now.toLocaleDateString(LOC[S.lang],{weekday:"long",day:"numeric",month:"long"});
  const st=$("#hStudy");if(S.enrol){const d=daysBetween(S.enrol,day)+1;st.hidden=!(d>=1);st.textContent=d>28?t("studyDone"):t("studyDay",{d})}else st.hidden=true;
  const ds=dosesOn(day),taken=ds.filter(d=>S.log[d.k]?.s==="taken").length;
  $("#ringNum").textContent=taken+"/"+ds.length;$("#ringArc").setAttribute("stroke-dasharray",(ds.length?taken/ds.length*100:0)+" 100");
  const nx=nextDose(),btn=$("#nxTake");
  if(nx){$("#nxName").textContent=nx.tm+"  "+nx.m.name;const diff=mins(nx.tm)-(h*60+now.getMinutes());
    $("#nxWhen").textContent=diff<=0?t("nowDue"):t("nextIn",{t:rel(diff*6e4)});btn.hidden=diff>30;btn.dataset.take=nx.k}
  else{$("#nxName").textContent=t("allDone");$("#nxWhen").textContent=t("doseCount",{a:taken,b:ds.length});btn.hidden=true}
  // alerts
  const al=[];
  for(const m of S.meds){const d=daysLeft(m);if(d!=null&&d<=7)al.push(["warn",I.medicines,t("refillAlert",{m:m.name,d})])}
  if(S.appt&&S.appt.date){const d=daysBetween(dk(now),S.appt.date);if(d>=0&&d<=7)al.push(["info",I.cal,t("apptAlert",{w:whenDay(S.appt.date)})+(S.appt.note?" · "+S.appt.note:"")])}
  const last=S.sugar[S.sugar.length-1];if(last&&last.v<70&&(now-new Date(last.at.replace(" ","T")))<864e5)al.push(["bad",I.sos,t("lowAlert")]);
  $("#alerts").innerHTML=al.map(([c,ic,x])=>`<div class="alert ${c}">${svg(ic)}<span>${esc(x)}</span></div>`).join("");
  renderTimeline(ds);
  // tip of the day
  const pool=KB.filter(k=>!["greet","thanks","about","emergency"].includes(k.id)),tip=pool[Math.floor((now-new Date(now.getFullYear(),0,0))/864e5)%pool.length];
  $("#tipT").textContent=tip.t[S.lang];const a=tip.a[S.lang];$("#tipA").textContent=a;$("#tipMore").dataset.say2=a;
}
function doseRow(d){const st=S.log[d.k]?.s||"";
  const right=st?`<div style="display:grid;justify-items:end"><span class="state ${st}">${svg(st==="taken"?I.ok:I.no)}${esc(t(st))}</span><button class="undo" data-undo="${esc(d.k)}">${esc(t("undo"))}</button></div>`
   :`<div class="acts"><button class="ic no" data-miss="${esc(d.k)}" aria-label="${esc(t("missed"))}" title="${esc(t("missed"))}">${svg(I.no)}</button><button class="ic yes" data-take="${esc(d.k)}" aria-label="${esc(t("taken"))}" title="${esc(t("taken"))}">${svg(I.ok)}</button></div>`;
  return `<div class="dose"${st?` data-st="${st}"`:""}><span class="time">${esc(d.tm)}</span><div><div class="nm">${esc(d.m.name)}</div><div class="ds">${medSub(d.m)}</div></div>${right}</div>`}
function renderTimeline(ds){
  if(!ds.length){$("#timeline").innerHTML=`<div class="card empty"><p>${esc(t("empty"))}</p><a class="btn pri" href="#medicines" style="margin-top:12px">${esc(t("addFirst"))}</a></div>`;return}
  $("#timeline").innerHTML=["morning","afternoon","evening","night"].map(p=>{const list=ds.filter(d=>slot(d.tm)===p);if(!list.length)return"";
    return `<div class="period">${svg(PERIOD_ICON[p])}${esc(t(p))}</div><div class="card">${list.map(doseRow).join("")}</div>`}).join("")}

/* ---------- medicines ---------- */
let refillId=null;
function renderMeds(){
  $("#sampleNote").innerHTML=S.sampleMeds?`<div class="note" style="margin-bottom:12px">${svg(I.info)}<p>${esc(t("sample"))}</p></div>`:"";
  $("#medList").innerHTML=S.meds.length?S.meds.map(m=>{const d=daysLeft(m);
    const stock=d==null?"":`<span class="chip ${d<=7?"warn":"ok"}">${esc(t("daysLeft",{d}))}</span>`;
    const rf=refillId===m.id?`<form class="times" data-refill="${esc(m.id)}" style="margin-top:8px"><input class="input" type="number" min="1" inputmode="numeric" placeholder="${esc(t("refillQ"))}" required style="min-width:140px"><button class="btn pri">${esc(t("ok2"))}</button></form>`:"";
    return `<div class="medrow"><span class="pill">${svg(I.medicines)}</span><div class="body"><div style="font-weight:700">${esc(m.name)}</div><div class="sm muted">${medSub(m)}</div><div>${m.times.map(x=>`<span class="chip">${esc(x)}</span>`).join("")}${stock}</div>${rf}</div>
    <div class="acts"><button class="ic" data-refillopen="${esc(m.id)}" aria-label="${esc(t("refillDone"))}" title="${esc(t("refillDone"))}">${svg(I.plus)}</button><button class="ic" data-edit="${esc(m.id)}" aria-label="${esc(t("edit"))}" title="${esc(t("edit"))}">${svg(I.edit)}</button><button class="ic" data-rm="${esc(m.id)}" aria-label="${esc(t("remove"))}" title="${esc(t("remove"))}">${svg(I.trash)}</button></div></div>`}).join("")
    :`<div class="empty">${esc(t("empty"))}</div>`;
  $("#calRow").innerHTML=S.meds.flatMap(m=>m.times.map(tm=>`<a class="btn" target="_blank" rel="noopener" href="${esc(gcalLink(m,tm))}" data-cal="g">${svg(I.cal)}${esc(tm)} ${esc(m.name)}</a>`)).join("")
    +(S.meds.length?`<button class="btn" id="icsBtn">${svg(I.dl)}${esc(t("calIcs"))}</button>`:"");
}
function gcalLink(m,tm){const d=dk(new Date()).replace(/-/g,""),hh=tm.replace(":",""),end=(()=>{const x=mins(tm)+10;return pad(Math.floor(x/60)%24)+pad(x%60)})();
  const p=new URLSearchParams({action:"TEMPLATE",text:"💊 "+m.name+" "+m.dose,details:"DiaCare AI: "+[foodLabel(m.food),m.note].filter(Boolean).join(", "),dates:`${d}T${hh}00/${d}T${end}00`,ctz:Intl.DateTimeFormat().resolvedOptions().timeZone||"Asia/Kolkata",recur:"RRULE:FREQ=DAILY"});
  return "https://calendar.google.com/calendar/render?"+p.toString()}
function icsText(){const d=dk(new Date()).replace(/-/g,""),now=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const ev=S.meds.flatMap(m=>m.times.map(tm=>["BEGIN:VEVENT","UID:"+m.id+"-"+tm.replace(":","")+"@diacare-ai","DTSTAMP:"+now,"DTSTART:"+d+"T"+tm.replace(":","")+"00","DURATION:PT10M","RRULE:FREQ=DAILY",
    "SUMMARY:"+(m.name+" "+m.dose).replace(/[,;]/g,"\\$&"),"DESCRIPTION:DiaCare AI medicine reminder","BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+m.name.replace(/[,;]/g,"\\$&"),"TRIGGER:PT0M","END:VALARM","END:VEVENT"].join("\r\n")));
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//DiaCare AI//EN","CALSCALE:GREGORIAN"].concat(ev,["END:VCALENDAR"]).join("\r\n")}
function download(name,text,type){try{const b=new Blob([text],{type}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}catch(e){}}

/* add / edit medicine */
const dlg=$("#addDlg");let editId=null,food="after";
function openMed(m){editId=m?m.id:null;$("#medForm").reset();
  $("#addTitle").textContent=m?t("edit")+": "+m.name:t("addMedH");$("#fSave").textContent=m?t("saveChanges"):t("add");
  $("#fName").value=m?m.name:"";$("#fDose").value=m?m.dose:"";$("#fNote").value=m?m.note||"":"";$("#fStock").value=m&&m.stock!=null?m.stock:"";
  $("#fTimes").innerHTML=(m?m.times:["08:00"]).map(x=>`<input class="input" type="time" value="${esc(x)}">`).join("");
  food=m?m.food||"any":"after";renderFood();
  try{dlg.showModal()}catch(e){dlg.setAttribute("open","")}}
function renderFood(){$("#fFood").innerHTML=["before","after","with","any"].map(f=>`<button type="button" data-food="${f}" aria-pressed="${f===food}">${esc(foodLabel(f))}</button>`).join("")}
$("#openAdd").onclick=()=>openMed(null);
$("#addTime").onclick=()=>{const i=document.createElement("input");i.type="time";i.value="20:00";i.className="input";$("#fTimes").append(i)};
$("#medForm").addEventListener("submit",e=>{e.preventDefault();
  const times=[...new Set([...$("#fTimes").querySelectorAll("input")].map(i=>i.value).filter(Boolean))].sort();if(!times.length)return;
  const stock=$("#fStock").value===""?null:Math.max(0,parseInt($("#fStock").value,10)||0);
  const data={name:$("#fName").value.trim(),dose:$("#fDose").value.trim(),times,note:$("#fNote").value.trim(),food,stock};
  if(editId){Object.assign(S.meds.find(m=>m.id===editId),data)}
  else{if(S.sampleMeds){S.meds=[];S.sampleMeds=false}S.meds.push(Object.assign({id:"m"+Date.now(),from:S.enrol&&S.enrol<dk(new Date())?S.enrol:dk(new Date())},data))}
  S.sampleMeds=S.sampleMeds&&!editId;save();dlg.close();renderAll()});

/* ---------- health ---------- */
const STYPES=["tFasting","tBefore","tAfter","tBed","tRandom"];
const sStatus=v=>v<70?"low":v<=180?"ok":v<=300?"high":"vhigh";
const sLabel=s=>t({low:"sLow",ok:"sOk",high:"sHigh",vhigh:"sVhigh"}[s]);
function renderHealth(){
  const sel=$("#sType"),cur=sel.value;sel.innerHTML=STYPES.map(k=>`<option value="${k}">${esc(t(k))}</option>`).join("");if(cur)sel.value=cur;
  const R=S.sugar,last=R[R.length-1];
  $("#sLast").innerHTML=last?`${esc(last.v)} <span class="badge b-${sStatus(last.v)}" style="vertical-align:middle">${esc(sLabel(sStatus(last.v)))}</span>`:"-";
  const wk=R.filter(r=>daysBetween(r.at.slice(0,10),dk(new Date()))<7);$("#sAvg").textContent=wk.length?Math.round(wk.reduce((a,r)=>a+r.v,0)/wk.length):"-";
  $("#sN").textContent=R.length;
  $("#sList").innerHTML=R.length?R.slice(-10).reverse().map((r,i)=>{const idx=R.length-1-i,s=sStatus(r.v);
    return `<div class="rl"><div><b>${esc(r.v)}</b> <span class="xs muted">mg/dL</span><div class="xs muted">${esc(r.at)} · ${esc(t(r.type))}</div></div><span class="badge b-${s}">${esc(sLabel(s))}</span><button class="xbtn" data-sdel="${idx}" aria-label="${esc(t("delete"))}">${svg(I.trash)}</button></div>`}).join("")
    :`<p class="sm muted">${esc(t("noReadings"))}</p>`;
  const today=dk(new Date()),H=S.habits[today]||{};
  $("#habits").innerHTML=["h1","h2","h3","h4"].map(k=>`<button class="habit" data-habit="${k}" aria-pressed="${!!H[k]}"><span class="bx">${svg(I.ok)}</span>${esc(t(k))}</button>`).join("");
  $("#apptView").textContent=S.appt&&S.appt.date?t("apptAlert",{w:whenDay(S.appt.date)})+" ("+new Date(S.appt.date+"T12:00").toLocaleDateString(LOC[S.lang],{day:"numeric",month:"long"})+")"+(S.appt.note?" · "+S.appt.note:""):t("apptNone");
  if(S.appt&&document.activeElement!==$("#aDate")){$("#aDate").value=S.appt.date||"";$("#aNote").value=S.appt.note||""}
  drawChart()}
let ro;
function drawChart(){const fig=$("#sFig"),s=$("#sChart");if(!fig||!s.isConnected)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const R=S.sugar.slice(-20);if(!R.length){s.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="var(--mute)" font-size="13">${esc(t("noReadings"))}</text>`;return}
  const pl=34,pr=10,pt=10,pb=22,max=Math.max(250,...R.map(r=>r.v))+20,min=40;
  const x=i=>pl+(R.length===1?(W-pl-pr)/2:i*(W-pl-pr)/(R.length-1)),y=v=>pt+(1-(v-min)/(max-min))*(H-pt-pb);
  const col=v=>({low:"var(--bad)",ok:"var(--ok)",high:"var(--warn)",vhigh:"var(--bad)"}[sStatus(v)]);
  let g=`<rect x="${pl}" y="${y(180)}" width="${W-pl-pr}" height="${y(70)-y(180)}" fill="var(--ok-soft)"/>`;
  for(const v of [70,180,300].filter(v=>v<max))g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mute)">${v}</text>`;
  g+=`<polyline fill="none" stroke="var(--pri)" stroke-width="2" points="${R.map((r,i)=>x(i)+","+y(r.v)).join(" ")}"/>`;
  g+=R.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r.v)}" r="4.5" fill="${col(r.v)}" stroke="var(--card)" stroke-width="2"><title>${esc(r.at)}: ${esc(r.v)}</title></circle>`).join("");
  if(W>420){g+=`<text x="${pl}" y="${H-4}" font-size="11" fill="var(--mute)">${esc(R[0].at.slice(5,10))}</text><text x="${W-pr}" y="${H-4}" font-size="11" text-anchor="end" fill="var(--mute)">${esc(R[R.length-1].at.slice(5,10))}</text>`}
  s.innerHTML=g}
try{ro=new ResizeObserver(drawChart);ro.observe($("#sFig"))}catch(e){}
$("#sugarForm").addEventListener("submit",e=>{e.preventDefault();const v=parseInt($("#sVal").value,10);if(!(v>=20&&v<=600))return;
  const type=$("#sType").value;S.sugar.push({at:stamp(),v,type});if(S.sugar.length>500)S.sugar.shift();track("sugar_log",type);save();$("#sVal").value="";
  const s=sStatus(v),msg=s==="low"?t("sLowMsg"):s==="vhigh"?t("sVhighMsg"):"";
  $("#sugarMsg").innerHTML=msg?`<div class="alert bad">${svg(I.sos)}<span>${esc(msg)}</span></div>`:`<div class="alert info">${svg(I.ok)}<span>${esc(v+" mg/dL · "+sLabel(s))}</span></div>`;
  if(msg&&S.voiceRem)speak(msg);renderHealth();renderHome()});
$("#apptForm").addEventListener("submit",e=>{e.preventDefault();S.appt={date:$("#aDate").value,note:$("#aNote").value.trim()};save();track("appointment","");renderHealth();renderHome()});

/* ---------- learn ---------- */
let seg="lessons";
function renderLearn(){
  document.querySelectorAll("[data-seg]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.seg===seg)));
  $("#segLessons").hidden=seg!=="lessons";$("#segLife").hidden=seg!=="life";
  const open=[...document.querySelectorAll("details.lesson")].map(d=>d.open);
  $("#topics").innerHTML=LEARN.map((L,i)=>{const [h,ps]=L[S.lang];return `<details class="lesson${L.warn?" warn":""}"${open[i]?" open":""}><summary><span class="n">${L.warn?"!":i+1}</span><span>${esc(h)}</span>${svg(I.chev,"i chev")}</summary><div class="lbody"><ul>${ps.map(p=>`<li>${esc(p)}</li>`).join("")}</ul><button class="btn" data-say="${i}">${svg(I.speak)}${esc(t("listen"))}</button></div></details>`}).join("");
  const F=LIFE[S.lang],C={"#3a9d5d":"#2f9e5b","#c4614a":"#d0654c","#d9a441":"#e0a43a"};
  $("#plateLegend").innerHTML=F.plate.map(([c,x])=>`<div><i style="background:${C[c]||c}"></i><span>${esc(x)}</span></div>`).join("");
  $("#plateTips").innerHTML=F.plateTips.map(x=>`<li>${esc(x)}</li>`).join("");
  $("#dayPlan").innerHTML=F.day.map(([a,b])=>`<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("");
  $("#moveList").innerHTML=F.move.map(x=>`<li>${esc(x)}</li>`).join("");
  const dn=t("days").split(",");$("#weekPlan").innerHTML=F.week.map((w,i)=>`<div><b>${esc(dn[i])}</b><span>${esc(w[0])}</span></div>`).join("")}

/* ---------- SOS ---------- */
function renderSOS(){
  $("#ecCall").innerHTML=S.ec.phone?`<a class="callbig alt" href="tel:${esc(S.ec.phone.replace(/[^\d+]/g,""))}">${svg(I.bell)}<span>${esc(t("callC",{n:S.ec.name||S.ec.phone}))}<small dir="ltr">${esc(S.ec.phone)}</small></span></a>`
    :`<p class="xs" style="margin-top:10px;opacity:.9"><a href="#settings" style="color:#fff">${esc(t("noContact"))}</a></p>`;
  const L=LEARN.find(x=>x.id==="hypo"),[h,ps]=L[S.lang];
  $("#sosHypo").innerHTML=`<h2 style="margin-bottom:6px">${esc(h)}</h2><ul class="list">${ps.map(p=>`<li>${esc(p)}</li>`).join("")}</ul><button class="btn" data-say="${LEARN.indexOf(L)}" style="margin-top:8px">${svg(I.speak)}${esc(t("listen"))}</button>`}

/* ---------- progress / research ---------- */
function renderProgress(){
  const a7=adherence(7),a30=adhSinceEnrol();
  $("#p7").textContent=a7==null?"-":a7+"%";$("#p30").textContent=a30==null?"-":a30+"%";$("#pStreak").textContent=streak();
  if(document.activeElement!==$("#pid"))$("#pid").value=S.pid;if(document.activeElement!==$("#enrol"))$("#enrol").value=S.enrol||"";
  const ev=S.use.ev,cnt=ty=>ev.filter(e=>ty.includes(e.type)).length;
  $("#usage").innerHTML=[["uDays",Object.keys(S.use.days).length],["uR",cnt(["dose_taken","dose_missed"])],["uL",cnt(["lesson_open"])],["uQ",cnt(["question"])]].map(([k,v])=>`<div><b>${v}</b><span>${esc(t(k))}</span></div>`).join("");
  const now=new Date();let h="";
  for(let i=13;i>=0;i--){const d=addDays(now,-i),ds=dosesOn(dk(d));const tk=ds.filter(x=>S.log[x.k]?.s==="taken").length;const p=ds.length?Math.round(tk/ds.length*100):0;
    h+=`<div class="bar" title="${esc(dk(d))}: ${tk}/${ds.length}"><div class="col${p<80&&ds.length?" low":""}"><span style="height:${p}%"></span></div><small>${d.getDate()}</small></div>`}
  $("#bars").innerHTML=h}

/* ---------- settings ---------- */
let deferredInstall=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;renderSettings()});
window.addEventListener("appinstalled",()=>{deferredInstall=null;track("installed","");renderSettings()});
const standalone=()=>{try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone}catch(e){return false}};
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
function notifState(){if(!("Notification" in window))return "none";return Notification.permission}
function renderSettings(){
  $("#tsChips").innerHTML=[["n","tsN"],["l","tsL"],["xl","tsXL"]].map(([v,k])=>`<button data-ts="${v}" aria-pressed="${S.ts===v}">${esc(t(k))}</button>`).join("");
  $("#rateChips").innerHTML=[[.75,"slow"],[.9,"normalS"]].map(([v,k])=>`<button data-rate="${v}" aria-pressed="${S.rate===v}">${esc(t(k))}</button>`).join("");
  $("#soundBtn").setAttribute("aria-checked",String(!!S.sound));$("#voiceRem").setAttribute("aria-checked",String(!!S.voiceRem));
  for(const id of ["#autoRead","#autoRead2"])$(id).setAttribute("aria-checked",String(!!S.autoRead));
  const ns=notifState(),b=$("#notifBtn");
  $("#notifState").innerHTML=`<span class="status ${ns==="granted"?"on":"off"}">${esc(t(ns==="granted"?"notifOn":"notifOff"))}</span>`;
  $("#notifHelp").textContent=ns==="denied"?t("notifBlocked"):ns==="none"?t("notifNo"):"";
  b.textContent=ns==="granted"?t("notifTest"):t("notifAsk");b.hidden=ns==="denied"||ns==="none";
  $("#voiceInfo").textContent=voices.length&&!hasVoice(S.lang)?t("voiceNone"):"";
  const ib=$("#installBtn");
  if(standalone()){$("#installTxt").textContent=t("installDone");ib.hidden=true}
  else if(deferredInstall){$("#installTxt").textContent=t("installHint");ib.hidden=false}
  else{$("#installTxt").textContent=isIOS?t("installIos"):t("installHint")+" "+t("installMenu");ib.hidden=true}
  if(document.activeElement?.closest?.("#profForm")==null){$("#myName").value=S.name;$("#ecName").value=S.ec.name;$("#ecPhone").value=S.ec.phone}}
async function askNotif(){try{if("Notification" in window&&Notification.permission==="default"){await Notification.requestPermission()}}catch(e){}renderSettings()}
$("#notifBtn").onclick=async()=>{if(notifState()==="granted"){notify(t("voiceTest"));return}await askNotif();if(notifState()==="granted"){S.sound=true;save();renderSettings()}};
$("#installBtn").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();try{await deferredInstall.userChoice}catch(e){}deferredInstall=null;renderSettings()};
$("#testVoice").onclick=()=>speak(t("voiceTest"));
$("#profForm").addEventListener("submit",e=>{e.preventDefault();S.name=$("#myName").value.trim();S.ec={name:$("#ecName").value.trim(),phone:$("#ecPhone").value.trim()};save();
  $("#profMsg").textContent=t("saved");setTimeout(()=>$("#profMsg").textContent="",2000);renderHome();renderSOS()});
$("#soundBtn").onclick=async()=>{S.sound=!S.sound;save();if(S.sound){beep();await askNotif()}renderSettings()};
$("#voiceRem").onclick=()=>{S.voiceRem=!S.voiceRem;save();renderSettings()};
for(const id of ["#autoRead","#autoRead2"])$(id).onclick=()=>{S.autoRead=!S.autoRead;save();renderSettings()};
$("#lang").addEventListener("change",e=>{S.lang=e.target.value;save();chatLog=[];track("language",S.lang);applyLang()});

/* ---------- about ---------- */
$("#copyNum").onclick=async e=>{try{await navigator.clipboard.writeText("+919028445247");e.target.textContent=t("copiedNum")}catch(x){}};

/* ---------- global clicks ---------- */
function mark(k,s){const prev=S.log[k]?.s;S.log[k]={s,at:stamp()};const [,id,tm]=k.split("|"),m=S.meds.find(x=>x.id===id);
  if(m&&m.stock!=null&&s==="taken"&&prev!=="taken")m.stock=Math.max(0,m.stock-1);
  const now=new Date();track("dose_"+s,k+" delay_min="+Math.max(0,now.getHours()*60+now.getMinutes()-mins(tm)));save();renderAll()}
function unmark(k){const [,id]=k.split("|"),m=S.meds.find(x=>x.id===id);if(m&&m.stock!=null&&S.log[k]?.s==="taken")m.stock++;delete S.log[k];save();renderAll()}
document.addEventListener("click",e=>{
  const c=e.target.closest("[data-close]");if(c){const d=c.closest("dialog");if(d)d.close()}
  const b=e.target.closest("button,a");if(!b)return;const D=b.dataset;
  if(D.take)mark(D.take,"taken");else if(D.miss)mark(D.miss,"missed");else if(D.undo)unmark(D.undo);
  else if(D.rm){S.meds=S.meds.filter(m=>m.id!==D.rm);save();renderAll()}
  else if(D.edit)openMed(S.meds.find(m=>m.id===D.edit));
  else if(D.refillopen){refillId=refillId===D.refillopen?null:D.refillopen;renderMeds();const i=document.querySelector("[data-refill] input");if(i)i.focus()}
  else if(D.food){food=D.food;renderFood()}
  else if(D.say){const L=LEARN[+D.say],[h,ps]=L[S.lang];speak(h+". "+ps.join(" "));track("lesson_listen",L.id)}
  else if(D.say2)speak(D.say2);
  else if(D.sug||D.topic)ask(D.sug||KB.find(k=>k.id===D.topic).t[S.lang],D.topic);
  else if(D.speakmsg)speak(chatLog[+D.speakmsg].x);
  else if(D.seg){seg=D.seg;renderLearn()}
  else if(D.ts){S.ts=D.ts;document.documentElement.dataset.ts=S.ts;save();renderSettings()}
  else if(D.rate){S.rate=+D.rate;save();renderSettings();speak(t("voiceTest"))}
  else if(D.habit){const day=dk(new Date());S.habits[day]=S.habits[day]||{};S.habits[day][D.habit]=!S.habits[day][D.habit];if(S.habits[day][D.habit])track("habit",D.habit);save();renderHealth()}
  else if(D.sdel!=null&&D.sdel!==""){S.sugar.splice(+D.sdel,1);save();renderHealth();renderHome()}
  else if(D.cal==="g")track("calendar_export","google");
  else if(b.id==="icsBtn"){download("diacare-reminders.ics",icsText(),"text/calendar");track("calendar_export","ics")}
  else if(D.quick==="mic"){setTimeout(()=>startMic(),300)}
  else if(D.quick==="sugar"){setTimeout(()=>$("#sVal").focus(),300)}
});
document.addEventListener("submit",e=>{const f=e.target.closest("[data-refill]");if(!f)return;e.preventDefault();const m=S.meds.find(x=>x.id===f.dataset.refill),n=parseInt(f.querySelector("input").value,10);
  if(m&&n>0){m.stock=(Number(m.stock)||0)+n;track("refill",m.id)}refillId=null;save();renderAll()});
document.addEventListener("toggle",e=>{const d=e.target;if(d.matches&&d.matches("details.lesson")&&d.open){const i=[...document.querySelectorAll("details.lesson")].indexOf(d);if(LEARN[i])track("lesson_open",LEARN[i].id)}},true);
$("#menuBtn").onclick=()=>{try{$("#menuDlg").showModal()}catch(e){}};
for(const d of document.querySelectorAll("dialog"))d.addEventListener("click",e=>{if(e.target===d&&d.id!=="obDlg")d.close()});

/* ---------- reminders ---------- */
let actx=null,lastDue=[],swReg=null;
const dueNames=ks=>ks.map(k=>{const [,id]=k.split("|"),m=S.meds.find(x=>x.id===id);return m?m.name+" ("+m.dose+")":""}).filter(Boolean).join(", ");
function beep(){try{actx=actx||new AudioContext();[0,.35,.7].forEach(o=>{const g=actx.createGain(),os=actx.createOscillator();os.frequency.value=880;g.gain.setValueAtTime(.0001,actx.currentTime+o);g.gain.exponentialRampToValueAtTime(.25,actx.currentTime+o+.02);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+o+.28);os.connect(g).connect(actx.destination);os.start(actx.currentTime+o);os.stop(actx.currentTime+o+.3)})}catch(e){}}
function notify(text){try{if(notifState()!=="granted")return;
  if(swReg)swReg.showNotification("DiaCare AI",{body:text,icon:"icon-192.png",badge:"icon-192.png",tag:"dose",renotify:true,requireInteraction:true,vibrate:[300,150,300]});
  else new Notification("DiaCare AI",{body:text,icon:"icon-192.png"})}catch(e){}}
function checkDue(){
  const now=new Date(),day=dk(now),nowT=hm(now),ms=Date.now();
  const due=dosesOn(day).filter(d=>{if(d.tm>nowT||S.log[d.k])return false;const sn=S.snooze[d.k];if(sn)return ms>=sn;return !S.alerted[d.k]});
  if(!due.length)return;
  due.forEach(d=>{S.alerted[d.k]=1;delete S.snooze[d.k];track("reminder_shown",d.k)});save();
  lastDue=due.map(d=>d.k);const msg=t("time",{m:dueNames(lastDue)});
  $("#toastText").textContent=msg;$("#toast").classList.add("on");
  if(S.sound){beep();notify(msg)}if(S.sound&&S.voiceRem)speak(msg);
  try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}
  renderHome()}
$("#toastOk").onclick=()=>{$("#toast").classList.remove("on");lastDue=[]};
$("#toastTake").onclick=()=>{lastDue.forEach(k=>mark(k,"taken"));$("#toast").classList.remove("on");lastDue=[]};
$("#toastSnooze").onclick=()=>{const until=Date.now()+6e5;lastDue.forEach(k=>{S.snooze[k]=until;track("snooze",k)});save();$("#toast").classList.remove("on");lastDue=[]};
setInterval(checkDue,20000);setInterval(()=>{if(curView()==="home")renderHome()},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){checkDue();renderHome()}});

/* ---------- AI assistant ----------
   1. Inside Claude: the built-in "sample" capability.
   2. On Vercel: POST /api/chat (Gemini key stays on the server).
   3. Otherwise: answers from the built-in knowledge base (offline). */
let sample=null,apiOn=false,chatLog=[],busy=false;
function setMode(){const on=!!(sample||apiOn);$("#aiMode").textContent=on?t("aiOn"):t("aiOff");$("#aiDot").classList.toggle("on",on)}
function drawChat(){const c=$("#chat");
  c.innerHTML=chatLog.map((m,i)=>{if(m.r==="u")return `<div class="msg u">${esc(m.x)}</div>`;
    const relBtns=(m.rel||[]).map(id=>{const k=KB.find(x=>x.id===id);return k?`<button type="button" data-topic="${id}">${esc(k.t[S.lang])}</button>`:""}).join("");
    return `<div class="msg b${m.x==="..."?" typing":""}">${esc(m.x)}${m.x!=="..."?`<div class="mrow"><button type="button" class="say" data-speakmsg="${i}">${svg(I.speak)}${esc(t("listen"))}</button></div>`:""}${relBtns?`<div class="rel">${relBtns}</div>`:""}</div>`}).join("");
  c.scrollTop=c.scrollHeight}
const norm=s=>s.toLowerCase().normalize("NFC");
function matchKB(q){const s=" "+norm(q)+" ";let best=null,score=0;
  for(const k of KB){let sc=0;for(const l of ["en","hi","mr","ur"])for(const w of k.k[l]){const W=norm(w);
      const hit=/^[a-z0-9 \-']+$/.test(W)?new RegExp("(^|[^a-z])"+W.replace(/[-]/g,"\\-")+"([^a-z]|$)").test(s):s.includes(W);
      if(hit)sc+=W.length+(k.urgent?3:0)}
    if(k.id==="greet"||k.id==="thanks")sc*=.5;
    if(sc>score){score=sc;best=k}}
  return score>=2?best:null}
const OPEN={en:["","Good question. ","Here is what helps: "],hi:["","अच्छा सवाल है। ",""],mr:["","चांगला प्रश्न आहे. ",""],ur:["","اچھا سوال ہے۔ ",""]};
function offline(q){
  const s=norm(q);
  if(/\b(dose|mg|how much|how many tablets|increase|decrease|reduce)\b|कितनी गोली|मात्रा|बढ़ा|घटा|किती गोळ्या|मात्रा|वाढव|कमी कर|کتنی گولی|مقدار|بڑھا|گھٹا/.test(s))return {x:t("doseQ"),rel:["miss","sidefx","why"]};
  const k=matchKB(q);
  if(k){const o=k.urgent||["greet","thanks","about"].includes(k.id)?"":OPEN[S.lang][Math.floor(Math.random()*OPEN[S.lang].length)];return {x:o+k.a[S.lang],rel:k.rel,id:k.id}}
  // fall back to the lesson library
  for(const id of ["urgent","hypo","miss","why","foot","what"]){const L=LEARN.find(x=>x.id===id);if(L.k.some(w=>s.includes(norm(w)))){const [h,ps]=L[S.lang];return {x:h+"\n• "+ps.join("\n• "),rel:[]}}}
  return {x:t("noMatch"),rel:["diet","hypo","miss","exercise"]}}
const LANGNAME={en:"simple English",hi:"simple Hindi in Devanagari script",mr:"simple Marathi in Devanagari script",ur:"simple Urdu in Urdu script"};
const FACTS=KB.filter(k=>!["greet","thanks"].includes(k.id)).map(k=>"- "+k.t.en+": "+k.a.en).join("\n");
const RULES=lang=>`You are DiaCare AI, a friendly diabetes education assistant in a research study for adults with type 2 diabetes in India.
Rules:
- Reply ONLY in ${LANGNAME[lang]}, in 2 to 5 short sentences, plain words for someone with little schooling. No markdown.
- Give general education only. Base your answer on the approved facts below when they cover the question.
- Never tell the patient to start, stop, change or adjust any medicine or dose, and never diagnose. For dose questions, say to ask their doctor or pharmacist.
- For emergency signs (unconscious, chest pain, severe breathlessness, one-sided weakness, confusion, low sugar not improving), tell them to call 108 or 112 now.
- If unsure, say so and suggest asking their doctor or the study investigator (Yusra Tadkal, +91 90284 45247).
Approved facts:
${FACTS}`;
async function viaApi(q,hist){const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lang:S.lang,history:hist,question:q})});
  if(!r.ok)throw new Error("api "+r.status);const j=await r.json();if(!j.text)throw new Error("empty");return j.text}
async function ask(q,topicId){
  q=String(q||"").trim();if(!q||busy)return;busy=true;track("question",S.lang);
  const hist=chatLog.slice(-8).map(m=>({role:m.r==="u"?"user":"model",text:m.x}));
  chatLog.push({r:"u",x:q});const bot={r:"b",x:"..."};chatLog.push(bot);drawChat();
  const off=topicId?(()=>{const k=KB.find(x=>x.id===topicId);return {x:k.a[S.lang],rel:k.rel}})():offline(q);
  try{
    if(sample){const p=RULES(S.lang)+`\nConversation so far:\n${hist.map(h=>(h.role==="user"?"Patient: ":"Assistant: ")+h.text).join("\n")}\nPatient: ${q}\nAssistant:`;
      const r=await sample(p,{cache:false,modelTier:"quick",onText:({text})=>{bot.x=text;drawChat()}});bot.x=(r.text||"").trim()||off.x;bot.rel=off.rel}
    else if(apiOn){bot.x=await viaApi(q,hist);bot.rel=off.rel}
    else{await new Promise(r=>setTimeout(r,350));bot.x=off.x;bot.rel=off.rel}
  }catch(err){if(err&&err.code==="not_granted")sample=null;bot.x=off.x;bot.rel=off.rel}
  busy=false;drawChat();setMode();if(S.autoRead)speak(bot.x)}
$("#askForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#askIn").value;$("#askIn").value="";ask(v)});
/* voice input */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,recOn=false;
function startMic(){
  if(!SR){bubble(t("micNo"));return}
  if(recOn){try{rec.stop()}catch(e){}return}
  try{rec=new SR();rec.lang=LOC[S.lang];rec.interimResults=true;rec.maxAlternatives=1;
    let final="";rec.onresult=ev=>{let txt="";for(const r of ev.results){txt+=r[0].transcript;if(r.isFinal)final=txt}$("#askIn").value=txt};
    rec.onstart=()=>{recOn=true;$("#micBtn").classList.add("on");$("#askIn").placeholder=t("listening")};
    rec.onerror=ev=>{if(ev.error==="not-allowed"||ev.error==="service-not-allowed")bubble(t("micDenied"))};
    rec.onend=()=>{recOn=false;$("#micBtn").classList.remove("on");$("#askIn").placeholder=t("sugs")[0];const v=(final||$("#askIn").value).trim();if(v){$("#askIn").value="";track("voice_input",S.lang);ask(v)}};
    rec.start()}catch(e){bubble(t("micNo"))}}
function bubble(x){chatLog.push({r:"b",x});drawChat()}
$("#micBtn").onclick=startMic;

/* ---------- research tools ---------- */
$("#pid").addEventListener("change",e=>{S.pid=e.target.value.trim();save()});
$("#enrol").addEventListener("change",e=>{S.enrol=e.target.value;for(const m of S.meds)if(S.enrol&&m.from>S.enrol)m.from=S.enrol;save();renderAll()});
const q=v=>/[",\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':v;
function csv(){const rows=[["study_code","date","scheduled_time","medicine","dose","status","recorded_at"]];const byId=Object.fromEntries(S.meds.map(m=>[m.id,m]));
  for(const k of Object.keys(S.log).sort()){const [day,id,tm]=k.split("|");const m=byId[id]||{name:id,dose:""};rows.push([S.pid,day,tm,m.name,m.dose,S.log[k].s,S.log[k].at])}
  return rows.map(r=>r.map(q).join(",")).join("\n")}
const useCsv=()=>[["study_code","enrolment_date","recorded_at","event","detail"]].concat(S.use.ev.map(e=>[S.pid,S.enrol,e.at,e.type,e.detail])).map(r=>r.map(q).join(",")).join("\n");
async function copyText(c){try{await navigator.clipboard.writeText(c);$("#resMsg").textContent=t("copied");$("#csvOut").hidden=true}catch(e){$("#resMsg").textContent=t("copyFail");$("#csvOut").hidden=false;$("#csvOut").value=c}}
$("#copyCsv").onclick=()=>copyText(csv());$("#copyUse").onclick=()=>copyText(useCsv());
$("#demo").onclick=()=>{const now=new Date();S.enrol=dk(addDays(now,-13));if(!S.pid)S.pid="DEMO-01";for(const m of S.meds)m.from=S.enrol;
  for(let i=1;i<14;i++){const day=dk(addDays(now,-i));
    if(Math.random()<.85){S.use.days[day]=1;S.use.ev.push({at:day+" 08:05",type:"open",detail:"demo"});if(Math.random()<.3)S.use.ev.push({at:day+" 08:10",type:"lesson_open",detail:"demo"});if(Math.random()<.2)S.use.ev.push({at:day+" 21:00",type:"question",detail:"demo"})}
    for(const d of dosesOn(day)){if(S.log[d.k])continue;const s=Math.random()<.82?"taken":"missed";S.log[d.k]={s,at:day+" "+d.tm};S.use.ev.push({at:day+" "+d.tm,type:"dose_"+s,detail:"demo"})}
    if(i%2)S.sugar.push({at:day+" 07:30",v:Math.round(105+Math.random()*60),type:"tFasting"});if(i%3===0)S.sugar.push({at:day+" 14:00",v:Math.round(150+Math.random()*80),type:"tAfter"})}
  S.sugar.sort((a,b)=>a.at.localeCompare(b.at));if(!S.appt)S.appt={date:dk(addDays(now,4)),note:"Medicine OPD"};
  save();renderAll();$("#resMsg").textContent=t("demoDone")};
let armed=false;
$("#reset").onclick=()=>{if(!armed){armed=true;$("#resMsg").textContent=t("resetQ");setTimeout(()=>armed=false,5000);return}
  const lang=S.lang;S=fresh();S.lang=lang;S.onboarded=true;save();armed=false;chatLog=[];applyLang();$("#resMsg").textContent=t("resetDone")};

/* ---------- onboarding ---------- */
let obStep=0;
function renderOb(){const ob=$("#ob");
  const dots=`<div class="dots">${[0,1].map(i=>`<i class="${i===obStep?"on":""}"></i>`).join("")}</div>`;
  if(obStep===0)ob.innerHTML=`<img src="icon.svg" alt=""><h1 id="obTitle">${esc(t("obWelcome"))}</h1><p>${esc(t("obSub"))}</p>
    <p style="margin-top:16px;font-weight:600;color:var(--ink)">${esc(t("obLang"))}</p>
    <div class="langs">${[["en","English"],["hi","हिंदी"],["mr","मराठी"],["ur","اردو"]].map(([v,n])=>`<button data-oblang="${v}" aria-pressed="${S.lang===v}">${n}</button>`).join("")}</div>
    <label class="field" style="text-align:start"><span>${esc(t("obName"))}</span><input class="input" id="obName" value="${esc(S.name)}" autocomplete="off"></label>
    <button class="btn pri block" data-obnext>${esc(t("next"))}</button>${dots}`;
  else ob.innerHTML=`<img src="icon.svg" alt=""><h1 id="obTitle">${esc(t("obRem"))}</h1><p>${esc(t("obRemSub"))}</p>
    <div class="stack" style="margin:18px 0"><button class="btn pri block" data-obnotif>${svg(I.bell)}${esc(t("notifAsk"))}</button>
    ${deferredInstall?`<button class="btn block" data-obinstall>${esc(t("installBtn"))}</button>`:`<p class="xs">${esc(isIOS?t("installIos"):t("installMenu"))}</p>`}</div>
    <button class="btn block" data-obdone>${esc(t("obStart"))}</button>${dots}`}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-oblang],[data-obnext],[data-obnotif],[data-obinstall],[data-obdone]");if(!b)return;
  if(b.dataset.oblang){S.name=$("#obName").value.trim();S.lang=b.dataset.oblang;save();applyLang();renderOb()}
  else if(b.hasAttribute("data-obnext")){S.name=$("#obName").value.trim();save();obStep=1;renderOb();renderHome()}
  else if(b.hasAttribute("data-obnotif")){S.sound=true;save();beep();await askNotif();b.textContent=t(notifState()==="granted"?"notifOn":"notifOff")}
  else if(b.hasAttribute("data-obinstall")){$("#installBtn").click()}
  else if(b.hasAttribute("data-obdone")){S.onboarded=true;save();track("onboarded",S.lang);$("#obDlg").close();renderAll()}});

/* ---------- start ---------- */
function renderAll(){renderHome();renderMeds();renderHealth();renderLearn();renderSOS();renderProgress();renderSettings();
  if(!chatLog.length)chatLog=[{r:"b",x:KB[0].a[S.lang],rel:["miss","hypo","diet"]}];drawChat();
  $("#sugs").innerHTML=["miss","hypo","why","diet","fasting","foot","sidefx","exercise"].map(id=>{const k=KB.find(x=>x.id===id);return `<button type="button" data-topic="${id}">${esc(k.t[S.lang])}</button>`}).join("");
  setMode()}
window.addEventListener("hashchange",show);
track("open","");applyLang();checkDue();
if(!S.onboarded){renderOb();try{$("#obDlg").showModal()}catch(e){}}
try{if("serviceWorker" in navigator&&location.protocol==="https:"&&window.self===window.top)navigator.serviceWorker.register("sw.js").then(r=>{swReg=r}).catch(()=>{})}catch(e){}
fetch("/api/chat").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.configured){apiOn=true;setMode()}}).catch(()=>{});
if(window.claude&&window.claude.use)window.claude.use("sample").then(s=>{if(s){sample=s;setMode()}}).catch(()=>{});
})();
