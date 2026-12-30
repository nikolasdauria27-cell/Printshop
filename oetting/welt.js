// Baut Altötting aus stadt.json: Boden, Häuser, Kirchen, Bäume. x = Osten, z = Süden, 1 Einheit = 1 Meter, Gnadenkapelle = Nullpunkt
import * as T from 'three';
import {baueStrassen,glatt} from './strasse.js';
import {rng,cv,tex,fassaden,dach,boden,votiv,material} from './texturen.js';
export const X0=-330,X1=366,Z0=-205,Z1=305,B=X1-X0,H=Z1-Z0;
const V3=(x,y,z)=>new T.Vector3(x,y,z);
export const G=2,GW=B*G,GH=H*G; export const art=new Uint8Array(GW*GH),hoch=new Uint8Array(GW*GH); // 0 frei 1 Haus 2 Wasser 3 Wiese 4 Platz 5 Hindernis 6 Straße
const zelle=(x,z)=>{const i=(x-X0)*G|0,j=(z-Z0)*G|0;return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i};
export const hub=new Uint8Array(GW*GH);export const stufe=(x,z)=>{const k=zelle(x,z);return k>=0&&hub[k]?.11:0};
export const was=(x,z)=>{const k=zelle(x,z);return k<0?1:art[k]};
export const dachhoehe=(x,z)=>{const k=zelle(x,z);return k<0||art[k]!=1?0:hoch[k]};
export const zu=(x,z)=>{const w=was(x,z);return w==1||w==2||w==5};
class Sack{constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
 tri(a,b,c,ua,ub,uc,f,n){if(!n){n=V3().subVectors(b,a).cross(V3().subVectors(c,a)).normalize()}for(const[q,w]of[[a,ua],[b,ub],[c,uc]]){this.p.push(q.x,q.y,q.z);this.n.push(n.x,n.y,n.z);this.u.push(w[0],w[1]);this.c.push(f.r,f.g,f.b)}}
 // Viereck a(unten links) b(unten rechts) c(oben rechts) d(oben links), von außen gesehen
 quad(a,b,c,d,u0,v0,u1,v1,f){this.tri(a,b,c,[u0,v0],[u1,v0],[u1,v1],f);this.tri(a,c,d,[u0,v0],[u1,v1],[u0,v1],f)}
 box(x,y,z,w,h,t,ry,f,s=.25){const c=Math.cos(ry),q=Math.sin(ry),P=(a,b,e)=>V3(x+a*c+e*q,y+b,z-a*q+e*c),w2=w/2,t2=t/2;
  const E=[[-w2,-t2],[w2,-t2],[w2,t2],[-w2,t2]].reverse();for(let i=0;i<4;i++){const[a,b]=E[i],[d,e]=E[(i+1)%4],l=Math.hypot(a-d,b-e);this.quad(P(a,0,b),P(d,0,e),P(d,h,e),P(a,h,b),0,0,l*s,h*s,f)}
  this.quad(P(-w2,h,t2),P(w2,h,t2),P(w2,h,-t2),P(-w2,h,-t2),0,0,w*s,t*s,f)}
 // Pyramide/Zylinder als gestapelte Ringe [[radius,höhe],...]
 ringe(x,y,z,n,R,f,ry=0,s=.25,glatt=0){const pt=(r,h,i)=>{const a=ry+i/n*Math.PI*2;return V3(x+Math.sin(a)*r,y+h,z+Math.cos(a)*r)};for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const[r0,h0]=R[k],[r1,h1]=R[k+1],w=Math.PI*2/n*s,a=pt(r0,h0,i),b=pt(r0,h0,i+1),c=pt(r1,h1,i+1),d=pt(r1,h1,i);if(r0>.001)this.tri(a,b,c,[i*r0*w,h0*s],[(i+1)*r0*w,h0*s],[(i+1)*r1*w,h1*s],f);if(r1>.001)this.tri(a,c,d,[i*r0*w,h0*s],[(i+1)*r1*w,h1*s],[i*r1*w,h1*s],f)}}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return g}}
const F=h=>new T.Color(h);
export const orte=[['Gnadenkapelle',0,0,16],['Stiftspfarrkirche',-22,40,14],['St. Magdalena',38,28,17],['Rathaus',20,-68,17],['Hotel zur Post',42,-52,16],['Marienbrunnen',-67,-16,14],['Tilly-Denkmal',-45,23,12],['Tillybrunnen',2,111,14],['Panorama Altötting',227,28,28],['Basilika St. Anna',-195,-120,34],['Bruder-Konrad-Kirche',-150,-78,20],['Kultur + Kongress Forum',166,-22,34],['Schatzkammer',-2,-98,20],['Bahnhofstraße',5,190,20]];

export function baueWelt(D,S,schoen){
 const g=new T.Group();S.add(g);const r=rng(77);
 const poly=(c,rings,s,ox=X0,oz=Z0)=>{c.beginPath();for(const q of rings){q.forEach(([x,z],i)=>c[i?'lineTo':'moveTo']((x-ox)*s,(z-oz)*s));c.closePath()}};
 const linie=(c,p,s)=>{c.beginPath();p.forEach(([x,z],i)=>c[i?'lineTo':'moveTo']((x-X0)*s,(z-Z0)*s));c.stroke()};
 // ---- eigene Bauwerke (Achsen aus der Karte)
 const KA=.2,kd=[Math.cos(KA),Math.sin(KA)],K=(a,b)=>[kd[0]*a-kd[1]*b-1,kd[1]*a+kd[0]*b-1.4];
 const SA=.134,sd=[Math.cos(SA),Math.sin(SA)],Sw=[-43.8,50.6],ST=(a,b)=>[Sw[0]+sd[0]*a-sd[1]*b,Sw[1]+sd[1]*a+sd[0]*b];
 const MA=.115,md=[Math.cos(MA),Math.sin(MA)],Mw=[28.8,26],MG=(a,b)=>[Mw[0]+md[0]*a-md[1]*b,Mw[1]+md[1]*a+md[0]*b];
 const sonder=[{p:[ST(0,-9.6),ST(46,-9.6),ST(53,-5.5),ST(55.5,0),ST(53,5.5),ST(46,9.6),ST(0,9.6)],h:23},{p:[MG(0,-10.3),MG(22,-10.3),MG(22,10.3),MG(0,10.3)],h:22},{p:[K(-9,-4.4),K(2,-4.4),K(4,-5.4),K(8.6,-5.4),K(10.6,-2.4),K(10.6,2.4),K(8.6,5.4),K(4,5.4),K(2,4.4),K(-9,4.4)],h:15}];
 const hoehe=b=>b.k=='alt'?4.1+(b.f-1)*3.35:b.k=='neu'?b.f*3.8:b.k=='haus'?.35+b.f*2.95:b.f*3.9;
 // ---- Bodenbild
 const W=schoen?4096:2816,s=W/B,Hh=Math.round(H*s),[bc,c]=cv(W,Hh);
 c.fillStyle='#87945f';c.fillRect(0,0,W,Hh);
 for(let i=0;i<1500;i++){c.fillStyle=['rgba(150,142,112,.10)','rgba(92,118,58,.14)','rgba(170,160,130,.08)'][i%3];c.beginPath();c.ellipse(r()*W,r()*Hh,(8+r()*60)*s/6,(8+r()*40)*s/6,r()*3,0,7);c.fill()}
 {const q=c.createRadialGradient((0-X0)*s,(10-Z0)*s,60*s,(0-X0)*s,(10-Z0)*s,190*s);q.addColorStop(0,'rgba(178,172,159,1)');q.addColorStop(.6,'rgba(172,167,152,.75)');q.addColorStop(1,'rgba(172,167,152,0)');c.fillStyle=q;c.fillRect(0,0,W,Hh)}
 c.lineJoin='round';c.strokeStyle='rgba(168,162,146,.85)';c.lineWidth=5.5*s;for(const b of D.b){poly(c,[b.p],s);c.stroke()}
 const fl=(L,f,rand)=>{for(const a of L){poly(c,a,s);if(rand){c.strokeStyle=rand;c.lineWidth=.5*s;c.stroke()}c.fillStyle=f;c.fill('evenodd')}};
 fl(D.grass,'#74924a');fl(D.wood,'#4f6a35');fl(D.park,'#7b7a7a');fl(D.plaza,'#bdb19a');fl(D.lawn,'#6a9140','#b7ae9b');
 c.lineCap='round';const R=D.r;
 for(const q of R){c.strokeStyle='#c9c4b8';c.lineWidth=(q.w+(q.w>5?4.2:1))*s;linie(c,q.p,s)}
 for(const q of R)if(q.w>5){c.strokeStyle='#a8a49b';c.lineWidth=(q.w+3.8)*s;linie(c,q.p,s)}
 for(const q of R)if(q.w>5){c.strokeStyle='#cbc7bd';c.lineWidth=(q.w+.5)*s;linie(c,q.p,s)}
 // Wasser ausschneiden, Straßen danach = Brücken
 c.globalCompositeOperation='destination-out';for(const a of D.water){poly(c,a,s);c.fill('evenodd')}c.globalCompositeOperation='source-over';
 for(const q of R)if(q.w>5){c.strokeStyle='#a8a49b';c.lineWidth=(q.w+3.6)*s;linie(c,q.p,s)}
 for(const q of R){c.strokeStyle=q.w>5?'#5a5a5c':'#77756f';c.lineWidth=q.w*s;linie(c,q.p,s)}
 // weiche Schatten an den Hauskanten
 c.save();c.globalCompositeOperation='source-atop';c.shadowColor='rgba(22,20,16,.75)';c.shadowBlur=2.6*s;c.fillStyle='#6b665c';for(const b of[...D.b,...sonder]){poly(c,[b.p,...(b.h.length?b.h:[])],s);c.fill('evenodd')}c.restore();
 // ---- Raster für Kollision
 {const[gc,x]=cv(GW,GH);const P=(rings)=>{poly(x,rings,G);x.fill('evenodd')};const lese=(k,h)=>{const d=x.getImageData(0,0,GW,GH).data;for(let i=0;i<art.length;i++)if(d[i*4+3]>120){art[i]=k;if(h)hoch[i]=d[i*4]}x.clearRect(0,0,GW,GH)};x.fillStyle='#fff';
  D.grass.concat(D.lawn,D.wood).forEach(P);lese(3);D.plaza.forEach(P);lese(4);D.lawn.forEach(P);lese(3);D.water.forEach(P);lese(2);
  x.strokeStyle='#fff';for(const q of R){x.lineWidth=(q.w+(q.w>5?3:0))*G;linie(x,q.p,G)}lese(6);
  for(const q of R)if(q.w>5){x.lineWidth=(q.w+4)*G;linie(x,q.p,G)}{x.globalCompositeOperation='destination-out';for(const q of R){x.lineWidth=q.w*G;linie(x,q.p,G)}x.globalCompositeOperation='source-over';const d=x.getImageData(0,0,GW,GH).data;for(let i=0;i<hub.length;i++)hub[i]=d[i*4+3]>120&&art[i]!=4?1:0;x.clearRect(0,0,GW,GH)}
  for(const b of[...D.b,...sonder]){const h=Math.min(255,Math.round((b.k?hoehe(b):b.h)+2));x.fillStyle=`rgb(${h},0,0)`;P([b.p,...(Array.isArray(b.h)?b.h:[])])}lese(1,1)}
 const sperre=(x,z,q=.4,k=5)=>{for(let a=-q;a<=q;a+=.4)for(let b=-q;b<=q;b+=.4){const i=zelle(x+a,z+b);if(i>=0&&a*a+b*b<=q*q+.05&&art[i]!=1)art[i]=k}};
 // ---- Boden
 const bt=tex(bc,1,0),[det,pfl]=boden();bt.flipY=false;
 const bm=new T.MeshStandardMaterial({map:bt,alphaTest:.5,roughness:.93});
 bm.onBeforeCompile=q=>{q.uniforms.uD={value:det};q.uniforms.uP={value:pfl};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform sampler2D uD,uP;').replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 k=diffuseColor.rgb;float gr=smoothstep(.0,.05,k.g-k.r),pl=smoothstep(.115,.14,k.r-k.b)*(1.-gr);vec2 w=vWp.xz;float d=texture2D(uD,w*.31).r,e=texture2D(uD,w*.043).g,f=texture2D(uD,w*1.7).r,st=texture2D(uP,w*.40).r;
  float a=mix(.72,1.28,d)*mix(.8,1.2,e)*mix(.78,1.22,f);diffuseColor.rgb*=mix(a,1.,pl*.5);diffuseColor.rgb*=mix(1.,mix(.62,1.12,st)*mix(.9,1.1,e),pl);diffuseColor.rgb*=mix(1.,mix(.6,1.45,f)*mix(.8,1.2,d),gr);}`)};
 const bg=new T.PlaneGeometry(B,H);bg.rotateX(-Math.PI/2);{const u=bg.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i))}
 const bo=new T.Mesh(bg,bm);bo.position.set((X0+X1)/2,0,(Z0+Z1)/2);bo.receiveShadow=true;g.add(bo);
 {const m=new T.MeshStandardMaterial({color:0x6d8147,roughness:1}),L=2600;for(const[x0,x1,z0,z1]of[[-L,X0,-L,L],[X1,L,-L,L],[X0,X1,-L,Z0],[X0,X1,Z1,L]]){const q=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),m);q.position.set((x0+x1)/2,-.03,(z0+z1)/2);g.add(q)}}
 baueStrassen(R,g,was,(x,z)=>was(x,z)==1);
 // ---- Wasser
 const[wn]=(()=>{const[k,x]=cv(256),q=x.createImageData(256,256),p=q.data;for(let j=0;j<256;j++)for(let i=0;i<256;i++){let a=0,b=0;for(const[u,v,m]of[[1,2,1],[3,-1,.7],[-2,3,.6],[5,4,.35],[-6,5,.3],[9,-7,.2]]){const t=Math.cos((i*u+j*v)/256*Math.PI*2+u*3+v);a+=t*m*u*.12;b+=t*m*v*.12}const l=Math.hypot(a,b,1),o=(j*256+i)*4;p[o]=(a/l*.5+.5)*255;p[o+1]=(b/l*.5+.5)*255;p[o+2]=(1/l*.5+.5)*255;p[o+3]=255}x.putImageData(q,0,0);return[tex(k,0)]})();
 const wm=new T.MeshStandardMaterial({color:0x2f4a42,roughness:.08,metalness:.25,normalMap:wn,normalScale:new T.Vector2(.55,.55)});
 for(const a of D.water){const sh=new T.Shape(a[0].map(q=>new T.Vector2(q[0],-q[1])));const gg=new T.ShapeGeometry(sh);gg.rotateX(-Math.PI/2);const u=gg.attributes.uv,p=gg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.14,p.getZ(i)*.14);const m=new T.Mesh(gg,wm);m.position.y=-1.05;m.receiveShadow=true;g.add(m)}
 const X=fassaden(),da=dach(),mats={alt:material(X.alt),haus:material(X.haus),eg:material(X.eg),laden:material(X.laden),neu:material(X.neu),glatt:material(X.glatt),got:material(X.got),
  dach:new T.MeshStandardMaterial({map:da.map,normalMap:da.normalMap,vertexColors:true,roughness:.82,side:T.DoubleSide}),kupfer:new T.MeshStandardMaterial({map:da.map,vertexColors:true,roughness:.6,metalness:.25,side:T.DoubleSide}),metall:new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.9}),stein:new T.MeshStandardMaterial({map:X.glatt.map,vertexColors:true,roughness:.85})};
 for(const k in mats){const m=mats[k];if(k!='metall'&&k!='kupfer')m.metalness=m.metalness&&k!='kupfer'?0:m.metalness}
 const saecke=new Map(),sack=(m,x,z)=>{const k=m+'|'+Math.floor((x+400)/125)+'|'+Math.floor((z+300)/125);if(!saecke.has(k))saecke.set(k,new Sack());return saecke.get(k)};
 for(const a of D.water)for(let i=0;i<a[0].length;i++){const p=a[0][i],q=a[0][(i+1)%a[0].length],l=Math.hypot(p[0]-q[0],p[1]-q[1]),f=F(0x8d877a),s1=sack('stein',p[0],p[1]);s1.quad(V3(p[0],-1.6,p[1]),V3(q[0],-1.6,q[1]),V3(q[0],.02,q[1]),V3(p[0],.02,p[1]),0,0,l*.3,.5,f);s1.quad(V3(q[0],-1.6,q[1]),V3(p[0],-1.6,p[1]),V3(p[0],.02,p[1]),V3(q[0],.02,q[1]),0,0,l*.3,.5,f)}
 // ---- Häuser
 const ROT=[0xc67f63,0xb9745a,0xcb8a6e,0xb06f58,0xc08468,0xb98269],DUNKEL=[0x8a7a72,0x7d7672,0x967f74,0x85796f];
 const strNah=(x,z)=>{let m=1e9;for(const q of R)for(let i=0;i<q.p.length-1;i++){const[a,b]=q.p[i],[c2,d]=q.p[i+1],l=(c2-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((x-a)*(c2-a)+(z-b)*(d-b))/l));m=Math.min(m,Math.hypot(a+(c2-a)*t-x,b+(d-b)*t-z)-q.w/2)}return m};
 const amPlatz=(x,z)=>was(x,z)==4;
 function dachFlaechen(b,y,st,rc,wand,mat='dach'){const v=b.v,sd2=sack(mat,b.cx,b.cz),dorm=[];
  for(const t of b.t){const z0=t.filter(i=>v[i][2]<.01);let e0,e1;for(let i=0;i<t.length;i++){const a=t[i],c2=t[(i+1)%t.length];if(v[a][2]<.01&&v[c2][2]<.01){e0=v[a];e1=v[c2];break}}if(!e0)continue;
   const L=Math.hypot(e1[0]-e0[0],e1[1]-e0[1]),ux=(e1[0]-e0[0])/L,uz=(e1[1]-e0[1])/L,yy=q=>y+q[2]*st-.42*st;
   if(t.length==3){const a=v[t.find(i=>v[i][2]>.01)];const q=Math.abs((a[0]-e0[0])*-uz+(a[1]-e0[1])*ux);if(q<.08){// Giebel
     const nx=uz,nz=-ux,P=(k,o,h)=>V3(k[0]-nx*o,h,k[1]-nz*o);const s3=sack('glatt',b.cx,b.cz),o=.42;let A=P(e0,o,y-.4*st),C=P(e1,o,y-.4*st),Dd=P(a,o,yy(a)-.02);s3.tri(C,A,Dd,[0,0],[L*.3,0],[L*.15,a[2]*st*.3],wand);
     if(a[2]*st>2.2&&L>6){const m=.62,hh=1.35,ym=y+.5;const s4=sack('haus',b.cx,b.cz),q0=P([a[0]+ux*m,a[1]+uz*m],o-.03,ym),q1=P([a[0]-ux*m,a[1]-uz*m],o-.03,ym);s4.quad(q0,q1,V3(q1.x,ym+hh,q1.z),V3(q0.x,ym+hh,q0.z),.33,.585,.42,.78,wand)}continue}}
   const pl=t.map(i=>new T.Vector2(v[i][0],v[i][1])),tr=T.ShapeUtils.triangulateShape(pl,[]),f=F(rc),k=1/Math.cos(Math.atan(st));
   for(const q of tr){const p=q.map(i=>{const w=v[t[i]];return V3(w[0],yy(w),w[1])}),u=q.map(i=>{const w=v[t[i]];return[((w[0]-e0[0])*ux+(w[1]-e0[1])*uz)*.26,w[2]*k*.26]});const n=V3().subVectors(p[1],p[0]).cross(V3().subVectors(p[2],p[0]));if(n.y<0){[p[1],p[2]]=[p[2],p[1]];[u[1],u[2]]=[u[2],u[1]]}sd2.tri(p[0],p[1],p[2],u[0],u[1],u[2],f)}
   const tm=Math.max(...t.map(i=>v[i][2]));if(b.k=='alt'&&L>11&&tm>3.4)dorm.push([e0,e1,L,ux,uz,tm])}
  for(const[e0,e1,L,ux,uz]of dorm){const n=Math.floor((L-7)/4.6);let nx=-uz,nz=ux;{const mx=(e0[0]+e1[0])/2+nx,mz=(e0[1]+e1[1])/2+nz;if(!innen(b.p,mx,mz)){nx=-nx;nz=-nz}}
   for(let i=0;i<n;i++){const t=L/2+(i-(n-1)/2)*4.6,ru=1.9,x=e0[0]+ux*t+nx*ru,z=e0[1]+uz*t+nz*ru,y0=y+ru*st-.45*st,w=.62,h=1.25,ti=(h+.45)/st;const l=V3(x-ux*w,y0,z-uz*w),q=V3(x+ux*w,y0,z+uz*w);let[a,c2]=[l,q];const nn=V3(c2.x-a.x,0,c2.z-a.z);if(nn.z*-1*-nx+0*nz-(nn.x)*nz*-1>0){} // Reihenfolge unten geprüft
     const front=(A,C)=>{const cr=V3().subVectors(C,A).cross(V3(0,1,0));return cr.x*-nx+cr.z*-nz>0};if(!front(a,c2))[a,c2]=[c2,a];
     sack('haus',b.cx,b.cz).quad(a,c2,V3(c2.x,y0+h,c2.z),V3(a.x,y0+h,a.z),.33,.585,.42,.78,wand);
     const s3=sack('glatt',b.cx,b.cz),top=V3(x,y0+h+.5,z),bk=(p,hh)=>V3(p.x+nx*hh/st,y0+hh,p.z+nz*hh/st);s3.tri(V3(a.x,y0+h,a.z),V3(c2.x,y0+h,c2.z),top,[0,0],[.3,0],[.1,.1],wand);
     for(const p of[a,c2]){const A=V3(p.x,y0,p.z),C=V3(p.x,y0+h,p.z),E=bk(p,h);s3.tri(A,C,E,[0,0],[0,.3],[.3,.3],wand);s3.tri(A,E,C,[0,0],[.3,.3],[0,.3],wand)}
     const ov=.14,tf=V3(top.x-nx*.2,top.y+.03,top.z-nz*.2),tb=bk(top,h+.5);tb.y=top.y+.03;for(const[p,sg]of[[a,1],[c2,-1]]){const dx=(p.x-x)*(1+ov/w),dz=(p.z-z)*(1+ov/w),A=V3(x+dx-nx*.2,y0+h-.1,z+dz-nz*.2),E=V3(x+dx+nx*h/st,y0+h-.1,z+dz+nz*h/st);sd2.tri(A,E,tb,[0,0],[.5,0],[.5,.3],f2(rc),V3(dx,.8,dz).normalize());sd2.tri(A,tb,tf,[0,0],[.5,.3],[0,.3],f2(rc),V3(dx,.8,dz).normalize())}}}}
 const f2=h=>F(h);
 const innen=(p,x,z)=>{let k=0;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c2,d]=p[j];if((b>z)!=(d>z)&&x<(c2-a)*(z-b)/(d-b)+a)k=!k}return k};
 const wandRing=(ring,y0,y1,mat,f,bay,vh,cx,cz,off=0,min=1.7)=>{for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const nx=(b[1]-a[1])/L*off,nz=-(b[0]-a[0])/L*off,m=typeof mat=='function'?mat(a,b,L):mat,pl=L<min||m=='glatt';const n=pl?0:Math.max(1,Math.round(L/bay)),u0=pl?0:(r()*4|0)/4;
  sack(pl?'glatt':m,cx,cz).quad(V3(b[0]+nx,y0,b[1]+nz),V3(a[0]+nx,y0,a[1]+nz),V3(a[0]+nx,y1,a[1]+nz),V3(b[0]+nx,y1,b[1]+nz),u0,0,pl?L*.12:u0+n/4,pl?(y1-y0)*.12:vh,f)}};
 const leiste=(ring,y,h,o,f,cx,cz)=>{const q=sack('stein',cx,cz);for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.4)continue;const nx=(b[1]-a[1])/L*o,nz=-(b[0]-a[0])/L*o,ex=(b[0]-a[0])/L*o,ez=(b[1]-a[1])/L*o,A=[a[0]-ex+nx,a[1]-ez+nz],C=[b[0]+ex+nx,b[1]+ez+nz];q.quad(V3(C[0],y,C[1]),V3(A[0],y,A[1]),V3(A[0],y+h,A[1]),V3(C[0],y+h,C[1]),0,0,L*.2,.1,f);q.quad(V3(C[0],y+h,C[1]),V3(A[0],y+h,A[1]),V3(a[0],y+h,a[1]),V3(b[0],y+h,b[1]),0,0,L*.2,.1,f)}};
 for(const b of D.b){let cx=0,cz=0;for(const p of b.p){cx+=p[0]/b.p.length;cz+=p[1]/b.p.length}b.cx=cx;b.cz=cz;const f=F(b.c),y=hoehe(b),rings=[b.p,...b.h];
  const eg=b.k=='alt'?4.1:b.k=='haus'?3.3:0;
  for(const q of rings){
   if(b.k=='neu')wandRing(q,0,y,'neu',f,3.4,b.f/2,cx,cz);
   else if(b.k=='kirche')wandRing(q,0,y,'got',F(b.c),6.5,1,cx,cz,0,3.5);
   else if(b.k=='basilika')wandRing(q,0,y,'got',F(b.c),9,1,cx,cz,0,5);
   else{const mm=(a,c2,L)=>{const x=(a[0]+c2[0])/2+(c2[1]-a[1])/L*2.2,z=(a[1]+c2[1])/2-(c2[0]-a[0])/L*2.2;return b.k=='alt'&&L>4.5&&(amPlatz(x,z)||strNah(x,z)<3.2)?'laden':'eg'};wandRing(q,0,eg,mm,f,3.1,1,cx,cz);if(b.f>1)wandRing(q,eg,y,b.k,f,2.9,(b.f-1)/2,cx,cz)}
   if(b.k!='neu')leiste(q,y-.55,.42,.16,F(0xf3eee2),cx,cz);if(b.k=='alt'&&b.f>1)leiste(q,eg-.1,.2,.08,F(0xf3eee2),cx,cz)}
  const rc=(b.r?DUNKEL:ROT)[(b.i*7)%(b.r?4:6)];
  if(b.k=='neu'){b.m>6?dachFlaechen(b,y,.09,0x77756f,f):dachFlaechen(b,y,.3,0x6f6a64,f);leiste(b.p,y-.35,.5,.2,F(0x8b8a86),cx,cz)}
  else{const st=Math.min(b.k=='haus'?.8:.95,(b.k=='alt'?8.2:b.k=='basilika'?13:7)/(b.m||3));dachFlaechen(b,y,st,rc,f);
   const up=b.v.filter(q=>q[2]>2.2);if(up.length&&b.k!='kirche'&&b.k!='basilika')for(let i=0;i<1+(b.p.length>6);i++){const q=up[(b.i+i*3)%up.length],p=up[(b.i+i*3+1)%up.length],t=.25+r()*.4,x=q[0]+(p[0]-q[0])*t*.5,z=q[1]+(p[1]-q[1])*t*.5;sack('stein',cx,cz).box(x,y+q[2]*st-1.9,z,.75,2.8,.6,b.i,F(0xa9745a))}}}
 // ---- Türme
 const turm=(x,z,w,h,ry,sp,f,cu,ma='got')=>{const s1=sack(ma,x,z),c2=Math.cos(ry),q=Math.sin(ry),w2=w/2,E=[[w2,w2],[w2,-w2],[-w2,-w2],[-w2,w2]].map(([a,b])=>[x+a*c2-b*q,z+a*q+b*c2]);for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4];for(let k=0;k<2;k++)s1.quad(V3(a[0],h/2*k,a[1]),V3(b[0],h/2*k,b[1]),V3(b[0],h/2*(k+1),b[1]),V3(a[0],h/2*(k+1),a[1]),0,0,1,1,f)}
  for(const y of[h/2,h-.4])leiste([...E].reverse(),y,.45,.25,F(0xe9e2d0),x,z);sack('kupfer',x,z).ringe(x,h,z,8,sp,F(cu),ry+Math.PI/8,.3);const t=sp[sp.length-1][1];sack('metall',x,z).box(x,h+t-.1,z,.14,2,.14,ry,F(0xd9b04a));sack('metall',x,z).box(x,h+t+1,z,.95,.14,.14,-ry,F(0xd9b04a));sack('metall',x,z).ringe(x,h+t-.3,z,8,[[0,0],[.32,.25],[.32,.5],[0,.75]],F(0xd9b04a))};
 const spitz=(w,h)=>[[w*.74,-.1],[w*.6,h*.1],[w*.42,h*.26],[w*.17,h*.68],[.02,h]],zwiebel=(w)=>[[w*.7,0],[w*.55,w*.18],[w*.42,w*.4],[w*.62,w*.62],[w*.66,w*.85],[w*.5,w*1.15],[w*.22,w*1.4],[w*.24,w*1.65],[w*.1,w*2],[.02,w*2.6]];
 // Stiftspfarrkirche
 {const T1=F(0xc9bfa6),y=13.5,q=[ST(46,-9.6),ST(53,-5.5),ST(55.5,0),ST(53,5.5),ST(46,9.6),ST(0,9.6),ST(0,-9.6)],[cx,cz]=ST(26,0);wandRing(q,0,y,'got',T1,6.6,1,cx,cz,0,3);leiste(q,y-.6,.6,.25,F(0xe6dcc4),cx,cz);leiste(q,0,1,.3,F(0x9f9682),cx,cz);
  const top=ST(0,0),end=ST(46,0),yr=y+11.5,s1=sack('dach',cx,cz),f=F(0xcc8563),O=.6,P=(a,b,h)=>{const[x,z]=ST(a,b);return V3(x,h,z)};
  s1.quad(P(-.3,9.6+O,y-.6),P(46,9.6+O,y-.6),P(46,0,yr),P(-.3,0,yr),0,0,12,3.9,f);s1.quad(P(46,-9.6-O,y-.6),P(-.3,-9.6-O,y-.6),P(-.3,0,yr),P(46,0,yr),0,0,12,3.9,f);
  const ap=[[46,10.2],[53.6,5.9],[56.2,0],[53.6,-5.9],[46,-10.2]];for(let i=0;i<4;i++)s1.tri(P(...ap[i],y-.6),P(...ap[i+1],y-.6),P(46,0,yr),[0,0],[2,0],[1,3.9],f);
  sack('glatt',cx,cz).tri(P(0,-9.6,y-.6),P(0,9.6,y-.6),P(0,0,yr-.1),[0,0],[2.4,0],[1.2,1.4],T1);
  for(let a=5;a<47;a+=5.9)for(const b of[-10.3,10.3]){const[x,z]=ST(a,b);sack('stein',cx,cz).box(x,0,z,1.1,10.5,1.5,-SA,F(0xb9ae95))}
  for(const b of[-6.4,6.4]){const[x,z]=ST(2.6,b);turm(x,z,6.6,27,SA,spitz(6.6,24),F(0xc4b99e),0x7c8a8b)}
  for(let i=0;i<9;i++){const[x,z]=ST(8+i*4,.0);if(i%3==1)sack('kupfer',cx,cz).box(x,yr-3.2,z,1.1,1.6,6.5,-SA,F(0xa04a30))}}
 // St. Magdalena: gelb-weiße Barockfassade zur Straße
 {const Y=F(0xf1cf7a),y=14,[cx,cz]=MG(11,0),P=(a,b,h)=>{const[x,z]=MG(a,b);return V3(x,h,z)},q=[MG(0,-10.3),MG(22,-10.3),MG(22,10.3),MG(0,10.3)];wandRing(q,0,y,'got',F(0xf6e3ac),6.4,1,cx,cz,0,3);leiste(q,y-.6,.7,.35,F(0xfbf7ea),cx,cz);
  const s1=sack('dach',cx,cz),f=F(0xc98464),yr=y+9;s1.quad(P(.4,10.9,y-.4),P(22.5,10.9,y-.4),P(18,0,yr),P(.4,0,yr),0,0,6,3.5,f);s1.quad(P(22.5,-10.9,y-.4),P(.4,-10.9,y-.4),P(.4,0,yr),P(18,0,yr),0,0,6,3.5,f);s1.tri(P(22.5,10.9,y-.4),P(22.5,-10.9,y-.4),P(18,0,yr),[0,0],[5,0],[2.5,3.5],f);
  const sh=new T.Shape();sh.moveTo(-10.6,0);sh.lineTo(10.6,0);sh.lineTo(10.6,14.4);sh.quadraticCurveTo(7.6,15,7.2,17.4);sh.lineTo(7.2,18.6);sh.lineTo(4.2,18.6);sh.quadraticCurveTo(2.8,20.6,1.6,23.4);sh.lineTo(0,24.4);sh.lineTo(-1.6,23.4);sh.quadraticCurveTo(-2.8,20.6,-4.2,18.6);sh.lineTo(-7.2,18.6);sh.lineTo(-7.2,17.4);sh.quadraticCurveTo(-7.6,15,-10.6,14.4);
  const eg=new T.ExtrudeGeometry(sh,{depth:.9,bevelEnabled:false});const fm=new T.Mesh(eg,new T.MeshStandardMaterial({color:0xefc566,roughness:.85}));fm.rotation.y=-Math.PI/2-MA;fm.position.copy(P(.2,0,0));fm.castShadow=fm.receiveShadow=true;g.add(fm);
  const w=F(0xfaf6ea),st=sack('stein',cx,cz),bx=(b,y0,wd,h,t=.35,c2=w,m='stein')=>{const[x,z]=MG(-.7-t/2,b);sack(m,cx,cz).box(x,y0,z,t,h,wd,-MA,c2)};
  for(const b of[-9.9,-6.6,-3.3,3.3,6.6,9.9]){bx(b,.0,1,13.4);bx(b,12.6,1.35,.8,.5);bx(b,0,1.3,1.1,.5)}bx(0,13.4,21.6,1,.75);bx(0,7.2,21.2,.35,.5);bx(0,18.3,14.6,.55,.7);for(const b of[-5,5])bx(b,14.4,.9,4,.3);
  bx(0,0,3.1,5.2,.55);bx(0,.05,2.2,4.3,.62,F(0x4a2f1d));bx(0,5.2,3.8,.5,.8);for(const b of[-5,5,-8.2,8.2]){bx(b,2.4,1.5,3,.3);bx(b,2.55,1.15,2.7,.36,F(0x2a3540));bx(b,8.6,1.5,3,.3);bx(b,8.75,1.15,2.7,.36,F(0x2a3540))}bx(0,8.4,2.3,3.9,.3);bx(0,8.6,1.8,3.5,.36,F(0x2a3540));bx(0,15.2,2,2.4,.3);bx(0,15.4,1.5,2,.36,F(0x6d5524));bx(0,24.2,.2,1.8,.2,F(0xe0b84e),'metall');bx(0,25.1,1,.2,.2,F(0xe0b84e),'metall');
  const[tx,tz]=MG(24,6.5);turm(tx,tz,4.6,21,MA,zwiebel(4.6),F(0xf4e2b0),0x8fb5a3)}
 // weitere Türme
 turm(-205,-88,8,38,.88,zwiebel(8),F(0xe8dcc0),0x8fb5a3);turm(-187,-73,8,38,.88,zwiebel(8),F(0xe8dcc0),0x8fb5a3);turm(-141,-101,4.6,22,.45,zwiebel(4.6),F(0xf1ead8),0x8fb5a3);turm(98,-66,3,17,.3,zwiebel(3),F(0xf1ead8),0x8fb5a3);turm(6,-52,3.8,17,.38,zwiebel(3.8),F(0xe9c98c),0x8fb5a3,'glatt');
 {const s1=sack('kupfer',227,28);s1.ringe(227,8.2,28,32,[[17,0],[15,1.2],[3,3.6],[0,4.2]],F(0x8d9390))}
 // ---- Gnadenkapelle
 {const w=F(0xf0e9d8),cu=F(0x86ab97),P=(a,b,h)=>{const[x,z]=K(a,b);return V3(x,h,z)},sg=sack('glatt',0,0),sk=sack('kupfer',0,0),y=6.6;
  const nav=[[-9,4.2],[2.6,4.2],[2.6,-4.2],[-9,-4.2]];for(const[i,j]of[[0,1],[2,3],[3,0]])sg.quad(P(...nav[i],0),P(...nav[j],0),P(...nav[j],y),P(...nav[i],y),0,0,1.4,.8,w);
  sg.tri(P(-9,-4.2,y),P(-9,4.2,y),P(-9,0,y+7.4),[0,0],[1,0],[.5,.9],w);
  sk.quad(P(-9.5,4.7,y-.5),P(5,4.7,y-.5),P(5,0,y+7.6),P(-9.5,0,y+7.6),0,0,4,2.4,cu);sk.quad(P(5,-4.7,y-.5),P(-9.5,-4.7,y-.5),P(-9.5,0,y+7.6),P(5,0,y+7.6),0,0,4,2.4,cu);
  const[ox,oz]=K(5.6,0),a0=Math.PI/8-KA;sg.ringe(ox,0,oz,8,[[5.7,0],[5.7,7.4]],w,a0,.12);sk.ringe(ox,7.2,oz,8,[[6.3,0],[4.6,2.6],[2.4,6.6],[.9,10.4],[.03,14.2]],cu,a0,.27);sack('metall',0,0).ringe(ox,21.1,oz,8,[[0,0],[.35,.3],[.35,.6],[0,.9]],F(0xe0b84e));sack('metall',0,0).box(ox,21.8,oz,.12,1.9,.12,0,F(0xe0b84e));sack('metall',0,0).box(ox,22.8,oz,.9,.12,.12,0,F(0xe0b84e));
  const[tx,tz]=K(-7.6,0);sg.box(tx,8,tz,2.7,10,2.7,-KA,w,.12);for(const y1 of[17.4])leiste([K(-9,-1.4),K(-9,1.4),K(-6.2,1.4),K(-6.2,-1.4)].reverse(),y1,.4,.2,F(0xe6ddc8),0,0);for(const[a,b,rr]of[[-9.0,0,0],[-6.2,0,0],[-7.6,1.38,1],[-7.6,-1.38,1]]){const[x,z]=K(a,b);sack('stein',0,0).box(x,14.4,z,rr?.8:.08,2,rr?.08:.8,-KA,F(0x2b2a28))}
  sk.ringe(tx,17.8,tz,8,[[2.15,0],[1.3,1.6],[.75,6],[.28,12],[.03,16]],F(0x7d9d8e),a0,.3);sack('metall',0,0).box(tx,33.6,tz,.1,1.8,.1,0,F(0xe0b84e));sack('metall',0,0).box(tx,34.5,tz,.8,.1,.1,0,F(0xe0b84e));
  // Umgang mit Bögen
  const UM=[[-11.4,-7],[4.5,-7.4],[9.8,-6.6],[13,-3],[13,3],[9.8,6.6],[4.5,7.4],[-11.4,7]],IN=[[-9,-4.2],[3,-4.4],[8,-5.2],[11,-2.3],[11,2.3],[8,5.2],[3,4.4],[-9,4.2]],bg2=new Sack();
  for(let i=0;i<8;i++){const a=UM[i],b=UM[(i+1)%8],e=IN[i],h=IN[(i+1)%8],L=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.round(L/2.7));
   const o=(q)=>[q[0]+Math.sign(q[0]-1)*.45,q[1]+Math.sign(q[1])*.45];sk.quad(P(...o(b),3.35),P(...o(a),3.35),P(...e,5.2),P(...h,5.2),0,0,L*.27,1,cu);sk.quad(P(...o(a),3.33),P(...o(b),3.33),P(...h,5.16),P(...e,5.16),0,0,L*.27,1,F(0x8a7358));
   for(let k=0;k<n;k++){const p=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[px,pz]=K(...p(k/n));sack('stein',0,0).ringe(px,0,pz,8,[[.36,0],[.36,.3],[.24,.36],[.22,2],[.34,2.15],[.34,2.35]],F(0xe9e0cc),0,.3);sperre(px,pz,.4);
    const m=9,A=p(k/n),C=p((k+1)/n);for(let q=0;q<m;q++){const t0=q/m,t1=(q+1)/m,hb=t=>2.3+Math.sqrt(Math.max(0,1-(2*t-1)**2))*.75,X1=t=>[A[0]+(C[0]-A[0])*t,A[1]+(C[1]-A[1])*t];const u=X1(t0),v=X1(t1);sg.quad(P(...v,hb(t1)),P(...u,hb(t0)),P(...u,3.5),P(...v,3.5),0,0,.05,.1,w);sg.quad(P(...u,hb(t0)),P(...v,hb(t1)),P(...v,3.5),P(...u,3.5),0,0,.05,.1,w)}}
   const L2=Math.hypot(e[0]-h[0],e[1]-h[1]);const g3=(q,s2)=>{const m=1.012;return P(q[0]*m+Math.sign(q[0])*.05,q[1]*m+Math.sign(q[1])*.05,s2)};bg2.quad(g3(h,.9),g3(e,.9),g3(e,4.4),g3(h,4.4),i*.13,0,i*.13+L2/14,1,F(0xffffff))}
  const vm=new T.Mesh(bg2.geo(),new T.MeshStandardMaterial({map:votiv(),roughness:.6}));vm.receiveShadow=true;g.add(vm)}
 // ---- Brunnen & Denkmal
 const wb=new T.MeshStandardMaterial({color:0x3d6a70,roughness:.06,metalness:.3,normalMap:wn});
 const brunnen=(x,z,R1)=>{const q=sack('stein',x,z),f=F(0xc9bfae);q.ringe(x,0,z,8,[[R1+.5,0],[R1+.5,.22],[R1+.05,.22],[R1+.05,.95],[R1+.2,1],[R1+.2,1.12],[R1-.2,1.12],[R1-.2,.5]],f);q.ringe(x,0,z,8,[[.75,0],[.7,1.5],[.4,1.7],[.38,2.6],[1.5,2.95],[1.6,3.15],[1.4,3.15],[.3,3],[.34,4.6],[.5,4.75],[.5,4.95],[0,4.95]],f);const w1=new T.Mesh(new T.CircleGeometry(R1,24).rotateX(-Math.PI/2),wb);w1.position.set(x,.9,z);g.add(w1);const w2=new T.Mesh(new T.CircleGeometry(1.45,20).rotateX(-Math.PI/2),wb);w2.position.set(x,3.12,z);g.add(w2);
  const m=sack('metall',x,z),gd=F(0xd8b050);m.ringe(x,4.95,z,10,[[.42,0],[.36,.5],[.24,1],[.3,1.35],[.12,1.55],[.17,1.75],[.13,1.95],[0,2]],gd);sperre(x,z,R1+.5);
  const n=90,p=new Float32Array(n*3),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(p,3));const pt=new T.Points(pg,new T.PointsMaterial({color:0xe8f4ff,size:.09,transparent:true,opacity:.75}));pt.frustumCulled=false;g.add(pt);spr.push(t=>{if(!pt.visible)return;for(let i=0;i<n;i++){const k=(t*.75+i/n*7)%1,a=i%8/8*Math.PI*2+.4,d=1.55+k*1.15+(i%5)*.02;p[i*3]=x+Math.cos(a)*d;p[i*3+1]=3.2+.55*k-2.9*k*k;p[i*3+2]=z+Math.sin(a)*d}pg.attributes.position.needsUpdate=true})};
 const spr=[];brunnen(-67.2,-16.3,3.1);brunnen(2.5,111.2,3);
 {const q=sack('stein',-45,23);q.box(-45,0,23,4.6,.35,3,.1,F(0xb9b0a0));q.box(-45,.35,23,3.9,.35,2.3,.1,F(0xb9b0a0));q.box(-45,.7,23,3.3,2.3,1.6,.1,F(0xcabfae));q.box(-45,3,23,3.6,.25,1.9,.1,F(0xb9b0a0));sperre(-45,23,2.2)}
 {const q=sack('stein',-46,-92);q.box(-46,0,-88,4,.4,1.6,.4,F(0xb0a795));q.box(-46,.4,-88,2.6,2.6,.6,.4,F(0xc5baa6));sperre(-46,-88,1.6)}
 // ---- Brückengeländer
 for(const q of R)if(q.w>=5)for(let i=0;i<q.p.length-1;i++){const[a,b]=q.p[i],[c2,d]=q.p[i+1],L=Math.hypot(c2-a,d-b),ux=(c2-a)/L,uz=(d-b)/L;let st=null;for(let t=0;t<=L+1;t+=1){const x=a+ux*t,z=b+uz*t,n=t<=L&&D.water.some(p=>innen(p[0],x,z));if(n&&st==null)st=t;if(!n&&st!=null){for(const sg of[-1,1]){const m=(st+t)/2,o=sg*(q.w/2+1.7),x1=a+ux*m-uz*o,z1=b+uz*m+ux*o,l=t-st+4,ry=Math.atan2(-uz,ux);sack('stein',x1,z1).box(x1,0,z1,l,.95,.35,ry,F(0xb7ad9b));sack('stein',x1,z1).box(x1,.95,z1,l+.2,.14,.5,ry,F(0xd3cab8));for(let k=-l/2;k<=l/2;k+=.4)sperre(x1+ux*k,z1+uz*k,.3)}st=null}}}
 // ---- Netze erzeugen
 const netze=[];for(const[k,s1]of saecke){const m=new T.Mesh(s1.geo(),mats[k.split('|')[0]]);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;g.add(m);netze.push(m)}
 // ---- Laternen, Bänke
 const lampen=[];for(const q of R){if(q.w<5)continue;let rest=8,sg=1;for(let i=0;i<q.p.length-1;i++){const[a,b]=q.p[i],[c2,d]=q.p[i+1],L=Math.hypot(c2-a,d-b);while(rest<L){const t=rest/L,o=sg*(q.w/2+1.3),x=a+(c2-a)*t-(d-b)/L*o,z=b+(d-b)*t+(c2-a)/L*o;if(!zu(x,z)&&strNah(x,z)>.7)lampen.push([x,z]);rest+=27;sg=-sg}rest-=L}}
 for(const p of[[-20,-12],[-20,12],[18,-14],[17,13],[-40,-4],[-84,-10],[-60,-42],[-52,-70],[-30,-36],[-74,14],[4,-34],[-50,38]])if(!zu(...p))lampen.push(p);
 const lp=[[.16,0],[.13,.7],[.06,.85],[.05,3.4],[.12,3.5]].map(q=>new T.Vector2(...q)),lg=new T.LatheGeometry(lp,8),lk=new T.LatheGeometry([[.10,3.5],[.24,3.95],[.27,4]].map(q=>new T.Vector2(...q)),6),ld=new T.LatheGeometry([[.33,4],[.12,4.22],[.03,4.4]].map(q=>new T.Vector2(...q)),6);
 const lm=new T.MeshStandardMaterial({color:0x23302c,roughness:.5,metalness:.6}),le=new T.MeshStandardMaterial({color:0xfff3d6,emissive:0xffc070,emissiveIntensity:0,roughness:.3,side:2});const M=new T.Matrix4();
 for(const[ge,ma]of[[lg,lm],[lk,le],[ld,lm]]){const im=new T.InstancedMesh(ge,ma,lampen.length);lampen.forEach((p,i)=>im.setMatrixAt(i,M.makeTranslation(p[0],0,p[1])));im.castShadow=ma==lm;im.frustumCulled=false;g.add(im)}lampen.forEach(p=>sperre(...p,.2));
 {const L=[[-14,-15,.2],[-6,-16,.2],[8,-15.5,.2],[14,15,-.2],[2,17,.2],[-26,-4,1.7],[-26,5,1.7],[-78,-26,.8],[-62,-26,-.5],[-40,14,.1],[-52,14,.1],[-58,-60,1.4],[-32,-62,1.2],[6,-40,.5],[24,-34,.6]].filter(p=>!zu(p[0],p[1])),q=new Sack();for(let i=0;i<4;i++)q.box(0,.44,-.2+i*.13,1.8,.04,.1,0,F(0x8a5a34));for(let i=0;i<3;i++)q.box(0,.58+i*.14,.3+i*.03,1.8,.1,.04,0,F(0x8a5a34));for(const x of[-.75,.75]){q.box(x,0,0,.08,.44,.5,0,F(0x2b2f2d));q.box(x,.44,.3,.07,.5,.06,0,F(0x2b2f2d))}const im=new T.InstancedMesh(q.geo(),mats.stein,L.length);L.forEach((p,i)=>{im.setMatrixAt(i,M.makeRotationY(p[2]).setPosition(p[0],0,p[1]));sperre(p[0],p[1],.7)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im)}
 // ---- Baumstandorte
 const baum=[],parkNah=(x,z)=>[[30.5,-14],[-88,34.5],[34,-26]].some(q=>Math.hypot(q[0]-x,q[1]-z)<5)||D.park.some(q=>{const p=q[0];if(innen(p,x,z))return true;for(let i=0;i<p.length;i++){const[a,b]=p[i],[c2,d]=p[(i+1)%p.length],l=(c2-a)**2+(d-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c2-a)+(z-b)*(d-b))/l));if(Math.hypot(a+(c2-a)*t-x,b+(d-b)*t-z)<3.4)return true}return false}),setz=(x,z,k,s1,wald)=>{if(k==2&&!wald)k=0;if(parkNah(x,z))return;if(zu(x,z)||was(x,z)==6||strNah(x,z)<(k?4.5:2.2))return;baum.push([x,z,k,s1,r()*6.3]);sperre(x,z,.35)};
 for(const[px,py]of[[408,125],[432,131],[460,139],[493,149],[523,157],[554,167],[583,175],[615,184],[641,209],[644,240],[640,272],[628,300],[606,322],[548,322],[517,315],[484,306],[452,296],[424,287],[395,279],[365,272],[373,242],[403,250],[431,258],[438,230],[448,198],[455,170],[426,164],[401,158]])setz((px-642)*.2014+18,(py-496)*.2014+50,0,.62+r()*.06);
 const box=p=>{let a=1e9,b=-1e9,c2=1e9,d=-1e9;for(const[x,z]of p){a=Math.min(a,x);b=Math.max(b,x);c2=Math.min(c2,z);d=Math.max(d,z)}return[a,b,c2,d]};
 const streu=(P1,n,k,s0,ab)=>{const[a,b,c2,d]=box(P1);let t=0;for(let i=0;i<n*30&&t<n;i++){const x=a+r()*(b-a),z=c2+r()*(d-c2);if(!innen(P1,x,z)||baum.some(q=>Math.hypot(q[0]-x,q[1]-z)<ab))continue;const v=baum.length;setz(x,z,k[r()*k.length|0],s0+r()*.3,k.length==4);if(baum.length>v)t++}};
 for(const a of D.wood){const[x0,x1,z0,z1]=box(a[0]);streu(a[0],Math.min(46,(x1-x0)*(z1-z0)/60|0),[1,1,2,0],.8,4)}
 for(const a of D.lawn){const[x0,x1,z0,z1]=box(a[0]),A=(x1-x0)*(z1-z0),m=(z0+z1)/2;if(m>40&&x0<-40&&x1<-35)streu(a[0],24,[1,0,2],.75,6);else if(A>9000)streu(a[0],16,[1,0],.85,9);else streu(a[0],Math.min(5,1+A/420|0),[0,1],.8,8)}
 for(const a of D.grass)streu(a[0],8,[1,0,2],.7,8);
 {const n=schoen?230:130;let t=0;for(let i=0;i<9000&&t<n;i++){const x=X0+10+r()*(B-20),z=Z0+10+r()*(H-20);if(was(x,z)||[[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>was(x+a,z+b)==1)||Math.hypot(x,z)<60||baum.some(q=>Math.hypot(q[0]-x,q[1]-z)<6.5))continue;const v=baum.length;setz(x,z,[0,0,1,2][r()*4|0],.5+r()*.4);if(baum.length>v)t++}}
 {const n=schoen?420:220;for(let i=0;i<n;i++){const u=i/n*2*(B+H),o=6+r()*70;let x,z;if(u<B){x=X0+u;z=Z0-o}else if(u<B+H){x=X1+o;z=Z0+u-B}else if(u<2*B+H){x=X1-(u-B-H);z=Z1+o}else{x=X0-o;z=Z1-(u-2*B-H)}if(R.some(q=>[q.p[0],q.p[q.p.length-1]].some(e=>Math.hypot(e[0]-x,e[1]-z)<14)))continue;baum.push([x,z,[1,2,1,2,0][r()*5|0],.9+r()*.5,r()*6.3])}}
 // ---- Ferne: Hügel und Alpen im Süden
 {const berg=(d,h,n,sd1,f,von,bis,z)=>{const p=[],ix=[];const rr=rng(sd1),ph=[...Array(7)].map(()=>rr()*9);for(let i=0;i<=n;i++){const a=von+(bis-von)*i/n;let q=0;for(let k=0;k<7;k++)q+=Math.abs(Math.sin(a*(3+k*k*1.7)*z+ph[k]))/(1+k*.9);p.push(Math.sin(a)*d,-20,Math.cos(a)*d,Math.sin(a)*d,h*(.35+q*.36),Math.cos(a)*d);if(i<n)ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)}const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(p,3));gg.setIndex(ix);const m=new T.Mesh(gg,new T.MeshBasicMaterial({color:f,fog:false,side:2}));m.frustumCulled=false;g.add(m);return m};
  welt.berge=[berg(1480,150,400,5,0x9fb4cb,-1.25,1.25,2.6),berg(1250,46,160,8,0x8fa58f,-3.2,3.2,1)]}
 // ---- Karte
 const kr=B*2,[kc,k]=cv(kr,H*2);k.fillStyle='#26342f';k.fillRect(0,0,kr,H*2);const kf=(L,f)=>{for(const a of L){poly(k,a,2);k.fillStyle=f;k.fill('evenodd')}};kf(D.grass,'#35513a');kf(D.lawn,'#3d6242');kf(D.wood,'#2c4a33');kf(D.plaza,'#5c6660');kf(D.water,'#3f86a8');k.lineCap=k.lineJoin='round';for(const q of R){k.strokeStyle='#1a2421';k.lineWidth=(q.w+2.4)*2;linie(k,q.p,2)}for(const q of R){k.strokeStyle=q.w>=9?'#e8c66a':q.w>5?'#c9cfca':'#8d9791';k.lineWidth=q.w*2;linie(k,q.p,2)}for(const b of D.b){poly(k,[b.p,...b.h],2);k.fillStyle=b.k=='kirche'||b.k=='basilika'?'#c58f5d':'#46564f';k.fill('evenodd')}for(const b of sonder){poly(k,[b.p],2);k.fillStyle='#d9a063';k.fill()}
 Object.assign(welt,{sperre,gruppe:g,mats,wasser:[wm,wb],lampen,lampenMat:le,baum,karte:kc,sprueh:spr,strassen:R,strNah,innen,plaza:D.plaza,park:D.park,netze,wn});return welt}
export const welt={};
