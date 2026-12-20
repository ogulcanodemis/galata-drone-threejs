import {insanYukle} from './insan.js';
import {balkonYuzeyi} from '../kitaplik/galata-kulesi/balkon.js';
import * as THREE from 'three';
import {motorKur,kip,Q} from '../motor.js';
import {kur} from '../kitaplik/galata-kulesi/galata-kulesi.js';
import {rotaKur,zaman,fizikSaati} from './rota.js';
import {kesit,tara,parlaklik} from './denetim.js';
import {sehirKur} from './sehir.js';
import {ufukKur} from './ufuk.js';
import {vapurKur} from './vapur.js';
import {isikKur} from './isik.js';
import {postKur} from './post.js';
import {pbrKur} from '../kitaplik/galata-kulesi/kaplama.js';
import {optikKur,ortamKur,aynalar} from './optik.js';
import {filmBakisi,filmKur} from './film.js';

const yol=Q.has('yol') && !kip.masa;
const debug=Q.has('debug');
const film=kip.film && !kip.masa && !yol;
const renderer=new THREE.WebGLRenderer({antialias:kip.nopost || kip.masa,powerPreference:'high-performance',
  preserveDrawingBuffer:kip.film && kip.t!==null});
renderer.toneMapping=THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);
const sahne=new THREE.Scene(),kamera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.035,2400);
const optik=film?optikKur():null, takim=film?pbrKur(renderer):null;
const kahraman=kur({masa:kip.masa,takim,optik}),o=kahraman.olculer;
sahne.add(kahraman);
balkonYuzeyi(kahraman);
const yakinHedef=new THREE.Object3D();
yakinHedef.position.set(0,o.kat,0);
kahraman.add(yakinHedef);

const rota=rotaKur(o);
const saat=Q.get('kisa')==='1'?null:fizikSaati(rota);
const kam=Q.get('kam')?.split(',').map(Number);
const sabit=kam?.length===6&&kam.every(Number.isFinite)&&kam.slice(0,3).some((v,i)=>v!==kam[i+3]);
let ufuk, vapur, incele, zincir, sehir, filmPost, yansima;
if(!kip.masa) {
  if(!yol) {
    const yanit=await fetch(new URL('../veri/galata-osm.json',import.meta.url));
    if(!yanit.ok) throw new Error('Galata OSM yüklenemedi '+yanit.status);
    sehir=sehirKur(sahne,rota,await yanit.json(),takim,optik,await insanYukle(),o);
    ufuk=ufukKur(sahne,optik);
    vapur=vapurKur(sahne,takim,optik);
  } else sahne.background=new THREE.Color(0x252431);
  const isik=isikKur(sahne,renderer,o,yol,film);
  if(film){
    ortamKur(renderer,sahne,kahraman,optik);
    if(kip.nopost) yansima=aynalar(renderer,sahne,kamera,optik,o.kat);
    else filmPost=filmKur(renderer,sahne,kamera,optik,isik,guncelle,o.kat,{
      fps:THREE.MathUtils.clamp(Number(Q.get('fps'))||25,12,120),bloom:!Q.has('nobloom')
    });
  } else if(!kip.nopost) zincir=postKur(renderer,sahne,kamera,!Q.has('nobloom') && !yol);
}
if(debug) {
  tara(sahne,rota);
  renderer.info.autoReset=false;
}
if(yol) incele=kesit(sahne,kahraman,rota,kamera,renderer);
function guncelle(T) {
  if(kip.masa) return;
  const t=zaman(T);
  if(yol) incele();
  else renderer.toneMappingExposure=film?filmBakisi(rota,kamera,t):rota.yonet(kamera,t);
  if(sabit){
    kamera.position.fromArray(kam);
    kamera.lookAt(kam[3],kam[4],kam[5]);
    kamera.fov=48;kamera.updateProjectionMatrix();kamera.updateMatrixWorld();
  }
  sehir?.(t,kamera);
  ufuk?.(t,kamera);
  vapur?.(t);
  zincir?.guncelle(t);
  if(yansima) {
    yansima.setSize(renderer.domElement.width,renderer.domElement.height);
    yansima.render();
  }
}
let rapor=0,pikseller;
function sonra(T) {
  if(!debug) return;
  if(performance.now()>rapor) {
    const {calls,triangles}=renderer.info.render;
    const gl=renderer.getContext(), w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    if(pikseller?.length!==w*h*4) pikseller=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pikseller);
    const {ortalama,p1,p50,p99}=parlaklik(pikseller);
    const kipAdi=film?'film':'önizleme';
    console.warn(`[çizim] çağrı=${calls} üçgen=${triangles} kip=${kipAdi} nopost=${+kip.nopost} `+
      `T=${zaman(T).toFixed(3)} ${w}x${h} ortalama=${ortalama.toFixed(2)} p1=${p1} p50=${p50} p99=${p99}`);
    rapor=performance.now()+2000;
  }
  renderer.info.reset();
}
const post=filmPost??zincir?.post;
if(saat&&filmPost){
  const ciz=filmPost.render.bind(filmPost);
  filmPost.render=T=>ciz(saat.oku(T));
}
motorKur({renderer,sahne,kamera,guncelle:saat?T=>guncelle(saat.oku(T)):guncelle,kahraman,yakinHedef,post,pikselTavan:1,sonra});
