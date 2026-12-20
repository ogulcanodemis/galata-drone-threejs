import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {aynalar,ortamGolge} from './optik.js';
import {zaman} from './rota.js';
import {renkDuzeni} from './post.js';

// Tek sayıda örnek, en hızlı geçişte bile merkez anını tam ağırlıkla korur.
export const ornekSayisi=9;
export function perde(t,fps=25,pay=1) {
  return Array.from({length:ornekSayisi},(_,i)=>zaman(t+((i+.5)/ornekSayisi-.5)*pay/(2*fps)));
}

// Odak noktası, uzak fon ve dört köşenin 180° perdedeki hareketini ölç.
// Merkez anındaki kamerayı geri yükle. Önceki kareye bağımlılık yok.
export function perdePayi(t,fps,kamera,guncelle,w,h) {
  const aralik=perde(t,fps);
  function matris(an){
    guncelle(an);
    kamera.updateMatrixWorld();
    return new THREE.Matrix4().multiplyMatrices(kamera.projectionMatrix,kamera.matrixWorldInverse);
  }
  const bas=matris(aralik[0]),son=matris(aralik.at(-1));
  matris(t);
  const e=kamera.projectionMatrix.elements, net=odak(t);
  function iz(x,y,z){
    const p=new THREE.Vector3(x*z/e[0],y*z/e[5],-z).applyMatrix4(kamera.matrixWorld);
    const v=p.clone().applyMatrix4(bas).sub(p.applyMatrix4(son));
    return Math.hypot(v.x*w,v.y*h)*.5;
  }
  const merkez=Math.max(iz(0,0,net),iz(0,0,1200)*.635);
  const yakin=THREE.MathUtils.clamp(Math.hypot(kamera.position.x,kamera.position.z)-9.6,1.35,14);
  let kenar=0;
  for(const x of [-1,1]) for(const y of [-1,1])
    kenar=Math.max(kenar,iz(x,y,yakin),iz(x,y,1200));
  const kule=THREE.MathUtils.smoothstep(Math.abs(t-8),0,.56);
  return kule*Math.min(1,3.45/Math.max(.01,merkez),10.6/Math.max(.01,kenar));
}

export function filmBakisi(rota,kamera,t){
  const poz=rota.yonet(kamera,t);
  const a=t*Math.PI/16;
  kamera.rotateX(.00029*Math.sin(137*a)+.00018*Math.sin(197*a));
  kamera.rotateZ(.00037*Math.cos(83*a));
  return poz;
}

// Odak çekimi diyoptride yumuşatılır. Giriş sövesinden sergiye, basamaktan
// makete ve kapıdan uzak kıyıya. Döngü kesiminde hız ve değer aynıdır.
export function odak(T){
  const t=zaman(T);
  const hedefler=[[0,104],[4,88],[8,30],[9.45,9],[10.32,2.9],[11.3,3.6],
    [13.5,2.7],[15.84,1.85],[17,3],[18.5,4.4],[19.7,3.7],[21.3,3.3],
    [23.3,2.7],[23.99,2.1],[24.68,38],[25.66,350],[28,81],[32,104]];
  for(let i=1;i<hedefler.length;i++){
    const [b,v]=hedefler[i],[a,u]=hedefler[i-1];
    if(t<=b) return 1/THREE.MathUtils.lerp(1/u,1/v,THREE.MathUtils.smoothstep(t,a,b));
  }
}

const tepe=`
 varying vec2 uvF;
 void main(){uvF=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const derinlik=`
 varying vec2 uvF;
 uniform sampler2D zF;
 uniform vec2 boyF;
 uniform mat4 tersP, dunya;
 float mesafe(vec2 u){
   float d=texture2D(zF,u).r*2.-1.;
   return 1./(tersP[2].w*d+tersP[3].w);
 }
 float zar(vec2 p){
   vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }
`;

const hava=derinlik+`
 uniform vec4 konum[4],eksen[4];
 uniform vec3 lamba[4];
 void main(){
   float z=mesafe(uvF);
   vec3 ray=mat3(dunya)*(tersP*vec4(uvF*2.-1.,0.,1.)).xyz;
   vec3 o=dunya[3].xyz,d=normalize(ray);
   float son=z*length(ray);
   float yakin=dot(-o,d);
   float a=max(0.,yakin-37.),b=min(son,yakin+37.);
   vec3 ek=vec3(0.);
   // Işınları kuleyi çevreleyen sınırlı hacimde ve ilk katı yüzeye kadar yürüt.
   if(a<b && length(o+d*yakin)<37.){
     float adim=(b-a)/24.;
     float ilk=zar(gl_FragCoord.xy);
     for(int i=0;i<24;i++){
       vec3 p=o+d*(a+(float(i)+ilk)*adim);
       float acik=smoothstep(7.35,8.94,length(p.xz));
       for(int j=0;j<4;j++){
         vec3 v=p-konum[j].xyz;
         float uzak=dot(v,v);
         float c=dot(normalize(v),eksen[j].xyz);
         float yol=clamp(-dot(konum[j].xz,v.xz)/max(.001,dot(v.xz,v.xz)),0.,1.);
         float engel=length(konum[j].xz+yol*v.xz);
         float demet=smoothstep(eksen[j].w,konum[j].w,c)*smoothstep(7.42,8.55,engel);
         float faz=.72+.55*max(0.,dot(d,-eksen[j].xyz));
         ek+=lamba[j]*demet*acik*faz*adim*.000028/(uzak+18.);
       }
     }
   }
   // Haliç üzerinde yerel, alçak nem tabakası.
   float t=clamp((-49.-o.y)/min(-.001,d.y),0.,son);
   vec3 p=o+d*t;
   float sis=exp(-abs(p.y+49.)*.126)*smoothstep(-455.,-358.,p.z)*
     (1.-smoothstep(-205.,-122.,p.z))*smoothstep(90.,460.,t);
   gl_FragColor=vec4(ek+sis*vec3(.012,.009,.011),min(2400.,z));
 }
`;

// Yakın alanda derinlik seçici mercek diski. Uzaktaki yüzeyler katılmaz.
const topla=derinlik+`
 uniform sampler2D renkF,havaF;
 uniform float netF,kF,fazF;
 uniform mat4 merkezeF;
 float coc(vec2 uv,float z){
   if(z>=1.5) return 0.;
   float uzaklik=z*length((tersP*vec4(uv*2.-1.,0.,1.)).xyz);
   return (1.-smoothstep(.9,1.5,uzaklik))*min(2.8,kF*abs(1./z-1./netF));
 }
 void main(){
   float z=mesafe(uvF), c=coc(uvF,z);
   vec3 isik=texture2D(renkF,uvF).rgb;
   if(c>.34){
     float w=1.;
     float a=6.283185*zar(gl_FragCoord.xy)+fazF;
     for(int i=0;i<12;i++){
       float r=sqrt((float(i)+.5)/12.)*c;
       vec2 u=uvF+vec2(.92*cos(a),sin(a))*r/boyF;
       float komsu=mesafe(u);
       float k=smoothstep(r-.5,r+.44,coc(u,komsu));
       if(komsu<z*.96) k*=.27;
       isik+=texture2D(renkF,u).rgb*k;
       w+=k;
       a+=2.399963;
     }
     isik/=w;
   }
   vec4 hava=texture2D(havaF,uvF);
   isik+=hava.rgb*exp(-abs(hava.a-z)/(.34*z+.5));
   if(any(isnan(isik))||any(isinf(isik))) isik=vec3(0.);
   // Alt karede görünen noktanın T anındaki yerini bul. Planın önünden
   // geçen korkuluk gibi çok yakın yüzeyler için de izi pikselde sınırla.
   vec2 ndc=2.*uvF-1.;
   vec4 q=merkezeF*vec4(ndc,texture2D(zF,uvF).r*2.-1.,1.);
   float kayma=length((q.xy/max(.000001,q.w)-ndc)*boyF*.5);
   float yaricap=mix(1.98,5.88,smoothstep(.14,1.,max(abs(ndc.x),abs(ndc.y))));
   float agirlik=1.-smoothstep(.81*yaricap,yaricap,kayma);
   gl_FragColor=vec4(clamp(isik,0.,48.),1.)*agirlik;
 }
`;

const parlak=`
 varying vec2 uvF;
 uniform sampler2D renkF;
 uniform vec2 boyF;
 void main(){
   vec3 v=vec3(0.);
   for(int i=0;i<4;i++){
     vec2 p=uvF+(vec2(i%2,i/2)-.5)/boyF;
     vec4 birikim=texture2D(renkF,p);
     vec3 c=birikim.rgb/max(.001,birikim.a);
     float l=dot(c,vec3(.2126,.7152,.0722));
     v+=c*smoothstep(1.03,1.26,l)/(1.+l*.073);
   }
   gl_FragColor=vec4(.25*v,1.);
 }
`;

const son=derinlik+renkDuzeni+`
 uniform sampler2D renkF,parlakF;
 uniform float saatF,parlamaF,netF;
 float tane(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(zar(i),zar(i+vec2(1.,0.)),f.x),
              mix(zar(i+vec2(0.,1.)),zar(i+1.),f.x),f.y);
 }
 vec3 yumusak(vec2 uv,float l){
   vec2 k=exp2(l)/boyF;
   return .25*(textureLod(parlakF,uv+k,l).rgb+textureLod(parlakF,uv-k,l).rgb+
     textureLod(parlakF,uv+vec2(k.x,-k.y),l).rgb+textureLod(parlakF,uv+vec2(-k.x,k.y),l).rgb);
 }
 void main(){
   vec2 v=uvF*2.-1.;
   float r=dot(v,v);
   vec2 uv=uvF+.00075*v*r*(r-2.)*smoothstep(.46,1.,r)*(1.-smoothstep(10.,28.,netF));
   vec4 birikim=texture2D(renkF,uv);
   vec3 c=birikim.rgb/max(.001,birikim.a);
   if(parlamaF>.5){
     vec3 bl=yumusak(uv,0.)*.30+yumusak(uv,1.)*.27+yumusak(uv,2.)*.20+
      yumusak(uv,3.)*.14+yumusak(uv,4.)*.09;
     c+=.19*bl+vec3(1.,.28,.065)*.024*max(0.,bl.r-.26);
   }
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   vec2 p=gl_FragCoord.xy*900./boyF.y+
     711.*vec2(zar(vec2(saatF,16.7)),zar(vec2(9.73,saatF)));
   float g=tane(p)+.61*tane(p*1.94+49.)+.39*tane(p*3.71+121.)-1.;
   gl_FragColor.rgb=renkDuzeni(gl_FragColor.rgb,uvF,g);
 }
`;

export function mercek(kamera,i,net,w,h) {
  // Sadece piksel içinde örnekle. Mercek etkisi topla geçişinde bir kez uygulanır.
  const e=kamera.projectionMatrix.elements;
  const genislik=.34-.085*THREE.MathUtils.smoothstep(net,8,28);
  e[8]+=2*genislik*(i%3-1)/w;
  e[9]+=2*genislik*((Math.floor(i/3)+i+2)%3-1)/h;
  kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert();
  kamera.updateMatrixWorld();
}

export function filmKur(renderer,sahne,kamera,optik,isik,guncelle,kat,{fps=25,bloom=true}={}) {
  const rt=ayar=>new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:false,...ayar});
  const sahneF=rt({depthBuffer:true,depthTexture:new THREE.DepthTexture(1,1)});
  const toplam=rt(),sis=rt(),hale=rt({generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const ayna=aynalar(renderer,sahne,kamera,optik,kat);
  const ao=ortamGolge(renderer,sahne,kamera,optik);
  const kay=isik.kaynaklar;
  const u={
    merkezeF:{value:new THREE.Matrix4()},boyF:optik.boy,zF:{value:sahneF.depthTexture},dunya:{value:kamera.matrixWorld},
    tersP:{value:kamera.projectionMatrixInverse},renkF:{value:null},havaF:{value:sis.texture},
    parlakF:{value:hale.texture},parlamaF:{value:bloom?1:0},
    fazF:{value:0},kF:{value:0},netF:{value:0},saatF:{value:0},
    konum:{value:kay.map(l=>new THREE.Vector4(...l.position.toArray(),Math.cos(l.angle*(1-l.penumbra))))},
    eksen:{value:kay.map(()=>new THREE.Vector4())},
    lamba:{value:kay.map(l=>l.color.clone().multiplyScalar(l.intensity))}
  };
  const gecis=(fragmentShader,ayar={})=>new FullScreenQuad(new THREE.ShaderMaterial({
    vertexShader:tepe,fragmentShader,uniforms:u,depthTest:false,depthWrite:false,...ayar
  }));
  const pus=gecis(hava), karistir=gecis(topla,{blending:THREE.AdditiveBlending,
    transparent:true,premultipliedAlpha:true}), isilti=gecis(parlak), sonuc=gecis(son);
  const v=new THREE.Vector3();
  return {
    setSize(w,h) {
      optik.boy.value.set(w,h);
      for(const t of [sahneF,toplam,ayna,ao]) t.setSize(w,h);
      for(const t of [sis,hale]) t.setSize(Math.ceil(w/2),Math.ceil(h/2));
    },
    render(T){
      const t=zaman(T),net=odak(t),{x:w,y:h}=optik.boy.value;
      const pay=perdePayi(t,fps,kamera,guncelle,w,h);
      const merkez=new THREE.Matrix4().multiplyMatrices(kamera.projectionMatrix,kamera.matrixWorldInverse);
      u.netF.value=net;
      u.saatF.value=Math.floor(t*fps+.000001);
      isik.ornek();
      ayna.render();
      renderer.setRenderTarget(toplam);
      const renk=renderer.getClearColor(new THREE.Color()),alfa=renderer.getClearAlpha();
      renderer.setClearColor(0,0);renderer.clear();renderer.setClearColor(renk,alfa);
      for(const [i,an] of perde(t,fps,pay).entries()) {
        guncelle(an);
        mercek(kamera,i,net,w,h);
        u.merkezeF.value.multiplyMatrices(merkez,kamera.matrixWorld).multiply(kamera.projectionMatrixInverse);
        isik.ornek(i,ornekSayisi);
        for(const [j,l] of kay.entries()){
          u.konum.value[j].set(...l.position.toArray(),Math.cos(l.angle*(1-l.penumbra)));
          v.subVectors(l.target.position,l.position).normalize();
          u.eksen.value[j].set(v.x,v.y,v.z,Math.cos(l.angle));
        }
        ao.render();
        renderer.setRenderTarget(sahneF);
        renderer.render(sahne,kamera);
        renderer.setRenderTarget(sis);pus.render(renderer);
        renderer.setRenderTarget(toplam);
        u.renkF.value=sahneF.texture;
        u.fazF.value=i*2.39996323;
        u.kF.value=1.85*h/1080;
        renderer.autoClear=false;
        karistir.render(renderer);
        renderer.autoClear=true;
      }
      guncelle(t);
      isik.ornek();
      optik.etkin.value=0;
      u.renkF.value=toplam.texture;
      if(bloom) {renderer.setRenderTarget(hale);isilti.render(renderer);}
      renderer.setRenderTarget(null);
      sonuc.render(renderer);
    }
  };
}
