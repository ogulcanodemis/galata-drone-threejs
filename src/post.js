import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

// Her iki kipte de ton eşlemesinden ve sRGB dönüşümünden sonra.
export const renkDuzeni=`
vec3 renkDuzeni(vec3 c,vec2 nokta,float gren){
  float l=dot(c,vec3(.2126,.7152,.0722));
  c*=mix(vec3(.978,.987,1.036),vec3(1.039,1.,.972),smoothstep(.12,.76,l));
  vec2 d=nokta-.5;
  c*=1.-.39*dot(d,d);
  c+=gren*.031*(.35+2.5*l*(1.-l));
  return c;
}
`;

export function postKur(renderer,sahne,kamera,bloom) {
  const hedef=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4});
  const post=new EffectComposer(renderer,hedef);
  post.addPass(new RenderPass(sahne,kamera));
  if(bloom) post.addPass(new UnrealBloomPass(new THREE.Vector2(1,1),.24,.32,1.03));
  post.addPass(new OutputPass());
  const film=new ShaderPass({
    uniforms:{tDiffuse:{value:null},saat:{value:0}},
    vertexShader:`varying vec2 nokta;
      void main(){
        nokta=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
`,
    fragmentShader:renkDuzeni+`
      varying vec2 nokta;
      uniform sampler2D tDiffuse;
      uniform float saat;
      float zar(vec2 v){
        vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      void main(){
        vec3 c=texture2D(tDiffuse,nokta).rgb;
        gl_FragColor=vec4(renkDuzeni(c,nokta,zar(gl_FragCoord.xy+floor(saat*24.)*vec2(.336,.771))-.5),1.);
      }
`
  });
  post.addPass(film);
  return {post,guncelle:t=>{film.uniforms.saat.value=t;}};
}
