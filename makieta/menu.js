/* ===== MENU: ekrany główne, garaż, trasy, ustawienia + kamera pokazowa. Ładowane po głównym skrypcie gry. ===== */
(()=>{
const $=id=>document.getElementById(id), menu=$('menu'), okl=OKLADKA;
const czytaj=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v;}catch(e){return d;}};
const zapisz=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
let EKRAN='glowne';

/* ---------- dane aut z kart ---------- */
const DANE={};
document.querySelectorAll('#menu .auto').forEach(k=>{
  const [silnik,moc,reszta]=k.querySelector('span').innerHTML.split(/<br\s*\/?>/i);
  const m=moc.match(/(\d+) KM · (\d+) Nm/), r=reszta.match(/(.+?) · (\d+) kg · (\d+)/);
  DANE[k.dataset.auto]={silnik,km:+m[1],nm:+m[2],naped:r[1].replace('napęd ',''),kg:+r[2],biegi:+r[3]};
  const e=document.createElement('em');e.textContent=m[1]+' KM · '+r[2]+' kg';k.appendChild(e);
  k.tabIndex=0;
  k.addEventListener('click',()=>{zapisz('brt_auto',AUTO);zbudujAuto();odswiez();});   /* tylko zaznacza – zatwierdza „GOTOWY” */   /* wybór auta wraca do ekranu głównego – gra nie startuje */
  k.addEventListener('keydown',ev=>{if(ev.code==='Enter'||ev.code==='Space'){ev.preventDefault();k.click();}});
});

/* ---------- panel auta ---------- */
const pas=(n,v,proc)=>`<div class="pas"><div>${n}<b>${v}</b></div><i><u style="width:${Math.round(proc*100)}%"></u></i></div>`;
const OPIS={hatch:'Wyważona, łatwa do opanowania.',szafir:'Stabilny bokser 4×4: pewny na luźnej nawierzchni.',coupe:'Klasyczna rajdówka: lekka, tylny napęd, chętnie zarzuca.',
  strzala:'Szybki i precyzyjny, świetnie wychodzi z zakrętów.',klin:'Krótki i zwinny, boxer-hatchback na szutrze i asfalcie.',byk:'Legenda grupy B: ogromna moc, ciężki przód, trzeba go pilnować.',
  ostrze:'Wszechstronny WRC, mocne hamulce i stabilny tył.',perla:'Równy i przewidywalny, dobry na długie odcinki.',celika:'Lekki i stabilny, spokojny w zakrętach.',
  fabula:'Zwinny i łatwy w prowadzeniu, najlepszy dla początkujących.',i20w:'Najmocniejszy WRC 4×4, bardzo szybki i przyczepny.',reno5:'Silnik za plecami, tylny napęd: szybki, nerwowy i trudny.',
  pickup:'Wolniejsza, za to pobocze jej niestraszne.',buggy:'Błyskawiczny skręt, świetna poza asfaltem.',busik:'Ospała i szeroko wyjeżdża z zakrętów.',traktor:'48 km/h. Trzyma się drogi i nigdzie się nie spieszy.'};
/* 0–100 km/h wynikające z fizyki gry: a(v) = przysp·(1 − v/vmax) */
const doSetki=p=>p.vmax>105?-p.vmax/3.6/p.przysp*Math.log(1-100/p.vmax):null;
function panel(){const d=DANE[AUTO],p=KRT_PARAMETRY(AUTO),b=najlepszy(),t=doSetki(p),pr=(v,a,c)=>Math.max(.06,Math.min(1,(v-a)/(c-a)));
  $('gPanel').innerHTML=`<h4>${AUTA_NAZWY[AUTO]}</h4><div class="silnik">${d.silnik} · ${d.km} KM · ${d.kg} kg · ${d.naped} napęd</div><div class="opisAuta">${OPIS[AUTO]}</div>`+
    pas('PRĘDKOŚĆ MAKS.',p.vmax+' km/h',pr(p.vmax,0,210))+pas('0–100 KM/H',t?t.toFixed(1).replace('.',',')+' s':'nie osiąga',pr(p.przysp,0,9))+
    pas('HAMOWANIE','',pr(p.hamulec,5,22))+pas('ZWROTNOŚĆ','',pr(p.skret,1.4,2.95))+pas('PRZYCZEPNOŚĆ','',pr(p.przyczep,4.5,10))+pas('POZA ASFALTEM','',pr(p.teren-p.pobocze*.35,0,1.4))+
    `<div class="wiersz">TWÓJ REKORD NA ${TRASA.pora}<b>${b?fmt(b):'brak'}</b></div>`;}

/* ---------- trasy ---------- */
const dlKm=t=>{const d=daneTrasy(t.tr);return ((d.dlugosc||(d.surowe.length-1)*10)/1000).toFixed(2).replace('.',',')+' km';};
function mapka(t){const P=daneTrasy(t.tr).surowe,xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  const obroc=(z1-z0)>(x1-x0);   /* dłuższy bok trasy poziomo */
  const Q=P.map(([x,z])=>obroc?[-z,x]:[x,z]),a=Q.map(p=>p[0]),b=Q.map(p=>p[1]);
  const ax=Math.min(...a),bx=Math.min(...b),w=Math.max(...a)-ax||1,h=Math.max(...b)-bx||1,s=Math.min(352/w,132/h),ox=(372-w*s)/2,oy=(152-h*s)/2;
  const R=Q.map(([x,y])=>[+(ox+(x-ax)*s).toFixed(1),+(oy+(y-bx)*s).toFixed(1)]),L=R.map(p=>p.join(',')).join(' '),k=R[R.length-1];
  return `<svg viewBox="0 0 372 152"><polyline points="${L}" fill="none" stroke="#06101f" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${L}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${R[0][0]}" cy="${R[0][1]}" r="7" fill="#3cff6a"/><circle cx="${k[0]}" cy="${k[1]}" r="7" fill="#ff5a4a"/></svg>`;}
function listaTras(){const el=$('trasyLista');el.innerHTML='';TRASY.forEach((t,i)=>{const b=+czytaj('brt_best_'+t.pref+klAuta(),0),k=document.createElement('button');
  k.className='trasa'+(i===TRASA_NR?' wyb':'');k.dataset.i=i;
  k.innerHTML=`<span class="nr">${t.nad||'ODCINEK '+t.pora}</span><b>${t.nazwa}</b><div class="trud t${t.trud||0}"><span>POZIOM TRUDNOŚCI</span><i>${[1,2,3,4,5].map(n=>`<u${n<=(t.trud||0)?' class="on"':''}></u>`).join('')}</i><em>${TRUD[t.trud||0]}</em></div>${mapka(t)}<div class="info"><span>Długość <strong>${dlKm(t)}</strong></span><span>Rekord <strong>${b?fmt(b):'—'}</strong></span></div>`;
  k.onclick=()=>{if(i===TRASA_NR)pokaz('glowne');else zmienOdcinek(i-ODC);};el.appendChild(k);});}

/* ---------- ustawienia ---------- */
let GLOS=+czytaj('brt_glosnosc',7), MGLOS=+czytaj('brt_muzglos',7), MUZYKA=czytaj('brt_muzyka','1')==='1', SNIEG_WL=czytaj('brt_snieg','1')==='1';
DZW.wycisz=czytaj('brt_dzwiek','1')==='0';
function zastosuj(){if(DZW.master)DZW.master.gain.value=GLOS/10;MUZ.GLOS=MUZYKA?MGLOS/10*1.14:0;SNIEG.visible=SNIEG_WL;}
const zazn=(sel,v)=>document.querySelectorAll(sel).forEach(b=>b.classList.toggle('wyb',b.dataset.v===v));
function ustOdswiez(){zazn('#uDzwiek button',DZW.wycisz?'0':'1');zazn('#uMuzyka button',MUZYKA?'1':'0');zazn('#uDuch button',DUCH_WL?'1':'0');zazn('#uSnieg button',SNIEG_WL?'1':'0');zazn('#uAdapt button',ADP.on?'1':'0');
  zazn('#uRuch button',KOKPIT.ruch);zazn('#uPora button',GRAFIKA.pora);zazn('#uJakosc button',GRAFIKA.jakosc);zazn('#uWidok button',KOKPIT.wl?'kokpit':'zza');$('uGlos').textContent=GLOS*10+'%';$('uMGlos').textContent=MUZYKA?MGLOS*10+'%':'WYŁ.';$('uNick').textContent=GRACZ.nick||'—';}
const klik=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f(b.dataset.v);zastosuj();ustOdswiez();});
klik('uDzwiek',v=>{DZW.wycisz=v==='0';zapisz('brt_dzwiek',v);if(!DZW.wycisz)dzwiekStart();});
klik('uGlos_',v=>{GLOS=Math.max(0,Math.min(10,GLOS+(+v)));zapisz('brt_glosnosc',GLOS);});
klik('uMGlos_',v=>{MGLOS=Math.max(0,Math.min(10,MGLOS+(+v)));zapisz('brt_muzglos',MGLOS);if(MGLOS>0&&!MUZYKA){MUZYKA=true;zapisz('brt_muzyka','1');}});
klik('uMuzyka',v=>{MUZYKA=v==='1';zapisz('brt_muzyka',v);});
klik('uDuch',v=>{DUCH_WL=v==='1';zapisz('brt_duch_wl',v);if(!DUCH_WL)ghost.visible=false;});
klik('uWidok',v=>{if((v==='kokpit')!==KOKPIT.wl)KOKPIT.przelacz();});
klik('uPora',v=>GRAFIKA.ustawPora(v));
klik('uRuch',v=>KOKPIT.ustawRuch(v));
klik('uJakosc',v=>GRAFIKA.ustawJakosc(v));
klik('uAdapt',v=>adaptUstaw(v==='1'));
klik('uSnieg',v=>{SNIEG_WL=v==='1';zapisz('brt_snieg',v);});
$('uPelny').onclick=()=>{const d=document;try{if(d.fullscreenElement)d.exitFullscreen();else d.documentElement.requestFullscreen().catch(()=>{});}catch(e){}};
$('uZmienNick').onclick=()=>otworzNick(false,false);
setInterval(()=>{zastosuj();const n=GRACZ.nick||'—';$('gNick').textContent=n;$('uNick').textContent=n;$('wPowit').textContent=GRACZ.nick?'Witaj ponownie, '+GRACZ.nick:'Witaj, kierowco';},250);

/* ---------- przełączanie ekranów ---------- */
const LISTA_AUT=()=>[...document.querySelectorAll('#menu .auto')].map(e=>e.dataset.auto);
function zmienAuto(d){const L=LISTA_AUT(),i=(L.indexOf(AUTO)+d+L.length)%L.length;AUTO=L[i];
  document.querySelectorAll('.auto').forEach(e=>e.classList.toggle('wyb',e.dataset.auto===AUTO));zapisz('brt_auto',AUTO);zbudujAuto();odswiez();}
$('lPrev').onclick=()=>zmienAuto(-1);$('lNext').onclick=()=>zmienAuto(1);
function lobbyOdswiez(){if(KOLORY)lakierUI();const p=KRT_PARAMETRY(AUTO),pr=(v,a,c)=>Math.max(.06,Math.min(1,(v-a)/(c-a))),w=(n,x)=>`<div><span>${n}</span><i><u style="width:${Math.round(x*100)}%"></u></i></div>`;
  $('gAuto2').textContent=AUTA_NAZWY[AUTO];$('gNick2').textContent=GRACZ.nick||'—';
  $('gStat').innerHTML=w('Prędkość',pr(p.vmax,0,210))+w('Przyspieszenie',pr(p.przysp,0,9))+w('Prowadzenie',pr(p.skret,1.4,2.95))+w('Przyczepność',pr(p.przyczep,4.5,10));
  const b=najlepszy(),r=(k,v,c)=>`<div class="lW"${c?` data-do="${c}"`:''}><span>${k}</span><b>${v}</b></div>`;
  $('lUst').innerHTML=r('Trasa',TRASA.pora+' · '+TRASA.nazwa+(TRASA.trud?' · '+TRUD[TRASA.trud]:'')+' ›','trasy')+r('Twój rekord',b?fmt(b):'brak');
  $('lUst').querySelectorAll('[data-do]').forEach(x=>x.onclick=()=>pokaz(x.dataset.do));}
function odswiez(){lobbyOdswiez();$('gAuto').textContent=AUTA_NAZWY[AUTO];$('gTrasa').textContent=TRASA.pora+' · '+TRASA.nazwa+(TRASA.trud?' · '+TRUD[TRASA.trud]:'');panel();listaTras();ustOdswiez();}
function pokaz(e){const skad=EKRAN;EKRAN=e;menu.querySelectorAll('.ekr').forEach(s=>s.classList.toggle('on',s.dataset.e===e));odswiez();
  const f=e==='garaz'?menu.querySelector('.auto.wyb'):e==='trasy'?menu.querySelector('.trasa.wyb'):e==='ustawienia'?menu.querySelector('.wroc[data-u]'):skad!=='glowne'?menu.querySelector(`[data-do="${skad}"]`):$('startBtn');
  if(nickOtwarte())NICK.pole.focus();else if(f)f.focus({preventScroll:true});}
menu.querySelectorAll('[data-do]').forEach(b=>b.addEventListener('click',()=>pokaz(b.dataset.do)));
menu.querySelectorAll('.jedz').forEach(b=>b.onclick=()=>startGry());

/* nick bez rejestracji online */
const startOrg=startGry;
let ODLOT=false;
startGry=function(){if(ODLOT)return;if(!GRACZ.nick){otworzNick(true,true);return;}
  if(stan!=='menu'||TRASY[ODC].wkrotce||czyZawody()){startOrg();return;}
  ODLOT=true;uiDzw('start');menu.classList.add('odlot');
  setTimeout(()=>{LOT.p.copy(camera.position);LOT.f=camera.fov;LOT.ox=u.ox;LOT.oy=u.oy;const d=new THREE.Vector3();camera.getWorldDirection(d);LOT.l.copy(camera.position).addScaledVector(d,30);LOT.t=0;LOT.a=true;
    startOrg();ODLOT=false;},520);};
$('startBtn').onclick=()=>startGry();
$('startBtn').onclick=()=>startGry();

/* powrót do menu: auto wraca na start, menu główne */
const menuOrg=pokazMenu;
pokazMenu=function(){const zGry=stan!=='menu';menuOrg();if(zGry){nowyPrzejazd();stan='menu';akum=0;POP.x=A.x;POP.z=A.z;POP.y=A.y;POP.h=A.h;pokaz('glowne');}else pokaz(EKRAN);};

/* ---------- klawiatura w menu (przed obsługą gry) ---------- */
addEventListener('keydown',e=>{
  if(stan!=='menu'||menu.style.display==='none'||(e.target&&e.target.tagName==='INPUT')||nickOtwarte()||kontoOtwarte()||rankingOtwarty()||zasadyOtwarte()||window.KARTA_ZABLOK||licOtw())return;
  const strz=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code);
  if(!strz&&e.code!=='Enter'&&e.code!=='Escape'&&e.code!=='Space')return;
  e.stopImmediatePropagation();
  if(e.code==='Escape'){e.preventDefault();pokaz('glowne');return;}
  const s=menu.querySelector('.ekr.on'),L=[...s.querySelectorAll('button,.auto,.opcja')].filter(x=>x.offsetParent),akt=L.indexOf(document.activeElement);
  if(strz){e.preventDefault();if(!L.length)return;if(akt<0){L[0].focus();return;}
    const r=L[akt].getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,[dx,dy]={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];
    let naj=null,nd=1e9;for(const x of L){if(x===L[akt])continue;const q=x.getBoundingClientRect(),ux=q.left+q.width/2-cx,uy=q.top+q.height/2-cy,wzd=ux*dx+uy*dy,bok=Math.abs(ux*dy-uy*dx);if(wzd<6)continue;const d=wzd+bok*2.5;if(d<nd){nd=d;naj=x;}}
    if(naj)naj.focus();return;}
  if(akt<0&&e.code==='Enter'){e.preventDefault();if(EKRAN==='glowne')startGry();}
},true);

/* ---------- kamera pokazowa: obrót wokół auta ---------- */
const UJ={witaj:{r:9,h:2.1,ox:0,oy:-95,fov:40},glowne:{r:9.2,h:2.9,ox:-380,oy:-20,fov:40},garaz:{r:12,h:2.7,ox:330,oy:240,fov:40},trasy:{r:11,h:4,ox:-520,oy:0,fov:42},ustawienia:{r:11,h:3.5,ox:-500,oy:-200,fov:42}};
const u={...UJ.witaj};let kat=2.5;
const kameraOrg=kamera;
const LOT={a:false,t:0,dur:1.5,p:new THREE.Vector3(),l:new THREE.Vector3(),f:40,ox:0,oy:0};
kamera=function(dt){kameraOrg(dt);if(stan==='menu'){const gar=EKRAN==='garaz'&&!PV.off;if(car.visible===gar)car.visible=!gar;if(gar)try{podgladKlatka(Math.min(dt,.05));}catch(e){PV.off=true;}}else if(!car.visible)car.visible=true;
  if(LOT.a){LOT.t+=Math.min(dt,.05);const x=Math.min(1,LOT.t/LOT.dur);window.LOTUKR=x<.72;const e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,d=new THREE.Vector3();camera.getWorldDirection(d);
    const tg=camera.position.clone().addScaledVector(d,30);camera.position.lerpVectors(LOT.p,camera.position,e);tg.lerpVectors(LOT.l,tg,e);camera.lookAt(tg);
    camera.fov=LOT.f+(camera.fov-LOT.f)*e;camera.setViewOffset(1600,900,LOT.ox*(1-e),LOT.oy*(1-e),1600,900);camera.updateProjectionMatrix();
    if(x>=1){LOT.a=false;if(stan!=='menu')camera.clearViewOffset();menu.classList.remove('odlot');}return;}
  const wm=stan==='menu';$('ekran').classList.toggle('wmenu',wm);if(!wm)return;
  if(EKRAN==='tuning'&&window.GAR3D&&GAR3D.aktywny){GAR3D.kamera(dt);return;}
  const wit=okl.style.display!=='none'&&!okl.classList.contains('znika')&&!okl.classList.contains('laduje'),c=UJ[wit?'witaj':EKRAN],k=Math.min(1,dt*3.5);
  for(const n in u)u[n]+=(c[n]-u[n])*k;kat+=Math.min(dt,.05)*0.22;
  const p=car.position,a=car.rotation.y+kat;
  camera.position.set(p.x+Math.sin(a)*u.r,p.y+u.h,p.z+Math.cos(a)*u.r);cel.set(p.x,p.y+.8,p.z);camera.lookAt(cel);
  camera.fov=u.fov;camera.setViewOffset(1600,900,u.ox,u.oy,1600,900);camera.updateProjectionMatrix();
  pokazKafle(p.x,p.z,130);};

/* po zamknięciu okna nicku pole musi oddać klawiaturę menu */
new MutationObserver(()=>{if(!nickOtwarte()){NICK.pole.blur();if(stan==='menu')pokaz(EKRAN);}}).observe(NICK.el,{attributes:true,attributeFilter:['style']});
odswiez();zastosuj();pokaz('glowne');
/* nowy gracz: okno nicku dopiero po zamknięciu ekranu powitalnego */
if(nickOtwarte()&&!okl.classList.contains('laduje')){NICK.el.style.display='none';
  const po=new MutationObserver(()=>{if(okl.classList.contains('znika')){po.disconnect();setTimeout(()=>otworzNick(false,true),350);}});po.observe(okl,{attributes:true,attributeFilter:['class']});}
document.fonts.ready.then(()=>okl.classList.add('gotowe'));

/* ---------- okno LICZNIK w garażu ---------- */
const licOkno=$('licznikOkno');function licOtw(){return licOkno.classList.contains('on');}
const SW_AK=['#7ee8ff','#7cff8a','#ffc933','#ff9f1c','#ff4a3a','#ff6ad5','#b18cff','#ffffff'],SW_TLO=['#0a1426','#05070b','#1b120a','#10241b','#2a0f18','#161a2e','#2b2b2f','#f1ede2'];
const swatche=(el,lista,wej)=>{el.innerHTML=lista.map(k=>`<i data-k="${k}" style="background:${k}"></i>`).join('');el.onclick=e=>{const k=e.target.dataset.k;if(k){wej.value=k;wej.dispatchEvent(new Event('input'));}};};
$('lSzab').innerHTML=Object.keys(LSZAB).map(k=>`<button data-v="${k}">${LSZAB[k].nazwa}</button>`).join('');
swatche($('lSwAk'),SW_AK,$('lAk'));swatche($('lSwTlo'),SW_TLO,$('lTlo'));
function licZapisz(){zapisz('brt_licznik',JSON.stringify(LIC));}
function licOdswiez(){$('lAk').value=LIC.ak;$('lTlo').value=LIC.tlo;zazn('#lSzab button',LIC.szab);}
$('lSzab').onclick=e=>{const b=e.target.closest('button');if(!b)return;const T=LSZAB[b.dataset.v];LIC={szab:b.dataset.v,ak:T.ak,tlo:T.tlo};licZapisz();licOdswiez();};
$('lAk').oninput=e=>{LIC.ak=e.target.value;licZapisz();};$('lTlo').oninput=e=>{LIC.tlo=e.target.value;licZapisz();};
$('lReset').onclick=()=>{const T=LSZAB[LIC.szab];LIC.ak=T.ak;LIC.tlo=T.tlo;licZapisz();licOdswiez();};
let licPetla=0;const licSt={v:0,rpm:0,max:180,bieg:1},licC=$('lPodglad').getContext('2d');
function licOtworz(){licOkno.classList.add('on');licOdswiez();clearInterval(licPetla);const t0=performance.now();
  licPetla=setInterval(()=>{const t=(performance.now()-t0)/1000,w=(Math.sin(t*.9-1.2)+1)/2;licSt.v=w*172;licSt.bieg=Math.min(6,1+Math.floor(licSt.v/30));licSt.rpm=1500+((licSt.v%30)/30)*5400;licznikRysuj(licC,licSt,LIC);},33);$('licOk').focus();}
function licZamknij(){licOkno.classList.remove('on');clearInterval(licPetla);const b=$('licznikBtn');if(b)b.focus({preventScroll:true});}
$('licznikBtn').onclick=licOtworz;$('licOk').onclick=licZamknij;
addEventListener('keydown',e=>{if(licOtw()&&e.code==='Escape'){e.stopImmediatePropagation();e.preventDefault();licZamknij();}},true);


/* ---------- dźwięki interfejsu ---------- */
function uiDzw(typ){if(!DZW.ok||DZW.wycisz||!DZW.ctx||DZW.ctx.state!=='running')return;const c=DZW.ctx,t=c.currentTime+.005;
  const bip=(f0,f1,d,v,ty,t0)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t+t0);o.frequency.exponentialRampToValueAtTime(f1,t+t0+d);
    g.gain.setValueAtTime(0,t+t0);g.gain.linearRampToValueAtTime(v,t+t0+.006);g.gain.exponentialRampToValueAtTime(.0008,t+t0+d);o.connect(g);g.connect(DZW.master);o.start(t+t0);o.stop(t+t0+d+.02);};
  if(typ==='hover')bip(1500,1900,.045,.035,'sine',0);
  else if(typ==='klik'){bip(620,940,.07,.12,'triangle',0);bip(940,1250,.09,.09,'triangle',.05);}
  else if(typ==='wstecz'){bip(820,420,.11,.12,'triangle',0);}
  else if(typ==='wybor'){bip(520,780,.06,.12,'square',0);bip(780,1170,.1,.1,'square',.06);bip(1170,1560,.14,.08,'sine',.12);}
  else if(typ==='start'){bip(180,720,.5,.18,'sawtooth',0);bip(360,1440,.5,.08,'square',0);bip(90,60,.5,.2,'sine',.02);}}
let uiOstatni=null;
menu.addEventListener('mouseover',e=>{const b=e.target.closest('button,.auto,.trasa,.kafel,.lW[data-do]');if(b&&b!==uiOstatni&&!menu.classList.contains('odlot')){uiOstatni=b;uiDzw('hover');}else if(!b)uiOstatni=null;});
menu.addEventListener('click',e=>{const b=e.target.closest('button,.auto,.trasa,.kafel,.lW[data-do]');if(!b)return;
  if(b.id==='startBtn'||b.classList.contains('jedz'))return;
  uiDzw(b.classList.contains('lBack')||b.classList.contains('wroc')||b.dataset.do==='glowne'&&b.classList.contains('lGot')?'wstecz':b.classList.contains('auto')||b.classList.contains('trasa')||b.classList.contains('lGot')?'wybor':'klik');
  b.classList.remove('puls');void b.offsetWidth;b.classList.add('puls');},true);
/* wejście elementów ekranu po kolei */
const _pokaz=pokaz;pokaz=function(e){_pokaz(e);const s=menu.querySelector('.ekr.on');if(s){let i=0;s.querySelectorAll('.kafel,.auto,.trasa,.opc,.lW,.lKarta,.dane,.wroc,.jedz,.lBack,.lNag').forEach(x=>{x.style.setProperty('--i',Math.min(i++,24));});}};

/* ---------- lakier i wzory ---------- */
var KOLORY=['#c4161c','#e8581c','#e8c81c','#30a24a','#1d4fa8','#2a8fe0','#6a3fb5','#d04a9a','#f2f2f0','#9aa0a8','#2a2e36','#0d0f12'];
var WZORY=[['fab','Fabryczny'],['pasy','Pasy'],['szach','Szachownica'],['ukos','Ukośne'],['kamo','Kamuflaż'],['plomien','Płomienie'],['kropki','Kropki'],['dwu','Dwukolorowy']];
function lakierUI(){const bx=$('lLak');if(!bx)return;
  if(typeof RAJD==='undefined'||!RAJD[AUTO]){bx.innerHTML='<div class="lLakT">LAKIER</div><div class="lLakN">Ten pojazd ma stały lakier fabryczny.</div>';return;}
  const L=LAKIER.pobierz(AUTO),k=L.k||RAJD[AUTO].o.kol,wz=L.wz||'fab',k2=L.k2||'#f2f2f0';
  const sw=(lista,akt,at)=>lista.map(c=>`<button class="sw${c.toLowerCase()===String(akt).toLowerCase()?' on':''}" style="background:${c}" data-${at}="${c}" aria-label="${c}"></button>`).join('');
  bx.innerHTML=`<div class="lLakT">LAKIER<button class="lRes" data-reset="1">RESET</button></div>
   <div class="lLakW"><span>Kolor</span><div>${sw(KOLORY,k,'k')}</div></div>
   <div class="lLakW"><span>Wzór</span><div>${WZORY.map(w=>`<button class="wz${w[0]===wz?' on':''}" data-wz="${w[0]}">${w[1]}</button>`).join('')}</div></div>
   ${wz==='fab'?'':`<div class="lLakW"><span>Kolor wzoru</span><div>${sw(KOLORY,k2,'k2')}</div></div>`}`;}
function lakierZmiana(p){if(p===null)LAKIER.reset(AUTO);else LAKIER.ustaw(AUTO,p);delete AUTA_GOTOWE[AUTO];zbudujAuto();if(KOKPIT.odswiez)KOKPIT.odswiez();PV.klucz='';lakierUI();uiDzw('klik');}
$('lLak').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k)lakierZmiana({k:b.dataset.k});else if(b.dataset.k2)lakierZmiana({k2:b.dataset.k2});else if(b.dataset.wz)lakierZmiana({wz:b.dataset.wz});else if(b.dataset.reset)lakierZmiana(null);});

/* ---------- obracający się podgląd auta (przezroczyste tło) ---------- */
const PV={w:520,h:232,sc:new THREE.Scene(),cam:new THREE.PerspectiveCamera(28,520/232,.5,60),cv:$('lMini'),g:null,klucz:'',t:0,n:0};
PV.rt=new THREE.WebGLRenderTarget(PV.w,PV.h);PV.buf=new Uint8ClampedArray(PV.w*PV.h*4);PV.ctx=PV.cv.getContext('2d');PV.img=new ImageData(PV.buf,PV.w,PV.h);
PV.sc.add(new THREE.HemisphereLight(0xffffff,0x50606c,.95));{const d=new THREE.DirectionalLight(0xffffff,.85);d.position.set(4,7,5);PV.sc.add(d);}
PV.cam.position.set(0,1.7,7.3);PV.cam.lookAt(0,.65,0);
function podgladKlatka(dt){if(PV.off||EKRAN!=='garaz'||document.hidden)return;
  const kl=AUTO+JSON.stringify(LAKIER.pobierz(AUTO));
  if(kl!==PV.klucz){PV.klucz=kl;if(PV.g)PV.sc.remove(PV.g);PV.g=budujAuto(AUTO);PV.sc.add(PV.g);}
  PV.t+=dt;PV.g.rotation.y=PV.t*.8+.6;
  /* odczyt pikseli asynchroniczny (PBO + fence): bez zatrzymywania GPU, więc menu nie przycina */
  const gl=renderer.getContext(),as=PV.as||(PV.as={ok:!!(gl.fenceSync&&gl.createBuffer&&renderer.capabilities.isWebGL2),pbo:null,sync:null});
  if(as.sync){try{const st=gl.clientWaitSync(as.sync,0,0);if(st===gl.ALREADY_SIGNALED||st===gl.CONDITION_SATISFIED){gl.deleteSync(as.sync);as.sync=null;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,as.pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,PV.buf);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);PV.ctx.putImageData(PV.img,0,0);}}catch(e){as.ok=false;as.sync=null;}}
  if(as.sync)return;
  if(++PV.n%2)return;
  const ca=renderer.getClearAlpha(),cc=renderer.getClearColor(new THREE.Color());
  try{renderer.setRenderTarget(PV.rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(PV.sc,PV.cam);
    let zrobione=false;
    if(as.ok){try{if(!as.pbo){as.pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,as.pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,PV.buf.byteLength,gl.STREAM_READ);}else gl.bindBuffer(gl.PIXEL_PACK_BUFFER,as.pbo);
      gl.readPixels(0,0,PV.w,PV.h,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);as.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();zrobione=true;}catch(e){as.ok=false;try{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);}catch(e2){}}}
    if(!zrobione){renderer.readRenderTargetPixels(PV.rt,0,0,PV.w,PV.h,PV.buf);PV.ctx.putImageData(PV.img,0,0);}}
  catch(e){PV.off=true;PV.cv.style.display='none';}   /* karta nie pozwala na odczyt – podgląd wyłączony, auto widać w scenie */
  finally{try{renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);}catch(e){}}}
lakierUI();
window.__LOT=LOT;
window.__MENU={pokaz:e=>pokaz(e),odswiez:()=>odswiez(),ekran:()=>EKRAN,u:u,UJ:UJ};
})();
