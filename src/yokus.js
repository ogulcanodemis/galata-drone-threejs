import {ayrinti} from './yuzey.js';
import * as T from 'three';
import {tohumlu} from '../motor.js';

export function yokusKur(sahne,kot,ekle,aydinlik,hale,teller){
  const rast=tohumlu(1107),kisiler=[];
  const yon=-Math.PI/2;
  function kisi(x,z,y,a,otur=false,adim=0,foto=false){
    const egim=adim?(kot(x+Math.sin(a)*adim,z+Math.cos(a)*adim)-
      kot(x-Math.sin(a)*adim,z-Math.cos(a)*adim))/(2*adim):0;
    kisiler.push({x,z,y,a,otur,adim,foto,egim,faz:rast()*Math.PI*2,
      boy:.91+.13*rast(),ceket:[0x414854,0x974930,0x4d625b,0x785146,0x252b38,0xad865f][kisiler.length%6]});
  }
  for(let i=0;i<12;i++){
    kisi(24+i*2.35,(i%2?1:-1)*(.47+.32*rast()),-37.66,
      yon+(rast()<.5?0:Math.PI),false,i%4?1.7:0);
  }
  for(const x of [28,41,53]){
    for(let i=-5;i<5;i++){
      const h=-32.6+.021*i*i;
      teller.push(x,h,i*.39,x,h+.021*(2*i+1),(i+1)*.39);
      if(i%2){
        ekle('isik',x,h-.085,i*.39,.086,.14,.086,0xffce81);
        hale(x,h-.12,i*.39);
      }
    }
    aydinlik.lamba(x,0,4,.28);
  }
  function bitir(){
    const mesh=new T.InstancedMesh(new T.SphereGeometry(.5,8,6),
      ayrinti(aydinlik,null,'kumas'),kisiler.length*29+20);
    mesh.name='Yokuş sakinleri';mesh.userData.hareketli=true;
    mesh.frustumCulled=false;sahne.add(mesh);
    const golge=new T.InstancedMesh(new T.PlaneGeometry(1.26,1.74).rotateX(-Math.PI/2),
      new T.ShaderMaterial({transparent:true,depthWrite:false,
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
            float k=1.-smoothstep(.025,.5,length(v-.5));
            gl_FragColor=vec4(.005,.004,.009,.69*k*k);
          }
`
      }),kisiler.length);
    golge.name='Yaya temas gölgeleri';golge.frustumCulled=false;sahne.add(golge);
    const o=new T.Object3D(),renk=new T.Color();
    let ilk=true;
    function ilerle(t){
      let n=0,g=0;
      function parca(x,y,z,w,h,d,k,a,egim=0){
        o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(egim,a,0,'YXZ');o.updateMatrix();
        mesh.setMatrixAt(n,o.matrix);
        if(ilk) mesh.setColorAt(n,renk.set(k).multiplyScalar(.69));
        n++;
      }
      for(const q of kisiler){
        const {x,y,z,a,boy,otur,ceket,adim,faz}=q;
        const f=t*Math.PI/8+faz,l=adim*Math.sin(f);
        const A=a+(adim?Math.atan2(.08,Math.cos(f)):0),c=Math.cos(A),s=Math.sin(A);
        const X=x+Math.sin(a)*l,Z=z+Math.cos(a)*l;
        const Y=y+q.egim*l;
        o.position.set(X,Y+.028,Z);o.rotation.set(0,yon,0,'YXZ');o.scale.setScalar(1);
        o.updateMatrix();golge.setMatrixAt(g++,o.matrix);
        const ad=adim?.39*Math.sin(f*22)*Math.abs(Math.cos(f)):0;
        const uzuv=(u,v,d,w,h,b,k,e)=>parca(X+(c*u+s*d)*boy,Y+v*boy,Z+(c*d-s*u)*boy,w*boy,h*boy,b*boy,k,A,e);
        const kalca=otur?.52:.88,ten=0xb78361,koyu=0x252633;
        uzuv(0,kalca+.16,0,.384,.53,.294,ceket);
        uzuv(0,kalca+.43,.006,.48,.446,.29,ceket);
        uzuv(0,kalca+.36,.154,.018,.52,.016,0x272830);
        if(q.faz>3.8){
          uzuv(0,kalca+.31,-.183,.37,.49,.191,0x29272b);
          for(const s of [-1,1]) uzuv(s*.147,kalca+.44,.115,.047,.36,.062,0x282529);
        }
        uzuv(0,kalca+.65,0,.14,.18,.15,ten);
        uzuv(0,kalca+.79,.025,.22,.28,.235,ten);
        uzuv(0,kalca+.86,-.012,.235,.19,.233,0x302322);
        uzuv(0,kalca+.78,.143,.042,.065,.044,ten);
        uzuv(0,kalca+.81,-.062,.236,q.faz>4?.32:.19,.164,0x302623);
        for(const d of [-1,1]){
          uzuv(.046*d,kalca+.81,.131,.027,.013,.013,0x33251e);
          const b=otur?-1.51:d*ad,e=otur?.08:b+.19;
          const v=kalca-.405*Math.cos(b),f=-.405*Math.sin(b);
          uzuv(.112*d,(kalca+v)/2,f/2,.196,.51,.19,koyu,b);
          uzuv(.112*d,v,f,.161,.171,.175,koyu);
          uzuv(.112*d,v-.19*Math.cos(e),f-.19*Math.sin(e),.14,.47,.14,koyu,e);
          uzuv(.112*d,.067,f-.38*Math.sin(e)+.055,.15,.13,.28,0x453a35);
          if(q.foto){
            uzuv(.231*d,1.32,.125,.14,.39,.15,ceket,-1.18);
            uzuv(.173*d,1.47,.27,.13,.38,.13,ten,.36);
            if(d>0) uzuv(0,1.62,.335,.33,.19,.06,0x17181d);
            continue;
          }
          uzuv(.248*d,kalca+.358,.09*Math.sin(b),.145,.39,.16,ceket,-b*.65);
          uzuv(.253*d,kalca+.08,.10+.18*Math.sin(b),.118,.33,.125,ceket,-.49-b*.6);
          uzuv(.254*d,kalca-.046,.175+.21*Math.sin(b),.094,.132,.098,ten);
        }
      }
      // Tekir, taşların üzerinde.
      const x=33,z=1.23,y=-37.66;
      const k=0xa97952;
      parca(x,y+.26,z,.21,.247,.49,k,0);
      parca(x,y+.39,z+.21,.194,.18,.19,k,0);
      for(const s of [-1,1]){
        parca(x+s*.064,y+.48,z+.21,.055,.115,.054,k,0);
        for(const d of [-1,1]) parca(x+s*.062,y+.124,z+d*.145,.062,.25,.075,k,0);
      }
      parca(x,y+.392,z-.244,.05,.37,.052,k,0,-.4);
      golge.instanceMatrix.needsUpdate=true;mesh.count=n;mesh.instanceMatrix.needsUpdate=true;ilk=false;
    }
    ilerle(0);return ilerle;
  }
  return {kisi,bitir};
}
