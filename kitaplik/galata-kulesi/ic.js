import * as THREE from 'three';
import {tohumlu} from '../../motor.js';
import {pi,tur,V,kutup,yerel} from './atolye.js';
import {raylar} from './sekme.js';

// Merdivenin ekseni kule ekseninden kaçık. Döşeme ve tavan aynı deliği paylaşır.
function doseme(w,o) {
  const {kat,ic,kova:q}=o;
  const merkez=V(q.x,0,q.z);
  function halka(a,y,dis) {
    const v=kutup(a,1,0), b=v.dot(merkez);
    const r=dis?Math.sqrt(ic*ic-merkez.lengthSq()+b*b)-b+.016:q.dis;
    return v.multiplyScalar(r).add(merkez).setY(y);
  }
  const tavan=kat-.36;
  for(let i=0;i<192;i++) {
    const a=tur*i/192,b=tur*(i+1)/192;
    for(const y of [kat,tavan]) {
      const v=[halka(a,y),halka(b,y),halka(b,y,true),halka(a,y,true)];
      w.yuz(y===kat?'parke':'siva',...v,1,v.flatMap(p=>[p.x,p.z]));
    }
    w.yuz('siva',halka(a,kat),halka(b,kat),halka(b,tavan),halka(a,tavan));
  }
  w.don('parke',[[ic+.014,0],[0,0]],1,192);
  w.don('kesme',[[8.56,-.14],[8.56,0],[ic,0]]);
  w.don('kesme',[[ic,tavan],[8.57,tavan],[8.57,kat],[ic,kat]]);
}

function merdiven(w,{kat,kova:q}) {
  const n=34,r=q.goz,R=q.dis-.055,bas=2.52,son=tur+.82;
  const v=(i,d,h=0)=>kutup(bas+(son-bas)*i/n,d,kat*i/n+h).add(V(q.x,0,q.z));
  for(let i=0;i<n;i++) {
    const h=kat/n;
    const a=v(i,r,h),b=v(i,R,h),c=v(i+1,R),d=v(i+1,r);
    w.yuz('celik',a,b,c,d,1.45);
    w.yuz('celik',v(i,r),v(i,R),b,a,.81);
    w.cubuk('paslanmaz',a,b,.009);
    w.yuz('celik',v(i,r,-.13),v(i,R,-.13),v(i+1,R,-.13),v(i+1,r,-.13));
    for(const s of [r,R]) {
      // Kesintisiz helisel sac, üstünde ince boru küpeşte.
      const etek=s===r?.33:.22;
      w.yuz('celik',v(i,s,-.17),v(i+1,s,-.17),v(i+1,s,etek),v(i,s,etek));
      w.cubuk('celik',v(i,s,etek),v(i+1,s,etek),.022);
      w.cubuk('celik',v(i,s,etek),v(i,s,1.01),.013);
      w.cubuk('celik',v(i,s,1.01),v(i+1,s,1.01),.034,1.42);
    }
  }
  // Üst sahanlığa açılan kesimi serbest bırak.
  const taban=(i,h)=>kutup(son+.07+(tur-.68)*i/60,q.dis+.038,kat+h).add(V(q.x,0,q.z));
  for(let i=0;i<=60;i++) {
    w.cubuk('celik',taban(i,0),taban(i,1),.015);
    if(i<60) w.cubuk('celik',taban(i,1),taban(i+1,1),.033);
  }
  // Son basamak ve döşeme arasındaki düz sahanlık.
  const yer=(a,d)=>kutup(a,d,kat).add(V(q.x,0,q.z));
  for(let j=0;j<8;j++) {
    const a=son+j*.072,b=a+.072;
    w.yuz('celik',yer(a,r),yer(b,r),yer(b,q.dis+.005),yer(a,q.dis+.005));
  }
}

function maket(w,m) {
  const R=m.r;
  const p=(a,r,y)=>kutup(a,r,y).add(V(m.x,0,m.z));
  const f=(x,y,z)=>V(m.x+x,y,m.z+z);
  const halka=(ad,r,y,h,k=1)=>{
    for(let i=0;i<96;i++) {
      const a=tur*i/96,b=tur*(i+1)/96;
      w.yuz(ad,p(a,r,y),p(b,r,y),p(b,r,y+h),p(a,r,y+h),k);
    }
  };
  halka('celik',R-.11,0,.69);
  halka('celik',R,.65,.103,1.56);
  halka('paslanmaz',R+.002,.738,.017);
  halka('isik',R-.082,.766,.012,[1.55,1.09,.6]);
  for(let i=0;i<96;i++) {
    const a=tur*i/96,b=tur*(i+1)/96;
    w.yuz('maket',p(a,0,.754),p(a,R,.754),p(b,R,.754),p(b,0,.754),[.023,.085,.109]);
    w.yuz('celik',p(a,R-.117,.651),p(a,R,.651),p(b,R,.651),p(b,R-.117,.651));
    const d=R-.045,l=a+.001,h=b-.001;
    w.yuz('cam',p(l,d,.755),p(h,d,.755),p(h,d,m.cam),p(l,d,m.cam));
    w.cubuk('paslanmaz',p(a,d,m.cam),p(b,d,m.cam),.005);
    if(i%4===0) w.cubuk('paslanmaz',p(a,d,.754),p(a,d,m.cam),.006);
  }
  kabartma(w,f,R-.061);
}

function kabartma(w,f,R) {
  const rast=tohumlu(1453), su=.757;
  const {sin,cos,hypot,abs,min,max}=Math;
  const bogaz=z=>.31+.19*sin(2.84*z)+.054*cos(6.3*z);
  const halic=x=>-.192+.238*x+.065*sin(5.9*x);
  // Kıyıya işaretli uzaklık. Aynı kıyı araziyi, suyu ve yapı sınırını tanımlar.
  function kiyi(x,z) {
    const d=abs(x-bogaz(z))-.183-.045*cos(z*4);
    return x<bogaz(z) ? min(d,abs(z-halic(x))-.104-.03*cos(3*x)) : d;
  }
  function yukseklik(x,z) {
    const d=kiyi(x,z);
    const tepe=.058+.026*sin(5*x+z)*cos(6*z)+.016*cos(7*x-5*z);
    return su+THREE.MathUtils.smoothstep(d,-.01,.055)*.012+
      THREE.MathUtils.smoothstep(d,0,.43)*tepe;
  }
  const arazi=new THREE.RingGeometry(.00001,R,160,60).rotateX(-pi/2);
  const pos=arazi.attributes.position,renk=[];
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i),z=pos.getZ(i),d=kiyi(x,z);
    pos.setY(i,yukseklik(x,z));
    const u=THREE.MathUtils.smoothstep(d,-.012,.024);
    const k=u*(.65+.25*(1-THREE.MathUtils.smoothstep(d,.031,.087)));
    renk.push(.018+k,.074+k*.83,.098+k*.62);
  }
  arazi.setAttribute('color',new THREE.Float32BufferAttribute(renk,3));
  arazi.computeVertexNormals();
  w.ekle('maket',arazi,f(0,0,0),V(1,1,1),new THREE.Quaternion());

  const anitlar=[[-.55,.48],[-.61,-.93],[-1.21,-.83],[-.21,-.67]];
  // Eğrisel sokaklar arasında 15–23 mm genişliğinde küçük yapı adaları.
  // Maketin tamamı aynı malzeme tamponunda kalır.
  for(let j=-40;j<=40;j++) for(let i=-47;i<=47;i++) {
    const z=j*.048+.043*sin(i*.24+j*.047)+.015*cos(i*.36);
    const x=i*.041+.022*sin(j*.27)+(rast()-.5)*.007;
    if(hypot(x,z)>R-.029 || kiyi(x,z)<.041) continue;
    const y=yukseklik(x,z);
    if(i%9===0 || j%8===0) {
      if((i+j)%2===0) w.kutu('isik',f(x,y+.004,z),.006,.007,.006,0,[2.14,1.6,.86]);
      continue;
    }
    if(rast()<.11 || anitlar.some(([u,v])=>hypot(x-u,z-v)<.113)) continue;
    const w1=.015+.008*rast(),d=.016+.007*rast(),h=.012+.024*rast();
    const k=.84+.21*rast(),a=-.26*cos(i*.24+j*.047)+.086*sin(j*.27);
    w.kutu('maket',f(x,y+h*.5-.003,z),w1,h+.006,d,a,[k,k*.955,k*.877]);
  }
  // Işık zinciri kıyının iç kenarını izler.
  for(let i=0;i<56;i++) {
    const x=-1.74+i*.034,z=halic(x)+.156+.03*cos(3*x);
    if(kiyi(x,z)>.03) w.kutu('isik',f(x,yukseklik(x,z)+.005,z),.006,.008,.006,0,[2.4,1.49,.53]);
  }
  for(const x of [-1.13,-.49]) {
    w.kutu('maket',f(x,su+.039,halic(x)),.034,.012,.414,-.18);
    for(const s of [-1,1]) w.cubuk('maket',f(x,su,halic(x)+s*.082),f(x,su+.039,halic(x)+s*.082),.009);
  }
  const [x,z]=anitlar[0];
  w.cubuk('maket',f(x,yukseklik(x,z)-.012,z),f(x,1.058,z),.045,1,18);
  w.cubuk('maket',f(x,1.017,z),f(x,1.032,z),.056,1,18);
  w.ekle('maket',new THREE.ConeGeometry(.044,.111,16),f(x,1.109,z),V(1,1,1),new THREE.Quaternion(),.57);
  for(const [x,z] of anitlar.slice(1)) {
    const y=yukseklik(x,z);
    w.kutu('maket',f(x,y+.022,z),.12,.082,.114);
    w.kure('maket',f(x,y+.065,z),.054,1,.048);
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const u=x+i*.064,v=z+j*.063;
      w.cubuk('maket',f(u,y-.019,v),f(u,y+.141,v),.005,1,6);
      w.ekle('maket',new THREE.ConeGeometry(.006,.027,6),f(u,y+.154,v),V(1,1,1),new THREE.Quaternion(),.6);
    }
  }
}

function bank(w,x,z,r,a,y,aciklik) {
  const p=(u,d,h)=>kutup(u,d,y+h).add(V(x,0,z));
  for(let i=0;i<24;i++) {
    const l=a+aciklik*(i/24-.5),b=l+aciklik/24;
    const profil=[[0,.398],[.007,.39],[.433,.39],[.44,.398],[.44,.462],
      [.432,.47],[.008,.47],[0,.462],[0,.398]];
    const u=l*(r+.22),v=b*(r+.22);
    for(let j=0;j<8;j++){
      const [d,h]=profil[j],[D,H]=profil[j+1];
      const t=d+h,T=D+H;
      w.yuz('mese',p(l,r+d,h),p(b,r+d,h),p(b,r+D,H),p(l,r+D,H),
        1,[u,t,v,t,v,T,u,T]);
    }
    for(const aci of i===0?[l]:i===23?[b]:[]){
      for(let j=0;j<8;j++){
        const [d,h]=profil[j],[D,H]=profil[j+1];
        const orta=p(aci,r+.22,.43);
        w.yuz('mese',orta,p(aci,r+d,h),p(aci,r+D,H),orta,.84);
      }
    }
    if(i%12===0 || i===23) w.kutu('mese',p(i===23?b:l,r+.22,.23),.068,.46,.447,i===23?b:l);
  }
}

function durbun(w,a,y) {
  const p=(d,h,x=0)=>yerel(a,d,y+h,x);
  w.kutu('paslanmaz',p(5.92,.027),.34,.054,.36,a);
  w.cubuk('paslanmaz',p(5.92,.05),p(5.92,1.34),.057,1,18);
  w.cubuk('paslanmaz',p(5.92,1.26),p(5.92,1.41),.085);
  for(const s of [-1,1]) {
    w.cubuk('paslanmaz',p(5.66,1.43,s*.048),p(6.29,1.39,s*.048),.057,1,16);
    w.cubuk('celik',p(5.58,1.43,s*.048),p(5.68,1.43,s*.048),.039);
  }
}

function kursu(w,x,z,a,y) {
  const f=(d,h)=>yerel(a,d,y+h).add(V(x,0,z));
  w.kutu('celik',f(0,.021),.48,.042,.48,a);
  w.kutu('celik',f(0,.48),.255,.92,.156,a);
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.72,a,0,'YXZ'));
  const g=new THREE.BoxGeometry();
  w.ekle('celik',g,f(0,1.044),V(.514,.343,.058),q);
  w.ekle('ekran',g,f(.026,1.068),V(.442,.273,.012),q);
}

function tavanKur(w,o,y,tavan) {
  const ust=y>0,q=o.kova, h=tavan-.29;
  const kaynaklar=raylar(o,ust);
  const bosluk=p=>!ust && Math.hypot(p.x-q.x,p.z-q.z)<q.dis+.15;
  for(let j=0;j<16;j++) {
    const a=(j+.5)*pi/8;
    let son=5.62;
    if(!ust) for(let r=.4;r<5.64;r+=.12) if(bosluk(kutup(a,r,0))) {son=r;break;}
    w.kutu('siva',kutup(a,son/2,tavan-.121),.139,.25,son,a,.94);
    for(const {r} of kaynaklar.filter(l=>l.a===a)) {
      const p=kutup(a,r,h),b=kutup(a+pi/8,r,h);
      w.cubuk('celik',p,b,.023);
      w.cubuk('celik',p,p.clone().setY(tavan),.012);
      const f=kutup(a,r,h-.089),dir=kutup(a,r>3?.09:-.068,-.134);
      w.cubuk('celik',p,f,.019);
      w.cubuk('siva',f,f.clone().add(dir),.061,1,12);
      w.cubuk('isik',f.clone().add(dir),f.clone().addScaledVector(dir,1.04),.051,w.film?[10,7.14,4.1]:[3.2,2.48,1.63]);
    }
    const d=ust?o.kapi:o.pencere;
    const aci=pi/16-Math.asin(d.dar/o.ic);
    w.don('mese',[[o.ic-.03,y],[o.ic-.03,y+.115],[o.ic,y+.115]],1,5,a-aci,a+aci);
  }
}

export function dose(w,o) {
  const m=o.maket;
  doseme(w,o);
  merdiven(w,o);
  maket(w,m);
  for(const b of o.banklar) bank(w,...b);
  for(const k of o.kursuler) kursu(w,...k);
  for(const y of [0,o.kat]) {
    tavanKur(w,o,y,y?o.tavan:o.kat-.36);
    for(const j of [2,5,7,10,13,15]) durbun(w,j*pi/8,y||o.pencere.alt);
    for(const j of [1,4,8,11,14]) {
      const a=(j+.5)*pi/8;
      w.kutu('celik',kutup(a,5.54,y+1.56),.516,1.19,.056,a);
      w.kutu('ekran',kutup(a,5.506,y+1.56),.463,1.127,.018,a);
    }
  }
}
