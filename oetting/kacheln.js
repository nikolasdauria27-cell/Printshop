// Lädt die Stadt kachelweise rund um den Spieler: rechnen lassen (Worker), anzeigen, wieder wegräumen
import * as T from 'three';
import {G,deck} from './gelaende.js';import {RASTER,rasterNeu,K,X0,X1,Z0,Z1} from './welt.js';
const{floor,max,min,hypot,ceil,PI}=Math;
export function baueKacheln({S,welt,netz,daten,schoen}){
 const R1=schoen?680:430,R2=schoen?210:135,alle=new Map,offen=new Map,fertig=[],pg=new T.PlaneGeometry(K,K,32,32).rotateX(-PI/2);{const u=pg.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i))}
 const info={zonen:welt.zonen,sonder:welt.sonder,sperren:welt.sperren.map(s=>s.slice(0,3))};welt.sperren.length=0;
 let W=null,direkt=null,auftrag=[];const antwort=o=>{offen.delete(o.key+o.teil);if(o.fehler)console.warn('Kachel',o.key,o.fehler);else fertig.push(o)};
 const start=async()=>{direkt=null;await import('./kachel.js');self.KACHEL.init(netz,info,G.an?G:null);direkt=true};
 const bereit=(async()=>{try{W=new Worker(new URL('./kachel.js',import.meta.url));await new Promise((ok,nein)=>{W.onerror=nein;W.onmessage=e=>{if(e.data.key)antwort(e.data)};W.postMessage({netz,welt:info,gel:G.an?{h:G.h,n:G.n,m:G.m,x:G.x,z:G.z,s:G.s,d:G.d}:null});W.postMessage({key:'9999,9999',str:'{}',teil:'b'});const t=setInterval(()=>{if(fertig.some(o=>o.key=='9999,9999')){clearInterval(t);fertig.length=0;ok()}},20);setTimeout(()=>{clearInterval(t);nein(Error('Zeit'))},12000)});W.onerror=()=>{}}catch(e){W?.terminate?.();W=null;fertig.length=0;await start()}})();
 const stelle=(key,teil)=>{offen.set(key+teil,1);const str=daten[key]||'{}';if(W)W.postMessage({key,str,teil});else auftrag.push([key,str,teil])};
 const geo=a=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(a.p,3));g.setAttribute('normal',new T.BufferAttribute(a.n,4,true));g.setAttribute('uv',new T.BufferAttribute(a.u,2));g.setAttribute('color',new T.BufferAttribute(a.c,4,true));g.setIndex(new T.BufferAttribute(a.i,1));g.computeBoundingSphere();return g};
 const FLACH={A:1,M:1,B:1,P:1,K:1};
 const gruppe=(k,o)=>{const g=new T.Group;g.position.set(k.x,0,k.z);for(const m in o){const q=new T.Mesh(geo(o[m]),welt.mats[m]);q.receiveShadow=true;q.castShadow=!FLACH[m];q.matrixAutoUpdate=false;g.add(q)}g.matrixAutoUpdate=false;g.updateMatrix();S.add(g);return g};
 const bild=(k,b)=>{const t=new T.DataTexture(b.q,b.n,b.n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{t.image={data:null,width:b.n,height:b.n};t.onUpdate=null};if(k.boden.material.map){k.boden.material.map.dispose()}k.boden.material.map=t};
 const los=g=>{if(!g)return;g.removeFromParent();g.traverse(m=>m.geometry&&m.geometry!=pg&&m.geometry.dispose())};
 const wasserG=new T.PlaneGeometry(K,K,32,32).rotateX(-PI/2);
 const Mx=new T.Matrix4,Q=new T.Quaternion,up=new T.Vector3(0,1,0),P=new T.Vector3,Sk=new T.Vector3;let lNeu=true;
 function setze(o){const[ix,iz]=o.key.split(',').map(Number);let k=alle.get(o.key);
  if(o.art){if(k)weg(k);k={key:o.key,ix,iz,x:ix*K,z:iz*K,art:o.art,hoch:o.hoch,stell:o.stell,lampen:o.lampen};alle.set(o.key,k);RASTER.set(ix*1000+iz,k);rasterNeu();
   for(const s of welt.sperren)welt.sperreJetzt(s,k);
   k.g=gruppe(k,o.b);k.boden=new T.Mesh(pg,welt.bodenMat(null));k.boden.position.set(K/2,0,K/2);k.boden.receiveShadow=true;k.g.add(k.boden);bild(k,o.bild);
   if(o.wasser){if(!wasserG.userData.u){const u=wasserG.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*22,u.getY(i)*22);wasserG.userData.u=1}const w=new T.Mesh(wasserG,welt.wasser[0]);w.position.set(K/2,-1.05,K/2);w.receiveShadow=true;k.g.add(w)}
   const n=o.baum.length/6;k.baum=o.baum;k.mt=new Float32Array(n*16);for(let i=0;i<n;i++){const b=i*6,s=o.baum[b+3];Mx.compose(P.set(o.baum[b],0,o.baum[b+1]),Q.setFromAxisAngle(up,o.baum[b+4]),Sk.set(s,s,s)).toArray(k.mt,i*16)}
   k.g.updateMatrixWorld(true)}
  if(o.d&&k){if(!o.art)bild(k,o.bild);los(k.d);k.d=gruppe(k,o.d);k.d.updateMatrixWorld(true);lNeu=true}}
 function weg(k){los(k.g);k.boden.material.map?.dispose();k.boden.material.dispose();los(k.d);if(k.d)lNeu=true;alle.delete(k.key);RASTER.delete(k.ix*1000+k.iz);rasterNeu()}
 welt.sperreJetzt=([x,z,q,a=5],k0)=>{if(k0&&(x<k0.x-9||z<k0.z-9||x>k0.x+K+9||z>k0.z+K+9))return;for(let u=-q;u<=q;u+=.4)for(let v=-q;v<=q;v+=.4){if(u*u+v*v>q*q+.05)continue;const X=x+u,Z=z+v,k=RASTER.get(floor(X/K)*1000+floor(Z/K));if(!k||k0&&k!=k0)continue;const i=((Z-k.z)*2|0)*320+((X-k.x)*2|0);if((k.art[i]&7)!=1)k.art[i]=a}};
 const dist=(ix,iz,c)=>hypot(max(ix*K-c.x,0,c.x-ix*K-K),max(iz*K-c.z,0,c.z-iz*K-K)),I0=X0/K,I1=X1/K,J0=Z0/K,J1=Z1/K;let zeit=0,mitte=[{x:0,z:0}];
 function planen(){const L=[],n=ceil(R1/K)+1,ge=new Set;for(const c of mitte){const cx=floor(c.x/K),cz=floor(c.z/K);for(let i=cx-n;i<=cx+n;i++)for(let j=cz-n;j<=cz+n;j++){if(i<I0||i>=I1||j<J0||j>=J1)continue;const key=i+','+j;if(ge.has(key))continue;const d=min(...mitte.map(c=>dist(i,j,c)));if(d>R1)continue;ge.add(key);const k=alle.get(key),nah=d<R2;if(k&&(!nah||k.d))continue;if(offen.has(key+'b')||offen.has(key+'d')||offen.has(key+'bd'))continue;if(fertig.some(o=>o.key==key))continue;const v=c.vx||0,w=c.vz||0,l=hypot(v,w),vor=l>3?((i*K+80-c.x)*v+(j*K+80-c.z)*w)/l/(hypot(i*K+80-c.x,j*K+80-c.z)+1):0;L.push([d*(1-vor*.35)+(nah?-300:0),key,k?'d':nah?'bd':'b'])}}
  for(const k of[...alle.values()]){const d=min(...mitte.map(c=>dist(k.ix,k.iz,c)));if(d>R1+190)weg(k);else if(k.d&&d>R2+120){los(k.d);k.d=null;lNeu=true}}
  L.sort((a,b)=>a[0]-b[0]);return L}
 let liste=[];
 function takt(dt,m,eilig){mitte=m;zeit-=dt;if(zeit<=0||eilig){zeit=.3;liste=planen()}while(offen.size<(eilig?6:4)&&liste.length){const[,k,t]=liste.shift();stelle(k,t)}
  if(!W&&direkt&&auftrag.length){const[k,s,t]=auftrag.shift();try{antwort(self.KACHEL.bau(k,s,t)[0])}catch(e){offen.delete(k+t);console.warn(e)}}
  let n=eilig?9:1;while(n--&&fertig.length)setze(fertig.shift());
  if(lNeu&&!offen.size||lNeu&&zeit>.28){lNeu=false;const L=[];for(const k of alle.values())if(k.d)for(let i=0;i<k.lampen.length;i+=2)L.push([k.lampen[i],k.lampen[i+1]]);welt.lampenSetz(L)}}
 // warten, bis die Umgebung steht (Start, Fahrdienst, Krankenhaus)
 async function warte(m,r=150,melde){await bereit;for(let i=0;i<1500;i++){takt(.05,m,true);let f=0,n=0;for(const c of m)for(let a=floor((c.x-r)/K);a<=floor((c.x+r)/K);a++)for(let b=floor((c.z-r)/K);b<=floor((c.z+r)/K);b++){if(a<I0||a>=I1||b<J0||b>=J1)continue;if(dist(a,b,c)>r)continue;const d=min(...m.map(c=>dist(a,b,c)));n++;const k=alle.get(a+','+b);if(k&&(k.d||d>=R2))f++}melde?.(f/max(1,n));if(f>=n)return;await new Promise(r=>setTimeout(r,16))}}
 // Kartenbild einer Kachel, 1,5 Pixel je Meter
 const kb=new Map;function karte(ix,iz){const key=ix+','+iz;let c=kb.get(key);if(c){kb.delete(key);kb.set(key,c);return c}if(ix<I0||ix>=I1||iz<J0||iz>=J1)return null;const s=1.5,d=JSON.parse(daten[key]||'{}');c=document.createElement('canvas');c.width=c.height=K*s;const x=c.getContext('2d');x.fillStyle='#26342f';x.fillRect(0,0,240,240);x.setTransform(s/10,0,0,s/10,0,0);const poly=L=>{x.beginPath();for(const r of L){for(let i=0;i<r.length;i+=2)x[i?'lineTo':'moveTo'](r[i],r[i+1]);x.closePath()}x.fill('evenodd')};
  const FA={3:'#35513a',7:'#26432f',8:'#2f4a35',4:'#5c6660',0:'#3b4843',5:'#3f86a8'};for(const f of d.f||[]){x.fillStyle=f[1]==0x7b7a7a?'#46524d':FA[f[0]];poly(f.slice(2))}x.fillStyle='#3f86a8';for(const w of d.w||[])poly(w);x.lineCap=x.lineJoin='round';const zug=p=>{x.beginPath();for(let i=0;i<p.length;i+=2)x[i?'lineTo':'moveTo'](p[i],p[i+1]);x.stroke()};x.strokeStyle='#55625b';x.lineWidth=14;for(const p of d.p||[])zug(p[2]);x.strokeStyle='#8d9791';x.setLineDash([40,25]);x.lineWidth=22;x.lineCap='butt';for(const g of d.g||[])zug(g);x.setLineDash([]);x.lineCap='round';
  const R=(d.r||[]).map(i=>netz.r[i]).sort((a,b)=>a[1]-b[1]),zs=q=>{x.beginPath();q[4].forEach((n,i)=>x[i?'lineTo':'moveTo'](netz.n[n*2]-ix*K*10,netz.n[n*2+1]-iz*K*10));x.stroke()};x.strokeStyle='#1a2421';for(const q of R){x.lineWidth=q[1]+(q[1]>50?26:12);zs(q)}for(const q of R){x.strokeStyle=q[1]>=100?'#f0b04a':q[1]>=74?'#e8c66a':q[1]>50?'#c9cfca':'#8d9791';x.lineWidth=q[1];zs(q)}
  for(const b of d.h||[]){x.fillStyle=b[0]==3||b[0]==4?'#c58f5d':b[0]==5?'#3d4b45':'#4f6058';poly([b[6],...b[7]])}for(const b of d.x||[]){x.fillStyle='#4f6058';poly(b.slice(1))}
  x.setTransform(s,0,0,s,-ix*K*s,-iz*K*s);x.fillStyle='#d9a063';for(const[,p]of welt.sonder){x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));x.fill()}
  kb.set(key,c);if(kb.size>90)kb.delete(kb.keys().next().value);return c}
 return{get art(){return W?'worker':'direkt'},bereit,takt,warte,alle,karte,R1,R2,get offen(){return offen.size+liste.length+fertig.length}}}
