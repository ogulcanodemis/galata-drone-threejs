import * as THREE from 'three';
import {normalKod,recete} from './kaplama.js';

// Dış ray duvarı tarar, iç ray sergi ve zemini. Aynı kaynak listesi lamba
// gövdeleri ve doğrudan aydınlatılan parke parçaları için kullanılır.
export function raylar(o,ust) {
  const tavan=ust?o.tavan:o.kat-.36, q=o.kova, sonuc=[];
  for(let i=0;i<16;i++) for(const r of [2.46,4.42]) {
    const a=(i+.5)*Math.PI/8;
    const acik=b=>ust||Math.hypot(r*Math.sin(b)-q.x,r*Math.cos(b)-q.z)>=q.dis+.15;
    if(acik(a)&&acik(a+Math.PI/8)) sonuc.push({a,r,y:tavan-.513});
  }
  return sonuc;
}

// Tek sıçrama. Geniş konili spotlardan zemine gelen enerji önce parçalara
// ayrılır. Her hücrede Lambert yansıması ve görünen katı açı toplanır.
// İki katın sondaları doku içinde ayrı dilimlerde kalır.
export function sekmeHaritasi(o) {
  const n=22, h=11, adim=.46, veri=new Uint8Array(n*n*h*8);
  for(const ust of [0,1]){
    const tavan=ust?o.tavan-o.kat:o.kat-.36;
    const isiklar=raylar(o,ust), parcalar=[];
    for(let i=-12;i<=12;i++) for(let j=-12;j<=12;j++){
      const x=i*adim,z=j*adim;
      if(Math.hypot(x,z)>o.ic) continue;
      if(Math.hypot(x-o.kova.x,z-o.kova.z)<o.kova.dis) continue;
      if(!ust && Math.hypot(x-o.maket.x,z-o.maket.z)<o.maket.r) continue;
      let e=0;
      for(const {a,r,y} of isiklar){
        const H=y-ust*o.kat;
        const dx=x-r*Math.sin(a),dz=z-r*Math.cos(a);
        const d=Math.sqrt(dx*dx+dz*dz+H*H);
        const b=r>3?.46:-.27;
        const cos=(H+(dx*Math.sin(a)+dz*Math.cos(a))*b)/(d*Math.sqrt(1+b*b));
        const koni=THREE.MathUtils.smoothstep(cos,.63,.97);
        e+=(r>3?3.1:5.8)*koni*H/(d*d*d);
      }
      parcalar.push({x,z,L:e*adim*adim/(Math.PI*Math.PI)});
    }
    for(let k=0;k<h;k++) for(let j=0;j<n;j++) for(let i=0;i<n;i++){
      const x=12*(i/(n-1)-.5),z=12*(j/(n-1)-.5),y=.11+(tavan-.11)*k/(h-1);
      const u=4*(i+n*(j+n*(k+ust*h)));
      let yukari=0,yana=0;
      for(const p of parcalar){
        const dx=x-p.x,dz=z-p.z,d2=dx*dx+y*y+dz*dz+.044;
        const k=p.L*y/(d2*d2);
        yukari+=k*y;
        yana+=k*Math.max(0,(x*dx+z*dz)/Math.max(.25,Math.hypot(x,z)));
      }
      // RG yukarı ve yan alıcılar, B zeminde doğrudan ışık.
      veri[u]=Math.min(255,Math.round(yukari*177));
      veri[u+1]=Math.min(255,Math.round(yana*354));
      veri[u+2]=Math.min(255,Math.round(parcalar.reduce((s,p)=>
        s+p.L*Math.exp(-6*((x-p.x)**2+(z-p.z)**2)),0)*530));
      veri[u+3]=255;
    }
  }
  const t=new THREE.Data3DTexture(veri,n,n,h*2);
  t.magFilter=t.minFilter=THREE.LinearFilter;
  t.needsUpdate=true;
  return t;
}

export const ekranAO=`
 uniform sampler2D gorunurK;
 uniform vec2 boyK;
 uniform float etkinK;
 float temasAO(float z){
   if(etkinK<.5 || z>145.) return 1.;
   vec2 uv=gl_FragCoord.xy/boyK;
   vec2 boy=vec2(textureSize(gorunurK,0)),p=uv*boy-.5, f=fract(p);
   float agirlik=.002,toplam=.002;
   for(int i=0;i<4;i++){
     vec2 j=vec2(i%2,i/2), d=mix(1.-f,f,j);
     vec2 v=texture2D(gorunurK,(floor(p)+j+.5)/boy).rg;
     float a=d.x*d.y*exp(-abs(z-v.g)/(.03+.015*z));
     agirlik+=a;
     toplam+=a*v.x;
   }
   return clamp(toplam/agirlik,.13,1.);
 }
`;

// r187 önce yarımküre ışığını, sonra çevre haritasını hesaplar.
// Ortak gök ışığını burada ayırarak filmdeki tüm ek katkıları birlikte sınırla.
export const isikSonu=THREE.ShaderChunk.lights_fragment_end.replace(
  '#if defined( RE_IndirectSpecular )',`
    vec3 gokDolguK=reflectedLight.indirectDiffuse;
    reflectedLight.indirectDiffuse=vec3(0.);
    #if defined( RE_IndirectSpecular )
`).trimEnd()+'\n';

export const isikSiniri=`
  #include <aomap_fragment>
  float gor4=temasAO(vViewPosition.z);
  #ifdef USE_AOMAP
    gokDolguK*=ambientOcclusion;
  #endif
  reflectedLight.directDiffuse+=gokDolguK*gor4;
  reflectedLight.indirectDiffuse*=gor4;
  reflectedLight.indirectSpecular*=mix(1.,gor4,.74);
  vec3 anaK=reflectedLight.directDiffuse+reflectedLight.directSpecular;
  vec3 ekK=reflectedLight.indirectDiffuse+reflectedLight.indirectSpecular;
  const vec3 lumaK=vec3(.2126,.7152,.0722);
  float butceK=min(1.,.25*dot(anaK,lumaK)/max(.000001,dot(ekK,lumaK)));
  reflectedLight.indirectDiffuse*=butceK;
  reflectedLight.indirectSpecular*=butceK;
`;

const salon=`
 float kat4=step(katK-.16,yK);
 float h4=yK-katK*kat4;
 float t4=mix(5.76,3.74,kat4);
 vec3 ornek4=vec3((vKule.xz/12.+.5)*21./22.+.5/22.,
   (kat4*11.+.5+10.*clamp((h4-.11)/(t4-.11),0.,1.))/22.);
 vec3 dagilim4=texture(sekmeK,ornek4).rgb;
 vec3 normal4=normalize(mat3(transpose(viewMatrix))*normal);
 float giris4=1.-smoothstep(5.56,6.66,rK);
 float pay4=mix(dagilim4.g*.72,dagilim4.r*1.44,max(0.,-normal4.y));
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.063,.031,.012)*pay4*
   giris4*(1.-max(0.,normal4.y)*.89);
 // Kiriş kenarındaki gölge, profilin altından uzaklaştıkça açılır.
 float uzak4=abs(cos(aK*8.))*rK*.125;
 float kiris4=1.-.48*(1.-smoothstep(.03,.32,uzak4))*smoothstep(t4-.38,t4-.045,h4);
 gokDolguK*=kiris4*mix(.86,1.,giris4);
 reflectedLight.indirectDiffuse*=kiris4*giris4;
`;

const zemin=`
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.734,.445)*dagilim4.b*.014;
 float yurume4=1.-smoothstep(.08,1.,abs(length(vKule.xz-vec2(1.08,.12))-3.4));
 vec4 ayna4=parkeM*vec4(vKule,1.);
 vec2 p4=ayna4.xy/(max(.001,ayna4.w))*.5+.5;
 vec2 bozuk4=normal4.xz*.044;
 float lod4=1.45+2.46*roughnessFactor-.42*yurume4;
 vec3 cam4=vec3(0.);
 for(int j=-3;j<=3;j++){
   vec2 sapma4=vec2(0.,float(j)*.0037)*(1.+roughnessFactor);
   cam4+=textureLod(parkeD,p4+bozuk4+sapma4,lod4).rgb/7.;
 }
 float kenar4=1.-smoothstep(.405,.5,max(abs(p4.x-.5),abs(p4.y-.5)));
 float aci4=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
 float katPay4=1.-smoothstep(.02,.17,abs(yK-parkeY));
 reflectedLight.indirectSpecular+=cam4*(.009+.11*pow(aci4,2.2))*
   parkePay*katPay4*kenar4*(1.-.48*roughnessFactor);
`;

const tas=`
 float s4=abs(sin(aK*8.-1.57));
 float oksit4=.5+.5*sin(153.*aK+sin(37.*aK)*4.2);
 float is4=(1.-smoothstep(.0,1.7,abs(yK-4.93)))*(.37+.42*oksit4)
    +(1.-smoothstep(-35.,-21.,yK))*.52;
 float oluk4=(1.-smoothstep(.01,.26,s4))*smoothstep(3.,9.,yK)*(.19+.41*oksit4);
 diffuseColor.rgb*=1.-.42*is4-.48*oluk4;

`;

const cam=`
 #ifdef ENVMAP_TYPE_PMREM
   vec3 yon4=normalize(vKule-cameraPosition);
   vec3 n4=normalize(mat3(transpose(viewMatrix))*normal);
   vec3 R4=reflect(yon4,n4);
   float fr4=.046+.87*pow(1.-min(1.,abs(dot(-yon4,n4))),5.);
   vec3 oda4=textureLod(salonK,R4,roughnessToMip(roughnessFactor)).rgb;
   vec3 gok4=textureLod(envMap,R4,roughnessToMip(roughnessFactor)).rgb;
   float dis4=smoothstep(6.76,7.46,length(cameraPosition.xz));
   vec3 goruntu4=mix(oda4,gok4,dis4);
   float kir4=max(0.,roughnessFactor-.072);
   diffuseColor.a=min(.82,diffuseColor.a+.12*fr4+.19*kir4);
   reflectedLight.indirectSpecular+=goruntu4*(.026+.28*fr4);
   // Yakın vitrin camında, parlak ray armatürünün konumu kamera ile
   // birlikte kayar. Oda sondasının merkezden yaptığı yaklaşımı düzelt.
   if(yK<1.5 && rK<3.8 && R4.y>.014){
     vec2 H=vKule.xz+R4.xz*(5.247-yK)/R4.y;
     float h=length(H);
     float ray4=min(abs(h-4.51),abs(h-2.392));
     float aks4=abs(cos(8.*atan(H.x,H.y+.0001)))*h*.125;
     float d4=length(vec2(ray4,aks4));
     float s4=.066+kir4*1.4;
     float A4=exp(-d4*d4/(s4*s4))*step(2.18,length(H-vec2(-2.99,.26)));
     reflectedLight.indirectSpecular+=vec3(.38,.27,.16)*A4;
   }
 #endif
`;

export function filmMalzemesi(m,o,optik,takim) {
  const sekme=sekmeHaritasi(o);
  const sinif={demir:'boya',celik:'boya',paslanmaz:'firca',pirinc:'firca',altin:'firca',
    pencere:'cam',maket:'siva'};
  for(const [ad,mat] of Object.entries(m)){
    if(!mat.isMeshStandardMaterial) continue;
    Object.assign(mat,takim[sinif[ad]??ad]);
    mat.roughness=1;
    // Maketin renkleri zaten köşelerde. Sıvanın ortalama pigmentini
    // çıkar, sadece haritanın ince yüzey değişimini koru.
    if(ad==='maket') {
      const pigment=new THREE.Color(recete.siva[1]);
      mat.color.multiply(new THREE.Color(1/pigment.r,1/pigment.g,1/pigment.b));
    }
    if(ad==='paslanmaz') mat.metalness=.72;
    if(ad==='kursun') mat.metalness=.57;
    const ic=['siva','parke','maket','celik','paslanmaz','mese'].includes(ad);
    const dis=['tas','kesme','tugla'].includes(ad);
    const once=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=>ad+'-film5';
    mat.onBeforeCompile=shader=>{
      once(shader);
      const u=optik.parke;
      shader.uniforms={...shader.uniforms,gorunurK:optik.ao,boyK:optik.boy,etkinK:optik.etkin,
        sekmeK:{value:sekme},salonK:optik.salon,parkeM:u.matris,parkeD:u.doku,parkePay:u.pay,parkeY:u.kot};
      shader.fragmentShader=ekranAO+`
        uniform highp sampler3D sekmeK;
        uniform highp samplerCube salonK;
        uniform mat4 parkeM;
        uniform sampler2D parkeD;
        uniform float parkePay,parkeY;
`+shader.fragmentShader
        .replace('#include <map_fragment>',dis?THREE.ShaderChunk.map_fragment.replace(
          'texture2D( map, vMapUv );','texture2D( map, vMapUv, -.48 );\n').trimEnd()+'\n':'#include <map_fragment>\n')
        .replace('#include <normal_fragment_maps>',normalKod)
        .replace('#include <lights_fragment_end>',isikSonu)
        .replace('#include <lights_physical_fragment>',`
          ${dis?tas:''}
          ${ad==='siva'?`
            float hS=yK>katK-.16?yK-katK:yK;
            float kirS=(1.-smoothstep(.0,.24,abs(hS-.15)))*smoothstep(5.28,5.67,rK);
            diffuseColor.rgb*=1.-kirS*(.053+.096*abs(sin(aK*163.)));
`:''}
          vec3 dx4=dFdx(normal),dy4=dFdy(normal);
          roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+
            .22*min(.36,max(dot(dx4,dx4),dot(dy4,dy4)))));
          #include <lights_physical_fragment>
`)
        .replace('#include <aomap_fragment>',`
          ${ic?salon:''}
          ${ad==='parke'?zemin:''}
          ${ad==='pencere'||ad==='cam'?cam:''}
          ${dis?`reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.051,.014,.003)*
            (1.-smoothstep(.0,.42,abs(yK-9.65)))*yonK;
`:''}
          ${isikSiniri}
`);
    };
  }
}
