/* Piuarfil: site public. Datele vin din /api/public. */
let DOCS=[],SPECS=[],PHONE="0752 192 733";
const docById=id=>DOCS.find(d=>d.id===id);
const KIDS=["Pediatrie","Chirurgie pediatrică"];
function avatar(d,cls=""){return `<img class="avatar ${cls}" src="${d.photo}" alt="">`}

/* ---------------- programare (wizard) ---------------- */
const STEPS=[[0,"Specialitatea"],[2,"Medicul"],[3,"Ziua și ora"],[4,"Datele tale"]];
let st;
function resetBooking(){st={step:0,spec:null,doc:null,date:null,time:null,q:"",avail:null,loading:false,sending:false,showErr:false,
  form:{forChild:null,childName:"",childAge:"",name:"",phone:"",email:"",reason:"",prevResults:"",prevConsults:"",urgent:null,gdpr:false,website:""},done:null}}
resetBooking();

function renderSteps(){
  const d=st.doc&&docById(st.doc);
  const vals={0:st.spec,2:d&&d.name,3:st.date&&st.time&&(fmtShort(st.date)+", "+st.time),4:""};
  $("#stepList").innerHTML='<h3>Programarea ta</h3>'+STEPS.map(([i,s],k)=>`<div class="step ${i===st.step&&!st.done?"on":""} ${i<st.step||st.done?"done":""}"><span class="n">${i<st.step||st.done?"✓":k+1}</span><span>${s}<small>${esc(vals[i]||"")}</small></span></div>`).join("");
}
function foot(canNext,nextLabel="Continuă"){
  return `<div class="pane-foot">${st.step>0&&!st.done?'<button class="btn btn-ghost" data-act="back">Înapoi</button>':"<span></span>"}<button class="btn btn-gold" data-act="next" ${canNext?"":"disabled"}>${nextLabel}</button></div>`;
}
let _bkLast=null;
function renderBooking(){
  _renderBooking();
  const p=$("#pane"),key=st.done?"done":st.step,P={0:12,2:37,3:62,4:87,done:100};
  p.insertAdjacentHTML("afterbegin",`<div class="progress" aria-hidden="true"><i style="width:${P[_bkLast??key]}%"></i></div>`);
  requestAnimationFrame(()=>{const i=p.querySelector(".progress i");if(i)i.style.width=P[key]+"%"});
  if(_bkLast!==null&&_bkLast!==key&&!RM){const back=typeof key==="number"&&typeof _bkLast==="number"&&key<_bkLast;[...p.children].slice(1).forEach((el,k)=>el.animate([{opacity:0,transform:`translateX(${back?-18:18}px)`},{opacity:1,transform:"none"}],{duration:420,delay:k*35,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"}))}
  _bkLast=key;
}
async function loadSlots(){
  const doctor=st.doc;st.loading=true;st.loadErr=null;renderBooking();
  try{const r=await api("/api/public/slots?doctor="+encodeURIComponent(doctor));if(st.doc!==doctor)return;st.avail={doctor,days:r.days.filter(d=>new Date(d.day+"T12:00:00Z").getUTCDay()!==0)}}
  catch(e){st.loadErr=e.message}
  st.loading=false;
  if(st.avail&&(!st.date||!st.avail.days.find(d=>d.day===st.date&&d.open))){const f=st.avail.days.find(d=>d.open);st.date=f?f.day:null;st.time=null}
  if(st.step===3)renderBooking();
}
function _renderBooking(){
  renderSteps();
  const p=$("#pane");
  if(st.done){
    const b=st.done;
    p.innerHTML=`<div class="done-box">
      <div class="seal"><svg width="46" height="40" aria-hidden="true"><use href="#logo"/></svg></div>
      <h3>Cererea a fost trimisă</h3>
      <p class="muted" style="max-width:48ch">Ora e rezervată pentru tine. Recepția îți verifică cererea și te sună să ți-o confirme${b.emailSent?`; primești confirmarea și pe email, la ${esc(b.email)}`:""}.</p>
      <div class="summary" style="width:100%;max-width:440px;text-align:left">
        <div><span>Medic</span><b>${esc(b.doctor)}</b></div>
        <div><span>Specialitate</span><b>${esc(b.spec)}</b></div>
        <div><span>Când</span><b>${fmtLong(b.day)}, ${b.time}</b></div>
        <div><span>Status</span>${statusPill("pending")}</div>
      </div>
      <div class="linkbox">
        <b>Linkul tău personal</b>
        <p class="muted">Salvează-l: din el îți vezi programarea și o poți anula, cu cel puțin 48 de ore înainte.</p>
        <div class="linkrow"><input id="myLink" readonly value="${esc(b.link)}" aria-label="Linkul tău personal"><button class="btn btn-dark btn-sm" data-act="copy">Copiază</button></div>
        <a class="link" href="${esc(b.link)}" target="_blank" rel="noopener">Deschide linkul</a>
      </div>
      <button class="btn btn-ghost" data-act="again">Fă altă programare</button>
    </div>`;
    return;
  }
  if(st.step===0){
    const list=SPECS.filter(s=>s.toLowerCase().includes(st.q.toLowerCase()));
    p.innerHTML=`<h3>Cu ce te putem ajuta?</h3><p class="sub">Alege specialitatea de care ai nevoie.</p>
      <label class="sr" for="q">Caută specialitatea</label><input id="q" class="search" placeholder="Caută: cardiologie, pediatrie…" value="${esc(st.q)}">
      <div class="opts">${list.map(s=>{const ds=DOCS.filter(d=>d.specs.includes(s));return `<button class="opt" data-spec="${esc(s)}" aria-pressed="${st.spec===s}"><span>${s}<span class="spec-faces">${ds.map(d=>`<img src="${d.photo}" alt="">`).join("")}</span><small>${plural(ds.length,"medic","medici")}</small></span></button>`}).join("")||'<p class="muted">Nu am găsit specialitatea. Încearcă alt cuvânt.</p>'}</div>
      ${foot(!!st.spec)}`;
    const q=$("#q");q.oninput=e=>{st.q=e.target.value;const pos=e.target.selectionStart;renderBooking();const n=$("#q");n.focus();n.setSelectionRange(pos,pos)};
  }
  if(st.step===2){
    const ds=DOCS.filter(d=>d.specs.includes(st.spec));
    p.innerHTML=`<h3>Alege medicul</h3><p class="sub">${esc(st.spec)} · ${plural(ds.length,"medic","medici")}</p>
      <div class="opts">${ds.map(d=>`<button class="opt" data-doc="${d.id}" aria-pressed="${st.doc===d.id}">${avatar(d)}<span>${d.name}<small>Consultă: ${d.days.map(x=>DOW[x]).join(", ")}</small></span></button>`).join("")}</div>
      ${foot(!!st.doc)}`;
  }
  if(st.step===3){
    const d=docById(st.doc);
    if(st.loading||!st.avail||st.avail.doctor!==st.doc){
      p.innerHTML=`<h3>Alege ziua și ora</h3><p class="sub">${d.name} · ${esc(st.spec)}</p>
        ${st.loadErr?`<div class="alert bad">${esc(st.loadErr)} <button class="btn btn-ghost btn-sm" data-act="retry">Încearcă din nou</button></div>`:'<p class="muted">Se încarcă orele libere…</p>'}${foot(false)}`;
      if(!st.loading&&!st.loadErr)loadSlots();
      return;
    }
    const days=st.avail.days,cur=days.find(x=>x.day===st.date);
    const anyOpen=days.some(x=>x.open);
    p.innerHTML=`<h3>Alege ziua și ora</h3><p class="sub">${d.name} · ${esc(st.spec)}</p>
      ${anyOpen?`<div class="days">${days.map(x=>{const why=x.open?"":(x.reason||"Nicio oră liberă");return `<button class="day" data-date="${x.day}" aria-pressed="${st.date===x.day}" ${x.open?"":"disabled"} title="${esc(why)}" aria-label="${fmtLong(x.day)}${why?", "+esc(why):""}"><small>${dayDow(x.day)}</small><b>${dayNum(x.day)}</b><small>${dayMon(x.day)}</small></button>`}).join("")}</div>
      <div class="times">${(cur?cur.slots:[]).map(s=>`<button class="time" data-time="${s.t}" aria-pressed="${st.time===s.t}" ${s.free?"":"disabled"} aria-label="${s.t}${s.free?"":", ocupat"}">${s.t}</button>`).join("")}</div>`
      :`<div class="alert info">${d.name} nu mai are ore libere online în următoarele trei săptămâni. Sună la recepție: <b>${esc(PHONE)}</b>.</div>`}
      ${foot(!!(st.date&&st.time))}`;
  }
  if(st.step===4){
    const f=st.form,d=docById(st.doc);if(f.forChild===null)f.forChild=KIDS.includes(st.spec);
    const miss=missingFields(f);
    p.innerHTML=`<h3>Câteva detalii</h3><p class="sub">Ajută medicul să se pregătească pentru consultație.</p>
      <form class="form" id="bform" novalidate>
        <div class="field full"><span class="flabel" id="whoL">Pentru cine e programarea?</span>
          <div class="yn" role="group" aria-labelledby="whoL"><button type="button" data-who="0" aria-pressed="${!f.forChild}">Pentru mine</button><button type="button" data-who="1" aria-pressed="${!!f.forChild}">Pentru copilul meu</button></div></div>
        ${f.forChild?`<div class="field"><label for="fChild">Numele copilului *</label><input id="fChild" data-f="childName" value="${esc(f.childName)}" maxlength="80"></div>
        <div class="field"><label for="fAge">Vârsta copilului</label><input id="fAge" data-f="childAge" value="${esc(f.childAge)}" placeholder="ex. 4 ani" maxlength="30"></div>`:""}
        <div class="field"><label for="fName">${f.forChild?"Numele părintelui *":"Nume și prenume *"}</label><input id="fName" data-f="name" value="${esc(f.name)}" autocomplete="name" maxlength="80"></div>
        <div class="field"><label for="fPhone">Telefon *</label><input id="fPhone" data-f="phone" value="${esc(f.phone)}" inputmode="tel" autocomplete="tel" placeholder="07xx xxx xxx" maxlength="20"><span class="hint">Recepția te sună pe acest număr ca să confirme.</span></div>
        <div class="field full"><label for="fEmail">Email (opțional)</label><input id="fEmail" data-f="email" value="${esc(f.email)}" type="email" autocomplete="email" maxlength="120"><span class="hint">Dacă îl lași, primești confirmarea și pe email.</span></div>
        <div class="field full"><label for="fReason">Motivul vizitei *</label><textarea id="fReason" data-f="reason" maxlength="1000" placeholder="Descrie pe scurt ce simți sau de ce vii">${esc(f.reason)}</textarea></div>
        <div class="field"><label for="fPrev">Ai rezultate la analize anterioare?</label><textarea id="fPrev" data-f="prevResults" maxlength="1000" placeholder="ex. analize de sânge din octombrie">${esc(f.prevResults)}</textarea><span class="hint">Adu-le la consultație, pe hârtie sau pe telefon.</span></div>
        <div class="field"><label for="fCons">Ai mai fost la alți medici pentru asta?</label><textarea id="fCons" data-f="prevConsults" maxlength="1000" placeholder="ex. medicul de familie, cardiolog la Suceava">${esc(f.prevConsults)}</textarea></div>
        <div class="field full"><span class="flabel" id="urgL">Este o urgență? *</span>
          <div class="yn" role="group" aria-labelledby="urgL"><button type="button" data-urg="1" aria-pressed="${f.urgent===true}">Da</button><button type="button" data-urg="0" aria-pressed="${f.urgent===false}">Nu</button></div></div>
        ${f.urgent?`<div class="alert warn full"><b>!</b><span>Pentru o urgență medicală sună imediat la <b>112</b>. Dacă nu e o urgență vitală, trimite cererea și recepția o tratează cu prioritate.</span></div>`:""}
        <div class="hp" aria-hidden="true"><label for="fWeb">Nu completa</label><input id="fWeb" data-f="website" tabindex="-1" autocomplete="off"></div>
        <label class="check full"><input type="checkbox" id="fGdpr" ${f.gdpr?"checked":""}><span>Sunt de acord ca Piuarfil să folosească datele de mai sus, inclusiv cele medicale, doar pentru această programare, conform <a href="#" data-privacy>politicii de confidențialitate</a>. *</span></label>
        <div class="summary full">
          <div><span>Medic</span><b>${d.name}</b></div>
          <div><span>Când</span><b>${fmtLong(st.date)}, ${st.time}</b></div>
        </div>
      </form>
      <div id="formErr" class="alert bad" role="alert" style="margin-top:1rem;${st.showErr&&miss.length?"":"display:none"}">${st.showErr&&miss.length?"<span>Mai completează: <b>"+miss.join(", ")+"</b>.</span>":""}</div>
      ${foot(!st.sending,st.sending?"Se trimite…":"Trimite cererea")}`;
    $("#bform").addEventListener("submit",e=>e.preventDefault());
    p.querySelectorAll("[data-f]").forEach(el=>el.addEventListener("input",e=>{f[e.target.dataset.f]=e.target.value;refreshErr()}));
    $("#fGdpr").onchange=e=>{f.gdpr=e.target.checked;refreshErr()};
  }
}
function missingFields(f){
  const m=[];
  if(f.forChild&&f.childName.trim().length<3)m.push("numele copilului");
  if(f.name.trim().length<3)m.push(f.forChild?"numele părintelui":"numele");
  const pd=f.phone.replace(/\D/g,"").length;if(pd<10||pd>13)m.push("telefonul (10 cifre)");
  if(f.email.trim()&&!/^\S+@\S+\.\S+$/.test(f.email.trim()))m.push("un email valid sau lasă-l gol");
  if(f.reason.trim().length<3)m.push("motivul vizitei");
  if(f.urgent===null)m.push("dacă e o urgență (Da/Nu)");
  if(!f.gdpr)m.push("acordul pentru prelucrarea datelor");
  return m;
}
function refreshErr(){
  if(!st.showErr)return;const m=missingFields(st.form),el=$("#formErr");if(!el)return;
  if(m.length){el.style.display="";el.innerHTML="<span>Mai completează: <b>"+m.join(", ")+"</b>.</span>"}else el.style.display="none";
}
async function submitBooking(){
  if(missingFields(st.form).length){st.showErr=true;renderBooking();$("#formErr").scrollIntoView({behavior:RM?"auto":"smooth",block:"center"});return}
  const f=st.form,d=docById(st.doc);st.sending=true;renderBooking();
  try{
    const r=await api("/api/public/appointments",{method:"POST",body:{doctor:st.doc,spec:st.spec,day:st.date,slot:st.time,forChild:!!f.forChild,childName:f.childName,childAge:f.childAge,name:f.name,phone:f.phone,email:f.email.trim(),reason:f.reason,prevResults:f.prevResults,prevConsults:f.prevConsults,urgent:!!f.urgent,consent:f.gdpr,website:f.website}});
    st.done={...r,doctor:d.name,spec:st.spec,day:st.date,time:st.time,email:f.email.trim()};st.sending=false;renderBooking();
  }catch(e){
    st.sending=false;
    if(e.data&&e.data.code==="SLOT_TAKEN"){toast("Ora nu mai e liberă",e.message);st.avail=null;st.time=null;st.step=3;renderBooking();return}
    renderBooking();const el=$("#formErr");el.style.display="";el.innerHTML=`<span>${esc(e.message)}</span>`;
  }
}
$("#pane").addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  if(t.dataset.spec){if(st.spec!==t.dataset.spec){st.doc=null;st.date=null;st.time=null}st.spec=t.dataset.spec;renderBooking();return}
  if(t.dataset.doc){if(st.doc!==t.dataset.doc){st.date=null;st.time=null;st.avail=null}st.doc=t.dataset.doc;renderBooking();return}
  if(t.dataset.date){st.date=t.dataset.date;st.time=null;renderBooking();return}
  if(t.dataset.time){st.time=t.dataset.time;renderBooking();return}
  if(t.dataset.urg){st.form.urgent=t.dataset.urg==="1";renderBooking();return}
  if(t.dataset.who){st.form.forChild=t.dataset.who==="1";renderBooking();return}
  const a=t.dataset.act;
  if(a==="back"){st.step=st.step===2?0:st.step-1;renderBooking()}
  if(a==="retry"){st.loadErr=null;renderBooking()}
  if(a==="again"){resetBooking();renderBooking()}
  if(a==="copy"){const i=$("#myLink");i.select();(navigator.clipboard?navigator.clipboard.writeText(i.value):Promise.reject()).then(()=>toast("Copiat","Linkul e în clipboard. Păstrează-l, de exemplu într-un mesaj către tine.")).catch(()=>toast("Copiază manual","Linkul e selectat."))}
  if(a==="next"){
    if(st.step<4){if(st.step===2)st.avail=null;st.step=st.step===0?2:st.step+1;renderBooking();return}
    if(!st.sending)submitBooking();
  }
});
document.addEventListener("click",e=>{const a=e.target.closest("[data-privacy]");if(a){e.preventDefault();showPrivacy(PHONE)}});

/* ---------------- utilitare comune pentru modele ---------------- */
function goBook(spec,doc){
  resetBooking();st.spec=spec;if(doc){st.doc=doc;st.step=3}else st.step=2;renderBooking();
  document.getElementById("programare").scrollIntoView({behavior:RM?"auto":"smooth"});
}
function daysText(d){const L=["duminica","luni","marți","miercuri","joi","vineri","sâmbătă"];const a=d.days.map(x=>L[x]);return a.length>1?a.slice(0,-1).join(", ")+" și "+a[a.length-1]:a[0]}
/* ---------------- pornire ---------------- */
(async function(){
  try{
    const r=await api("/api/public/doctors");
    DOCS=r.doctors;PHONE=r.phone;
    SPECS=[...new Set(DOCS.flatMap(d=>d.specs))];
    document.querySelectorAll(".phone").forEach(e=>e.textContent=PHONE);
    document.querySelectorAll(".phone-link").forEach(e=>e.href=telHref(PHONE));
    window.initModel&&initModel();renderBooking();
  }catch(e){
    $("#pane").innerHTML=`<div class="alert bad">Programările online nu sunt disponibile acum. Sună la recepție: <b>${esc(PHONE)}</b>.</div>`;
  }
})();
