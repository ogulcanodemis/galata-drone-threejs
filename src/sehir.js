import {insanKur} from './insan.js';
import {ayrinti,cepheKabartisi} from './yuzey.js';
import {ambiyansKur} from './ambiyans.js';
import {aydinlatma,gurultu} from './sehir-zemin.js';
import * as THREE from 'three';
import {atolye,pi,V} from '../kitaplik/galata-kulesi/atolye.js';
import {mahalleKur,kentMalzemesi} from './mahalle.js';
import {ekranAO} from '../kitaplik/galata-kulesi/sekme.js';
import {araziKur,sokakKur,galata,metro,deniz} from './sehir-parseller.js';
import {yasamKur} from './yasam.js';

// Kütleler gerçek hacim, uzaktaki küçük cephe ayrıntıları ve pencereler tek geçişte.
function cephe(saat,takim,optik,aydinlik,atlas,yuzeyS) {
  return new THREE.ShaderMaterial({
    fog:true,
    defines:takim?{YAKIN:1}:{},
    uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),zamanS:saat,havuz:{value:aydinlik.harita},atlas:{value:atlas},yuzeyS:{value:yuzeyS},
      ...(takim?{albedoS:{value:takim.siva.map},veriS:{value:takim.siva.normalMap},
        boyK:optik.boy,gorunurK:optik.ao,etkinK:optik.etkin}:{})},
    vertexShader:`
      #include <fog_pars_vertex>
      varying vec3 ton;
      varying vec2 tipS;
      varying vec2 kat;
      varying float tohum,cins;
      varying vec3 yerS,normalS;
      #ifndef USE_INSTANCING
        attribute vec4 bilgi;
      #endif
      void main(){
        #ifdef USE_INSTANCING
        tipS=vec2(1.,0.);cins=0.;
        vec3 p=instanceMatrix[3].xyz;
        yerS=(instanceMatrix*vec4(position,1.)).xyz;
        normalS=normalize(mat3(instanceMatrix)*normal);
        float w=abs(normal.z)>.5?length(instanceMatrix[0].xyz):length(instanceMatrix[2].xyz);
        kat=uv*vec2(max(2.,floor(w*.46)),max(2.,floor(instanceMatrix[1].y/3.12)));
        ton=instanceColor*(.75+.23*normal.z+.25*normal.y);
        tohum=p.x+3.1*p.z;
        vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.);
        #else
        normalS=normal;
        yerS=position;
        kat=uv;
        ton=color*(.73+.19*normal.z+.105*normal.x);
        tohum=bilgi.x;
        tipS=bilgi.yz;cins=bilgi.w;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        #endif
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }
`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec2 kat;
      varying vec3 ton;
      varying vec2 tipS;
      varying float tohum,cins;
      varying vec3 yerS,normalS;
      uniform float zamanS;
      uniform sampler2D havuz,atlas,yuzeyS;
      ${gurultu}
      #ifdef YAKIN
        uniform sampler2D albedoS,veriS;

        ${ekranAO}
      #endif
      float zar(vec2 p){
        vec3 q=fract(vec3(p.xyx)*.1031);
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec2 f=abs(fract(kat)-.5);
        vec2 iz=max(fwidth(kat),vec2(.006));
        float tip=fract(tohum);
        float en=tip<.32?.163:tip>.72?.275:.196;
        vec2 ken=f;
        if(tip>=.32&&tip<.57&&fract(kat.y)>.64)
          ken.y=.14+length(vec2(f.x*.714,f.y-.14));
        vec2 sinir=vec2(en,.28);
        vec2 ic=1.-smoothstep(sinir-iz*.47,sinir+iz*.47,ken);
        float k=zar(floor(kat)+tohum);
        float tur=zar(floor(kat)-tohum*3.7);
        vec3 sicak=mix(vec3(1.68,.667,.205),vec3(.94,.81,.62),tur*tur);
        float etkin=step(.07,zar(vec2(tohum,1.)));
        float acik=etkin*step(.69+.075*zar(vec2(tohum,2.)),k);
        sicak=mix(sicak,vec3(.56,.76,1.09),step(.82,tur));
        float tv=acik*step(.963,tur);
        vec3 cam=mix(vec3(.009,.011,.019),sicak*(.31+.76*zar(floor(kat)+tohum*2.)),acik);
        cam+=tv*vec3(.097,.28,.66)*(.61+.21*sin(51.*zamanS+tohum)+.18*cos(89.*zamanS+tohum));
        // Pervazların iç yüzü gölgede, üstteki camlar göğü yansıtır.
        float yerelY=fract(kat.y);
        float kenar=smoothstep(en-.05,en,f.x)+.58*smoothstep(.64,.79,yerelY);
        cam*=mix(1.,.59,clamp(kenar,0.,1.));
        cam*=.39+.61*smoothstep(.008,.025+iz.x*.34,f.x);
        cam+=vec3(.011,.013,.023)*smoothstep(.48,.76,yerelY);
        cam*=1.-.42*step(.64,yerelY)*(1.-smoothstep(.64,.69,yerelY));
        vec2 duz=vec2(dot(yerS,vec3(normalS.z,0.,-normalS.x)),yerS.y);
        vec4 siva=texture2D(atlas,duz/vec2(3.7,5.2)+tohum*.01);
        vec4 detay=texture2D(atlas,kat*.5);
        float kir=bulut(duz*.24)+.38*bulut(duz*vec2(3.,.31));
        float yuzey=mix(siva.r,siva.g,step(.78,tip));
        vec3 boya=ton*vec3(.205,.245,.335)*(.58+.57*yuzey+.29*kir);
        if(tipS.x>.5){
          float dis=max(ken.x-en,ken.y-.28);
          boya*=1.-.24*smoothstep(.43,.48,f.y);
          boya*=1.+.31*(1.-smoothstep(.02,.05+iz.x,abs(dis)));
          boya*=1.-.51*(1.-smoothstep(.01,.066+iz.y,abs(fract(kat.y)-.17)))*step(f.x,en+.07);
          cam*=.76+.48*detay.b;
          if(tur<.15&&f.x>en&&f.x<en+.115&&f.y<.29)
            boya*=vec3(.31,.39,.41)*(.62+.68*detay.a+.18*cos(kat.y*104.));
        }
        float oluk=kat.x*9.+tohum;
        float izKir=mix(zar(vec2(floor(oluk),tohum)),zar(vec2(floor(oluk)+1.,tohum)),smoothstep(.0,1.,fract(oluk)));
        boya*=1.-.31*smoothstep(.53,.96,izKir)*smoothstep(.27,.96,yerelY)*(1.-smoothstep(.04,.19,iz.x));
        float perde=step(.39,tur)*smoothstep(.68-.34*k,.71-.34*k,yerelY);
        cam*=mix(1.,.36+.17*sin(kat.x*69.),perde);
        cam*=mix(.48,1.,smoothstep(.0,.021+iz.y,abs(yerelY-.63)));
        #ifdef YAKIN
          vec2 uvS=vec2(dot(yerS,vec3(normalS.z,0.,-normalS.x)),yerS.y)/2.4;
          vec4 dokuS=texture2D(veriS,uvS);
          vec3 nS=normalize(normalS+vec3(dokuS.b-.5,dokuS.a-.5,0.));
          vec3 V=normalize(cameraPosition-yerS);
          float gor=temasAO(length(cameraPosition-yerS)*max(.01,dot(V,vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z))));
          boya*=texture2D(albedoS,uvS).rgb*1.27*dokuS.r*gor;
          boya+=vec3(.009,.015,.024)*pow(1.-clamp(dot(nS,V),0.,1.),3.)*(1.-dokuS.g);
          cam+=vec3(.037,.047,.071)*pow(1.-clamp(dot(nS,V),0.,1.),2.);
        #else
          vec3 nS=normalS;
        #endif
        float dipKir=1.-smoothstep(-.3,.59,kat.y);
        float l=texture2D(havuz,yerS.xz/2048.+.5).r;
        if(distance(cameraPosition,yerS)<94.){
          ${cepheKabartisi}
        }else{
          boya*=vec3(.72,.79,.97)+vec3(2.7,1.1,.4)*l*exp(-1.2*abs(kat.y-.72));
        }
        boya+=ton*vec3(.125,.135,.15)*(1.-smoothstep(34.,64.,length(yerS.xz)));
        float pencere=tipS.x<.5?0.:ic.x*ic.y;
        if(!(tipS.y>.5 && kat.y<1.) && tipS.x>1.5 && tipS.x<2.5 && ken.x<en && ken.y<.28) discard;
        if(tipS.x>2.5) pencere=1.;
        if(kat.y<0.) pencere=0.;
        if(tipS.y>.5 && kat.y>=0. && kat.y<1.){
          pencere=(1.-smoothstep(.39,.45,f.x))*(1.-smoothstep(.32,.38,f.y));
          if(tipS.y>2.5 && abs(kat.x-.5)<tipS.y-3. && kat.y<.76) discard;
          float raf=.34+.45*yerelY+.18*cos(duz.x*3.+tohum);
          cam=vec3(.98,.44,.16)*(.47+.44*k)*smoothstep(.008,.029,f.x)*raf;
          if(tipS.y>1.5 && tipS.y<2.5)
            cam=vec3(.067,.073,.087)*(.61+.78*detay.a)*(.81+.19*cos(kat.y*182.)*(1.-smoothstep(.01,.05,iz.y)));
        }
        gl_FragColor=vec4(mix(boya,cam,pencere),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
`
  });
}

// Mahya ve kiremit sıraları uzakta bir pikselin altına indiğinde deseni söndür.
function kiremit(teras=false,ornek=false) {
  return new THREE.ShaderMaterial({
    fog:true,
    vertexColors:!ornek,
    defines:teras?{TERAS:1}:{},
    uniforms:THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    vertexShader:`
      #include <fog_pars_vertex>
      varying vec2 sira;
      varying vec3 boya;
      void main(){
        #ifdef USE_INSTANCING
        vec3 n=normalize(mat3(instanceMatrix)*normal);
        vec3 boy=vec3(length(instanceMatrix[0].xyz),instanceMatrix[1].y,length(instanceMatrix[2].xyz));
        boya=instanceColor*(.76+.23*n.x+.14*n.y-.08*n.z);
        bool yan=abs(normal.x)>abs(normal.z);
        vec2 kat=yan?position.zx*boy.zx:position.xz*boy.xz;
        sira=vec2(kat.x/.217,(abs(kat.y)-.5*position.y*boy.y)/.315);
        if(normal.y>.999) sira=position.xz*boy.xz/vec2(.217,.315);
        vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.);
        #else
        boya=color*(.78+.16*normal.y+.15*normal.z);
        sira=position.xz/vec2(.217,.315);
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        #endif
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }
`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec2 sira;
      varying vec3 boya;
      ${gurultu}
      void main(){
        vec2 maske=1.-smoothstep(vec2(.16),vec2(.68),fwidth(sira));
        vec2 s=fract(sira);
        float oluk=cos(6.283185*s.x);
        float kenar=fract(s.y+.046*oluk);
        float ek=1.-smoothstep(.028,.147,kenar);
        vec3 hucre=fract(floor(sira).xyx*vec3(.1031,.103,.0973));
        hucre+=dot(hucre,hucre.yzx+33.33);
        float pigment=fract((hucre.x+hucre.y)*hucre.z);
        float k=1.+(.26*oluk+.093*sin(6.283185*s.x))*maske.x;
        k+=((pigment-.5)*.29-.39*ek+.11*smoothstep(.84,.985,kenar))*maske.y;
        vec2 p=sira*vec2(.217,.315);
        float leke=bulut(p*.37)+.37*bulut(p*1.8);
        vec3 renk=mix(boya,vec3(dot(boya,vec3(.3,.5,.2))),.23)*vec3(.29,.33,.44);
        #ifdef TERAS
          vec2 derz=abs(fract(p/1.28)-.5);
          float iz=length(fwidth(p));
          k=1.-.31*smoothstep(.47,.5,max(derz.x,derz.y))*(1.-smoothstep(.03,.23,iz));
          renk=mix(renk,vec3(.027,.038,.06),.74*smoothstep(.87,.98,leke));
        #endif
        gl_FragColor=vec4(renk*k*(.61+.52*leke),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
`
  });
}

// Köprüleri iki kıyı ankrajı arasında yerel bir eksende kur.
// Tüm ayaklar, kemerler, gergiler ve lambalar tek malzeme tamponunda.
function kopruler(sahne,takim,optik) {
  const grup=new THREE.Group();
  grup.name='Haliç köprüleri';
  const w=atolye(grup,{kopru:takim?kentMalzemesi(takim,optik,'boya',true):
    new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true})},!!takim);
  const govde=[.049,.042,.047], celik=[.19,.174,.175], lamba=[3.4,1.26,.26];
  function kur([x,z,X,Z],metro) {
    const uzun=Math.hypot(z-Z,X-x),a=Math.atan2(x-X,z-Z);
    const y=deniz+(metro?13.5:8.8),b=metro?6.1:10.7;
    const v=(t,h=0,d=0)=>V(x+(X-x)*t+d*Math.cos(a),y+h,z+(Z-z)*t-d*Math.sin(a));
    const kutu=(t,h,d,en,boy,derinlik,k)=>w.kutu('kopru',v(t,h,d),en,boy,derinlik,a,k);
    kutu(.5,0,0,2*b,1.64,uzun,govde);
    for(const s of [-1,1]) {
      kutu(.5,.97,s*b,.29,.51,uzun,celik);
      for(let i=1;i<36;i++) {
        const t=i/36;
        kutu(t,2.27,s*(b-.39),.128,3,.128,govde);
        kutu(t,3.76,s*(b-.39),.45,.32,.7,lamba);
      }
    }
    if(metro) {
      for(const t of [.266,.734]) {
        kutu(t,-7,0,14,13,7,govde);
        kutu(t,13,0,3.8,30,4.1,celik);
        w.cubuk('kopru',v(t,27),v(t,41),1.1,[.4,.36,.32]);
        kutu(t,41,0,1,.72,1,[2.4,.33,.15]);
        for(const s of [-1,1]) for(let i=1;i<=11;i++) {
          const l=t+s*i*.0206;
          for(const d of [-1,1]) w.cubuk('kopru',v(t,25+i*1.33),v(l,1,d*5.9),.126,[.44,.41,.39],4);
        }
      }
      return;
    }
    const n=12;
    for(let i=0;i<=n;i++) {
      kutu(i/n,-5,0,2*b+.48,9.24,3.26,govde);
      if(i===n) continue;
      for(const s of [-1,1]) {
        for(let j=0;j<10;j++) {
          const l=(i+j/10)/n,h=l+1/(10*n);
          const u=-4.87+3.28*Math.sin(pi*j/10),U=-4.87+3.28*Math.sin(pi*(j+1)/10);
          const d=s*b;
          w.yuz('kopru',v(l,-.65,d),v(h,-.65,d),v(h,U,d),v(l,u,d),govde);
          w.yuz('kopru',v(l,u,d),v(h,U,d),v(h,U),v(l,u),[.63,.21,.042]);
          w.cubuk('kopru',v(l,u,d),v(h,U,d),.125,[2.1,.73,.128],4);
        }
        if(i<4 || i>=8) {
          kutu((i+.5)/n,-4.42,s*(b-2.1),2,4,uzun/n-3.1,govde);
          for(let j=1;j<8;j++) kutu((i+j/8)/n,-4.36,s*(b-1),.28,1.57,1.83,[1.22,.4,.073]);
        }
      }
    }
  }
  kur(galata,false);
  kur(metro,true);
  w.bitir();
  sahne.add(grup);
}

// Filmde cam düzlemi, cephenin 21 cm gerisinde. Kasa ve kayıtlar cama yakın.
// Derinlik, kat yüksekliği ve açıklık genişliği her örneğin matrisinden gelir.
function soveKalibi() {
  const grup=new THREE.Group();
  const w=atolye(grup,{tas:new THREE.MeshBasicMaterial()},true);
  {
    // Gömülü arka yüz ve birleşim kapakları olmadan pahlı profil çıkar.
    function profil(dikey,u,boy,en,arka,on,ton,kapak=false){
      const r=en/2,h=boy/2,pah=Math.min(.012,en*.19);
      const nokta=(t,l,z)=>dikey?V(u+l,t,z):V(t,u+l,z);
      const kesit=[[-r,arka],[-r,on-pah],[-r+pah,on],[r-pah,on],[r,on-pah],[r,arka]];
      for(let i=1;i<kesit.length;i++){
        const al=t=>nokta(t,...kesit[i-1]),ust=t=>nokta(t,...kesit[i]);
        w.yuz('tas',al(-h),al(h),ust(h),ust(-h),ton*[.68,.89,1,1.1,.81][i-1]);
      }
      if(kapak) for(const t of [-h,h])
        w.yuz('tas',nokta(t,-r,arka),nokta(t,r,arka),nokta(t,r,on-pah),nokta(t,-r,on-pah),ton*.68);
    }
    for(const s of [-1,1]) {
      profil(true,s*.477,1,.046,0,.08,.38);
      profil(false,s*.478,.91,.044,0,.087,.42);
    }
    profil(true,0,.922,.042,0,.064,.43);
    profil(false,.22,.924,.036,0,.056,.4);
    for(const s of [-1,1]){
      // Yanaklar ve lento açıklığı duvara kadar kapatır.
      const x=s*.5;
      w.yuz('tas',V(x,-.5,0),V(x,.5,0),V(x,.5,.216),V(x,-.5,.216),.39);
      profil(true,s*.54,1.024,.087,.206,.273,.93);
      profil(false,s*.53,1.21,.063,0,.31,s>0?.84:1.07,true);
    }
    profil(false,-.56,1.31,.048,.206,.423,1.36,true);
    profil(false,-.587,1.21,.018,.346,.39,.32);
    w.bitir();
    return grup.children[0].geometry;
  }
}

export function sehirKur(sahne,rota,veri,takim,optik,modeller,olculer) {
  kopruler(sahne,takim,optik);
  const kalip={
    cam:new THREE.BoxGeometry(),
    simit:new THREE.TorusGeometry(.086,.021,5,14).rotateX(Math.PI/2),
    dal:new THREE.CylinderGeometry(.27,.5,1,8),
    ahsap:new THREE.BoxGeometry(),pas:new THREE.CylinderGeometry(.5,.5,1,10),
    kepenk:new THREE.BoxGeometry(),minare:new THREE.CylinderGeometry(.5,.5,1,24),
    pabuc:new THREE.CylinderGeometry(.31,.5,1,16),
    isik:new THREE.BoxGeometry(),yansima:new THREE.BoxGeometry(),
    tente:new THREE.BoxGeometry().scale(1,.135,1.33).rotateX(.29),
    canak:new THREE.SphereGeometry(.5,8,5).rotateX(-.48),
    teker:new THREE.CylinderGeometry(.5,.5,1,8).rotateZ(pi/2),
    semsiye:new THREE.ConeGeometry(.5,1,8),
    tac:new THREE.IcosahedronGeometry(.5,0),far:new THREE.BoxGeometry(),blok:new THREE.BoxGeometry(),uzak:new THREE.BoxGeometry(),
    kutu:new THREE.BoxGeometry(),sove:soveKalibi(),
    cati:new THREE.CylinderGeometry(.27,.707,1,4).rotateY(pi/4),
    depo:new THREE.CylinderGeometry(.5,.5,1,10),
    kubbe:new THREE.SphereGeometry(.5,20,10,0,2*pi,0,pi/2),
    tepe:new THREE.SphereGeometry(.5,10,4,0,2*pi,0,pi/2),
    sivri:new THREE.ConeGeometry(.5,1,10)
  };
  const gruplar={}, isiklar=[];
  const ekle=(ad,x,y,z,w,h,d,renk,a=0,egim=0)=>{
    (gruplar[ad]??=[]).push({x,y,z,w,h,d,renk,a,egim});
  };
  const isik=(x,y,z)=>isiklar.push(x,y,z);
  const atlas=!globalThis.document?.createElementNS?new THREE.Texture():
    new THREE.TextureLoader().load(new URL('../doku/galata-atlas.png',import.meta.url).href);
  atlas.wrapS=atlas.wrapT=THREE.RepeatWrapping;
  const yuzeyS=!globalThis.document?.createElementNS?new THREE.Texture():
    new THREE.TextureLoader().load(new URL('../doku/galata-yuzey.png',import.meta.url).href);
  yuzeyS.wrapS=yuzeyS.wrapT=THREE.RepeatWrapping;
  atlas.anisotropy=yuzeyS.anisotropy=4;
  const aydinlik=aydinlatma(),saat={value:0};
  const kot=araziKur(sahne,veri,ekle,isik,aydinlik);
  const hayat=ambiyansKur(sahne,ekle,aydinlik,kot);
  const {ana,trafik,yayaHat}=sokakKur(sahne,veri,kot,ekle,isik,aydinlik,hayat);

  function cami(x,z,y,k) {
    const tas=0x897462, maden=0x797677;
    function parca(ad,u,h,v,w,b,d,renk=tas) {
      const a=.56;
      ekle(ad,x+k*(u*Math.cos(a)+v*Math.sin(a)),y+k*h,z+k*(v*Math.cos(a)-u*Math.sin(a)),k*w,k*b,k*d,renk,a);
    }
    parca('blok',0,-28,0,55,94,43);
    parca('depo',0,22,0,37,11,37);
    parca('kubbe',0,27,0,38,32,38,maden);
    parca('sivri',0,45,0,1.3,7,1.3);
    if(takim){
      // Kasnak halkaları, payandalar ve iki sıra aydınlık açıklık.
      for(const h of [17.9,19.1]) parca('kutu',0,h,0,56.2,.73,44.4,0x534543);
      for(const h of [24.3,26.7]) parca('depo',0,h,0,38.1,.76,38.1,0x524847);
      for(const s of [-1,1]){
        for(let i=-4;i<=4;i++) {
          parca('kutu',i*5.92,5.3,s*21.52,1.48,21.42,2.87,0x403739);
          parca('kutu',s*27.48,5.3,i*4.61,2.54,21.42,1.13,0x403739);
        }
        for(let i=-8;i<=7;i++) for(const h of [7.3,12.15]){
          const t=(i+.5)*2.96,v=i%4===1?0x3b2e30:0xb57842;
          parca('kutu',t,h,s*21.57,1.05,2.23,.27,v);
          parca('kubbe',t,h+1.1,s*21.57,1.06,1.17,.31,v);
        }
      }
    }
    for(let i=0;i<8;i++) {
      const u=Math.sin(i*pi/4)*20,v=Math.cos(i*pi/4)*17;
      parca('kubbe',u,19,v,18,18,18,maden);
    }
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const u=i*35,v=j*28,h=j===1?54:68;
      parca('depo',u,h/2-32,v,2.87,h+64,2.87,0xad916e);
      for(const b of [h-25,h-13,h-4]) {
        parca('depo',u,b,v,4.81,1.36,4.81,0xe1b577);
        isik(x+k*(u*Math.cos(.56)+v*Math.sin(.56)),y+k*b,z+k*(v*Math.cos(.56)-u*Math.sin(.56)));
      }
      parca('sivri',u,h+7,v,4.32,15,4.32,maden);
    }
  }
  // Süleymaniye ve uzaktaki daha küçük kubbe kümeleri.
  for(const [x,z,k] of [[353,-985,.84],[107,-966,.61],[584,-886,.66]])
    cami(x,z,kot(x,z)+16,k);

  const basit=ayrinti(aydinlik,atlas);
  const catilar=kiremit(false,true);
  const disDuvar=cephe(saat,takim,optik,aydinlik,atlas,yuzeyS);
  const sacMalzeme=new THREE.MeshBasicMaterial({color:new THREE.Color(.23,.268,.349)});
  sacMalzeme.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float oluk=vUv.x*40.;
      diffuseColor.rgb*=.88+.12*cos(6.283185*oluk)*(1.-smoothstep(.22,.65,fwidth(oluk)));
`);
  };
  sacMalzeme.defines={USE_UV:1};
  const duvar=cephe(saat,takim,optik,aydinlik,atlas,yuzeyS);
  duvar.vertexColors=true;
  const dam=kiremit();
  sacMalzeme.vertexColors=true;
  mahalleKur(sahne,veri,kot,ana,rota,ekle,duvar,dam,sacMalzeme,kiremit(true),hayat,yayaHat);
  const yayalar=insanKur(sahne,rota,hayat.bitir(),aydinlik,modeller,olculer);
  const yuzey={
    cam:new THREE.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false}),
    isik:new THREE.MeshBasicMaterial({color:new THREE.Color(1.65,1.44,1.24)}),
    yansima:new THREE.MeshBasicMaterial({transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}),
    far:new THREE.MeshBasicMaterial({color:new THREE.Color(3.6,2.5,1.6)}),uzak:disDuvar,cati:catilar,
    sove:ayrinti(aydinlik,atlas,'sove')};
  for(const ad of ['ahsap','pas','kepenk']) yuzey[ad]=ayrinti(aydinlik,atlas,ad);
  yuzey.minare=yuzey.pabuc=ayrinti(aydinlik,atlas,'tas');
  yuzey.sivri=yuzey.kubbe=ayrinti(aydinlik,atlas,'kursun');
  const mat=new THREE.Matrix4(),q=new THREE.Quaternion(),yAxis=V(0,1,0);
  function ornekle(ad,liste) {
    const mesh=new THREE.InstancedMesh(kalip[ad],yuzey[ad]??basit,liste.length);
    mesh.name='Şehir / '+ad;
    if(ad==='uzak'||ad==='cati') mesh.userData.uzak=true;
    liste.forEach(({x,y,z,w,h,d,renk,a,egim},i)=>{
      mat.compose(V(x,y,z),egim?q.setFromEuler(new THREE.Euler(egim,a,0,"YXZ")):q.setFromAxisAngle(yAxis,a),V(w,h,d));
      mesh.setMatrixAt(i,mat);
      mesh.setColorAt(i,new THREE.Color(renk));
    });
    sahne.add(mesh);
  }
  for(const [ad,liste] of Object.entries(gruplar)) ornekle(ad,liste);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(isiklar,3));
  sahne.add(new THREE.Points(g,new THREE.PointsMaterial({
    size:2.24,sizeAttenuation:false,color:new THREE.Color(2.48,.94,.23)
  })));
  const yasam=yasamKur(sahne,takim,optik,trafik);
  return (t,kamera)=>{saat.value=t*pi/16;yasam(t);yayalar(t,kamera);};
}
