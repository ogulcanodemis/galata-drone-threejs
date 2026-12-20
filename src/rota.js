import * as THREE from 'three';
import {V,kutup} from '../kitaplik/galata-kulesi/atolye.js';

export const sure=32;
export const zaman=t=>((t%sure)+sure)%sure;
const {smoothstep:gecis,lerp,clamp}=THREE.MathUtils;

// Zaman aralıklarını koruyan periyodik kübik Hermite eğrisi.
// Teğet uzunluğunda iki komşu hızın harmonik ortalamasını kullan.
function kapali(anahtarlar) {
  const n=anahtarlar.length;
  const noktalar=anahtarlar.map(([t,p],i)=>{
    const [once,a]=anahtarlar[(i+n-1)%n],[sonra,b]=anahtarlar[(i+1)%n];
    const sol=p.clone().sub(a).divideScalar(zaman(t-once));
    const sag=b.clone().sub(p).divideScalar(zaman(sonra-t));
    const hiz=2*sol.length()*sag.length()/(sol.length()+sag.length());
    const v=sol.normalize().add(sag.normalize()).multiplyScalar(hiz*.5);
    return {t,p,v:anahtarlar[i][2]??v};
  });
  return (T,c=V())=>{
    const t=zaman(T);
    let i=0;
    while(i+1<n && noktalar[i+1].t<=t) i++;
    const a=noktalar[i],b=noktalar[(i+1)%n];
    const d=zaman(b.t-a.t),u=(t-a.t)/d,k=u*u;
    return c.copy(a.p).multiplyScalar(1-3*k+2*k*u)
      .addScaledVector(a.v,d*u*(1-u)*(1-u)).addScaledVector(b.p,3*k-2*k*u)
      .addScaledVector(b.v,d*k*(u-1));
  };
}

export function rotaKur(o) {
  const {pencere:p,maket:m,kova:q,kapi:k,kat,balkon}=o;
  const eksen=(kap,r,y=kap.y)=>kutup(kap.a,r,y);
  const cevre=(a,y,r=m.r+1.34)=>kutup(a,r,y).add(V(m.x,0,m.z));
  const goz=(x,y,z)=>V(q.x+x,y,q.z+z);
  const eski=kapali([
    [0,V(-114,-10,41)],[1.8,V(-84,-13,83)],[3.9,V(-52,-11,87)],
    [6,V(-33,-6.7,64)],[7.2,V(-23,-5.1,48)],
    [8,kutup(p.a-.43,37.5,-3.8)],[8.95,V(-5.8,-.63,23.5)],
    [9.72,eksen(p,p.dis+5.4,p.y-.57)],[10.07,eksen(p,p.dis+1.82,p.y-.08)],
    [10.35,eksen(p,p.dis)],[10.75,eksen(p,(p.ic+p.dis)/2)],[11.12,eksen(p,p.ic)],
    [11.65,cevre(-.13,1.83,3.89)],[12.16,cevre(.32,1.75)],
    [12.84,cevre(.96,1.64)],[13.46,cevre(1.58,1.63)],
    [14.1,cevre(2.21,1.73)],[14.77,cevre(Math.PI-.13,1.98)],
    [15.22,cevre(3.18,2.07,2.18)],[15.91,V(m.x,1.69,m.z)],
    [16.51,V(m.x-1.78,1.99,m.z+.59)],[17.06,goz(1.13,2.19,.47)],
    [17.62,goz(.21,2.66,.38)],[18.33,goz(-.4,3.88,-.02)],
    [19.26,goz(-.23,5.57,-.46)],[19.65,goz(.02,kat,-.38)],
    [20.32,goz(.39,kat+1.23,-.3)],[20.93,goz(.76,kat+1.82,-1.32)],
    [21.51,goz(1.42,kat+1.88,-2.65)],[22.39,V(-.46,kat+1.74,-4.14)],
    [23.14,eksen(k,k.ic)],[23.43,eksen(k,(k.ic+k.dis)/2)],
    [23.68,eksen(k,k.dis)],[24.23,V(.88,kat+2.11,-balkon)],
    [24.78,eksen(k,balkon+5.37,kat+3.38)],[25.6,V(-1.17,9.2,-34)],
    [26.85,V(-12.73,5,-67)],[28.26,V(-55,.2,-90)],[30.08,V(-114,-6,-45)],
    [31.03,V(-122,-8,-3)]
  ]);
  // Batı çıkmazı. Uç teğetleri iç turla ve döngüyle ortak.
  const hiz=t=>eski(t+.00001).sub(eski(t-.00001)).multiplyScalar(50000);
  const dis=kapali([
    [0,V(50,-35.05,0),V(-5,0,0)],
    [5.55,V(22.25,-35.05,0),V(-5,0,0)],
    [8,eski(8),hiz(8)],[26,eski(26),hiz(26)],
    [27,V(1,7,-74)],[28.3,V(37,4,-64)],[29.45,V(56,-2,-32)],
    [30.28,V(56,-10,-4)],[30.94,V(55.3,-26,0),V(-5,-23,0)],
    [31.42,V(52.9,-35.05,0),V(-5,0,0)]
  ]);
  // Açıyı sarma olmadan izle. Son teğeti hedef karenin hızından dönüştür.
  const P=eski(8),H=hiz(8),R=Math.hypot(P.x,P.z);
  const yay=kapali([
    [5.55,V(0,22.25,-35.05),V(0,-5,0)],
    [5.95,V(.48,18,-35.05),V(2.18,-7,0)],
    [6.35,V(1.36,16.6,-35.05),V(2.2,0,0)],
    [7.16,V(Math.PI,16.6,-34.35),V(2.2,0,5)],
    [7.65,V(4.07,29,-10),V(1.48,44,45)],
    [8,V(2*Math.PI-Math.atan2(P.z,P.x),R,P.y),
      V((P.z*H.x-P.x*H.z)/(R*R),(P.x*H.x+P.z*H.z)/R,H.y)]
  ]);
  function konum(T,v=V()){
    const t=zaman(T);
    if(t>=8&&t<=26) return eski(t,v);
    if(t<=5.55||t>=8) return dis(t,v);
    const {x:f,y:r,z:h}=yay(t);
    return v.set(r*Math.cos(f),h,-r*Math.sin(f));
  }
  const a=V(),b=V(),c=V(),yon=V(),hedef=V(),sag=V(),bak=V();
  function yonet(kamera,T) {
    const t=zaman(T), oran=kamera.aspect;
    const yer=konum(t,kamera.position);
    const yakin=gecis(t,7.35,8)*(1-gecis(t,8,9.98));
    const ic=gecis(t,9.42,11.21)*(1-gecis(t,23.58,25.15));
    const sokak=gecis(t<16?t+32:t,30,31.9)*(1-gecis(t<16?t:t-32,7.49,7.99));
    const meydan=gecis(t,5.14,5.91)*(1-gecis(t,7.42,7.99));
    const genel=gecis(t<16?t+32:t,30.7,31.96)*(1-gecis(t<16?t:t-32,.35,3.9));
    const mm=lerp(25.5,20.25,ic)+24.5*yakin-7.45*sokak-4.7*meydan-8.85*genel;
    // Yatay FPV görüşünü dikeyde kırp, yakın planda fotoğrafın düşey açısını koru.
    const film=lerp(lerp(19.6875,29,1-gecis(oran,.56,1.78)),19.6875,yakin);
    kamera.fov=THREE.MathUtils.radToDeg(2*Math.atan(film/(2*mm)));
    kamera.updateProjectionMatrix();
    const dt=lerp(.82,.79,ic);
    const izle=t>=7.6&&t<27.1?eski:konum;
    izle(t-dt*.44,a); izle(t+.14,b); izle(t+dt,c);
    yon.copy(c).sub(a);
    yon.y=clamp(yon.y,-.58*Math.hypot(yon.x,yon.z),.6*Math.hypot(yon.x,yon.z));
    yon.normalize();
    const disBak=gecis(t<16?t+32:t,28.55,30.55)*(1-gecis(t<16?t:t-32,8.66,10.31));
    if(disBak>0) {
      const yukseklik=lerp(lerp(1.7,kat+.84,yakin),yer.y+.137*Math.hypot(yer.x,yer.z),sokak);
      hedef.set(0,yukseklik,0).sub(yer);
      sag.set(-hedef.z,0,hedef.x).normalize();
      // Sağ silueti 16:9'da %66, dikeyde %90 civarına taşı.
      const kayma=lerp(5.95,5.1,gecis(oran,.56,1.78))*yakin;
      hedef.addScaledVector(sag,kayma+meydan*8);
      hedef.y+=3.03*yakin;
      yon.lerp(hedef.normalize(),disBak).normalize();
    }
    // Turun dış yayında sergiyi kadrajda tut, maketin üzerinden geçerken
    // hedefi merdivene devret. Düşey tırmanışta bakışı çıkışa çevir.
    const sergi=gecis(t,11.14,12.26)*(1-gecis(t,14.62,15.71));
    if(sergi>0) {
      hedef.set(m.x,.63,m.z).sub(yer).normalize();
      yon.lerp(hedef,sergi*.64).normalize();
    }
    // Alçak geçişte kadrajı kabartmaya indir, başı merdivenin girişinde kaldır.
    yon.y-=.27*gecis(t,15.11,15.9)*(1-gecis(t,15.9,16.76));
    // Kovanın ağzında geriye bak. Neredeyse zıt iki vektörü doğrudan
    // karıştırmak yerine sol omuz üzerinden kesintisiz bir açı çiz.
    const tirman=gecis(t,16.04,18.36)*(1-gecis(t,18.94,21.32));
    if(tirman>0) {
      const eski=t<18.36 ? -Math.PI+Math.atan2(-yon.z,-yon.x) : Math.atan2(yon.z,yon.x);
      // İlk basamaklar sol altta, maket sağda. Yükselirken maketi ortala.
      const u=gecis(t,17.72,19.18);
      const hedefAci=Math.atan2(m.z-yer.z,m.x-yer.x)+lerp(-.58,.065,u);
      const yatay=lerp(eski,hedefAci,tirman);
      const asagi=Math.atan2(.92-yer.y,Math.hypot(m.x-yer.x,m.z-yer.z))-.257*(1-u);
      const egim=lerp(Math.atan2(yon.y,Math.hypot(yon.x,yon.z)),asagi,tirman);
      yon.set(Math.cos(yatay)*Math.cos(egim),Math.sin(egim),Math.sin(yatay)*Math.cos(egim));
    }
    // Merdivende yukarı bakışı yumuşat, çıkışta suyu alt üçte bire al.
    const esik=gecis(t,22.93,23.74)*(1-gecis(t,24.03,24.91));
    yon.y=lerp(yon.y,-.137,esik);
    const manzara=gecis(t,23.87,25.06)*(1-gecis(t,26.67,28.65));
    yon.y=lerp(yon.y,-.239,manzara);
    if(t>26&&t<30.7){
      const a=gecis(t,26,27.1),b=gecis(t,27.1,30.7);
      const hedefAci=3.12-4.69*b;
      const eskiAci=Math.atan2(yon.x,yon.z);
      const don=lerp(eskiAci<0?eskiAci+2*Math.PI:eskiAci,hedefAci,a);
      const egim=lerp(Math.atan2(yon.y,Math.hypot(yon.x,yon.z)),-.24,a*(1-gecis(t,29.2,30.7)));
      const pay=gecis(t,30.15,30.7);
      const aci=lerp(don,eskiAci,pay);
      yon.set(Math.sin(aci)*Math.cos(egim),Math.sin(egim),Math.cos(aci)*Math.cos(egim));
    }
    kamera.lookAt(bak.copy(yer).add(yon));
    const giris=b.sub(a).normalize(), cikis=c.sub(izle(t+.14,a)).normalize();
    const donus=giris.z*cikis.x-giris.x*cikis.z;
    const roll=clamp(donus*.42,-.18,.18)*(1-yakin*.94);
    const tura=t<16?t+32:t;
    const agirlik=gecis(tura,26,27)*(1-gecis(tura,39.65,40));
    kamera.rotateZ(lerp(roll,.009*Math.sin(t*Math.PI/2)+.014*Math.sin(t*Math.PI/4),agirlik));
    return lerp(.97,1.24,ic);
  }
  return {konum,yonet};
}

// Geometriye dokunmadan çekim saatini yeniden parametrele.
// w=(dt/dT)^2 için |ivme| <= |p''| w + |p'| |dw/dt| / 2.
// Her aralıkta w doğrusal, dolayısıyla t(T) sabit ivmeli ve C1.
export function fizikSaati(rota){
  const dt=.001,n=Math.round(sure/dt),sinir=11.65;
  const v=new Float64Array(n),a=new Float64Array(n),w=new Float64Array(n).fill(1);
  const an=i=>i*dt-.2; // Fren payı için aynı düz sokağın bir metre gerisi.
  let p=rota.konum(an(-1)),q=rota.konum(an(0));
  for(let i=0;i<n;i++){
    const r=rota.konum(an(i+1));
    v[i]=p.distanceTo(r)/(2*dt);
    a[i]=p.add(r).addScaledVector(q,-2).length()/(dt*dt);
    p=q;q=r;
  }
  const V=new Float64Array(n),A=new Float64Array(n);
  for(let i=0;i<n;i++){
    for(let j=-2;j<=3;j++){
      const k=(i+j+n)%n;
      V[i]=Math.max(V[i],v[k]);A[i]=Math.max(A[i],a[k]);
    }
    // Meydanda ayrıntılar için daha düşük seyir hızı.
    const t=an(i),tavan=t>5.55&&t<7.17?11.42:21.9;
    const j=(i+1)%n,limit=Math.min((tavan/V[i])**2,sinir/A[i]);
    w[i]=Math.min(w[i],limit);w[j]=Math.min(w[j],limit);
  }
  for(let k=0;k<2;k++) for(const yon of [1,-1]) for(let j=0;j<n;j++){
    const i=yon===1?j:n-j-1,b=(i+1)%n;
    const [bas,son]=yon===1?[i,b]:[b,i];
    const h=V[i]/(2*dt);
    w[son]=Math.min(w[son],(sinir+h*w[bas])/(h+A[i]));
  }
  const T=new Float64Array(n+1);
  for(let i=0;i<n;i++) T[i+1]=T[i]+2*dt/(Math.sqrt(w[i])+Math.sqrt(w[(i+1)%n]));
  function oku(t){
    const x=((t%T[n])+T[n])%T[n];
    let i=0,j=n;
    while(j-i>1){
      const k=(i+j)>>1;
      if(T[k]<=x)i=k;else j=k;
    }
    const d=x-T[i];
    return zaman(an(i)+Math.sqrt(w[i])*d+(w[j%n]-w[i])*d*d/(4*dt));
  }
  return {oku,sure:T[n],hedef:T[8200],konum:t=>rota.konum(oku(t))};
}
