// Alle Oberflächen (Fassaden, Dächer, Pflaster) werden hier gezeichnet
import * as T from 'three';
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
export const tex=(c,srgb=1,rep=1)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
function koernung(x,w,h,a,r){const d=x.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const n=(r()-.5)*a;p[i]+=n;p[i+1]+=n;p[i+2]+=n}x.putImageData(d,0,0)}
export function normal(c,s=2){const w=c.width,h=c.height,p=c.getContext('2d').getImageData(0,0,w,h).data,[o,x]=cv(w,h),d=x.createImageData(w,h),q=d.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const g=(a,b)=>p[(((b+h)%h)*w+(a+w)%w)*4]/255;let dx=(g(i-1,j)-g(i+1,j))*s,dy=(g(i,j+1)-g(i,j-1))*s;const l=Math.hypot(dx,dy,1),k=(j*w+i)*4;q[k]=(dx/l*.5+.5)*255;q[k+1]=(dy/l*.5+.5)*255;q[k+2]=(1/l*.5+.5)*255;q[k+3]=255}
 x.putImageData(d,0,0);return tex(o,0)}
function satz(w,h,mal,seed,n=2.2){const r=rng(seed),[c,x]=cv(w,h),[ro,y]=cv(w,h),[ho,z]=cv(w,h),[em,e]=cv(w,h);
 x.fillStyle='#fff';x.fillRect(0,0,w,h);y.fillStyle='#e6e6e6';y.fillRect(0,0,w,h);z.fillStyle='#b0b0b0';z.fillRect(0,0,w,h);e.fillStyle='#000';e.fillRect(0,0,w,h);
 for(let i=0;i<46;i++){x.fillStyle=`rgba(${r()<.5?'120,105,80':'255,255,255'},${r()*.05})`;const a=r()*w,b=r()*h,s=30+r()*120;x.beginPath();x.ellipse(a,b,s,s*(.5+r()),0,0,7);x.fill()}
 mal(x,y,z,e,r);koernung(x,w,h,9,r);
 return{map:tex(c),roughnessMap:tex(ro,0),normalMap:normal(ho,n),emissiveMap:tex(em)}}
function glas(x,y,z,e,r,a,b,w,h,licht=.4){const g=x.createLinearGradient(a,b,a+w*.5,b+h);const k=r()*18;g.addColorStop(0,`rgb(${58+k},${74+k},${90+k})`);g.addColorStop(.5,`rgb(${30+k},${38+k},${48+k})`);g.addColorStop(1,`rgb(${20+k},${25+k},${32+k})`);x.fillStyle=g;x.fillRect(a,b,w,h);
 if(r()<.6){x.fillStyle=`rgba(235,230,220,${.35+r()*.3})`;const s=w*(.16+r()*.12);x.fillRect(a,b,s,h);x.fillRect(a+w-s,b,s,h)}
 y.fillStyle='#1c1c1c';y.fillRect(a,b,w,h);z.fillStyle='#303030';z.fillRect(a,b,w,h);
 if(r()<licht){const g=e.createLinearGradient(a,b,a,b+h),f=.6+r()*.4;g.addColorStop(0,`rgb(${255*f},${196*f},${116*f})`);g.addColorStop(1,`rgb(${200*f},${130*f},${60*f})`);e.fillStyle=g;e.fillRect(a,b,w,h)}}
const rahmen=(x,y,z,e,a,b,w,h,f,d='#f6f4ee')=>{for(const[c,k]of[[x,d],[y,'#999'],[z,'#8a8a8a'],[e,'#000']]){c.strokeStyle=k;c.lineWidth=f;c.strokeRect(a,b,w,h)}};
const strich=(x,z,e,a,b,w,h,d='#f6f4ee')=>{x.fillStyle=d;x.fillRect(a,b,w,h);z.fillStyle='#808080';z.fillRect(a,b,w,h);e.fillStyle='#000';e.fillRect(a,b,w,h)};
function fenster(x,y,z,e,r,cx,by,w,h,o){const a=cx-w/2,b=by-h;
 if(o.fasche){x.fillStyle='#fbf8f0';x.fillRect(a-13,b-15,w+26,h+22);z.fillStyle='#d2d2d2';z.fillRect(a-13,b-15,w+26,h+22);x.fillStyle='rgba(60,50,35,.20)';x.fillRect(a-13,b+h+7,w+26,3)}
 if(o.verd){x.fillStyle='#fbf8f0';x.fillRect(a-20,b-26,w+40,10);z.fillStyle='#fff';z.fillRect(a-20,b-26,w+40,10);x.fillStyle='rgba(50,40,30,.35)';x.fillRect(a-20,b-16,w+40,5)}
 if(o.laden){for(const s of[a-w*.52-4,a+w+4]){x.fillStyle=o.laden;x.fillRect(s,b,w*.52,h);z.fillStyle='#d8d8d8';z.fillRect(s,b,w*.52,h);x.fillStyle='rgba(0,0,0,.16)';for(let k=6;k<h-4;k+=7)x.fillRect(s+5,b+k,w*.52-10,2)}}
 glas(x,y,z,e,r,a,b,w,h,o.licht);rahmen(x,y,z,e,a,b,w,h,8);strich(x,z,e,cx-3,b,6,h);strich(x,z,e,a,b+h*.32,w,5);if(o.spr)strich(x,z,e,a,b+h*.66,w,3);
 x.fillStyle='rgba(0,0,0,.35)';x.fillRect(a+4,b+4,w-8,6);
 x.fillStyle='#e9e5da';x.fillRect(a-14,b+h+2,w+28,9);z.fillStyle='#fff';z.fillRect(a-14,b+h+2,w+28,9);x.fillStyle='rgba(40,30,20,.3)';x.fillRect(a-14,b+h+11,w+28,5)}
export function material(s,o={}){return new T.MeshStandardMaterial({vertexColors:true,...s,emissive:0xffffff,emissiveIntensity:0,normalScale:new T.Vector2(.9,.9),...o})}
export function fassaden(){
 const alt=satz(1024,512,(x,y,z,e,r)=>{for(let j=0;j<2;j++){for(let i=0;i<4;i++)fenster(x,y,z,e,r,128+i*256,j*256+206,92,142,{fasche:1,verd:1,spr:1,licht:.35});x.fillStyle='rgba(255,255,255,.8)';x.fillRect(0,j*256+250,1024,6);z.fillStyle='#e0e0e0';z.fillRect(0,j*256+250,1024,6);x.fillStyle='rgba(60,50,30,.18)';x.fillRect(0,j*256,1024,4)}},11);
 const haus=satz(1024,512,(x,y,z,e,r)=>{const L=['#5d7a5a','#7a5a3e','#5d7a5a','#7a5a3e'];for(let j=0;j<2;j++)for(let i=0;i<4;i++)fenster(x,y,z,e,r,128+i*256,j*256+204,i%2?84:96,122,{laden:i%2?0:L[j],licht:.45})},12);
 const eg=satz(1024,256,(x,y,z,e,r)=>{for(let i=0;i<4;i++){if(i==2){strich(x,z,e,80+i*256,44,96,200,'#f5f2e9');strich(x,z,e,90+i*256,54,76,190,'#6b4a30');x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=3;x.strokeRect(100+i*256,120,56,54);x.strokeRect(100+i*256,184,56,46);glas(x,y,z,e,r,100+i*256,62,56,46,.9)}else fenster(x,y,z,e,r,128+i*256,190,94,112,{fasche:r()<.5,licht:.5})}x.fillStyle='rgba(95,88,78,.55)';x.fillRect(0,226,1024,30);x.fillStyle='rgba(60,50,40,.25)';x.fillRect(0,223,1024,3)},13);
 const laden=satz(1024,256,(x,y,z,e,r)=>{const H=['#5b2f22','#2d4638','#3a3530','#27405a'],W=['#c9b48a','#b85c48','#d8cdb8','#8aa58c','#d9a441','#7c8fa6'];for(let i=0;i<4;i++){const a=i*256+26,tr=i==1;x.fillStyle='#efe8d8';x.fillRect(a-16,26,236,222);z.fillStyle='#d6d6d6';z.fillRect(a-16,26,236,222);
   x.fillStyle=H[i];x.fillRect(a-4,34,212,36);z.fillStyle='#fff';z.fillRect(a-4,34,212,36);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(a-4,34,212,3);
   const w=tr?96:204;glas(x,y,z,e,r,a,76,w,152,1);for(let k=0;k<(tr?4:11);k++){x.fillStyle=W[r()*W.length|0];const q=10+r()*18,v=14+r()*46;x.fillRect(a+8+r()*(w-40),222-v-(r()<.4?52:0),q,v)}x.fillStyle='rgba(20,25,30,.28)';x.fillRect(a,76,w,152);rahmen(x,y,z,e,a,76,w,152,9,H[i]);
   if(tr){strich(x,z,e,a+108,76,96,172,H[i]);glas(x,y,z,e,r,a+120,88,72,104,1)}
   x.fillStyle='rgba(0,0,0,.35)';x.fillRect(a-4,70,212,9)}x.fillStyle='rgba(90,84,74,.6)';x.fillRect(0,240,1024,16)},14);
 const neu=satz(1024,512,(x,y,z,e,r)=>{for(let j=0;j<2;j++)for(let i=0;i<4;i++){glas(x,y,z,e,r,i*256+10,j*256+70,236,138,.4);rahmen(x,y,z,e,i*256+10,j*256+70,236,138,7,'#4a4f55');strich(x,z,e,i*256+126,j*256+70,5,138,'#4a4f55');x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i*256,j*256+250,256,4)}},15);
 const glatt=satz(256,256,()=>{},16,.6);
 const got=satz(512,1024,(x,y,z,e,r)=>{for(let k=0;k<1024;k+=32)for(let i=0;i<9;i++){const g=r()*46;x.fillStyle=`rgba(${70+g},${62+g},${48+g},${.10+r()*.2})`;x.fillRect(i*64-(k/32%2)*32,k,62,30);z.fillStyle='rgba(0,0,0,.3)';z.fillRect(0,k,512,2)}
   const p=(c,m)=>{c.beginPath();c.moveTo(150-m,860+m);c.lineTo(150-m,300);c.quadraticCurveTo(156-m,170-m,256,96-m);c.quadraticCurveTo(356+m,170-m,362+m,300);c.lineTo(362+m,860+m);c.closePath()};
   p(x,26);x.fillStyle='#e6dfcd';x.fill();p(z,26);z.fillStyle='#e8e8e8';z.fill();p(x,0);const g=x.createLinearGradient(0,96,0,860);g.addColorStop(0,'#4a5a68');g.addColorStop(1,'#232b33');x.fillStyle=g;x.fill();p(y,0);y.fillStyle='#303030';y.fill();p(z,0);z.fillStyle='#202020';z.fill();p(e,0);e.fillStyle='#c98a45';e.fill();
   for(const c of[x,z,e]){c.strokeStyle=c===x?'#d9d1bd':c===e?'#000':'#aaa';c.lineWidth=11;for(const a of[221,291]){c.beginPath();c.moveTo(a,860);c.lineTo(a,300);c.stroke()}c.beginPath();c.arc(256,215,42,0,7);c.stroke();c.lineWidth=3;for(let k=340;k<860;k+=40){c.beginPath();c.moveTo(150,k);c.lineTo(362,k);c.stroke()}}},17,2.4);
 return{alt,haus,eg,laden,neu,glatt,got}}
export function dach(){return satz(512,512,(x,y,z,e,r)=>{for(let j=0;j<16;j++)for(let i=-1;i<13;i++){const a=i*42.67+(j%2)*21.3,b=j*32,g=205+r()*50|0;x.fillStyle=`rgb(${g},${g-(r()*16|0)},${g-(r()*20|0)})`;x.beginPath();x.roundRect(a+1,b-10,40,42,[0,0,16,16]);x.fill();x.strokeStyle='rgba(0,0,0,.42)';x.lineWidth=2.5;x.stroke();const q=z.createLinearGradient(0,b-6,0,b+32);q.addColorStop(0,'#606060');q.addColorStop(1,'#e8e8e8');z.fillStyle=q;z.beginPath();z.roundRect(a+1,b-10,40,42,[0,0,16,16]);z.fill();z.strokeStyle='#333';z.lineWidth=2;z.stroke()}},21,2.6)}
export function boden(){const r=rng(5),[c,x]=cv(512),[p,q]=cv(512);x.fillStyle='#808080';x.fillRect(0,0,512,512);
 for(let i=0;i<9000;i++){const g=r()*255|0;x.fillStyle=`rgba(${g},${g},${g},.22)`;const a=r()*512,b=r()*512,s=1+r()*3;x.fillRect(a,b,s,s)}
 for(let i=0;i<150;i++){const g=r()<.5?0:255,a=r()*512,b=r()*512,s=24+r()*70;for(const u of[0,512,-512])for(const v of[0,512,-512]){const h=x.createRadialGradient(a+u,b+v,0,a+u,b+v,s);h.addColorStop(0,`rgba(128,${g},128,.10)`);h.addColorStop(1,'rgba(128,128,128,0)');x.fillStyle=h;x.fillRect(a+u-s,b+v-s,2*s,2*s)}}
 q.fillStyle='#5a5a5a';q.fillRect(0,0,512,512);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const g=170+r()*85|0;q.fillStyle=`rgb(${g},${g},${g})`;q.beginPath();q.roundRect(i*32+(j%2)*16-14,j*32+2,28+r()*2,28,6);q.fill();if(i==0&&j%2){q.beginPath();q.roundRect(512-14+2,j*32+2,28,28,6);q.fill()}}
 return[tex(c,0),tex(p,0)]}
export function votiv(){const r=rng(9),[c,x]=cv(1024,256);x.fillStyle='#4b3a2a';x.fillRect(0,0,1024,256);for(let i=0;i<190;i++){const w=26+r()*46,h=26+r()*42,a=r()*1000,b=r()*230;x.fillStyle=['#2b1d12','#7a5a2b','#c09a4e','#1d1712'][r()*4|0];x.fillRect(a,b,w,h);const g=x.createLinearGradient(a,b,a,b+h);g.addColorStop(0,`hsl(${200+r()*30},35%,${45+r()*25}%)`);g.addColorStop(.6,`hsl(${30+r()*60},35%,40%)`);g.addColorStop(1,`hsl(${20+r()*20},40%,22%)`);x.fillStyle=g;x.fillRect(a+4,b+4,w-8,h-8);x.fillStyle=`hsl(${r()*360},50%,45%)`;x.fillRect(a+w*.4,b+h*.45,w*.18,h*.35)}return tex(c)}
