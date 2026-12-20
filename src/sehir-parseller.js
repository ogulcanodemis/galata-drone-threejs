import {zemin} from './sehir-zemin.js';
import * as THREE from 'three';
import {tohumlu} from '../motor.js';

// Doğu, kuzey -> -X, +Z. İki primary hattının uçlarının ortası.
export const galata=[-33.8,-413.65,186.9,-815.15], metro=[511,-165,800,-561];
export const deniz=-73;
export const don=([e,n])=>[-e,n];

export function uzaklik(x,z,[a,b,X,Z]){
  const u=X-a,v=Z-b;
  const t=THREE.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
  return Math.hypot(x-a-u*t,z-b-v*t);
}
export function kenarlar(p){
  return p.slice(1).map((q,i)=>[...p[i],...q]);
}
export function icinde(x,z,hat){
  let ic=false;
  for(const [a,b,c,d] of hat)
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b)) ic=!ic;
  return ic;
}

export function araziKur(sahne,veri,ekle,isik,aydinlik){
  // Verideki kesintisiz OSM kıyı zincirlerini görüş alanının dışında kapat.
  const kiyi=ids=>ids.flatMap(i=>veri.kiyi[i].map(don));
  const yakin=kiyi([2,20,5,6,18,17,19,21,0]);
  const uzak=kiyi([15,16,1,14,11,10,7,9,13,12,8,22,4,3]);
  function bolge(p,kose){
    const hat=kenarlar([...p,...kose,p[0]]);
    return (x,z)=>{
      if(!icinde(x,z,hat)) return -1;
      let d=550;
      for(const h of hat){
        if(x<Math.min(h[0],h[2])-d||x>Math.max(h[0],h[2])+d||
           z<Math.min(h[1],h[3])-d||z>Math.max(h[1],h[3])+d) continue;
        d=Math.min(d,uzaklik(x,z,h));
      }
      return d;
    };
  }
  const kuzey=bolge(yakin,[[-1900,1900],[1900,1900]]);
  const guney=bolge(uzak,[[2100,600],[2100,-2500]]);
  const mesafe=kuzey(0,0);
  const dogal=(x,z)=>{
    const d=kuzey(x,z);
    if(d>=0) return deniz+35*THREE.MathUtils.smoothstep(d,0,mesafe);
    const s=guney(x,z);
    return s<0?deniz-3:deniz+39*THREE.MathUtils.smoothstep(s,0,440);
  };
  // Tabliye uçlarında yol ve araziyi birlikte yükselt.
  const kot=(x,z)=>{
    const y=dogal(x,z);
    if(y<deniz) return y;
    let h=y;
    for(const hat of [galata,metro]){
      const d=uzaklik(x,z,hat);
      if(d<83) h=Math.max(h,deniz+(hat===galata?9.47:14.17)*
        (1-THREE.MathUtils.smoothstep(d,12,83)));
    }
    return THREE.MathUtils.lerp(-38,h,THREE.MathUtils.smoothstep(Math.hypot(x,z),22,38));
  };
  const g=new THREE.PlaneGeometry(2640,2640,440,440).rotateX(-Math.PI/2);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=kot(p.getX(i),p.getZ(i));
    p.setY(i,y>=deniz?Math.max(y,deniz+.35):y);
  }
  sahne.add(new THREE.Mesh(g,zemin(aydinlik)));
  const rast=tohumlu(6711);
  // Karşı yamaç ve veri sınırının gerisi.
  for(let z=-1270;z<1270;z+=24) for(let x=-1270;x<1270;x+=21){
    const d=guney(x,z);
    if(d<19 && (d>=0||Math.hypot(x,z)<905||kuzey(x,z)<19)) continue;
    if(rast()<.14) continue;
    const X=x+3*Math.sin(z*.03),Z=z+4*Math.cos(x*.02);
    const y=kot(X,Z),w=12+7*rast(),h=11+15*rast(),a=.18*Math.cos(.02*x);
    ekle('uzak',X,y+h/2-2,Z,w,h+4,18,[0x867c70,0x757174,0x988776,0x826b60][Math.floor(rast()*4)],a);
    ekle('cati',X,y+h+1,Z,w+.4,2.2,18.5,rast()<.47?0x845343:0x625e59,a);
  }
  for(const [x,z,X,Z] of kenarlar(uzak)){
    const n=Math.floor(Math.hypot(X-x,Z-z)/18);
    for(let i=0;i<n;i++) isik(x+(X-x)*i/n,deniz+4,z+(Z-z)*i/n);
  }
  return kot;
}

export function sokakKur(sahne,veri,kot,ekle,isik,aydinlik,hayat){
  const yayaHat=[],taksi=tohumlu(341);
  let sari=0;
  const rast=tohumlu(1923),ana=[],trafik=[],pos=[],renk=[],uv=[];
  const dugum=new Map(),yaya=t=>['pedestrian','footway','steps','path','cycleway'].includes(t);
  for(const {p,t} of veri.yollar) if(!yaya(t))
    p.forEach((q,i)=>dugum.set(String(q),(dugum.get(String(q))||0)+(i&&i<p.length-1?2:1)));
  function ser(a,b,c,d,tip,r,gecit=0){
    for(const q of [a,b,c,a,c,d]){
      pos.push(q[0],q[1],q[2]);uv.push(q[3],q[4]);renk.push(tip,r,gecit);
    }
  }
  // Batı çıkmazının orta hattı ve tek taraflı granit bordürü.
  const tas=(x,z,h=.34)=>[x,-38+h,z,z,x];
  for(let x=21;x<62;x++){
    for(const [a,b,h,k] of [[-2,1.58,.34,1],[1.58,1.61,.44,2],[1.61,2,.44,2]]){
      const y=a===1.58?.34:h;
      ser(tas(x,a,y),tas(x,b,h),tas(x+1,b,h),tas(x+1,a,y),k,1.58);
    }
  }
  const daire=(i,r)=>tas(r*Math.cos(i*Math.PI/96),r*Math.sin(i*Math.PI/96),.35);
  for(let i=0;i<192;i++)
    ser(daire(i,8),daire(i+1,8),daire(i+1,22.5),daire(i,22.5),4,0);
  for(const [no,{p,t}] of veri.yollar.entries()){
    if(no===301) continue; // Düzeltilen batı kolunun altında ikinci bir yol bırakma.
    const buyuk=['primary','secondary','tertiary','trunk'].includes(t.split('_')[0]);
    const dar=yaya(t),basamak=t==='steps';
    const r=buyuk?4.3:dar?(t==='pedestrian'?2.6:1.12):2.4;
    const yol=[];
    let boy=0,lamba=rast()*29;
    const hat=kenarlar(p.map(don));
    // Dönüşte iki kesit aynı açıortayı paylaşır. Sivri köşede uzamayı sınırla.
    if(t==='pedestrian'||t==='footway') yayaHat.push(...hat);
    const yonler=hat.map(([x,z,X,Z])=>Math.atan2(X-x,Z-z));
    const toplam=basamak?hat.reduce((b,[x,z,X,Z])=>b+Math.hypot(X-x,Z-z),0):0;
    const duz=basamak&&hat.length&&Math.abs(kot(...hat[0])-kot(...hat.at(-1).slice(2)))<.05;
    for(const [j,[x,z,X,Z]] of hat.entries()){
      const l=Math.hypot(X-x,Z-z);
      if(l<.1) continue;
      const a=yonler[j],c=Math.cos(a),s=Math.sin(a);
      const bas=dugum.get(String(p[j]))>2,son=dugum.get(String(p[j+1]))>2;
      const n=Math.ceil(l/(basamak?.34:4)),adim=l/n;
      const fark=(buyuk?.22:dar?.13:.17)+rast()*.016;
      let once;
      for(let i=0;i<=n;i++){
        const m=i*adim,u=x+s*m,v=z+c*m,y=kot(u,v);
        if(y<deniz || Math.hypot(u,v)<18 || uzaklik(u,v,galata)<12 && v<-413){
          once=null;continue;
        }
        const kavsak=!dar&&((bas&&m<5)||(son&&l-m<5));
        const gecit=buyuk&&l>14&&((bas&&Math.abs(m-6)<adim/2+.001)||(son&&Math.abs(l-m-6)<adim/2+.001));
        const komsu=i===0?yonler[j-1]:i===n?yonler[j+1]:a;
        const kayma=THREE.MathUtils.clamp(Math.tan(((komsu??a)-a)/2),-1.2,1.2);
        function nokta(d,h=0){
          const U=u+d*(c-s*kayma),V=v-d*(s+c*kayma);
          // Düzleştirilmiş arazide iki kısa kolu bir sahanlıkla birleştir.
          if(duz) h+=.13*Math.min(5,Math.floor(Math.max(0,Math.min(boy+m,toplam-boy-m))/.33));
          return [U,Math.max(deniz+.45,kot(U,V)+fark)+h,V,d,boy+m];
        }
        const simdi=[nokta(-r),nokta(r)];
        if(!dar) for(const k of [-1,1]){
          const h=kavsak?.012:.14;
          simdi.push([nokta(k*r,h),nokta(k*(r+(buyuk?2.35:1.15)),h)]);
        }
        if(once){
          const [A,B]=once;
          if(basamak){
            const ust=simdi.map((q,k)=>[q[0],once[k][1],...q.slice(2)]);
            ser(A,ust[0],ust[1],B,1,r);
            ser(...ust,simdi[1],simdi[0],1,r);
          }else{
            if(gecit){
              A[4]=B[4]=1.4-adim/2;
              simdi[0][4]=simdi[1][4]=1.4+adim/2;
            }
            ser(A,simdi[0],simdi[1],B,buyuk?3:1,r,+gecit);
            simdi[0][4]=simdi[1][4]=boy+m;
          }
          if(buyuk) ana.push([(A[0]+B[0])/2,(A[2]+B[2])/2,u,v]);
          if(!dar){
            for(const k of [-1,1]){
              const [ic,dis]=simdi[k<0?2:3];
              const [eskiIc,eskiDis]=once[k<0?2:3];
              ser(eskiIc,ic,dis,eskiDis,2,r);
              ser(once[k<0?0:1],simdi[k<0?0:1],ic,eskiIc,2,r);
            }
          }
          const giris=Math.hypot(u,v)<26||(u>20&&u<64&&Math.abs(v)<6);
          if(!giris&&!basamak&&!kavsak) hayat.sokak(u,v,y+.17,a,dar,l,Math.hypot(u,v),r);
          const taraf=rast()<.5?-1:1;
          const [U,Y,V]=nokta(taraf*(dar?r-.16:r+.42),dar?0:.14);
          if(giris){lamba=boy+m+7;}else if(boy+m>=lamba&&!kavsak){
            lamba=boy+m+25+rast()*6;
            ekle('kutu',U,Y+2,V,.095,4,.095,0x292731);
            ekle('far',U,Y+4,V,.46,.23,.37,0xffb463);
            isik(U,Y+4,V);aydinlik.lamba(U,V);if(Math.hypot(U,V)<330) hayat.hale(U,Y+4,V);
          }else if(!dar&&!kavsak&&l>9&&m>3&&m<l-2&&rast()<.079){
            const [P,H,Q]=nokta(taraf*(r-.98));
            const ticari=sari<7&&Math.hypot(P,Q)<360&&taksi()<.14;
            const boya=rast()<.5?0x898788:0x393740;
            ekle('kutu',P,H+.5,Q,1.65,.9,3.8,ticari?0xffbe15:boya,a);
            if(ticari){
              sari++;ekle('isik',P,H+1.48,Q,.56,.17,.26,0xffc029,a);
            }
            ekle('kutu',P,H+1.12,Q,1.46,.55,2.18,0x272530,a);
          }else if(!basamak&&!kavsak&&Math.hypot(u,v)<320&&rast()<.16){
            if(dar||rast()<.5) ekle('kutu',U,Y+.39,V,.14,.78,.14,0x302c29);
            else if(buyuk||rast()<.4){
              ekle('kutu',U,Y+1.4,V,.22,2.8,.22,0x493a30);
              ekle('tac',U,Y+3.3,V,2.7,3.4,2.6,0x394636,a);
            }else{
              ekle('kutu',U,Y+.51,V,.78,1,1.24,0x455653,a);
              ekle('kutu',U,Y+1.04,V,.84,.09,1.3,0x252b29,a);
            }
          }
        }
        if(buyuk&&(!yol.length||i>0)) yol.push(new THREE.Vector3(u,Math.max(y+fark+.015,deniz+.46),v));
        once=simdi;
      }
      boy+=l;
    }
    if(yol.length>20&&yol.every((q,i)=>!i||q.distanceTo(yol[i-1])<5)) trafik.push(yol);
  }
  const g=new THREE.BufferGeometry();
  for(const [ad,dizi,n] of [['position',pos,3],['color',renk,3],['uv',uv,2]])
    g.setAttribute(ad,new THREE.Float32BufferAttribute(dizi,n));
  sahne.add(new THREE.Mesh(g,zemin(aydinlik,true)));
  return {ana,trafik,yayaHat};
}
