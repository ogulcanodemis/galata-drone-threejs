import {readFileSync as osmOku} from 'node:fs';
const osm=JSON.parse(osmOku(new URL('./veri/galata-osm.json',import.meta.url)));
// Tarayıcı ve WebGL gerektirmeyen geometri ve uçuş denetimi.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rotaKur,sure,fizikSaati} from './src/rota.js';
import {kesit,tara} from './src/denetim.js';
import {ufukKur} from './src/ufuk.js';
import {isikKur} from './src/isik.js';
import {postKur} from './src/post.js';
import {kutup,V} from './kitaplik/galata-kulesi/atolye.js';

// motor.js girişte URL'yi okur ve hata dinleyicilerini kaydeder.
globalThis.location={search:''};
globalThis.document={createElement:()=>({style:{}})};
globalThis.addEventListener=()=>{};
const {balkonYuzeyi}=await import('./kitaplik/galata-kulesi/balkon.js');
const {kur}=await import('./kitaplik/galata-kulesi/galata-kulesi.js');
const {sehirKur}=await import('./src/sehir.js');
const {vapurKur}=await import('./src/vapur.js');

const sahne=new THREE.Scene(), kule=kur(), o=kule.olculer, rota=rotaKur(o);
sahne.add(kule);
balkonYuzeyi(kule);
// GLB iskelet ve kliplerini gerçek dosyalardan oku. JPEG çözümü WebGL testine ait.
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1024,height:1024,close(){}});
const {insanYukle}=await import('./src/insan.js');
const modeller=await insanYukle(url=>Uint8Array.from(osmOku(url)).buffer);
const sehir=sehirKur(sahne,rota,osm,undefined,undefined,modeller,o);
const ufuk=ufukKur(sahne),vapur=vapurKur(sahne);
const renderer={getPixelRatio:()=>1,shadowMap:{}};
isikKur(sahne,renderer,o,false);
const kamera=new THREE.PerspectiveCamera(48,16/9,.035,2400);
const {pencere,maket,kova,kapi}=o;
for(const [t,p] of [[10.75,pencere],[23.43,kapi]]) {
  assert.ok(rota.konum(t).distanceTo(kutup(p.a,(p.ic+p.dis)/2,p.y))<1e-9);
}
assert.ok(rota.konum(15.91).distanceTo(V(maket.x,1.69,maket.z))<1e-9);
assert.ok(rota.konum(19.65).distanceTo(V(kova.x,o.kat,kova.z))<kova.goz-.35);
// Salon yüzünden salon yüzüne, nişlerdeki uçuş süresi hariç.
let ilk=sure,son=0,aci=0,once;
for(let i=10000;i<=24000;i++) {
  const t=i/1000,p=rota.konum(t);
  if(Math.hypot(p.x,p.z)<=o.ic+.00001) {
    ilk=Math.min(ilk,t); son=t;
  }
  if(t>=11.65 && t<=14.77) {
    const a=Math.atan2(p.x-maket.x,p.z-maket.z);
    if(once!==undefined) aci+=a-once;
    once=a;
  }
}
assert.ok(son-ilk>=12 && Math.abs(aci-Math.PI)<1e-7);
console.log('Salonda geçen süre', (son-ilk).toFixed(3),'sn, maket yayı',Math.round(aci*180/Math.PI),'derece');
function sinirOlc(ad,iz,saniye){
  const dt=.0001;
  let hiz=0,ivme=0,p=iz(-dt),q=iz(0);
  for(let i=0;i*dt<saniye;i++){
    const r=iz((i+1)*dt);
    hiz=Math.max(hiz,p.distanceTo(r)/(2*dt));
    ivme=Math.max(ivme,p.add(r).addScaledVector(q,-2).length()/(dt*dt));
    p=q;q=r;
  }
  console.log(ad,saniye.toFixed(3),'sn, hız',hiz.toFixed(3),'m/sn, ivme',ivme.toFixed(3),'m/sn²');
  return hiz<=22&&ivme<=12;
}
const fizik=fizikSaati(rota);
assert.ok(sinirOlc('Fizik',fizik.konum,fizik.sure));
assert.ok(Math.abs(fizik.oku(fizik.hedef)-8)<1e-8);
console.log('Fizik saatinde hedef kare',fizik.hedef.toFixed(3));
if(!sinirOlc('Sabit kurgu',rota.konum,sure)){
  console.warn('Sabit T=8–26 ve 32 sn kurgusunda hız/ivme sınırı aşılıyor.');
  if(process.argv.includes('--sabit-sinir')) process.exitCode=1;
}
const e=1e-5;
const sol=rota.konum(sure).sub(rota.konum(sure-e)).divideScalar(e);
const sag=rota.konum(e).sub(rota.konum(0)).divideScalar(e);
assert.ok(sol.distanceTo(sag)<.001);

function durum(t) {
  const poz=rota.yonet(kamera,t);
  kamera.updateMatrixWorld();
  return [...kamera.matrixWorld.elements,kamera.fov,poz];
}
// Dış yaydaki birleşimlerde kamera matrisi ve görüş açısı C1 kalmalı.
for(const t of [0,5.55,6.04,8,26,27.1,30.7]){
  const a=durum(t-e),b=durum(t),c=durum(t+e);
  assert.ok(b.every((v,i)=>Math.abs(c[i]-2*v+a[i])/e<.004),'Geçiş '+t);
}
const hedef8=durum(8);
for(const [i,v] of [[8,-.50319579766],[9,-.3423592452],[10,.79346338066],
  [12,-15.6326550911],[13,-3.8],[14,34.0862156128],[16,22.2753333373]])
  assert.ok(Math.abs(hedef8[i]-v)<1e-8,'T=8 kadrajı');
const cevre=sahne.children.filter(n=>n!==kule&&n.isMesh);
for(const t of [0,2.775,5.55]){
  sehir(t);
  const p=rota.konum(t);
  for(const y of [8,21]){
    const yon=V(0,y,0).sub(p);
    const isin=new THREE.Raycaster(p,yon.clone().normalize(),0,yon.length()-10);
    assert.equal(isin.intersectObjects(cevre).length,0,'Kule görüşü '+t);
  }
}
const yol=sahne.children.find(n=>n.isMesh&&n.material.uniforms?.havuz&&n.material.vertexColors&&!n.geometry.attributes.bilgi);
assert.ok(yol);
for(let i=0;i<=555;i++){
  const t=i/100,p=rota.konum(t);
  const hiz=rota.konum(t+e).distanceTo(rota.konum(t-e))/(2*e);
  assert.ok(hiz>=4&&hiz<=6,'Sokak hızı '+t);
  if(i<=550){
    const pF=fizik.konum(t);
    const vF=fizik.konum(t+e).distanceTo(fizik.konum(t-e))/(2*e);
    assert.ok(vF>=4&&vF<=6);
    durum(t);
    const bak=kamera.getWorldDirection(V());
    assert.ok(Math.abs(bak.y)<.16&&Math.abs(kamera.matrixWorld.elements[1])<Math.sin(Math.PI/45));
    if(i%30===0){
      const alt=new THREE.Raycaster(pF,V(0,-1,0),0,5).intersectObject(yol)[0];
      assert.ok(alt&&alt.distance>=2.2&&alt.distance<=3);
    }
  }
  if(i%30===0){
    const yer=new THREE.Raycaster(p,V(0,-1,0),0,5).intersectObject(yol)[0];
    assert.ok(yer&&yer.distance>=2.2&&yer.distance<=3,'Yol kotu '+t);
  }
}
const grup=sahne.getObjectByName('Ziyaretçiler'),yakin=grup.userData.yakin;
console.log('Yakın',yakin,'uzak',grup.children.length-yakin);
assert.ok(yakin>=60&&yakin<=90&&grup.children.length-yakin<=40);
let aciklik=Infinity;
for(let i=0;i<=3200;i++){
  const t=i/100,p=rota.konum(t);
  sehir(t,{position:V(500,500,500)});
  for(const {position:q,scale} of grup.children){
    const d=Math.hypot(p.x-q.x,p.z-q.z,Math.max(0,q.y-p.y,p.y-q.y-1.9*scale.y));
    aciklik=Math.min(aciklik,d);
    assert.ok(d>=.8,'Yaya açıklığı '+t+' '+q.toArray());
  }
}
console.log('Yaya açıklığı',aciklik);
sehir(0);
// 16:9 merdiven kadrajında kaidenin çeliğiyle basamağı karıştırma.
durum(18);
const isin=new THREE.Raycaster();
function gorunen(x,y) {
  isin.setFromCamera(new THREE.Vector2(x/640-1,1-y/360),kamera);
  return isin.intersectObject(kule).find(h=>!h.object.material.transparent);
}
const basamak=gorunen(320,700);
assert.equal(basamak?.object.name,'celik');
assert.ok(basamak.face.normal.y>.99 &&
  Math.hypot(basamak.point.x-kova.x,basamak.point.z-kova.z)<kova.dis);
assert.equal(gorunen(1060,360)?.object.name,'maket');
assert.ok(sahne.getObjectByName('Şehir / sove')?.count>0);
for(const oran of [16/9,9/16]) {
  kamera.aspect=oran;
  assert.deepEqual(durum(0),durum(sure));
  const hedef=durum(8);
  const sag=Array.from({length:720},(_,i)=>kutup(Math.PI*i/360,o.balkon,o.kat).project(kamera).x);
  console.log('T=8 balkon sağ sınırı, %',((Math.max(...sag)+1)*50).toFixed(2));
  const q=kamera.quaternion.clone();
  for(let i=0;i<=3200;i++) {
    assert.ok(durum(i/100).every(Number.isFinite));
    if(i>0) assert.ok(q.angleTo(kamera.quaternion)<.025,'Bakış sıçraması '+i/100);
    q.copy(kamera.quaternion);
  }
  assert.deepEqual(hedef,durum(8));
}
ufuk(8,kamera);
vapur(8);
let ucgen=0,nesne=0;
sahne.traverse(n=>{
  if(!n.isMesh) return;
  nesne++;
  const g=n.geometry;
  for(const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite),n.name);
  if(g.index) assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  if(n.isInstancedMesh) assert.ok(n.instanceMatrix.array.every(Number.isFinite));
  ucgen+=(g.index??g.attributes.position).count/3*(n.count??1);
  if(n.material.isMeshBasicMaterial&&n.material.customProgramCacheKey().startsWith('yuzey12-')){
    const sh={...THREE.ShaderLib.basic,uniforms:{}};
    n.material.onBeforeCompile(sh);
    assert.ok(n.isInstancedMesh&&sh.vertexShader.includes('yerY=')&&sh.fragmentShader.includes('isikY'));
  }
  if(n.material.isMeshStandardMaterial) {
    const sh={...THREE.ShaderLib.standard};
    n.material.onBeforeCompile(sh);
    if(sh.fragmentShader.includes('vKule')) assert.match(sh.vertexShader,/vKule=position/);
    if(n.name==='tas') assert.ok(sh.fragmentShader.includes('directLight.color *= demetK'));
    if(n.name==='siva') assert.ok(sh.fragmentShader.includes('#if 0'));
    if(n.name==='parke') assert.ok(sh.uniforms.zeminAO.value.image.data.some(c=>c<160));
  }
});
console.log('Toplam üçgen',ucgen,'ağ nesnesi',nesne);
const a=tara(sahne,rota),b=tara(sahne,rota,.005);
assert.ok(b.min>=.6 && b.min<=a.min+1e-8);
for(const bloom of [true,false]) {
  const zincir=postKur(renderer,sahne,kamera,bloom);
  zincir.post.setSize(1280,720);
  zincir.guncelle(8);
  assert.equal(zincir.post.passes.length,bloom?4:3);
}
kesit(sahne,kule,rota,kamera,renderer)();
assert.equal(kule.getObjectByName('Külah').visible,false);
console.log('Geometri, kadraj ve fizik saati kontrolleri geçti. WebGL çizimi yapılmadı.');
