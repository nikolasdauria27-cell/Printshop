// Straßen als echte Flächen: Asphalt, Bordsteine, Gehwegplatten, Markierungen
import * as T from 'three';
import {rng,cv,tex,normal} from './texturen.js';
const {hypot,min,max,abs}=Math;
export const abst=(x,z,p)=>{let m=1e9;for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],l=(c-a)**2+(d-b)**2,t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));m=min(m,hypot(a+(c-a)*t-x,b+(d-b)*t-z))}return m};
// Ecken ausrunden
export function glatt(p){const o=[p[0]];for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],l1=hypot(a[0]-b[0],a[1]-b[1]),l2=hypot(c[0]-b[0],c[1]-b[1]),r=min(7,l1*.42,l2*.42),A=[b[0]+(a[0]-b[0])/l1*r,b[1]+(a[1]-b[1])/l1*r],C=[b[0]+(c[0]-b[0])/l2*r,b[1]+(c[1]-b[1])/l2*r];for(let k=0;k<=6;k++){const t=k/6,u=1-t;o.push([u*u*A[0]+2*u*t*b[0]+t*t*C[0],u*u*A[1]+2*u*t*b[1]+t*t*C[1]])}}o.push(p[p.length-1]);return o}
function teile(p,s){const o=[];for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],l=hypot(c-a,d-b);if(l<.01)continue;const n=max(1,Math.round(l/s));for(let k=0;k<n;k++)o.push([a+(c-a)*k/n,b+(d-b)*k/n])}o.push(p[p.length-1]);let w=0;return o.map((q,i)=>{const a=o[max(0,i-1)],b=o[min(o.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;if(i)w+=hypot(q[0]-o[i-1][0],q[1]-o[i-1][1]);return{x:q[0],z:q[1],nx:-(b[1]-a[1])/l,nz:(b[0]-a[0])/l,w}})}
class Band{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 v(x,y,z,nx,ny,nz,u,w,c=1){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,w);this.c.push(c,c,c);return this.p.length/3-1}
 q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 netz(m,g,schatten){if(!this.i.length)return;const o=new T.BufferGeometry;for(const[k,a,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])o.setAttribute(k,new T.Float32BufferAttribute(a,s));o.setIndex(this.i);const e=new T.Mesh(o,m);e.receiveShadow=true;e.castShadow=!!schatten;g.add(e);return e}}
function asphalt(){const r=rng(31),[c,x]=cv(1024),[h,z]=cv(1024),[ro,y]=cv(1024);x.fillStyle='#67676a';x.fillRect(0,0,1024,1024);z.fillStyle='#777';z.fillRect(0,0,1024,1024);y.fillStyle='#dcdcdc';y.fillRect(0,0,1024,1024);
 const um=(a,b,s,f)=>{for(const u of[0,1024,-1024])for(const v of[0,1024,-1024])if(a+u>-s&&a+u<1024+s&&b+v>-s&&b+v<1024+s)f(a+u,b+v)};
 for(let i=0;i<70;i++){const a=r()*1024,b=r()*1024,s=60+r()*190,g=r()<.5?'30,30,34':'150,148,142';um(a,b,s,(q,w)=>{const k=x.createRadialGradient(q,w,0,q,w,s);k.addColorStop(0,`rgba(${g},.13)`);k.addColorStop(1,`rgba(${g},0)`);x.fillStyle=k;x.fillRect(q-s,w-s,2*s,2*s)})}
 for(let i=0;i<52000;i++){const a=r()*1024,b=r()*1024,s=.8+r()*2.1,g=r();x.fillStyle=g<.5?`rgba(34,34,37,${.18+r()*.3})`:`rgba(${150+r()*60|0},${148+r()*56|0},${142+r()*50|0},${.12+r()*.34})`;x.fillRect(a,b,s,s);z.fillStyle=g<.5?'rgba(20,20,20,.4)':'rgba(230,230,230,.5)';z.fillRect(a,b,s,s)}
 for(let i=0;i<9;i++){let a=r()*1024,b=r()*1024,w=r()*6.3;for(let k=0;k<40+r()*60;k++){w+=(r()-.5)*.9;const c1=a+Math.cos(w)*7,d=b+Math.sin(w)*7;for(const[q,f,l]of[[x,'rgba(24,24,26,.55)',1.7],[z,'#000',2.4]]){q.strokeStyle=f;q.lineWidth=l;q.beginPath();q.moveTo(a,b);q.lineTo(c1,d);q.stroke()}a=c1;b=d}}
 return{map:tex(c),normalMap:normal(h,1.5),roughnessMap:tex(ro,0)}}
function platten(){const r=rng(33),[c,x]=cv(512),[h,z]=cv(512);x.fillStyle='#75716a';x.fillRect(0,0,512,512);z.fillStyle='#222';z.fillRect(0,0,512,512);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const g=168+r()*30|0,o=(j%2)*64;for(const u of[0,512]){x.fillStyle=`rgb(${g},${g-4},${g-13})`;x.fillRect(i*128+o+2-u,j*128+2,124,124);z.fillStyle='#ddd';z.fillRect(i*128+o+3-u,j*128+3,122,122)}}
 for(let i=0;i<14000;i++){const g=r()<.5?40:235;x.fillStyle=`rgba(${g},${g},${g-6},${.05+r()*.1})`;x.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}return{map:tex(c),normalMap:normal(h,1.2)}}
export function baueStrassen(R,g,was,innenHaus){
 const A=asphalt(),P=platten();for(const t of Object.values(P))t.repeat.set(1,1);
 const of=(m,f,u)=>{m.polygonOffset=true;m.polygonOffsetFactor=f;m.polygonOffsetUnits=u;return m};
 const ma=of(new T.MeshStandardMaterial({...A,vertexColors:true,roughness:.95,normalScale:new T.Vector2(.8,.8),envMapIntensity:.7}),-1,-2),mm=of(new T.MeshStandardMaterial({color:0xf0eee6,vertexColors:true,roughness:.7,map:null}),-2,-6),mp=new T.MeshStandardMaterial({...P,vertexColors:true,roughness:.9}),mb=new T.MeshStandardMaterial({color:0xb9b5ab,vertexColors:true,roughness:.8});
 const zell=new Map(),bd=(k,x,z)=>{const s=k+'|'+Math.floor((x+400)/140)+'|'+Math.floor((z+300)/140);if(!zell.has(s))zell.set(s,new Band);return zell.get(s)};
 const gross=R.filter(q=>q.w>5);for(const q of R)q.g=glatt(q.p);
 const andere=(q,x,z)=>{let m=1e9;for(const o of R)if(o!==q&&!(o.w<=5&&o.w<q.w)){let k=1;for(const a of[o.p[0]])if(0)k=0;m=min(m,abst(x,z,o.g)-o.w/2)}return m};
 for(const q of R){const S=teile(q.g,1.6),hw=q.w/2,sp=[-1,-.8,-.52,-.25,0,.25,.52,.8,1],to=[.93,1.0,.86,1.0,1.05,1.0,.86,1.0,.93];
  for(const s of S)s.a=andere(q,s.x,s.z);
  let vor=null,vb=null;for(let i=0;i<S.length;i++){const s=S[i],b=bd('a',s.x,s.z),k=max(0,min(1,(s.a-1)/6));const zeile=()=>sp.map((t,j)=>b.v(s.x+s.nx*t*hw,.02,s.z+s.nz*t*hw,0,1,0,(s.x+s.nx*t*hw)*.13,(s.z+s.nz*t*hw)*.13,q.w>5?1+(to[j]-1)*k:1));
   if(vor&&vb!==b){const v=S[i-1],k2=max(0,min(1,(v.a-1)/6));vor=sp.map((t,j)=>b.v(v.x+v.nx*t*hw,.02,v.z+v.nz*t*hw,0,1,0,(v.x+v.nx*t*hw)*.13,(v.z+v.nz*t*hw)*.13,q.w>5?1+(to[j]-1)*k2:1))}
   const n=zeile();if(vor)for(let j=0;j<8;j++)b.q(vor[j],vor[j+1],n[j+1],n[j]);vor=n;vb=b}
  // runde Enden, damit Kreuzungen geschlossen sind
  for(const s of[S[0],S[S.length-1]]){const b=bd('a',s.x,s.z),m=b.v(s.x,.02,s.z,0,1,0,s.x*.13,s.z*.13);let v=null;for(let i=0;i<=20;i++){const a=i/20*6.2832,x=s.x+Math.cos(a)*hw,z=s.z+Math.sin(a)*hw,n=b.v(x,.02,z,0,1,0,x*.13,z*.13);if(v!=null)b.i.push(m,n,v);v=n}}
  if(q.w<=5)continue;
  const strich=(s,e,o,br,f=1)=>{const b=bd('m',s.x,s.z),k=(t,d)=>b.v(t.x+t.nx*(o+d),.03,t.z+t.nz*(o+d),0,1,0,0,0,f),a=k(s,-br),c=k(s,br),d=k(e,br),h=k(e,-br);b.q(a,c,d,h)};
  const platz=s=>was(s.x+s.nx*(hw+2),s.z+s.nz*(hw+2))==4||was(s.x-s.nx*(hw+2),s.z-s.nz*(hw+2))==4;
  for(let i=0;i<S.length-1;i++){const s=S[i],e=S[i+1];if(min(s.a,e.a)>5&&q.w>=6.5&&q.n!='Kapellplatz'&&s.w%7.5<3.4)strich(s,e,0,.06);if(q.w>=6.5&&min(s.a,e.a)>.7)for(const o of[-1,1])strich(s,e,o*(hw-.28),.05,.92);if(min(s.a,e.a)>.05)for(const o of[-1,1])strich(s,e,o*(hw-.1),.1,.34)}
  // Bordstein und Gehweg
  for(const sg of[-1,1]){let v=null,vb2=null;for(let i=0;i<S.length;i++){const s=S[i],px=t=>s.x+s.nx*sg*t,pz=t=>s.z+s.nz*sg*t;let br=2;if(innenHaus(px(hw+1.9),pz(hw+1.9)))br=innenHaus(px(hw+1),pz(hw+1))?.6:1.1;const m=andere(q,px(hw+.9),pz(hw+.9)),frei=m>.35&&!innenHaus(px(hw+.4),pz(hw+.4))&&was(px(hw+2.4),pz(hw+2.4))!=4;
    if(!frei){v=null;continue}const K=bd('b',s.x,s.z),G=bd('g',s.x,s.z),y=.11,nx=-s.nx*sg,nz=-s.nz*sg,z1=()=>({k:[K.v(px(hw),0,pz(hw),nx,0,nz,0,0,.8),K.v(px(hw),y,pz(hw),nx,0,nz,0,0),K.v(px(hw),y,pz(hw),0,1,0,0,0),K.v(px(hw+.15),y,pz(hw+.15),0,1,0,0,0)],g:[G.v(px(hw+.15),y,pz(hw+.15),0,1,0,s.w*.5,0,.93),G.v(px(hw+br),y,pz(hw+br),0,1,0,s.w*.5,br*.5),G.v(px(hw+br),y,pz(hw+br),-nx,0,-nz,s.w*.5,0,.8),G.v(px(hw+br),-.05,pz(hw+br),-nx,0,-nz,s.w*.5,.1,.7)]});
    const n=z1();if(v&&vb2===K){const Q=(b,a,c,d,e)=>sg>0?b.q(a,c,d,e):b.q(e,d,c,a);Q(K,v.k[0],v.k[1],n.k[1],n.k[0]);Q(K,v.k[2],v.k[3],n.k[3],n.k[2]);Q(G,v.g[0],v.g[1],n.g[1],n.g[0]);Q(G,v.g[2],v.g[3],n.g[3],n.g[2])}
    if(v&&vb2!==K&&i>0){i--;v=null;vb2=null;const s0=S[i];if(bd('b',s0.x,s0.z)!==K){// Zellgrenze: letzte Reihe in die neue Zelle legen
      const p0=t=>s0.x+s0.nx*sg*t,q0=t=>s0.z+s0.nz*sg*t,a=-s0.nx*sg,b=-s0.nz*sg;v={k:[K.v(p0(hw),0,q0(hw),a,0,b,0,0,.8),K.v(p0(hw),y,q0(hw),a,0,b,0,0),K.v(p0(hw),y,q0(hw),0,1,0,0,0),K.v(p0(hw+.15),y,q0(hw+.15),0,1,0,0,0)],g:[G.v(p0(hw+.15),y,q0(hw+.15),0,1,0,s0.w*.5,0,.93),G.v(p0(hw+br),y,q0(hw+br),0,1,0,s0.w*.5,br*.5),G.v(p0(hw+br),y,q0(hw+br),-a,0,-b,s0.w*.5,0,.8),G.v(p0(hw+br),-.05,q0(hw+br),-a,0,-b,s0.w*.5,.1,.7)]};vb2=K}continue}
    v=n;vb2=K}}}
 // Zebrastreifen
 for(const[x,z]of[[24,42],[4,103],[-91,103],[-13,166]]){let m=1e9,q,s;for(const r of gross)for(const t of teile(r.g,.8)){const d=hypot(t.x-x,t.z-z);if(d<m){m=d;q=r;s=t}}const b=bd('m',s.x,s.z),tx=s.nz,tz=-s.nx;for(let o=-q.w/2+.5;o<q.w/2-.3;o+=1){const e=(a,c)=>b.v(s.x+s.nx*a+tx*c,.031,s.z+s.nz*a+tz*c,0,1,0,0,0);const c1=e(o,-1.6),c2=e(o+.52,-1.6),c3=e(o+.52,1.6),c4=e(o,1.6);b.i.push(c1,c2,c3,c1,c3,c4,c1,c3,c2,c1,c4,c3)}}
 // Kanaldeckel
 {const[c,x]=cv(256);x.fillStyle='#3b3b3d';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle='#77777a';x.lineWidth=7;x.beginPath();x.arc(128,128,112,0,7);x.stroke();for(let i=-5;i<6;i++)for(let j=-5;j<6;j++)if(i*i+j*j<26){x.fillStyle=(i+j)%2?'#6b6b6e':'#2a2a2c';x.fillRect(128+i*18-7,128+j*18-7,14,14)}const m=of(new T.MeshStandardMaterial({map:tex(c),alphaTest:.5,roughness:.5,metalness:.6}),-2,-6),r=rng(8),L=[];for(const q of gross){const S=teile(q.g,1);for(let i=12+(r()*20|0);i<S.length;i+=34+(r()*20|0))L.push([S[i].x+S[i].nx*(r()-.5)*q.w*.5,S[i].z+S[i].nz*(r()-.5)*q.w*.5])}const im=new T.InstancedMesh(new T.PlaneGeometry(.68,.68).rotateX(-Math.PI/2),m,L.length),M=new T.Matrix4;L.forEach((p,i)=>im.setMatrixAt(i,M.makeTranslation(p[0],.032,p[1])));im.receiveShadow=true;im.frustumCulled=false;g.add(im)}
 for(const[k,b]of zell)b.netz({a:ma,m:mm,b:mb,g:mp}[k[0]],g);
}
