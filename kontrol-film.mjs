import {readFileSync as osmOku} from 'node:fs';
const osm=JSON.parse(osmOku(new URL('./veri/galata-osm.json',import.meta.url)));
// Tarayıcı, sunucu ve GPU gerekmez. Three r187'nin kendi program ön işlemcisi
// üzerinden gerçek malzeme tanımlarını ve kare sırasını doğrula.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WebGLPrograms} from 'three/src/renderers/webgl/WebGLPrograms.js';
import {WebGLProgram} from 'three/src/renderers/webgl/WebGLProgram.js';
import {pbrKur,recete,normalKod} from './kitaplik/galata-kulesi/kaplama.js';
import {sekmeHaritasi,raylar,ekranAO,isikSonu,isikSiniri} from './kitaplik/galata-kulesi/sekme.js';
import {pahliKutu,V} from './kitaplik/galata-kulesi/atolye.js';
import {perde,perdePayi,ornekSayisi,odak,mercek,filmKur,filmBakisi} from './src/film.js';
import {isikKur} from './src/isik.js';
import {optikKur,yansit} from './src/optik.js';
import {ufukKur} from './src/ufuk.js';
import {rotaKur,zaman} from './src/rota.js';
import {tara,parlaklik} from './src/denetim.js';

globalThis.location={search:'?kalite=film&t=8'};
globalThis.document={createElement:()=>({style:{}})};
globalThis.addEventListener=()=>{};
globalThis.window={};
const {kur}=await import('./kitaplik/galata-kulesi/galata-kulesi.js');
const {sehirKur}=await import('./src/sehir.js');
const {vapurKur}=await import('./src/vapur.js');
const {motorKur}=await import('./motor.js');
const sahne=new THREE.Scene(),kamera=new THREE.PerspectiveCamera(48,16/9,.035,2400);
const optik=optikKur();
const durum=window.__motor;
assert.equal(durum.hazir,false);
const ciktilar=[], tumu=new Set(), kodlar=[];
let hedef=null, dongu, okundu=false, ara=false;
const gl={
  VERTEX_SHADER:1,FRAGMENT_SHADER:2,createShader:t=>t,createProgram:()=>({}),
  compileShader(){},attachShader(){},bindAttribLocation(){},linkProgram(){},
  shaderSource(t,kod){
    assert.ok(!kod.includes('#include <') && !kod.includes('undefined') && !kod.includes('NaN'));
    const temiz=kod.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,'');
    const bitisik=temiz.split('\n').find(s=>/\S.*#\s*(define|if|else|endif|undef|pragma|version|extension)\b/.test(s));
    assert.equal(bitisik,undefined,'GLSL yönergesi önceki satıra bitişik: '+bitisik);
    kodlar.push(kod);
  },
  readPixels(){assert.ok(!durum.hazir);okundu=true;},
  isContextLost:()=>false
};
const renderer={
  autoClear:true,shadowMap:{},setPixelRatio(){},setSize(){},setAnimationLoop(f){dongu=f;},
  toneMapping:THREE.ACESFilmicToneMapping,outputColorSpace:THREE.SRGBColorSpace,
  state:{buffers:{depth:{getReversed:()=>false}}},
  getContext:()=>gl,getRenderTarget:()=>hedef,setRenderTarget:t=>{hedef=t;},
  getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},
  render(n,c){
    c.updateMatrixWorld();
    assert.ok(c.projectionMatrix.elements.every(Number.isFinite));
    if(n.isMesh) {
      hazirla(n);
      if(n.material.blending===THREE.AdditiveBlending) {
        assert.equal(renderer.autoClear,false);
        assert.equal(hedef.texture.type,THREE.HalfFloatType);
        ara=true;
      }
    } else if(!n.overrideMaterial&&c===kamera){
      assert.equal(optik.etkin.value,1);
      assert.ok(hedef.depthTexture);
      assert.equal(hedef.texture.type,THREE.HalfFloatType);
      ciktilar.push([...c.matrixWorld.elements,...c.projectionMatrix.elements,
        ...sahne.getObjectByName('Trafik').instanceMatrix.array,
        ...sahne.getObjectByName('Martılar').instanceMatrix.array,
        ...isik.kaynaklar.flatMap(l=>l.position.toArray()),...optik.su.matris.value.elements]);
    }
  }
};
const programlar=WebGLPrograms(renderer,{get:m=>m},{has:()=>false},{precision:'highp'},null,{numPlanes:0,numIntersection:0});
const isiklar={point:Array(5),spot:Array(4),spotShadowMap:Array(2),hemi:[0],numSpotLightShadowsWithMaps:0,numLightProbes:0};
for(const k of ['sun','directional','spotLightMap','rectArea','sunShadowMap','directionalShadowMap','pointShadowMap']) isiklar[k]=[];
function hazirla(n) {
  const mat=n.material,anahtar=mat.uuid+'-'+JSON.stringify(mat.defines)+(hedef?'-hdr':'-ekran');
  if(tumu.has(anahtar))return;
  tumu.add(anahtar);
  const p=programlar.getParameters(mat,isiklar,[0,1],sahne,n,[]);
  p.uniforms=programlar.getUniforms(mat);
  mat.onBeforeCompile(p,renderer);
  for(const kaynak of [p.vertexShader,p.fragmentShader])
    assert.equal(kaynak.split('{').length,kaynak.split('}').length,n.name);
  if(mat.isMeshStandardMaterial) {
    assert.equal(mat.map.image.width,2048,n.name);
    assert.ok(mat.normalMap===mat.aoMap&&mat.roughnessMap===mat.aoMap);
    assert.ok(mat.map.generateMipmaps && mat.map.anisotropy>=4);
    assert.match(p.fragmentShader,/vec2 xyK=/);
    assert.match(p.fragmentShader,/temasAO\(vViewPosition.z\)/);
    assert.match(p.fragmentShader,/vec3 gokDolguK=/);
    assert.match(p.fragmentShader,/float butceK=min\(1\.,\.25\*/);
  }
  new WebGLProgram(renderer,anahtar,p,{});
}
for(const dize of [ekranAO,isikSonu,isikSiniri,normalKod]) assert.ok(dize.endsWith('\n'));
const gri=Uint8Array.from({length:400},(_,i)=>i%4===3?255:Math.floor(i/4));
assert.deepEqual(parlaklik(gri),{ortalama:49.5,p1:0,p50:49,p99:98});
assert.equal(parlaklik([255,0,0,0,0,255,0,0,0,0,255,0]).p50,54);
const takim=pbrKur(renderer);
assert.equal(Object.keys(takim).length,Object.keys(recete).length);
const kule=kur({takim,optik}), o=kule.olculer,rota=rotaKur(o);
sahne.add(kule);
const sehir=sehirKur(sahne,rota,osm,takim,optik),ufuk=ufukKur(sahne,optik),vapur=vapurKur(sahne,takim,optik);
const isik=isikKur(sahne,renderer,o,false,true);
assert.equal(isik.kaynaklar.filter(l=>l.castShadow).length,2);
sahne.environment=new THREE.CubeTexture();
sahne.environment.isPMREMTexture=true;
sahne.environment.mipmaps=Array.from({length:9},(_,i)=>({width:256>>i,height:256>>i}));
const guncelle=T=>{
  const t=zaman(T);
  renderer.toneMappingExposure=filmBakisi(rota,kamera,t);
  sehir(t);ufuk(t,kamera);vapur(t);
};
const post=filmKur(renderer,sahne,kamera,optik,isik,guncelle,o.kat);
const evler=sahne.getObjectByName('Yakın apartmanlar');
const kasalar=sahne.getObjectByName('Şehir / sove');
assert.ok(evler.userData.sayi>2600);
assert.ok(kasalar.count>0 && kasalar.count===evler.userData.kasa);
kasalar.geometry.computeBoundingBox();
assert.ok(kasalar.geometry.boundingBox.max.z>.39);
console.log('OSM bina',evler.userData.sayi,'gömülü pencere',kasalar.count);
const sekme=sekmeHaritasi(o).image.data;
for(let j=0;j<3;j++){
  const alt=sekme.filter((v,i)=>i%4===j && i<sekme.length/2);
  const ust=sekme.filter((v,i)=>i%4===j && i>=sekme.length/2);
  assert.ok(Math.max(...alt)>20 && Math.max(...ust)>20);
}
const kalip=pahliKutu()(3,2,1);
assert.equal(kalip.index.count/3,44);
let ucgen=0,agSayisi=0;
hedef=new THREE.WebGLRenderTarget(1,1);
sahne.traverse(n=>{
  if(!n.isMesh&&!n.isPoints) return;
  agSayisi++;
  hazirla(n);
  const g=n.geometry;
  for(const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite),n.name);
  if(g.index)assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  if(n.isInstancedMesh) assert.ok(n.instanceMatrix.array.every(Number.isFinite));
  if(n.isMesh) ucgen+=(g.index??g.attributes.position).count/3*(n.count??1);
});
// nopost sahneyi doğrudan ekrana yollar. Bu yolda ACES tanımı da eklenir.
hedef=null;
sahne.traverse(n=>{if(n.isMesh||n.isPoints) hazirla(n);});
console.log('Film üçgeni',ucgen,'ağ ve nokta grubu',agSayisi);
assert.ok(ucgen<=3000000 && agSayisi<=150);
assert.ok(tara(sahne,rota,.05).min>.4);
kule.updateMatrixWorld();
const isin=new THREE.Raycaster();
function gorunen(x,y) {
  isin.setFromCamera(new THREE.Vector2(x/640-1,1-y/360),kamera);
  return isin.intersectObject(kule).find(h=>!h.object.material.transparent);
}
guncelle(18);
kamera.updateMatrixWorld();
assert.equal(gorunen(1060,360)?.object.name,'maket');
assert.ok(gorunen(320,700)?.face.normal.y>.99);
for(const t of [0,1,8,10,12,16,18,22,24,25,28,31.999]) {
  assert.ok(odak(t)>1);
  const an=perde(t);
  assert.equal(an.length,ornekSayisi);
  assert.ok(an.every((v,i)=>Math.abs(zaman(v-t+.01)-.02*(i+.5)/ornekSayisi)<1e-8));
  guncelle(t);
  const p=kamera.getWorldDirection(V()).multiplyScalar(odak(t)).add(kamera.position);
  for(let i=0;i<ornekSayisi;i++){
    guncelle(t);
    mercek(kamera,i,odak(t),1920,1080);
    const uv=p.clone().project(kamera);
    assert.ok(Math.abs(uv.x)*1920<1&&Math.abs(uv.y)*1080<1);
  }
}
// Perde açıkken merkez odak noktasının ilk ve son izdüşümü.
for(const [w,h] of [[1280,720],[1920,1080]]) {
  const izler=[];
  for(const t of [1,8,12,16,16.5,17,17.5,18,18.5,19,19.5,20,24]){
    const pay=perdePayi(t,25,kamera,guncelle,w,h);
    assert.equal(renderer.toneMappingExposure,rota.yonet(new THREE.PerspectiveCamera(),t));
    const p=kamera.getWorldDirection(V()).multiplyScalar(odak(t)).add(kamera.position);
    const an=perde(t,25,pay);
    assert.equal(an[4],t);
    const uv=an.map(v=>{
      guncelle(v); kamera.updateMatrixWorld();
      const q=p.clone().project(kamera);
      return new THREE.Vector2(w*q.x/2,h*q.y/2);
    });
    const iz=uv[0].distanceTo(uv.at(-1));
    if(t===8) assert.equal(iz,0);
    else assert.ok(iz>=2 && iz<=4,'T='+t+' iz='+iz);
    izler.push(t+'='+iz.toFixed(2));
  }
  console.log(w+' odak izi (px)',izler.join(' '));
}
const ayna=new THREE.PerspectiveCamera(),M=new THREE.Matrix4();
guncelle(25);
assert.ok(yansit(kamera,-53,ayna,M));
assert.ok(Math.abs(ayna.position.y+kamera.position.y+106)<1e-8);
const v=V(28,-53,-320), u=v.clone().project(kamera),y=v.applyMatrix4(M);
assert.ok(Math.abs(u.x+y.x)+Math.abs(u.y-y.y)<1e-7);
function kare(t) {
  ciktilar.length=0;
  guncelle(t);post.render(t);
  assert.equal(ciktilar.length,ornekSayisi);
  assert.equal(hedef,null);
  assert.equal(optik.etkin.value,0);
  assert.equal(sahne.overrideMaterial,null);
  assert.ok(ara);
  return ciktilar.slice();
}
post.setSize(1920,1080);
const ilk=kare(0),ic=kare(12);
assert.ok(optik.parke.pay.value>.9);
kare(25);
assert.ok(optik.su.pay.value>.9);
assert.deepEqual(kare(12),ic);
assert.deepEqual(kare(32),ilk);
post.setSize(720,1280);
kamera.aspect=9/16;
kare(18);
Object.assign(globalThis,{devicePixelRatio:1,innerWidth:1280,innerHeight:720});
motorKur({renderer,sahne,kamera,guncelle,post,pikselTavan:1});
assert.ok(!durum.hazir);
dongu();
assert.ok(okundu && durum.hazir);
assert.ok(Number.isFinite(durum.kareMs) && durum.hazirMs>=durum.kareMs);
dongu();
assert.equal(durum.kare,1);
assert.equal(durum.T,8);
assert.ok(kodlar.some(s=>s.includes('return ACESFilmicToneMapping(')));
console.log(kodlar.length/2,'programın GLSL kaynakları hazırlandı. 9 alt kare, iki en boy oranı, döngü ve hazir denetimleri geçti. WebGL çizimi yapılmadı.');
export {kodlar};
