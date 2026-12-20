import * as THREE from 'three';
import {sure} from './rota.js';

// Kamera merkezinden gerçek üçgenlere en kısa mesafe. Hücreler yalnızca
// aday sayısını azaltır, son karar üçgenin en yakın noktasına göre verilir.
export function tara(sahne,rota,adim=.05) {
  const hucreler=new Map(), boy=3;
  const indis=x=>Math.floor(x/boy);
  const kod=(i,j,k)=>i*1048576+j*1024+k;
  const uc=new THREE.Triangle(), yakin=new THREE.Vector3();
  const kutu=new THREE.Box3(),mat=new THREE.Matrix4();
  let min=Infinity,T,ad;
  const ornekler=[];
  for(let i=0;i*adim<sure;i++) {
    const t=i*adim,p=rota.konum(t),id=kod(indis(p.x),indis(p.y),indis(p.z));
    if(!hucreler.has(id)) hucreler.set(id,[]);
    const ornek={t,p};
    hucreler.get(id).push(ornek);
    ornekler.push(ornek);
  }
  function olc(ornek) {
    const {p,t}=ornek;
    uc.closestPointToPoint(p,yakin);
    const d=p.distanceTo(yakin);
    if(d<min) {min=d;T=t;ad=nesne;}
  }
  let nesne;
  function incele(g,m) {
    if(!g.boundingBox) g.computeBoundingBox();
    kutu.copy(g.boundingBox).applyMatrix4(m);
    if(!ornekler.some(({p})=>kutu.distanceToPoint(p)<min)) return;
    const pos=g.attributes.position, idx=g.index;
    const oku=(v,i)=>v.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(m);
    for(let i=0;i<(idx??pos).count;i+=3) {
      oku(uc.a,i); oku(uc.b,i+1); oku(uc.c,i+2);
      if(min>boy) { ornekler.forEach(olc); continue; }
      kutu.makeEmpty().expandByPoint(uc.a).expandByPoint(uc.b).expandByPoint(uc.c).expandByScalar(min);
      const lo=kutu.min,hi=kutu.max;
      for(let x=indis(lo.x);x<=indis(hi.x);x++)
        for(let y=indis(lo.y);y<=indis(hi.y);y++)
          for(let z=indis(lo.z);z<=indis(hi.z);z++) {
            const liste=hucreler.get(kod(x,y,z));
            if(liste) for(const ornek of liste) if(kutu.containsPoint(ornek.p)) olc(ornek);
          }
    }
  }
  sahne.updateMatrixWorld(true);
  sahne.traverse(a=>{
    if(!a.isMesh || a.userData.gok) return;
    nesne=a.name;
    if(a.isInstancedMesh) {
      for(let j=0;j<a.count;j++) {
        a.getMatrixAt(j,mat); incele(a.geometry,mat.premultiply(a.matrixWorld));
      }
    } else incele(a.geometry,a.matrixWorld);
  });
  console.warn(`[rota] min=${min.toFixed(4)} T=${T.toFixed(3)} (${ad})`);
  return {min,T,ad};
}

export function kesit(sahne,kule,rota,kamera,renderer) {
  renderer.localClippingEnabled=true;
  // Kesit düzlemini uçuş ekseninin sağından geçir.
  const duzlem=new THREE.Plane(new THREE.Vector3(-1,0,0),.12);
  kule.getObjectByName('Külah').visible=false;
  kule.traverse(m=>{
    if(!m.isMesh) return;
    m.material.clippingPlanes=[duzlem];
    m.material.clipShadows=true;
  });
  const noktalar=[];
  for(let i=0;i<=1600;i++) noktalar.push(rota.konum(i*.02));
  const cizgi=new THREE.Line(new THREE.BufferGeometry().setFromPoints(noktalar),
    new THREE.LineBasicMaterial({color:0xffdf86,depthTest:false,fog:false}));
  cizgi.renderOrder=20;
  sahne.add(cizgi);
  const ic=noktalar.slice(504,1212);
  const iz=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ic),420,.044,6),
    new THREE.MeshBasicMaterial({color:new THREE.Color(.18,2.1,2.6),depthTest:false,fog:false}));
  iz.renderOrder=21;
  sahne.add(iz);
  return ()=>{
    kamera.position.set(25,19,6).multiplyScalar(Math.max(1,1.22/kamera.aspect));
    kamera.lookAt(0,3.9,0);
    kamera.fov=39;
    kamera.updateProjectionMatrix();
  };
}

// Ekrana giden sRGB baytları üzerinde BT.709 luması. Alfa ölçüme girmez.
export function parlaklik(rgba) {
  const dagilim=new Uint32Array(256), n=rgba.length/4;
  let toplam=0;
  for(let i=0;i<rgba.length;i+=4){
    const y=Math.round((2126*rgba[i]+7152*rgba[i+1]+722*rgba[i+2])/10000);
    dagilim[y]++;
    toplam+=y;
  }
  function yuzdelik(p){
    let kalan=Math.ceil(n*p/100);
    for(let y=0;y<256;y++) if((kalan-=dagilim[y])<=0) return y;
  }
  return {ortalama:toplam/n,p1:yuzdelik(1),p50:yuzdelik(50),p99:yuzdelik(99)};
}
