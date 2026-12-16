// Sportowe auta low-poly (własne projekty): karoseria z przekrojów, płaskie cieniowanie. Przód w stronę -z.
const LP_MAT=()=>new THREE.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:55,specular:0x555555,side:THREE.DoubleSide});
function lpSiatka(g,tr){const p=[],k=[],c=new THREE.Color();for(const [a,b,d,kol] of tr){c.set(kol);for(const v of [a,b,d]){p.push(v[0],v[1],v[2]);k.push(c.r,c.g,c.b);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(k,3));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,LP_MAT());m.castShadow=true;g.add(m);return m;}
const LP_HASH=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
const LP_WZOR={
  pasy:(x,y,z)=>{const a=Math.abs(x);return a<.16||(a>.27&&a<.42);},
  szach:(x,y,z)=>((Math.floor(z*2.2)+Math.floor(x*2.2))&1)===0,
  ukos:(x,y,z)=>(Math.floor((z+Math.abs(x)*.9)*1.6)&1)===0,
  kamo:(x,y,z)=>LP_HASH(Math.floor(x*2.6),Math.floor(y*2.6),Math.floor(z*2.6))>.52,
  plomien:(x,y,z)=>{const t=Math.abs((((z*2.6)%2)+2)%2-1);return y<.5+.3*t&&z<1.4;},
  kropki:(x,y,z)=>{const f=v=>v-Math.floor(v)-.5;const a=f(x*2.4),b=f(y*2.4),c=f(z*2.4);return a*a+b*b+c*c<.07;},
  dwu:(x,y,z)=>y<.74};
const lpPodziel=(a,b,c,n)=>{if(!n)return[[a,b,c]];const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],ab=m(a,b),bc=m(b,c),ca=m(c,a);
  return[...lpPodziel(a,ab,ca,n-1),...lpPodziel(ab,b,bc,n-1),...lpPodziel(ca,bc,c,n-1),...lpPodziel(ab,bc,ca,n-1)];};
function lpAuto(o){const g=new THREE.Group(),{kol,pasy,os,R,prof}=o,tr=[];
  const WZ=o.wz&&LP_WZOR[o.wz],kol2=o.kol2||'#f2f2f0';
  const dodaj=(a,b,c,k)=>{if(WZ&&k===kol){for(const t of lpPodziel(a,b,c,2)){const x=(t[0][0]+t[1][0]+t[2][0])/3,y=(t[0][1]+t[1][1]+t[2][1])/3,z=(t[0][2]+t[1][2]+t[2][2])/3;tr.push([t[0],t[1],t[2],WZ(x,y,z)?kol2:k]);}}else tr.push([a,b,c,k]);};
  const W=Math.max(...prof.map(s=>s[1]));
  const wart=z=>{let i=0;while(i<prof.length-2&&prof[i+1][0]<z)i++;const a=prof[i],b=prof[i+1],t=(z-a[0])/(b[0]-a[0]);return a.map((v,j)=>v+(b[j]-v)*t);};
  let st=prof.map(s=>[...s,.26]);
  for(const zk of os){const r=R+.07;st=st.filter(s=>Math.abs(s[0]-zk)>r*1.2);for(const [dz,y0] of [[-r*1.2,.26],[-r*.8,R+.2],[0,R+.33],[r*.8,R+.2],[r*1.2,.26]])st.push([...wart(zk+dz),y0]);}
  st.sort((a,b)=>a[0]-b[0]);
  const ring=([z,w,yb,yc,y0])=>{const yb2=Math.max(yb,y0+.1),s=Math.min(.24,w*.3);
    const pol=[[0,y0],[w*.9,y0],[w,(y0+yb2)/2+.04],[w*.95,yb2],[w*.66,yc],[s,yc+.025],[.07,yc+.035]];
    return [...pol.map(p=>[p[0],p[1],z]),...pol.slice().reverse().map(p=>[-p[0],p[1],z])];};
  const ringi=st.map(ring),N2=ringi[0].length;
  for(let i=0;i<ringi.length-1;i++)for(let j=0;j<N2;j++){const a=ringi[i][j],b=ringi[i][(j+1)%N2],c=ringi[i+1][(j+1)%N2],d=ringi[i+1][j];
    const spod=j===0||j===N2-1,pas=pasy&&(j===5||j===7);const k=spod?'#15171c':pas?pasy:kol;dodaj(a,b,c,k);dodaj(a,c,d,k);}
  for(const [r,k] of [[ringi[0],kol],[ringi[ringi.length-1],kol]])for(let j=1;j<N2-1;j++)dodaj(r[0],r[j],r[j+1],k);
  // kabina: [z, wysokość, połowa szerokości na górze, połowa szerokości na dole]
  const kab=o.kab.map(([z,y,wt,wb])=>{const yb=wart(z)[3]-.03;return [[wb,yb,z],[wt,Math.max(y,yb),z],[.2,Math.max(y,yb)+.04,z],[-.2,Math.max(y,yb)+.04,z],[-wt,Math.max(y,yb),z],[-wb,yb,z]];});
  for(let i=0;i<kab.length-1;i++)for(let j=0;j<5;j++){const a=kab[i][j],b=kab[i][j+1],c=kab[i+1][j+1],d=kab[i+1][j];
    const bok=j===0||j===4,skraj=i===0||i===kab.length-2;const k=bok||skraj||o.szklanyDach?'#1c2638':(pasy&&j===2?pasy:(o.dach||kol));tr.push([a,b,c,k],[a,c,d,k]);}
  lpSiatka(g,tr);
  const przod=prof[0][0],tyl=prof[prof.length-1][0];
  const element=(w,h,l,x,y,z,k,ry,rx)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshPhongMaterial({color:k,flatShading:true,shininess:50}));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);m.castShadow=true;g.add(m);return m;};
  const lampa=(x,y,z,w,h,k,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.06),new THREE.MeshBasicMaterial({color:k}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;};
  const nos=wart(przod+.02),zad=wart(tyl-.02);
  for(const s of [-1,1]){if(o.okragle)for(const dx of [.14,-.14]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.06,8),new THREE.MeshBasicMaterial({color:0xfff6c8}));l.rotation.x=Math.PI/2;l.position.set(s*(nos[1]*.62+dx),nos[2]-.1,przod-.02);g.add(l);}
    else lampa(s*nos[1]*.66,nos[2]-.07,przod-.01,.42,.1,0xfff6c8,s*.22);
    lampa(s*zad[1]*.62,zad[2]-.1,tyl+.02,.46,.11,0x9a1212);
    const lz=o.kab[0][0]+.22,wl=wart(lz);element(.2,.11,.16,s*(wl[1]+.05),wl[2]+.12,lz,kol);
    element(.05,.14,(os[1]-os[0])-2*R-.2,s*(W-.03),.3,(os[0]+os[1])/2,'#15171c');}
  lampa(0,.45,przod-.015,nos[1]*.9,.17,0x0a0c10);lampa(0,.44,tyl+.015,zad[1]*1.1,.2,0x101216);
  if(o.wlot)element(.46,.07,.6,0,wart(przod+1)[3]+.04,przod+1,'#15171c');
  if(o.skrzydlo){const [h,k]=o.skrzydlo;element(W*1.9,.06,.36,0,zad[3]+h,tyl-.2,k||kol,0,-.08);for(const s of [-.6,.6])element(.07,h,.14,s,zad[3]+h/2,tyl-.22,'#15171c');}
  const stop=new THREE.Group();for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.46,.11,.07),new THREE.MeshBasicMaterial({color:0xff2a1a}));m.position.set(s*zad[1]*.62,zad[2]-.1,tyl+.03);stop.add(m);}stop.visible=false;g.add(stop);g.userData.ustawStop=v=>{stop.visible=!!v;};
  autoKola(g,[[-W+.13,os[0]],[W-.13,os[0]],[-W+.13,os[1]],[W-.13,os[1]]],R,.3);
  return g;}
// prof: [z, połowa szerokości, wysokość barku, wysokość maski/pokładu]
const SPORT={
 strzala:{nazwa:'BITLINE STRZAŁA',lak:'#c4161c',o:{kol:'#c4161c',os:[-1.45,1.3],R:.37,prof:[[-2.3,.62,.5,.52],[-1.9,.88,.62,.7],[-1.3,.97,.76,.82],[-.5,.9,.8,.9],[.5,.92,.86,.95],[1.3,1.0,.94,.98],[1.9,.93,.9,.96],[2.2,.8,.82,.9]],
   kab:[[-.55,.9,.6,.78],[.15,1.3,.54,.76],[.75,1.28,.52,.76],[1.75,.96,.5,.7]]}},
 klin:{nazwa:'BITLINE KLIN',lak:'#e8c81c',o:{kol:'#e8c81c',dach:'#15171c',os:[-1.35,1.4],R:.38,prof:[[-2.2,.7,.4,.42],[-1.7,.98,.56,.6],[-1.0,1.02,.7,.72],[-.2,.94,.72,.8],[.8,1.04,.84,.9],[1.5,1.06,.9,.94],[2.1,.96,.82,.88]],
   kab:[[-.95,.76,.52,.76],[0,1.16,.52,.74],[.6,1.17,.54,.76],[1.7,.94,.6,.72]]}},
 byk:{nazwa:'BITLINE BYK',lak:'#17181c',o:{kol:'#1d1f24',pasy:'#9aa0a8',wlot:true,okragle:true,os:[-1.5,1.45],R:.39,prof:[[-2.4,.94,.74,.82],[-2.0,1.0,.82,.9],[-.8,.98,.9,.98],[.4,.98,.94,1.0],[1.6,1.02,1.0,1.04],[2.4,.95,.95,1.02]],
   kab:[[-.5,.98,.68,.84],[.1,1.46,.62,.82],[1.0,1.46,.62,.82],[1.75,1.04,.62,.8]]}},
 ostrze:{nazwa:'BITLINE OSTRZE',lak:'#2ea32e',o:{kol:'#2ea32e',okragle:true,skrzydlo:[.34],os:[-1.35,1.3],R:.36,prof:[[-2.2,.6,.5,.54],[-1.8,.88,.66,.72],[-1.0,.94,.76,.84],[0,.9,.82,.92],[1.2,.98,.94,1.0],[2.0,.9,.92,1.0],[2.2,.78,.82,.9]],
   kab:[[-.6,.9,.58,.76],[.05,1.34,.52,.74],[.65,1.34,.5,.74],[1.45,1.0,.52,.72]]}},
 szafir:{nazwa:'BITLINE SZAFIR',lak:'#1450c8',o:{kol:'#1450c8',skrzydlo:[.3,'#1450c8'],wlot:true,os:[-1.4,1.35],R:.36,prof:[[-2.25,.84,.64,.7],[-1.8,.92,.74,.82],[-.8,.92,.86,.94],[.4,.92,.9,.98],[1.5,.96,.96,1.02],[2.25,.88,.9,.98]],
   kab:[[-.65,.93,.62,.8],[.1,1.42,.58,.78],[.9,1.42,.58,.78],[1.55,1.02,.6,.78]]}},
 perla:{nazwa:'BITLINE PERŁA',lak:'#d8dce2',o:{kol:'#d8dce2',szklanyDach:true,os:[-1.3,1.3],R:.35,prof:[[-2.1,.66,.54,.58],[-1.6,.9,.72,.78],[-.8,.9,.8,.86],[.3,.88,.86,.94],[1.3,.98,.96,1.04],[1.9,.9,.86,.92],[2.15,.72,.66,.72]],
   kab:[[-.75,.84,.56,.74],[0,1.34,.52,.72],[.6,1.38,.5,.72],[1.75,.94,.42,.6]]}},
};
for(const id in SPORT)AUTA[id]=()=>lpAuto(SPORT[id].o);
