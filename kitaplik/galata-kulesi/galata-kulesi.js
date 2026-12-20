import * as THREE from 'three';
import {atolye, V, kutup, yerel, pi, tur} from './atolye.js';
import {malzemeKur} from './malzeme.js';
import {dose} from './ic.js';
import {ziyaretciler,sacak,ferforje} from './balkon.js';
import {govdeKur,siralar,nisKosesi} from './tas.js';

function plan() {
  const kat=6.12,tavan=kat+3.74,balkon=9.17,govde=8.55,ic=5.6;
  const pencere={a:0,dis:govde,ic,cerceve:7.31,alt:.28,yay:3.19,r:1.35,dar:.83,ust:2.65};
  const kapi={a:pi,dis:7.13,ic,cerceve:7.02,alt:kat,yay:kat+2.06,r:.89,dar:.86,ust:kat+2.06};
  for(const p of [pencere,kapi]) p.y=(p.alt+p.ust+p.dar)/2;
  const maket={x:1.08,z:.12,r:2.02,cam:1.39};
  const kova={x:-2.99,z:.26,dis:2.02,goz:1.12};
  // Yerleşim hem mobilyaları hem de parke üzerindeki temas gölgelerini besler.
  const banklar=[
    ...[.04,1.64,3.13].map(a=>[maket.x,maket.z,2.48,a,0,.71]),
    ...[-.43,1.2,2.34,3.77].map(a=>[0,0,4.23,a,kat,.62])
  ];
  const kursuler=[[maket.x-.97,maket.z+2.08,-.37,0],[maket.x+1.99,maket.z-1.18,2.14,0],[2.88,-3.14,-.6,kat]];
  return {kat,tavan,balkon,govde,ic,pencere,kapi,maket,kova,banklar,kursuler,taban:-38};
}

// Kemerin yatay koordinatı metre. İçte ve dışta aynı net geçiş genişliği.
const yayNokta=(a,d,x,y)=>kutup(a+Math.asin(x/d),d,y);
const yay=(p,t,h=0)=>[-(p.r+h)*Math.cos(t),p.yay+(p.r+h)*Math.sin(t)];

function duvar(w,ad,p,a,d,taban,ust,ofset,ton=1) {
  const f=(x,y)=>yayNokta(a,d,x,y);
  const kenar=d*Math.sin(pi/16);
  const u=x=>ofset+d*Math.asin(x/d);
  function parca(x,X,y,Y,h) {
    w.yuz(ad,f(x,y),f(X,Y),f(X,h),f(x,h),ton,[u(x),y,u(X),Y,u(X),h,u(x),h]);
  }
  for(const s of [-1,1]) {
    const x=s*p.r,X=s*kenar;
    for(let i=0;i<4;i++) parca(x+(X-x)*i/4,x+(X-x)*(i+1)/4,taban,taban,ust);
  }
  for(let i=0;i<24;i++) {
    const [x,y]=yay(p,i*pi/24),[X,Y]=yay(p,(i+1)*pi/24);
    parca(x,X,y,Y,ust);
    if(p.alt>taban) parca(x,X,taban,taban,p.alt);
  }
}

function tunel(w,p,a,d,D,ic) {
  const f=(r,x,y)=>yayNokta(a,r,x,y);
  for(const s of [-1,1]) {
    const x=s*p.r;
    w.yuz(ic?'siva':'tas',f(d,x,p.alt),f(D,x,p.alt),f(D,x,p.yay),f(d,x,p.yay),ic?.94:.79,
      [d,p.alt,D,p.alt,D,p.yay,d,p.yay]);
  }
  for(let i=0;i<24;i++) {
    const l=i*pi/24,b=(i+1)*pi/24;
    const [x,y]=yay(p,l),[X,Y]=yay(p,b);
    w.yuz(ic?'siva':'tugla',f(d,x,y),f(d,X,Y),f(D,X,Y),f(D,x,y),ic?.93:.8,
      [0,l*p.r,0,b*p.r,D-d,b*p.r,D-d,l*p.r]);
    if(p.alt<1) w.yuz(ic?'kesme':'tas',f(d,x,p.alt),f(d,X,p.alt),f(D,X,p.alt),f(D,x,p.alt));
  }
}

function silme(w,p,a,d,t,ad,derinlik) {
  for(let i=0;i<19;i++) {
    const l=pi*i/19,b=pi*(i+1)/19;
    const v=(u,h,z)=>yayNokta(a,z,...yay(p,u,h));
    const tas=ad==='kesme', kilit=tas && i===9;
    const h=kilit?t*1.32:t,z=d+derinlik*(kilit?1.38:1);
    const k=kilit?1.14:1+.105*Math.sin(i*4.8+a*11);
    const pay=tas?.008/p.r:0;
    w.yuz(ad,v(l+pay,0,z),v(b-pay,0,z),v(b-pay,h,z),v(l+pay,h,z),k);
    // Her taşın iki pahı arasındaki gömülü harç çizgisi.
    if(tas) for(const [u,U] of [[l,l+pay],[b,b-pay]])
      w.yuz(ad,v(u,0,z-.012),v(U,0,z),v(U,h,z),v(u,h,z-.012),.5*k);
    for(const e of [0,h]) w.yuz(ad,v(l,e,d),v(b,e,d),v(b,e,z),v(l,e,z),k*.81);
    const yan=z-(tas?.012:0);
    for(const u of [l,b]) w.yuz(ad,v(u,0,d),v(u,h,d),v(u,h,yan),v(u,0,yan),k*.85);
  }
}

function cephe(w,p,ust,taban) {
  const altKat=taban===0, d=p.cerceve;
  const nis={r:p.dar,yay:p.ust,alt:p.alt};
  for(let j=0;j<16;j++) {
    const a=p.a+j*pi/8,b=a+pi/16;
    // Filmde bu yüzey bloklar arasındaki harç yatağıdır.
    duvar(w,'tas',p,a,p.dis,taban,ust,j*pi*p.dis/8,w.film?.32:1);
    const pah=w.film?.043:0;
    if(w.film) {
      siralar(w,p,a,taban,ust,j);
      nisKosesi(w,nis,a,p.ic,pah);
    }
    duvar(w,'siva',{...nis,r:nis.r+pah},a,p.ic,taban,ust,j*pi*p.ic/8);
    tunel(w,nis,a,p.ic+pah,d,true);
    tunel(w,p,a,d,p.dis,!altKat);
    silme(w,p,a,p.dis-.012,altKat?.205:.123,'kesme',.121);
    const f=(x,y)=>yayNokta(a,d,x,y);
    // Alınlık iki eşmerkezli profil arasını kapatır.
    for(let i=0;i<24;i++) {
      const l=pi*i/24,u=pi*(i+1)/24;
      w.yuz('tas',f(...yay(nis,l)),f(...yay(nis,u)),f(...yay(p,u)),f(...yay(p,l)),.75);
    }
    for(const s of [-1,1]) {
      w.yuz('tas',f(s*nis.r,p.alt),f(s*p.r,p.alt),f(s*p.r,p.yay),f(s*nis.r,nis.yay),.74);
      w.kutu('demir',f(s*(nis.r-.038),(p.alt+p.ust)/2),.083,p.ust-p.alt,.11,a);
    }
    silme(w,{...nis,r:nis.r-.069},a,d-.066,.077,'demir',.112);
    if(altKat) {
      for(const [h,t,s] of [[0,.18,1.03],[-.14,.109,.82]])
        w.kutu('kesme',kutup(b,p.dis,p.yay+h),s,t,.39,b);
    } else {
      w.kutu('kesme',kutup(b,p.dis+.04,taban+1.73),.32,3.45,.21,b);
      for(const [y,s] of [[.11,.52],[.25,.39],[3.32,.44],[3.45,.57]])
        w.kutu('kesme',kutup(b,p.dis+.07,taban+y),s,.14,.31,b);
    }
    if(j===0) {
      // Açık çift kanatlar tünelin iki yanında.
      for(const s of [-1,1]) {
        const u=s*(nis.r-.054),v=(z,y)=>yerel(a,z,y,u);
        const h=p.ust-.04;
        for(const y of [p.alt+.034,h])
          w.cubuk('demir',v(d-.8,y),v(d-.05,y),.029);
        w.cubuk('demir',v(d-.8,p.alt),v(d-.8,h),.033);
        w.yuz('cam',v(d-.8,p.alt),v(d-.05,p.alt),v(d-.05,h),v(d-.8,h));
      }
      continue;
    }
    for(let i=0;i<24;i++) {
      const u=pi*i/24,v=pi*(i+1)/24;
      const [x,y]=yay(nis,u),[X,Y]=yay(nis,v);
      w.yuz('pencere',f(x,p.alt),f(X,p.alt),f(X,Y),f(x,y));
      const g=(t,r)=>f(-r*Math.cos(t),p.ust+r*.74*Math.sin(t));
      w.cubuk('demir',g(u,.314),g(v,.314),.016,1,5);
      if(i>0 && i%4===0) w.cubuk('demir',g(u,.314),f(x,y),.019);
    }
    for(const y of [p.ust,p.alt+.05]) w.kutu('demir',f(0,y),2*nis.r,.102,.124,a);
  }
}

function balkonKur(w,o) {
  const y=o.kat,r=o.balkon;
  const profil=[[8.5,-1.22],[8.64,-1.17],[8.65,-1.08],[8.79,-1.04],[8.81,-.93],
    [8.96,-.79],[9.15,-.67],[9.24,-.59],[9.29,-.45],[9.29,-.31],[9.38,-.26],[9.38,-.065],[8.54,-.065]];
  w.don('kesme',profil.map(([d,h])=>[d,y+h]));
  w.don('demir',[[9.37,y-.17],[9.41,y-.15],[9.41,y-.096],[9.37,y-.08]]);
  for(let i=0;i<96;i++) {
    const a=tur*i/96;
    w.don('kesme',[[8.71,y-1.02],[8.97,y-.91],[9.08,y-.76],[9.26,y-.64],[9.31,y-.43],
      [9.28,y-.38]],.88+.1*Math.sin(7*i),2,a+.001,a+tur/96-.001);
  }
  for(let i=0;i<16;i++) {
    const a=(i+.5)*tur/16;
    w.kutu('demir',kutup(a,8.63,y-1.24),.42,.106,.21,a);
    w.kutu('pirinc',kutup(a,8.74,y-1.23),.31,.029,.052,a);
    if(i%4===0) w.cubuk('demir',kutup(a,8.62,-1),kutup(a,8.62,y-1.24),.021);
  }
  if(w.film) sacak(w,y);
  // Ray doğrultusunda dönen, parçalı ahşap kaplama.
  for(let i=0;i<16;i++) for(let j=0;j<13;j++) {
    const a=(i-.5)*pi/8,b=a+pi/8,d=7.1+j*.177;
    w.don('mese',[[d,y-.04],[d,y+.018],[d+.17,y+.018],[d+.17,y-.04]],
      .73+.12*Math.sin(i*3+j*9),10,a+.00032,b-.00032);
  }
  ferforje(w,y,r);
  for(let i=0;i<20;i++) {
    const a=(i+.04)*tur/20;
    for(const [h,b,s] of [[.13,.26,.46],[.687,.96,.35],[1.16,.092,.407],[1.23,.084,.484],[1.315,.106,.215]])
      w.kutu('kesme',kutup(a,r,y+h),s,b,s,a);
    const merkez=kutup(a,r,y+1.522);
    const kesit=[];
    for(let j=0;j<=26;j++) {
      const t=pi*j/26;
      kesit.push(new THREE.Vector2(.182*Math.sin(t)*(j===7||j===19?.919:1),-.182*Math.cos(t)));
    }
    w.ekle('kesme',new THREE.LatheGeometry(kesit,18),merkez,V(1,1,1),new THREE.Quaternion());
  }
  for(let i=0;i<60;i++) {
    const a=i*tur/60;
    const v=(u,t)=>kutup(u,r+.235*(1-Math.cos(t*pi*.5)),y+1.278+.206*Math.sin(t*pi*.5));
    for(let j=0;j<8;j++) {
      const l=j/8,h=(j+1)/8;
      w.cubuk('demir',v(a,l),v(a,h),.011,.88,6);
      for(let k=0;k<3;k++) {
        const b=a+k*tur/180,c=b+tur/180;
        w.yuz('ag',v(b,l),v(c,l),v(c,h),v(b,h),1,[b*r,l*.31,c*r,l*.31,c*r,h*.31,b*r,h*.31]);
      }
    }
  }
}

function catiKur(w,o) {
  const y=o.tavan;
  w.don('kesme',[[7.09,-.37],[7.29,-.34],[7.34,-.22],[7.46,-.18],[7.55,-.08],
    [7.77,-.04],[7.79,.06],[7.92,.11],[7.92,.18],[6.01,.18]].map(([r,h])=>[r,h+y]));
  w.don('kursun',[[7.91,y+.06],[8,y+.09],[8,y+.225],[7.92,y+.26],[6.02,y+.26]]);
  const n=64,r=6.06,h=18.65;
  const rayon=t=>r*(1-t)+.086+.23*Math.exp(-13*t);
  const v=(a,t,dr=0)=>kutup(a,rayon(t)+dr,y+.24+h*t);
  for(let j=0;j<n;j++) {
    const a=tur*j/n,b=tur*(j+1)/n;
    for(let i=0;i<22;i++) {
      const l=i/22,u=(i+1)/22;
      const ton=.89+.145*Math.cos(j*32+i*.47);
      const parca=w.film?4:1;
      const sac=(x,z)=>{
        const bombe=Math.sin(x*pi)*Math.sin(z*pi);
        const ezik=.024*Math.sin(19.16*j+7.27*i+2*x+z)-.013*Math.sin(6*z);
        return v(a+(b-a)*x,l+(u-l)*z,bombe*ezik);
      };
      for(let q=0;q<parca;q++) for(let m=0;m<parca;m++){
        const x=q/parca,X=(q+1)/parca,z=m/parca,Z=(m+1)/parca;
        w.yuz('kursun',sac(x,z),sac(X,z),sac(X,Z),sac(x,Z),ton,
          [[x,z],[X,z],[X,Z],[x,Z]].flatMap(([s,t])=>[(j+s)*.63,(i+t)*.85]));
      }
      if(w.film){
        w.yuz('kursun',v(a,l,.001),v(b,l,.001),v(b,l+.00055,.022),v(a,l+.00055,.022),.42);
        w.yuz('kursun',v(a,l+.00055,.022),v(b,l+.00055,.022),v(b,l+.002,.002),v(a,l+.002,.002),.73);
      } else w.yuz('kursun',v(a,l,.013),v(b,l,.013),v(b,l+.001,.013),v(a,l+.001,.013),.36);
      // Geniş yüzlü kurşun bindirme, iki yanda gölgeli kıvrım.
      const e=.029/Math.max(.53,rayon(l));
      w.yuz('kursun',v(a-e,l,.007),v(a,l,.053),v(a,u,.053),v(a-e,u,.007),.39);
      w.yuz('kursun',v(a,l,.053),v(a+e,l,.007),v(a+e,u,.007),v(a,u,.053),.24);
    }
    if(j%4===2) {
      w.cubuk('demir',kutup(a,7.89,y+.1),kutup(a,7.29,y-.39),.054);
      w.cubuk('demir',kutup(a,7.29,y-.39),kutup(a,7.29,o.kat),.05);
    }
    if(j%16===5) {
      const z=rayon(.34);
      w.kutu('kursun',kutup(a,z,y+6.8),.92,1.61,1.14,a);
      w.kutu('demir',kutup(a,z+.58,y+6.8),.69,1.32,.04,a);
      w.kutu('kursun',kutup(a,z,y+7.64),1.16,.13,1.42,a);
    }
  }
  const tepe=y+h+.24;
  w.cubuk('altin',V(0,tepe-.18,0),V(0,tepe+3.57,0),.066);
  for(const [h,r] of [[0,.154],[.45,.326],[.92,.135],[1.32,.168],[2.33,.081]])
    w.kure('altin',V(0,tepe+h,0),r,1,r*(h===1.32?2.1:1));
  w.don('siva',[[0,y],[7.16,y],[7.16,y+.19],[0,y+.19]]);
}

export function kur(secenekler={}) {
  const grup=new THREE.Group(),o=plan();
  grup.name='Galata';
  grup.olculer=grup.userData.olculer=o;
  const m=malzemeKur(secenekler,o);
  const w=atolye(grup,m,!!secenekler.takim);
  if(w.film) govdeKur(w,o.taban);
  else w.don('tas',[[8.71,o.taban],[8.24,-28],[8.12,-1.21],[8.55,-.45],[8.55,0]]);
  for(const [y,r] of [[-34,8.53],[-21,8.23],[-2,8.15]])
    w.don('kesme',[[r-.08,y],[r+.12,y+.09],[r+.12,y+.21],[r-.08,y+.32]]);
  w.don('kesme',[[8.09,-1.35],[8.37,-1.24],[8.41,-1.05],[8.6,-.91],[8.73,-.65],
    [8.91,-.52],[8.91,-.32],[8.69,-.22],[8.69,-.09],[8.54,-.04]]);
  for(const [y,n,r] of [[-26,8,8.23],[-17,8,8.19],[-9.11,8,8.16],[-4.28,16,8.14]]) {
    for(let j=0;j<n;j++) {
      const a=tur*j/n,u=n===16?.32:.55,h=n===16?1.14:1.92;
      w.kutu('demir',kutup(a,r,y),u*2,h,.116,a);
      w.kutu('kesme',kutup(a,r,y-h/2),u*2+.25,.115,.37,a);
      silme(w,{yay:y+h/2,r:u},a,r-.07,.109,'kesme',.152);
      for(let i=0;i<12;i++) {
        const f=t=>yayNokta(a,r+.057,-u*Math.cos(t),y+h/2+u*Math.sin(t));
        const c=kutup(a,r+.057,y+h/2);
        w.yuz('demir',c,f(i*pi/12),f((i+1)*pi/12),c);
      }
    }
  }
  cephe(w,o.pencere,o.kat-.36,0);
  cephe(w,o.kapi,o.tavan,o.kat);
  balkonKur(w,o);
  if(!secenekler.masa) ziyaretciler(w,o);
  dose(w,o);
  w.bitir();
  const cati=new THREE.Group();
  cati.name='Külah';
  const c=atolye(cati,m,w.film);
  catiKur(c,o);
  c.bitir();
  grup.add(cati);
  return grup;
}
