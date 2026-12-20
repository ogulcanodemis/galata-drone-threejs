import {ayrinti} from './yuzey.js';
import * as T from 'three';

export function yokusKur(sahne,ekle,aydinlik,hale,teller){
  for(const x of [28,41,53]){
    for(let i=-5;i<5;i++){
      const h=-32.6+.021*i*i;
      teller.push(x,h,i*.39,x,h+.021*(2*i+1),(i+1)*.39);
      if(i%2){
        ekle('isik',x,h-.085,i*.39,.086,.14,.086,0xffce81);
        hale(x,h-.12,i*.39);
      }
    }
    aydinlik.lamba(x,0,4,.28);
  }

  const mesh=new T.InstancedMesh(new T.SphereGeometry(.5,8,6),
    ayrinti(aydinlik,null,'kumas'),9);
  mesh.name='Tekir';
  sahne.add(mesh);
  const o=new T.Object3D();
  let n=0;
  function parca(x,y,z,w,h,d,k,a,egim=0){
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(egim,a,0,'YXZ');o.updateMatrix();
    mesh.setMatrixAt(n,o.matrix);
    mesh.setColorAt(n++,new T.Color(k).multiplyScalar(.69));
  }
  // Tekir, taşların üzerinde.
  const x=33,z=1.23,y=-37.66;
  const k=0xa97952;
  parca(x,y+.26,z,.21,.247,.49,k,0);
  parca(x,y+.39,z+.21,.194,.18,.19,k,0);
  for(const s of [-1,1]){
    parca(x+s*.064,y+.48,z+.21,.055,.115,.054,k,0);
    for(const d of [-1,1]) parca(x+s*.062,y+.124,z+d*.145,.062,.25,.075,k,0);
  }
  parca(x,y+.392,z-.244,.05,.37,.052,k,0,-.4);
}
