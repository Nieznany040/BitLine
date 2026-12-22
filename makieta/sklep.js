/* ===== BitLine Rally: monety, odblokowywanie aut, tuning, nagrody, wyzwania, dźwięki turbin i wydechu ===== */
(()=>{
const KLUCZ='brt_eko';
const CENY_AUT={hatch:0,busik:800,traktor:600,pickup:1200,coupe:1500,buggy:2000,fabula:2500,klin:3000,celika:3000,strzala:3800,szafir:4000,perla:4500,ostrze:5000,i20w:7000,reno5:12000,byk:12000};
const CENY_WZ={fab:0,pasy:200,szach:250,ukos:250,dwu:300,kropki:350,kamo:400,plomien:500};
const CZESCI=[
 {id:'silnik',nazwa:'Silnik',ceny:[400,900,1800],stopnie:['Stage 1 · chip','Stage 2 · kute tłoki','Stage 3 · wyczynowy'],opis:'+2% mocy i prędkości na stopień'},
 {id:'turbo',nazwa:'Turbo',ceny:[500,1100,2200],stopnie:['Turbo sportowe','Twin-scroll','Turbina WRC'],opis:'+2,5% przyspieszenia, nowy gwizd i upust'},
 {id:'wydech',nazwa:'Wydech',ceny:[300,700,1400],stopnie:['Tłumik sportowy','Układ wyczynowy','Straight-pipe'],opis:'głośniejsze strzały z rury, +1% mocy'},
 {id:'hamulce',nazwa:'Hamulce',ceny:[350,800,1600],stopnie:['Klocki sportowe','Tarcze wentylowane','Zestaw wyczynowy'],opis:'+4% siły hamowania na stopień'},
 {id:'zaw',nazwa:'Zawieszenie',ceny:[400,900,1800],stopnie:['Obniżone sprężyny','Gwintowane','Rajdowe amortyzatory'],opis:'szybszy i dokładniejszy skręt'},
 {id:'opony',nazwa:'Opony',ceny:[350,800,1600],stopnie:['Półslicki','Szutrowe','Rajdowe pro'],opis:'+4% przyczepności na stopień'}];
const dzis=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
let D={m:0,odbl:['hatch'],tun:{},wzory:['fab'],ukon:{},dzien:'',seria:{},wyz:{dzien:'',ok:{}},ost:''};
try{const o=JSON.parse(localStorage.getItem(KLUCZ)||'null');if(o&&typeof o==='object')D=Object.assign(D,o);}catch(e){}
if(!Array.isArray(D.odbl)||!D.odbl.includes('hatch'))D.odbl=['hatch'].concat(Array.isArray(D.odbl)?D.odbl:[]);
const zap=()=>{try{localStorage.setItem(KLUCZ,JSON.stringify(D));}catch(e){}};
const ZERO={silnik:0,turbo:0,wydech:0,hamulce:0,zaw:0,opony:0};
window.KRT_TUN={};
const odswTun=()=>{for(const id in D.tun)window.KRT_TUN[id]=Object.assign({},ZERO,D.tun[id]);};odswTun();
const poz=id=>Object.assign({},ZERO,D.tun[id]||{});
const listeners=[];
function zmiana(){zap();listeners.forEach(f=>{try{f();}catch(e){}});}
function przeladujP(){try{P=SIM.ustawAuto(AUTO);}catch(e){}}

const EKO=window.EKO={
  cenyAut:CENY_AUT,cenyWz:CENY_WZ,czesci:CZESCI,poz,
  get m(){return D.m;},
  mam:id=>D.odbl.includes(id),
  mamWzor:w=>w==='fab'||D.wzory.includes(w),
  na:f=>listeners.push(f),
  dodaj(n){D.m=Math.max(0,Math.round(D.m+n));zmiana();},
  kupAuto(id){const c=CENY_AUT[id]||0;if(D.odbl.includes(id))return 'juz';if(D.m<c)return 'brak';D.m-=c;D.odbl.push(id);zmiana();return 'ok';},
  kupWzor(w){const c=CENY_WZ[w]||0;if(this.mamWzor(w))return 'juz';if(D.m<c)return 'brak';D.m-=c;D.wzory.push(w);zmiana();return 'ok';},
  cena(id,cz){const t=poz(id)[cz.id];return t>=3?null:cz.ceny[t];},
  kupCzesc(id,cid){const cz=CZESCI.find(c=>c.id===cid),t=poz(id)[cid];if(!cz)return 'blad';if(t>=3)return 'max';const c=cz.ceny[t];if(D.m<c)return 'brak';
    D.m-=c;D.tun[id]=Object.assign({},ZERO,D.tun[id],{[cid]:t+1});odswTun();if(id===AUTO)przeladujP();zmiana();return 'ok';},
  wyzwania:()=>wyzwDnia(),dzis,
  stan:()=>D
};
/* nowy gracz ma tylko podstawowe auto: zapisany wybór zablokowanego auta wraca do Rajdówki */
if(!D.odbl.includes(AUTO)){AUTO='hatch';try{localStorage.setItem('brt_auto','hatch');}catch(e){}if(typeof zbudujAuto==='function'){try{zbudujAuto();}catch(e){}}przeladujP();}
przeladujP();

/* ---------- statystyki przejazdu (uderzenia, drift, skoki, prędkość) ---------- */
const PRZ={u:0,drift:0,dr1:0,skoki:0,vmax:0,styl:0,lot:0,ostU:0};
const zeruj=()=>{PRZ.u=0;PRZ.drift=0;PRZ.dr1=0;PRZ.skoki=0;PRZ.vmax=0;PRZ.styl=0;PRZ.lot=0;PRZ.ostU=0;};
const nowyOrg=nowyPrzejazd;nowyPrzejazd=function(){zeruj();return nowyOrg.apply(this,arguments);};
const udOrg=dzwiekUderzenie;dzwiekUderzenie=function(s){if(stan==='jazda'&&s>=2&&performance.now()-PRZ.ostU>500){PRZ.u++;PRZ.ostU=performance.now();}return udOrg.apply(this,arguments);};
let popTimer=0;
function popup(t,kol){let e=document.getElementById('monPop');if(!e){e=document.createElement('div');e.id='monPop';document.getElementById('ekran').appendChild(e);}
  e.textContent=t;e.style.color=kol||'#ffd23f';e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(popTimer);popTimer=setTimeout(()=>e.classList.remove('on'),1300);}
setInterval(()=>{if(stan!=='jazda'||window.PAUZA)return;const dt=.1,v=Math.hypot(A.vx,A.vz)*3.6;if(v>PRZ.vmax)PRZ.vmax=v;
  if(A.dryf&&v>25){PRZ.dr1+=dt;PRZ.drift+=dt;}else{if(PRZ.dr1>=2&&PRZ.styl<100){PRZ.styl=Math.min(100,PRZ.styl+5);popup('+5 DRIFT');}PRZ.dr1=0;}
  if(A.wPowietrzu){PRZ.lot+=dt;}else{if(PRZ.lot>.45&&PRZ.styl<100){PRZ.skoki++;PRZ.styl=Math.min(100,PRZ.styl+10);popup('+10 SKOK');}PRZ.lot=0;}},100);

/* ---------- wyzwania dnia (po 2 na trasę, losowane z daty i trasy) ---------- */
const WYZ=[
 {id:'czysto',opis:'Ukończ bez żadnego uderzenia',n:200,ok:r=>r.u===0&&r.kara===0},
 {id:'czas',opis:'Zmieść się w 115% czasu wzorcowego',n:300,ok:r=>r.t<=CZAS_RAJDU*1.15},
 {id:'predkosc',opis:'Rozpędź się powyżej 110 km/h',n:150,ok:r=>r.vmax>=110},
 {id:'drift',opis:'Łącznie 6 sekund w poślizgu',n:250,ok:r=>r.drift>=6},
 {id:'bezkary',opis:'Przejedź bez kary czasowej',n:150,ok:r=>r.kara===0},
 {id:'tempo',opis:'Rozpędź się powyżej 135 km/h',n:400,ok:r=>r.vmax>=135}];
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function wyzwDnia(){const dz=dzis();if(D.wyz.dzien!==dz){D.wyz={dzien:dz,ok:{}};zap();}
  const k=TRASA.pref||TRASA.id||'x',h=hash(dz+k),a=h%WYZ.length;let b=(h>>>8)%(WYZ.length-1);if(b>=a)b++;
  return [WYZ[a],WYZ[b]].map(w=>({id:w.id,opis:w.opis,n:w.n,zrobione:!!D.wyz.ok[k+':'+w.id],ok:w.ok}));}

/* ---------- nagroda po mecie ---------- */
const BAZA=[0,100,200,260,350,500];
function nagroda(t,poprz,rekord){
  const trud=TRASA.trud||2,baza=BAZA[trud]||200,k=TRASA.pref||TRASA.id||'x',w=[];
  const seria=(D.seria[k]||0);D.seria={};D.seria[k]=seria+1;
  const mn=Math.max(.4,1-.15*seria);let sumaBaza=Math.round(baza*mn);
  w.push([mn<1?`Ukończenie trasy (powtórka −${Math.round((1-mn)*100)}%)`:'Ukończenie trasy',sumaBaza]);
  if(rekord)w.push(['Nowy rekord (+50%)',Math.round(baza*.5)]);
  else if(poprz&&t<=poprz*1.05)w.push(['Blisko rekordu (+20%)',Math.round(baza*.2)]);
  const cz=Math.max(0,100-PRZ.u*10-(kara?100:0));w.push([PRZ.u===0&&!kara?'Czysta jazda':`Czysta jazda (${PRZ.u} ud.)`,cz]);
  if(PRZ.styl>0)w.push([`Styl: drift i skoki`,PRZ.styl]);
  if(!D.ukon[k]){w.push(['Pierwsze ukończenie trasy',300]);D.ukon[k]=1;}
  const r={t,u:PRZ.u,kara,vmax:PRZ.vmax,drift:PRZ.drift};
  wyzwDnia().forEach(x=>{if(!x.zrobione&&x.ok(r)){D.wyz.ok[k+':'+x.id]=1;w.push(['Wyzwanie: '+x.opis,x.n]);}});
  let suma=w.reduce((s,x)=>s+x[1],0);const dz=dzis();
  if(D.dzien!==dz){D.dzien=dz;w.push(['Bonus dnia (×2)',suma]);suma*=2;}
  D.m+=suma;zmiana();return {w,suma};}
const kOrg=koniec;koniec=function(){const poprz=najlepszy(),t0=czas+kara;const rek=!ZAW.zapoz&&(!poprz||t0<poprz);kOrg.apply(this,arguments);
  if(window.PAUZA||ZAW.zapoz||window.TEST_BEZ_NAGROD)return;
  try{const n=nagroda(t0,poprz,rek);window.__NAGRODA=n;if(window.nagrodaPokaz)nagrodaPokaz(n);}catch(e){console.error(e);}};

/* ---------- dźwięki turbin i wydechu (syntezowane): każdy stopień brzmi inaczej ---------- */
const D_=()=>DZW&&DZW.ok;
function noiseSrc(t,dl,typ,f0,f1,g0,q,dest){const ctx=DZW.ctx,s=ctx.createBufferSource();s.buffer=DZW.szum;const fl=ctx.createBiquadFilter();fl.type=typ;fl.Q.value=q||1;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dl);
  const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(g0,t+Math.min(.02,dl/4));g.gain.exponentialRampToValueAtTime(.0001,t+dl);s.connect(fl);fl.connect(g);g.connect(dest||DZW.master);s.start(t,Math.random()*1.2,dl+.03);}
/* upust ciśnienia „pssz” */
window.TUNBOV=function(ciss){if(!D_()||DZW.wycisz)return false;const l=poz(AUTO).turbo|0;if(!l)return false;const ctx=DZW.ctx,t=ctx.currentTime+.01,c=Math.min(1,ciss+.2);
  if(l===1){noiseSrc(t,.26,'bandpass',4200,1500,.5*c,2.2);}
  else if(l===2){noiseSrc(t,.2,'bandpass',5200,1800,.55*c,2.6);noiseSrc(t+.17,.24,'bandpass',4300,1300,.5*c,2.4);
    for(let i=0;i<3;i++)nuta(t+i*.055,'sine',2600-i*260,1500,.05*c,.05);}   /* „tututu” fluttera twin-scroll */
  else{noiseSrc(t,.7,'highpass',3000,900,.75*c,.8);noiseSrc(t,.5,'bandpass',1800,500,.55*c,1.2);nuta(t,'sine',120,48,.4*c,.22,.004);   /* wielki upust + stuk zaworu */
    for(let i=0;i<4;i++)nuta(t+.05+i*.06,'sine',3000-i*350,1700,.045*c,.06);}
  return true;};
/* wygwizdy, szum turbiny i podkręcenie silnika – ciągłe, sterowane obrotami i ciśnieniem (DZW.turbo) */
let W=null;
function budujW(){const ctx=DZW.ctx;W={};
  W.o2=ctx.createOscillator();W.o2.type='sawtooth';W.f2=ctx.createBiquadFilter();W.f2.type='bandpass';W.f2.Q.value=6;W.g2=ctx.createGain();W.g2.gain.value=0;W.o2.connect(W.f2);W.f2.connect(W.g2);W.g2.connect(DZW.master);W.o2.start();
  W.o3=ctx.createOscillator();W.o3.type='triangle';W.g3=ctx.createGain();W.g3.gain.value=0;W.o3.connect(W.g3);W.g3.connect(DZW.master);W.o3.start();
  W.ns=ctx.createBufferSource();W.ns.buffer=DZW.szum;W.ns.loop=true;W.nf=ctx.createBiquadFilter();W.nf.type='bandpass';W.nf.Q.value=1.4;W.ng=ctx.createGain();W.ng.gain.value=0;W.ns.connect(W.nf);W.nf.connect(W.ng);W.ng.connect(DZW.master);W.ns.start();
  W.lfo=0;}
let gazPoprz=false,rpmPoprz=0;
window.TUNDZW=function(rpm,gaz,cisza,t){if(!D_())return;const TN=poz(AUTO);if(!W)budujW();const b=DZW.turbo||0,l=TN.turbo|0,z=cisza||DZW.wycisz;
  /* turbo: l1 jasny gwizd, l2 podwójny (twin-scroll) z trelem, l3 głęboki wir i szum turbiny */
  const f=l===1?1700+b*3900:l===2?1500+b*4600:900+b*2600;
  W.o2.frequency.setTargetAtTime(f*(l===3?1:1.005),t,.06);W.f2.frequency.setTargetAtTime(l===3?f*1.6:f*2,t,.06);
  W.g2.gain.setTargetAtTime(z||!l?0:(l===3?.05:l===2?.03:.012)*b*b,t,.08);
  W.o3.frequency.setTargetAtTime(l===2?f*1.5+Math.sin(t*38)*70*b:f*.5,t,.05);W.g3.gain.setTargetAtTime(z||l<2?0:(l===2?.016:.02)*b*b,t,.08);
  W.nf.frequency.setTargetAtTime(l===3?2200+b*3400:3200+b*2600,t,.08);W.ng.gain.setTargetAtTime(z||!l?0:(l===3?.08:l===2?.035:.012)*b*b,t,.09);
  /* silnik: jaśniejszy i głośniejszy z każdym stopniem */
  if(!z&&DZW.silLp){const s=TN.silnik|0;if(s){DZW.silLp.frequency.setTargetAtTime((gaz?3200+rpm*1.1:700+rpm*.25)+s*450,t,.07);DZW.silG.gain.setTargetAtTime(1.5*(gaz?.62:.34)*(.45+.55*Math.min(1,rpm/7000))*(1+.07*s),t,.06);}}
  /* wydech: po puszczeniu gazu seria trzasków, im wyższy stopień tym gęstsza */
  const wy=TN.wydech|0;if(wy&&!z&&gazPoprz&&!gaz&&rpm>3800){const n=wy*2+1;for(let i=0;i<n;i++)noiseSrc(t+.03+Math.random()*(.25+wy*.18),.05+Math.random()*.04,'bandpass',900+Math.random()*1800,300,.22+.1*wy,2.5);
    if(wy===3)nuta(t+.02,'sawtooth',90,40,.07,.16);}
  gazPoprz=gaz;rpmPoprz=rpm;};

/* podgląd dźwięku w garażu: doładowanie, przeciążenie, puszczenie gazu */
let POD=null;
window.TUNPODGL=function(dt){if(!POD)return false;POD.t+=dt;const x=POD.t;if(x>5.2){POD=null;window.TUNPODGLON=false;SIL.gazPrzed=false;SIL.rpm=900;return false;}
  let gaz=true;if(x<.4){SIL.rpm=900+x*1000;}else if(x<3.2){const u=(x-.4)/2.8;SIL.rpm=1300+u*u*(3-2*u)*5700;if(x>1.7&&x<1.8)SIL.zmiana=0;}else if(x<3.5){gaz=false;SIL.rpm=Math.max(2500,SIL.rpm-9000*dt);}else{gaz=false;SIL.rpm=Math.max(900,SIL.rpm-2200*dt);}
  SIL.zmiana=0;SIL.bieg=Math.min(6,1+Math.floor((SIL.rpm-900)/1100));
  if(!gaz&&SIL.gazPrzed&&SIL.rpm>4000){const w=poz(AUTO).wydech|0;for(let i=0;i<2+w;i++)SIL.strzaly.push(.05+Math.random()*.6);}
  const tn=SIL.strzaly;let teraz=0,w2=0;for(let i=0;i<tn.length;i++){const q=tn[i]-dt;if(q<=0)teraz++;else tn[w2++]=q;}tn.length=w2;for(let k=0;k<teraz;k++)dzwiekStrzal();
  SIL.gazPrzed=gaz;dzwiekAktualizuj(gaz);return true;};
EKO.podglad=()=>{if(!D_())dzwiekStart();window.TUNPODGLON=true;POD={t:0};SIL.gazPrzed=false;};

/* start gry: tylko auto, które gracz posiada */
const sg=startGry;startGry=function(){if(!D.odbl.includes(AUTO)){AUTO='hatch';zbudujAuto();przeladujP();}return sg.apply(this,arguments);};
EKO._nagroda=nagroda;EKO.przeladujP=przeladujP;EKO.zmiana=zmiana;
})();
