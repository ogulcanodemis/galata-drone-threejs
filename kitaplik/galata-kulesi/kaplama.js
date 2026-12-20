import * as THREE from 'three';
import {kirec} from '../../doku/kirec.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

// Metre, sRGB albedo, en düşük pürüz, aralık ve yüzey kabartması.
// Renk ve veri iki ayrı RGBA8 hedefte. İkinci hedefte R=AO, G=pürüz,
// BA=teğet uzayındaki normalin iki bileşeni. Z örneklemeden sonra kurulur.
export const recete={
  tas:      [4.16,0xbcb8ab,.65,.34,1.0],
  kesme:    [2.15,0xcab99f,.63,.36,.75],
  tugla:    [1.20,0x775646,.68,.31,.72],
  siva:     [2.40,0xe7dfd0,.75,.24,.48],
  parke:    [2.40,0xd7b480,.32,.32,.31],
  mese:     [1.82,0xe3b477,.38,.32,.34],
  kursun:   [2.61,0x7c7d7e,.37,.39,.31],
  boya:     [1.24,0xf0efed,.32,.35,.19],
  firca:    [ .62,0xf5f4ef,.18,.31,.19],
  cam:      [1.54,0xf3f7ff,.045,.23,.048],
  kiremit:  [2.52,0xe0d7c7,.56,.41,.71]
};
const alan=`
  in vec2 p;
  layout(location=0) out vec4 renk;
  layout(location=1) out vec4 veri;
  uniform sampler2D kabuk;
  uniform vec3 temel;
  uniform vec3 ayar;
  float hashK(vec2 x) {
    vec3 q=fract(x.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float dokuK(vec2 x,vec2 n){
    vec2 q=x*n,a=floor(q),f=fract(q);
    f=f*f*(3.-2.*f);
    return mix(mix(hashK(mod(a,n)),hashK(mod(a+vec2(1.,0.),n)),f.x),
       mix(hashK(mod(a+vec2(0.,1.),n)),hashK(mod(a+1.,n)),f.x),f.y);
  }
  float dokuK(vec2 x,float n){return dokuK(x,vec2(n));}
  void main(){
    float a=dokuK(p,6.),b=dokuK(p,27.),c=dokuK(p,102.);
    float ince=dokuK(p,431.),toz=hashK(gl_FragCoord.xy);
    float f=.46*a+.28*b+.17*c+.09*ince;
    float girinti=smoothstep(.70,.92,toz*.62+ince*.38);
    float akma=dokuK(p+.006*a,vec2(125.,7.));
    float ton=1.,h=0.,ao=1.,puruz=.5;
    vec3 pigment=vec3(1.);
#if TUR <= 2
    vec2 aci=mat2(2.,-1.,1.,2.)*p;
    float iz=texture(kabuk,aci+.024*vec2(a,f)).r-.5;
    float damar=texture(kabuk,p*5.+vec2(.52,.76)).r-.5;
    float ek=1.;
    float kopuk=0.;
    float id=.5;
  #if TUR != 1
    vec2 bolme=TUR==0?vec2(7.,13.):vec2(8.,21.);
    vec2 uv=p*bolme+(f-.5)*.082+(c-.5)*.039;
    if(TUR==0){
      uv.y+=.194*sin(6.283185*p.y*4.)+.23*(b-.5);
      uv.x+=.41*dokuK(p+vec2(0.,.083),vec2(6.,13.))+.21*(f-.5);
    }
    float s=mod(floor(uv.y),bolme.y);
    uv.x+=.5*mod(s,2.)+.2*hashK(vec2(s,4.31));
    id=hashK(mod(floor(uv),bolme));
    vec2 d=(.5-abs(fract(uv)-.5))/bolme*(TUR==0?4.16:1.2);
    kopuk=(1.-smoothstep(.0,.06,d.x+d.y))*smoothstep(.44,.73,b*.31+c*.45+ince*.24);
    float derz=min(d.x,d.y)-.022*kopuk;
    ek=smoothstep(.003,TUR==0?.016:.006,derz);
  #endif
    float isK=smoothstep(.50,.78,akma*.53+f*.47);
    float yosun=smoothstep(.61,.82,f*.56+c*.31+ince*.13);
    ton=(1.025+.68*(f-.5)+.42*(id-.5)+.27*(c-.5)+.22*(ince-.5)+.115*(toz-.5)
        -.16*isK-.22*girinti-.17*kopuk)*mix(.36,1.,ek);
    pigment=mix(vec3(1.),vec3(.63,.69,.39),yosun);
    h=ek*2.93+1.42*(b-.5)+1.18*c+.48*ince+.13*toz-.33*girinti-.5*kopuk;
    puruz=.34+id*.31+.24*c-.21*isK+.19*girinti+.35*(1.-ek);
    float oyuk=smoothstep(.11,.38,-iz-.48*damar);
    ton*=max(.34,1.+.62*iz+.41*damar-.33*oyuk);
    h+=1.7*iz+.72*damar-.43*oyuk;
    puruz+=.47*iz+.34*oyuk;
    ao=(.95+.05*f-.26*girinti-.25*oyuk)*mix(.54,1.,ek);
#elif TUR == 3
    float mala=dokuK(p+vec2(.036*b,.045*a),vec2(11.,35.));
    float oluk=1.-smoothstep(.002,.067,abs(mala-.55));
    ton=.899+.131*f+.027*toz+.055*mala-.065*girinti;
    h=mala*1.6+f+.13*ince+.072*toz-.163*girinti+.115*oluk;
    puruz=.62+.29*mala-.16*oluk;
    ao=1.-.14*girinti;
#elif TUR == 4 || TUR == 5
    vec2 uv=p*20.,hucre=floor(uv);
    float t=mod(hucre.x-hucre.y,10.);
    bool yatay=t<5.;
    vec2 bas=hucre-(yatay?vec2(t,0.):vec2(0.,9.-t));
    vec2 yer=(yatay?uv-bas:(uv-bas).yx)/vec2(5.,1.);
    float id=hashK(mod(bas,20.));
    float ek=smoothstep(.0,.023,min(.5-abs(yer.y-.5),( .5-abs(yer.x-.5))*5.));
  #if TUR == 5
    yer=p;id=.39;ek=1.;
  #endif
    float halka=length((yer-vec2(.42,id))*vec2(4.2,1.));
    float budak=exp(-21.*halka*halka)*smoothstep(.55,.78,id);
    vec2 lif=vec2(yer.x,yer.y+.068*b+.071*budak+.064*sin(yer.x*4.+id*21.));
    float damar=dokuK(lif+id,vec2(8.,80.));
    float serit=sin(71.*lif.y+id*23.+4.*f+3.*damar);
    float kilcal=1.-smoothstep(.001,.042,abs(lif.y-.22));
    ton=(.84+.265*id+.14*(f-.5)+.061*serit+.25*(damar-.5)-.32*budak+.045*toz)*(.59+.41*ek);
    h=ek*.85+damar*.134+.05*serit+.04*toz-.13*budak;
    puruz=.25+.4*id+.26*(1.-damar)+.18*kilcal+.39*(1.-ek);
    ao=.65+.35*ek;
#elif TUR == 6
    float oksit=smoothstep(.51,.77,f*.64+akma*.24+c*.12);
    pigment=mix(vec3(1.),vec3(.70,.84,.78),oksit);
    ton=.61+.54*f+.31*akma-.34*oksit+.085*(toz-.5);
    puruz=.18+.24*akma+.47*oksit+.19*ince;
    h=.93*a+.28*c+.15*akma+.114*toz+.31*oksit;
    ao=1.-.14*oksit;
#elif TUR == 7 || TUR == 8
    float tel=dokuK(p,vec2(17.,913.));
    float kaplama=TUR==7?(.28*c+.50*toz+.22*b):tel;
    ton=.846+.105*f+.165*kaplama-.088*girinti;
    puruz=.19+.42*kaplama+.22*a+.15*girinti;
    h=.53*kaplama+.11*f-.144*girinti;
    ao=1.-.09*girinti;
#elif TUR == 9
    float iz=smoothstep(.56,.86,.5*akma+.3*c+.2*b);
    float kir=iz*.68+girinti*.22;
    h=.15*f+.43*kir+.013*ince;
    ton=.983-.125*kir;
    puruz=.09+.09*akma+kir;
    ao=1.-.045*kir;
#else
    vec2 isaret=p*vec2(12.,8.);
    float oluk=cos(isaret.x*6.2831853);
    float ek=smoothstep(.001,.068,fract(isaret.y+.025*oluk));
    float id=hashK(floor(isaret));
    h=oluk*4.+ek*.56+f*.66+.149*toz;
    ton=(.63+.31*id+.32*f+.11*(toz-.5)-.18*smoothstep(.6,.9,akma))*(.69+.31*ek);
    puruz=.37+.24*id+.32*c;
    ao=.78+.22*ek;
#endif
    vec3 n=normalize(vec3(-dFdx(h)*ayar.z,-dFdy(h)*ayar.z,1.));
    renk=vec4(clamp(temel*pigment*ton,0.,1.),1.);
    veri=vec4(ao,ayar.x+ayar.y*clamp(puruz,0.,1.),n.xy*.5+.5);
  }
`;

// Yapısal alanlar GPU'da bir kez pişer. Aynı takım farklı yüzeylerde paylaşılır.
export function pbrKur(renderer){
  const takim={};
  const kabuk=new THREE.DataTexture(kirec,256,256,THREE.RedFormat);
  kabuk.wrapS=kabuk.wrapT=THREE.RepeatWrapping;
  kabuk.minFilter=kabuk.magFilter=THREE.LinearFilter;
  kabuk.needsUpdate=true;
  const mat=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,
    uniforms:{kabuk:{value:kabuk},temel:{value:new THREE.Color()},ayar:{value:new THREE.Vector3()}},
    vertexShader:'out vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}\n',
    fragmentShader:alan
  });
  const quad=new FullScreenQuad(mat);
  for(const [i,[ad,[metre,renk,min,fark,h]]] of Object.entries(recete).entries()){
    const hedef=new THREE.WebGLRenderTarget(2048,2048,{
      count:2,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
    });
    const [map,veri]=hedef.textures;
    for(const t of hedef.textures){
      t.repeat.setScalar(1/metre);
      t.anisotropy=8;
      t.wrapS=t.wrapT=THREE.RepeatWrapping;
      t.name=ad+(t===map?' albedo':' AO / pürüz / XY');
      if(ad==='parke') t.rotation=Math.PI/4;
    }
    mat.defines={TUR:i};
    mat.uniforms.temel.value.setHex(renk);
    mat.uniforms.ayar.value.set(min,fark,h);
    mat.needsUpdate=true;
    renderer.setRenderTarget(hedef);
    quad.render(renderer);
    takim[ad]={map,aoMap:veri,normalMap:veri,roughnessMap:veri};
  }
  renderer.setRenderTarget(null);
  mat.dispose();quad.dispose();kabuk.dispose();
  return takim;
}

export const normalKod=THREE.ShaderChunk.normal_fragment_maps.replace(
  'vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
  `vec2 xyK=texture2D(normalMap,vNormalMapUv).ba*2.-1.;
   vec3 mapN=vec3(xyK,sqrt(max(.0001,1.-dot(xyK,xyK))));
`
).trimEnd()+'\n';
