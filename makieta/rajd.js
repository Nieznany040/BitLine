// Samochody rajdowe BitLine Rally (własne projekty, nazwy wymyślone): bazują na generatorze lpAuto z sport.js,
// dodają rajdowe wyposażenie: numery startowe, lampy dalekosiężne na pałąku, wlot na dachu, wloty na masce, błotniki, duże skrzydła.
window.LAKIER=(()=>{let D={};try{D=JSON.parse(localStorage.getItem('brt_lakier')||'{}')||{};}catch(e){}
  const zap=()=>{try{localStorage.setItem('brt_lakier',JSON.stringify(D));}catch(e){}};
  return {pobierz:id=>D[id]||{},ustaw(id,p){D[id]=Object.assign({},D[id],p);zap();},reset(id){delete D[id];zap();}};})();
function rajdAuto(o,id){const L=id?LAKIER.pobierz(id):{};if(L.k||(L.wz&&L.wz!=='fab')){o=Object.assign({},o);if(L.k)o.kol=L.k;if(L.wz&&L.wz!=='fab'){o.pasy=null;o.dach=null;o.wz=L.wz;o.kol2=L.k2||'#f2f2f0';}}
  const g=lpAuto(o),prof=o.prof,os=o.os,R=o.R,W=Math.max(...prof.map(s=>s[1]));
  const wart=z=>{let i=0;while(i<prof.length-2&&prof[i+1][0]<z)i++;const a=prof[i],b=prof[i+1],t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*t);};
  const przod=prof[0][0],tyl=prof[prof.length-1][0];
  const el=(w,h,l,x,y,z,k,rx)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshPhongMaterial({color:k,flatShading:true,shininess:40}));m.position.set(x,y,z);if(rx)m.rotation.x=rx;m.castShadow=true;g.add(m);return m;};
  const ciemny='#15171c',lam=0xfff2b8;
  /* numery startowe na drzwiach i dachu */
  const zd=(o.kab[1][0]+o.kab[2][0])/2-.05,wd=wart(zd),dl=Math.min(1.1,(o.kab[2][0]-o.kab[1][0])*.9);
  autoDrzwi(g,wd[1]+.004,zd-dl/2,zd+dl/2,.44,Math.min(.8,wd[2]-.02),o.nr,o.nrTlo||'#f4f4f4',o.nrKol||'#111');
  autoDach(g,.7,.6,Math.max(o.kab[1][1],o.kab[2][1])+.043,(o.kab[1][0]+o.kab[2][0])/2,o.nr,o.nrTlo||'#f4f4f4',o.nrKol||'#111');
  /* lampy dalekosiężne na pałąku przed maską */
  if(o.lampy!==false){const zl=przod+.55,yl=wart(zl)[3]+.075;el(.9,.03,.06,0,yl-.05,zl,ciemny);for(const x of [-.34,-.115,.115,.34]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.07,10),new THREE.MeshBasicMaterial({color:lam}));l.rotation.x=Math.PI/2;l.position.set(x,yl,zl-.02);g.add(l);}}
  /* wlot na dachu i wloty na masce */
  if(o.dachWlot!==false){const zr=o.kab[1][0]+.1,yr=o.kab[1][1]+.07;el(.32,.07,.4,0,yr,zr,ciemny);}
  const zm=przod+1.25;for(const s of [-1,1])el(.16,.025,.55,s*.3,wart(zm)[3]+.012,zm,ciemny,-.05);
  if(o.wlotMaska){el(.5,.07,.6,0,wart(przod+1.1)[3]+.04,przod+1.1,ciemny,-.06);}
  /* błotniki za kołami i szperacz na zderzaku */
  for(const s of [-1,1]){el(.025,.2,.34,s*(W-.12),.2,os[1]+R+.08,ciemny);el(.025,.2,.3,s*(W-.12),.2,os[0]+R+.04,ciemny);}
  if(o.haki)for(const s of [-.3,.3])el(.05,.05,.12,s,.36,przod-.04,'#d0261c');
  return g;}
/* o: kol (karoseria), dach, pasy, nr (numer), nrTlo/nrKol, skrzydlo [wysokość, kolor], prof/kab jak w sport.js */
const RAJD={
 szafir:{nazwa:'Sumaru Imprex WRX',o:{kol:'#1450c8',dach:'#1450c8',pasy:'#f2c230',nr:'5',nrTlo:'#f4f4f4',nrKol:'#1450c8',wlotMaska:true,skrzydlo:[.4,'#15171c'],okragle:true,os:[-1.42,1.35],R:.37,
   prof:[[-2.2,.72,.52,.56],[-1.75,.93,.7,.78],[-1.0,.97,.82,.88],[0,.94,.88,.96],[1.2,.97,.94,1.02],[2.0,.95,.95,1.0],[2.25,.82,.86,.92]],kab:[[-.7,.92,.58,.8],[0,1.38,.54,.78],[.85,1.38,.5,.76],[1.6,1.0,.5,.72]]}},
 strzala:{nazwa:'Mitsuro Lancet Evo IX',o:{kol:'#c0161c',dach:'#f2f2f0',pasy:'#f2f2f0',nr:'3',nrTlo:'#f4f4f4',nrKol:'#c0161c',wlotMaska:true,skrzydlo:[.44,'#15171c'],os:[-1.42,1.35],R:.37,
   prof:[[-2.25,.72,.5,.54],[-1.8,.92,.68,.76],[-1,.96,.82,.9],[0,.93,.88,.98],[1.2,.96,.95,1.03],[2,.94,.96,1.02],[2.2,.8,.86,.94]],kab:[[-.65,.92,.58,.8],[.05,1.36,.52,.76],[.8,1.36,.5,.76],[1.55,1,.52,.74]]}},
 klin:{nazwa:'Lancio Delto Integra',o:{kol:'#f2f2ee',dach:'#f2f2ee',pasy:'#1f3f8f',nr:'1',nrTlo:'#f4f4f4',nrKol:'#1f3f8f',wlotMaska:true,okragle:true,skrzydlo:[.3,'#1f3f8f'],os:[-1.3,1.15],R:.36,
   prof:[[-2,.78,.5,.56],[-1.6,.95,.74,.84],[-.7,.99,.88,.96],[.2,.96,.92,1],[1.4,.98,.96,1.04],[1.95,.92,.9,.98]],kab:[[-.6,1,.6,.8],[.1,1.4,.56,.78],[1.3,1.4,.54,.78],[1.85,1,.56,.76]]}},
 byk:{nazwa:'Audio Quattro S1',o:{kol:'#f2f2ee',dach:'#f2f2ee',pasy:'#c4161c',nr:'2',nrTlo:'#15171c',nrKol:'#f4f4f4',okragle:true,wlot:true,skrzydlo:[.5,'#15171c'],os:[-1.35,1.3],R:.38,
   prof:[[-2.2,.82,.56,.62],[-1.8,.95,.74,.84],[-.9,.97,.86,.94],[.1,.95,.9,.98],[1.3,.97,.96,1.02],[2,.92,.98,1.04]],kab:[[-.4,.94,.6,.8],[.25,1.32,.54,.78],[.95,1.32,.52,.78],[1.7,1.04,.52,.74]]}},
 ostrze:{nazwa:'Fordo Focal WRC',o:{kol:'#1f46b0',dach:'#f2f2f0',pasy:'#f2f2f0',nr:'8',nrTlo:'#f4f4f4',nrKol:'#1f46b0',wlotMaska:true,okragle:true,skrzydlo:[.42,'#f2f2f0'],os:[-1.3,1.25],R:.37,
   prof:[[-2.05,.68,.5,.54],[-1.65,.92,.68,.78],[-.8,.96,.84,.92],[.2,.94,.9,.98],[1.4,.96,.96,1.04],[1.95,.9,.92,.98]],kab:[[-.6,.94,.58,.8],[.05,1.38,.54,.78],[1.25,1.38,.52,.78],[1.85,1.04,.54,.76]]}},
 perla:{nazwa:'Citro C4 WRC',o:{kol:'#f2f2f0',dach:'#f2f2f0',pasy:'#d0201c',nr:'4',nrTlo:'#d0201c',nrKol:'#f4f4f4',wlotMaska:true,skrzydlo:[.4,'#d0201c'],os:[-1.3,1.25],R:.37,
   prof:[[-2.05,.7,.5,.54],[-1.65,.92,.7,.78],[-.8,.96,.84,.92],[.2,.94,.9,.98],[1.4,.96,.96,1.04],[1.95,.9,.9,.96]],kab:[[-.6,.94,.58,.8],[.05,1.34,.54,.78],[1.2,1.34,.52,.78],[1.85,1,.54,.76]]}},
 hatch:{nazwa:'Peugeon 206 WRC',o:{kol:'#2a6fd0',dach:'#f2f2f0',pasy:'#f2f2f0',nr:'1',nrTlo:'#f4f4f4',nrKol:'#2a6fd0',wlotMaska:true,okragle:true,skrzydlo:[.46,'#f2f2f0'],os:[-1.15,1.1],R:.36,
   prof:[[-1.75,.7,.5,.54],[-1.35,.92,.7,.8],[-.6,.96,.88,.96],[.3,.94,.94,1.02],[1.2,.96,.96,1.04],[1.7,.9,.92,1]],kab:[[-.5,.94,.58,.8],[0,1.42,.56,.78],[1.1,1.42,.54,.78],[1.6,1.06,.56,.78]]}},
 coupe:{nazwa:'Alpino Berlinetta 1600',o:{kol:'#1d4fa8',dach:'#f2f2f0',pasy:'#f2f2f0',nr:'7',nrTlo:'#f4f4f4',nrKol:'#1d4fa8',okragle:true,dachWlot:false,skrzydlo:[.3,'#f2f2f0'],os:[-1.35,1.3],R:.34,
   prof:[[-2.1,.64,.46,.5],[-1.6,.84,.62,.7],[-.8,.9,.74,.8],[.2,.88,.8,.88],[1.3,.9,.84,.9],[2,.8,.78,.84]],kab:[[-.4,.88,.56,.76],[.3,1.24,.5,.72],[1,1.22,.48,.72],[1.7,.9,.5,.68]]}},
 celika:{nazwa:'Toyoda Celika GT-Four',o:{kol:'#f2f2f0',dach:'#f2f2f0',pasy:'#d0201c',nr:'6',nrTlo:'#f4f4f4',nrKol:'#d0201c',wlotMaska:true,okragle:true,skrzydlo:[.34,'#d0201c'],os:[-1.38,1.3],R:.36,
   prof:[[-2.15,.68,.5,.54],[-1.7,.9,.66,.74],[-.9,.94,.78,.86],[.1,.92,.84,.92],[1.3,.94,.9,.98],[2.05,.86,.86,.92]],kab:[[-.6,.9,.58,.8],[.15,1.3,.54,.78],[.95,1.28,.5,.76],[1.85,.96,.5,.7]]}},
 fabula:{nazwa:'Skodar Fabula R5',o:{kol:'#7cc828',dach:'#f2f2f0',pasy:'#f2f2f0',nr:'9',nrTlo:'#f4f4f4',nrKol:'#2c5a10',wlotMaska:true,skrzydlo:[.38,'#15171c'],os:[-1.2,1.15],R:.35,
   prof:[[-1.9,.68,.5,.54],[-1.5,.9,.7,.8],[-.7,.94,.86,.94],[.2,.92,.92,1],[1.3,.94,.96,1.04],[1.8,.88,.9,.98]],kab:[[-.55,.94,.58,.8],[.05,1.4,.54,.78],[1.2,1.4,.52,.78],[1.7,1.04,.54,.76]]}},
 i20w:{nazwa:'Hyunday i21 WRC',o:{kol:'#12306a',dach:'#12306a',pasy:'#ff7a1a',nr:'11',nrTlo:'#ff7a1a',nrKol:'#12306a',wlotMaska:true,okragle:true,skrzydlo:[.42,'#ff7a1a'],os:[-1.22,1.18],R:.37,
   prof:[[-1.95,.7,.5,.54],[-1.55,.94,.7,.8],[-.75,.98,.86,.94],[.2,.96,.92,1],[1.3,.98,.96,1.04],[1.85,.92,.9,.98]],kab:[[-.55,.96,.58,.8],[.05,1.38,.54,.78],[1.2,1.38,.52,.78],[1.7,1.04,.54,.76]]}},
 reno5:{nazwa:'Renolt 5 Turbo Maxi',o:{kol:'#f0c020',dach:'#f0c020',pasy:'#15171c',nr:'12',nrTlo:'#15171c',nrKol:'#f0c020',dachWlot:false,okragle:true,wlot:true,skrzydlo:[.5,'#15171c'],os:[-1.12,1.15],R:.37,
   prof:[[-1.8,.7,.48,.52],[-1.4,.86,.66,.74],[-.5,.9,.8,.88],[.5,.98,.88,.96],[1.3,1.04,.94,1.02],[1.8,1,.9,.98]],kab:[[-.5,.9,.58,.8],[.1,1.34,.52,.78],[.9,1.32,.52,.8],[1.4,1,.58,.84]]}}
};
for(const id in RAJD)AUTA[id]=()=>rajdAuto(RAJD[id].o,id);
