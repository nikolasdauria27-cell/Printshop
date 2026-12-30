// Oberflächen der Straßen: Asphalt und Gehwegplatten
import {rng,cv,tex,normal} from './texturen.js';
export function asphalt(){const r=rng(31),[c,x]=cv(1024),[h,z]=cv(1024),[ro,y]=cv(1024);x.fillStyle='#67676a';x.fillRect(0,0,1024,1024);z.fillStyle='#777';z.fillRect(0,0,1024,1024);y.fillStyle='#dcdcdc';y.fillRect(0,0,1024,1024);
 const um=(a,b,s,f)=>{for(const u of[0,1024,-1024])for(const v of[0,1024,-1024])if(a+u>-s&&a+u<1024+s&&b+v>-s&&b+v<1024+s)f(a+u,b+v)};
 for(let i=0;i<70;i++){const a=r()*1024,b=r()*1024,s=60+r()*190,g=r()<.5?'30,30,34':'150,148,142';um(a,b,s,(q,w)=>{const k=x.createRadialGradient(q,w,0,q,w,s);k.addColorStop(0,`rgba(${g},.13)`);k.addColorStop(1,`rgba(${g},0)`);x.fillStyle=k;x.fillRect(q-s,w-s,2*s,2*s)})}
 for(let i=0;i<52000;i++){const a=r()*1024,b=r()*1024,s=.8+r()*2.1,g=r();x.fillStyle=g<.5?`rgba(34,34,37,${.18+r()*.3})`:`rgba(${150+r()*60|0},${148+r()*56|0},${142+r()*50|0},${.12+r()*.34})`;x.fillRect(a,b,s,s);z.fillStyle=g<.5?'rgba(20,20,20,.4)':'rgba(230,230,230,.5)';z.fillRect(a,b,s,s)}
 for(let i=0;i<9;i++){let a=r()*1024,b=r()*1024,w=r()*6.3;for(let k=0;k<40+r()*60;k++){w+=(r()-.5)*.9;const c1=a+Math.cos(w)*7,d=b+Math.sin(w)*7;for(const[q,f,l]of[[x,'rgba(24,24,26,.55)',1.7],[z,'#000',2.4]]){q.strokeStyle=f;q.lineWidth=l;q.beginPath();q.moveTo(a,b);q.lineTo(c1,d);q.stroke()}a=c1;b=d}}
 return{map:tex(c),normalMap:normal(h,1.5),roughnessMap:tex(ro,0)}}
export function platten(){const r=rng(33),[c,x]=cv(512),[h,z]=cv(512);x.fillStyle='#75716a';x.fillRect(0,0,512,512);z.fillStyle='#222';z.fillRect(0,0,512,512);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const g=168+r()*30|0,o=(j%2)*64;for(const u of[0,512]){x.fillStyle=`rgb(${g},${g-4},${g-13})`;x.fillRect(i*128+o+2-u,j*128+2,124,124);z.fillStyle='#ddd';z.fillRect(i*128+o+3-u,j*128+3,122,122)}}
 for(let i=0;i<14000;i++){const g=r()<.5?40:235;x.fillStyle=`rgba(${g},${g},${g-6},${.05+r()*.1})`;x.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}return{map:tex(c),normalMap:normal(h,1.2)}}
