import * as THREE from 'three';
import {kutup,yerel,pi,tur} from './atolye.js';
import {tohumlu} from '../../motor.js';

// Giriş penceresi önde ve bir alt katta, çıkış kapısı arkada.
// Ayaklar döşemeye, dirsek ve kamera elleri küpeşteye göre yerleştirilir.
export function ziyaretciler(w,o) {
  const konum=[-.98,-.715,-.646,-.38,-.236,-.174,.042,.228,.292];
  const rast=tohumlu(8841);
  const palet=[[.06,.057,.05],[.127,.048,.029],[.045,.054,.069],[.085,.077,.061]];
  for(const [i,a] of konum.entries()){
    const H=1.56+.31*rast(),yon=a+[.5,-.88,.44,1.1,-.14,.52,-.49,.41,-1.06][i];
    const poz=i===2||i===6, egim=i%3===0?.09:.023;
    const taban=kutup(a,8.57+(i%2)*.167,o.kat+.019);
    const f=(x,y,z=0)=>yerel(yon,z+egim*y,y*H,x).add(taban);
    const renk=palet[i%4],koyu=[.027,.025,.021],ten=[.26,.14,.087];
    const kol=(p,q,r,k)=>w.cubuk('kumas',p,q,r,k,10);
    for(const s of [-1,1]){
      const bilek=f(s*.099,.05,s*.054);
      const diz=f(s*.093,.278,.031+s*.045);
      kol(bilek,diz,.07,koyu);
      kol(diz,f(s*.086,.5),.088,koyu);
      kol(f(s*.099,.027,s*.054-.036),f(s*.099,.027,s*.054+.144),.051,koyu);
      const omuz=f(s*.181,.79);
      const dirsek=f(s*.216,poz?.69:.617,poz?.176:.065);
      const el=f(s*(poz?.06:.189),poz?.918:.496,poz?.29:.15);
      kol(omuz,dirsek,.075,renk);kol(dirsek,el,.06,renk);
      w.kure('kumas',dirsek,.072,renk);
      w.kure('kumas',el,.046,ten,.064);
    }
    const kesit=[[i%3===1?.34:.446,.197,.14],[.61,.17,.126],[.757,.218,.145],[.802,.204,.125],[.85,.086,.081]];
    for(let l=1;l<kesit.length;l++){
      const v=(b,j)=>f(Math.cos(b)*kesit[j][1],kesit[j][0],Math.sin(b)*kesit[j][2]);
      for(let j=0;j<14;j++){
        const b=j*tur/14,c=(j+1)*tur/14;
        w.yuz('kumas',v(b,l-1),v(c,l-1),v(c,l),v(b,l),renk);
      }
    }
    kol(f(0,.82),f(0,.91,.022),.069,ten);
    w.kure('kumas',f(0,.925,.04),.104,ten,.131);
    w.kure('kumas',f(0,.958,.013),.114,koyu,.105);
    if(i%3===1) w.kure('kumas',f(0,.88,-.049),.112,koyu,.155);
    if(poz) w.kutu('demir',f(0,.925,.304),.143,.083,.024,yon);
    if(i%4===3) w.kure('kumas',f(0,.688,-.146),.161,koyu,.202);
  }
}

export function sacak(w,y){
  const rast=tohumlu(318);
  // Dışbükey konsollar, pahı kırık kapak ve derin gölgeli damlalık.
  for(let i=0;i<48;i++){
    const a=(i+.5)*tur/48,ton=.64+.34*rast(),b=.44+.187*rast();
    const d=8.98+rast()*.09;
    w.kutu('kesme',kutup(a,d,y-.694),b,.29,.51,a,ton);
    w.kutu('kesme',kutup(a,d+.103,y-.494),b+.122,.171,.453,a,ton*1.12);
    w.kutu('kesme',kutup(a,d-.106,y-.877),b*.74,.14,.32,a,ton*.84);
  }
  w.don('demir',[[9.353,y-.235],[9.408,y-.247],[9.445,y-.212],[9.449,y-.143],[9.471,y-.137]],.79);
  for(let i=0;i<16;i++){
    const a=(i+.5)*pi/8;
    const p=(x,r,h)=>yerel(a,r,y+h,x);
    // Kablodaki sarkma ve bağımsız armatür braketi.
    const tel=t=>kutup(a+t*pi/8,8.653,y-1.183-.103*Math.sin(t*pi));
    for(let j=0;j<14;j++) w.cubuk('demir',tel(j/14),tel((j+1)/14),.012);
    for(const s of [-1,1]) w.cubuk('demir',p(.186*s,8.52,-1.091),p(.186*s,8.83,-1.22),.026);
    w.kutu('demir',p(0,8.797,-1.212),.471,.111,.226,a);
    w.kutu('pirinc',p(0,8.916,-1.22),.392,.049,.014,a,.7);
    if(i%4!==0) continue;
    const dirsek=[p(.38,9.447,-.174),p(.38,9.4,-.357),p(.38,8.716,-1.11),p(.38,8.665,-1.52),p(.38,8.665,-6.84)];
    for(let j=1;j<dirsek.length;j++) w.cubuk('demir',dirsek[j-1],dirsek[j],.048,1,12);
    for(let j=0;j<5;j++) w.kutu('demir',p(.38,8.64,-1.63-j*1.19),.184,.044,.184,a);
  }
}

// Kesintisiz dövme demir, kıvrımlar kübik Bézier eğrisi boyunca incelir.
export function ferforje(w,y,r) {
  for(const [h,d,t] of [[.096,r,.021],[.252,r,.011],[1.226,r,.013],[1.288,r,.021],[1.484,r+.235,.011]]){
    const profil=Array.from({length:11},(_,i)=>[d+t*Math.cos(tur*i/10),y+h+t*.75*Math.sin(tur*i/10)]);
    w.don('demir',profil,.86,240);
  }
  const hat=[[.132,.202],[.177,.178,.187,.297,.115,.294],
    [-.138,.218,.237,.553,.182,.746],[.126,.949,-.028,1.06,.091,1.176],
    [.186,1.256,.276,1.12,.198,1.057],[.158,1.021,.132,1.094,.17,1.109]];
  for(let i=0;i<100;i++){
    const a=(i+.7)*tur/100;
    const v=(x,h)=>kutup(a+x/r,r,y+h);
    w.cubuk('demir',v(0,.102),v(0,1.28),.010,.61);
    for(const s of [-1,1]){
      let [x,h]=hat[0],once=v(s*x,h);
      for(const [X,H,U,B,F,G] of hat.slice(1)){
        const b=(a,c,d,e,t)=>a*(1-t)**3+3*c*t*(1-t)**2+3*d*t*t*(1-t)+e*t*t*t;
        for(let j=1;j<=6;j++){
          const t=j/6,p=v(s*b(x,X,U,F,t),b(h,H,B,G,t));
          w.cubuk('demir',once,p,.010,.56,6);
          once=p;
        }
        x=F;h=G;
      }
      w.kure('demir',once,.016);
      w.cubuk('demir',v(s*.091,1.176),v(s*.073,1.224),.014);
      w.cubuk('demir',v(0,.263),v(s*.095,.282),.013);
    }
  }
}

// Taş babalar kesme taş tamponunu galeriyle paylaşır.
export function balkonYuzeyi(kule){
  kule.traverse(n=>{
    if(!n.isMesh) return;
    if(n.name==='kumas'){
      n.material=new THREE.MeshStandardMaterial({vertexColors:true,color:0x666973,
        side:THREE.DoubleSide,roughness:.96});
      n.material.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          outgoingLight=outgoingLight/(1.+outgoingLight*9.)+diffuseColor.rgb*.14;
          #include <opaque_fragment>
`);
      };
    }
    if(n.name!=='kesme') return;
    if(n.material.userData.babaEkli) return;
    n.material.userData.babaEkli=true;
    const m=n.material,once=m.onBeforeCompile;
    m.customProgramCacheKey=()=>'balkon-kirectasi-12';
    m.onBeforeCompile=function(s,r){
      once.call(this,s,r);
      s.vertexShader='varying vec3 babaYer;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        babaYer=position;
`);
      s.fragmentShader='varying vec3 babaYer;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        if(length(babaYer.xz)>8.8 && babaYer.y>6.12 && babaYer.y<7.86){
          vec3 pB=floor(babaYer*382.);
          pB=fract(pB*vec3(.1031,.103,.0973));
          pB+=dot(pB,pB.yzx+33.33);
          float taneB=fract((pB.x+pB.y)*pB.z);
          float gozenek=mix(1.,.91+.19*taneB-.5*step(.91,taneB),
            1.-smoothstep(.001,.006,length(fwidth(babaYer))));
          vec3 nB=transpose(mat3(viewMatrix))*normal;
          float dolgu=.44+.28*nB.y+.14*nB.z;
          outgoingLight=gozenek*(diffuseColor.rgb*vec3(.84,.89,1.)*dolgu+
            vec3(.27,.174,.096)*smoothstep(0.,1.7,outgoingLight.r));
        }
        #include <opaque_fragment>
`);
    };
  });
}
