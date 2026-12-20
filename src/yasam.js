import {galata,deniz} from './sehir-parseller.js';
import * as THREE from 'three';
import {atolye,V,pi} from '../kitaplik/galata-kulesi/atolye.js';
import {tohumlu} from '../motor.js';
import {kentMalzemesi} from './mahalle.js';

function arac(film,metal) {
  const g=new THREE.Group();
  const w=atolye(g,{otomobil:metal},film);
  const kutu=(x,y,z,W,H,D,k)=>w.kutu('otomobil',V(x,y,z),W,H,D,0,k);
  const sac=[.097,.082,.087],lastik=[.008,.007,.014],cam=[.017,.028,.054];
  kutu(0,.49,0,1.76,.55,4.02,sac);
  kutu(0,.82,.12,1.69,.24,3.55,sac);
  kutu(0,1.09,-.14,1.46,.53,2.11,cam);
  kutu(0,1.38,-.14,1.47,.132,1.77,sac);
  for(const s of [-1,1]) {
    kutu(s*.723,1.135,-.11,.076,.58,.111,sac);
    kutu(s*.62,.58,2.031,.401,.221,.079,[12,8,3.6]);
    kutu(s*.62,.59,-2.027,.426,.156,.071,[5.8,.16,.035]);
    for(const z of [-1.26,1.28]) w.cubuk('otomobil',V(.71*s,.31,z),V(.927*s,.31,z),.315,lastik,10);
  }
  w.bitir();
  return g.children[0];
}

function marti(saat,m) {
  const g=new THREE.Group();
  const w=atolye(g,{kanat:m});
  w.kure('kanat',V(),.121,[.32,.29,.32],.093);
  w.kure('kanat',V(0,.054,.183),.081,[.43,.41,.42]);
  w.cubuk('kanat',V(0,.035,.22),V(0,.035,.31),.019,[.32,.134,.027],5);
  for(const s of [-1,1]){
    const on=[V(0,.065,.132),V(s*.32,.157,.148),V(s*.61,.093,.091),V(s*.892,-.045,-.134)];
    const arka=[V(0,0,-.158),V(s*.32,.134,-.083),V(s*.61,.068,-.062),V(s*.892,-.045,-.134)];
    for(let i=0;i<3;i++)
      w.yuz('kanat',on[i],arka[i],arka[i+1],on[i+1],i===2?[.066,.059,.077]:[.35,.31,.33]);
    w.yuz('kanat',V(),V(.116*s,0,-.29),V(0,-.025,-.31),V(),[.21,.204,.23]);
  }
  w.bitir();
  const once=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'marti-kanat';
  m.onBeforeCompile=s=>{
    once.call(m,s);
    s.uniforms.ucus=saat;
    s.vertexShader='uniform float ucus;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float kuS=float(gl_InstanceID)*5.16;
      float aciS=sin(ucus*93.+kuS)*.51*smoothstep(.02,.73,sin(ucus*5.+kuS));
      transformed.y+=sin(aciS)*abs(position.x);
      transformed.x*=cos(aciS);
`);
  };
  return g.children[0];
}

export function yasamKur(sahne,takim,optik,trafik) {
  const film=!!takim;
  const yuzey=ad=>film?kentMalzemesi(takim,optik,ad,true):
    new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const rast=tohumlu(741),saat={value:0},grup=new THREE.Group();
  grup.name='Kıyı yaşamı';
  grup.userData.hareketli=true;
  const izler=[];
  const [x,z,X,Z]=galata;
  trafik.push([V(x,deniz+9.64,z),V(X,deniz+9.64,Z)]);
  for(const p of trafik){
    const yol=new THREE.CurvePath();
    for(let i=1;i<p.length;i++) yol.add(new THREE.LineCurve3(p[i-1],p[i]));
    const l=yol.getLength(),bolum=Math.max(1,Math.round(l/270));
    const adet=Math.max(1,Math.round(l/(32*bolum)));
    for(const s of [-1,1]){
      const bosluk=Array.from({length:adet},()=>rast()*.42);
      for(let i=0;i<adet*bolum;i++)
        izler.push({yol,s,bolum,u:(i+bosluk[i%adet])/(adet*bolum)});
    }
  }
  const hareket=(model,n,ad)=>{
    const m=new THREE.InstancedMesh(model.geometry,model.material,n);
    m.name=ad;
    m.frustumCulled=false;
    grup.add(m);
    return m;
  };
  const oto=hareket(arac(film,yuzey('boya')),izler.length,'Trafik');
  const far=hareket({
    geometry:new THREE.PlaneGeometry(5,7).rotateX(-pi/2).translate(0,.064,5.52),
    material:new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`
        varying vec2 v;
        void main(){
          v=uv;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }
`,
      fragmentShader:`
        varying vec2 v;
        void main(){
          float d=abs(abs(v.x-.5)-.124);
          float k=v.y*v.y*(1.-smoothstep(.012,.37-.27*v.y,d));
          gl_FragColor=vec4(.46,.33,.18,k);
        }
`
    })
  },izler.length,'Yola vuran farlar');
  const kus=hareket(marti(saat,yuzey('siva')),13,'Martılar');
  sahne.add(grup);
  const o=new THREE.Object3D();
  function ilerle(t) {
    const a=t*pi/16;
    saat.value=a;
    for(const [j,{yol,s,u,bolum}] of izler.entries()){
      // İki döşeme ucundaki geçiş yol ağzında kaybolur.
      const b=THREE.MathUtils.euclideanModulo(u+s*t/(32*bolum),1),d=1.93*s;
      const h=THREE.MathUtils.smoothstep(Math.min(b,1-b),0,.015);
      const p=yol.getPoint(b),yon=yol.getTangent(b),a=Math.atan2(yon.x,yon.z);
      o.position.set(p.x+Math.cos(a)*d,p.y-1.53*(1-h),p.z-Math.sin(a)*d);
      o.rotation.set(-s*Math.atan2(yon.y,Math.hypot(yon.x,yon.z)),s===1?a:a+pi,0,'YXZ');
      o.updateMatrix();oto.setMatrixAt(j,o.matrix);far.setMatrixAt(j,o.matrix);
    }
    for(let i=0;i<kus.count;i++){
      const b=a+i*.106+(i<6?0:2.92);
      o.position.set((i<6?-3:32)+(39+i*.82)*Math.sin(b),
        (i<6?11:-3)+Math.cos(i*2.4)*4+2.4*Math.sin(3*b), (i<6?29:-139)+55*Math.cos(b));
      o.rotation.set(.047*Math.cos(3*b),b+pi/2,.22+.13*Math.sin(b*7+i),'YXZ');
      o.updateMatrix();kus.setMatrixAt(i,o.matrix);
    }
    far.instanceMatrix.needsUpdate=kus.instanceMatrix.needsUpdate=oto.instanceMatrix.needsUpdate=true;
  }
  ilerle(0);
  return ilerle;
}
