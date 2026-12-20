import * as THREE from 'three';

const gurultu=`
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec3 gokRengi(vec3 d,vec3 ufuk){
  float y=max(0.,d.y);
  float bati=max(0.,dot(d,normalize(vec3(-.36,.036,-1.))));
  vec3 renk=mix(ufuk,vec3(.115,.158,.209),1.-exp(-6.7*y));
  renk=mix(renk,vec3(.035,.063,.114),smoothstep(.13,.95,y));
  return renk+vec3(.118,.054,.018)*pow(bati,7.)*exp(-12.*y);
}
`;
const cikis=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function ufukKur(sahne,optik) {
  const zaman={value:0}, ufuk=new THREE.Color(.386,.282,.229);
  sahne.background=ufuk;
  sahne.fog=new THREE.FogExp2(ufuk,.00128);
  const gok=new THREE.Mesh(new THREE.SphereGeometry(1820,40,24),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{saat:zaman,ufuk:{value:ufuk}},
    vertexShader:`varying vec3 yon;
      void main(){yon=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,
    fragmentShader:gurultu+`
    varying vec3 yon;
    uniform vec3 ufuk;
    uniform float saat;
    void main(){
      vec3 d=normalize(yon);
      float y=max(0.,d.y);
      vec3 renk=gokRengi(d,ufuk);
      vec2 hucre=d.xz/(1.+y)*530.;
      float nokta=length(fract(hucre)-.5);
      renk+=vec3(.39,.38,.44)*step(.99962,hash(floor(hucre)))*
        (1.-smoothstep(.01,.29,nokta))*smoothstep(.23,.62,y);
      gl_FragColor=vec4(renk,1.);`+cikis
  }));
  gok.name='Alacakaranlık';
  gok.userData.gok=true;
  gok.renderOrder=-1;
  sahne.add(gok);
  const su=new THREE.Mesh(new THREE.PlaneGeometry(3200,3200),new THREE.ShaderMaterial({
    uniforms:{saat:zaman,ufuk:{value:ufuk},...(optik?{
      suD:optik.su.doku,suM:optik.su.matris,suPay:optik.su.pay
    }:{})},
    defines:optik?{AYNA:1}:{},
    vertexShader:`varying vec3 yer;
      void main(){yer=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(yer,1.);}
`,
    fragmentShader:gurultu+`
      varying vec3 yer;
      uniform float saat;
      uniform vec3 ufuk;
      #ifdef AYNA
        uniform sampler2D suD;
        uniform mat4 suM;
        uniform float suPay;
      #endif
      // Kameradan suya uzanan ışının lamba sırasıyla kesişimi.
      float izler(vec2 p,vec2 v,vec2 bas,vec2 son,float adet,float boy,float sapma){
        vec2 hat=son-bas;
        vec2 dik=vec2(-hat.y,hat.x);
        float pay=dot(v,dik);
        if(abs(pay)<.001) return 0.;
        float t=dot(bas-p,dik)/pay;
        if(t<0. || t>boy) return 0.;
        float i=dot(p+t*v-bas,hat)/dot(hat,hat)*adet+sapma;
        if(i<-.5 || i>adet+.5) return 0.;
        float l=floor(i+.5);
        return (.35+.65*hash(vec2(l,bas.x)))*exp(-t*3./boy-75.*(i-l)*(i-l));
      }
      void main(){
        vec3 v=yer-cameraPosition;
        vec2 p=yer.xz;
        // Farklı yön ve dalga boyları. Pikselden küçük dalgaları süz.
        vec2 ruzgar=p+vec2(sin(dot(p,vec2(.23,-.13))+saat*3.),
                           cos(dot(p,vec2(.14,.19))-saat*2.))*.83;
        float dalga=.5+.29*sin(dot(ruzgar,vec2(.67,2.31))+saat*13.)
                      +.21*sin(dot(ruzgar,vec2(-1.38,3.57))-saat*17.);
        float detay=1.-smoothstep(.16,.85,length(fwidth(p)));
        float k=.5+detay*(.26*sin(dot(p,vec2(2.43,7.17))+saat*25.+dalga)
                         +.24*sin(dot(ruzgar,vec2(-3.14,9.81))-saat*32.));
        float u=.5+.5*sin(dot(p,vec2(1.53,-.84))+saat*8.);
        vec3 n=normalize(vec3((k-.5)*.074+(u-.5)*.029,1.,(dalga-.5)*.128+(k-.5)*.061));
        float aci=1.-clamp(dot(-normalize(v),n),0.,1.);
        float fresnel=.065+.91*pow(aci,4.);
        vec3 renk=mix(vec3(.026,.048,.066),gokRengi(reflect(normalize(v),n),ufuk),.24+.59*fresnel);
        #ifdef AYNA
        // Aynı koordinat sisteminde rayın yansıtıldığı noktayı tara.
        // Kısa dalgalar yatay, daha uzun dalgalar boyuna kırılma üretir.
        vec4 q=suM*vec4(yer,1.);
        vec2 uv=.5+.5*q.xy/max(.0001,q.w);
        vec2 iz=uv+n.xz*vec2(.16,.78);
        vec3 kent=vec3(0.);
        for(int i=-5;i<=5;i++){
          float b=float(i)*.2;
          vec2 kayma=vec2((u-.5)*.002,b*(.026+.061*aci));
          kent+=textureLod(suD,iz+kayma,abs(b)*1.75).rgb*(1.-.58*abs(b));
        }
        kent/=7.52;
        vec3 yansi=textureLod(suD,iz,.55+.62*k).rgb;
        // Dalga rengini koru. Yalnız ek yansımaya PBR ile aynı sınırı uygula.
        vec3 ekSu=mix(yansi,kent,.58)*(.075+.22*fresnel)*suPay;
        const vec3 lumaSu=vec3(.2126,.7152,.0722);
        renk+=ekSu*min(1.,.25*dot(renk,lumaSu)/max(.000001,dot(ekSu,lumaSu)));
        #endif
        vec2 ray=v.xz/max(.001,length(v.xz));
        float sapma=.32*(dalga-.5)+.21*(k-.5);
        float isik=0.;
        for(int j=-1;j<=1;j+=2){
          vec2 a=float(j)*vec2(9.04,4.97),b=float(j)*vec2(4.61,3.38);
          isik+=izler(p,ray,vec2(-33.8,-413.65)+a,vec2(186.9,-815.15)+a,36.,89.,sapma)
               +izler(p,ray,vec2(511.,-165.)+b,vec2(800.,-561.)+b,36.,102.,sapma);
        }
        renk+=vec3(1.17,.51,.142)*isik*smoothstep(.34,.81,.59*k+.41*dalga);
        renk=mix(renk,ufuk,1.-exp(-.0000016384*dot(v,v)));
        gl_FragColor=vec4(renk,1.);`+cikis
  }));
  su.name='Haliç';
  su.rotation.x=-Math.PI/2;
  su.position.y=-73;
  sahne.add(su);
  return (t,kamera)=>{
    gok.position.copy(kamera.position);
    zaman.value=t*Math.PI/16;
  };
}
