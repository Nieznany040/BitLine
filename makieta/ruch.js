/* Ruch kabiny i głowy kierowcy w widoku z pierwszej osoby.
   Tylko to, co widać: nie zmienia toru jazdy ani czasów (te liczy fizyka.js).
   Bez biblioteki 3D – same liczby, więc da się to sprawdzić osobno. */
function RUCH_KABINY(){
  const ogr=(v,m)=>Math.max(-m,Math.min(m,v)), dojdz=(a,b,k,d)=>a+(b-a)*(1-Math.exp(-k*d));
  /* sprężyna z tłumieniem: f – częstotliwość [Hz], t – tłumienie (1 = bez bujania) */
  const spr=(f,t)=>({x:0,v:0,w:6.2832*f,t,
    krok(cel,d){const n=Math.ceil(d/(1/120))||1,h=d/n;for(let i=0;i<n;i++){this.v+=(this.w*this.w*(cel-this.x)-2*this.t*this.w*this.v)*h;this.x+=this.v*h;}return this.x;},
    zeruj(){this.x=this.v=0;}});
  const przech=spr(1.7,.38), nurk=spr(1.9,.42), gx=spr(2.3,.5), gy=spr(3.2,.32), gz=spr(2.1,.55), kier=spr(7,.35);
  let p=null, aB=0, aW=0, aP=0, droga=0, t=0, wstrzas=0, patrz=0;
  const o={x:0,y:0,z:0,przechyl:0,pochyl:0,patrz:0,kier:0,bok:0,wstrzas:0};
  function reset(){p=null;aB=aW=aP=droga=wstrzas=patrz=0;[przech,nurk,gx,gy,gz,kier].forEach(s=>s.zeruj());for(const k in o)o[k]=0;}

  /* s: x,y,z,kurs,vx,vz,wPowietrzu,pobocze(0/1/2),obroty,ster,poslizg,bieg ; moc: 0 = wyłączone */
  function krok(d,s,moc){
    if(!(d>0))return o;d=Math.min(d,.05);t+=d;
    if(p&&Math.hypot(s.x-p.x,s.z-p.z)>8)reset();          // nowy przejazd / przestawienie auta
    const vy=p?(s.y-p.y)/d:0;
    if(!p)p={x:s.x,y:s.y,z:s.z,vx:s.vx,vz:s.vz,vy:0,air:s.wPowietrzu,bieg:s.bieg};
    const fx=-Math.sin(s.kurs),fz=-Math.cos(s.kurs),rx=-fz,rz=fx;
    const dvx=s.vx-p.vx,dvz=s.vz-p.vz,dv=Math.hypot(dvx,dvz),v=Math.hypot(s.vx,s.vz),q=Math.min(1,v/40);
    let bok=(dvx*rx+dvz*rz)/d, wzd=(dvx*fx+dvz*fz)/d, pion=(vy-p.vy)/d;

    if(dv>1.6+25*d){                                        // uderzenie: głowa leci dalej, gdy auto staje
      const sx=(dvx*rx+dvz*rz),sz=(dvx*fx+dvz*fz),s1=Math.min(1,dv/9);
      gx.v-=ogr(sx*.09,.7);gz.v+=ogr(sz*.09,.8);przech.v+=ogr(sx*.07,.6);nurk.v+=ogr(sz*.06,.6);gy.v-=.25*s1;kier.v+=(sx<0?-1:1)*2.5*s1;
      wstrzas=Math.min(1,wstrzas+s1);bok=wzd=0;}
    if(p.air&&!s.wPowietrzu){const u=Math.min(1,Math.abs(p.vy)/4)+.35;gy.v-=.55*u;nurk.v-=.45*u;wstrzas=Math.min(1,wstrzas+.6*u);pion=0;}
    if(s.bieg!==p.bieg&&s.bieg>p.bieg&&v>3){gz.v+=.16;nurk.v-=.09;}   // szarpnięcie przy zmianie biegu

    aB=dojdz(aB,ogr(bok,18),9,d);aW=dojdz(aW,ogr(wzd,19),9,d);aP=dojdz(aP,ogr(pion,14),14,d);
    droga+=v*d;wstrzas=Math.max(0,wstrzas-d*2.2);

    /* nierówności zależą od przejechanej drogi, nie od czasu: stojące auto nie podskakuje */
    const fala=(a,b)=>Math.sin(droga*a)*.6+Math.sin(droga*b+1.7)*.4;
    const teren=s.wPowietrzu?0:[.16,.55,1][s.pobocze|0]*Math.min(1,v/14);
    const jalowe=v<1.5?.00045+s.obroty*7e-8:.00012;

    const r=przech.krok(aB*.0048,d), n=nurk.krok(aW*.0037,d);
    const hx=gx.krok(-aB*.0024,d), hy=gy.krok(-aP*.0021,d), hz=gz.krok(aW*.0026,d);
    patrz=dojdz(patrz,ogr(s.ster*.075-s.poslizg*.55*q,.3),5,d);
    const k=kier.krok(0,d)*.09+fala(5.1,8.3)*(teren*.035)+Math.sin(droga*13)*wstrzas*.03;

    o.x=(ogr(hx,.07)+fala(2.9,4.7)*teren*.006)*moc;
    o.y=(ogr(hy,.06)+fala(3.7,6.1)*teren*.011+Math.sin(t*47)*jalowe+Math.sin(t*61)*wstrzas*.006)*moc;
    o.z=ogr(hz,.07)*moc;
    o.przechyl=(ogr(r,.11)+fala(1.9,3.3)*teren*.011+Math.sin(t*53)*wstrzas*.008)*moc;
    o.pochyl=(ogr(n,.09)+fala(2.3,5.3)*teren*.008+Math.sin(t*41)*wstrzas*.009)*moc;
    o.patrz=patrz*moc;o.kier=k*Math.min(1,moc);o.bok=aB;o.wstrzas=wstrzas;
    p={x:s.x,y:s.y,z:s.z,vx:s.vx,vz:s.vz,vy,air:s.wPowietrzu,bieg:s.bieg};
    return o;}
  return {krok,reset,o};}
if(typeof module!=='undefined')module.exports=RUCH_KABINY;
