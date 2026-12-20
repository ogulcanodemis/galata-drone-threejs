// Proje kökünden node doku/uret.mjs. Tek girdi kullanıcının Pexels fotoğrafı.
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const giris=fileURLToPath(new URL('../referans/hedef.png',import.meta.url));
function parca(x,y,en,boy) {
  const piksel=execFileSync('ffmpeg',['-v','error','-i',giris,'-vf',
    'crop='+[en,boy,x,y].join(':'),'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-']);
  // Turuncu ışıkta dahi ayrıntıyı koruyan kırmızı kanal. Aydınlatmanın
  // düşük frekanslarını log uzayında çıkar. Kırpılan yerler sadece taş.
  const yansit=(n,k)=>Math.abs(((n+k-1)%(2*k-2)+2*k-2)%(2*k-2)-(k-1));
  const oku=(u,v)=>Math.log(6+piksel[3*(yansit(u,en)+en*yansit(v,boy))]);
  const veri=[];
  for(let j=0;j<boy;j++) for(let i=0;i<en;i++){
    let ort=0;
    for(let a=-12;a<=12;a+=2) for(let b=-12;b<=12;b+=2) ort+=oku(i+a,j+b);
    veri.push(oku(i,j)-ort/169);
  }
  const sapma=Math.sqrt(veri.reduce((s,v)=>s+v*v,0)/veri.length);
  return (u,v)=>veri[yansit(u,en)+en*yansit(v,boy)]/sapma;
}
const tas=[parca(95,528,80,118),parca(607,1412,113,171),parca(54,1340,87,170)];
// 64 piksel aralıklarla üst üste binen yamalar. Sınırdaki komşuyu
// karşı kenardan alarak değer ve eğimi döşeme boyunca sürekli tut.
const n=256, out=Buffer.alloc(n*n);
for(let j=0;j<n;j++) for(let i=0;i<n;i++){
  let s=0,k=0;
  for(let b=0;b<2;b++) for(let a=0;a<2;a++){
    const u=i%64-64*a,v=j%64-64*b;
    const id=((i>>6)+a)%4+4*(((j>>6)+b)%4);
    const w=Math.cos(Math.PI*u/128)**2*Math.cos(Math.PI*v/128)**2;
    const t=tas[id%3](41+(id%2?u:v)+id*31,60+(id%2?v:-u)+id*13);
    s+=w*t;k+=w*w;
  }
  out[i+n*j]=Math.round(Math.max(0,Math.min(255,128+37*s/Math.sqrt(k))));
}
writeFileSync(new URL('kirec.js',import.meta.url),
  "// node doku/uret.mjs ile üretilen 256² tek kanallı kabartma.\nexport const kirec=Uint8Array.from(atob('"+
  out.toString('base64')+"'),c=>c.charCodeAt(0));\n");
console.log('Ayrıntı haritası',out.length,'bayt, aralık',Math.min(...out),Math.max(...out));
