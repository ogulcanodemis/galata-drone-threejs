import * as THREE from 'three';
import {atolye,V,pi} from '../kitaplik/galata-kulesi/atolye.js';
import {kentMalzemesi} from './mahalle.js';

// Tek vapur. Yerel +X pruva, su kesimi y=0.
export function vapurKur(sahne,takim,optik) {
  const film=!!takim;
  const vapur=new THREE.Group();
  vapur.name='Şehir hatları';
  const mat=film?kentMalzemesi(takim,optik,'boya',true):
    new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  vapur.userData.hareketli=true;
  const w=atolye(vapur,{govde:mat},film);
  const krem=[.45,.34,.28], koyu=[.016,.019,.029], altin=[.62,.22,.031];
  const kutu=(x,y,z,b,h,d,k)=>w.kutu('govde',V(x,y,z),b,h,d,0,k);
  kutu(-.4,.39,0,18,.93,4.72,koyu);
  kutu(0,.97,0,19.9,.27,4.91,krem);
  kutu(-.4,1.89,0,17.82,1.71,4.26,krem);
  kutu(-.29,2.87,0,19.4,.23,4.94,koyu);
  kutu(.47,3.67,0,12.5,1.61,3.73,krem);
  kutu(.47,4.52,0,13.4,.21,4.16,koyu);
  for(const s of [-1,1]) {
    w.yuz('govde',V(9.95,1.1,s*2.43),V(12.1,1.19,0),V(10.2,-.24,0),V(8.5,-.24,s*2.36),koyu);
    for(let j=-7;j<=7;j++) {
      const isik=j%5===2?koyu:[2.6,1.26,.36];
      kutu(j*1.11-.39,1.99,s*2.14,.82,.73,.08,isik);
      if(Math.abs(j)<6) kutu(j*1.11+.47,3.74,s*1.86,.87,.72,.09,isik);
    }
  }
  w.cubuk('govde',V(-1.95,4.48,0),V(-1.95,6.54,0),.74,altin,14);
  w.cubuk('govde',V(-1.95,6.51,0),V(-1.95,6.97,0),.8,koyu,14);
  w.cubuk('govde',V(5.9,4.5,0),V(5.9,8.06,0),.081,koyu);
  w.kure('govde',V(5.9,8.09,0),.18,[4.1,2.87,1.55]);
  const r=44;
  w.bitir();
  sahne.add(vapur);
  const guncelle=t=>{
    const a=(t-25)*pi/16;
    vapur.rotation.y=a;
    vapur.position.set(-98+r*Math.sin(a),-73+.038*Math.sin(11*a),-613+r*Math.cos(a));
  };
  guncelle(0);
  return guncelle;
}
