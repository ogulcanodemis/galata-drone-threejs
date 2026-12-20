import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {tohumlu} from '../motor.js';

export async function insanYukle(oku){
  const yukleyici=new GLTFLoader();
  const adlar=['Female_Adult_01','Male_Adult_02','Female_Adult_04','Male_Adult_03',
    'Female_Adult_07','Male_Adult_04','Female_Adult_09','Male_Adult_07',
    'Female_Adult_12','Male_Adult_10','Female_Adult_14','Male_Adult_12'];
  return Promise.all(adlar.map(ad=>{
    const url=new URL('../varlik/insan/'+ad+'.glb',import.meta.url);
    return oku?yukleyici.parseAsync(oku(url),''):yukleyici.loadAsync(url.href);
  }));
}

function aydinlat(m,harita){
  m.envMapIntensity=.32;
  if(/opacity/i.test(m.name)){
    m.transparent=false;m.alphaTest=.38;m.side=T.DoubleSide;m.depthWrite=true;
  }
  m.customProgramCacheKey=()=>'rocketbox-14';
  m.onBeforeCompile=s=>{
    s.uniforms.vitrin={value:harita};
    s.vertexShader='varying vec3 insanYer;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      insanYer=(modelMatrix*vec4(transformed,1.)).xyz;
`);
    s.fragmentShader='varying vec3 insanYer;\nuniform sampler2D vitrin;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float l=texture2D(vitrin,insanYer.xz/2048.+.5).r*(1.-smoothstep(-34.,-28.,insanYer.y));
      outgoingLight=outgoingLight/(1.+.85*outgoingLight)+diffuseColor.rgb*(vec3(.13,.14,.17)+l*vec3(.74,.39,.16));
      #include <opaque_fragment>
`);
  };
}

const pi=Math.PI;
// İki paralel yürüyüş hattını yarım dairelerle birleştir.
function tur(x,z,r,boy,faz){
  const yari=boy+pi*r;
  return t=>{
    const d=((t*(z?2:1)/32+faz)%1)*2*yari,s=d<yari?1:-1,u=d%yari;
    const a=Math.max(0,u-boy)/r;
    return [x+s*(Math.min(u,boy)-boy/2+r*Math.sin(a)),z+s*r*Math.cos(a),s*pi/2+a];
  };
}

export function insanKur(sahne,rota,{meydan,koltuklar,uzak},isik,modeller,o){
  const rast=tohumlu(1407),grup=new T.Group(),kisiler=[],malzemeler=new Set();
  grup.userData.hareketli=true;grup.name='Ziyaretçiler';sahne.add(grup);
  const telefon=new T.Mesh(new T.BoxGeometry(.073,.148,.011),
    new T.MeshStandardMaterial({color:0x24252b,roughness:.42}));
  const sayilar=modeller.map(()=>0);
  function ekle(x,z,y,a,ad='idle_look_around_01',hat=null,hiz=1){
    const secenek=modeller.map((_,i)=>i).filter(i=>i!==kisiler.at(-1)?.no);
    const mesafe=i=>Math.min(10,...kisiler.filter(q=>q.no===i).map(q=>Math.hypot(q.x-x,q.z-z,q.y-y)));
    const puan=i=>20*sayilar[i]-mesafe(i);
    const no=secenek.sort((a,b)=>puan(a)-puan(b))[0];
    sayilar[no]++;
    const {scene,animations}=modeller[no],k=new T.Group();
    const model=clone(scene);
    k.add(model);grup.add(k);
    k.scale.setScalar(.94+.12*rast());
    model.traverse(n=>{
      if(!n.isMesh)return;
      n.frustumCulled=false;
      for(const m of [n.material].flat())if(!malzemeler.has(m)){
        malzemeler.add(m);aydinlat(m,isik.harita);
      }
    });
    const mixer=new T.AnimationMixer(model),klip=animations.find(c=>c.name.startsWith(ad));
    mixer.clipAction(klip).play();
    const faz=rast()*klip.duration;
    if(ad==='cell_phone_textmessage'){
      // Klibin ikinci saniyesinde avuç açık. Telefonu bu pozda ele bağla.
      mixer.setTime(2);
      const el=model.getObjectByName('Bip01_R_Hand'),parmak=model.getObjectByName('Bip01_R_Finger2');
      if(el&&parmak){
        const cihaz=telefon.clone();
        parmak.getWorldPosition(cihaz.position);
        cihaz.position.y+=.035;
        cihaz.rotation.x=.53;
        el.attach(cihaz);
      }
    }
    mixer.setTime(faz);
    // Doğrudan T'ye atlamakla normal oynatma aynı uzak pozu vermeli.
    const donuk=[];
    model.traverse(n=>{
      if(n.isBone) donuk.push([n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]);
    });
    let etkin=false;
    function canlandir(t,yakin){
      if(yakin) mixer.setTime(t*hiz+faz);
      else if(etkin) for(const [n,p,q,s] of donuk){
        n.position.copy(p);n.quaternion.copy(q);n.scale.copy(s);
      }
      etkin=yakin;
    }
    kisiler.push({x,z,y,a,k,no,hat,canlandir});
  }
  for(const q of meydan) ekle(...q);
  for(const q of koltuklar.slice(0,12)) ekle(...q,'sit_table_idle_');
  for(const a of [-1.25,-.94,-.78,-.39,-.19,.13,.38,1.31])
    ekle(8.59*Math.sin(a),8.59*Math.cos(a),o.kat+.019,a);
  for(const [x,z,pencere] of [[-2.5,3.7,true],[-2.6,-3.6,false],[-3.65,3.15,true]]){
    ekle(x,z,.01,pencere?Math.atan2(x,z):Math.atan2(o.maket.x-x,o.maket.z-z));
  }
  for(const [x,z,r,boy,n] of [[29.8,0,1.02,16,8],[49.5,0,1.01,16,7],[13.7,3.75,.73,5.2,4]]){
    for(let j=0;j<n;j++){
      let hat;
      const faz=(j+.25*rast())/n;
      for(let k=0;k<16;k++){
        hat=tur(x,z,r,boy,faz+k*.009);
        let uygun=true;
        for(let i=0;i<=320;i++){
          const t=i/50,p=rota.konum(t),[u,v]=hat(t);
          if(Math.hypot(p.x-u,p.z-v)<.92){uygun=false;break;}
        }
        if(uygun)break;
      }
      const [u,v,a]=hat(0);
      const klip=j%2?'walk_stroll_01':'walk_neutral_01';
      ekle(u,v,z?-37.65:-37.66,a,klip,hat,(boy+pi*r)*(z?2:1)/16/(j%2?1:1.35));
    }
  }
  const yakin=kisiler.length;
  const iz=Array.from({length:41},(_,i)=>rota.konum(25+i*.15));
  const d=([x,z])=>Math.min(...iz.map(p=>Math.hypot(p.x-x,p.z-z)));
  for(const q of uzak.sort((a,b)=>d(a)-d(b))){
    if(kisiler.length>=yakin+40) break;
    if(Math.abs(q[1])<3&&q[0]<62&&q[0]>20||kisiler.some(k=>Math.hypot(k.x-q[0],k.z-q[1])<3))continue;
    ekle(...q,'idle_neutral_01');
  }
  grup.userData.yakin=yakin;
  const golge=new T.InstancedMesh(new T.PlaneGeometry(1.1,1.35).rotateX(-pi/2),
    new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }
`,fragmentShader:`
      varying vec2 v;
      void main(){
        float k=1.-smoothstep(.025,.5,length(v-.5));
        gl_FragColor=vec4(.005,.004,.009,.69*k*k);
      }
`}),kisiler.length);
  golge.name='Yaya temas gölgeleri';golge.frustumCulled=false;sahne.add(golge);
  const mat=new T.Matrix4();
  function guncelle(t,kamera){
    const goz=kamera?.position??rota.konum(t);
    let n=0;
    for(const {k,x,y,z,a,hat,canlandir} of kisiler){
      const [u,v,yon]=hat?hat(t):[x,z,a];
      k.position.set(u,y,v);k.rotation.y=yon;
      const d=goz.distanceTo(k.position);
      k.visible=d<=150;
      canlandir(t,d<=60);
      if(!k.visible)continue;
      golge.setMatrixAt(n++,mat.makeTranslation(u,y+.012,v));
    }
    golge.count=n;golge.instanceMatrix.needsUpdate=true;
  }
  guncelle(0);
  return guncelle;
}
