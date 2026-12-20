import {pi,kutup} from './atolye.js';

import {tohumlu} from '../../motor.js';

// Kemerlerin arasındaki duvarı tek parça ör. Alt ve üst sıra sınırı
// aynı dalgayı paylaşır. Derzler daireyi baştan sona izleyen çizgiler olmaz.
export function siralar(w,p,a,taban,ust,j){
  const r=p.dis,boy=pi*r/16,ad='kesme',rast=tohumlu(5701+41*j+(taban?182:0));
  function sinir(h) {
    if(h>=p.yay+p.r) return 0;
    const v=Math.max(0,h-p.yay);
    return r*Math.asin(Math.sqrt(Math.max(0,p.r*p.r-v*v))/r);
  }
  const kesit=[taban];
  let y=taban;
  while(y<ust-.49){
    y+=.178+.235*rast();
    kesit.push(y);
  }
  kesit.push(ust);
  const kot=(i,x)=>kesit[i]+(i===0||i===kesit.length-1?0:
    .019*Math.sin(6.25*x+2.75*i)+.011*Math.sin(12.3*x-4*i));
  const nokta=(x,h,d)=>kutup(a+x/r,r+d,h);
  for(let i=0;i<kesit.length-1;i++){
    const bas=sinir(kesit[i]), acik=sinir(kesit[i+1]);
    for(const [lo,hi] of bas===0?[[-boy,boy]]:[[-boy,-bas],[bas,boy]]){
      let x=lo;
      while(x<hi-.02){
        let X=x+.224+rast()*.556;
        if(X>hi-.153) X=hi;
        const pay=.004+.011*rast(),birlesme=rast()<.095;
        const kalinlik=birlesme?.008:.02+.061*rast()**1.36;
        const ton=birlesme?.73:.7+.45*rast();
        const genis=X-x,basamak=kesit[i+1]-kesit[i];
        // Her köşeden rastgele bir kırıntı kopar. Harç yaması yüzeye yakındır.
        const oy=()=>Math.min(.32,(.009+.071*rast()**2)/Math.min(genis,basamak));
        const hat=[[oy(),0],[1-oy(),0],[1,oy()],[1,1-oy()],[1-oy(),1],[oy(),1],[0,1-oy()],[0,oy()]];
        function bag(u,v,bosluk,d){
          const h=kot(i,x+genis*u)*(1-v)+kot(i+1,x+genis*u)*v+(1-2*v)*bosluk;
          const q=bas===acik?0:bas-sinir(h);
          const U=x-(x===lo&&lo>0?q:0),B=X+(X===hi&&hi<0?q:0);
          return [U+(B-U)*u+(1-2*u)*bosluk,h,d];
        }
        const arka=hat.map(([u,v])=>nokta(...bag(u,v,pay*.33,-.017)));
        const yuz=hat.map(([u,v])=>bag(u,v,pay+.009*rast(),kalinlik+.014*(rast()-.5)));
        const on=yuz.map(t=>nokta(...t)),orta=bag(.5,.5,0,kalinlik+.014*rast());
        const P=nokta(...orta),uv=rast()*7;
        for(let l=0;l<8;l++){
          const b=(l+1)%8;
          w.yuz(ad,P,on[l],on[b],P,ton,[orta,yuz[l],yuz[b],orta].flatMap(([u,v])=>[u+uv,v]));
          w.yuz(ad,arka[l],arka[b],on[b],on[l],ton*(.42+.32*rast()));
        }
        x=X;
      }
    }
  }
}

// Alt gövdenin hafif konik profilinde sıra boyunca yerel çıkıntılar.
export function govdeKur(w,taban){
  const rast=tohumlu(7622),n=137;
  const profil=[[taban,8.71],[-28,8.24],[-1.21,8.12],[-.45,8.55],[0,8.55]];
  let once;
  for(let i=1;i<profil.length;i++){
    const [h,r]=profil[i-1],[H,R]=profil[i],adet=Math.ceil((H-h)/.37);
    for(let k=i===1?0:1;k<=adet;k++){
      const t=k/adet,y=h+(H-h)*t,d=r+(R-r)*t;
      const halka=Array.from({length:n},(_,j)=>kutup(j*2*pi/n,d+.071*(rast()-.46),y));
      if(once) for(let j=0;j<n;j++){
        const b=(j+1)%n,u=52*j/n,U=52*(j+1)/n,z=once[j].y;
        w.yuz('tas',once[j],once[b],halka[b],halka[j],.97,[u,z,U,z,U,y,u,y]);
      }
      once=halka;
    }
  }
}

// Sıva, niş içine 43 mm yarıçaplı çeyrek daireyle döner.
export function nisKosesi(w,p,a,d,b){
  const v=(x,h,r)=>kutup(a+Math.asin(x/r),r,h);
  const kesit=t=>{
    const R=p.r+b*(1-Math.sin(t)),r=d+b*(1-Math.cos(t));
    const k=[v(-R,p.alt,r)];
    for(let i=0;i<=24;i++) k.push(v(-R*Math.cos(i*pi/24),p.yay+R*Math.sin(i*pi/24),r));
    k.push(v(R,p.alt,r));
    return k;
  };
  let once=kesit(0);
  for(let i=1;i<=5;i++){
    const son=kesit(i*pi/10);
    for(let j=1;j<son.length;j++) w.yuz('siva',once[j-1],once[j],son[j],son[j-1],.977);
    once=son;
  }
}
