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
