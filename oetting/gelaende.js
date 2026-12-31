// Echtes Gelände: Höhen aus amtlichen Geländedaten (Bayerische Vermessungsverwaltung, CC BY 4.0), dazu Brücken und Unterführungen.
// Das Spiel rechnet überall "über dem Boden". Erst beim Zeichnen hebt oder senkt der Vertex-Shader alles um die Geländehöhe an dieser Stelle.
import * as T from 'three';
const{floor,min,max,abs,hypot,sqrt}=Math;
export const G={an:false,x:-2560,z:-3200,s:5,n:0,m:0,h:null,d:[]};let tex=null;const zell=new Map,ZG=40;
export async function ladeGelaende(url,url2){try{const[a,b]=await Promise.all([fetch(url).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),fetch(url2).then(async r=>{if(!r.ok)throw Error(r.status);const u=new Uint8Array(await r.arrayBuffer());if(u[0]==0x1f&&u[1]==0x8b)return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());return u})]);setze(a,b)}catch(e){console.warn('Gelände',e);G.an=false;leer()}}
function leer(){G.n=G.m=2;G.h=new Float32Array(4);textur()}
function setze(k,b){const N=k.n*k.m,h=new Float32Array(N),v=new Int32Array(k.n);for(let j=0;j<k.m;j++){let s=0;for(let i=0;i<k.n;i++){const q=j*k.n+i,d=(b[q]|b[N+q]<<8)<<16>>16;v[i]+=d;s+=v[i];h[q]=s/100}}Object.assign(G,k,{h,an:true});
 for(const e of G.d){const l=hypot(e[2]-e[0],e[3]-e[1])||1,o={x:e[0],z:e[1],ux:(e[2]-e[0])/l,uz:(e[3]-e[1])/l,l,a:e[4],b:e[5],w:e[6],t:e[7]};const r=o.w+1,x0=min(e[0],e[2])-r,x1=max(e[0],e[2])+r,z0=min(e[1],e[3])-r,z1=max(e[1],e[3])+r;for(let i=floor(x0/ZG);i<=floor(x1/ZG);i++)for(let j=floor(z0/ZG);j<=floor(z1/ZG);j++){const q=i*1000+j;zell.has(q)?zell.get(q).push(o):zell.set(q,[o])}}
 textur()}
function textur(){const{n,m,h,s}=G,d=new Uint16Array(n*m*4),f=T.DataUtils.toHalfFloat;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*n+i;const l=f(h[q]);h[q]=T.DataUtils.fromHalfFloat(l);d[q*4]=l}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*n+i;d[q*4+1]=f((h[j*n+min(n-1,i+1)]-h[j*n+max(0,i-1)])/(2*s));d[q*4+2]=f((h[min(m-1,j+1)*n+i]-h[max(0,j-1)*n+i])/(2*s))}
 tex=new T.DataTexture(d,n,m,T.RGBAFormat,T.HalfFloatType);tex.minFilter=tex.magFilter=T.NearestFilter;tex.needsUpdate=true;tex.clone=()=>tex;for(const k in T.ShaderLib)if(T.ShaderLib[k].uniforms)T.ShaderLib[k].uniforms.uGel={value:tex}}
export const gelU=()=>({value:tex});
// Höhe an einem Punkt, genau wie das Dreiecksnetz des Bodens
export function hoehe(x,z){if(!G.an||x>7000)return 0;const{n,m,h}=G,u=min(max((x-G.x)/G.s,0),n-1.001),v=min(max((z-G.z)/G.s,0),m-1.001),i=u|0,j=v|0,a=u-i,b=v-j,q=j*n+i,B=h[q+n],D=h[q+1];if(a+b<1){const A=h[q];return A+a*(D-A)+b*(B-A)}const C=h[q+n+1];return C+(1-a)*(B-C)+(1-b)*(D-C)}
export function neigung(x,z){if(!G.an||x>7000)return[0,0];const e=2.5;return[(hoehe(x+e,z)-hoehe(x-e,z))/(2*e),(hoehe(x,z+e)-hoehe(x,z-e))/(2*e)]}
// Brückendeck an einem Punkt: Höhe über dem Boden dort. ux/uz: nur Decks, die in diese Richtung laufen
export function deck(x,z,ux=0,uz=0,rand=0){const L=zell.get(floor(x/ZG)*1000+floor(z/ZG));if(!L)return 0;let r=0;for(const o of L){const a=(x-o.x)*o.ux+(z-o.z)*o.uz;if(a<0||a>o.l||abs((z-o.z)*o.ux-(x-o.x)*o.uz)>o.w+rand)continue;if((ux||uz)&&abs(ux*o.ux+uz*o.uz)<.8*hypot(ux,uz))continue;const y=o.a+(o.b-o.a)*a/o.l-hoehe(x,z);if(y>r)r=y}return r}
// Boden unter jemandem, der gerade auf Höhe b (über dem Gelände) ist: Brücke oder unten durch
export const ebene=(x,z,b)=>{const d=deck(x,z);return d<=.02?0:d<1.3||b>d-1.6?d:0};
// ---------- Eingriff in die Shader von three.js
const FN=`uniform highp sampler2D uGel;
layout(location=15) in highp vec4 aStarr;
vec3 gelH(vec2 p){if(p.x>7000.)return vec3(0.);if(aStarr.w>1.5)return vec3(aStarr.x+dot(aStarr.yz,p),aStarr.yz);vec2 gr=vec2(textureSize(uGel,0)),q=clamp((p-vec2(${G.x}.,${G.z}.))/${G.s}.,vec2(0.),gr-1.001);ivec2 i=ivec2(floor(q));vec2 f=q-floor(q);vec3 b=texelFetch(uGel,i+ivec2(0,1),0).rgb,d=texelFetch(uGel,i+ivec2(1,0),0).rgb;if(f.x+f.y<1.){vec3 a=texelFetch(uGel,i,0).rgb;return a+f.x*(d-a)+f.y*(b-a);}vec3 c=texelFetch(uGel,i+1,0).rgb;return c+(1.-f.x)*(b-c)+(1.-f.y)*(d-c);}
`;export const GEL_FN=FN;
const C=T.ShaderChunk;C.fog_pars_vertex='#ifndef OHNE_GEL\n'+FN+'#endif\n'+C.fog_pars_vertex;
C.project_vertex=C.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',`
#ifdef OHNE_GEL
mvPosition = modelViewMatrix * mvPosition;
#else
{vec4 wG=modelMatrix*mvPosition;vec3 gG=gelH(wG.xz);wG.y+=gG.x;mvPosition=viewMatrix*wG;
#if !defined(FLAT_SHADED)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
vNormal=normalize(vNormal-(viewMatrix*vec4(gG.y,0.,gG.z,0.)).xyz*dot(vNormal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz));
#endif
}
#endif
`);
C.worldpos_vertex=C.worldpos_vertex.replace(/#endif\s*$/,'\n#ifndef OHNE_GEL\nworldPosition.y+=gelH(worldPosition.xz).x;\n#endif\n#endif\n');
for(const k of['depth','distanceRGBA']){const s=T.ShaderLib[k];if(!s.vertexShader.includes('fog_pars_vertex'))s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n#ifndef OHNE_GEL\n'+FN+'#endif\n')}
{const s=T.ShaderLib.sprite;s.vertexShader=s.vertexShader.replace(/vec4 mvPosition\s*=\s*modelViewMatrix\s*(\[\s*3\s*\]|\*\s*vec4\(\s*0\.0,\s*0\.0,\s*0\.0,\s*1\.0\s*\));/,'vec4 wG=modelMatrix[3];wG.y+=gelH(wG.xz).x;vec4 mvPosition=viewMatrix*wG;');if(!s.vertexShader.includes('wG'))console.warn('Sprite-Shader nicht angepasst')}
// Sichtprüfung: Kugeln dort prüfen, wo sie wirklich gezeichnet werden
{const P=T.Frustum.prototype,K=new T.Sphere,alt=P.intersectsObject;P.intersectsObject=function(o){if(!G.malt)return alt.call(this,o);if(o.boundingSphere!==undefined){if(o.boundingSphere===null)o.computeBoundingSphere();K.copy(o.boundingSphere)}else{const g=o.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();K.copy(g.boundingSphere)}K.applyMatrix4(o.matrixWorld);K.center.y+=hoehe(K.center.x,K.center.z);K.radius+=min(K.radius*.35,14);return this.intersectsSphere(K)}}
// ---------- Brücken: Platte, Unterseite, Brüstung, Pfeiler
export function baueBruecken(S,mats){if(!G.an)return;const p=[],n=[],u=[],c=[],ix=[],v=(x,y,z,a,b,q,f)=>{p.push(x,y-hoehe(x,z),z);n.push(a,b,q);u.push(f[1]||0,f[2]||0);c.push(f[0],f[0]*.985,f[0]*.95);return p.length/3-1},q4=(a,b,d,e,nn,f)=>{const L=[1.2,1.2],i=v(...a,...nn,[f,0,0]);v(...b,...nn,[f,L[0]*2,0]);v(...d,...nn,[f,L[0]*2,.5]);v(...e,...nn,[f,0,.5]);ix.push(i,i+1,i+2,i,i+2,i+3,i,i+2,i+1,i,i+3,i+2)};
 for(const e of G.d){const L=hypot(e[2]-e[0],e[3]-e[1]);if(L<.5)continue;const ux=(e[2]-e[0])/L,uz=(e[3]-e[1])/L,k=max(1,Math.round(L/2.5)),w=e[6],art=e[7],nx=-uz,nz=ux,D=art==3?.45:.8,P=(t,s,y)=>[e[0]+ux*L*t+nx*s,y,e[1]+uz*L*t+nz*s],Y=t=>e[4]+(e[5]-e[4])*t,oben=art==3?-.03:-.035;
  for(let i=0;i<k;i++){const a=i/k,b=(i+1)/k,ma=(a+b)/2,mi=P(ma,0,0),re=Y(ma)-hoehe(mi[0],mi[2]);if(re<.12&&art!=3)continue;const br=max(1,Math.round(w/4));for(let j=0;j<br;j++){const s0=-w+2*w*j/br,s1=-w+2*w*(j+1)/br;q4(P(a,s0,Y(a)+oben),P(a,s1,Y(a)+oben),P(b,s1,Y(b)+oben),P(b,s0,Y(b)+oben),[0,1,0],art==1?.52:.40);q4(P(a,s0,Y(a)-D),P(a,s1,Y(a)-D),P(b,s1,Y(b)-D),P(b,s0,Y(b)-D),[0,-1,0],.34)}
   for(const s of[-1,1]){const o=w*s,g=[nx*s,0,nz*s];q4(P(a,o,Y(a)-D),P(b,o,Y(b)-D),P(b,o,Y(b)+.2),P(a,o,Y(a)+.2),g,.46);if(art==3)continue;const i2=o-.28*s;q4(P(a,i2,Y(a)-.05),P(b,i2,Y(b)-.05),P(b,i2,Y(b)+.2),P(a,i2,Y(a)+.2),[-g[0],0,-g[2]],.5);q4(P(a,o,Y(a)+.2),P(b,o,Y(b)+.2),P(b,i2,Y(b)+.2),P(a,i2,Y(a)+.2),[0,1,0],.55);
    /* Geländer */const m=o-.14*s,H1=.98;for(const h of[H1,.58]){q4(P(a,m,Y(a)+h),P(b,m,Y(b)+h),P(b,m,Y(b)+h+.06),P(a,m,Y(a)+h+.06),g,.30)}const z=[P(a,m,0),0];q4(P(a,m-.03,Y(a)+.2),P(a,m+.03,Y(a)+.2),P(a,m+.03,Y(a)+H1),P(a,m-.03,Y(a)+H1),[ux,0,uz],.30)}
   // Pfeiler an langen Brücken, wo unten Platz ist
   if(art==0&&L>55&&i%10==5&&re>3){for(const s of[-w*.55,w*.55]){const r=.55;for(let g=0;g<6;g++){const a0=g/6*6.283,a1=(g+1)/6*6.283,c0=P(ma,s,0),A=[c0[0]+Math.cos(a0)*r,0,c0[2]+Math.sin(a0)*r],B=[c0[0]+Math.cos(a1)*r,0,c0[2]+Math.sin(a1)*r],y0=hoehe(c0[0],c0[2])-3,y1=Y(ma)-D;q4([A[0],y0,A[2]],[B[0],y0,B[2]],[B[0],y1,B[2]],[A[0],y1,A[2]],[Math.cos(a0),0,Math.sin(a0)],.5)}}}}
  // Widerlager: senkrechte Wände an den Enden, bei Unterführungen an den Seiten
  for(const t of[0,1]){const s=t?-1:1,tt=t?1:0,N=max(1,Math.round(w/2)),a0=P(tt,0,0),yb=y=>y;if(art==3){for(let j=0;j<N;j++){const s0=-w+2*w*j/N,s1=-w+2*w*(j+1)/N,in0=(e[6],3.9/L),q=t?1-in0:in0,A=P(q,s0,0),B=P(q,s1,0);q4([A[0],hoehe(A[0],A[2])-1,A[2]],[B[0],hoehe(B[0],B[2])-1,B[2]],[B[0],Y(q)-D+.02,B[2]],[A[0],Y(q)-D+.02,A[2]],[ux*s,0,uz*s],.48)}}}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m);G.mesh=m}
