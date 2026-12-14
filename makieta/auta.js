// Pojazdy BitLine Rally. Przód w stronę -z. Prowadzenie każdego auta: tabela KRT_AUTA w fizyka.js.
function autoKola(g,lista,R,sz){g.userData.kola=[];
  for(const [x,z] of lista){const skr=new THREE.Group();skr.position.set(x,R,z);const tocz=new THREE.Group();pojKolo(tocz,0,0,R,sz);tocz.children.forEach(c=>c.position.y-=R);skr.add(tocz);g.add(skr);g.userData.kola.push({skr,tocz,przod:z<0});}
  g.userData.ustawKola=(kat,droga)=>{for(const k of g.userData.kola){if(k.przod)k.skr.rotation.y=kat;k.tocz.rotation.x=-droga/R;}};}
function autoLampy(g,W,y,zP,zT){const box=(x,z,kol,sw,sh)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sw,sh,.06),new THREE.MeshBasicMaterial({color:kol}));m.position.set(x,y,z);g.add(m);return m;};
  for(const s of [-1,1]){box(s*(W/2-.27),zP,0xfff6c8,.3,.14);box(s*(W/2-.24),zT,0x8a1010,.3,.14);}
  const stop=new THREE.Group();for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.14,.07),new THREE.MeshBasicMaterial({color:0xff2a1a}));m.position.set(s*(W/2-.24),y,zT+.01);stop.add(m);}stop.visible=false;g.add(stop);g.userData.ustawStop=on=>{stop.visible=!!on;};}
function autoDrzwi(g,X,z0,z1,y0,y1,numer,kolTla,kolTxt){for(const st of [1,-1])pojBok(g,st,X+.004,z0,z1,y0,y1,null,(c,zx,yy,w,h)=>{
    c.fillStyle=kolTla;c.fillRect(0,0,w,h);c.fillStyle=kolTxt;c.textAlign='center';c.textBaseline='middle';
    c.font=`bold ${h*.55}px Arial Black,Arial`;c.fillText(numer,w/2,h*.38);c.font=`bold ${h*.17}px Arial Black,Arial`;c.fillText('BITLINE RALLY',w/2,h*.82,w*.94);},800);}
function autoDach(g,szer,dl,y,z,napis,tlo,kol){const t=pojPlotno(512,512,(c,w,h)=>{c.fillStyle=tlo;c.fillRect(0,0,w,h);c.fillStyle=kol;c.textAlign='center';c.textBaseline='middle';c.font='bold 220px Arial Black,Arial';c.fillText(napis,w/2,h/2);});
  pojPlaska(g,szer,dl,t,[0,y,z],[-Math.PI/2,0,0]);}
function szybyBok(g,X,PR,z0,z1,y0,y1){for(const st of [1,-1])pojBok(g,st,X+.004,z0,z1,y0,y1,PR,(c,zx,yy,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1b2434');gr.addColorStop(.5,'#3d5270');gr.addColorStop(1,'#1b2434');c.fillStyle=gr;c.fillRect(0,0,w,h);},800);}
function szybaPoprzeczna(g,w,a,b){const dz=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dz,dy);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,L*.86),new THREE.MeshPhongMaterial({color:0x22304a,shininess:90,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
  const nz=-dy/L,ny=dz/L,s=ny<0?-1:1;m.position.set(0,(a[1]+b[1])/2+s*ny*.11,(a[0]+b[0])/2+s*nz*.11);m.rotation.x=Math.atan2(dz,dy);g.add(m);}


const SZK=[[0,0]];
function kabina(g,W,K,okno,lak,a,b,c,d){pojBryla(g,K,W,.08,lak);
  szybyBok(g,W/2,okno,okno[0][0]-.02,okno[okno.length-1][0]+.02,okno[0][1],okno[1][1]);
  if(a)szybaPoprzeczna(g,W-.26,a,b);if(c)szybaPoprzeczna(g,W-.26,c,d);}
function czesc(g,w,h,l,x,y,z,kol){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),pojLak(kol));m.position.set(x,y,z);m.castShadow=true;g.add(m);pojObrys(g,m,.03);return m;}
function hatch(){const g=new THREE.Group(),W=1.82,X=W/2,L=pojLak(0x159a62,{shininess:70});
  pojBryla(g,[[-1.95,.34],[-1.95,.72],[-1.6,.86],[-.7,.98],[1.6,1.02],[1.95,.92],[1.95,.34]],W,.11,L);
  kabina(g,W-.18,[[-.75,.95],[-.1,1.5],[1.25,1.46],[1.8,1.0]],[[-.55,1.03],[-.05,1.41],[1.15,1.39],[1.55,1.05]],L,[-.75,1],[-.1,1.5],[1.25,1.46],[1.8,1.02]);
  czesc(g,1.7,.07,.42,0,1.6,1.45,0x17181a);for(const s of [-.55,.55])czesc(g,.08,.16,.1,s,1.5,1.42,0x17181a);
  for(const s of [-1,1])czesc(g,.16,.2,.7,s*(X+.01),.6,-1.25,0x17181a),czesc(g,.16,.2,.7,s*(X+.01),.6,1.25,0x17181a);
  czesc(g,.3,.03,1.3,0,1.05,-1.25,0xf4f4f4);
  autoDrzwi(g,X,-.6,.6,.44,.92,'7','#f4f4f4','#0b5a39');autoDach(g,.9,.8,1.6,.5,'7','#f4f4f4','#0b5a39');
  autoKola(g,[[-X+.02,-1.25],[X-.02,-1.25],[-X+.02,1.25],[X-.02,1.25]],.36,.28);autoLampy(g,W,.66,-2.08,2.08);return g;}
function coupe(){const g=new THREE.Group(),W=1.7,X=W/2,L=pojLak(0xf2ead6,{shininess:70});
  pojBryla(g,[[-2.2,.3],[-2.2,.56],[-1.7,.72],[-.3,.82],[1.5,.9],[2.15,.84],[2.15,.3]],W,.13,L);
  kabina(g,W-.3,[[-.35,.8],[.25,1.24],[.95,1.24],[1.8,.88]],[[-.12,.89],[.3,1.16],[.95,1.16],[1.4,.93]],L,[-.35,.84],[.25,1.24],[.95,1.24],[1.8,.9]);
  for(const s of [-.22,.22]){czesc(g,.2,.02,1.5,s,.93,-1.1,0xd0261c);czesc(g,.2,.02,.62,s,1.34,.6,0xd0261c);}
  czesc(g,1.6,.07,.22,0,1.04,2.08,0xd0261c);
  autoDrzwi(g,X,-.35,.75,.4,.78,'33','#d0261c','#fff6e0');
  autoKola(g,[[-X+.02,-1.45],[X-.02,-1.45],[-X+.02,1.35],[X-.02,1.35]],.33,.26);autoLampy(g,W,.55,-2.33,2.28);return g;}
function pickup(){const g=new THREE.Group(),W=1.9,X=W/2,L=pojLak(0xe0701a);
  pojBryla(g,[[-2.3,.6],[-2.3,1.02],[-2.0,1.14],[-.9,1.18],[.55,1.18],[.55,.6]],W,.09,L);
  pojBryla(g,[[.55,.6],[.55,.82],[2.3,.82],[2.3,.6]],W,.05,pojLak(0x2a2c30));
  for(const s of [-1,1])czesc(g,.12,.34,1.75,s*(X-.06),.98,1.42,0xe0701a);czesc(g,W,.34,.12,0,.98,2.24,0xe0701a);
  kabina(g,W-.12,[[-.95,1.15],[-.55,1.85],[.5,1.85],[.55,1.15]],[[-.74,1.25],[-.47,1.74],[.36,1.74],[.4,1.25]],L,[-.95,1.18],[-.55,1.85]);
  czesc(g,1.3,.08,.14,0,2.0,-.35,0x17181a);for(const s of [-.5,-.17,.17,.5])czesc(g,.2,.14,.1,s,2.03,-.42,0xfff2b0);
  const k=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.28,20),pojLak(0x18191b));k.position.set(0,.98,1.45);g.add(k);pojObrys(g,k,.04);
  autoDrzwi(g,X,-.8,.45,.66,1.12,'48','#1c1d21','#ffb060');
  autoKola(g,[[-X,-1.5],[X,-1.5],[-X,1.5],[X,1.5]],.47,.36);autoLampy(g,W,.88,-2.42,2.36);return g;}
function buggy(){const g=new THREE.Group(),W=1.3,X=W/2,L=pojLak(0x8a2fd0,{shininess:80});
  pojBryla(g,[[-1.6,.4],[-1.6,.56],[-.7,.8],[.9,.84],[1.2,.66],[1.2,.4]],W,.14,L);
  for(const s of [-.55,.55]){czesc(g,.08,.95,.08,s,1.25,-.25,0x2a2c30);czesc(g,.08,.95,.08,s,1.25,.75,0x2a2c30);czesc(g,.08,.08,1.08,s,1.72,.25,0x2a2c30);}
  for(const z of [-.25,.75])czesc(g,1.18,.08,.08,0,1.72,z,0x2a2c30);
  czesc(g,1.0,.05,.7,0,1.77,.25,0xffd21f);autoDach(g,.8,.55,1.81,.25,'9','#ffd21f','#2a1040');
  const k=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10),pojLak(0xf4f4f4));k.position.set(0,1.18,.2);g.add(k);pojObrys(g,k,.04);
  czesc(g,.7,.3,.5,0,.86,1.3,0x55595f);
  autoKola(g,[[-X-.28,-1.2],[X+.28,-1.2],[-X-.3,1.05],[X+.3,1.05]],.44,.34);autoLampy(g,W,.62,-1.74,1.32);return g;}
function busik(){const g=new THREE.Group(),W=1.85,X=W/2,L=pojLak(0x18a8c0);
  const PR=[[-2.15,.42],[-2.15,1.05],[-1.65,1.98],[2.15,1.98],[2.15,.42]];pojBryla(g,PR,W,.14,L);
  szybyBok(g,X,[[-1.75,1.25],[-1.45,1.75],[1.9,1.75],[1.9,1.25]],-1.77,1.92,1.25,1.75);
  szybaPoprzeczna(g,W-.34,[-2.15,1.1],[-1.65,1.98]);
  czesc(g,1.4,.06,1.9,0,2.17,.6,0x2a2c30);for(const z of [.1,.9])czesc(g,.7,.24,.6,0,2.32,z,0xc8a060);
  autoDrzwi(g,X,-.9,.9,.52,1.18,'81','#f4f4f4','#0a5c6c');autoDach(g,1.2,.9,2.14,-.95,'81','#f4f4f4','#0a5c6c');
  autoKola(g,[[-X+.02,-1.45],[X-.02,-1.45],[-X+.02,1.4],[X-.02,1.4]],.38,.28);autoLampy(g,W,.75,-2.3,2.3);return g;}
function traktor(){const g=new THREE.Group(),L=pojLak(0x2f8a2a),C=pojLak(0xc8261c);
  pojBryla(g,[[-1.75,.62],[-1.75,1.28],[-.2,1.36],[-.2,.62]],.82,.08,L);
  pojBryla(g,[[-.3,.6],[-.3,1.05],[1.3,1.05],[1.3,.6]],1.0,.06,L);
  for(const s of [-.5,.5])for(const z of [0,1.05])czesc(g,.07,1.05,.07,s,1.58,z,0x2a2c30);
  czesc(g,1.25,.14,1.35,0,2.16,.52,0xc8261c);autoDach(g,.9,.8,2.24,.52,'1','#f4f4f4','#1c4a18');
  czesc(g,.1,.8,.1,.28,1.7,-.65,0x2a2c30);
  for(const s of [-1,1])czesc(g,.4,.1,.9,s*.86,1.5,.85,0xc8261c);
  g.userData.kola=[];const kolo=(x,z,R,sz)=>{const s=new THREE.Group();s.position.set(x,R,z);const t=new THREE.Group();pojKolo(t,0,0,R,sz);t.children.forEach(c=>c.position.y-=R);s.add(t);g.add(s);g.userData.kola.push({s,t,R,p:z<0});};
  for(const x of [-.62,.62])kolo(x,-1.25,.38,.24);for(const x of [-.86,.86])kolo(x,.85,.72,.42);
  g.userData.ustawKola=(kat,droga)=>{for(const k of g.userData.kola){if(k.p)k.s.rotation.y=kat;k.t.rotation.x=-droga/k.R;}};
  autoLampy(g,1.0,1.0,-1.88,1.38);return g;}
const AUTA={hatch,coupe,pickup,buggy,busik,traktor};
function budujAuto(kto){const g=(AUTA[kto]||hatch)();g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
// duch: to samo auto, całe w jednym półprzezroczystym kolorze
function budujDucha(kto){const g=budujAuto(kto),m=new THREE.MeshBasicMaterial({color:0x7ff3ff,transparent:true,opacity:.35,depthWrite:false});g.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=false;}});return g;}
