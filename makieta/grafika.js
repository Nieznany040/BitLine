/* ===== GRAFIKA: niebo, góry, pora dnia, obróbka obrazu (poświata, promienie, barwy), pył śnieżny, reflektory ===== */
window.GRAFIKA=(()=>{
const T=THREE, czytaj=(k,d)=>{try{return localStorage.getItem(k)||d;}catch(e){return d;}}, zapisz=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const dotyk=matchMedia('(pointer:coarse)').matches;
let pora=czytaj('brt_pora','ranek'), jakosc=czytaj('brt_grafika',dotyk?'nis':'wys');
const PORY={
  ranek:{asf:0xaebfe8,gora:0x3566ab,srodek:0x86b0e6,hor:0xffd2ae,mgla:0xcfc3d4,slonce:[-.42,.17,-.89],tarcza:0xfff0c8,chmura:0xffe4d2,
         sun:0xffd09a,sunI:.82,sunP:[-44,40,26],niebo:0xbdd6ff,ziemia:0x827c9e,hemiI:.76,gory:[0x8d8cb4,0x6b7099],snieg:0xffdccb,swiatla:0,promienie:.55},
  dzien:{gora:0x1f5fc4,srodek:0x6fa8ee,hor:0xd4e9ff,mgla:0xb7cbe8,slonce:[-.55,.42,-.72],tarcza:0xffffff,chmura:0xffffff,
         sun:0xfff0dc,sunI:.66,sunP:[-40,52,22],niebo:0xc4dcff,ziemia:0x7a84a0,hemiI:.76,gory:[0x8fabd4,0x6485b8],snieg:0xf4f8ff,swiatla:0,promienie:.2},
  zmierzch:{asf:0x7d78ae,gora:0x0b1236,srodek:0x333a78,hor:0xf08a5d,mgla:0x55517f,slonce:[-.3,.07,-.95],tarcza:0xffc078,chmura:0xc9708a,
         sun:0xff8f5a,sunI:.5,sunP:[-50,22,-6],niebo:0x7488da,ziemia:0x2a2c4c,hemiI:.6,gory:[0x454474,0x2c2f57],snieg:0xd58c9c,swiatla:1,promienie:.75}};
const MGLA_ASF={value:new T.Color(0xffd2ae)}, SILA_ASF={value:.55};
/* asfalt: mokry, oblodzony połysk – przy płaskim spojrzeniu odbija kolor horyzontu (wywoływane przy budowie drogi) */
function asfalt(mat){mat.onBeforeCompile=sh=>{sh.uniforms.uHor=MGLA_ASF;sh.uniforms.uLod=SILA_ASF;
  sh.fragmentShader='uniform vec3 uHor;uniform float uLod;\n'+sh.fragmentShader.replace('#include <fog_fragment>',`{vec3 wd=normalize(cameraPosition-vSnW);float fr=pow(1.0-clamp(wd.y,0.0,1.0),4.0);
    float lata=.85+.15*sin(vSnW.x*.21+sin(vSnW.z*.13)*2.0)*sin(vSnW.z*.17);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,uHor*.82,clamp(fr*uLod*lata,0.0,.45));}
#include <fog_fragment>`);};mat.needsUpdate=true;}

/* ---------- budowa (przy pierwszej klatce – po scaleniu nieruchomej sceny) ---------- */
let gotowe=false,NIEBO,GORY,PYL,REFL,WIAZKA;const gory=[],kol=h=>new T.Color(h);
const HEMI=()=>scene.children.find(o=>o.isHemisphereLight);
function krazek(miekkosc){const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(miekkosc,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);return new T.CanvasTexture(cv);}
function niebo(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{gora:{value:kol(0)},srodek:{value:kol(0)},hor:{value:kol(0)},mgla:{value:kol(0)},tarcza:{value:kol(0)},chmura:{value:kol(0)},kier:{value:new T.Vector3()},czas:{value:0},gwiazdy:{value:0}},
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform vec3 gora,srodek,hor,mgla,tarcza,chmura,kier;uniform float czas,gwiazdy;varying vec3 vD;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.0;for(int k=0;k<5;k++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.0);float s=max(dot(d,kier),0.0);
    vec3 c=mix(hor,srodek,smoothstep(.02,.22,y));c=mix(c,gora,smoothstep(.2,.7,y));
    c=mix(c,hor,pow(s,5.0)*.55*(1.0-smoothstep(0.0,.45,y)));
    vec2 uv=d.xz/(d.y+.13);float ch=smoothstep(.5,.82,fbm(uv*vec2(.55,1.25)+vec2(czas*.004,0.0)))*smoothstep(.03,.14,d.y)*(1.0-smoothstep(.55,.9,d.y));
    c=mix(c,mix(chmura,tarcza,pow(s,6.0)),ch*.72);
    if(gwiazdy>0.0){vec2 g=floor(vec2(atan(d.z,d.x)*260.0,d.y*260.0));c+=vec3(step(.996,h(g))*h(g+7.0))*gwiazdy*smoothstep(.12,.5,d.y)*(1.0-ch);}
    c+=tarcza*(pow(s,900.0)*.25+pow(s,60.0)*.22+pow(s,8.0)*.12)*(1.0-ch*.6);
    c+=tarcza*smoothstep(.99955,.99975,dot(d,kier))*2.2*(1.0-ch*.5);
    c=mix(mgla,c,smoothstep(-.005,.07,d.y));
    gl_FragColor=vec4(c,1.0);}`});
  const o=new T.Mesh(new T.SphereGeometry(390,48,24),m);o.renderOrder=-10;o.frustumCulled=false;scene.add(o);return o;}
/* dwa pasma gór dookoła: ostre, niskopoligonowe, ze śniegiem na szczytach */
function pasmo(R,wys,ziarno){let q=ziarno;const r=()=>{q=(q*16807)%2147483647;return q/2147483647;};const N=144;
  /* grań: kilka szerokich szczytów + drobne nierówności */
  const szcz=[];for(let k=0;k<13;k++)szcz.push([r()*N,.45+r()*.55,6+r()*9]);
  const S=[];for(let i=0;i<N;i++){let h=.14;for(const [c,a,w] of szcz){const d=Math.min(Math.abs(i-c),N-Math.abs(i-c));if(d<w)h=Math.max(h,.14+(a-.14)*Math.pow(1-d/w,1.25));}S.push(wys*(h+(r()-.5)*.09));}
  const pos=[],typ=[],tri=(a,b,c,t)=>{pos.push(...a,...b,...c);typ.push(t[0],t[1],t[2]);};
  const P=(i,y)=>{const a=i/N*Math.PI*2;return [Math.cos(a)*R,y,Math.sin(a)*R];};
  for(let i=0;i<N;i++){const h0=S[i],h1=S[(i+1)%N],p0=.58+r()*.16,a=P(i,-6),b=P(i+1,-6),s0=P(i,h0*p0),s1=P(i+1,h1*p0),t0=P(i,h0),t1=P(i+1,h1);
    tri(a,b,s1,[0,0,1]);tri(a,s1,s0,[0,1,1]);
    const sn0=h0>wys*.48?2:1,sn1=h1>wys*.48?2:1;tri(s0,s1,t1,[1,1,sn1]);tri(s0,t1,t0,[1,sn1,sn0]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(pos.length),3));
  const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}));o.frustumCulled=false;o.userData.typ=typ;return o;}
function malujGory(P){gory.forEach((o,i)=>{const baza=kol(P.mgla),skala=kol(P.gory[i]),sn=kol(P.gory[i]).lerp(kol(P.snieg),i?.6:.42),C=[baza,skala,sn],a=o.geometry.attributes.color;
  o.userData.typ.forEach((t,k)=>a.setXYZ(k,C[t].r,C[t].g,C[t].b));a.needsUpdate=true;});}
/* pył śnieżny spod kół */
const NP=420,pp=new Float32Array(NP*3),pa=new Float32Array(NP),ps=new Float32Array(NP),czast=[];let ip=0,reszta=0;
function pyl(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('a',new T.BufferAttribute(pa,1));g.setAttribute('s',new T.BufferAttribute(ps,1));
  for(let i=0;i<NP;i++){czast.push({t:0,T:1,x:0,y:-9,z:0,vx:0,vy:0,vz:0,r:0});pp[i*3+1]=-9;}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:krazek(.45)},kolor:{value:kol(0xffffff)},skala:{value:700}},
    vertexShader:'attribute float a,s;varying float vA;uniform float skala;void main(){vA=a;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=s*skala/max(1.0,-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform sampler2D map;uniform vec3 kolor;varying float vA;void main(){gl_FragColor=vec4(kolor,texture2D(map,gl_PointCoord).a*vA);}'});
  const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return o;}
function pylKrok(dt){const v=Math.hypot(A.vx,A.vz),h=car.rotation.y,fx=-Math.sin(h),fz=-Math.cos(h),rx=-fz,rz=fx;
  let pobocze;{const s=samples[A.idx],n=nrm(s);pobocze=Math.abs((A.x-s.p.x)*n.x+(A.z-s.p.z)*n.z)>wDrogi(A.idx)/2+.2;}
  if(stan!=='menu'&&!GRA_PAUZA&&!A.wPowietrzu&&v>4){reszta+=dt*v*(pobocze?5:A.dryf?4.5:1.6);}
  while(reszta>=1){reszta--;const c=czast[ip];ip=(ip+1)%NP;const bok=(Math.random()<.5?-1:1)*(.75+Math.random()*.25);
    c.x=car.position.x-fx*1.7+rx*bok;c.z=car.position.z-fz*1.7+rz*bok;c.y=car.position.y+.18;
    const w=pobocze?.34:.18;c.vx=fx*v*w+rx*bok*(.6+Math.random()*1.4);c.vz=fz*v*w+rz*bok*(.6+Math.random()*1.4);c.vy=.5+Math.random()*(pobocze?2.6:1.4);
    c.t=c.T=.55+Math.random()*.5;c.r=(pobocze?.34:.17)+Math.random()*.2;}
  for(let i=0;i<czast.length;i++){const c=czast[i];if(c.t>0){c.t-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.vx*=1-dt*1.8;c.vz*=1-dt*1.8;c.vy-=dt*2.4;}
    const k=Math.max(0,c.t/c.T);pp[i*3]=c.x;pp[i*3+1]=c.t>0?c.y:-9;pp[i*3+2]=c.z;pa[i]=k*.55;ps[i]=c.r*(1+(1-k)*2.4);}
  {const at=PYL.geometry.attributes;at.position.needsUpdate=at.a.needsUpdate=at.s.needsUpdate=true;}}
/* reflektory: poświata lamp i plama światła na drodze */
const wymiary={};
function obrysAuta(){if(wymiary[AUTO])return wymiary[AUTO];const r=car.rotation.clone(),p=car.position.clone();car.rotation.set(0,0,0);car.position.set(0,0,0);car.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(car);car.rotation.copy(r);car.position.copy(p);return wymiary[AUTO]={w:b.max.x-b.min.x,przod:b.min.z,tyl:b.max.z};}
function reflektory(){const g=new T.Group(),tex=krazek(.25);
  const spr=c=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));g.add(s);return s;};
  g.userData={p:[spr(0xfff0c0),spr(0xfff0c0)],t:[spr(0xff2a18),spr(0xff2a18)]};scene.add(g);return g;}
function wiazka(){const cv=document.createElement('canvas');cv.width=128;cv.height=256;const c=cv.getContext('2d'),im=c.createImageData(128,256),
    prog=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  /* jeden miękki stożek liczony punkt po punkcie: d = odległość od auta (0..1), bez ostrych krawędzi */
  for(let y=0;y<256;y++)for(let x=0;x<128;x++){const d=1-(y+.5)/256,pol=.16+.34*d,q=Math.abs((x+.5)/128-.5)/pol,i=(y*128+x)*4;
    const a=prog(0,.2,d)*(1-prog(.35,1,d))*Math.exp(-q*q*2.6)*(1-prog(.75,1,q));
    im.data[i]=255;im.data[i+1]=228;im.data[i+2]=178;im.data[i+3]=Math.round(a*125);}
  c.putImageData(im,0,0);
  const o=new T.Mesh(new T.PlaneGeometry(11,22).rotateX(-Math.PI/2).translate(0,0,-11),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),blending:T.AdditiveBlending,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  o.frustumCulled=false;o.renderOrder=3;scene.add(o);return o;}

function ustawPore(){const P=PORY[pora]||PORY.ranek,u=NIEBO.material.uniforms;
  for(const k of ['gora','srodek','hor','mgla','tarcza','chmura'])u[k].value.setHex(P[k]);u.kier.value.set(...P.slonce).normalize();u.gwiazdy.value=pora==='zmierzch'?.9:0;
  scene.fog.color.setHex(P.mgla);scene.fog.near=55;scene.fog.far=200;scene.background.setHex(P.mgla);
  sun.color.setHex(P.sun);sun.intensity=P.sunI;const h=HEMI();h.color.setHex(P.niebo);h.groundColor.setHex(P.ziemia);h.intensity=P.hemiI;
  MGLA_ASF.value.setHex(P.asf||P.hor);SILA_ASF.value=pora==='dzien'?.3:.45;malujGory(P);
  PYL.material.uniforms.kolor.value.setHex(pora==='zmierzch'?0xaeb0dd:0xf4f6ff);KOMP.uniforms.promienie.value=P.promienie;renderer.shadowMap.needsUpdate=true;}

/* ---------- obróbka obrazu ---------- */
const kw=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),ks=new T.Scene();ks.add(quad);
const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
const sh=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 vU;'+f,uniforms:u,depthTest:false,depthWrite:false});
const JASNE=sh('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=(texture2D(t,vU+px*vec2(-1,-1)).rgb+texture2D(t,vU+px*vec2(1,-1)).rgb+texture2D(t,vU+px*vec2(-1,1)).rgb+texture2D(t,vU+px).rgb)*.25;float l=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(c*max(l-.93,0.0)/max(l,.001)*1.6,1.0);}',{t:{value:null},px:{value:new T.Vector2()}});
const ROZM=sh('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,vU).rgb*.227;c+=(texture2D(t,vU+px*1.385).rgb+texture2D(t,vU-px*1.385).rgb)*.316;c+=(texture2D(t,vU+px*3.231).rgb+texture2D(t,vU-px*3.231).rgb)*.070;gl_FragColor=vec4(c,1.0);}',{t:{value:null},px:{value:new T.Vector2()}});
const KOMP=sh(`uniform sampler2D t,b1,b2;uniform vec2 slonce;uniform float wid,promienie;
  float bark(float x){return x<.82?x:.82+.18*(1.0-exp(-(x-.82)/.18));}
  void main(){vec3 c=texture2D(t,vU).rgb;c+=texture2D(b1,vU).rgb*.45+texture2D(b2,vU).rgb*.7;
    if(wid>0.0){vec2 d=(slonce-vU)/12.0,p=vU+d*fract(sin(dot(vU,vec2(12.9898,78.233)))*43758.5)*.9;vec3 s=vec3(0.0);float w=1.0;for(int i=0;i<12;i++){p+=d;s+=texture2D(b1,p).rgb*w;w*=.87;}s*=1.9;c+=s*.09*wid*promienie;}
    c=vec3(bark(c.r),bark(c.g),bark(c.b));
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c=(c-.5)*1.07+.5;
    c+=vec3(-.012,-.002,.022)*(1.0-l);c*=mix(vec3(1.0),vec3(1.025,1.0,.965),l);
    vec2 v=vU-.5;c*=1.0-dot(v,v)*.42;
    gl_FragColor=vec4(c,1.0);}`,{t:{value:null},b1:{value:null},b2:{value:null},slonce:{value:new T.Vector2()},wid:{value:0},promienie:{value:.5}});
let RT=null,B=[],rw=0,rh=0;
const _dbs=new T.Vector2();
function cele(){const s=renderer.getDrawingBufferSize(_dbs);if(s.x===rw&&s.y===rh)return;rw=s.x;rh=s.y;if(RT){RT.dispose();B.forEach(x=>x.dispose());}
  const gl2=renderer.capabilities.isWebGL2,o={type:gl2?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
  const os=Object.assign({stencilBuffer:true},o);   /* bufor szablonowy: bez niego czarny obrys zalewa całe auto */
  if(gl2){RT=new T.WebGLMultisampleRenderTarget(rw,rh,os);RT.samples=((window.ADP&&ADP.sk<.8)||rw*rh>1500000)?2:4;}else RT=new T.WebGLRenderTarget(rw,rh,os);
  B=[6,6,14,14].map(d=>new T.WebGLRenderTarget(Math.round(rw/d),Math.round(rh/d),Object.assign({depthBuffer:false},o)));}
function przebieg(mat,cel){quad.material=mat;renderer.setRenderTarget(cel);renderer.render(ks,kw);}
function rozmyj(src,a,b){ROZM.uniforms.t.value=src;ROZM.uniforms.px.value.set(1/a.width,0);przebieg(ROZM,a);ROZM.uniforms.t.value=a.texture;ROZM.uniforms.px.value.set(0,1/a.height);przebieg(ROZM,b);}

const sl=new T.Vector3(),pr=new T.Vector3();let czas=0;
function rysuj(dt){dt=dt||1/60;czas+=dt;
  if(!gotowe){gotowe=true;NIEBO=niebo();gory.push(pasmo(372,52,911),pasmo(318,26,4177));gory.forEach(g=>scene.add(g));PYL=pyl();REFL=reflektory();WIAZKA=wiazka();
    sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2;SNIEG.material.map=krazek(.5);SNIEG.material.size*=1.5;SNIEG.material.transparent=true;SNIEG.material.depthWrite=false;SNIEG.material.needsUpdate=true;ustawPore();}
  NIEBO.material.uniforms.czas.value=czas;
  for(const o of [NIEBO,...gory]){o.position.set(camera.position.x,0,camera.position.z);if(o===NIEBO)o.position.y=camera.position.y;o.updateMatrix();o.updateMatrixWorld(true);}
  const P=PORY[pora]||PORY.ranek,o=obrysAuta(),h=car.rotation.y,fx=-Math.sin(h),fz=-Math.cos(h),rx=-fz,rz=fx,kokpit=KOKPIT.wl&&stan!=='menu';
  const ham=A.we&&A.we.ham&&Math.hypot(A.vx,A.vz)>.5;
  const lampa=(s,bok,dl,y,rozm,kr)=>{s.position.set(car.position.x+fx*dl+rx*bok,car.position.y+y,car.position.z+fz*dl+rz*bok);s.scale.setScalar(rozm);s.material.opacity=kr;s.visible=!kokpit&&kr>0;s.updateMatrix();s.updateMatrixWorld(true);};
  REFL.userData.p.forEach((s,i)=>lampa(s,(i?1:-1)*o.w*.3,-o.przod+.06,.72,1.3,P.swiatla*.8));
  REFL.userData.t.forEach((s,i)=>lampa(s,(i?1:-1)*o.w*.32,-o.tyl-.06,.8,ham?1.5:.8,ham?.95:P.swiatla*.6));
  WIAZKA.visible=!!P.swiatla;if(WIAZKA.visible){WIAZKA.position.set(car.position.x+fx*(-o.przod),hy(A.idx)+.09,car.position.z+fz*(-o.przod));WIAZKA.rotation.y=h;WIAZKA.updateMatrix();WIAZKA.updateMatrixWorld(true);}
  PYL.visible=jakosc==='wys';if(PYL.visible){PYL.material.uniforms.skala.value=renderer.getDrawingBufferSize(pr).y*.5/Math.tan(camera.fov*Math.PI/360);pylKrok(Math.min(dt,.05));}
  if(jakosc!=='wys'){renderer.setRenderTarget(null);renderer.render(scene,camera);return;}
  cele();renderer.setRenderTarget(RT);renderer.render(scene,camera);
  JASNE.uniforms.t.value=RT.texture;JASNE.uniforms.px.value.set(1/rw,1/rh);przebieg(JASNE,B[0]);
  rozmyj(B[0].texture,B[1],B[0]);ROZM.uniforms.t.value=B[0].texture;ROZM.uniforms.px.value.set(1/B[2].width,0);przebieg(ROZM,B[2]);rozmyj(B[2].texture,B[3],B[2]);
  /* promienie słońca, gdy jest w kadrze (lub tuż obok) */
  sl.copy(NIEBO.material.uniforms.kier.value).multiplyScalar(300).add(camera.position);camera.getWorldDirection(pr);const przed=pr.dot(NIEBO.material.uniforms.kier.value);
  sl.project(camera);const u=KOMP.uniforms;u.slonce.value.set(sl.x*.5+.5,sl.y*.5+.5);u.wid.value=przed>0?Math.max(0,1-Math.max(0,Math.max(Math.abs(sl.x),Math.abs(sl.y))-1)*2):0;
  u.t.value=RT.texture;u.b1.value=B[0].texture;u.b2.value=B[2].texture;przebieg(KOMP,null);}

return {rysuj,asfalt,get pora(){return pora;},get jakosc(){return jakosc;},get sunP(){return (PORY[pora]||PORY.ranek).sunP;},
  ustawPora(p){pora=p;zapisz('brt_pora',p);if(gotowe)ustawPore();},ustawJakosc(j){jakosc=j;zapisz('brt_grafika',j);}};
})();
