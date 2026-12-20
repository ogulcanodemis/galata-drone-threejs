import * as THREE from 'three';

export const pi = Math.PI, tur = 2*pi;
export const V = (x,y,z) => new THREE.Vector3(x,y,z);
export const kutup = (a,r,y) => V(r*Math.sin(a),y,r*Math.cos(a));
export const yerel = (a,r,y,x=0) => kutup(a,r,y).add(kutup(a+pi/2,x,0));

// Altı yüzün köşelerini içeri çek. Komşu yüz normallerini 12 kenar ve
// 8 köşede enterpole ederek aynı 24 köşeyle yuvarlak bir pah üret.
export function pahliKutu() {
  const g=new THREE.BoxGeometry(), {position:p,normal:n}=g.attributes;
  const indis=Array.from(g.index.array), kose=Array.from({length:8},()=>[]);
  for(let i=0;i<24;i++){
    const k=(p.getX(i)>0?1:0)+(p.getY(i)>0?2:0)+(p.getZ(i)>0?4:0);
    const eksen=Math.abs(n.getX(i))+Math.abs(n.getY(i))*2+Math.abs(n.getZ(i))*4;
    kose[k][eksen]=i;
  }
  const v=i=>V().fromBufferAttribute(p,i);
  function uc(a,b,c) {
    const ort=v(a).add(v(b)).add(v(c));
    const yon=v(b).sub(v(a)).cross(v(c).sub(v(a)));
    if(yon.dot(ort)<0) indis.push(a,c,b);
    else indis.push(a,b,c);
  }
  const taslak=p.array.slice();
  function ayarla(w,h,d) {
    const r=Math.min(.025,.119*Math.min(w,h,d));
    for(let i=0;i<24;i++){
      p.setXYZ(i,taslak[3*i]*(n.getX(i)?1:1-2*r/w),
        taslak[3*i+1]*(n.getY(i)?1:1-2*r/h),taslak[3*i+2]*(n.getZ(i)?1:1-2*r/d));
    }
    return g;
  }
  ayarla(1,1,1);
  for(let k=0;k<8;k++) {
    const b=kose[k];
    uc(b[1],b[2],b[4]);
    for(const [m,x,y] of [[1,2,4],[2,1,4],[4,1,2]]){
      if(k&m) continue;
      const c=kose[k|m];
      uc(b[x],c[x],b[y]);uc(b[y],c[x],c[y]);
    }
  }
  g.setIndex(indis);
  return ayarla;
}

// Durağan parçaları malzeme başına tek indeksli tamponda birleştir.
// Dokulu yüzeylerde uv birimi metre. Özel eğrilerde uv'yi yüzey boyunca taşı.
export function atolye(grup, malzemeler, film=false) {
  const tamponlar = new Map();
  function tampon(ad) {
    if (!tamponlar.has(ad)) tamponlar.set(ad,{p:[],n:[],uv:[],c:[],i:[]});
    return tamponlar.get(ad);
  }
  function renk(b,k) {
    if (typeof k === 'number') b.c.push(k,k,k);
    else b.c.push(...k);
  }
  function yuz(ad,a,b,c,d,k=1,uv) {
    const t=tampon(ad), i=t.p.length/3;
    // Dönel yüzey eksende sonlandığında dörtgen tek üçgene iner.
    const ac=c.clone().sub(a);
    const n1=b.clone().sub(a).cross(ac), n2=ac.cross(d.clone().sub(a));
    const ilk=n1.lengthSq()>1e-17, ikinci=n2.lengthSq()>1e-17;
    if(!ilk && !ikinci) return;
    const n=n1.add(n2).normalize();
    for (const p of [a,b,c,d]) {
      t.p.push(p.x,p.y,p.z);
      t.n.push(n.x,n.y,n.z);
      renk(t,k);
    }
    const w=a.distanceTo(b), h=a.distanceTo(d);
    t.uv.push(...(uv ?? [0,0,w,0,w,h,0,h]));
    if(ilk) t.i.push(i,i+1,i+2);
    if(ikinci) t.i.push(i,i+2,i+3);
  }
  const kare = new THREE.BoxGeometry();
  const pah=film?pahliKutu():null;
  const silindirler = new Map();
  const top = new THREE.SphereGeometry(1,16,10);
  const m4=new THREE.Matrix4(), m3=new THREE.Matrix3(), p=V(), n=V();
  const yukari=V(0,1,0);
  function ekle(ad,g,merkez,olcek,donus,k=1) {
    if(pah && g.type==='BoxGeometry') g=pah(olcek.x,olcek.y,olcek.z);
    const t=tampon(ad), bas=t.p.length/3;
    m4.compose(merkez,donus,olcek);
    m3.getNormalMatrix(m4);
    const {position,normal,uv,color}=g.attributes;
    for(let i=0;i<position.count;i++) {
      p.fromBufferAttribute(position,i).applyMatrix4(m4);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(m3);
      t.p.push(p.x,p.y,p.z);
      t.n.push(n.x,n.y,n.z);
      const nx=Math.abs(normal.getX(i))>.9, ny=Math.abs(normal.getY(i))>.9;
      t.uv.push(uv.getX(i)*(nx?olcek.z:olcek.x),uv.getY(i)*(ny?olcek.z:olcek.y));
      if(color) t.c.push(color.getX(i),color.getY(i),color.getZ(i));
      else renk(t,k);
    }
    for(let i=0;i<g.index.count;i++) t.i.push(bas+g.index.getX(i));
  }
  function kutu(ad,o,w,h,d,a=0,k=1) {
    ekle(ad,kare,o,V(w,h,d),new THREE.Quaternion().setFromAxisAngle(yukari,a),k);
  }
  function cubuk(ad,a,b,r,k=1,s=8) {
    // Kesintisiz dikiş, ferforje ve tel parçalarının birleşiminde kapak gerekmez.
    const acik=s<=6 || r<.028;
    const anahtar=acik?-s:s;
    if (!silindirler.has(anahtar))
      silindirler.set(anahtar,new THREE.CylinderGeometry(1,1,1,s,1,acik));
    const yon=b.clone().sub(a);
    ekle(ad,silindirler.get(anahtar),a.clone().lerp(b,.5),V(r,yon.length(),r),
      new THREE.Quaternion().setFromUnitVectors(yukari,yon.normalize()),k);
  }
  function kure(ad,o,r,k=1,h=r) {
    ekle(ad,top,o,V(r,h,r),new THREE.Quaternion(),k);
  }
  // Bir profilin iki noktası arasını dönel yüzeyle kapla.
  function don(ad,profil,k=1,s=160,bas=0,son=tur) {
    for(let j=1;j<profil.length;j++) {
      const [r,y]=profil[j-1], [R,Y]=profil[j];
      const uvR=Math.max(r,R);
      for(let i=0;i<s;i++) {
        const a=bas+(son-bas)*i/s,b=bas+(son-bas)*(i+1)/s;
        const u=a*uvR,v=b*uvR, h=y+Math.hypot(Y-y,R-r);
        const noktalar=[kutup(a,r,y),kutup(b,r,y),kutup(b,R,Y),kutup(a,R,Y)];
        const uv=Math.abs(Y-y)>.01 ? [u,y,v,y,v,h,u,h] : noktalar.flatMap(p=>[p.x,p.z]);
        yuz(ad,...noktalar,k,uv);
      }
    }
  }
  function bitir() {
    for(const [ad,t] of tamponlar) {
      const g=new THREE.BufferGeometry();
      for (const [isim,veri,boy] of [['position',t.p,3],['normal',t.n,3],['color',t.c,3],['uv',t.uv,2]])
        g.setAttribute(isim,new THREE.Float32BufferAttribute(veri,boy));
      g.setIndex(t.i);
      const mesh=new THREE.Mesh(g,malzemeler[ad]);
      mesh.name=ad;
      mesh.receiveShadow=true;
      mesh.castShadow=!mesh.material.transparent && !mesh.material.isMeshBasicMaterial;
      grup.add(mesh);
    }
    tamponlar.clear();
  }
  return {yuz,ekle,kutu,cubuk,kure,don,bitir,film};
}
