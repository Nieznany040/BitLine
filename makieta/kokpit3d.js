/* ===== WIDOK Z FOTELA KIEROWCY – prawdziwy kokpit 3D =====
   Osobna scena rysowana po świecie. Oko kierowcy w (0,0,0), przód = -Z, jednostki w metrach. */
function KOKPIT3D(renderer){
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
let wl=true;try{wl=localStorage.getItem('brt_widok')!=='3';}catch(e){}
/* wnętrze każdego auta: kolory deski/foteli, wstawka (karbon, drewno, aluminium, guma), gałka lewarka i jego długość */
const STYL={
  strzala:{lak:0xc0161c,ak:0xffffff,h:1.2,deska:0x1a1d25,skora:0x2a2023,ciemny:0x15181f,panel:'karbon',galka:'metal',dl:0.85},
  klin:{lak:0xf2f2ee,ak:0x7ee8ff,h:1.2,deska:0x20242c,skora:0x2d3340,ciemny:0x171a21,panel:'alu',galka:'skora',dl:1.0},
  byk:{lak:0xf2f2ee,ak:0xff4a3a,h:1.2,deska:0x1c1f26,skora:0x3a2a22,ciemny:0x15181f,panel:'karbon',galka:'skora',dl:1.1},
  ostrze:{lak:0x1f46b0,ak:0x7ee8ff,h:1.2,deska:0x181c22,skora:0x202a44,ciemny:0x12161b,panel:'karbon',galka:'metal',dl:0.9},
  szafir:{lak:0x1450c8,ak:0xf2c230,h:1.2,deska:0x1b2233,skora:0x1c2540,ciemny:0x131a2a,panel:'alu',galka:'metal',dl:0.95},
  perla:{lak:0xf2f2f0,ak:0xff5a4a,h:1.2,deska:0x24282f,skora:0x3a2a2a,ciemny:0x1b1f26,panel:'karbon',galka:'metal',dl:0.9},
  celika:{lak:0xf2f2f0,ak:0xff5a4a,h:1.2,deska:0x262a31,skora:0x3a2a2a,ciemny:0x1b1f26,panel:'alu',galka:'skora',dl:1.0},
  fabula:{lak:0x7cc828,ak:0x7cc828,h:1.2,deska:0x1e2228,skora:0x262c34,ciemny:0x14181d,panel:'lak',galka:'metal',dl:0.9},
  i20w:{lak:0x12306a,ak:0xff7a1a,h:1.2,deska:0x141a2c,skora:0x1c2540,ciemny:0x101524,panel:'karbon',galka:'metal',dl:0.92},
  reno5:{lak:0xf0c020,ak:0xf0c020,h:1.2,deska:0x1a1c20,skora:0x2a2a2e,ciemny:0x121316,panel:'guma',galka:'metal',dl:0.8},
  hatch:{lak:0x159a62,ak:0x7ee8ff,h:1.25,deska:0x2b3549,skora:0x2d333f,ciemny:0x222a3a,panel:'lak',galka:'skora',dl:1},
  coupe:{lak:0xe8e0cc,ak:0xd0261c,h:1.15,deska:0x3a2a20,skora:0x6a3a24,ciemny:0x2a1f1a,panel:'drewno',galka:'drewno',dl:1.25,chrom:1},
  pickup:{lak:0xd8660f,ak:0xffb060,h:1.75,deska:0x3a3d3a,skora:0x4a4538,ciemny:0x2c2e2c,panel:'guma',galka:'skora',dl:1.6,uchwyt:1},
  buggy:{lak:0x8a2fd0,ak:0xffd21f,h:1.3,klatka:true,deska:0x1c1c20,skora:0x25252b,ciemny:0x131316,panel:'lak',galka:'metal',dl:1.0,uprzaz:1},
  busik:{lak:0x18a8c0,ak:0xf4f4f4,h:1.9,deska:0x4a4f55,skora:0x555a60,ciemny:0x34393f,panel:'guma',galka:'skora',dl:2.0,uchwyt:1},
  traktor:{lak:0x2f8a2a,ak:0xc8261c,h:2.1,traktor:true,deska:0x24282c,skora:0x1c1f22,ciemny:0x1a1d20,panel:'guma',galka:'duza',dl:2.4}};

const sc=new T.Scene(), cam=new T.PerspectiveCamera(64,16/9,.03,12);
cam.setViewOffset(1600,900,0,95,1600,900);
sc.add(new T.HemisphereLight(0xd5e4ff,0x232a3a,.95));
{const d=new T.DirectionalLight(0xfff0dd,.55);d.position.set(-.6,1,-.4);sc.add(d);}
/* Phong, nie Lambert: zimowa nakładka śniegu obejmuje materiały Lamberta, a w środku auta śniegu ma nie być */
const mat=(c,o)=>new T.MeshPhongMaterial(Object.assign({color:c,flatShading:true,shininess:6,specular:0x0a0e14},o||{}));
const LAK=mat(0x159a62,{side:T.DoubleSide}), AK=new T.MeshBasicMaterial({color:0x7ee8ff}),
      CIEMNY=mat(0x222a3a), DESKA=mat(0x2b3549), CZARNY=mat(0x0d1119), SKORA=mat(0x2d333f), METAL=mat(0xb8c2d2), REKAW=mat(0x2b3a5e), REKAWICA=mat(0x3c424f);
const siatka=(geo,m,p,rodzic)=>{const o=new T.Mesh(geo,m);if(p)o.position.set(p[0],p[1],p[2]);(rodzic||sc).add(o);return o;};
const pudlo=(w,h,d,m,p,r)=>siatka(new T.BoxGeometry(w,h,d),m,p,r);
const walec=(r1,r2,l,m,p,r,n)=>siatka(new T.CylinderGeometry(r1,r2,l,n||10),m,p,r);
const GORA=V(0,1,0), kier=V(0,0,0);
/* walec od punktu a do b (słupki, rury, ramiona) */
function rura(a,b,r1,r2,m,rodzic,n){const o=walec(r2,r1,1,m,null,rodzic,n||8);ustawRure(o,a,b);return o;}
function ustawRure(o,a,b){kier.subVectors(b,a);const l=kier.length()||1e-6;o.position.copy(a).addScaledVector(kier,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(GORA,kier.divideScalar(l));}
/* płaski wielokąt wyciągnięty w głąb (ściany deski) */
function ksztalt(pts,gl,m,z,rodzic){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new T.ExtrudeGeometry(s,{depth:gl,bevelEnabled:false});return siatka(g,m,[0,0,z],rodzic);}
function plotno(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new T.CanvasTexture(cv);t.anisotropy=4;return {cv,c:cv.getContext('2d'),t};}
const napis=(c,tx,x,y,px,kol,al)=>{c.fillStyle=kol;c.textAlign=al||'center';c.textBaseline='middle';c.font=`italic 700 ${px}px 'Chakra Petch',Arial,sans-serif`;c.fillText(tx,x,y);};
const tablica=(tex,w,h,p,rodzic,przezr)=>siatka(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:!!przezr}),p,rodzic);

/* ---------- deska rozdzielcza ---------- */
ksztalt([[-1.05,-.75],[-1.05,-.33],[-.52,-.295],[.16,-.295],[.34,-.33],[1.1,-.32],[1.1,-.75]],.06,DESKA,-1.02);
{const g=pudlo(2.15,.035,.30,CIEMNY,[.02,-.335,-1.09]);g.rotation.x=-.04;}
pudlo(.64,.012,.012,AK,[.66,-.352,-.952]);
for(const x of [.62,.86]){pudlo(.15,.062,.02,CZARNY,[x,-.405,-.95]);for(let i=0;i<3;i++)pudlo(.13,.006,.012,METAL,[x,-.385-i*.02,-.938]);}
/* schowek pasażera i tunel środkowy */
pudlo(.34,.13,.02,CIEMNY,[.76,-.52,-.95]);pudlo(.09,.014,.02,METAL,[.76,-.50,-.935]);
pudlo(.27,.09,.62,CIEMNY,[.415,-.548,-.69]);

/* ---------- zegary ---------- */
{const b=ksztalt([[-.33,-.47],[-.325,-.30],[-.25,-.247],[.125,-.247],[.2,-.30],[.205,-.47]],.045,CZARNY,-.958);void b;}
function tarcza(max,krok,czerw,opis,ak){const P=plotno(256,256),c=P.c;c.fillStyle='#070b12';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.strokeStyle='#8c98aa';c.lineWidth=6;c.beginPath();c.arc(128,128,122,0,7);c.stroke();
  const kat=v=>Math.PI*.75+v/max*Math.PI*1.5;if(czerw){c.strokeStyle='#e8302a';c.lineWidth=12;c.beginPath();c.arc(128,128,108,kat(czerw),kat(max));c.stroke();}
  for(let i=0;i<=max/krok;i++){const a=kat(i*krok),x=Math.cos(a),y=Math.sin(a);c.strokeStyle='#dfe8f4';c.lineWidth=5;c.beginPath();c.moveTo(128+x*114,128+y*114);c.lineTo(128+x*96,128+y*96);c.stroke();napis(c,String(i*krok),128+x*74,128+y*74,max>100?21:27,'#eef4ff');}
  napis(c,opis,128,180,20,ak);P.t.needsUpdate=true;return P.t;}
function zegar(x){const g=new T.Group();g.position.set(x,-.342,-.905);sc.add(g);
  const tw=siatka(new T.CircleGeometry(.082,40),new T.MeshBasicMaterial({color:0xffffff}),[0,0,0],g);
  siatka(new T.TorusGeometry(.084,.007,8,40),METAL,[0,0,.002],g);
  const ig=new T.Group();ig.position.z=.006;g.add(ig);pudlo(.076,.0055,.003,new T.MeshBasicMaterial({color:0xff4a32}),[.026,0,0],ig);
  siatka(new T.CircleGeometry(.011,20),new T.MeshBasicMaterial({color:0xc8d0dc}),[0,0,.012],g);
  return {tarcza:tw.material,set:(wart,max)=>{ig.rotation.z=-(Math.PI*.75+Math.min(1.02,Math.max(0,wart/max))*Math.PI*1.5);}};}
const ZL=zegar(-.21), ZP=zegar(.085);
const PB=plotno(128,192);tablica(PB.t,.072,.108,[-.0625,-.347,-.9]);
function rysujBieg(b,zmiana,v,kier){const c=PB.c,ak='#'+AK.color.getHexString();c.fillStyle='#05070b';c.fillRect(0,0,128,192);c.strokeStyle=zmiana?ak:'#3a465c';c.lineWidth=7;c.strokeRect(4,4,120,184);
  if(zmiana){c.fillStyle=kier==='dol'?'#ffb020':'#3cff6a';c.beginPath();if(kier==='dol'){c.moveTo(96,20);c.lineTo(116,20);c.lineTo(106,36);}else{c.moveTo(96,36);c.lineTo(116,36);c.lineTo(106,20);}c.fill();}
  napis(c,String(b),64,76,104,zmiana?ak:'#fff');napis(c,'BIEG',64,145,22,'#8fabce');napis(c,String(v),64,170,30,'#fff');PB.t.needsUpdate=true;}
const LAMPKI=[];for(let i=0;i<8;i++)LAMPKI.push(siatka(new T.SphereGeometry(.0085,8,6),new T.MeshBasicMaterial({color:0x222b3b}),[-.147+i*.024,-.262,-.905]));
/* komputer rajdowy na środku deski */
const PK=plotno(384,224);pudlo(.27,.165,.03,CZARNY,[.392,-.348,-.93]);tablica(PK.t,.245,.143,[.392,-.348,-.912]);
let ostKomp='';
function rysujKomp(){const cz=document.getElementById('czas').textContent,dm='DO METY '+Math.max(0,(META_I-A.idx)*DS/1000).toFixed(2).replace('.',',')+' KM',k=cz+dm;if(k===ostKomp)return;ostKomp=k;
  const c=PK.c;c.fillStyle='#04080f';c.fillRect(0,0,384,224);napis(c,'CZAS',24,36,28,'#8fabce','left');napis(c,cz,192,104,68,'#7ee8ff');napis(c,dm,192,180,32,'#eef4ff');PK.t.needsUpdate=true;}

/* ---------- kierownica ---------- */
const KOLO=new T.Group();KOLO.position.set(-.05,-.535,-.73);KOLO.rotation.x=-.32;sc.add(KOLO);
const OBR=new T.Group();KOLO.add(OBR);
const R=.2;
siatka(new T.TorusGeometry(R,.024,10,44),SKORA,null,OBR);
siatka(new T.TorusGeometry(R,.0252,10,6,.17),AK,null,OBR).rotation.z=Math.PI/2-.085;   /* znacznik góry */
for(const a of [Math.PI,0,-Math.PI/2])rura(V(0,0,-.008),V(Math.cos(a)*(R-.012),Math.sin(a)*(R-.012),0),.022,.016,METAL,OBR);
walec(.064,.07,.035,CIEMNY,[0,0,.004],OBR,20).rotation.x=Math.PI/2;
{const P=plotno(256,256);napis(P.c,'BITLINE',128,128,54,'#7ee8ff');P.t.needsUpdate=true;tablica(P.t,.115,.115,[0,0,.023],OBR,true);}
for(const a of [Math.PI*.93,.07*Math.PI]){const p=pudlo(.07,.03,.012,CZARNY,[Math.cos(a)*.11,Math.sin(a)*.11,-.02],OBR);void p;}   /* łopatki */
rura(V(-.05,-.56,-.75),V(-.05,-.66,-1.0),.035,.045,CZARNY);

/* ---------- ręce ---------- */
function dlon(strona){const g=new T.Group();sc.add(g);
  pudlo(.062,.072,.042,REKAWICA,[0,0,.022],g);
  for(let i=0;i<4;i++){const y=.027-i*.018;rura(V(-strona*.012,y,.04),V(-strona*.046,y,.018),.0095,.009,REKAWICA,g,6);rura(V(-strona*.046,y,.018),V(-strona*.04,y,-.022),.009,.0075,REKAWICA,g,6);}
  rura(V(-strona*.012,.03,.036),V(-strona*.038,.062,.012),.012,.0085,REKAWICA,g,6);
  pudlo(.064,.02,.046,AK,[0,-.044,.022],g);return g;}
const DL=dlon(-1), DP=dlon(1);
const ramie=()=>({przed:walec(.026,.037,1,REKAW,null,null,9),gora:walec(.037,.05,1,REKAW,null,null,9),lokiec:siatka(new T.SphereGeometry(.038,9,7),REKAW)});
const RL=ramie(), RP=ramie();
const nadg=V(0,0,0), lokiec=V(0,0,0), bark=V(0,0,0);
function ustawRamie(r,reka,strona,wyciag){nadg.set(0,-.048,.022).applyQuaternion(reka.quaternion).add(reka.position);
  bark.set(strona*.27,-.62,-.12);lokiec.set(strona*(.38-wyciag*.14),-.66+wyciag*.05,-.42-wyciag*.1);
  ustawRure(r.przed,lokiec,nadg);ustawRure(r.gora,bark,lokiec);r.lokiec.position.copy(lokiec);}

/* ---------- lewarek w kulisie ---------- */
const KUL=new T.Group();KUL.position.set(.41,-.5,-.73);KUL.rotation.x=.22;sc.add(KUL);
pudlo(.21,.012,.17,CZARNY,[0,0,0],KUL);
pudlo(.135,.003,.009,METAL,[0,.008,0],KUL);for(const x of [-.055,0,.055])pudlo(.009,.003,.1,METAL,[x,.008,0],KUL);
{const P=plotno(256,200),c=P.c;[[1,40,34],[3,128,34],[5,216,34],[2,40,168],[4,128,168],[6,216,168]].forEach(([n,x,y])=>napis(c,String(n),x,y,42,'#c8d6ea'));P.t.needsUpdate=true;
  tablica(P.t,.19,.155,[0,.0095,0],KUL,true).rotation.x=-Math.PI/2;}
const LEW=new T.Group();KUL.add(LEW);
const ROD=new T.Group();LEW.add(ROD);rura(V(0,0,0),V(0,.115,0),.011,.008,METAL,ROD);
/* mieszek lewarka: karbowany stożek na metalowej obejmie (przechyla się razem z lewarkiem) */
{const gum=mat(0x0b0e14,{shininess:2});walec(.021,.05,.062,gum,[0,.031,0],LEW,16);for(let i=0;i<4;i++)walec(.0235+i*.0065,.0235+i*.0065,.005,gum,[0,.014+i*.013,0],LEW,16).scale.set(1.04,1,1.04);
  walec(.054,.054,.006,METAL,[0,.002,0],LEW,16);}
const GG=new T.Group();LEW.add(GG);
const MGAL=mat(0x2d333f,{shininess:30}),MDREW=mat(0x7a4624,{shininess:70,specular:0x40281a});
const KN={skora:new T.Group(),metal:new T.Group(),drewno:new T.Group(),duza:new T.Group()};for(const k in KN)GG.add(KN[k]);
siatka(new T.SphereGeometry(.033,16,12),MGAL,[0,0,0],KN.skora);{const o=siatka(new T.TorusGeometry(.033,.0016,6,24),METAL,[0,0,0],KN.skora);o.rotation.x=Math.PI/2;}
walec(.0215,.0235,.058,METAL,[0,0,0],KN.metal,18);walec(.0245,.0245,.006,AK,[0,.012,0],KN.metal,18);siatka(new T.SphereGeometry(.0215,14,6,0,6.3,0,1.57),METAL,[0,.029,0],KN.metal);
siatka(new T.SphereGeometry(.031,18,14),MDREW,[0,.008,0],KN.drewno);walec(.016,.02,.014,METAL,[0,-.022,0],KN.drewno,14);
siatka(new T.SphereGeometry(.047,18,14),mat(0x090b0e,{shininess:50}),[0,.01,0],KN.duza);walec(.012,.012,.03,METAL,[0,-.03,0],KN.duza,8);
const PG=plotno(64,64);const gal=tablica(PG.t,.036,.036,[0,0,.034],GG,true);
const rysujGalke=b=>{PG.c.clearRect(0,0,64,64);napis(PG.c,String(b),32,34,48,'#fff');PG.t.needsUpdate=true;};
let galkaY=.023;
function lewarekStyl(S){const k=S.galka||'skora',dl=S.dl||1;for(const n in KN)KN[n].visible=n===k;ROD.scale.set(1,dl,1);GG.position.y=.135*dl;
  gal.visible=k!=='duza';gal.position.z=k==='metal'?.0235:k==='drewno'?.034:.0355;gal.position.y=k==='metal'?.012:0;galkaY=k==='duza'?.04:.023;}
const BRAMKI={1:[-1,1],2:[-1,-1],3:[0,1],4:[0,-1],5:[1,1],6:[1,-1]};   /* [kolumna, przód(+1)/tył(-1)] */
const ZNAK=siatka(new T.CircleGeometry(.0075,12),AK,[-.055,.0105,-.047],KUL);ZNAK.rotation.x=-Math.PI/2;   /* świecąca kropka przy aktywnym biegu */
const ZNAKR=siatka(new T.RingGeometry(.011,.0145,16),AK,[-.055,.0104,-.047],KUL);ZNAKR.rotation.x=-Math.PI/2;

/* ---------- nadwozie: słupki, dach, drzwi, fotel ---------- */
const ZWYKLE=new T.Group(), KLATKA=new T.Group();sc.add(ZWYKLE,KLATKA);
for(const s of [-1,1]){const x=s<0?-1:1.06;
  rura(V(x,-.36,-1.06),V(x*.54,.31,-.66),.05,.036,CIEMNY,ZWYKLE);
  rura(V(x*.965,-.335,-1.045),V(x*.52,.305,-.648),.008,.008,LAK,ZWYKLE);
  rura(V(x*.99,-.36,-1.04),V(x*.53,.31,-.65),.027,.027,METAL,KLATKA);
  rura(V(x*.53,.31,-.65),V(x*.6,.36,.3),.027,.027,METAL,KLATKA);
  rura(V(x*.9,-.34,-.2),V(x*.55,.34,-.05),.027,.027,METAL,KLATKA);}
rura(V(-.54,.31,-.65),V(.57,.31,-.65),.03,.03,METAL,KLATKA);rura(V(-.53,.31,-.65),V(.53,.34,0),.018,.018,METAL,KLATKA);
pudlo(1.2,.075,.07,CIEMNY,[.02,.338,-.665],ZWYKLE);
pudlo(1.3,.03,1.1,CIEMNY,[.02,.392,-.1],ZWYKLE);
for(const x of [-.78,1.1]){const s=x<0?-1:1;
  pudlo(.06,.36,1.5,CIEMNY,[x+s*.04,-.57,-.28]);pudlo(.07,.035,1.5,DESKA,[x+s*.015,-.385,-.28]);pudlo(.02,.016,.14,METAL,[x-s*.0,-.45,-.45]);
  pudlo(.05,.75,.09,CIEMNY,[x*.9,.02,.22],ZWYKLE);}
/* fotel pasażera – widać przy rozglądaniu */
pudlo(.34,.1,.38,SKORA,[.72,-.64,-.05]);{const o=pudlo(.34,.5,.09,SKORA,[.72,-.4,.2]);o.rotation.x=.18;pudlo(.05,.4,.095,AK,[.72,-.42,.19]).rotation.x=.18;pudlo(.18,.13,.07,SKORA,[.72,-.09,.27]);}
pudlo(2.1,.04,1.6,CZARNY,[.1,-.78,-.3]);

/* ---------- wyposażenie zależne od auta: wstawki, podłokietnik, pedały, buty ---------- */
const WST=[];   /* siatki wstawek, którym podmieniamy materiał */
function mwst(rodzaj){const P=plotno(128,128),c=P.c;
  if(rodzaj==='karbon'){c.fillStyle='#0b0d11';c.fillRect(0,0,128,128);for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){c.fillStyle=((x+y)/8)%2?'#1b1f28':'#13161d';c.fillRect(x,y,8,4);c.fillStyle=((x+y)/8)%2?'#13161d':'#1b1f28';c.fillRect(x,y+4,8,4);}}
  else if(rodzaj==='drewno'){const g=c.createLinearGradient(0,0,128,0);g.addColorStop(0,'#7a4a26');g.addColorStop(.5,'#946034');g.addColorStop(1,'#6e4020');c.fillStyle=g;c.fillRect(0,0,128,128);for(let i=0;i<46;i++){c.strokeStyle=`rgba(${40+i%30},${20+i%14},10,.35)`;c.lineWidth=1+(i%3)*.6;c.beginPath();const y=i*2.8;c.moveTo(0,y);c.bezierCurveTo(40,y+6*Math.sin(i),80,y-7*Math.cos(i),128,y+3);c.stroke();}}
  else if(rodzaj==='alu'){const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#aab3c0');g.addColorStop(.5,'#dfe5ee');g.addColorStop(1,'#8e98a7');c.fillStyle=g;c.fillRect(0,0,128,128);for(let y=0;y<128;y+=2){c.fillStyle=`rgba(255,255,255,${.07+.06*Math.sin(y)})`;c.fillRect(0,y,128,1);}}
  else{c.fillStyle='#16191f';c.fillRect(0,0,128,128);for(let y=0;y<128;y+=10){c.fillStyle='#1f232b';c.fillRect(0,y,128,4);}}
  P.t.wrapS=P.t.wrapT=T.RepeatWrapping;P.t.needsUpdate=true;return new T.MeshPhongMaterial({map:P.t,flatShading:true,shininess:rodzaj==='drewno'?60:rodzaj==='alu'?90:25,specular:rodzaj==='alu'?0x8890a0:0x303844});}
const MWST={karbon:mwst('karbon'),drewno:mwst('drewno'),alu:mwst('alu'),guma:mwst('guma'),lak:LAK};
{const w=(m)=>{WST.push(m);return m;};
  w(pudlo(1.32,.042,.012,LAK,[-.2,-.478,-.953]));          /* pas na desce */
  w(pudlo(.012,.13,.95,LAK,[-.708,-.5,-.56]));w(pudlo(.012,.13,.95,LAK,[1.098,-.5,-.56]));}   /* wstawki w drzwiach */
for(const s of [-1,1]){const x=s<0?-.7:1.08;pudlo(.05,.04,.5,SKORA,[x,-.4,-.3]);pudlo(.014,.05,.12,METAL,[x+s*.002,-.46,-.62]);}   /* podłokietniki i klamki */
/* siedzenie kierowcy za plecami: zagłówek i boki oparcia widać przy rozglądaniu */
pudlo(.5,.62,.09,SKORA,[-.02,-.42,.3]);pudlo(.2,.14,.08,SKORA,[-.02,-.02,.34]);for(const s of [-1,1])pudlo(.08,.4,.2,SKORA,[s*.27-.02,-.46,.22]);
const EXT={chrom:new T.Group(),uchwyt:new T.Group(),uprzaz:new T.Group(),traktor:new T.Group()};for(const k in EXT)sc.add(EXT[k]);
{const E=EXT.chrom;pudlo(1.32,.008,.006,METAL,[-.2,-.5,-.948],E);pudlo(1.32,.008,.006,METAL,[-.2,-.456,-.948],E);for(const x of [-.5,.2])walec(.012,.012,.01,METAL,[x,-.478,-.944],E,10).rotation.x=Math.PI/2;
  walec(.05,.05,.006,METAL,[.63,-.49,-.948],E,16).rotation.x=Math.PI/2;}   /* klasyk: chrom i zegarek */
{const E=EXT.uchwyt;rura(V(.72,.14,-.7),V(.76,.34,-.6),.012,.012,CZARNY,E);rura(V(.72,.14,-.7),V(.62,.12,-.72),.012,.012,CZARNY,E);   /* uchwyt nad pasażerem */
  pudlo(.46,.02,.05,CZARNY,[.4,-.31,-.92],E);}                                                                                      /* gumowa półka */
{const E=EXT.uprzaz;for(const s of [-.14,.14]){rura(V(s-.1,.22,.28),V(s*.55-.02,-.45,.1),.03,.03,mat(0xc8261c),E);}walec(.03,.03,.02,METAL,[-.02,-.45,.1],E,10);}
{const E=EXT.traktor;const zel=mat(0x15171a);
  pudlo(.42,.22,.8,zel,[-.98,-.48,.0],E);pudlo(.42,.22,.8,zel,[1.02,-.48,.0],E);                           /* błotniki tylnych kół */
  const o=pudlo(.54,.06,.5,mat(0x1c1f22,{shininess:30}),[-.02,-.56,.12],E);o.rotation.x=-.08;               /* siedzisko z amortyzacją */
  rura(V(.58,-.6,-.55),V(.6,-.2,-.62),.011,.011,METAL,E);siatka(new T.SphereGeometry(.03,10,8),mat(0xc8261c),[.6,-.18,-.62],E);   /* ręczny gaz */
  rura(V(.66,-.6,-.45),V(.7,-.28,-.5),.011,.011,METAL,E);siatka(new T.SphereGeometry(.026,10,8),mat(0xe0a020),[.7,-.26,-.5],E);     /* WOM */
  pudlo(.14,.1,.08,mat(0xe0a020),[-.58,-.33,-.85],E);}                                                       /* kogut/panel ostrzegawczy */
/* pedały: sprzęgło, hamulec, gaz – z podeszwami butów kierowcy */
const PEDALY=new T.Group();sc.add(PEDALY);const PED={};
function pedal(nazwa,x,szer,kol){const g=new T.Group();g.position.set(x,-.64,-.5);PEDALY.add(g);pudlo(szer,.13,.012,kol,[0,-.065,0],g);for(let i=0;i<4;i++)pudlo(szer*.9,.006,.014,METAL,[0,-.03-i*.026,.008],g);rura(V(0,0,0),V(0,.05,-.07),.006,.006,METAL,g);PED[nazwa]=g;}
pedal('sprz',-.19,.085,CZARNY);pedal('ham',-.05,.085,CZARNY);pedal('gaz',.09,.05,CZARNY);
pudlo(.12,.012,.22,CZARNY,[-.3,-.745,-.52]);   /* podnóżek */
const BUT=new T.Group();BUT.position.set(.09,-.735,-.34);PEDALY.add(BUT);   /* prawy but: gaz ⇄ hamulec */
{const sk=mat(0x14171c,{shininess:14});pudlo(.095,.07,.26,sk,[0,.035,-.1],BUT);pudlo(.1,.02,.27,mat(0xe8ecf2),[0,-.002,-.1],BUT);pudlo(.08,.09,.1,sk,[0,.1,.04],BUT);}
const BUTL=new T.Group();BUTL.position.set(-.19,-.735,-.34);PEDALY.add(BUTL);   /* lewy but: sprzęgło */
{const sk=mat(0x14171c,{shininess:14});pudlo(.095,.07,.26,sk,[0,.035,-.1],BUTL);pudlo(.1,.02,.27,mat(0xe8ecf2),[0,-.002,-.1],BUTL);pudlo(.08,.09,.1,sk,[0,.1,.04],BUTL);}

/* ---------- maska za szybą ---------- */
function maska(){const g=new T.BufferGeometry(),NX=14,NZ=6,pos=[],idx=[];
  for(let j=0;j<=NZ;j++){const v=j/NZ,d=1.12+v*1.55,w=1.12-v*.22;for(let i=0;i<=NX;i++){const u=i/NX*2-1;
      pos.push(u*w+.03,-.47-v*.085-u*u*.11+(Math.abs(u)<.34?.022:0),-d);}}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c2=a+NX+1,d2=c2+1;idx.push(a,b,c2,b,d2,c2);}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
const MASKA=new T.Group();sc.add(MASKA);
siatka(maska(),LAK,null,MASKA);
for(const s of [-1,1]){rura(V(s*.38+.03,-.452,-1.12),V(s*.3+.03,-.54,-2.66),.006,.006,METAL,MASKA);}
const PASY=new T.Group();MASKA.add(PASY);for(const x of [-.07,.13]){const o=pudlo(.09,.008,1.55,AK,[x,-.487,-1.9],PASY);o.rotation.x=-.055;}
const CIAGNIK=new T.Group();sc.add(CIAGNIK);
{const o=pudlo(.46,.34,1.5,LAK,[.03,-.66,-1.95],CIAGNIK);o.rotation.x=-.04;for(let i=0;i<6;i++)pudlo(.34,.012,.06,CZARNY,[.03,-.47-i*.008,-1.35-i*.2],CIAGNIK);
  rura(V(.36,-.6,-1.6),V(.36,.06,-1.6),.032,.032,CZARNY,CIAGNIK);walec(.045,.045,.05,METAL,[.36,.08,-1.6],CIAGNIK);}
/* wycieraczka */
const WYC=new T.Group();WYC.position.set(-.03,-.335,-1.13);sc.add(WYC);
pudlo(.56,.008,.008,CZARNY,[.28,0,0],WYC);pudlo(.42,.022,.01,CZARNY,[.38,-.012,.006],WYC);

/* ---------- lusterko z prawdziwym widokiem w tył ---------- */
const RT=new T.WebGLRenderTarget(320,112,{stencilBuffer:true});const lcam=new T.PerspectiveCamera(30,320/112,.5,90);
RT.texture.repeat.x=-1;RT.texture.offset.x=1;
const LUS=new T.Group();LUS.position.set(.36,.262,-.8);LUS.rotation.y=-.16;sc.add(LUS);
pudlo(.232,.092,.026,CZARNY,[0,0,0],LUS);tablica(RT.texture,.214,.074,[0,0,.0145],LUS);
rura(V(.36,.262,-.815),V(.36,.345,-.74),.008,.008,CZARNY);
const ZAW=new T.Group();ZAW.position.set(.36,.215,-.8);sc.add(ZAW);   /* choinka zapachowa na lusterku */
rura(V(0,0,0),V(0,-.05,0),.0012,.0012,METAL,ZAW);for(let i=0;i<3;i++){const s=new T.Shape(),w=.022+i*.006,y=-.062-i*.017;s.moveTo(-w,y-.011);s.lineTo(w,y-.011);s.lineTo(0,y+.016);siatka(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:0x2fbf5a,side:T.DoubleSide}),null,ZAW);}

/* ---------- animacja ---------- */
let bieg=1,poprz=1,an=1,ster=0,ostAuto='',drz=0,wyc=0,klatka=0,ostBieg='';
let kop=0,kopV=0,lx=0,ly=1,lvx=0,lvy=0,sprz=0,gazP=0,hamP=0,butX=0;let wah=0,wahV=0,tryb='norm',maxKmh=180;const RUCH=RUCH_KABINY(),MOC={wyl:0,norm:1,mocny:1.7};
try{const t=localStorage.getItem('brt_ruch');if(t in MOC)tryb=t;}catch(e){}
const GL={yaw:0,pitch:0,cy:0,cp:0,trzyma:false,x:0,y:0};let czas=.4,kierZm='gora';
const gladko=t=>t<=0?0:t>=1?1:t*t*(3-2*t), lerp=(a,b,t)=>a+(b-a)*t;
function lewarek(x,y){LEW.rotation.z=-x*.42;LEW.rotation.x=-y*.36;}
function droga(a,b,t){const A0=BRAMKI[a],B=BRAMKI[b],P=[A0,[A0[0],0],[B[0],0],B],L=[0];for(let i=1;i<4;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const d=t*L[3];let i=1;while(i<3&&L[i]<d)i++;const u=L[i]>L[i-1]?(d-L[i-1])/(L[i]-L[i-1]):1;return [lerp(P[i-1][0],P[i][0],u),lerp(P[i-1][1],P[i][1],u)];}
const naKole=new T.Vector3(),naGalce=new T.Vector3(),qK=new T.Quaternion(),qG=new T.Quaternion().setFromEuler(new T.Euler(-1.15,0,.25));
function chwyt(reka,kat){naKole.set(Math.cos(kat)*R,Math.sin(kat)*R,0);OBR.localToWorld(naKole);reka.position.copy(naKole);OBR.getWorldQuaternion(qK);reka.quaternion.copy(qK);reka.rotateZ(kat-(Math.cos(kat)<0?Math.PI:0));}
function zmienAuto(){ostAuto=AUTO;const S=STYL[AUTO]||STYL.hatch,ak='#'+new T.Color(S.ak).getHexString();LAK.color.set((window.LAKIER&&LAKIER.pobierz(AUTO).k)||S.lak);AK.color.setHex(S.ak);
  ZL.tarcza.map=tarcza(8,1,6.8,'x1000 RPM',ak);ZL.tarcza.needsUpdate=true;maxKmh=KRT_PARAMETRY(AUTO).vmax;maxKmh=maxKmh<60?60:maxKmh<=165?180:240;ZP.tarcza.map=tarcza(maxKmh,maxKmh/6,0,'KM/H',ak);ZP.tarcza.needsUpdate=true;
  DESKA.color.setHex(S.deska);SKORA.color.setHex(S.skora);CIEMNY.color.setHex(S.ciemny);const mw=MWST[S.panel]||LAK;WST.forEach(m=>m.material=mw);
  for(const k in EXT)EXT[k].visible=k==='traktor'?!!S.traktor:!!S[k];lewarekStyl(S);
  ZWYKLE.visible=!S.klatka&&!S.traktor;KLATKA.visible=!!(S.klatka||S.traktor);MASKA.visible=!S.traktor;CIAGNIK.visible=!!S.traktor;PASY.visible=AUTO==='coupe'||AUTO==='byk'||AUTO==='hatch';ostBieg='';}

function rysuj(dt){if(AUTO!==ostAuto)zmienAuto();klatka++;
  const v=Math.hypot(A.vx,A.vz),kmh=v*3.6,rpm=SIL.rpm,h=car.rotation.y,d=Math.max(dt,.001);
  if(SIL.bieg!==bieg){poprz=bieg;bieg=SIL.bieg;kierZm=SIL.kier;czas=kierZm==='dol'?.52:.4;an=an<czas*.75?czas*.2:0;kopV+=kierZm==='gora'?-.5:.55;lvy+=kierZm==='gora'?-3:2;}an=Math.min(czas,an+dt);
  kop+=kopV*Math.min(dt,.03);kopV+=(-kop*420-kopV*22)*Math.min(dt,.03);
  /* dodatni skręt = w lewo → kierownica obraca się przeciwnie do wskazówek zegara (rotation.z > 0) */
  /* ruch kabiny i głowy (sprężyny w ruch.js) */
  const i=A.idx,pr=samples[i].p,od=Math.abs((A.x-pr.x)*SIM.NX[i]+(A.z-pr.z)*SIM.NZ[i]),pol=SIM.wDrogi(i)/2,p=car.position;
  const R_=GRA_PAUZA?RUCH.o:RUCH.krok(dt,{x:p.x,y:p.y,z:p.z,kurs:h,vx:A.vx,vz:A.vz,wPowietrzu:A.wPowietrzu,pobocze:od>pol+2.2?2:od>pol+.8?1:0,obroty:rpm,ster:A.skretW||0,poslizg:A.poslizg||0,bieg:SIL.bieg},MOC[tryb]);
  /* dodatni skręt = w lewo → kierownica obraca się przeciwnie do wskazówek zegara (rotation.z > 0) */
  ster+=((A.skretW||0)-ster)*Math.min(1,dt*14);OBR.rotation.z=ster*1.1+R_.kier;
  drz+=dt*(8+v);wyc+=dt;
  zRamion(dt,v);
  ZL.set(rpm/1000,8);ZP.set(kmh,maxKmh);
  for(let i=0;i<8;i++)LAMPKI[i].material.color.setHex(rpm>6750?((klatka>>2)&1?0x4aa8ff:0x222b3b):rpm>3800+i*420?(i<3?0x3cff6a:i<6?0xffd21f:0xff3a2a):0x222b3b);
  const zm=an<czas,kb=bieg+'|'+zm+'|'+(zm?kierZm:'')+'|'+Math.round(kmh);if(kb!==ostBieg&&(klatka%3===0||!ostBieg.startsWith(bieg+'|'+zm))){ostBieg=kb;rysujBieg(bieg,zm,Math.round(kmh),kierZm);rysujGalke(bieg);}
  if(klatka%5===0||!ostKomp)rysujKomp();
  {const f=(wyc%4)/1.1;WYC.rotation.z=.06+(f<1?Math.sin(f*Math.PI)*1.5:0);}
  wahV+=(-wah*38-wahV*2.2-R_.bok*.9)*Math.min(dt,.033);wah=Math.max(-.9,Math.min(.9,wah+wahV*Math.min(dt,.033)));ZAW.rotation.z=wah;
  /* głowa względem kabiny: rozglądanie myszką, spojrzenie w zakręt/poślizg; przechył nadwozia widać głównie jako przechył świata */
  GL.cy+=((GL.trzyma?GL.yaw:0)-GL.cy)*Math.min(1,dt*9);GL.cp+=((GL.trzyma?GL.pitch:0)-GL.cp)*Math.min(1,dt*9);
  cam.position.set(R_.x,R_.y,R_.z);
  cam.rotation.set(GL.cp+R_.pochyl*.2+kop*.012,GL.cy+R_.patrz,-R_.przechyl*.2,'YXZ');}
function zRamion(dt,v){
  const t=an/czas,up=kierZm==='gora',sieg=t>=1?0:t<.2?gladko(t/.2):t<.75?1:1-gladko((t-.75)/.25);
  const g=t>=1?BRAMKI[bieg]:t<.2?BRAMKI[poprz]:droga(poprz,bieg,gladko((t-.2)/.42));
  /* lewarek na sprężynie: dobija do końca kulisy z małym odbiciem; drgania od silnika (słabsze, gdy trzyma go ręka) */
  const h=Math.min(dt,.02)/2;for(let k=0;k<2;k++){lvx+=((g[0]-lx)*1100-lvx*30)*h;lvy+=((g[1]-ly)*1100-lvy*30)*h;lx+=lvx*h;ly+=lvy*h;}
  const w=Math.pow(SIL.rpm/7000,2)*(.0045-.003*sieg)*(AUTO==='traktor'?2.2:1),ph=wyc*(55+SIL.rpm/55);
  lewarek(lx,ly);LEW.rotation.z+=w*Math.sin(ph);LEW.rotation.x+=w*Math.sin(ph*1.31+1);
  const lg=t>=1?bieg:t<.62?poprz:bieg;ZNAK.position.set(BRAMKI[bieg][0]*.055,.0105,-BRAMKI[bieg][1]*.047);ZNAKR.position.copy(ZNAK.position);ZNAK.visible=ZNAKR.visible=t>=.7||(klatka>>2&1);void lg;
  /* pedały: sprzęgło wciska się na czas zmiany, w górę gaz odpuszczony, w dół międzygaz; ruszanie – sprzęgło ślizga */
  const we=A.we||{},st=v*3.6<6&&we.gaz;
  let cs=t<1?gladko(Math.min(1,t/.16))*(1-gladko((t-.6)/.28)):0;if(st)cs=Math.max(cs,.55);
  let cg=we.gaz?1:0;if(t<1){if(up)cg*=1-gladko((t-.05)/.1)*(1-gladko((t-.55)/.2));else cg=Math.max(cg*.4,gladko((t-.3)/.08)*(1-gladko((t-.62)/.1)));}
  const k=Math.min(1,dt*18);sprz+=(cs-sprz)*k;gazP+=(cg-gazP)*k;hamP+=((we.ham?1:0)-hamP)*k;
  PED.sprz.rotation.x=-.55-sprz*.5;PED.gaz.rotation.x=-.5-gazP*.38;PED.ham.rotation.x=-.5-hamP*.5;
  butX+=((hamP>.5?-.05:.09)-butX)*Math.min(1,dt*14);BUT.position.x=butX;BUT.rotation.x=-.1-gazP*.28-hamP*.4;BUTL.rotation.x=-.1-sprz*.5;
  sc.updateMatrixWorld(true);
  chwyt(DL,Math.PI-.62-.14*sieg);
  chwyt(DP,.62);
  if(sieg>0){naGalce.set(0,GG.position.y+galkaY,.018);LEW.localToWorld(naGalce);DP.position.lerp(naGalce,sieg);DP.position.y+=sieg*(1-sieg)*.12;DP.quaternion.slerp(qG,sieg);}
  ustawRamie(RL,DL,-1,0);ustawRamie(RP,DP,1,sieg);}

/* świat patrzy tam, gdzie głowa kierowcy */
function glowa(camS){const o=RUCH.o;camS.rotateY(cam.rotation.y);camS.translateX(o.x);camS.translateY(o.y);camS.translateZ(o.z);
  camS.rotateX(GL.cp+o.pochyl);camS.rotateZ(o.przechyl);}
/* drugi przebieg: lusterko + kokpit nad narysowanym światem */
function nalozenie(){if(!wl||stan==='menu'||window.LOTUKR)return;
  if(klatka%(ROZDZ===1080?4:6)===0){const p=car.position,h=car.rotation.y,dx=-Math.sin(h),dz=-Math.cos(h),y=p.y+1.35;
    lcam.position.set(p.x-dx*.6,y,p.z-dz*.6);lcam.lookAt(p.x-dx*20,y-1.1,p.z-dz*20);
    /* lusterko widzi tylko 90 m za autem: kafle drzew/domów dalej niż to chowamy na czas tego przebiegu (mniej wywołań rysowania, brak skoku czasu klatki) */
    const kaf=typeof KAFLE!=='undefined'?KAFLE:[],zap=[];for(const im of kaf){zap.push(im.visible);if(im.visible){const kk=im.userData.kafel;im.visible=Math.abs(kk[0]-p.x)<150&&Math.abs(kk[1]-p.z)<150;}}
    renderer.setRenderTarget(RT);renderer.render(scene,lcam);renderer.setRenderTarget(null);
    for(let i=0;i<kaf.length;i++)kaf[i].visible=zap[i];}
  const ac=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(sc,cam);renderer.autoClear=ac;}

function przelacz(){wl=!wl;try{localStorage.setItem('brt_widok',wl?'1':'3');}catch(e){}camH=null;}
addEventListener('keydown',e=>{if(e.code==='KeyC'&&!(e.target&&e.target.tagName==='INPUT'))przelacz();});
document.getElementById('widokBtn').onclick=przelacz;
/* rozglądanie myszką: przytrzymaj przycisk i przeciągnij */
const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||!wl||stan==='menu')return;GL.trzyma=true;GL.x=e.clientX;GL.y=e.clientY;GL.yaw=GL.pitch=0;});
addEventListener('pointermove',e=>{if(!GL.trzyma)return;GL.yaw=Math.max(-.75,Math.min(.75,(GL.x-e.clientX)/420));GL.pitch=Math.max(-.3,Math.min(.25,(GL.y-e.clientY)/520));});
addEventListener('pointerup',()=>{GL.trzyma=false;});addEventListener('blur',()=>{GL.trzyma=false;});
return {odswiez(){ostAuto=null;},rysuj,przelacz,glowa,nalozenie,get wl(){return wl;},get ruch(){return tryb;},ustawRuch(t){if(t in MOC){tryb=t;RUCH.reset();try{localStorage.setItem('brt_ruch',t);}catch(e){}}},wys:()=>(STYL[AUTO]||STYL.hatch).h,
  test:{RUCH,OBR,LEW,cam,DL,DP,GL,get bieg(){return bieg;}}};}
