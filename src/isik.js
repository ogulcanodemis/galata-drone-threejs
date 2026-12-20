import * as THREE from 'three';

export function isikKur(sahne,renderer,o,kesit,film=false) {
  const kaynaklar=[];
  sahne.add(new THREE.HemisphereLight(0xb7bde5,0x978075,kesit?1.12:.44));
  function projektor(renk,guc,aci,yumusak,konum,hedef) {
    const l=new THREE.SpotLight(renk,guc,51,aci,yumusak,2);
    l.position.set(...konum);
    l.target.position.set(...hedef);
    sahne.add(l,l.target);
    kaynaklar.push(l);
    return l;
  }
  // Ön sağdaki geniş demet kemerleri, yandaki demet silueti aydınlatır.
  // Alçaktaki iki ışık gövdenin farklı yüzlerinde çatı çizgisinden yukarı süzülür.
  const spot=projektor(0xff6b18,1730,.615,.76,[4.8,-7.8,18.2],[.9,4.25,7.8]);
  const yan=projektor(0xff761d,1340,.57,.78,[19,-6.7,7.4],[6.5,4.7,4]);
  projektor(0xff913e,2240,.47,.84,[-18,-22,8.5],[-6.8,-6,3.4]);
  projektor(0xff7e27,2010,.51,.8,[-2,-20,19],[1,-4,8.1]);
  spot.castShadow=true;
  spot.shadow.mapSize.set(2048,2048);
  spot.shadow.camera.near=3.5;
  spot.shadow.camera.far=51;
  spot.shadow.normalBias=.016;
  spot.shadow.bias=-.0001;
  spot.shadow.intensity=.84;
  spot.shadow.radius=1.5;
  if(film) {
    spot.shadow.intensity=.95;
    spot.shadow.normalBias=.008;
    yan.shadow.mapSize.set(1536,1536);
    yan.shadow.normalBias=.011;
    yan.shadow.bias=-.00012;
    yan.shadow.camera.near=3;
    yan.shadow.radius=1.65;
    yan.castShadow=true;
  }
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  function pratik(renk,guc,erim,x,y,z) {
    const l=new THREE.PointLight(renk,guc,erim,2);
    l.position.set(x,y,z);
    sahne.add(l);
  }
  pratik(0xffe6c7,13,5.8,o.maket.x,4.45,o.maket.z);
  pratik(0xffd9aa,8,4.9,3.1,4,-2.8);
  pratik(0xffe2c6,12,5.1,o.kova.x,4.28,1.52);
  pratik(0xffe5c5,9,5.4,-2.09,o.kat+3.01,-2.63);
  pratik(0xffdfaf,7,5.1,2.36,o.kat+3.1,1.07);
  const merkez=kaynaklar.map(l=>l.position.clone());
  return {kaynaklar,ornek(i=-1,adet=9) {
    // Her alt karede disk üzerinde bir noktadan iki yumuşak gölge.
    const a=i*2.39996323, r=i<0?0:.32*Math.sqrt((i+.5)/adet);
    for(let j=0;j<2;j++){
      const p=kaynaklar[j].position.copy(merkez[j]);
      p.x+=r*Math.cos(a+j);
      p.z+=r*Math.sin(a+j);
    }
    renderer.shadowMap.needsUpdate=true;
  }};
}
