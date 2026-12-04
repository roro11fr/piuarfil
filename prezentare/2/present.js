/* Varianta de prezentare a modelului 2: fără programări pe site.
   Medicii, telefonul, linkul SPS (BOOKING_URL) și politica vin din /data.js, comun cu site-ul principal. */
let DOCS=[],SPECS=[],PHONE="0752 192 733";
const docById=id=>DOCS.find(d=>d.id===id);
function daysText(d){const L=["duminică","luni","marți","miercuri","joi","vineri","sâmbătă"];const a=(d.days||[]).map(x=>L[x]);return a.length>1?a.slice(0,-1).join(", ")+" și "+a[a.length-1]:(a[0]||"")}
function goBook(){
  if(window.BOOKING_URL){window.open(window.BOOKING_URL,"_blank","noopener");return}
  document.getElementById("programare").scrollIntoView({behavior:RM?"auto":"smooth"});
}
document.addEventListener("click",e=>{const a=e.target.closest("[data-privacy]");if(a){e.preventDefault();showPrivacy(PHONE)}});
document.addEventListener("DOMContentLoaded",async function(){
  const r=await api("/api/public/doctors");
  DOCS=r.doctors;PHONE=r.phone;
  SPECS=[...new Set(DOCS.flatMap(d=>d.specs))];
  document.querySelectorAll(".phone").forEach(e=>e.textContent=PHONE);
  document.querySelectorAll(".phone-link").forEach(e=>e.href=telHref(PHONE));
  const bo=document.getElementById("bookOnline");if(bo&&window.BOOKING_URL){bo.href=window.BOOKING_URL;bo.hidden=false}
  window.initModel&&initModel();
});
