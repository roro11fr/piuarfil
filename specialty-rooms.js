/* Illustrative interiors share the building's scale and its window stencil. */
function createSpecialtyRooms(T, furniture, material, labelMap) {
  const themes = {
    'Medicină de familie':['family','#dce6d6','#819d80','#466e57'],
    'Pediatrie':['toys','#f6dfbd','#d89966','#378c86'],
    'Chirurgie pediatrică':['rocket','#d8e6e9','#759ca7','#347484'],
    'Ecografie generală':['ultrasound','#d3e2e4','#7b9fa4','#496f79'],
    'Obstetrică-ginecologie':['cradle','#f2dcd7','#bd8a88','#92606b'],
    'Cardiologie':['ecg','#d4e5e0','#64a19a','#26685e'],
    'Stomatologie':['lamp','#e2e9e9','#88abb4','#428b99'],
    'Ortopedie pediatrică':['joint','#e4e6d5','#94a780','#667955'],
    'Urologie':['kidneys','#dfe1e8','#8e9bb8','#626e95'],
    'Alergologie':['botany','#dbe7cf','#8ca977','#53815a'],
    'Endocrinologie':['thyroid','#ecdce5','#b58da8','#85627d'],
    'Neurologie pediatrică':['abacus','#e7def1','#ad96c2','#89749d'],
    'Neurochirurgie':['scope','#d4dfeb','#809bb5','#506f8d'],
    'Chirurgie dento-alveolară':['optics','#e7dfd1','#b69a78','#846f56'],
    'Ortodonție':['arches','#e2e8dd','#94aa90','#698a78']
  };
  const props=new T.Group();furniture.add(props);
  const geometries={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(1,18,14),
    rod:new T.CylinderGeometry(1,1,1,18),cone:new T.ConeGeometry(1,1,22),
    ring:new T.TorusGeometry(1,.19,10,40),arc:new T.TorusGeometry(1,.13,10,40,Math.PI)};
  const wall=labelMap(1024,512), display=labelMap(768,416);
  function printed(map) {
    return new T.MeshBasicMaterial({map:map.map,stencilWrite:true,stencilRef:1,
      stencilFunc:T.EqualStencilFunc,toneMapped:false});
  }
  const wallInk=printed(wall),screenInk=printed(display);
  const mural=new T.Mesh(new T.PlaneGeometry(5.50,2.95),wallInk);
  mural.position.set(0,.045,-3.982);furniture.add(mural);
  const screen=new T.Mesh(new T.PlaneGeometry(.66,.32),screenInk);
  // A thin luminous inlay follows the bezel while the trace itself stays untouched.
  const bezel=new T.Shape();
  bezel.moveTo(-.365,-.20);bezel.lineTo(.365,-.20);bezel.lineTo(.365,.20);bezel.lineTo(-.365,.20);bezel.closePath();
  const cutout=new T.Path();
  cutout.moveTo(-.355,-.19);cutout.lineTo(-.355,.19);cutout.lineTo(.355,.19);cutout.lineTo(.355,-.19);cutout.closePath();
  bezel.holes.push(cutout);
  const rim=new T.Mesh(new T.ExtrudeGeometry(bezel,{depth:.006,bevelEnabled:false}),
    new T.MeshBasicMaterial({color:0xb6ebd0,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
  rim.position.set(0,.36,.0405);rim.raycast=()=>{};rim.visible=false;

  let kind,accent;
  const pale=0xf5ebd7, gold=0xc89b55, ink=0x284746, coral=0xd77a61, mint=0x72aca3;
  function shape(geo,color,x,y,z,w,h,d){
    const ob=new T.Mesh(geometries[geo],material(color));ob.position.set(x,y,z);
    ob.scale.set(w,h,d);props.add(ob);return ob;
  }
  const box=(...a)=>shape('box',...a), ball=(...a)=>shape('ball',...a), rod=(...a)=>shape('rod',...a);
  function bar(color,a,b,r) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start);
    const mid=start.addScaledVector(delta,.5);
    const ob=rod(color,mid.x,mid.y,mid.z,r,delta.length(),r);
    ob.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return ob;
  }
  function base(){box(ink,0,.025,0,.65,.05,.28)}
  function bear(){
    const fur=0xb5784e;
    ball(fur,-.14,.20,0,.16,.19,.12);ball(fur,-.14,.46,0,.16,.15,.13);
    for(const s of [-1,1]){
      ball(fur,-.14+s*.125,.58,0,.073,.075,.05);
      ball(0xd79c7c,-.14+s*.125,.58,.039,.043,.045,.016);
      ball(fur,-.14+s*.145,.29,0,.082,.095,.07);
      ball(fur,-.14+s*.10,.075,.078,.091,.076,.085);
      ball(ink,-.14+s*.052,.48,.116,.012,.014,.013);
    }
    rod(mint,-.14,.348,0,.117,.043,.099);
    box(mint,-.079,.30,.091,.042,.083,.012).rotation.z=.22;
    ball(pale,-.14,.425,.107,.068,.052,.043);ball(ink,-.14,.445,.146,.025,.016,.013);
    rod(gold,.19,.16,.04,.019,.32,.019);
    [mint,coral,gold].forEach((c,i)=>rod(c,.19,.045+i*.08,.04,.105-i*.018,.065,.105-i*.018));
    box(0xe4b866,.32,.076,-.10,.15,.15,.15).rotation.y=.30;
  }
  function monitor(){
    base();rod(ink,0,.11,0,.03,.19,.03);
    box(ink,0,.36,0,.73,.40,.08);screen.position.set(0,.36,.045);props.add(screen);
    if(kind==='ecg')props.add(rim);
  }
  function lightEcgRim(near,elapsed,reducedMotion){
    const target=near?.68:0,old=rim.material.opacity,step=reducedMotion?1:.68*elapsed/220;
    rim.material.opacity=old+Math.sign(target-old)*Math.min(Math.abs(target-old),step);
    rim.visible=rim.material.opacity>.001;
    return Math.abs(rim.material.opacity-target)>.001;
  }
  function makeProp(){
    switch(kind){
      case 'ecg':case 'ultrasound':
        monitor();
        if(kind==='ultrasound'){
          box(pale,0,.072,.15,.58,.055,.22).rotation.x=.10;
          for(let row=0;row<2;row++)for(let col=0;col<6;col++)
            box(0x9baea6,-.19+col*.052,.104,.12+row*.052,.039,.009,.025);
          ball(mint,.33,.13,.12,.045,.086,.041).rotation.z=-.42;
          ball(pale,.357,.191,.12,.048,.036,.044).rotation.z=-.42;
          bar(ink,[.311,.073,.127],[.279,.044,.197],.008);
          bar(ink,[.279,.044,.197],[.201,.048,.207],.008);
        }
        break;
      case 'toys':bear();break;
      case 'family':
        box(0x9b6246,0,.16,0,.52,.30,.23);box(gold,0,.26,.12,.073,.067,.018);
        shape('arc',ink,0,.31,0,.12,.10,.06);
        box(0x724b38,0,.278,.003,.51,.027,.236);
        for(const x of [-.09,.09]){box(gold,x,.309,0,.034,.022,.055)}
        for(const x of [-.19,.19])box(0x724b38,x,.06,.113,.052,.06,.012);
        box(pale,-.15,.17,.121,.09,.026,.008);box(pale,-.15,.17,.122,.026,.09,.008);break;
      case 'rocket':
        box(0xe7be82,0,.032,0,.63,.064,.30);rod(mint,0,.29,0,.092,.38,.092);
        shape('cone',coral,0,.56,0,.095,.17,.095);
        ball(ink,0,.34,.087,.043,.043,.009);
        shape('ring',gold,0,.34,.094,.043,.043,.035);
        rod(pale,0,.45,0,.094,.022,.094);
        rod(ink,0,.092,0,.060,.036,.060);
        for(const x of [-.11,.11])box(coral,x,.18,0,.065,.18,.10).rotation.z=-Math.sign(x)*.37;
        break;
      case 'cradle':
        for(const x of [-.19,.19])bar(gold,[x,.04,-.05],[-x,.28,.05],.022);
        ball(pale,0,.28,0,.32,.11,.18);ball(coral,.16,.35,-.015,.145,.12,.15);
        ball(0xd0ada7,-.05,.34,.02,.15,.065,.09);
        for(const z of [-.11,.11]){
          const runner=shape('arc',0xac815d,0,.082,z,.255,.062,.105);
          runner.rotation.z=Math.PI;
          for(const x of [-.17,.17])bar(gold,[x,.051,z],[x,.22,z*.8],.012);
        }
        break;
      case 'lamp':case 'scope':case 'optics':{
        const microscope=kind==='scope', loupes=kind==='optics';base();
        bar(accent,[-.21,.06,0],[-.12,.39,0],.035);
        bar(ink,[-.12,.39,0],[.12,.52,0],.026);
        ball(gold,-.12,.39,0,.047,.047,.045);
        if(microscope){
          bar(ink,[.035,.63,0],[.16,.33,.03],.06);box(pale,.12,.19,.01,.25,.033,.15);
          bar(accent,[.018,.66,0],[.041,.61,0],.075);bar(gold,[.15,.34,.03],[.178,.287,.035],.029);
          ball(ink,-.12,.39,.054,.051,.051,.019);ball(gold,-.12,.39,.076,.024,.024,.008);
          box(mint,.122,.212,.01,.081,.009,.041);
        }else if(loupes){
          bar(gold,[.045,.49,.032],[.207,.49,.032],.012);
          for(const x of [.05,.20]){
            bar(ink,[x,.49,0],[x,.44,.105],.058);ball(mint,x,.44,.107,.049,.043,.017);
            shape('ring',gold,x,.44,.118,.049,.044,.025);
          }
        }else{
          ball(pale,.16,.46,0,.16,.083,.086);ball(0xb9a98b,.16,.45,.075,.116,.048,.013);
          for(const x of [.103,.16,.217])ball(0xffefd0,x,.45,.088,.023,.023,.011);
          for(const x of [.009,.311])bar(accent,[x,.443,0],[x,.397,.036],.012);
        }break;
      }
      case 'joint':
        base();bar(pale,[-.08,.68,-.02],[0,.37,0],.062);
        for(const x of [-.05,.05])ball(pale,x,.32,0,.070,.075,.072);
        ball(mint,.01,.26,.016,.103,.038,.068);bar(pale,[.01,.22,0],[.11,.06,0],.057);
        ball(pale,.023,.218,0,.090,.042,.060);
        for(const x of [-.059,.063])bar(0xc39c73,[x,.362,.033],[x+.026,.209,.041],.012);
        break;
      case 'kidneys':case 'thyroid':
        base();bar(gold,[0,.06,0],[0,.48,0],.018);
        for(const s of [-1,1]){
          const x=s*(kind==='kidneys'?.14:.10);
          ball(kind==='kidneys'?0xb96d66:0xb985a8,x,.36,0,.10,.155,.069).rotation.z=-s*.34;
          if(kind==='kidneys'){
            ball(0xdec0a0,x-s*.043,.35,.056,.037,.089,.014).rotation.z=-s*.32;
            bar(gold,[x-s*.045,.32,.06],[s*.062,.248,.041],.013);
            bar(gold,[s*.062,.248,.041],[s*.037,.129,.03],.011);
          }
        }
        if(kind==='thyroid'){
          rod(pale,0,.343,-.006,.046,.31,.043);
          for(let j=0;j<5;j++)rod(0xcebaaa,0,.221+j*.056,-.006,.05,.016,.047);
          ball(0xb985a8,0,.312,.046,.082,.046,.032);
        }break;
      case 'botany':
        for(let i=0;i<3;i++){const x=-.22+i*.105;rod(i%2?mint:gold,x,.12,.03,.042,.22,.042);rod(pale,x,.24,.03,.047,.037,.047)}
        for(let i=0;i<3;i++){const x=-.22+i*.105;rod(pale,x,.128,.03,.044,.063,.044);rod(ink,x,.251,.03,.040,.021,.040)}
        rod(pale,.18,.13,0,.095,.26,.095);bar(ink,[.18,.23,0],[.19,.62,0],.009);
        for(let i=0;i<5;i++){const s=i%2?1:-1;ball(0x66956a,.19+.05*s,.32+i*.06,0,.04,.085,.023).rotation.z=-s*.75}break;
      case 'abacus':
        for(const x of [-.28,.28])box(0xc49970,x,.27,0,.046,.53,.10);
        box(0xc49970,0,.027,0,.62,.055,.18);
        for(const x of [-.28,.28])for(const y of [.14,.27,.40])ball(gold,x,y,.051,.011,.011,.006);
        for(let j=0;j<3;j++){
          bar(ink,[-.27,.14+j*.13,0],[.27,.14+j*.13,0],.008);
          for(let i=0;i<4;i++)ball([coral,mint,gold][j],-.20+i*.058+(j%2)*.15,.14+j*.13,0,.026,.046,.039);
        }break;
      case 'arches':
        base();
        for(let i=0;i<3;i++){
          const arc=shape('arc',[gold,mint,ink][i],0,.055,-.075+i*.075,.27-i*.04,.32-i*.045,.17);
          arc.rotation.x=-.19;
          for(const angle of [.58,1.10,1.57,2.04,2.56]){
            const h=Math.sin(angle)*(.32-i*.045);
            const bracket=box(pale,Math.cos(angle)*(.27-i*.04),.055+h*Math.cos(.19),-.075+i*.075-h*Math.sin(.19)+.014,.026,.021,.019);
            bracket.rotation.z=angle-Math.PI/2;
          }
        }break;
    }
  }
  function place(anchor){
    props.position.copy(anchor.p);props.rotation.y=anchor.yaw;props.scale.setScalar(anchor.scale);
  }
  function paintWall(light,line) {
    const g=wall.ctx;
    const wash=g.createLinearGradient(0,0,120,512);
    wash.addColorStop(0,light);wash.addColorStop(.24,'#f8f2e7');wash.addColorStop(.8,light);wash.addColorStop(1,'#c8bead');
    g.fillStyle=wash;g.fillRect(0,0,1024,512);
    // Art is printed on the wall texture so its paper, frame and shadow cost no extra draw calls.
    g.save();g.translate(747,95);
    g.shadowColor='rgba(55,47,38,.22)';g.shadowBlur=6;g.shadowOffsetX=2;g.shadowOffsetY=4;
    g.fillStyle='#ab9073';g.fillRect(-6,-6,184,147);g.shadowColor='transparent';
    g.fillStyle='#fcf7e9';g.fillRect(-3,-3,178,141);
    g.translate(10,10);g.beginPath();g.rect(0,0,152,115);g.clip();
    g.fillStyle=light;g.fillRect(0,0,152,115);g.fillStyle=line;g.strokeStyle=line;g.lineWidth=2;g.lineCap='round';
    const curve=(coords)=>{g.beginPath();g.moveTo(coords[0],coords[1]);g.bezierCurveTo(...coords.slice(2));g.stroke()};
    function ellipse(x,y,rx,ry,angle=0,fill=false){
      g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);if(fill)g.fill();else g.stroke();
    }
    function leafPrint(x,y,angle,size){
      g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-15,-12,0,-29);g.quadraticCurveTo(14,-12,0,0);g.fill();g.restore();
    }
    switch(kind){
      case 'family':
        curve([36,122,50,73,71,41,108,5]);
        for(let i=0;i<5;i++){leafPrint(48+i*10,95-i*15,-.82,.9);leafPrint(52+i*10,87-i*15,.88,.86)}break;
      case 'toys':
        for(let i=0;i<4;i++){g.lineWidth=8;g.strokeStyle=[line,'#e4b46f','#87ada5','#cf998b'][i];
          g.beginPath();g.arc(76,88,49-i*10,Math.PI,0);g.stroke()}
        g.fillStyle='#efc66e';ellipse(126,21,10,10,0,true);break;
      case 'rocket':{
        const stars=[[11,79],[37,62],[68,70],[85,40],[111,20],[134,28]];
        g.beginPath();stars.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
        stars.forEach(([x,y],i)=>ellipse(x,y,i%2?4:3,i%2?4:3,0,true));
        g.fillStyle='#cda65e';ellipse(119,88,11,11,0,true);ellipse(119,88,20,5,-.35);break;
      }
      case 'ultrasound':
        for(let r=18;r<148;r+=10){g.lineWidth=r%20===8?3:1;g.beginPath();g.arc(75,-12,r,.93,2.21);g.stroke()}break;
      case 'cradle':
        ellipse(83,43,20,20,0,true);g.fillStyle=light;ellipse(90,35,18,18,0,true);
        for(let i=0;i<4;i++)curve([-8,66+i*9,45,103+i*8,111,85+i*8,163,53+i*9]);break;
      case 'ecg':
        g.globalAlpha=.4;g.lineWidth=.8;
        for(let x=0;x<152;x+=12)g.strokeRect(x,0,12,116);
        for(let y=0;y<115;y+=12)g.strokeRect(0,y,152,12);
        g.globalAlpha=1;g.lineWidth=2.7;g.beginPath();
        [[0,67],[37,67],[44,60],[51,67],[62,67],[68,75],[74,28],[81,87],[88,66],[103,66],[114,57],[125,66],[152,66]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();break;
      case 'lamp':
        for(let i=0;i<7;i++)curve([15,104-i*3,40+i*7,70,69+i*8,23,142,12+i*4]);break;
      case 'joint':
        for(let i=0;i<5;i++){g.beginPath();g.arc(42,82,20+i*10,-1.6,.24);g.stroke()}
        ellipse(42,82,5,5,0,true);curve([42,82,74,63,103,43,133,29]);break;
      case 'kidneys':
        for(const d of [-1,1]){g.save();g.translate(76+d*25,58);g.scale(d,1);
          for(let i=0;i<4;i++)curve([-7,-16,28,-62+i*7,32,50-i*7,-7,22]);g.restore()}break;
      case 'botany':
        for(const [x,y,r] of [[44,49,22],[106,76,15],[115,23,8]]){
          ellipse(x,y,r,r);ellipse(x,y,r*.58,r*.58);
          for(let i=0;i<14;i++){const t=i*Math.PI/7;ellipse(x+Math.cos(t)*(r+3),y+Math.sin(t)*(r+3),3,3,0,true)}
        }break;
      case 'thyroid':
        for(let i=0;i<5;i++){ellipse(56,58,14+i*3,26+i*4,-.54);ellipse(95,58,14+i*3,26+i*4,.54)}break;
      case 'abacus':
        for(let row=0;row<3;row++){
          const y=30+row*27;curve([12,y,52,y,100,y,139,y]);
          g.fillStyle=[line,'#c88c7a','#87a6a0'][row];
          for(let i=0;i<4;i++)ellipse(27+row*17+i*13,y,5,9,0,true)
        }break;
      case 'scope':
        for(let j=0;j<3;j++){g.save();g.translate(76,57);g.rotate(j*Math.PI/3);ellipse(0,0,54,18);g.restore()}
        ellipse(76,57,6,6,0,true);break;
      case 'optics':
        ellipse(60,58,33,33);ellipse(91,58,33,33);ellipse(60,58,26,26);ellipse(91,58,26,26);
        curve([7,82,42,71,105,47,146,34]);break;
      case 'arches':
        for(let i=0;i<6;i++)curve([10+i*8,103,13+i*5,-14+i*9,141-i*5,-14+i*9,142-i*8,103]);break;
    }
    g.restore();wall.map.needsUpdate=true;
  }
  function drawScreen(time=0){
    const g=display.ctx,W=384,H=208;
    g.setTransform(2,0,0,2,0,0);
    g.fillStyle='#0d282a';g.fillRect(0,0,W,H);
    if(kind==='ecg'){
      g.strokeStyle='#23494a';g.lineWidth=1;g.beginPath();
      for(let x=0;x<W;x+=16){g.moveTo(x,0);g.lineTo(x,H)}
      for(let y=0;y<H;y+=16){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
      const points=[[0,0],[.10,0],[.17,.12],[.23,0],[.35,0],[.39,-.15],[.43,.95],[.47,-.40],[.52,.04],[.61,0],[.71,.19],[.82,0],[1,0]];
      g.strokeStyle='#81f2b5';g.lineWidth=4;g.beginPath();
      for(let x=0;x<W;x+=2){
        const p=((x+time*.083)%145)/145;
        const i=points.findIndex(pair=>pair[0]>=p);
        const [u,a]=points[Math.max(0,i-1)], [v,b]=points[i];
        const y=114-67*(a+(b-a)*(p-u)/(v-u||1));
        if(x)g.lineTo(x,y);else g.moveTo(x,y);
      }
      g.stroke();g.fillStyle='#b9e8d2';g.font='600 25px sans-serif';g.fillText('EKG',18,32);
    }else{
      // A static illustrative sector scan with a depth scale on the console.
      g.save();g.translate(192,2);g.beginPath();g.moveTo(0,0);g.arc(0,0,202,.82,2.32);g.closePath();g.clip();
      g.fillStyle='#353f42';g.fillRect(-170,0,340,208);
      let seed=341;
      for(let y=2;y<207;y+=2)for(let x=-154;x<155;x+=2){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const depth=y-13*Math.sin(x*.024)-7*Math.sin(x*.048+.4);
        const band=Math.pow((1+Math.cos(depth*.075))/2,4);
        const cavity=Math.min(1,((x+15)/62)**2+((depth-116)/30)**2);
        const value=Math.round((22+69*band+113*(seed/4294967296))*cavity);
        g.fillStyle='rgb('+value+','+(value+5)+','+(value+7)+')';g.fillRect(x,y,2,2);
      }
      g.restore();
    }
    if(kind==='ultrasound'){
      g.fillStyle='#a1b9b8';
      for(let i=0;i<10;i++)g.fillRect(351,18+i*19,i%3?5:10,1.5);
    }
    display.map.needsUpdate=true;
    return display.ctx.canvas;
  }
  function configure(name,portraitCount){
    // Give larger teams the full back wall; keep the specialty illustration on the adjoining wall.
    const side=portraitCount>2;
    mural.rotation.y=side?-Math.PI/2:0;
    mural.scale.x=side?.74:1;
    mural.position.set(side?2.681:0,.045,side?-1.90:-3.982);
    const [type,light,line,tint]=themes[name];kind=type;accent=parseInt(tint.slice(1),16);
    props.clear();props.name=type;
    rim.material.opacity=0;rim.visible=false;
    makeProp();paintWall(light,line);
    if(kind==='ecg'||kind==='ultrasound')drawScreen();
    return {kind,animated:kind==='ecg',accent,ecgMonitor:kind==='ecg'?props:null};
  }
  return {configure,place,drawScreen,lightEcgRim,printedMaterials:[wallInk,screenInk]};
}
