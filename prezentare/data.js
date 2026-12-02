/* Varianta de prezentare: medicii sunt scriși aici, fără bază de date.
   Programările se fac în SPS Medical: pune linkul de programare online în BOOKING_URL când îl primești. */
window.BOOKING_URL = "";
const PF_DOCTORS = [
 {id:"blivanu",name:"Dr. Beatrice Livanu",role:"Medicină de familie",specs:["Medicină de familie"],photo:"img/blivanu.jpg",days:[]},
 {id:"cirdei",name:"Dr. Ligia Cîrdei",role:"Pediatrie",specs:["Pediatrie"],photo:"img/cirdei.jpg",days:[]},
 {id:"constantineanu",name:"Dr. Adriana Constantineanu",role:"Chirurgie pediatrică · Ultrasonografie generală",specs:["Chirurgie pediatrică","Ecografie generală"],photo:"img/constantineanu.jpg",days:[]},
 {id:"tofan",name:"Dr. Anamaria Tofan",role:"Obstetrică-ginecologie",specs:["Obstetrică-ginecologie"],photo:"img/tofan.jpg",days:[]},
 {id:"ananii",name:"Dr. Sabina Ananii",role:"Cardiologie",specs:["Cardiologie"],photo:"img/ananii.jpg",days:[]},
 {id:"apiu",name:"Dr. Anca Piu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/apiu.jpg",days:[]},
 {id:"cpiu",name:"Dr. Cosmin Piu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/cpiu.jpg",days:[]},
 {id:"clivanu",name:"Dr. Cătălin Livanu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/clivanu.jpg",days:[]},
 {id:"tomascu",name:"Dr. Floarea Tomascu",role:"Stomatologie",specs:["Stomatologie"],photo:"img/tomascu.jpg",days:[]}];
window.api = async (path) => {
  if (path.startsWith("/api/public/doctors")) return { doctors: PF_DOCTORS, phone: "0752 192 733" };
  throw new Error("Indisponibil în varianta de prezentare");
};

/* Politica de confidențialitate pentru site-ul de prezentare (fără formulare, fără cookie-uri) */
window.showPrivacy = function(phone){openModal(`<h3>Politica de confidențialitate</h3>
  <div style="display:grid;gap:.7rem;font-size:.93rem">
  <p><b>Pe scurt.</b> Site-ul acesta nu îți cere date personale, nu folosește cookie-uri și nu te urmărește pentru reclame.</p>
  <p><b>Cine răspunde.</b> Piuarfil Clinică Medicală, Calea Națională 79, Dumbrăveni, jud. Suceava.</p>
  <p><b>Ce se întâmplă tehnic când vizitezi site-ul.</b> Serverul care găzduiește site-ul înregistrează automat date tehnice (adresa IP, tipul browserului), pentru funcționare și securitate. Fonturile se încarcă de la Google Fonts.</p>
  <p><b>Programările.</b> Când suni la recepție sau te programezi online, datele tale sunt folosite doar pentru programare și pentru actul medical, de clinică și de sistemul ei de programări.</p>
  <p><b>Drepturile tale.</b> Pentru acces, corectare sau ștergere a datelor, sună la recepție: ${esc(phone||"0752 192 733")}. Poți face plângere la ANSPDCP (dataprotection.ro).</p></div>
  <div style="display:flex;justify-content:flex-end"><button class="btn btn-dark" data-close>Am înțeles</button></div>`)};
