import {meydanKur} from './meydan.js';
import {yokusKur} from './yokus.js';
import * as T from 'three';
import {tohumlu} from '../motor.js';
import {deniz} from './sehir-parseller.js';

const adlar=['KAFE','ÇAY','BÜFE','MÜZİK EVİ','HEDİYELİK','KİTAP','HALI','BAKKAL','ECZANE',
  'LOKANTA','BALIKÇI','HIRDAVAT','MEYHANE','OTEL','ATM','+','O','T','E','L'];
const fon=['#653530','#344c41','#26384a','#633f32','#6a5b40','#413a39'];
function yazilar(){
  const tuval=document.createElement('canvas');
  tuval.width=1024;tuval.height=2560;
  const g=tuval.getContext?.('2d');
  if(!g) return new T.Texture();
  g.textAlign='center';g.textBaseline='middle';
  adlar.forEach((ad,i)=>{
    const y=i*128;
    g.fillStyle=i===15?'#123623':i===8?'#782321':fon[i%fon.length];
    g.fillRect(0,y,1024,128);
    g.strokeStyle='#b7986c';g.lineWidth=2;g.strokeRect(10,y+7,1004,114);
    g.fillStyle=i===15?'#58ff83':'#ffe2ad';
    g.font='bold 86px Arial, sans-serif';
    g.save();g.translate(512,y+68);
    g.scale((i>15?595:820)/g.measureText(ad).width,1);
    g.fillText(ad,0,0);g.restore();
  });
  const map=new T.CanvasTexture(tuval);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function ambiyansKur(sahne,ekle,aydinlik,kot){
  const r=tohumlu(10001),sec=a=>a[Math.floor(r()*a.length)];
  const pos=[],uv=[],haleler=[],insanlar=[],teller=[];
  const hale=(x,y,z)=>haleler.push(x,y,z);
  const isik=(x,y,z,w,h,d,k=0xffc285,a=0)=>ekle('isik',x,y,z,w,h,d,k,a);
  const yokus=yokusKur(sahne,kot,ekle,aydinlik,hale,teller);
  function levha(nokta,u,y,d,w,h,i,dik=false,ters=false){
    const p=(s,t)=>{
      const [x,z]=nokta(u+(dik?0:s*w),d+(dik?s*w:0));
      pos.push(x,y+t*h,z);
      uv.push(.01+.98*((ters?-s:s)+.5),1-(i+.5-t*.92)/20);
    };
    p(-.5,-.5);p(.5,-.5);p(.5,.5);p(-.5,-.5);p(.5,.5);p(-.5,.5);
  }
  function dukkan({nokta,parca,L,dy,taban,h,w,acik,yakin,detay,otel,sokakta,dar,no,ang}){
    const [x,z]=nokta(L/2,.2);
    const i=sokakta?(!dar&&[75,1861,1559].includes(no)?0:[0,2,4,12][no%4]):otel?13:z< -185?sec([9,10,11,12,2,0,7,8]):sec([0,0,1,2,3,4,5,6,7,8,12]);
    const boy=Math.min(.68,dy*.205);
    if(!sokakta) levha(nokta,L/2,taban+dy-.42,.23,Math.min(2.4,L*.64),boy*.66,i);
    if(!detay) return;
    if(!sokakta) parca(L/2,dy-.42,.108,Math.min(2.46,L*.68),boy*.7,.22,0x493d34);
    if(acik){
      for(let u=1;u<L;u+=2.6) aydinlik.vitrin(...nokta(u,.7));
    }
    if(!yakin) return;
    const metal=0x312e2d;
    if(!sokakta&&(otel||h>18&&L>13&&r()<.06)){
      parca(.27,h-2.75,.63,.19,5.5,1.12,0x582b28);
      for(let j=0;j<4;j++) levha(nokta,.38,taban+h-1.04-j*1.14,.64,.98,.88,16+j,true,true);
    }
    if(!acik) return;
    const u=w/2;
    parca(u,.1,.26,1.53,.2,.69,0xa09c93);
    parca(u,1.22,-.29,1.34,2.45,.06,0x60402b,'ahsap');
    parca(u,1.35,-.24,1.06,1.88,.04,0x98613b,'isik');
    for(const s of [-1,1]) parca(u+s*.63,1.23,-.12,.12,2.46,.36,metal);
    parca(u,2.42,-.12,1.38,.13,.36,metal);
    const f=sokakta?(i===2?0xac2924:i===0?0x55222a:0x412d26):sec([0x893e37,0x436453,0x354664,0xc7b794]);
    if(sokakta){
      const D=dar?.69:1.28;
      parca(L/2,dy-.39,D/2,L-.15,1,D/1.31,f,'tente');
      parca(L/2,dy-.66,D,L-.15,.21,.045,f);
      levha(nokta,L/2,taban+dy-.65,D+.026,i===4?1.39:.83,.19,i);
      parca(L-.48,2.55,.33,.05,.055,.66,metal);
      for(const s of [-1,1]) levha(nokta,L-.48+s*.008,taban+2.31,.42,.51,.37,i,true,s>0);
      const t=L*.64;
      if(i===2){
        parca(t,.73,.36,1.96,.79,.66,0x955f39,'ahsap');
        for(let j=-1;j<=1;j++){
          parca(t+j*.64,1.15,.36,.61,.18,.62,0xc28b57);
          for(let m=0;m<35;m++){
            const u=m%5,v=Math.floor(m/5)%5;
            parca(t+j*.64+(u-2)*.108,1.27+.095*Math.floor(m/25),.36+(v-2)*.107,
              .124,.13,.119,j===0?0xcb3830:m%3?0xff9321:0xf6b73a,'tac');
          }
        }
      }else if(i===4){
        parca(t,2.06,.38,2.67,.043,.043,metal);
        for(let j=-3;j<=3;j++){
          const u=t+j*.35,k=[0xb85844,0x2b716e,0xd19638,0xe6c582][j+3&3];
          parca(u,1.41,.38,.34,1.28,.069,k);
          for(let m=0;m<4;m++) parca(u, .83+m*.083,.42,.34,.026,.02,0xf0cea1);
          if(j%2){
            parca(u,2.24,.57,.029,.47,.024,metal);
            parca(u,2.01,.57,.18,.23,.18,0xffb253,'isik');
          }
        }
      }else if(i===12){
        for(let u=.12;u<L;u+=.17) parca(u,.55,.12,.154,.83,.19,0x593421,'ahsap');
        for(let u=.15;u<L;u+=w) parca(u,1.4,.12,.19,2.8,.23,0x462919,'ahsap');
        levha(nokta,t,taban+1.64,.25,1.12,.27,12);
      }
      if(dar){
        for(let j=-4;j<=4;j++) parca(w*1.5+j*.17,1.41,.14,.027,1.92,.034,0xe2ddcf);
        for(let j=0;j<3;j++) parca(w*1.5,.59+j*.81,.14,1.45,.042,.052,0xe2ddcf);
      }
      parca(.23,2.32,.42,.16,.32,.16,0xffc17c,'isik');
      const [a,b]=nokta(.23,.43);hale(a,taban+2.3,b);
      parca(L-.35,.55,.39,.46,.45,.46,0xa25438,'pabuc');
      parca(L-.35,.98,.39,.59,.69,.55,0x607e3b,'tac');
      if(i!==0||dar) return;
    }
    if(!sokakta&&r()<.79){
      const n=r()<.52?Math.min(35,Math.ceil(L/.38)):1;
      for(let j=0;j<n;j++) parca((j+.5)*L/n,dy-.86,.66,L/n,1,1,j%2?0xd8c7a4:f,'tente');
      parca(L/2,dy-1.12,1.29,L,.22,.07,f);
    }
    if(!sokakta&&(i===8||r()<.53)){
      parca(L-.35,3.56,.72,.08,.08,1.44,metal);
      parca(L-.35,3.09,.82,.13,.89,1.09,metal);
      for(const s of [-1,1]) levha(nokta,L-.35+s*.072,taban+3.09,.82,1.06,.84,i===8?15:i,true,s>0);
    }
    if(r()<.09) parca(L/2,dy-.79,.28,L*.91,.042,.047,0xff714d,'isik');
    if(!sokakta&&L>6&&r()<.1){
      parca(L-.68,1.04,.34,1.1,2.08,.66,0x374961);
      levha(nokta,L-.68,taban+1.84,.68,1,.39,14);
      parca(L-.68,1.29,.68,.68,.42,.04,0x87bbcc,'isik');
    }
    parca(.2,2.4,.27,.1,.09,.53,metal);
    parca(.2,2.22,.49,.19,.34,.19,0xffbe71,'isik');
    const [X,Z]=nokta(.2,.63);hale(X,taban+2.2,Z);
    if(![0,1,9,10,12].includes(i)||L<5) return;
    for(let t=3;t<L-.8;t+=2.4){
      const [a,b]=nokta(t,1.53),y=kot(a,b)-taban+(Math.hypot(a,b)<22.5?.35:.17);
      if(sokakta&&t<L-1.5){
        const [x,z]=nokta(t-.66,1.53);
        yokus.kisi(x,z,y+taban,ang+Math.PI/2,true);
      }
      parca(t,y+.38,1.53,.09,.76,.09,metal);
      parca(t,y+.78,1.53,.76,.07,.73,0xb58e68);
      for(const s of [-1,1]){
        parca(t+s*.66,y+.24,1.53,.36,.47,.39,0x604437);
        parca(t+s*.84,y+.69,1.53,.055,.46,.39,0x916344);
      }
      if(!sokakta&&r()<.36){
        parca(t,y+1.1,1.53,.045,2.2,.045,metal);
        parca(t,y+2.26,1.53,2.05,.47,2.05,f,'semsiye');
      }
    }
    parca(L-.39,.33,.9,.51,.59,.51,0x9c5943);
    parca(L-.39,.88,.9,.77,.83,.77,0x486043,'tac');
  }

  function sokak(u,v,y,a,dar,l,mesafe,radius){
    if(mesafe>245) return;
    const c=Math.cos(a),s=Math.sin(a);
    const yer=(d,t)=>[u+c*d+s*t,v-s*d+c*t];
    if(dar&&l>9&&r()<.105){
      for(let j=-4;j<=4;j++){
        const [x,z]=yer(j*.78,0),h=y+5.5+j*j*.046;
        if(j<4){
          const [X,Z]=yer((j+1)*.78,0);
          teller.push(x,h,z,X,y+5.5+(j+1)**2*.046,Z);
        }
        isik(x,h-.1,z,.108,.16,.108);
        if(j%2===0) hale(x,h-.1,z);
      }
    }
    if(r()<.19&&insanlar.length<420){
      const d=dar?(r()-.5)*1.67:(r()<.5?-1:1)*(radius+.73);
      const [x,z]=yer(d,0);
      insanlar.push({x,z,a,c,s,b:6.283*r(),boy:.88+.2*r(),adim:l>7&&r()<.61?Math.min(2,l*.21):0,
        h:dar?.14:.32,egim:(kot(x+s,z+c)-kot(x-s,z-c))*.5,y:kot(x,z)});
    }
    if(!dar&&r()<.037){
      const [x,z]=yer(radius-.48,0);
      for(const t of [-.57,.57]) ekle('teker',x+s*t,y+.26,z+c*t,.19,.51,.51,0x222126,a);
      ekle('kutu',x,y+.54,z,.43,.42,1.18,0x823f32,a);
      ekle('kutu',x+s*.55,y+.88,z+c*.55,.07,.7,.07,0x373438,a);
      ekle('kutu',x+s*.55,y+1.22,z+c*.55,.65,.06,.06,0x373438,a);
    }
  }
  function rihtim(){
    // OSM kıyı kenarı (134.7, -439.1) ile (197.1, -422.1) arasında.
    const a=Math.atan2(-17,-62.4),c=Math.cos(a),s=Math.sin(a);
    function parca(u,y,d,w,h,l,k,ad='kutu'){
      ekle(ad,-166+c*u+s*d,deniz+y,-430.6-s*u+c*d,w,h,l,k,a);
    }
    parca(0,.55,2.5,64,1.7,8,0x817875);
    parca(0,.59,10,18,1.57,9,0x685a53);
    parca(0,3.35,7,14,4,6,0xb1a491);
    parca(0,5.52,7,15,.43,7,0x544444);
    for(const d of [3.98,10.02]) for(let j=-6;j<=6;j+=2)
      parca(j,3.5,d,1.58,1.82,.08,0xdb9856,'isik');
    for(let i=-3;i<=3;i++){
      const d=i?6:14;
      parca(i*9,3.48,d,.11,4.2,.11,0x282629);
      parca(i*9,5.65,d,.43,.32,.43,0xffb760,'isik');
      hale(-166+c*i*9+s*d,deniz+5.65,-430.6-s*i*9+c*d);
      for(let j=0;j<22;j++) parca(i*9+r()-.5,.16,d+1+j*.49,.36+r()*1.1,.018,.09+r()*.23,0xaf6932,'yansima');
    }
    for(const u of [-23,-13,13,23]){
      parca(u,.37,11,3,1.33,8,0xe4d7bc);
      parca(u,1.09,11,3.12,.19,8.2,0x394555);
      parca(u,1.89,10,2.37,1.57,3.5,0xc6bfb2);
      parca(u,2.1,10,2.43,.65,3.6,0x343948);
      parca(u,3.64,10,.065,3,.065,0x423a35);
      parca(u,5.18,10,.13,.19,.13,0xffcb87,'isik');
      parca(u,1.23,6.67,.045,.04,1.14,0x68574a);
    }
  }
  function bitir(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const tabela=new T.Mesh(g,new T.MeshBasicMaterial({map:yazilar(),side:T.DoubleSide,color:new T.Color(1.31,1.22,1.12)}));
    tabela.name='Dükkân tabelaları';sahne.add(tabela);
    const tel=new T.BufferGeometry();
    tel.setAttribute('position',new T.Float32BufferAttribute(teller,3));
    sahne.add(new T.LineSegments(tel,new T.LineBasicMaterial({color:0x231f20})));
    const hg=new T.BufferGeometry();
    hg.setAttribute('position',new T.Float32BufferAttribute(haleler,3));
    sahne.add(new T.Points(hg,new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        void main(){
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=clamp(1800./max(1.,gl_Position.w),1.,86.);
        }
`,
      fragmentShader:`
        void main(){
          float k=max(0.,1.-2.*length(gl_PointCoord-.5));
          gl_FragColor=vec4(1.,.48,.14,.18*k*k*k);
        }
`
    })));
    const model=new T.BufferGeometry(),p=[],renk=[];
    function kutu(x,y,w,h,d,k){
      const geo=new T.BoxGeometry(w,h,d).translate(x,y,0).toNonIndexed();
      p.push(...geo.attributes.position.array);
      for(let j=0;j<geo.attributes.position.count;j++) renk.push(k,k,k);
    }
    kutu(0,1.1,.43,.71,.28,.63);kutu(0,1.61,.226,.28,.225,1.24);
    for(const s of [-1,1]){
      kutu(s*.11,.39,.16,.78,.19,.22);kutu(s*.257,1.07,.098,.57,.155,.43);
    }
    model.setAttribute('position',new T.Float32BufferAttribute(p,3));
    model.setAttribute('color',new T.Float32BufferAttribute(renk,3));
    const yayalar=new T.InstancedMesh(model,new T.MeshBasicMaterial({vertexColors:true}),insanlar.length);
    yayalar.name='Yayalar';yayalar.frustumCulled=false;yayalar.userData.hareketli=true;
    insanlar.forEach((q,j)=>yayalar.setColorAt(j,new T.Color(sec([0x554743,0x646878,0x97654a,0x454347,0x877d68]))));
    sahne.add(yayalar);
    const o=new T.Object3D();
    function ilerle(t){
      insanlar.forEach(({x,z,a,c,s,b,boy,adim,h,y,egim},j)=>{
        const f=t*Math.PI/8+b,d=adim*Math.sin(f);
        o.position.set(x+s*d,y+h+egim*d+(adim?.022*Math.sin(f*24):0),z+c*d);
        o.rotation.y=a+(adim?Math.atan2(.085,Math.cos(f)):b);
        o.scale.setScalar(boy);o.updateMatrix();yayalar.setMatrixAt(j,o.matrix);
      });
      yayalar.instanceMatrix.needsUpdate=true;
    }
    const yuru=yokus.bitir();
    ilerle(0);return t=>{ilerle(t);yuru(t);};
  }
  meydanKur(ekle,aydinlik,hale,yokus.kisi,levha);
  rihtim();
  return {dukkan,sokak,hale,bitir};
}
