/* DEMO: înlocuiește serverul (/api) cu o simulare în browser, cu aceleași reguli ca versiunea completă.
   Datele se păstrează doar în acest browser. În producție, aceste rute sunt servite de Next.js + Supabase. */
(function(){
const KEY="piuarfil-demo-live-v4",SKEY="piuarfil-demo-session";
const PHONE="0752 192 733",CANCEL_HOURS=48,BOOKING_DAYS=21;
const DOCTORS=[
 {id:"blivanu",name:"Dr. Beatrice Livanu",role:"Medicină de familie",specs:["Medicină de familie"],photo:"img/blivanu.jpg",slot_minutes:20,days:[1,2,3,4,5]},
 {id:"cirdei",name:"Dr. Ligia Cîrdei",role:"Pediatrie",specs:["Pediatrie"],photo:"img/cirdei.jpg",slot_minutes:30,days:[1,3,5]},
 {id:"constantineanu",name:"Dr. Adriana Constantineanu",role:"Chirurgie pediatrică · Ultrasonografie generală",specs:["Chirurgie pediatrică","Ecografie generală"],photo:"img/constantineanu.jpg",slot_minutes:30,days:[2,4]},
 {id:"tofan",name:"Dr. Anamaria Tofan",role:"Obstetrică-ginecologie",specs:["Obstetrică-ginecologie"],photo:"img/tofan.jpg",slot_minutes:30,days:[1,3,6]},
 {id:"ananii",name:"Dr. Sabina Ananii",role:"Cardiologie",specs:["Cardiologie"],photo:"img/ananii.jpg",slot_minutes:30,days:[2,5]},
 {id:"apiu",name:"Dr. Anca Piu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/apiu.jpg",slot_minutes:45,days:[1,2,3,4,5]},
 {id:"cpiu",name:"Dr. Cosmin Piu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/cpiu.jpg",slot_minutes:45,days:[1,2,4,5,6]},
 {id:"clivanu",name:"Dr. Cătălin Livanu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/clivanu.jpg",slot_minutes:45,days:[1,3,5]},
 {id:"tomascu",name:"Dr. Floarea Tomascu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/tomascu.jpg",slot_minutes:45,days:[2,4,6]}];
const HOL={"2026-11-30":"Sf. Andrei","2026-12-01":"Ziua Națională","2026-12-25":"Crăciunul","2026-12-26":"Crăciunul","2027-01-01":"Anul Nou","2027-01-02":"Anul Nou","2027-01-06":"Boboteaza","2027-01-07":"Sf. Ioan","2027-01-24":"Unirea Principatelor"};
const STAFF=[
 {id:"s1",email:"receptie@piuarfil.ro",password:"demo1234",name:"Recepție Piuarfil",role:"reception",doctor_id:null},
 {id:"s2",email:"blivanu@piuarfil.ro",password:"demo1234",name:"Dr. Beatrice Livanu",role:"doctor",doctor_id:"blivanu"}];

const pad=n=>String(n).padStart(2,"0");
const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const nowTime=()=>{const d=new Date();return pad(d.getHours())+":"+pad(d.getMinutes())};
const wd=day=>new Date(day+"T12:00:00Z").getUTCDay();
const toMin=t=>{const[h,m]=t.split(":").map(Number);return h*60+m};
const toT=m=>pad(Math.floor(m/60))+":"+pad(m%60);
const rid=n=>{const c="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";let s="";const a=crypto.getRandomValues(new Uint8Array(n));for(const x of a)s+=c[x%c.length];return s};
const doc=id=>DOCTORS.find(d=>d.id===id);
const hoursLeft=a=>(new Date(a.day+"T"+a.slot+":00")-new Date())/36e5;

let DB=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function load(){if(DB)return DB;try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!DB||!DB.appts){DB=seed();save()}return DB}
function sched(d,day){const w=wd(day);return d.days.includes(w)?[["09:00",w===6?"12:00":"16:00"]]:[]}
function availability(docId,from,n,exceptId){
  const d=doc(docId),out=[],T=todayStr(),N=nowTime();
  for(let i=0;i<n;i++){const day=addDaysStr(from,i),blocks=sched(d,day);let reason=null;
    if(HOL[day])reason="Sărbătoare legală: "+HOL[day];else if(load().daysOff.some(o=>o.doctor_id===docId&&o.day===day))reason="Medicul nu e disponibil";else if(!blocks.length)reason="Medicul nu consultă";
    const slots=[];if(!reason)for(const[s,e]of blocks)for(let m=toMin(s);m+d.slot_minutes<=toMin(e);m+=d.slot_minutes){const t=toT(m),past=day<T||(day===T&&t<=N);
      slots.push({t,free:!past&&!load().appts.some(a=>a.id!==exceptId&&a.doctor_id===docId&&a.day===day&&a.slot===t&&(a.status==="pending"||a.status==="confirmed"))})}
    out.push({day,open:!reason&&slots.some(s=>s.free),reason,slots})}
  return out;
}
const free=(docId,day,t,ex)=>availability(docId,day,1,ex)[0].slots.some(s=>s.t===t&&s.free);
function seed(){
  const db={appts:[],daysOff:[]};let x=11;const r=()=>((x=(x*16807)%2147483647)-1)/2147483646,pick=a=>a[Math.floor(r()*a.length)];
  const FN=["Maria","Ioana","Elena","Andreea","Gabriela","Mihaela","Cristina","Alina","Ion","Vasile","Gheorghe","Constantin","Mihai","Andrei","Florin","Bogdan","Daniel","Petru"];
  const LN=["Popescu","Ursache","Hrițcu","Moroșan","Cojocaru","Bodnar","Rusu","Ciobanu","Lungu","Grigoraș","Prelipcean","Onu","Bîrsan","Pintilie","Ilisei","Nistor"];
  const R={"Medicină de familie":["Control anual și rețetă compensată.","Tuse de o săptămână.","Tensiune crescută dimineața."],"Pediatrie":["Control la 1 an.","Tuse noaptea.","Erupție pe piele."],"Chirurgie pediatrică":["Hernie ombilicală.","Control după operație."],"Ecografie generală":["Ecografie abdominală.","Ecografie de tiroidă."],"Obstetrică-ginecologie":["Control de rutină.","Monitorizare sarcină."],"Cardiologie":["Palpitații ocazionale.","EKG și control."],"Stomatologie":["Durere la o măsea.","Detartraj.","Plombă căzută."]};
  const T=todayStr();
  for(let off=-10;off<=14;off++){const day=addDaysStr(T,off),w=wd(day);if(w===0||HOL[day])continue;
    for(const d of DOCTORS.filter(d=>d.days.includes(w))){const k=Math.floor(r()*2.4);
      for(let i=0;i<k;i++){const m=540+Math.floor(r()*8)*d.slot_minutes;if(m+d.slot_minutes>(w===6?720:960))continue;const slot=toT(m);
        if(db.appts.some(a=>a.doctor_id===d.id&&a.day===day&&a.slot===slot))continue;
        const spec=pick(d.specs),q=r(),child=spec.includes("ediatr"),name=pick(FN)+" "+pick(LN);
        const status=off<0?(q<.88?"confirmed":"cancelled"):off===0?"confirmed":off===1?(q<.35?"pending":"confirmed"):q<.25?"pending":q<.9?"confirmed":"cancelled";
        const source=status!=="pending"&&r()<.25?"telefon":"online",email=source==="online"||r()<.75?"pacient"+db.appts.length+"@exemplu.ro":null;
        db.appts.push({id:rid(12),ref:"PF-"+(1000+Math.floor(r()*90000)),token:rid(22),doctor_id:d.id,spec,day,slot,status,source,
          patient_name:name,phone:"07"+String(10000000+Math.floor(r()*89999999)),email,
          child_name:child?pick(["Matei","Ana","Luca","Sofia","David"])+" "+name.split(" ")[1]:null,child_age:child?(1+Math.floor(r()*12))+" ani":null,
          reason:pick(R[spec]),prev_results:r()<.3?"Analize de sânge de luna trecută.":null,prev_consults:r()<.2?"Trimis de medicul de familie.":null,
          urgent:status==="pending"&&r()<.15,notified:status!=="pending"&&(!!email||source==="telefon"||off<0)&&!(status==="confirmed"&&!email&&off>=0&&r()<.12),reminded_at:status==="confirmed"&&off<=0?new Date().toISOString():null,note:status==="cancelled"?"Anulată de pacient din link":null,cancelled_by:status==="cancelled"?"patient":null,created_at:new Date(Date.now()-r()*5*864e5).toISOString()})}}}
  return db;
}
const err=(msg,status,data={})=>Object.assign(new Error(msg),{status,data:{error:msg,...data}});
const me=()=>{try{const id=sessionStorage.getItem(SKEY);return STAFF.find(s=>s.id===id)||null}catch(e){return null}};
const need=(roles=["admin","reception","doctor"])=>{const s=me();if(!s)throw err("Trebuie să te autentifici",401);if(!roles.includes(s.role))throw err("Nu ai drept pentru această acțiune",403);return s};
const digits=s=>String(s||"").replace(/\D/g,"");
const linkFor=t=>new URL("p.html#"+t,location.href).href;
const pub=a=>({...a});

async function handle(path,method,body){
  const u=new URL(path,location.href),p=u.pathname.replace(/^.*\/api\//,"/api/"),q=u.searchParams,db=load(),T=todayStr();
  await new Promise(r=>setTimeout(r,180)); // latență realistă
  let ch=false;for(const a of db.appts)if(a.status==="pending"&&a.day<=T){Object.assign(a,{status:"cancelled",cancelled_by:"system",notified:!!a.email,note:"Cererea nu a fost confirmată de recepție până în ziua programării",updated_at:new Date().toISOString()});ch=true}if(ch)save();
  if(p==="/api/public/doctors")return{doctors:DOCTORS.map(({slot_minutes,...d})=>({...d,slot_minutes})),phone:PHONE};
  if(p==="/api/public/slots"){if(!doc(q.get("doctor")))throw err("Medicul nu există",404);return{days:availability(q.get("doctor"),addDaysStr(T,1),BOOKING_DAYS)}}
  if(p==="/api/public/appointments"&&method==="POST"){
    const b=body,d=doc(b.doctor);
    if(b.website)throw err("Datele formularului nu sunt complete.",400);
    if(!d||!d.specs.includes(b.spec))throw err("Medicul sau specialitatea nu există.",400);
    if(!b.consent||String(b.name||"").trim().length<3||digits(b.phone).length<10||String(b.reason||"").trim().length<3||!/^\S+@\S+\.\S+$/.test(String(b.email||"").trim()))throw err("Datele formularului nu sunt complete. Verifică câmpurile marcate cu *.",400);
    if(!free(b.doctor,b.day,b.slot))throw err("Ora tocmai a fost luată de altcineva. Alege altă oră.",409,{code:"SLOT_TAKEN"});
    if(db.appts.filter(a=>a.phone===digits(b.phone)&&(a.status==="pending"||a.status==="confirmed")&&a.day>=T).length>=3)throw err("Ai deja 3 programări active cu acest număr. Sună la recepție pentru altele.",429);
    const a={id:rid(12),ref:"PF-"+(1000+Math.floor(Math.random()*90000)),token:rid(22),doctor_id:b.doctor,spec:b.spec,day:b.day,slot:b.slot,status:"pending",source:"online",
      patient_name:b.name.trim(),phone:digits(b.phone),email:String(b.email).trim().toLowerCase(),child_name:b.forChild?b.childName.trim():null,child_age:b.forChild?b.childAge||null:null,
      reason:b.reason.trim(),prev_results:b.prevResults||null,prev_consults:b.prevConsults||null,urgent:!!b.urgent,notified:false,note:null,created_at:new Date().toISOString()};
    db.appts.push(a);save();return{ref:a.ref,link:linkFor(a.token),emailSent:true};
  }
  let m=p.match(/^\/api\/public\/manage\/([^/]+)(\/cancel)?$/);
  if(m){const a=db.appts.find(x=>x.token===m[1]);if(!a)throw err("Linkul nu e valid sau programarea a fost ștearsă.",404);
    const active=a.status==="pending"||a.status==="confirmed",h=hoursLeft(a);
    if(m[2]){if(!active)throw err("Programarea nu mai e activă.",409);if(h<CANCEL_HOURS)throw err("Programarea e în mai puțin de 48 de ore. Sună la recepție ca s-o anulezi.",409);a.status="cancelled";a.cancelled_by="patient";a.note="Anulată de pacient din link";a.updated_at=new Date().toISOString();save();return{ok:true}}
    const d=doc(a.doctor_id);return{status:a.status,spec:a.spec,day:a.day,slot:a.slot,patient:a.child_name||a.patient_name,doctor:d.name,photo:d.photo,note:a.status==="rejected"?a.note:null,expired:a.status==="cancelled"&&a.cancelled_by==="system",canCancel:active&&h>=CANCEL_HOURS,tooLate:active&&h<CANCEL_HOURS&&h>0,phone:PHONE}}
  if(p==="/api/staff/login"){const s=STAFF.find(s=>s.email===String(body.email||"").toLowerCase().trim()&&s.password===body.password);if(!s)throw err("Email sau parolă greșită.",401);try{sessionStorage.setItem(SKEY,s.id)}catch(e){}return{name:s.name,role:s.role}}
  if(p==="/api/staff/logout"){try{sessionStorage.removeItem(SKEY)}catch(e){}return{ok:true}}
  if(p==="/api/staff/me"){const s=need();return{me:{id:s.id,email:s.email,name:s.name,role:s.role,doctor_id:s.doctor_id},doctors:DOCTORS,today:T,phone:PHONE,
    schedules:DOCTORS.flatMap(d=>d.days.map(w=>({doctor_id:d.id,weekday:w,s:"09:00",e:w===6?"12:00":"16:00"})))}}
  if(p==="/api/staff/slots"){need(["admin","reception"]);return{days:availability(q.get("doctor"),T,35,q.get("except")).filter(d=>d.slots.some(s=>s.free)).map(d=>({day:d.day,slots:d.slots.filter(s=>s.free).map(s=>s.t)}))}}
  if(p==="/api/staff/appointments"&&method==="GET"){const s=need();const from=q.get("from")||addDaysStr(T,-14),to=q.get("to")||addDaysStr(T,60);
    return{today:T,appointments:db.appts.filter(a=>a.day>=from&&a.day<=to&&(s.role!=="doctor"||a.doctor_id===s.doctor_id)).sort((a,b)=>(a.day+a.slot).localeCompare(b.day+b.slot)).map(a=>({...a,doctor_name:doc(a.doctor_id).name})),
    daysOff:db.daysOff.filter(o=>o.day>=from&&o.day<=to&&(s.role!=="doctor"||o.doctor_id===s.doctor_id)),holidays:Object.entries(HOL).filter(([d])=>d>=from&&d<=to).map(([day,name])=>({day,name}))}}
  if(p==="/api/staff/appointments"&&method==="POST"){need(["admin","reception"]);const b=body,d=doc(b.doctor);
    if(!d||String(b.name||"").trim().length<3||digits(b.phone).length<10)throw err("Completează medicul, ora, numele și un telefon de 10 cifre.",400);
    if(!free(b.doctor,b.day,b.slot))throw err("Ora nu mai e liberă.",409);
    const a={id:rid(12),ref:"PF-"+(1000+Math.floor(Math.random()*90000)),token:rid(22),doctor_id:d.id,spec:d.specs[0],day:b.day,slot:b.slot,status:"confirmed",source:"telefon",patient_name:b.name.trim(),phone:digits(b.phone),email:String(b.email||"").trim().toLowerCase()||null,child_name:b.childName||null,child_age:null,reason:b.reason||"Programare telefonică",prev_results:null,prev_consults:null,urgent:false,notified:true,note:null,created_at:new Date().toISOString()};
    db.appts.push(a);save();return{ref:a.ref,emailSent:!!a.email}}
  m=p.match(/^\/api\/staff\/appointments\/([^/]+)$/);
  if(m){need(["admin","reception"]);const a=db.appts.find(x=>x.id===m[1]);if(!a)throw err("Programare inexistentă",404);const b=body;
    const ok={confirm:["pending"],reject:["pending"],cancel:["pending","confirmed"],move:["pending","confirmed"],notified:["pending","confirmed","rejected","cancelled"],reminded:["confirmed"]}[b.action];
    if(!ok||!ok.includes(a.status))throw err("Programarea și-a schimbat statusul între timp. Reîncarcă lista.",409);
    if(b.action==="confirm")Object.assign(a,{status:"confirmed",notified:false});
    if(b.action==="reject")Object.assign(a,{status:"rejected",note:b.note||"Medicul nu e disponibil în acest interval.",notified:false});
    if(b.action==="reminded")a.reminded_at=new Date().toISOString();
    if(b.action==="cancel")Object.assign(a,{status:"cancelled",cancelled_by:"staff",note:b.note||"Anulată de recepție",notified:false});
    if(b.action==="notified")a.notified=!!b.value;
    if(b.action==="move"){if(!free(a.doctor_id,b.day,b.slot,a.id))throw err("Ora nouă nu mai e liberă.",409);Object.assign(a,{day:b.day,slot:b.slot,status:"confirmed",notified:false,reminded_at:null,note:"Mutată de recepție"})}
    const mail=["confirm","reject","cancel","move"].includes(b.action)&&!!a.email;if(mail)a.notified=true; // în producție: email trimis automat prin Resend
    save();return{ok:true,emailSent:mail,hasEmail:!!a.email}}
  if(p==="/api/staff/days-off"){need(["admin","reception"]);
    if(method==="GET")return{daysOff:db.daysOff.filter(o=>o.day>=T).sort((a,b)=>a.day.localeCompare(b.day)).map(o=>({...o,doctor_name:doc(o.doctor_id).name}))};
    if(method==="POST"){if(!doc(body.doctor)||!body.day||body.day<T)throw err("Alege medicul și o zi din viitor.",400);if(!db.daysOff.some(o=>o.doctor_id===body.doctor&&o.day===body.day))db.daysOff.push({doctor_id:body.doctor,day:body.day,reason:body.reason||null});save();
      return{ok:true,clashes:db.appts.filter(a=>a.doctor_id===body.doctor&&a.day===body.day&&(a.status==="pending"||a.status==="confirmed")).length}}
    if(method==="DELETE"){db.daysOff=db.daysOff.filter(o=>!(o.doctor_id===q.get("doctor")&&o.day===q.get("day")));save();return{ok:true}}}
  throw err("Rută necunoscută",404);
}
window.api=async function(path,{method="GET",body}={}){return handle(path,method,body?JSON.parse(JSON.stringify(body)):body)};
window.pfDemoHint='<p class="alert info" style="margin:0;font-size:.88rem"><span>Demo: <b>receptie@piuarfil.ro</b> sau, ca medic, <b>blivanu@piuarfil.ro</b>. Parola: <b>demo1234</b>.</span></p>';
window.pfDemoReset=function(){DB=seed();save();try{localStorage.removeItem("pf-seen-cancels")}catch(e){}};
window.pfLinkFor=t=>new URL("p.html#"+t,location.href).href;
})();
