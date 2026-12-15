/* ===== WYSOKOŚĆ TRASY: pole wysokości liczone z profilu styl.wys; przesuwa pionowo cały świat w shaderze ===== */
(function(){
if(typeof WYSP==='undefined'||!WYSP||typeof renderer==='undefined')return;
const T=THREE;
/* 1. siatka wysokości: najbliższy punkt trasy → jego wysokość, rozmyta, wygaszana daleko od drogi */
let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const PT=[];
for(let i=0;i<=N;i+=6){const p=samples[i].p;PT.push([p.x,p.z,wysM((i-START_I)*DS)]);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
const M=700,CEL=14;x0-=M;z0-=M;x1+=M;z1+=M;
const GW=Math.ceil((x1-x0)/CEL)+1,GH=Math.ceil((z1-z0)/CEL)+1;
let g=new Float32Array(GW*GH),dist=new Float32Array(GW*GH);
for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=x0+i*CEL,z=z0+j*CEL;let bd=1e18,bh=0;
  for(let k=0;k<PT.length;k++){const dx=PT[k][0]-x,dz=PT[k][1]-z,d=dx*dx+dz*dz;if(d<bd){bd=d;bh=PT[k][2];}}
  g[j*GW+i]=bh;dist[j*GW+i]=Math.sqrt(bd);}
function rozmyj(a,r){const b=new Float32Array(a.length),n=2*r+1;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let s=0;for(let k=-r;k<=r;k++)s+=a[j*GW+Math.max(0,Math.min(GW-1,i+k))];b[j*GW+i]=s/n;}
  const c=new Float32Array(a.length);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let s=0;for(let k=-r;k<=r;k++)s+=b[Math.max(0,Math.min(GH-1,j+k))*GW+i];c[j*GW+i]=s/n;}
  return c;}
g=rozmyj(rozmyj(rozmyj(g,2),2),2);
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
for(let k=0;k<g.length;k++)g[k]*=1-sm(450,900,dist[k]);
/* 2. pakowanie do tekstury RGBA8 (16 bitów na wysokość) i dekodowanie tych samych wartości po stronie JS */
const HMIN=-64,HZAK=512,data=new Uint8Array(GW*GH*4),dec=new Float32Array(GW*GH);
for(let k=0;k<g.length;k++){const q=Math.max(0,Math.min(65535,Math.round((g[k]-HMIN)/HZAK*65535)));data[k*4]=q>>8;data[k*4+1]=q&255;data[k*4+3]=255;dec[k]=q/65535*HZAK+HMIN;}
const tex=new T.DataTexture(data,GW,GH,T.RGBAFormat);tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
const UH={tex:{value:tex},box:{value:new T.Vector4(x0,z0,GW,GH)},cel:{value:CEL},on:{value:1},cam:{value:0}};
function wysXZ(x,z){const u=(x-x0)/CEL,v=(z-z0)/CEL;if(u<0||v<0||u>GW-1||v>GH-1)return 0;const i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,i2=Math.min(GW-1,i+1),j2=Math.min(GH-1,j+1);
  const a=dec[j*GW+i],b=dec[j*GW+i2],c=dec[j2*GW+i],d=dec[j2*GW+i2];return (a+(b-a)*fu)*(1-fv)+(c+(d-c)*fu)*fv;}
window.WYS_XZ=wysXZ;
/* 3. shader: dodajemy wysokość do pozycji świata w każdym materiale z project_vertex (ziemia, droga, auta, drzewa, śnieg) */
const FUN=`uniform sampler2D uHT;uniform vec4 uHB;uniform float uHC;uniform float uHon;uniform float uHcam;
float hRd(vec2 ij){vec2 uv=(clamp(ij,vec2(0.),uHB.zw-1.)+.5)/uHB.zw;vec4 t=texture2D(uHT,uv)*255.;return (t.r*256.+t.g)/65535.*${HZAK.toFixed(1)}+(${HMIN.toFixed(1)});}
float hWys(vec2 xz){vec2 uv=(xz-uHB.xy)/uHC;if(uv.x<0.||uv.y<0.||uv.x>uHB.z-1.||uv.y>uHB.w-1.)return 0.;vec2 f=floor(uv),r=uv-f;
 float a=hRd(f),b=hRd(f+vec2(1.,0.)),c=hRd(f+vec2(0.,1.)),d=hRd(f+vec2(1.,1.));return mix(mix(a,b,r.x),mix(c,d,r.x),r.y);}
`;
const KEY='uHon';
function patch(sh){
  if(sh.vertexShader.indexOf('#include <project_vertex>')<0||sh.vertexShader.indexOf('hWys')>=0)return;
  sh.uniforms.uHT=UH.tex;sh.uniforms.uHB=UH.box;sh.uniforms.uHC=UH.cel;sh.uniforms.uHon=UH.on;sh.uniforms.uHcam=UH.cam;
  sh.vertexShader=FUN+sh.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
{vec4 wp=modelMatrix*mvPosition;wp.y+=uHon*(hWys(wp.xz)-uHcam);mvPosition=viewMatrix*wp;}
gl_Position=projectionMatrix*mvPosition;`);}
const opak=(f)=>{const w=function(sh){f.call(this,sh);patch(sh);};w.toString=()=>'/*wys*/'+f.toString();return w;};
const bazowy=function(sh){patch(sh);};bazowy.toString=()=>'/*wys-baza*/';
/* materiały utworzone później: setter opakowuje własny hook; bez własnego hooka działa bazowy */
Object.defineProperty(T.Material.prototype,'onBeforeCompile',{configurable:true,get(){return this._wysOBC||bazowy;},set(f){this._wysOBC=opak(f);}});
/* materiały już istniejące z własnym hookiem (asfalt, teren) */
scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)if(Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&!m._wysOBC){m.onBeforeCompile=opak(m.onBeforeCompile);}});
/* programy skompilowano przed załadowaniem tego pliku – wymuś ponowną kompilację */
scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)m.needsUpdate=true;});
/* 4. render: kamery przesuwamy o tę samą wysokość; scena kokpitu (inna niż świat) bez przesunięcia */
const r0=renderer.render.bind(renderer);
renderer.render=function(s,c,...r){
  if(s!==scene){UH.on.value=0;return r0(s,c,...r);}
  /* świat przesuwany względem wysokości kamery (kamera zostaje na swoim miejscu – culling działa jak dotąd) */
  UH.on.value=1;UH.cam.value=wysXZ(c.position.x,c.position.z);
  if(c===camera&&typeof KOKPIT!=='undefined'&&KOKPIT.wl&&stan!=='menu'&&typeof car!=='undefined'){   /* z fotela: nos auta unosi się razem ze zboczem, horyzont opada */
    const q=c.quaternion.clone(),a=car.rotation.y,fx=-Math.sin(a),fz=-Math.cos(a),sl=(wysXZ(car.position.x+fx*4,car.position.z+fz*4)-wysXZ(car.position.x-fx*4,car.position.z-fz*4))/8;
    c.rotateX(Math.atan(sl)*.9);c.updateMatrixWorld(true);const o=r0(s,c,...r);c.quaternion.copy(q);c.updateMatrixWorld(true);return o;}
  return r0(s,c,...r);};
window.WYS_UH=UH;
})();
