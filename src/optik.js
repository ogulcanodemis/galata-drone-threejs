import * as THREE from 'three';
import {GTAOShader,generateMagicSquareNoise} from 'three/addons/shaders/GTAOShader.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

const V=THREE.Vector3;
export function optikKur() {
  function ayna() {
    return {doku:{value:null},matris:{value:new THREE.Matrix4()},pay:{value:0},kot:{value:0}};
  }
  return {
    su:ayna(),parke:ayna(), salon:{value:null},
    boy:{value:new THREE.Vector2(1,1)},ao:{value:null},etkin:{value:0}
  };
}

// Gök ve alt salon için bağımsız, eşit çözünürlüklü iki ışıklılık sondası.
// Yakın camlarda bakış yönüne göre iç ve dış küp haritası seçilir.
export function ortamKur(renderer,sahne,kule,optik) {
  const pmrem=new THREE.PMREMGenerator(renderer);
  const gok=new THREE.Scene();
  const kubbe=sahne.getObjectByName('Alacakaranlık').clone();
  kubbe.position.set(0,0,0);
  gok.add(kubbe);
  const ufuk=pmrem.fromScene(gok,0,.1,2400,{size:256});
  sahne.environment=ufuk.texture;
  sahne.environmentIntensity=.032;
  const gizli=[];
  sahne.traverseVisible(n=>{
    if(n.material?.transparent || n.name==='Haliç' || n.userData.hareketli) {
      gizli.push(n);
      n.visible=false;
    }
  });
  const oda=pmrem.fromScene(sahne,0,.06,2400,{size:256,position:new V(.28,1.87,.05)});
  for(const n of gizli) n.visible=true;
  optik.salon.value=oda.texture;
  kule.traverse(n=>{
    if(['celik','paslanmaz','maket','parke','cam'].includes(n.name)){
      n.material.envMap=oda.texture;
      n.material.envMapIntensity=.052;
    }
  });
  pmrem.dispose();
}

// Three Reflector'daki eğik yakın düzlem. Kamera pozisyonu ve yukarı
// vektörü yatay yüzeyden yansır. Alt taraftaki geometri kesilir.
export function yansit(kamera,y,ayna,matris) {
  const yon=kamera.getWorldDirection(new V());
  ayna.copy(kamera,false);
  ayna.position.y=2*y-kamera.position.y;
  ayna.up.set(0,1,0).applyQuaternion(kamera.quaternion);
  ayna.up.y*=-1;
  yon.y*=-1;
  ayna.lookAt(yon.add(ayna.position));
  ayna.updateMatrixWorld();
  const P=ayna.projectionMatrix, e=P.elements;
  e[8]*=-1;
  matris.multiplyMatrices(P,ayna.matrixWorldInverse);
  const duzlem=new THREE.Plane(new V(0,1,0),-y-.013).applyMatrix4(ayna.matrixWorldInverse);
  const d=new THREE.Vector4(...duzlem.normal.toArray(),duzlem.constant);
  const k=new THREE.Vector4((Math.sign(d.x)+e[8])/e[0],(Math.sign(d.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
  const carpan=d.dot(k);
  if(carpan<.001) return false;
  d.multiplyScalar(2/carpan);
  e[2]=d.x; e[6]=d.y; e[10]=d.z+1; e[14]=d.w;
  ayna.projectionMatrixInverse.copy(P).invert();
  return true;
}

export function aynalar(renderer,sahne,kamera,optik,kat) {
  const ayna=new THREE.PerspectiveCamera();
  const su=sahne.getObjectByName('Haliç'),parke=sahne.getObjectByName('parke');
  const gok=sahne.getObjectByName('Alacakaranlık');
  const hedef=[su,parke].map(()=>new THREE.WebGLRenderTarget(1,1,{
    type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
  }));
  function ciz(n,y,u,rt,pay) {
    u.pay.value=0;
    if(pay<=0 || !yansit(kamera,y,ayna,u.matris.value)) return;
    n.visible=false;
    gok.position.copy(ayna.position);
    renderer.setRenderTarget(rt);
    renderer.render(sahne,ayna);
    gok.position.copy(kamera.position);
    n.visible=true;
    u.doku.value=rt.texture;
    u.kot.value=y;
    u.pay.value=pay;
  }
  return {
    setSize(w,h) {for(const rt of hedef) rt.setSize(Math.ceil(w*.68),Math.ceil(h*.68));},
    render() {
      optik.etkin.value=0;
      const p=kamera.position, r=Math.hypot(p.x,p.z);
      const taban=p.y>kat?kat:0;
      const gecis=taban===0?1-THREE.MathUtils.smoothstep(p.y,kat-.58,kat):1;
      const pay=gecis*(1-THREE.MathUtils.smoothstep(r,5.7,8.8))*THREE.MathUtils.smoothstep(p.y-taban,.12,.64);
      optik.parke.pay.value=0;
      ciz(su,su.position.y,optik.su,hedef[0],1);
      ciz(parke,taban,optik.parke,hedef[1],pay);
      renderer.setRenderTarget(null);
    }
  };
}

// Derinlik ve kamera uzayında normaller. Arka plan, lambalar, su ve
// geçirgen yüzeyler ufuk hesabına girmez. Işığın dolaylı kısmına uygula.
export function ortamGolge(renderer,sahne,kamera,optik) {
  const harita=new THREE.WebGLRenderTarget(1,1,{
    minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,
    depthTexture:new THREE.DepthTexture(1,1)
  });
  const ara=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:false});
  const son=ara.clone();
  const normal=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});
  const u=THREE.UniformsUtils.clone(GTAOShader.uniforms);
  u.tNormal.value=harita.texture;
  u.tDepth.value=harita.depthTexture;
  u.tNoise.value=generateMagicSquareNoise(5);
  u.cameraProjectionMatrix.value=kamera.projectionMatrix;
  u.cameraProjectionMatrixInverse.value=kamera.projectionMatrixInverse;
  u.cameraWorldMatrix.value=kamera.matrixWorld;
  u.cameraNear.value=kamera.near;
  u.cameraFar.value=kamera.far;
  u.scale.value=1.26;
  u.distanceExponent.value=1.72;
  const gtao=new FullScreenQuad(new THREE.ShaderMaterial({
    ...GTAOShader,defines:{...GTAOShader.defines,SAMPLES:30},
    uniforms:u,depthTest:false,depthWrite:false,
    fragmentShader:GTAOShader.fragmentShader.replace('gl_FragColor = FRAGMENT_OUTPUT;',
      'gl_FragColor = vec4((isnan(ao)||isinf(ao)) ? 1. : ao, -viewPos.z,0.,1.);\n')
  }));
  const filtre=new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms:{ham:{value:ara.texture},norm:u.tNormal},
    depthTest:false,depthWrite:false,vertexShader:GTAOShader.vertexShader,
    fragmentShader:`
      uniform sampler2D ham,norm;
      varying vec2 vUv;
      void main(){
        vec2 c=texture2D(ham,vUv).rg, px=1./vec2(textureSize(ham,0));
        vec3 n=texture2D(norm,vUv).rgb*2.-1.;
        float toplam=0.,agirlik=0.;
        for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){
          vec2 t=vUv+vec2(x,y)*px;
          vec2 v=texture2D(ham,t).rg;
          float k=exp(-float(x*x+y*y)*.32-abs(c.g-v.g)/(.057+.014*c.g));
          k*=max(0.,dot(n,texture2D(norm,t).rgb*2.-1.));
          toplam+=k*v.r;agirlik+=k;
        }
        gl_FragColor=vec4(mix(toplam/max(.001,agirlik),1.,smoothstep(65.,140.,c.g)),c.g,0.,1.);
      }
`
  }));
  const disarida=[];
  sahne.traverse(n=>{
    if(n.isPoints||n.isLine||n.userData.gok||n.userData.uzak||n.material?.transparent ||
       ['Haliç','isik','ekran'].includes(n.name)) disarida.push(n);
  });
  return {
    setSize(w,h) {
      w=Math.ceil(w/2);h=Math.ceil(h/2);
      u.resolution.value.set(w,h);
      for(const t of [harita,ara,son]) t.setSize(w,h);
    },
    render() {
      const gizli=disarida.filter(n=>n.visible);
      for(const n of gizli) n.visible=false;
      const golge=renderer.shadowMap.needsUpdate;
      renderer.shadowMap.needsUpdate=false;
      sahne.overrideMaterial=normal;
      renderer.setRenderTarget(harita);
      renderer.render(sahne,kamera);
      sahne.overrideMaterial=null;
      renderer.shadowMap.needsUpdate=golge;
      for(const n of gizli) n.visible=true;
      const r=THREE.MathUtils.smoothstep(kamera.position.length(),10,43);
      u.radius.value=.51+.81*r;
      u.thickness.value=.39+.55*r;
      const renk=renderer.getClearColor(new THREE.Color()), alfa=renderer.getClearAlpha();
      renderer.setClearColor(0xffffff,1);
      renderer.setRenderTarget(ara);gtao.render(renderer);
      renderer.setRenderTarget(son);filtre.render(renderer);
      renderer.setClearColor(renk,alfa);
      optik.ao.value=son.texture;
      optik.etkin.value=1;
    }
  };
}
