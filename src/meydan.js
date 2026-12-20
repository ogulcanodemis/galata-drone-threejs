import {tohumlu} from '../motor.js';

export function meydanKur(ekle,aydinlik,hale,kisi,levha){
  const r=tohumlu(1353),yer=-37.65,pi=Math.PI;
  const demir=0x313339,krem=0xffe2b4,kirmizi=0xba2524;
  function grup(x,z,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    function parca(u,h,v,w,b,d,k,t='kutu',egim=0){
      ekle(t,x+c*u+s*v,yer+h,z+c*v-s*u,w,b,d,k,a,egim);
    }
    parca.nokta=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
    return parca;
  }

  // Katmanlı taçlar ve dışarı açılan ana dallar.
  for(const [x,z,k] of [[13,-6,1],[-4,-13,.94],[-10,11,1.02],[8,16,1.08],
    [-14,16,.48],[16,9,.41],[-19,-6,.42]]){
    const p=grup(x,z);
    p(0,2.8*k,0,.82*k,5.6*k,.82*k,0x66503b,'dal');
    for(let i=0;i<9;i++){
      const a=i*2.4,q=grup(x,z,a),v=(1.8+r()*1.36)*k,h=(3.4+r()*2.4)*k;
      q(0,h+1.65*k,v/2,.32*k,Math.hypot(3.3*k,v),.32*k,0x695541,'dal',Math.atan2(v,3.3*k));
      for(let j=0;j<31;j++){
        const w=(j<4?3.56:.87+r()*1.42)*k;
        q((r()-.5)*3.4*k,h+(2.5+r()*3.3)*k,v+(r()-.5)*3.2*k,w,w*.87,w,
          [0x384c2a,0x587439,0x748548,0x485f32][j%4],'tac');
      }
    }
    aydinlik.lamba(x,z,4,.65);
  }
  for(const [x,z] of [[19,5],[9,-17],[-10,-17],[-19,3],[-6,19],[13,14]]){
    const p=grup(x,z,Math.atan2(x,z));
    p(0,2.55,0,.115,5.1,.115,demir,'depo');
    p(0,.47,0,.25,.94,.25,demir,'pabuc');
    p(0,5,0,1.96,.088,.095,demir);
    for(const s of [-1,1]){
      p(s*.91,5,0,.43,.155,.31,demir);
      p(s*.91,4.914,0,.39,.035,.28,0xffd299,'far');
      const [u,v]=p.nokta(s*.91,0);hale(u,yer+4.86,v);
    }
    aydinlik.lamba(x,z,8,.86);
    p(.78,.46,0,.48,.92,.48,0x415049,'depo');
    p(.78,.93,0,.53,.09,.53,demir,'depo');
  }
  for(let i=0;i<72;i++){
    const a=i*pi/36,x=20.85*Math.sin(a),z=20.85*Math.cos(a);
    if(Math.abs(z)>2.3&&i%12) grup(x,z)(0,0,0,.55,.57,.55,demir,'tepe');
  }
  const bahce=grup(-4,16);
  bahce(0,.1,0,12,.2,4,0x486332);
  for(let i=0;i<23;i++){
    bahce(i*.5-5.5,.57,-.9,1.32,1+r(),1.38,0x496837,'tac');
    for(let j=0;j<1+2*r();j++) bahce(i*.49-5.4,.35+j*.34,.6,.47,.32,1.2,0xa99d89);
  }
  for(const s of [-1,1]){
    for(let j=-30;j<=30;j++) bahce(j*.2,.69,s*2,.034,1.38,.034,demir);
    for(const h of [.24,1.19]){
      bahce(0,h,s*2,12,.05,.055,demir);
      bahce(6*s,h,0,.055,.05,4,demir);
    }
    for(let j=-10;j<=10;j++) bahce(6*s,.69,j*.2,.035,1.38,.035,demir);
  }
  const pano=grup(20,3);
  pano(0,.74,0,.91,1.48,.46,0x80857e);
  for(let i=0;i<17;i++) pano(r()*.69-.35,.45+r()*.86,.233,.11,.085,.01,i%2?krem:0x587c8b);

  // Simit tezgâhı, tramvay büfesi ve giriş gişesi.
  const araba=grup(10.9,-8.9,2.31);
  for(const s of [-1,1]){
    araba(0,.29,s*.37,.57,.57,.09,demir,'canak');
    araba(0,.29,s*.42,.31,.31,.08,krem,'canak');
    for(const t of [-1,1]) araba(s*.85,1.27,t*.35,.05,1.72,.05,kirmizi);
  }
  araba(0,.72,0,1.82,.53,.83,kirmizi);
  araba(0,1,0,1.89,.06,.86,krem);
  araba(0,1.41,0,1.69,.79,.68,0xa1cee2,'cam');
  for(let i=0;i<7;i++) for(let j=0;j<3+i%4;j++)
    araba((i-3)*.224,1.06+j*.052,0,1,1,1,0xd88632,'simit');
  for(let i=-5;i<=5;i++){
    araba(.19*i,2,0,.191,.15,1.21,i%2?kirmizi:krem);
    araba(.19*i,1.87,.57,.191,.18,.04,i%2?kirmizi:krem);
  }
  araba(0,1.89,0,1.49,.04,.12,0xffc478,'isik');
  aydinlik.lamba(11,-9,3,.84);
  for(const [x,z,a,tram] of [[-12.7,-5.7,-1.98,true],[8.6,5.94,1,false]]){
    const p=grup(x,z,a),w=tram?3.96:1.82,k=tram?0xa52226:0x394740;
    p(0,.61,0,w,1.21,1.49,k);
    p(0,1.71,0,w-.11,1.2,1.34,0x955c35,'isik');
    for(let j=0;j<=(tram?6:3);j++) p(w*(j/(tram?6:3)-.5),1.75,0,.09,1.32,1.49,krem);
    for(const y of [1.17,2.34]) p(0,y,0,w+.12,.1,1.68,krem);
    p(0,2.49,0,w+.41,.22,1.94,k);
    if(tram){
      p(0,2.67,0,w-.68,.18,1.24,0x5b3732);
      for(const s of [-1,1]){
        p(s*1.43,.17,0,.58,.52,1.55,demir);
        p(s*2,.71,0,.08,.29,.31,krem,'isik');
      }
      levha(p.nokta,0,yer+.76,.751,.99,.31,2);
    }
    aydinlik.lamba(x,z,4,.6);
  }
  for(let j=0;j<8;j++){
    const a=.81-j*.09;
    kisi(11.9*Math.sin(a),11.9*Math.cos(a),yer,a+pi/2);
  }
  for(const d of [-1,1]) kisi(...araba.nokta(0,d),yer,2.31+(d>0?pi:0));
  for(const u of [-1.25,0,1.25]) kisi(...grup(-12.7,-5.7,-1.98).nokta(u,-1.36),yer,-1.98);
  for(const [x,z,n] of [[12,-2,3],[5,-11,2],[-8,-10,3],[-12,2,2],[14,6,3],[-12,9,2],[6,14,3]]){
    for(let i=0;i<n;i++){
      const a=i*2*pi/n+.45;
      kisi(x+.72*Math.sin(a),z+.72*Math.cos(a),yer,a+pi,'gestic_talk_relaxed_01');
    }
  }
  for(const [x,z] of [[18,3],[14,1],[10,1.8],[9,-5],[3,-14],[-2,-12],[-9,-6],
    [-13,-1],[-11,5],[-7,10],[-4,11],[0,13],[13,10],[16,-3],[19,-2]]){
    kisi(x,z,yer,Math.atan2(-x,-z),r()<.5?'cell_phone_textmessage':'idle_look_around_01');
  }
  for(let j=0;j<21;j++){
    const p=grup(8+r()*5,-5+r()*3,r()*6.28);
    p(0,.14,0,.14,.16,.29,0x81868a,'canak');
    p(0,.22,.106,.105,.12,.12,0x495456,'tac');
    p(0,.22,.17,.031,.03,.07,0xb78b66);
  }
}
