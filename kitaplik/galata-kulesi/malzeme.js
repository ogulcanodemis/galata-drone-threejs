import * as THREE from 'three';
import {tohumlu} from '../../motor.js';
import {filmMalzemesi} from './sekme.js';

function doku(veri,n,metre,renk) {
  const t=new THREE.DataTexture(veri,n,n);
  if(renk) t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.setScalar(1/metre);
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.anisotropy=4;
  t.needsUpdate=true;
  return t;
}

const kes=x=>Math.min(1,Math.max(0,x));
const ara=(a,b,t)=>a+(b-a)*t;
function yuzey(tur,metre,rgb,sira,sutun,guc,n=512) {
  const rast=tohumlu(9154+sira), yuk=new Float32Array(n*n);
  const renk=new Uint8ClampedArray(n*n*4), normal=new Uint8ClampedArray(n*n*4);
  const puruz=tur==='tas'?new Uint8Array(n*n*4):null;
  const tane=Float32Array.from({length:65536},()=>rast()-.5);
  function gurultu(u,v,k) {
    const a=u*k,b=v*k,i=Math.floor(a),j=Math.floor(b);
    const f=(x,y)=>tane[(x%k)+256*(y%k)];
    return ara(ara(f(i,j),f(i+1,j),a-i),ara(f(i,j+1),f(i+1,j+1),a-i),b-j);
  }
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const u=x/n,v=y/n,i=y*n+x;
    const iri=gurultu(u,v,8),orta=gurultu(u,v,32),ince=gurultu(u,v,128),toz=rast()-.5;
    const p=orta*.24+ince*.23+toz*.18;
    let ton=1+iri*.28+p, h=p*.22, R=1,G=1,B=1;
    if(tur==='parke') {
      // 5:1 çıtalar. On hücrede bir kapanan örgüde damar yönü de döner.
      const X=20*u,Y=20*v,I=Math.floor(X),J=Math.floor(Y),t=(I-J+20)%10;
      const yatay=t<5;
      const ix=yatay?I-t:I,iy=yatay?J:J-(9-t);
      const a=yatay?Y-J:X-I,b=yatay?X-ix:Y-iy;
      const id=tane[((ix+20)%20)*32+(iy+20)%20];
      const lif=Math.sin(a*62+6*iri+id*23+Math.sin(b*2+a*9));
      const ek=kes(Math.min(a,1-a,b,5-b)*43);
      ton=(.94+.31*id+p*.38+lif*.048+(yatay?.047:0))*(.65+.35*ek);
      h=.16*ek+.014*lif;
    } else if(sira) {
      const ahsap=tur==='ahsap';
      const b=v*sira+(ahsap?0:p*.044+orta*.027);
      const j=(Math.floor(b)+sira)%sira;
      const a=u*sutun+j*.5+tane[j]*.32+(ahsap?0:p*.074);
      const tas=tane[256+j*32+(Math.floor(a)+sutun)%sutun];
      const d=Math.min(Math.abs(a-Math.round(a))*metre/sutun,Math.abs(b-Math.round(b))*metre/sira);
      const ek=kes((d-.0025)/(tur==='tas'?.009:.006));
      if(puruz) {
        // İnce derz, taşın gözenekleri ve düşey akıntılar farklı ölçeklerde.
        const akinti=gurultu(u,v*.063,128)*.71+gurultu(u,v*.125,32)*.47;
        const kir=kes((akinti-.128)*3.4)*(.13+.12*iri);
        ton=(1+iri*.142+p*.65+tas*.231-kir)*(.56+.44*ek);
        h=p*.29+ek*.48+tas*.126-kir*.15;
        puruz[4*i+1]=255*kes(.857+tas*.186+p*.22+kir*.43);
      } else {
        ton=(ton+tas*.24)*(.59+.41*ek);
        h+=ek*.65+tas*.25;
      }
      if(ahsap) {
        const lif=Math.sin(810*v+11*iri+orta*2+Math.sin(21*u+31*v));
        ton=.72*ton+.23+lif*.11+gurultu(u*.1,v,128)*.17;
        h=h*.5+lif*.04;
      }
      R+=tas*.06; B-=tas*.145;
    } else if(tur==='kursun') {
      ton=.78+.19*ton+iri*.24+gurultu(u,v*.07,64)*.18;
      h*=.48;
    } else if(tur==='siva') {
      ton=.974+iri*.037+p*.067;
      h*=.31;
    } else if(tur==='ekran') {
      const su=v<.38+.11*Math.sin(u*7)+.05*Math.sin(u*14) || Math.abs(u-.68-.17*v)<.05;
      if(su) {R=.25;G=.61;B=.82;}
      else if((x%23)<2 || (y%19)<2) ton=.67;
      if(v>.84 || u<.07 || u>.93 || v<.064) ton=.14;
      else if(Math.abs(Math.hypot(u-.39,v-.62)-.067)<.012) {G=.38; B=.16;}
    }
    yuk[i]=h;
    renk[4*i]=rgb[0]*ton*R;
    renk[4*i+1]=rgb[1]*ton*G;
    renk[4*i+2]=rgb[2]*ton*B;
    renk[4*i+3]=255;
  }
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=y*n+x;
    const a=guc*(yuk[y*n+(x+n-1)%n]-yuk[y*n+(x+1)%n]);
    const b=guc*(yuk[(i+n*n-n)%(n*n)]-yuk[(i+n)%(n*n)]);
    const l=127/Math.hypot(a,b,1);
    normal.set([128+a*l,128+b*l,128+l,255],4*i);
  }
  return {map:doku(new Uint8Array(renk.buffer),n,metre,true),
    normalMap:doku(new Uint8Array(normal.buffer),n,metre,false),
    ...(puruz?{roughnessMap:doku(puruz,n,metre,false)}:{})};
}

function telAg() {
  const n=128,veri=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++) {
    const x=i%n,y=Math.floor(i/n);
    const tel=Math.min((x+y)%n,(x-y+n)%n)<3;
    veri.set([255,tel?210:0,255,255],4*i);
  }
  return doku(veri,n,.118,false);
}

// Durağan mobilya için iki katın zemin gölgesini tek veri dokusunda sakla.
// Geniş yumuşak gölgeye, yalnız yere değen ayakların dar izi eklenir.
function temasHaritasi(o) {
  const n=512, alan=12, px=n/alan, veri=new Uint8Array(4*n*n).fill(255);
  function iz(x,z,a,y,w,d,gecis,guc) {
    const r=Math.hypot(w,d)*.5+gecis;
    const c=Math.cos(a),s=Math.sin(a);
    for(let j=Math.max(0,Math.floor((z-r+6)*px));j<Math.min(n,(z+r+6)*px);j++)
      for(let i=Math.max(0,Math.floor((x-r+6)*px));i<Math.min(n,(x+r+6)*px);i++) {
        const dx=(i+.5)/px-6-x,dz=(j+.5)/px-6-z;
        const u=Math.max(0,Math.abs(dx*c-dz*s)-w*.5);
        const v=Math.max(0,Math.abs(dx*s+dz*c)-d*.5);
        const t=kes(1-Math.hypot(u,v)/gecis);
        const k=4*(j*n+i)+(y?1:0);
        veri[k]=Math.min(veri[k],255*(1-guc*t*t*(3-2*t)));
      }
  }
  for(const [x,z,r,a,y,aciklik] of o.banklar) {
    for(let j=0;j<=16;j++) {
      const b=a+aciklik*(j/16-.5);
      const u=x+(r+.22)*Math.sin(b),v=z+(r+.22)*Math.cos(b);
      iz(u,v,b,y,.16,.32,.37,.34);
      if(j%8===0) iz(u,v,b,y,.07,.44,.145,.83);
    }
  }
  for(const [x,z,a,y] of o.kursuler) iz(x,z,a,y,.48,.48,.22,.81);
  for(let j=0;j<30;j++) {
    const a=2.52+j*.11;
    iz(o.kova.x+1.54*Math.sin(a),o.kova.z+1.54*Math.cos(a),a,0,.16,.79,.19+j*.015,.72/(1+j*.11));
  }
  return doku(veri,n,1,false);
}

export function malzemeKur({masa=false,takim,optik}={},o) {
  const taban={vertexColors:true,side:THREE.DoubleSide};
  const mat=(renk,roughness,metalness=0,ayar={})=>new THREE.MeshStandardMaterial({
    ...taban,color:renk,roughness,metalness,...ayar});
  const kapla=(ad,...ayar)=>takim?.[ad]??yuzey(ad,...ayar);
  const kursun=kapla('kursun',2.61,[125,129,139],0,0,.75);
  const m={
    tas:mat(0xffffff,1,0,kapla('tas',4.16,[188,184,171],13,7,1.04,1024)),
    kesme:mat(0xffffff,.87,0,kapla('kesme',2.15,[202,185,159],0,0,1.24)),
    tugla:mat(0xffffff,.94,0,kapla('tugla',1.2,[157,83,53],21,8,.94)),
    kursun:mat(0xffffff,.48,.23,kursun),
    demir:mat(0x343237,.44,.43,{normalMap:kursun.normalMap}),
    pirinc:mat(0xeab06b,.29,.62,{normalMap:kursun.normalMap}),
    altin:mat(0xf4b544,.25,.53,{emissive:0x864806}),
    siva:mat(0xffffff,.86,0,kapla('siva',2.4,[239,234,221],0,0,.52)),
    mese:mat(0xffffff,.49,0,takim?.mese??yuzey('ahsap',2.45,[196,149,95],12,2,.69)),
    parke:mat(0xffffff,.39,0,kapla('parke',2.24,[184,139,92],0,0,.82,1024)),
    celik:mat(0x33343b,.38,.32,{normalMap:kursun.normalMap}),
    paslanmaz:mat(0xe3e5ee,.23,.59,{emissive:0x22232a}),
    maket:mat(0xffeaca,.61,.09),
    ekran:new THREE.MeshBasicMaterial({...taban,map:yuzey('ekran',1,[189,170,129],0,0,0,256).map}),
    cam:mat(0xabc1df,.14,.11,{transparent:true,depthWrite:false,opacity:.14,emissive:0x445675}),
    pencere:mat(0x344058,.24,.17,{transparent:true,opacity:.49,depthWrite:false,emissive:0x111320}),
    ag:new THREE.MeshBasicMaterial({...taban,color:0x17141a,alphaMap:telAg(),transparent:true,depthWrite:false}),
    isik:new THREE.MeshBasicMaterial(taban)
  };
  m.ekran.map.repeat.set(2.16,.9);
  // Parkenin iki haritası aynı açıyla döner.
  m.parke.map.rotation=m.parke.normalMap.rotation=Math.PI/4;
  for(const ad of ['ag','cam','pencere']) m[ad].forceSinglePass=true;
  if(masa) return m;

  // Sabit aydınlatmanın dairesel dağılımını yerel koordinatlarda hesapla.
  // Malzeme başına ayrı anahtar, program önbelleğinde iç ve dış yüzleri ayırır.
  const temas=temasHaritasi(o);
  const icIsik=THREE.ShaderChunk.lights_fragment_begin.replace(
    '#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )','#if 0\n').trimEnd()+'\n';
  const disIsik=THREE.ShaderChunk.lights_fragment_begin.replace(
    'getSpotLightInfo( spotLight, geometryPosition, directLight );',
    'getSpotLightInfo( spotLight, geometryPosition, directLight );\n directLight.color *= demetK;\n').trimEnd()+'\n';
  function katki(ad,kod,dis=false) {
    m[ad].customProgramCacheKey=()=>ad+'-galata3';
    m[ad].onBeforeCompile=shader=>{
      if(ad==='parke') {
        shader.uniforms={...shader.uniforms,zeminAO:{value:temas}};
        shader.fragmentShader='uniform sampler2D zeminAO;\n'+shader.fragmentShader.replace(
          '#include <opaque_fragment>',`vec2 golgeK=texture2D(zeminAO,vKule.xz/12.+.5).rg;
          outgoingLight*=yK<1.?golgeK.r:golgeK.g;
          #include <opaque_fragment>
`);
      }
      if(ad!=='kursun') shader.fragmentShader=shader.fragmentShader.replace(
        '#include <lights_fragment_begin>',dis?disIsik:icIsik);
      shader.vertexShader='varying vec3 vKule;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nvKule=position;\n');
      shader.fragmentShader='varying vec3 vKule;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float yK=vKule.y;
        float rK=length(vKule.xz);
        float aK=atan(vKule.x,vKule.z+.00001);
        float katK=${o.kat};
        ${kod}
`);
    };
  }
  for(const ad of ['tas','kesme','tugla','demir','mese']) katki(ad,`
    // Kadrajın solunu serin tut. Gövdeyi alttan aydınlatan demetler
    // galeri seviyesine geldiklerinde aynı yumuşak geçişe katılır.
    float yonK=smoothstep(-.52,.09,sin(aK+.05));
    float tasK=smoothstep(6.93,7.15,rK);
    float galeriK=smoothstep(-5.,1.3,yK);
    float demetK=tasK*mix(.86,.018+.78*yonK,galeriK);
    float ustK=smoothstep(katK-.9,katK+.17,yK)*(1.-smoothstep(katK+1.95,katK+4.35,yK));
    float koniK=.86+.14*cos(aK*8.-.48);
    float alanK=tasK*(yonK*(.142+ustK*.94)*koniK+.094*(1.-galeriK));
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.027,.024,.021)+vec3(1.,.154,.018)*alanK);
`,true);
  for(const ad of ['cam','pencere','pirinc','altin']) katki(ad,'');
  katki('kursun',`
    float altK=1.-smoothstep(10.3,19.4,yK);
    float sicakK=smoothstep(.23,.86,sin(aK+.08))*altK;
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.115,.129,.163)+sicakK*vec3(1.64,.235,.029));
`);
  for(const ad of ['siva','parke','celik','maket','paslanmaz']) katki(ad,`
    ${ad==='parke'?`
      float rayK=abs(sin(8.*aK))*rK*.125;
      float seritK=(1.-smoothstep(.016,.024,rayK))*smoothstep(.31,.42,rK);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.394,.226,.104),seritK);
      diffuseColor.rgb*=1.-.38*(1.-smoothstep(.0,.004,abs(rayK-.021)));
`:''}
    float katY=yK>katK-.16?yK-katK:yK;
    float tavanK=yK>katK-.16?3.74:5.76;
    float duvarK=smoothstep(4.43,5.58,rK);
    float nisK=smoothstep(5.57,6.24,rK);
    float aksK=.5+.5*cos(aK*16.);
    float asagiK=tavanK-katY;
    // Duvardaki ışık elipsi aşağı inerken genişler. İç sövede söner.
    float genisK=.19+.33*clamp(asagiK,0.,3.);
    float dxK=abs(cos(8.*aK))*.8/genisK;
    float dyK=(asagiK-1.66)*.69;
    float spotK=exp(-1.86*dxK*dxK-dyK*dyK)*smoothstep(.29,.96,asagiK)
        *duvarK*(1.-nisK);
    float serinK=duvarK*(.18+.82*aksK)*(1.-smoothstep(2.7,4.25,katY));
    float temasK=.42+.58*smoothstep(.0,.32,length(vec2(katY,rK-5.6)));
    float bankK=length(vKule.xz-vec2(${o.maket.x},${o.maket.z}));
    if(yK<.12) temasK*=.18+.82*smoothstep(1.9,2.36,bankK);
    diffuseColor.rgb*=temasK*mix(1.,.42,nisK);
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.041,.036,.032)
      +spotK*vec3(.56,.348,.148)+serinK*vec3(.025,.069,.195));
`);
  if(takim) filmMalzemesi(m,o,optik,takim);
  return m;
}
