/* BitLine Rally – własne dźwięki liczone w kodzie (bez żadnych nagrań).
   Same funkcje: dostają częstotliwość próbkowania, zwracają tablice próbek (można je sprawdzić bez przeglądarki). */
const SYNT=(()=>{
  const TAU=Math.PI*2;
  const los=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
  /* wyrównanie: bez składowej stałej, szczyt = poziom */
  function norm(d,poziom){let m=0,s=0;for(let i=0;i<d.length;i++)s+=d[i];s/=d.length;for(let i=0;i<d.length;i++){d[i]-=s;m=Math.max(m,Math.abs(d[i]));}
    const k=poziom/(m||1);for(let i=0;i<d.length;i++)d[i]*=k;return d;}

  /* charakter silnika: cyl – liczba cylindrów, rez – rezonanse wydechu [Hz, siła], zanik [s], nierowno – różnice między cylindrami, szum, ostro – przester */
  const SILNIKI={
    r4:    {cyl:4, rez:[[190,1],[410,.7],[980,.3]],  zanik:.0075,nierowno:.16,szum:.30,ostro:1.8,turbo:0},
    turbo: {cyl:4, rez:[[150,1],[340,.8],[760,.35]], zanik:.0085,nierowno:.24,szum:.34,ostro:2.2,turbo:1},
    v6:    {cyl:6, rez:[[170,1],[520,.6],[1300,.25]],zanik:.0065,nierowno:.10,szum:.24,ostro:1.7,turbo:0},
    v8:    {cyl:8, rez:[[92,1],[210,.9],[520,.3]],   zanik:.0125,nierowno:.55,szum:.36,ostro:2.6,turbo:0},
    v10:   {cyl:10,rez:[[260,1],[720,.8],[1900,.35]],zanik:.0048,nierowno:.08,szum:.18,ostro:1.5,turbo:0},
    diesel:{cyl:4, rez:[[70,1],[150,.8],[1500,.45]], zanik:.0140,nierowno:.45,szum:.75,ostro:2.4,turbo:0},
    buggy: {cyl:2, rez:[[130,1],[620,.6],[1450,.3]], zanik:.0080,nierowno:.35,szum:.45,ostro:2.8,turbo:0}};
  const AUTA={strzala:'turbo',klin:'turbo',byk:'turbo',ostrze:'turbo',szafir:'turbo',perla:'turbo',celika:'turbo',fabula:'turbo',i20w:'turbo',reno5:'turbo',hatch:'turbo',coupe:'r4',pickup:'v6',buggy:'buggy',busik:'diesel',traktor:'diesel'};
  const profil=auto=>SILNIKI[AUTA[auto]||'r4'];
  const OBROTY=[1100,2400,4100,6300];

  /* pętla silnika przy stałych obrotach: ciąg wybuchów w cylindrach, każdy pobudza rezonanse wydechu. Liczona „w kółko”, więc bez trzasku na szwie. */
  function silnik(sr,p,rpm){
    const zaplony=rpm/60*p.cyl/2, cykle=Math.max(4,Math.round(zaplony/p.cyl*1.2)), ile=cykle*p.cyl, n=Math.round(sr*ile/zaplony);
    const d=new Float32Array(n),r=los(1000+Math.round(rpm)+p.cyl*7);
    const cylA=[],cylT=[];for(let c=0;c<p.cyl;c++){cylA.push(1-p.nierowno*r());cylT.push((r()-.5)*p.nierowno*.22);}
    const okres=n/ile, dl=Math.min(n,Math.round(sr*p.zanik*4));
    for(let k=0;k<ile;k++){const c=k%p.cyl,start=Math.round(k*okres+cylT[c]*okres+(r()-.5)*okres*.04),a=cylA[c]*(.92+.16*r());
      for(let i=0;i<dl;i++){const t=i/sr,obw=Math.exp(-t/p.zanik)*Math.min(1,i/(sr*.0006));let v=0;
        for(const [f,s] of p.rez)v+=s*Math.sin(TAU*f*(1+rpm/26000)*t);
        v+=(r()*2-1)*p.szum*Math.exp(-t/(p.zanik*.35))*2;
        d[(((start+i)%n)+n)%n]+=v*obw*a;}}
    let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));
    for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/(m||1)*p.ostro);
    return norm(d,.8);}

  /* szum w paśmie (filtr rezonansowy), przenikany końcem w początek */
  function pasmo(sr,sek,f,q,seed){const n=Math.round(sr*sek),z=Math.round(sr*.12),x=new Float32Array(n+z),r=los(seed),w=TAU*f/sr,al=Math.sin(w)/(2*q),a0=1+al,b=al/a0,a1=-2*Math.cos(w)/a0,a2=(1-al)/a0;
    let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<n+z;i++){const s=r()*2-1,y=b*s-b*x2-a1*y1-a2*y2;x2=x1;x1=s;y2=y1;y1=y;x[i]=y;}
    const o=x.slice(0,n);for(let i=0;i<z;i++){const u=i/z;o[i]=x[i]*u+x[n+i]*(1-u);}return o;}
  /* pisk opon: kilka lekko falujących tonów + szum */
  function pisk(sr){const sek=1.5,n=Math.round(sr*sek),d=pasmo(sr,sek,1500,3,77);for(let i=0;i<n;i++)d[i]*=1.4;
    for(const [f,a,w,g] of [[820,.5,4,9],[1240,.34,6,13],[1660,.2,8,7]]){let fi=0;for(let i=0;i<n;i++){const t=i/sr;fi+=TAU*(f+g*Math.sin(TAU*w*t/sek*2))/sr;d[i]+=a*Math.sin(fi)*(.8+.2*Math.sin(TAU*(w+3)*t/sek));}
      const reszta=fi%TAU;for(let i=0;i<n;i++){const u=i/n;if(u>.96)d[i]*=1-(u-.96)/.04*Math.min(1,Math.abs(reszta)/3.2)*.5;}}
    return norm(d,.7);}
  /* chrzęst śniegu pod kołami: gęste, krótkie trzaski */
  function snieg(sr){const sek=1.2,n=Math.round(sr*sek),d=pasmo(sr,sek,900,.8,31),r=los(5);for(let i=0;i<n;i++)d[i]*=.35;
    for(let k=0;k<420;k++){const s=Math.floor(r()*n),dl=Math.floor(sr*(.002+r()*.007)),a=.25+r()*r();for(let i=0;i<dl;i++)d[(s+i)%n]+=(r()*2-1)*a*Math.exp(-i/dl*4);}
    return norm(d,.8);}
  const wiatr=sr=>norm(pasmo(sr,2.5,420,.7,913),.8);

  /* muzyka menu „Śnieżna pętla”: 16 taktów, 124 BPM, a-moll (Am F C G), perkusja + bas + arpeggio + melodia */
  function muzyka(sr){
    const bpm=124,u=60/bpm/4,takty=16,n=Math.round(sr*u*16*takty),d=new Float32Array(n),r=los(2024);
    const hz=m=>440*Math.pow(2,(m-69)/12);
    const dodaj=(krok,sek,fn)=>{const s=Math.round(krok*u*sr),dl=Math.round(sek*sr);for(let i=0;i<dl;i++)d[(s+i)%n]+=fn(i/sr,i);};
    const ton=(krok,midi,sek,a,ksztalt,zanik)=>{const f=hz(midi);dodaj(krok,sek,t=>{const fz=(f*t)%1,v=ksztalt==='pila'?fz*2-1:ksztalt==='kw'?(fz<.3?1:-1):Math.sin(TAU*f*t);
      return v*a*Math.min(1,t/.004)*Math.exp(-t/zanik)*Math.min(1,(sek-t)/.02);});};
    const AK=[[45,[57,60,64]],[41,[53,57,60]],[48,[55,60,64]],[43,[55,59,62]]];
    const MEL=[[76,0,3],[74,3,3],[72,6,2],[69,8,6],[72,16,3],[74,19,3],[76,22,2],[77,24,8],[79,32,3],[76,35,3],[72,38,2],[74,40,6],[74,48,3],[71,51,3],[67,54,2],[71,56,8]];
    for(let t=0;t<takty;t++){const o=t*16,[bas,ak]=AK[t%4],pelny=t>=4;
      for(let k=0;k<16;k++){
        if(k%4===0){dodaj(o+k,.22,x=>Math.sin(TAU*(48*x+110*.03*(1-Math.exp(-x/.03))))*Math.exp(-x/.09)*.85);}            // stopa
        if(k===4||k===12){dodaj(o+k,.18,x=>((r()*2-1)*.8+Math.sin(TAU*190*x)*.5)*Math.exp(-x/.05)*.34);}                   // werbel
        if(k%2===1||pelny){let p=0;dodaj(o+k,.04,x=>{const s=r()*2-1,v=s-p;p=s;return v*Math.exp(-x/.012)*(k%4===2?.13:.07);});}
        if(k%2===0)ton(o+k,bas-12+(k%8===6?12:0),u*1.8,.30,'pila',.16);                                                        // bas
        ton(o+k,ak[[0,1,2,1][k%4]]+(k%8>3?12:0),u*.95,pelny?.085:.11,'kw',.07);}
      for(const m of ak)ton(o,m,u*16,.045,'sin',2.5);}
    for(const od of [4,12])for(const [m,krok,dl] of MEL){ton(od*16+krok,m,u*dl,.17,'kw',.45);ton(od*16+krok+3,m,u*dl,.05,'kw',.3);}
    for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*.9);
    return norm(d,.75);}
  return {SILNIKI,AUTA,profil,OBROTY,silnik,pisk,snieg,wiatr,muzyka};})();
if(typeof module!=='undefined')module.exports=SYNT;
