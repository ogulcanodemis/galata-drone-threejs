import {parseller} from './dolgu.js';
import * as THREE from 'three';
import {normalKod} from '../kitaplik/galata-kulesi/kaplama.js';
import {ekranAO,isikSonu,isikSiniri} from '../kitaplik/galata-kulesi/sekme.js';
import {tohumlu} from '../motor.js';

export function kentMalzemesi(takim,optik,ad,renkli) {
  const m=new THREE.MeshStandardMaterial({...takim[ad],roughness:1,vertexColors:renkli,
    side:THREE.DoubleSide,metalness:ad==='boya'?.25:0});
  m.customProgramCacheKey=()=>ad+'-sokak-'+renkli;
  m.onBeforeCompile=s=>{
    s.uniforms={...s.uniforms,boyK:optik.boy,gorunurK:optik.ao,etkinK:optik.etkin};
    if(ad==='kiremit'||ad==='boya'){
      s.vertexShader='varying vec3 konumKent;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          konumKent=(instanceMatrix*vec4(position,1.)).xyz;
        #else
          konumKent=position;
        #endif
`);
      s.fragmentShader='varying vec3 konumKent;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 pKent=konumKent.xz;
        float lekeKent=sin(dot(pKent,vec2(1.7,2.4))+sin(pKent.x*3.7))*
          sin(dot(pKent,vec2(-2.1,1.3))+cos(pKent.y*2.1));
        float akmaKent=sin(dot(pKent,vec2(16.7,13.1))+.21*konumKent.y+lekeKent*3.);
        diffuseColor.rgb*=1.-.22*smoothstep(.14,.87,lekeKent)-.13*smoothstep(.65,.99,akmaKent)
          *(1.-smoothstep(.06,.32,length(fwidth(pKent))));
`);
    }
    s.fragmentShader=ekranAO+s.fragmentShader
      .replace('#include <normal_fragment_maps>',normalKod)
      .replace('#include <lights_fragment_end>',isikSonu)
      .replace('#include <aomap_fragment>',`
        vec3 yonS=mat3(transpose(viewMatrix))*normal;
        float dolguS=.56+.23*yonS.y+.12*yonS.x;
        gokDolguK+=diffuseColor.rgb*vec3(.95,.91,1.04)*dolguS;
        totalEmissiveRadiance+=diffuseColor.rgb*smoothstep(.48,1.,diffuseColor.r);
        ${isikSiniri}
`);
  };
  return m;
}

import {don,kenarlar,icinde,uzaklik} from './sehir-parseller.js';

// Batıdaki genelleştirilmiş parsellerin sokağa bakan kenarlarını ayır.
// Arka köşeler ve bitişik duvarlar aynı koordinatları paylaşır.
const cikmaz=new Map([
  [1860,[[30.5,13.2],[22.7,2],[33.4,2],[40.1,6.1]]],
  [1861,[[31,-1.9],[23.8,-1.9],[20.9,-13.4],[23.8,-17.8]]],
  [1865,[[41.4,-1.9],[31,-1.9],[26.3,-15.2],[34.6,-19.5]]],
  [1857,[[49.6,-16.6],[53.2,-9.3],[51,-1.9],[41.4,-1.9]]],
  [1858,[[51,-1.9],[53.2,-9.3],[54.9,-10.1],[60.3,-1.9]]],
  [75,[[22.7,2],[18,15],[22.5,28.1],[30.5,13.2]]],
  [1559,[[18.3,-22.5],[19.7,-21],[12.4,-17.8],[0,-21.5],[3.9,-27.2],[8.1,-29.9],[13.2,-27.8]]]
]);
const acilis=(x,z)=>x>22&&x<61&&Math.abs(z)<2.1;

export function mahalleKur(sahne,veri,kot,ana,rota,ekle,duvar,kiremit,metal,teras,hayat,yayaHat){
  const sokak=tohumlu(728),catiTipi=tohumlu(12345),cati=tohumlu(983);
  const aksesuar=tohumlu(990),rast=tohumlu(1453),sec=a=>a[Math.floor(rast()*a.length)];
  const iz=Array.from({length:1921},(_,i)=>rota.konum(i/60));
  const cephe=[],uv=[],boya=[],bilgi=[],damlar=[[],[],[]],tonlar=[[],[],[]];
  const evler=[],hucre=new Map(),id=(x,z)=>Math.floor(x/20)*10000+Math.floor(z/20);
  const dolgu=[
    [[33.4,2],[42,2],[45,7],[40.1,6.1]],
    [[42,2],[51,2],[51.4,9.7],[45,7]],
    [[51,2],[61,2],[62.2,3.9],[51.4,9.7]],
    ...parseller
  ].map(p=>({p:p.map(don)}));
  for(const [no,b] of [...veri.binalar,...dolgu].entries()){
    if(b.ad==='Galata Kulesi'||b.p.length<3) continue;
    const p=(cikmaz.get(no)??b.p.map(don)).slice();
    const koridor=p.some(([x,z])=>acilis(x,z));
    let alan=THREE.ShapeUtils.area(p.map(([x,z])=>new THREE.Vector2(x,z)));
    if(Math.abs(alan)<4) continue;
    if(alan>0) p.reverse();
    alan=Math.abs(alan);
    const hat=kenarlar([...p,p[0]]);
    const mesafe=(x,z)=>Math.min(...hat.map(h=>uzaklik(x,z,h)));
    if(mesafe(0,0)<19||icinde(0,0,hat)) continue;
    const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);
    const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
    const r=Math.max(...p.map(([u,v])=>Math.hypot(u-x,v-z)));
    const ev={no,b,p,hat,alan,mesafe,x,z,r,koridor};
    evler.push(ev);
    for(let u=x-r-1;u<=x+r+21;u+=20) for(let v=z-r-1;v<=z+r+21;v+=20){
      if(!hucre.has(id(u,v))) hucre.set(id(u,v),[]);
      hucre.get(id(u,v)).push(ev);
    }
  }
  let sayi=0,kasa=0,sira=0;
  const catiSayilari=[0,0,0];
  for(const ev of evler){
    const {b,p,hat,alan,mesafe,x,z,r}=ev;
    const yakin=ev.koridor||Math.hypot(x,z)<65,detay=Math.hypot(x,z)<220;
    const cadde=ana.some(h=>uzaklik(x,z,h)<r+9);
    const cami=b.t==='mosque';
    const dini=cami||b.t==='church'||/kilise|church/i.test(b.ad);
    const yaya=yayaHat.some(h=>uzaklik(x,z,h)<r+6);
    const rotaDibi=yakin||iz.some((q,i)=>i%30===0&&Math.hypot(q.x-x,q.z-z)<r+44);
    const tam=rotaDibi||(z<0&&Math.hypot(x,z)<195)||Math.hypot(x,z)<110;
    const otel=!dini&&alan>310&&sokak()<.12;
    let ustTabela=otel;
    const kat=dini?5:b.t==='school'?4:alan<50?2+Math.floor(rast()*3):
      Math.min(7,4+Math.floor(rast()*4)+(cadde?1:0));
    const taban=Math.max(-72.6,kot(x,z));
    const katBoy=2.92+.52*aksesuar(),aralik=2.12+.83*aksesuar();
    const meydan=mesafe(0,0)<33;
    let h=meydan||ev.koridor?katBoy*(5+ev.no%2):b.h||kat*katBoy;
    if(ev.no>=veri.binalar.length+3){
      const komsu=evler.filter(e=>e.no<veri.binalar.length&&e.h)
        .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,5);
      if(komsu.length===5) h=komsu.map(e=>e.h).sort((a,b)=>a-b)[2]+katBoy*(ev.no%3-1)*.5;
    }
    ev.h=h;
    const y=taban+h,katlar=Math.max(1,Math.round(h/katBoy)),dy=h/katlar;
    const anaRenk=sec([0xb3afa8,0x939291,0xaaa6a1,0xa49b90,0xa4977c,0x977c73,0x656364,0xb5b0a7]);
    const cepheTip=ev.no===1861?5:ev.no===1860?2:ev.no===1559?6:
      meydan||ev.koridor?sira++%5:-1;
    const renk=[0xf5e5c9,0xdddcd8,0xbcd0af,0xe7c581,0xe4d6c1,0xbf6044,0xb7bdc2][cepheTip]??anaRenk;
    const cins=cami||cepheTip===4||cepheTip===6?1:cepheTip===5?2:0;
    const ton=new THREE.Color(renk).toArray(),tohum=rast()*900;
    const tip=catiTipi(),tur=dini||tip<(alan>550?.22:.333)?1:tip>.958?2:0;
    const dam=new THREE.Color(tur===1?sec([0x906557,0x80584e,0x997468,0x765650]):
      tur===2?0x848585:sec([0x888986,0x999b99,0x707478,0x85898a,0xa4a29d])).toArray();
    const boy=([a,b,c,d])=>Math.hypot(c-a,d-b);
    const uzun=hat.reduce((a,b)=>boy(a)>boy(b)?a:b);
    const aci=Math.atan2(uzun[1]-uzun[3],uzun[2]-uzun[0]);
    const sin=Math.sin(aci),cos=Math.cos(aci);
    const enine=([u,v])=>(u-x)*sin+(v-z)*cos;
    const alt=Math.min(...p.map(enine)),ust=Math.max(...p.map(enine)),orta=(alt+ust)/2;
    const tepe=tur?Math.min(3,(ust-alt)*(tur===1?.18:.055)):0;
    const yuk=q=>y+tepe*(1-Math.abs(enine(q)-orta)*2/(ust-alt));
    const ucgenler=THREE.ShapeUtils.triangulateShape(p.map(([a,b])=>new THREE.Vector2(a,b)),[]);
    // İçbükey planlarda da mahyayı her üçgenin kesişiminde böl.
    function bol(q,s){
      const sonuc=[];
      for(let i=0;i<q.length;i++){
        const a=q[i],b=q[(i+1)%q.length],u=(enine(a)-orta)*s,v=(enine(b)-orta)*s;
        if(u>=0) sonuc.push(a);
        if(u*v<0) sonuc.push(a.map((t,j)=>t+(b[j]-t)*u/(u-v)));
      }
      return sonuc;
    }
    function yuz(a,b,c){
      for(const q of [a,b,c]){
        damlar[tur].push(q[0],yuk(q),q[1]);tonlar[tur].push(...dam);
      }
    }
    for(const t of ucgenler){
      const q=t.map(i=>p[i]);
      for(const parca of tur?[bol(q,1),bol(q,-1)]:[q])
        for(let i=2;i<parca.length;i++) yuz(parca[0],parca[i],parca[i-1]);
    }
    sayi++;catiSayilari[tur]++;
    for(const kenar of hat){
      const [a,b0,A,B]=kenar,L=boy(kenar);
      if(L<.01) continue;
      const C=(A-a)/L,S=(b0-B)/L,ang=Math.atan2(S,C);
      const nokta=(u,d)=>[a+C*u+S*d,b0-S*u+C*d];
      const [X,Z]=nokta(L/2,.45);
      const sagir=L<2.1||hucre.get(id(X,Z))?.some(o=>o!==ev&&icinde(X,Z,o.hat));
      const n=Math.max(1,Math.floor(L/aralik)),w=L/n;
      const dar=ev.koridor&&acilis(X,Z)&&Math.abs(C)>.94;
      const sokakta=dar||meydan&&X*S+Z*C< -12&&Math.hypot(X,Z)<34;
      const vitrin=!sagir&&!dini&&L>4&&(sokakta||sokak()<(cadde||yaya?.84:.28));
      const acik=vitrin&&(sokakta?true:sokak()<.81);
      const magaza=!vitrin?0:!acik?2:tam?3+.59/w:1;
      const tip=tohum%1,en=tip<.32?.163:tip>.72?.275:.196;
      const derin=yakin&&!sagir&&(sokakta||tip<.32||tip>=.57);
      function kos(u,v,d=0,mod=sagir?0:derin?2:1){
        const [U,W]=nokta(u,d);
        cephe.push(U,taban+v,W);uv.push(u/w,v/dy);
        boya.push(...ton);bilgi.push(tohum,mod,magaza,cins);
      }
      const dip=Math.min(-.4,kot(a,b0)-taban-.5,kot(A,B)-taban-.5);
      kos(0,dip);kos(L,dip);kos(L,h);kos(0,dip);kos(L,h);kos(0,h);
      if(tur){
        const q=[[a,b0],[A,B]];
        const bolum=bol(q,1);
        if(bolum.length===3) q.splice(1,0,bolum.find(v=>!q.includes(v)));
        for(let i=1;i<q.length;i++){
          const U=k=>Math.hypot(q[k][0]-a,q[k][1]-b0);
          const top=k=>yuk(q[k])-taban;
          kos(U(i-1),h,0,0);kos(U(i),h,0,0);kos(U(i),top(i),0,0);
          kos(U(i-1),h,0,0);kos(U(i),top(i),0,0);kos(U(i-1),top(i-1),0,0);
        }
      }else ekle('blok',(a+A)/2,y+.23,(b0+B)/2,L,.46,.19,0x746c65,ang);
      if(sagir) continue;
      function parca(u,v,d,en,H,D,k,ad='kutu'){
        const [U,W]=nokta(u,d);
        ekle(ad,U,taban+v,W,en,H,D,k,ang);
      }
      if(vitrin){
        hayat.dukkan({nokta,parca,ang,L,dy,taban,h,w,acik,yakin:tam,detay:detay||tam,sokakta,dar,no:ev.no,otel:ustTabela});
        ustTabela=false;
      }
      if(!detay&&!tam) continue;
      if(sokakta){
        if(ev.no===75&&!dar){
          const yaprak=tohumlu(751);
          for(let j=0;j<330;j++){
            const v=yaprak()*11;
            parca(.6+Math.sin(v)*.29+yaprak()*(1.8-v*.13),v+.43,.27,
              .63,.71,.54,j%3?0x48642b:0x739343,'tac');
          }
        }
        parca(L-.13,h*.5,.14,.126,h,.126,0x524741,'pas');
        for(const u of [.29,L-.41]){
          parca(u,h*.5,.082,.29,h,.18,renk);
          for(let j=1;j<=katlar;j++) parca(u,j*dy-.13,.15,.42,.22,.29,renk);
        }
        for(let v=1;v<h;v+=2) parca(L-.13,v,.14,.19,.08,.19,0x282627);
        for(let j=1;j<katlar;j++){
          if(j%2) parca(w*.5,j*dy+.44,.31,.94,.56,.58,0xa3998c);
          if(j%2) parca(w*.5,j*dy+.45,.61,.57,.4,.04,0x403e3c);
          for(const d of [-1,1]) if(j%3===1)
            parca(L-w*.5+d*(w*en+.24),dy*(j+.5),.08,.37,dy*.61,.13,0x3e514e,'kepenk');
        }
      }
      if(sokakta||tam&&L>4&&sokak()<.53){
        for(const v of [3.51,3.6]) parca(L/2,v,.22,L,.044,.05,0x242224);
        if(sokak()<.21&&h>8){
          parca(L/2,6.25,.54,3.5,.024,.025,0x343235);
          for(let j=-2;j<=2;j++) parca(L/2+j*.6,5.92,.54,.48,.67,.034,
            [0xc4b294,0x634947,0x888f98,0x52586b,0xa99b93][j+2]);
        }
      }
      for(let j=1;j<=katlar;j++) parca(L/2,j*dy,.06,L,.13,.22,0x756d64);
      const rotaYakin=rotaDibi;
      const balkon=sokakta?cepheTip!==2&&cepheTip!==6&&L>6:rast()<(rotaYakin?.32:.15),cumba=cepheTip!==6&&!balkon&&(sokakta||rast()<(rotaYakin?.23:.1));
      for(let i=0;i<n;i++) for(let j=+vitrin;j<katlar;j++){
        const u=(i+.5)*w,v=(j+.5)*dy;
        if(sokakta&&derin){
          if(cepheTip===6){
            parca(u,v,.12,w,.51*dy,.11,0x354458);
            parca(u,v,.19,.075,.53*dy,.08,0xaab3b8);
          }else{
            for(let k=0;k<5;k++) parca(u,v+.315*dy+k*.05,.135,
              (2*w*en+.38)*(1-k*.19),.055,.28,0xeadfcc);
          }
        }
        if(derin){
          const cam=(s,t)=>kos(u+s*w*(en+.02),v+t*dy*.31,-.21,3);
          cam(-1,-1);cam(1,-1);cam(1,1);cam(-1,-1);cam(1,1);cam(-1,1);
          parca(u,v,-.21,2*en*w,.56*dy,1,0xa39a8d,'sove');kasa++;
        }
        if(rotaYakin&&j>0&&i!==Math.floor(n/2)&&aksesuar()<.066){
          parca(u,v-dy*.402,.23,.75,.43,.44,0xa9a5a1);
          parca(u+.08,v-dy*.402,.46,.43,.33,.03,0x434247);
        }
        if(j<1||i!==Math.floor(n/2)) continue;
        if(cumba){
          parca(u,v,.34,w*.94,dy,.76,cepheTip===2?0x468367:renk,'ahsap');
          if(sokakta){
            parca(u,v-dy*.46,.42,w,.13,.93,0xeee2cf);
            for(const s of [-1,1]) parca(u+s*w*.31,v-dy*.54,.33,.15,.28,.69,0xcac4ae);
          }
          parca(u,v,.735,w*.66,dy*.61,.06,0x282932);
          parca(u,v,.78,.07,dy*.62,.08,0x686058);
        }
        if(balkon){
          if(tam&&sokak()<.42){
            parca(u+.54,v-.43,.92,.67,.25,.29,0x995d45);
            parca(u+.54,v-.21,.92,.76,.36,.39,0x476037,'tac');
          }
          if(sokakta) for(const s of [-1,1]){
            parca(u+s*w*.35,v-1.41,.32,.19,.27,.64,renk);
            parca(u+s*w*.35,v-1.61,.17,.16,.19,.34,renk);
          }
          parca(u,v-1.22,.42,w,.14,.94,0x716961);
          if(sokakta&&j%2){
            parca(u,v-.31,.88,w,.11,.16,0xefe9dc);
            for(let k=-4;k<=4;k++){
              parca(u+k*w/9,v-.77,.88,.102,.9,.102,0xf6edde,'depo');
              parca(u+k*w/9,v-.89,.88,.155,.32,.155,0xe7decc,'pabuc');
            }
            continue;
          }
          parca(u,v-.31,.88,w,.05,.06,0x211f21);
          for(let k=-4;k<=4;k++) parca(u+k*w/8,v-.77,.88,.035,.94,.04,0x211f21);
        }
      }
    }
    let merkez=[x,z],pay=icinde(x,z,hat)?mesafe(x,z):0;
    for(const t of ucgenler){
      const q=[0,1].map(j=>t.reduce((s,i)=>s+p[i][j]/3,0));
      const d=mesafe(...q);
      if(d>pay){pay=d;merkez=q;}
    }
    const [U,W]=merkez;
    if(dini){
      const Y=y+tepe;
      if(cami){
        ekle('minare',U,Y+.65,W,pay*1.72,2.1,pay*1.72,0xb7ad9c);
        ekle('kubbe',U,Y+1.67,W,pay*1.8,Math.min(10,pay*1.8),pay*1.8,0x797d79);
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8;
          ekle(i%4?'kutu':'isik',U+Math.sin(a)*pay*.86,Y+.79,W+Math.cos(a)*pay*.86,
            Math.min(.56,pay*.16),1.19,.14,i%4?0x282830:0xac8658,a);
        }
      }
      const [a,b]=p[0],X=.84*a+.16*U,Z=.84*b+.16*W;
      if(iz.some(q=>Math.hypot(q.x-X,q.z-Z)<24)) continue;
      const en=cami?Math.min(2.45,1.5+pay*.052):3.6,H=cami?10+Math.min(5,pay*.29):6;
      if(cami){
        ekle('minare',X,Y-.69,Z,en*1.58,3.12,en*1.58,0x9e958b);
        ekle('pabuc',X,Y+1.52,Z,en*1.59,1.82,en*1.59,0xbcb19d);
        ekle('minare',X,Y+H+.19,Z,en*.89,1.64,en*.89,0xc4b9a7);
        ekle('minare',X,Y+H+5.26,Z,.072,1.24,.072,0xce9a4f);
        for(const v of [5.07,5.35]) ekle('depo',X,Y+H+v,Z,.19,.16,.19,0xd6aa63);
        for(let i=0;i<20;i++){
          const a=i*Math.PI/10;
          ekle('pabuc',X+Math.sin(a)*en*.56,Y+H-1.71,Z+Math.cos(a)*en*.56,.31,.51,.31,0x978f82);
        }
        for(const [v,k] of [[-1.65,1.16],[-1.42,1.28],[-.68,1.36],[0,1.08]])
          ekle('depo',X,Y+H+v,Z,en*k,.16,en*k,0x948d85);
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8;
          ekle('kutu',X+Math.sin(a)*en*.66,Y+H-.97,Z+Math.cos(a)*en*.66,.055,.64,.055,0x4e4942);
        }
      }
      ekle(cami?'minare':'blok',X,Y+H/2-2,Z,en,H+4,en,0xbdb29f,aci);
      ekle(cami?'depo':'blok',X,Y+H-1.2,Z,en+.71,.48,en+.71,0x988e80,aci);
      ekle('isik',X,Y+H-.87,Z,en+.16,.18,en+.16,0xd9a265,aci);
      ekle('sivri',X,Y+H+(cami?2.99:2),Z,en+.32,4,en+.32,0x595d64);
      if(!cami){
        ekle('kutu',X,Y+H+4.65,Z,.12,1.45,.12,0xbeac89,aci);
        ekle('kutu',X,Y+H+4.9,Z,.88,.12,.13,0xbeac89,aci);
      }
      hayat.hale(X,Y+H,Z);
    }
    // İçbükey çatılarda ek kümeleri yalnız bütünüyle içeride kalan noktalara yerleştir.
    if(!dini&&Math.hypot(x,z)<420){
      const dolu=[];
      for(let j=0;j<Math.min(120,alan/3);j++){
        if(dolu.length>=Math.min(tam?22:9,Math.ceil(alan/(tam?38:95)))) break;
        const a=x+(cati()*2-1)*r,b=z+(cati()*2-1)*r;
        if(!icinde(a,b,hat)||mesafe(a,b)<1.25||(!tur&&Math.hypot(a-U,b-W)<4.8)||
           dolu.some(([u,v])=>Math.hypot(u-a,v-b)<2.8)) continue;
        dolu.push([a,b]);
        const Y=yuk([a,b]),tip=cati();
        const koy=(v,w,h,d,k,ad='blok')=>ekle(ad,a,Y+v,b,w,h,d,k,aci);
        if(tur||tip<.25){
          koy(.45,.58,1.52,.64,0x8b7e74);
          koy(1.26,.75,.13,.78,0x555252);
        }else if(tip<.5){
          koy(.45,.075,.92,.075,0x423f40);
          koy(.93,1.08,.96,.26,0xc8c5bb,'canak');
        }else if(tip<.8){
          koy(.36,1.85,.72,1.06,0xacaeab);
          for(const s of [-1,1]) ekle('depo',a+s*.45*cos,Y+.74,b-s*.45*sin,.7,.07,.7,0x41454a);
        }else{
          koy(.19,2.12,.38,1.26,0xada69f);
          koy(.41,1.99,.08,1.13,0x45586b);
        }
      }
    }
    if(tur||pay<1.2) continue;
    const m=Math.min(1,pay/4);
    const ekip=(u,v,d,w,h,l,k,ad='blok')=>ekle(ad,U+(u*cos+d*sin)*m,y+v,W+(d*cos-u*sin)*m,w*m,h,l*m,k,aci);
    if(rast()<.9) ekip(-1,1.25,0,rast()<.35?3.6:2.4,2.5,3.4,renk);
    if(rast()<.53) ekip(1.7,.84,-1,1.5,1.68,1.5,0x414047,'depo');
    if(rast()<.81){
      ekip(1.7,.43,1.2,1.32,.86,.85,0x999895);
      ekip(1.7,.44,1.64,.74,.61,.04,0x373638);
    }
    if(detay&&pay>3&&aksesuar()<.61){
      for(let j=0;j<3;j++){
        const u=(j-1)*1.12;
        ekip(u,.28,-2.68,1.1,.23,1.42,0x8b8984);
        ekip(u,.41,-2.68,1.02,.045,1.33,0x26374d);
      }
    }
    if(rast()<.51){
      ekip(0,1.94,2,.068,3.88,.068,0x29262a);
      for(let j=0;j<3;j++) ekip(0,3.8-j*.24,2,1.3-j*.2,.04,.04,0x353337);
    }
  }
  function ag(ad,pos,col,mat){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.computeVertexNormals();
    mat.side=THREE.DoubleSide;
    const m=new THREE.Mesh(g,mat);m.name=ad;sahne.add(m);return m;
  }
  const m=ag('Yakın apartmanlar',cephe,boya,duvar);
  m.userData={sayi,kasa,catiSayilari};
  m.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  m.geometry.setAttribute('bilgi',new THREE.Float32BufferAttribute(bilgi,4));
  damlar.forEach((d,i)=>{
    const mat=[teras,kiremit,metal][i];
    const g=ag('OSM çatı '+i,d,tonlar[i],mat).geometry;
    const uv=[];
    for(let j=0;j<d.length;j+=3) uv.push(d[j]/3,d[j+2]/3);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  });
}
