import * as T from 'three';
import {gurultu} from './sehir-zemin.js';

// Aynı ışık alanını örnekleyen söve, mobilya, giysi ve madenler.
export function ayrinti(isik,atlas,tur='genel'){
  const m=new T.MeshBasicMaterial({vertexColors:tur==='sove',side:T.DoubleSide});
  m.customProgramCacheKey=()=>'yuzey12-'+tur;
  m.onBeforeCompile=s=>{
    s.uniforms.havuzY={value:isik.harita};
    s.uniforms.atlasY={value:atlas};
    const ortak='varying vec3 yerY,nY,yerelY;\n';
    s.vertexShader=ortak+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      yerY=(instanceMatrix*vec4(position,1.)).xyz;
      yerelY=position;
      mat3 mY=mat3(instanceMatrix);
      nY=normalize(mY*(normal/vec3(dot(mY[0],mY[0]),dot(mY[1],mY[1]),dot(mY[2],mY[2]))));
`);
    s.fragmentShader=ortak+gurultu+`
      uniform sampler2D havuzY,atlasY;
`+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 n=normalize(nY);
      vec2 st=vec2(yerY.x*.815+yerY.z*.58,yerY.y);
      float lY=texture2D(havuzY,yerY.xz/2048.+.5).r;
      float yY=yerY.y+35.6+.062*(.58*yerY.x-.815*yerY.z-60.);
      float aY=atan(yerelY.x,yerelY.z+.00001);
      vec3 isikY=vec3(.19,.244,.33)*(.68+.44*n.y+.17*n.x);
      isikY+=vec3(.57,.242,.086)*lY*exp(-.33*abs(yY))*(.55+.45*abs(dot(n.xz,vec2(.815,.58))));
      float kirY=bulut(st*2.);
      ${tur==='kursun'?`
        float ek=abs(fract(aY*5.093)-.5);
        isikY*=.86+.2*kirY-.43*smoothstep(.447,.5,ek)*(1.-smoothstep(.01,.12,fwidth(aY)));
        isikY+=vec3(.12,.14,.17)*pow(abs(dot(n,normalize(vec3(.42,.68,-.36)))),12.);
      `:tur==='tas'?`
        vec2 blok=vec2(aY*3.183,yerY.y*3.75);
        blok.x+=.5*mod(floor(blok.y),2.);
        vec2 e=abs(fract(blok)-.5);
        float derz=smoothstep(.435,.497,max(e.x,e.y));
        isikY+=vec3(.193,.089,.031)*(.38+.37*n.x);
        isikY*=.84+.26*kirY+(.22*tane(floor(blok))-.43*derz)*(1.-smoothstep(.06,.38,fwidth(blok.y)));
      `:tur==='kumas'?`
        isikY+=vec3(.66,.34,.15)*lY*max(0.,dot(n,normalize(vec3(sign(st.x)*.815,.28,sign(st.x)*.58))));
        isikY*=.87+.22*bulut(st*57.);
      `:`
        vec4 detayY=texture2D(atlasY,vec2(yerY.x-yerY.z,yerY.y)*.66);
        isikY*=.61+.42*detayY.${tur==='ahsap'?'b':tur==='kepenk'?'a':'r'}+.31*kirY;
        ${tur==='pas'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.113,.043),smoothstep(.48,.76,kirY));':''}
      `}
      diffuseColor.rgb*=isikY;
`);
  };
  return m;
}

export const cepheKabartisi=`
  vec4 yuz=texture2D(yuzeyS,duz*.61+tohum*.01);
  vec4 ince=texture2D(yuzeyS,duz*2.68);
  vec2 p=duz/(cins>1.5?vec2(.253,.081):vec2(.61,.32));
  p.x+=.5*mod(floor(p.y),2.);
  vec2 q=abs(fract(p)-.5);
  float ek=max(q.x,q.y);
  float yipranma=bulut(duz*1.17)+.61*siva.r+.32*dipKir;
  float kopuk=smoothstep(1.22,1.32,yipranma);
  float blok=step(.5,cins);
  float harc=smoothstep(.428,.492,ek)*(1.-smoothstep(.03,.26,length(fwidth(duz))));
  vec3 alt=mix(vec3(.095,.045,.031),vec3(.16,.148,.126),harc);
  boya=mix(boya,alt*(.54+.56*tane(floor(p))),kopuk*(1.-blok));
  boya*=1.+max(kopuk,blok)*(.28*(tane(floor(p))-.5)-.46*harc);
  vec2 egim=(yuz.xy-.5)*.96+(ince.xy-.5)*.55;
  vec3 N=normalize(nS+vec3(normalS.z*egim.x,egim.y,-normalS.x*egim.x));
  float catlak=abs(bulut(duz*vec2(1.3,.43))+.074*bulut(duz*7.)-.47);
  float nem=1.-smoothstep(.02,.46,kat.y-.17*kir);
  float afis=step(.82,zar(floor(duz*vec2(2.,1.4))))*step(.08,fract(duz.x*2.))
    *step(.13,fract(duz.y*1.4))*step(.52,yuz.z)*dipKir;
  boya=mix(boya,vec3(.146,.139,.12),afis*.56);
  float akinti=(1.-smoothstep(.0,.064,abs(f.x-en)))*(1.-smoothstep(.16,.44,yerelY));
  float ao=(1.-.38*akinti-.41*nem)*(1.-.45*smoothstep(.84,.99,yerelY));
  ao*=1.-.39*(1.-smoothstep(.001,.009+iz.x,catlak))*smoothstep(.47,.9,kir);
  float cikinti=1.-smoothstep(.01,.09+iz.x,abs(f.x-en));
  ao*=1.-.33*cikinti*step(f.y,.32);
  float dolgu=.73+.32*N.y+.14*N.z;
  float aydin=l*exp(-1.22*abs(kat.y-.72))*(.71-.31*N.y+.18*sin(duz.x*2.));
  boya*=ao*(.48+.54*yuz.z+.36*ince.z)*(.72+.41*siva.g);
  boya*=vec3(.64,.78,1.)*dolgu+vec3(4.3,1.76,.51)*aydin;
  vec3 bakis=normalize(cameraPosition-yerS);
  vec3 yansiyan=reflect(-bakis,N);
  float par=pow(1.-clamp(abs(dot(N,bakis)),0.,1.),3.);
  boya+=vec3(.017,.024,.036)*par*(1.-yuz.a);
  vec2 karsi=duz*.32+yansiyan.xy*2.;
  vec2 bolme=abs(fract(karsi)-.5);
  float disCam=step(bolme.x,.2)*step(bolme.y,.3)*zar(floor(karsi));
  cam+=(1.-acik)*(.31+par)*(vec3(.046,.073,.115)*smoothstep(-.4,.54,yansiyan.y)
     +vec3(.16,.079,.04)*disCam);
  cam*=1.-acik*.36*smoothstep(.09,.22,abs(fract(kat.x+bakis.x*.08)-.5))
    *(.65+.35*cos(111.*kat.x));
`;
