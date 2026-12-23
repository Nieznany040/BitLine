/* ===== BitLine Rally: interfejs monet, blokady aut, tuning i garaż 3D z roletą (ładowane po menu.js) ===== */
(()=>{
const $=id=>document.getElementById(id),menu=$('menu'),ekr=$('ekran'),M=window.__MENU;
const fm=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
const mk=(tag,cls,html,par)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(par)par.appendChild(e);return e;};
const tonOK=()=>window.DZW&&DZW.ok&&!DZW.wycisz;
/* ---------- krótkie dźwięki sklepu ---------- */
function dzw(typ){if(!tonOK())return;const t=DZW.ctx.currentTime+.01;
  if(typ==='kup'){nuta(t,'triangle',1318,1318,.12,.09);nuta(t+.09,'triangle',1760,1760,.13,.2);for(let i=0;i<5;i++)trzask(t+.03*i,'highpass',3500,5000,.1,.025,2);nuta(t+.02,'sine',140,60,.16,.14);}
  else if(typ==='klucz'){for(let i=0;i<6;i++){trzask(t+i*.045,'bandpass',2600+i*60,1800,.14,.03,6);nuta(t+i*.045,'square',420,260,.03,.02);}}
  else if(typ==='brak'){nuta(t,'square',150,95,.1,.16);nuta(t+.12,'square',110,70,.1,.2);}
  else if(typ==='hydr'){trzask(t,'bandpass',2200,600,.2,.35,1.5);nuta(t,'sine',90,60,.08,.3);}
  else if(typ==='rola'){trzask(t,'bandpass',420,150,.34,.55,1.2);for(let i=0;i<8;i++)nuta(t+i*.065,'square',190+i*6,120,.045,.04);nuta(t+.5,'sine',100,40,.3,.2);}
  else if(typ==='klik'){trzask(t,'bandpass',2400,1200,.12,.03,3);}}
function toast(t,kol){let e=$('sklepToast');if(!e)e=mk('div',null,'',ekr),e.id='sklepToast';e.textContent=t;e.style.borderColor=kol||'#7ee8ff';e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600);}

/* ---------- licznik monet ---------- */
const chip=(id)=>`<span class="mon" id="${id}"><i></i><b>0</b></span>`;
const lNag=menu.querySelector('.lNag');lNag.insertAdjacentHTML('beforeend',chip('mChipL'));
function monOdsw(){document.querySelectorAll('.mon b').forEach(b=>{const w=fm(EKO.m);if(b.textContent!==w){b.textContent=w;b.parentNode.classList.remove('pulsuje');void b.parentNode.offsetWidth;b.parentNode.classList.add('pulsuje');}});}

/* ---------- przyciski w lobby ---------- */
const gar=menu.querySelector('[data-e=garaz]');
const bT=mk('button','wroc','TUNING',gar);bT.id='tuningBtn';bT.style.left='290px';
const bW=mk('button','wroc','WYZWANIA',gar);bW.id='wyzBtn';bW.style.left='500px';

/* ---------- blokada aut i wzorów ---------- */
function dekoruj(){
  menu.querySelectorAll('.auto').forEach(k=>{const id=k.dataset.auto,mam=EKO.mam(id),em=k.querySelector('em');k.classList.toggle('zbl',!mam);
    if(!k._ok)k._ok=em&&em.textContent;if(em){const w=mam?k._ok:fm(EKO.cenyAut[id]||0)+' monet · zablokowane';if(em.textContent!==w)em.textContent=w;}});
  const mam=EKO.mam(AUTO),g=menu.querySelector('.lGot');
  if(g){const w=mam?'GOTOWY ↵':'KUP · '+fm(EKO.cenyAut[AUTO]||0);if(g.textContent!==w){g.textContent=w;}g.classList.toggle('kup',!mam);}
  const j=menu.querySelector('[data-e=garaz] .jedz');if(j){const w=mam?'START WYŚCIGU ▶':'ODBLOKUJ AUTO 🔒';if(j.textContent!==w)j.textContent=w;j.classList.toggle('zbl',!mam);}
  const ok=$('lAutoNazwa');
  menu.querySelectorAll('#lLak button[data-wz]').forEach(b=>{const w=b.dataset.wz,mam=EKO.mamWzor(w);b.classList.toggle('zbl',!mam);
    if(!mam&&!b.querySelector('small'))b.insertAdjacentHTML('beforeend',`<small>${fm(EKO.cenyWz[w])}</small>`);});
  monOdsw();}
setInterval(dekoruj,250);
new MutationObserver(dekoruj).observe($('lLak'),{childList:true});
EKO.na(()=>{dekoruj();});

menu.addEventListener('click',e=>{
  const g=e.target.closest('.lGot');
  if(g&&!EKO.mam(AUTO)){e.stopImmediatePropagation();e.preventDefault();const c=EKO.cenyAut[AUTO],r=EKO.kupAuto(AUTO);
    if(r==='ok'){dzw('kup');toast('Odblokowano: '+AUTA_NAZWY[AUTO],'#7cff8a');M.odswiez();}else{dzw('brak');toast('Brakuje '+fm(c-EKO.m)+' monet','#ff6a5e');}return;}
  const j=e.target.closest('[data-e=garaz] .jedz');
  if(j&&!EKO.mam(AUTO)){e.stopImmediatePropagation();e.preventDefault();dzw('brak');toast('Odblokuj to auto albo wybierz inne – kupisz je przyciskiem przy podglądzie','#ffc933');}
  const w=e.target.closest('#lLak button[data-wz]');
  if(w&&!EKO.mamWzor(w.dataset.wz)){e.stopImmediatePropagation();e.preventDefault();const wz=w.dataset.wz,c=EKO.cenyWz[wz],r=EKO.kupWzor(wz);
    if(r==='ok'){dzw('kup');toast('Odblokowano wzór: '+w.textContent.replace(/\d|\s/g,''),'#7cff8a');M.odswiez();setTimeout(()=>{const b=document.querySelector(`#lLak button[data-wz="${wz}"]`);if(b)b.click();},40);}
    else{dzw('brak');toast('Brakuje '+fm(c-EKO.m)+' monet na ten wzór','#ff6a5e');}}
},true);
const sg2=startGry;startGry=function(){if(!EKO.mam(AUTO)){dzw('brak');toast('To auto jest zablokowane – odblokuj je w garażu','#ffc933');if(M.ekran()!=='garaz')M.pokaz('garaz');return;}return sg2.apply(this,arguments);};

/* ---------- okno wyzwań ---------- */
const wy=mk('div','',null,gar.parentNode.querySelector('[data-e=garaz]'));wy.id='wyzOkno';
wy.innerHTML='<div class="wp"><h3>WYZWANIA DNIA</h3><div class="wTr" id="wTr"></div><div id="wLista"></div><div class="wZas"><b>Jak zarabiać monety</b><ul>'+
 '<li>Ukończenie trasy: 100–500 zależnie od trudności (kolejny przejazd tej samej trasy pod rząd: −15%, minimum 40%)</li><li>Nowy rekord +50%, blisko rekordu +20%</li><li>Czysta jazda do +100, drift powyżej 2 s +5, skok +10 (limit 100)</li><li>Pierwsze ukończenie trasy +300, pierwszy przejazd dnia ×2</li></ul></div><button id="wyzOk" class="lok">ZAMKNIJ</button></div>';
function wyzOdsw(){$('wTr').textContent=TRASA.pora+' · '+TRASA.nazwa;
  $('wLista').innerHTML=EKO.wyzwania().map(w=>`<div class="wW${w.zrobione?' ok':''}"><i>${w.zrobione?'✔':''}</i><span>${w.opis}</span><b>+${w.n}</b></div>`).join('')+`<div class="wW bon${EKO.stan().dzien===EKO.dzis()?' ok':''}"><i>${EKO.stan().dzien===EKO.dzis()?'✔':''}</i><span>Bonus dnia: pierwszy przejazd daje ×2 monet</span><b>${EKO.stan().dzien===EKO.dzis()?'użyty':'×2'}</b></div>`;}
bW.onclick=()=>{wyzOdsw();wy.classList.add('on');window.KARTA_ZABLOK=true;dzw('klik');$('wyzOk').focus();};
$('wyzOk').onclick=()=>{wy.classList.remove('on');window.KARTA_ZABLOK=false;dzw('klik');bW.focus({preventScroll:true});};

/* ---------- panel nagrody po mecie ---------- */
const nag=mk('div',null,'',ekr);nag.id='nagroda';
window.nagrodaPokaz=function(n){nag.innerHTML='<h4>NAGRODA</h4>'+n.w.map((r,i)=>`<div class="nw" style="animation-delay:${.35+i*.22}s"><span>${r[0]}</span><b>+${fm(r[1])}</b></div>`).join('')+
  `<div class="nS" style="animation-delay:${.5+n.w.length*.22}s"><span>RAZEM</span><b><i></i>+${fm(n.suma)}</b></div><div class="nSaldo" style="animation-delay:${.7+n.w.length*.22}s">Saldo: ${fm(EKO.m)} monet</div>`;
  nag.classList.add('on');if(tonOK()){const t=DZW.ctx.currentTime+.4;for(let i=0;i<Math.min(n.w.length,6);i++)nuta(t+i*.22,'triangle',880+i*110,880+i*110,.07,.12);nuta(t+(n.w.length)*.22+.1,'triangle',1760,1760,.1,.3);}};
setInterval(()=>{if(stan!=='meta'&&nag.classList.contains('on'))nag.classList.remove('on');},300);

/* ---------- garaż 3D ---------- */
const GX=4000,GZ=4000;
const G=window.GAR3D={aktywny:false,g:null,car:null,klucz:'',t:0,widok:'przeglad',pos:new THREE.Vector3(),look:new THREE.Vector3(),flash:0,lift:0,swiatla:null,ring:null,spin:0};
function tekst(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
function zbudujGaraz(){const g=G.g=new THREE.Group();g.position.set(GX,0,GZ);g.visible=false;scene.add(g);
  const L=c=>new THREE.MeshLambertMaterial({color:c}),B=c=>new THREE.MeshBasicMaterial({color:c});
  const box=(w,h,d,x,y,z,m,par)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(par||g).add(o);return o;};
  const cyl=(r,h,x,y,z,m,seg)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||14),m);o.position.set(x,y,z);g.add(o);return o;};
  /* podłoga: żywica z płytami i żółtymi pasami */
  const pod=tekst(512,512,(x,w,h)=>{x.fillStyle='#394150';x.fillRect(0,0,w,h);x.strokeStyle='#4a5468';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke();}
    x.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<60;i++)x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*30,1);x.fillStyle='#e8b923';x.fillRect(0,250,w,12);});
  pod.wrapS=pod.wrapT=THREE.RepeatWrapping;pod.repeat.set(5,6);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(22,26),new THREE.MeshLambertMaterial({map:pod}));fl.rotation.x=-Math.PI/2;g.add(fl);
  /* ściany z płytą i pasem */
  const sc=tekst(256,256,(x,w,h)=>{x.fillStyle='#2a3344';x.fillRect(0,0,w,h);x.fillStyle='#212a39';x.fillRect(0,128,w,128);x.fillStyle='#7ee8ff';x.fillRect(0,124,w,5);x.strokeStyle='rgba(255,255,255,.05)';for(let i=0;i<8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,124);x.stroke();}});
  sc.wrapS=sc.wrapT=THREE.RepeatWrapping;sc.repeat.set(6,1);
  const ws=new THREE.MeshLambertMaterial({map:sc});
  const sciana=(w,x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,6.6),ws);m.position.set(x,3.3,z);m.rotation.y=ry;g.add(m);return m;};
  sciana(22,0,-12,0);sciana(22,0,12,Math.PI);sciana(26,-10.5,0,Math.PI/2);sciana(26,10.5,0,-Math.PI/2);
  const su=new THREE.Mesh(new THREE.PlaneGeometry(22,26),L(0x161c28));su.rotation.x=Math.PI/2;su.position.y=6.6;g.add(su);
  /* belki sufitu i lampy */
  for(let i=-2;i<=2;i++)box(22,.3,.4,0,6.4,i*5,L(0x0e121b));
  G.swiatla=[];for(const [x,z,sw] of [[-4,-6,0],[4,-6,0],[-4,5,0],[4,5,0],[0,0,1]]){box(5.2,.1,.5,x,6.3,z,B(0xeaf6ff));if(!sw&&(x<0)!==(z<0))continue;const p=new THREE.PointLight(0xe6f0ff,.8,26,1.4);p.position.set(x,6,z);g.add(p);G.swiatla.push(p);}
  const sp=new THREE.SpotLight(0xffffff,.22,16,.62,.6,1);sp.position.set(0,6.2,0);sp.target.position.set(0,0,0);g.add(sp);g.add(sp.target);G.spot=sp;
  /* neon z logo na tylnej ścianie */
  const neon=tekst(1024,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='italic 900 150px Arial';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#7ee8ff';x.shadowBlur=34;x.fillStyle='#bff6ff';x.fillText('BITLINE',w/2-170,h/2-8);x.shadowColor='#ff8a1f';x.fillStyle='#ffc88a';x.fillText('GARAGE',w/2+250,h/2+4);});
  const ns=new THREE.Mesh(new THREE.PlaneGeometry(10,2.5),new THREE.MeshBasicMaterial({map:neon,transparent:true}));ns.position.set(0,4.2,-11.9);g.add(ns);G.neon=ns;
  box(11,.08,.12,0,.2,-11.9,B(0x7ee8ff));box(11,.08,.12,0,3.4,-11.9,B(0xff8a1f));
  /* regały i opony na tylnej ścianie */
  for(const sx of [-8,8]){box(.15,3.4,.9,sx-1.6,1.7,-11.4,L(0x4a566b));box(.15,3.4,.9,sx+1.6,1.7,-11.4,L(0x4a566b));for(const y of [.5,1.6,2.7])box(3.4,.12,.9,sx,y,-11.4,L(0x7a8497));}
  const opona=(x,y,z,n)=>{for(let i=0;i<n;i++){const o=new THREE.Mesh(new THREE.TorusGeometry(.42,.2,8,18),L(0x15171c));o.rotation.x=Math.PI/2;o.position.set(x,y+i*.38,z);g.add(o);}};
  opona(-8,.35,-11.2,2);opona(-8,1.45,-11.2,2);opona(8,.35,-11.2,2);opona(-6.2,.3,-9.6,4);opona(6.3,.3,-9.8,3);
  for(const [x,y,c] of [[-8.6,2.9,0xc4261f],[-7.6,2.9,0x2e86e8],[8.4,2.9,0xffc933],[7.5,2.9,0x4a566b]])box(.8,.55,.6,x,y+.3,-11.3,L(c));
  /* lewa ściana: stół warsztatowy, szafka, tablica narzędzi */
  box(.9,.15,6,-9.6,1.05,-3,L(0x7a5a38));for(const z of [-5.6,-.4]){box(.12,1,.7,-9.6,.5,z,L(0x2b3140));}
  box(.8,.9,.7,-9.5,1.55,-5,L(0xc4261f));box(.5,.3,.5,-9.5,1.3,-2.2,L(0xe8b923));
  const tab=tekst(512,256,(x,w,h)=>{x.fillStyle='#3a4254';x.fillRect(0,0,w,h);x.fillStyle='#10131a';for(let i=0;i<28;i++)for(let j=0;j<12;j++){x.beginPath();x.arc(14+i*18,14+j*19,2,0,7);x.fill();}
    const cols=['#e8b923','#c4261f','#7ee8ff','#bdbdbd'];for(let i=0;i<14;i++){x.fillStyle=cols[i%4];x.fillRect(24+i*34,40+(i%3)*30,10,70+(i%4)*16);x.fillRect(16+i*34,40+(i%3)*30,26,12);}});
  const tm=new THREE.Mesh(new THREE.PlaneGeometry(5,2.5),new THREE.MeshLambertMaterial({map:tab}));tm.position.set(-10.35,3.3,-3);tm.rotation.y=Math.PI/2;g.add(tm);
  box(1.4,2.2,1.6,-9.7,1.1,4.5,L(0x8e1616));box(1.45,.12,1.65,-9.7,2.25,4.5,L(0x333a49));
  /* prawa ściana: rolowana brama, pół otwarta, za nią zachód słońca */
  const zach=tekst(256,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#27355f');gr.addColorStop(.55,'#d56f4a');gr.addColorStop(1,'#ffc78a');x.fillStyle=gr;x.fillRect(0,0,w,h);});
  const zp=new THREE.Mesh(new THREE.PlaneGeometry(8,4),new THREE.MeshBasicMaterial({map:zach}));zp.position.set(10.9,2.1,4);zp.rotation.y=-Math.PI/2;g.add(zp);
  for(let i=0;i<9;i++)box(.18,.34,9,10.35,6.2-i*.37,4,L(i%2?0x9aa4b6:0x8791a4));box(.4,.4,9.4,10.3,6.45,4,L(0x333a49));
  box(.25,3.4,.3,10.3,1.7,-.7,L(0x4a566b));box(.25,3.4,.3,10.3,1.7,8.7,L(0x4a566b));
  /* przód: beczki, wózek z narzędziami */
  for(const [x,z,c] of [[-8,10,0x2e86e8],[-6.9,10.3,0xc4261f],[-7.5,9,0x2e86e8],[8.6,-9,0x7cff8a]])cyl(.45,1.1,x,.55,z,L(c));
  box(1.6,1,.8,6.5,.9,9.6,L(0xc4261f));box(1.7,.12,.9,6.5,1.45,9.6,L(0x333a49));for(const dx of [-.7,.7])cyl(.17,.12,6.5+dx,.17,9.2,L(0x111111),10).rotation.z=Math.PI/2;
  /* podnośnik: platforma, kolumny, świecący pierścień */
  cyl(3.9,.22,0,.11,0,L(0x2a3140),40);cyl(3.4,.06,0,.25,0,L(0x3d475b),40);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.65,.07,8,60),new THREE.MeshBasicMaterial({color:0x7ee8ff}));ring.rotation.x=Math.PI/2;ring.position.y=.27;g.add(ring);G.ring=ring;
  for(const sx of [-3.3,3.3]){box(.5,2.6,.5,sx,1.3,0,L(0x333a49));box(.56,.2,.56,sx,2.65,0,L(0xe8b923));box(.9,.18,.5,sx*.82,1.2,0,L(0x4a566b));}
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;box(.5,.02,.18,Math.cos(a)*3.85,.23,Math.sin(a)*3.85,L(i%2?0xe8b923:0x111111)).rotation.y=-a;}
  /* miękki cień pod autem */
  const cs=new THREE.Mesh(new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.5,depthWrite:false}));cs.position.y=.3;cs.scale.set(2.1,1,3.4);g.add(cs);G.cien=cs;
  G.flashL=new THREE.PointLight(0x9fe9ff,0,12,1.5);G.flashL.position.set(0,2,0);g.add(G.flashL);
  /* iskry */
  const n=60,pp=new Float32Array(n*3);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pp,3));G.iskry=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffd27a,size:.09,transparent:true,opacity:0,depthWrite:false}));G.iskry.frustumCulled=false;g.add(G.iskry);G.isk={v:new Float32Array(n*3),t:0,n};
}
function autoDoGarazu(){const kl=AUTO+JSON.stringify(LAKIER.pobierz(AUTO));if(kl===G.klucz)return;G.klucz=kl;if(G.car)G.g.remove(G.car);G.car=budujAuto(AUTO);G.car.position.set(0,.3,0);G.g.add(G.car);}
const WID={przeglad:null,silnik:{p:[3.0,2.4,-5.6],l:[0,.95,-1.3]},turbo:{p:[-3.6,1.7,-4.6],l:[0,.85,-1.1]},wydech:{p:[2.6,1.1,6.6],l:[0,.55,2.1]},hamulce:{p:[4.3,.95,-3.2],l:[.9,.5,-1.4]},zaw:{p:[5.2,.7,-.3],l:[.9,.55,-.2]},opony:{p:[4.8,1.1,3.6],l:[.9,.5,1.4]}};
const lightSave={};
G.wejdz=function(){if(!G.g)zbudujGaraz();const h=scene.children.find(o=>o.isHemisphereLight);lightSave.h=h&&h.intensity;lightSave.c=h&&h.color.getHex();lightSave.gc=h&&h.groundColor.getHex();lightSave.s=sun.intensity;if(h){h.intensity=.78;h.color.setHex(0xdfe8ff);h.groundColor.setHex(0x8a90a8);}sun.intensity=.04;
  G.g.visible=true;G.aktywny=true;G.klucz='';autoDoGarazu();G.t=0;G.lift=0;G.widok='przeglad';G.pos.set(GX+9,2.2,GZ+16);G.look.set(GX,1,GZ);window.__GAR_WEJSCIE=performance.now();};
G.wyjdz=function(){if(!G.aktywny)return;G.aktywny=false;if(G.g)G.g.visible=false;const h=scene.children.find(o=>o.isHemisphereLight);if(h&&lightSave.h!=null){h.intensity=lightSave.h;h.color.setHex(lightSave.c);h.groundColor.setHex(lightSave.gc);}if(lightSave.s!=null)sun.intensity=lightSave.s;camera.clearViewOffset();window.TUNPODGLON=false;};
G.blysk=function(){G.flash=1;G.isk.t=.9;const p=G.iskry.geometry.attributes.position.array,v=G.isk.v;for(let i=0;i<G.isk.n;i++){p[i*3]=(Math.random()-.5)*1.2;p[i*3+1]=.6+Math.random()*.6;p[i*3+2]=-1.2+(Math.random()-.5)*2;v[i*3]=(Math.random()-.5)*5;v[i*3+1]=2+Math.random()*4;v[i*3+2]=(Math.random()-.5)*5;}G.lift=-.35;};
G.kamera=function(dt){dt=Math.min(dt,.05);G.t+=dt;autoDoGarazu();
  const e=Math.min(1,G.t/1.4),ez=1-Math.pow(1-e,3);
  G.car.position.y=.3+(-.5+ez*.5)*0+(.04*Math.sin(G.t*1.3))+G.lift;G.lift+=(0-G.lift)*Math.min(1,dt*5);
  G.cien.material.opacity=.5;
  const w=WID[G.widok];let tp,tl;
  if(!w){const a=G.t*.2+.8;tp=[Math.sin(a)*8.2,2.7,Math.cos(a)*8.2];tl=[0,.95,0];}else{tp=w.p;tl=w.l;}
  const k=1-Math.exp(-dt*(e<1?1.8:3));
  const px=GX+tp[0],py=tp[1],pz=GZ+tp[2];
  G.pos.x+=(px-G.pos.x)*k;G.pos.y+=(py-G.pos.y)*k;G.pos.z+=(pz-G.pos.z)*k;
  G.look.x+=(GX+tl[0]-G.look.x)*k;G.look.y+=(tl[1]-G.look.y)*k;G.look.z+=(GZ+tl[2]-G.look.z)*k;
  camera.position.copy(G.pos);camera.lookAt(G.look);camera.fov+=((w?36:44)-camera.fov)*k;
  camera.setViewOffset(1600,900,w?200:260,0,1600,900);camera.updateProjectionMatrix();
  /* animacje: pulsujący pierścień, neon, błysk po zakupie, iskry */
  G.ring.material.color.setHSL(.52,1,.55+.12*Math.sin(G.t*3));G.neon.material.opacity=.92+.08*Math.sin(G.t*7)*Math.sin(G.t*2.3);
  G.flash=Math.max(0,G.flash-dt*2.2);G.flashL.intensity=G.flash*3;G.ring.scale.setScalar(1+G.flash*.05);
  if(G.isk.t>0){G.isk.t-=dt;const p=G.iskry.geometry.attributes.position.array,v=G.isk.v;for(let i=0;i<G.isk.n;i++){v[i*3+1]-=9*dt;p[i*3]+=v[i*3]*dt;p[i*3+1]=Math.max(.3,p[i*3+1]+v[i*3+1]*dt);p[i*3+2]+=v[i*3+2]*dt;}G.iskry.geometry.attributes.position.needsUpdate=true;G.iskry.material.opacity=Math.max(0,Math.min(1,G.isk.t*1.6));}else G.iskry.material.opacity=0;
  if(window.TUNPODGLON&&G.car.userData.ustawKola){G.spin=(G.spin||0)+dt*Math.max(0,SIL.rpm-900)*.012;G.car.userData.ustawKola(0,G.spin);G.car.rotation.z=(Math.random()-.5)*.003*Math.min(1,(SIL.rpm-900)/3000);}
  pokazKafleGaraz();};
function pokazKafleGaraz(){}
/* ---------- roleta: animacja przejścia do garażu ---------- */
const rol=mk('div',null,'<div class="rSl"></div><div class="rLog">BITLINE <b>GARAGE</b></div>',ekr);rol.id='roleta';
function przejscie(f){if(rol.dataset.zajeta)return;rol.dataset.zajeta=1;rol.classList.remove('otw');rol.classList.add('zam');dzw('rola');
  setTimeout(()=>{f();rol.classList.remove('zam');rol.classList.add('otw');dzw('hydr');setTimeout(()=>{rol.classList.remove('otw');delete rol.dataset.zajeta;},800);},620);}

/* ---------- ekran tuningu ---------- */
const sec=mk('section','ekr',null,menu);sec.dataset.e='tuning';
sec.innerHTML=`<div class="tTlo"></div><div class="tTyt">TUNING<small id="tAuto"></small></div>
 <div class="tNag">${chip('mChipT')}</div>
 <button class="lBack" id="tWroc">‹ &nbsp;GARAŻ</button>
 <div class="tAutoPrzel"><button id="tPrev" aria-label="Poprzednie auto">‹</button><button id="tNext" aria-label="Następne auto">›</button></div>
 <div class="tPanel"><div id="tCzesci"></div><div class="tStat" id="tStat"></div><button class="tTest" id="tTest">▶ &nbsp;TEST DŹWIĘKU</button></div>`;
const L_=EKO.czesci;
function pr(v,a,c){return Math.max(.05,Math.min(1,(v-a)/(c-a)));}
function statyBaza(id){const t=KRT_TUN[id];delete KRT_TUN[id];const b=KRT_PARAMETRY(id);if(t)KRT_TUN[id]=t;return b;}
function tuningOdsw(){
  $('tAuto').textContent=AUTA_NAZWY[AUTO];
  const tn=EKO.poz(AUTO);
  $('tCzesci').innerHTML=L_.map(c=>{const l=tn[c.id],cena=EKO.cena(AUTO,c),nast=l<3?c.stopnie[l]:null;
    return `<div class="tC${l>=3?' max':''}" data-c="${c.id}" tabindex="0"><div class="tCn"><b>${c.nazwa}</b><span>${l?c.stopnie[l-1]:'seryjne'}</span></div>
    <div class="tPips">${[0,1,2].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</div><div class="tOp">${nast?'Następny: '+nast+'. ':''}${c.opis}</div>
    <button class="tKup" data-c="${c.id}"${l>=3?' disabled':''}>${l>=3?'MAKSYMALNE':'KUP · '+fm(cena)}</button></div>`;}).join('');
  const p=KRT_PARAMETRY(AUTO),b=statyBaza(AUTO);
  const wiersz=(n,v,vb,a,c)=>`<div class="ts"><span>${n}</span><i><u style="width:${Math.round(pr(vb,a,c)*100)}%"></u><s style="left:${Math.round(pr(vb,a,c)*100)}%;width:${Math.round(Math.max(0,pr(v,a,c)-pr(vb,a,c))*100)}%"></s></i></div>`;
  $('tStat').innerHTML=wiersz('Prędkość',p.vmax,b.vmax,0,210)+wiersz('Przyspieszenie',p.przysp,b.przysp,0,9)+wiersz('Hamowanie',p.hamulec,b.hamulec,8,24)+wiersz('Prowadzenie',p.skret,b.skret,1.4,2.95)+wiersz('Przyczepność',p.przyczep,b.przyczep,4.5,10);
  monOdsw();}
EKO.na(()=>{if(M.ekran()==='tuning')tuningOdsw();});
$('tCzesci').addEventListener('click',e=>{const b=e.target.closest('.tKup');if(!b||b.disabled)return;const id=b.dataset.c,cz=L_.find(c=>c.id===id),cena=EKO.cena(AUTO,cz),r=EKO.kupCzesc(AUTO,id);
  if(r==='ok'){dzw('klucz');setTimeout(()=>{dzw('kup');G.blysk();},330);toast(cz.nazwa+': '+cz.stopnie[EKO.poz(AUTO)[id]-1],'#7cff8a');tuningOdsw();if(id==='turbo'||id==='silnik'||id==='wydech')setTimeout(()=>EKO.podglad(),700);}
  else if(r==='brak'){dzw('brak');toast('Brakuje '+fm(cena-EKO.m)+' monet','#ff6a5e');}});
const widokDla=e=>{const c=e.target.closest('.tC');if(c)G.widok=c.dataset.c;};
$('tCzesci').addEventListener('mouseover',widokDla);$('tCzesci').addEventListener('focusin',widokDla);
$('tCzesci').addEventListener('mouseleave',()=>{G.widok='przeglad';});
$('tTest').onclick=()=>{dzw('klik');EKO.podglad();};
const posiadane=()=>[...menu.querySelectorAll('.auto')].map(e=>e.dataset.auto).filter(id=>EKO.mam(id));
function zmienWlasne(d){const L=posiadane(),i=(L.indexOf(AUTO)+d+L.length)%L.length;AUTO=L[i];try{localStorage.setItem('brt_auto',AUTO);}catch(e){}menu.querySelectorAll('.auto').forEach(e=>e.classList.toggle('wyb',e.dataset.auto===AUTO));zbudujAuto();EKO.przeladujP();dzw('hydr');tuningOdsw();M.odswiez();}
$('tPrev').onclick=()=>zmienWlasne(-1);$('tNext').onclick=()=>zmienWlasne(1);
bT.onclick=()=>{if(!EKO.mam(AUTO)){dzw('brak');toast('Najpierw odblokuj to auto – tuning dotyczy aut z Twojego garażu','#ffc933');return;}
  przejscie(()=>{G.wejdz();M.pokaz('tuning');tuningOdsw();});};
$('tWroc').onclick=()=>przejscie(()=>{M.pokaz('garaz');G.wyjdz();});
/* wyjście z garażu innymi drogami (Esc, menu główne): sprzątanie świateł */
setInterval(()=>{if(G.aktywny&&M.ekran()!=='tuning'&&!rol.dataset.zajeta)G.wyjdz();},200);
/* rozgrzewka: pierwsze wejście do garażu nie kompiluje shaderów w trakcie animacji */
setTimeout(()=>{const t=()=>{if(stan!=='menu'||G.aktywny||M.ekran()==='tuning')return;try{if(!G.g)zbudujGaraz();G.g.visible=true;renderer.compile(scene,camera);G.g.visible=false;}catch(e){}};if('requestIdleCallback' in window)requestIdleCallback(t,{timeout:4000});else t();},7000);
window.__sklepUI={tuningOdsw,dzw,toast,wyzOdsw};
dekoruj();
})();
