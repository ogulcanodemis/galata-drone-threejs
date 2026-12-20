import * as THREE from 'three';

// Bir metrelik ızgarada bütün lambaların yatay ışık dağılımı.
export function aydinlatma(){
  const n=2048, veri=new Uint8Array(n*n);
  const harita=new THREE.DataTexture(veri,n,n,THREE.RedFormat);
  harita.minFilter=harita.magFilter=THREE.LinearFilter;
  harita.needsUpdate=true;
  function lamba(x,z,cap=13,guc=1){
    const u=x+n/2-.5,v=z+n/2-.5;
    for(let j=Math.max(0,Math.ceil(v-cap));j<=Math.min(n-1,v+cap);j++)
      for(let i=Math.max(0,Math.ceil(u-cap));i<=Math.min(n-1,u+cap);i++){
        const d=(i-u)**2+(j-v)**2;
        if(d<cap*cap) veri[j*n+i]=Math.min(255,veri[j*n+i]+255*guc*(1-d/(cap*cap))**2/(1+d/26));
      }
  }
  return {harita,lamba,vitrin:(x,z)=>lamba(x,z,4.3,.32)};
}

export const gurultu=`
float tane(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float bulut(vec2 p){
  vec2 a=floor(p),b=fract(p);
  b=b*b*(3.-2.*b);
  return mix(mix(tane(a),tane(a+vec2(1,0)),b.x),
             mix(tane(a+vec2(0,1)),tane(a+1.),b.x),b.y);
}
`;

export function zemin(isik,yol=false){
  return new THREE.ShaderMaterial({
    fog:true,side:THREE.DoubleSide,vertexColors:yol,
    polygonOffset:yol,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),havuz:{value:isik.harita}},
    vertexShader:`
      #include <fog_pars_vertex>
      varying vec3 yer,tip;
      varying vec2 metre;
      void main(){
        yer=position;
        #ifdef USE_COLOR
          tip=color;
          metre=uv;
        #else
          tip=vec3(0.);
          metre=position.xz;
        #endif
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }
`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec3 yer,tip;
      varying vec2 metre;
      uniform sampler2D havuz;
      ${gurultu}
      void main(){
        float l=texture2D(havuz,yer.xz/2048.+.5).r;
        float leke=bulut(yer.xz*.47);
        float aa=max(.005,length(fwidth(metre)));
        float d=abs(metre.x);
        vec3 k;
        if(tip.x>2.5){
          float yama=smoothstep(.58,.64,leke+.13*bulut(yer.xz*2.));
          k=vec3(.019,.022,.031)*(.8+.53*yama);
          float hat=min(abs(d-tip.y+.26),mod(metre.y,7.)<3.?d:99.);
          float boya=(1.-smoothstep(.04,.07+aa,hat))*.07/(.07+aa);
          if(tip.z>.5) boya=(1.-smoothstep(.18,.22+aa,abs(mod(metre.x,.86)-.43)))
            *step(d,tip.y-.42)*(1.-smoothstep(1.,1.15,abs(metre.y-1.4)));
          k+=vec3(.19,.18,.16)*boya;
          float r=length(vec2(metre.x-1.25,mod(metre.y,37.)-18.));
          if(r<.36) k*=r>.30?.26:.74+.21*cos(85.*metre.x);
          k+=vec3(.023,.032,.046)*smoothstep(.52,.89,leke)
            *pow(1.-abs(normalize(cameraPosition-yer).y),2.);
        }else{
          bool plak=tip.x>1.5;
          vec2 p=metre/(plak?vec2(.48,.64):vec2(.24,.16));
          p.x+=.5*mod(floor(p.y),2.);
          vec2 ek=abs(fract(p)-.5);
          float derz=smoothstep(.39,.49,max(ek.x,ek.y));
          float tas=(tane(floor(p))-.5)*.6-.42*derz;
          k=vec3(.046,.051,.064)*(1.+tas*(1.-smoothstep(.04,.34,aa)));
          if(plak && d<tip.y+.16) k=vec3(.119,.13,.145)*(1.-.3*derz);
        }
        float uzak=length(yer.xz);
        float par=pow(max(0.,1.-abs(normalize(cameraPosition-yer).y)),2.);
        if(tip.x>3.5){
          vec2 p=yer.xz;
          float sira=floor(p.y/.51);
          vec2 boy=vec2(.45+.34*tane(vec2(sira,7.)),.51);
          vec2 uvP=p/boy+vec2(tane(vec2(2.,sira)),0.);
          vec2 kenar=(.5-abs(fract(uvP)-.5))*boy;
          float derz=1.-smoothstep(.003,.012+aa*.25,min(kenar.x,kenar.y));
          float aci=atan(p.y,p.x);
          float halka=min(abs(uzak-10.3),min(abs(uzak-15.1),abs(uzak-21.2)));
          float hat=min(halka,.0625*uzak*abs(sin(16.*aci)));
          float serit=1.-smoothstep(.095,.112+aa*.35,hat);
          float bolme=fract(halka<.14?aci*round(uzak*3.)/3.14159265:uzak*3.3);
          k=mix(vec3(.105,.127,.128),vec3(.234,.062,.035),serit);
          k*=1.+.36*(tane(floor(uvP))-.5)-.46*mix(derz,step(.963,bolme),serit);
          float islak=smoothstep(.36,.85,leke+.14*bulut(p*4.));
          k+=par*(.16+islak)*(vec3(.05,.079,.11)+l*vec3(.51,.27,.12));
          l*=.42;
        }else if(tip.x>.5&&tip.x<1.5&&uzak<130.){
          // Birbirine geçen yay sıraları, her sırada yarım taş şaşırtma.
          vec2 aks=metre.yx;
          float en=mod(aks.y+.84,1.68)-.84;
          float yay=aks.x+sqrt(1.29-en*en);
          vec2 p=vec2(yay/.103,asin(en/1.136)*10.);
          p.y+=.5*mod(floor(p.x),2.);
          vec2 q=fract(p)-.5;
          float ton=tane(floor(p));
          float iz=1.-smoothstep(.015,.115,aa);
          float tas=1.-smoothstep(.119,.19,length(max(abs(q)-.31,0.)));
          k=vec3(.072,.082,.096)*mix(.79,(.39+.61*tas)*(.56+.81*ton),iz);
          k+=par*(.17+.83*leke)*(vec3(.058,.079,.116)+vec3(.51,.24,.09)*l)*mix(.56,tas*ton,iz);
          l*=.43;
          float kapak=length(vec2(mod(aks.x,17.)-8.5,aks.y-.59));
          if(kapak<.34) k*=kapak>.294?.21:.63+.31*cos(aks.y*97.);
        }
        k*=.74+.39*leke+.21*tane(floor(yer.xz*52.))*(1.-smoothstep(.01,.12,aa));
        k+=vec3(.52,.193,.042)*l*(.49+10.*k.r+.35*leke);
        gl_FragColor=vec4(k,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
`
  });
}

