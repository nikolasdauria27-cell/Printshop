// Oberflächen der Straßen: Asphalt und Gehwegplatten
import {nt,uKino} from './kino.js';
import {rng,cv,tex,normal} from './texturen.js';
export function asphalt(){const r=rng(31),[c,x]=cv(1024),[h,z]=cv(1024),[ro,y]=cv(1024);x.fillStyle='#67676a';x.fillRect(0,0,1024,1024);z.fillStyle='#777';z.fillRect(0,0,1024,1024);y.fillStyle='#dcdcdc';y.fillRect(0,0,1024,1024);
 const um=(a,b,s,f)=>{for(const u of[0,1024,-1024])for(const v of[0,1024,-1024])if(a+u>-s&&a+u<1024+s&&b+v>-s&&b+v<1024+s)f(a+u,b+v)};
 for(let i=0;i<70;i++){const a=r()*1024,b=r()*1024,s=60+r()*190,g=r()<.5?'30,30,34':'150,148,142';um(a,b,s,(q,w)=>{const k=x.createRadialGradient(q,w,0,q,w,s);k.addColorStop(0,`rgba(${g},.13)`);k.addColorStop(1,`rgba(${g},0)`);x.fillStyle=k;x.fillRect(q-s,w-s,2*s,2*s)})}
 for(let i=0;i<52000;i++){const a=r()*1024,b=r()*1024,s=.8+r()*2.1,g=r();x.fillStyle=g<.5?`rgba(34,34,37,${.18+r()*.3})`:`rgba(${150+r()*60|0},${148+r()*56|0},${142+r()*50|0},${.12+r()*.34})`;x.fillRect(a,b,s,s);z.fillStyle=g<.5?'rgba(20,20,20,.4)':'rgba(230,230,230,.5)';z.fillRect(a,b,s,s)}
 for(let i=0;i<9;i++){let a=r()*1024,b=r()*1024,w=r()*6.3;for(let k=0;k<40+r()*60;k++){w+=(r()-.5)*.9;const c1=a+Math.cos(w)*7,d=b+Math.sin(w)*7;for(const[q,f,l]of[[x,'rgba(24,24,26,.55)',1.7],[z,'#000',2.4]]){q.strokeStyle=f;q.lineWidth=l;q.beginPath();q.moveTo(a,b);q.lineTo(c1,d);q.stroke()}a=c1;b=d}}
 return{map:tex(c),normalMap:normal(h,1.5),roughnessMap:tex(ro,0)}}
// Belag mit Geschichte: Flicken mit Teernaht, vergossene Risse, Ölflecken, blanke Fahrspuren
export function belag(m){m.onBeforeCompile=q=>{q.uniforms.nt={value:nt};q.uniforms.uKino=uKino;q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D nt;uniform float uKino;float bGl=0.;vec3 h3(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yxz+33.33);return fract((a.xxy+a.yzz)*a.zyx);}`).replace('#include <color_fragment>',`#include <color_fragment>
#ifndef OHNE_GEL
if(uKino>.5){vec2 w=vOrt.xz;vec4 g=texture2D(nt,w*.0137),f=texture2D(nt,w*.083);float na=1.-smoothstep(25.,70.,length(vViewPosition));float ton=mix(.80,1.16,smoothstep(.3,.72,g.r))*mix(.90,1.10,f.g);
 float sp=smoothstep(.90,.84,vColor.r)*step(vColor.r,.97);bGl=sp*.30;ton*=1.-sp*.06;
 // Flicken
 vec2 c=w/8.5;c=mat2(.93,-.36,.36,.93)*c;vec2 i=floor(c);vec3 z=h3(i);if(z.x<.36){vec2 p=(fract(c)-.5-(z.yz-.5)*.25)*8.5;float a=z.z*6.28;a=floor(a*1.27)*.7854+.2;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec2 s=vec2(.5+z.y*1.6,.45+fract(z.x*17.)*1.1);vec2 d=abs(p)-s;float k=max(d.x,d.y)+(f.r-.5)*.07;float aw=fwidth(k)+.004;float in1=1.-smoothstep(-aw,aw,k),na1=(1.-smoothstep(.022,.022+aw,abs(k)))*na;ton*=mix(1.,z.y>.5?.72:1.13,in1);bGl-=in1*.05;ton*=1.-na1*.55;bGl+=na1*.35;}
 // Risse, mit Bitumen vergossen
 {float r=abs(texture2D(nt,w*.031+7.3).g-.5+(f.r-.5)*.09),zo=smoothstep(.56,.70,texture2D(nt,w*.0071+.4).r),aw=fwidth(r)+.0012;float ri=(1.-smoothstep(.0014,.0014+aw,r))*zo*na;ton*=1.-ri*.45;bGl+=ri*.30;}
 // Öl
 {vec2 o=w/3.1;vec2 j=floor(o);vec3 y=h3(j+71.);if(y.x<.16){float d=length(fract(o)-.5-(y.yz-.5)*.5)*3.1+(f.g-.5)*.3;float k=1.-smoothstep(.05,.10+y.y*.32,d);ton*=1.-k*.42;bGl+=k*.28;}}
 diffuseColor.rgb*=ton;}
#endif`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-bGl*uKino,.30,1.);')};return m}
// Farbe auf der Straße: abgefahren und leicht rissig
export function strich(m){m.onBeforeCompile=q=>{q.uniforms.nt={value:nt};q.uniforms.uKino=uKino;q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D nt;uniform float uKino;').replace('#include <color_fragment>',`#include <color_fragment>
#ifndef OHNE_GEL
if(uKino>.5){vec2 w=vOrt.xz;float n=texture2D(nt,w*.61).g*.6+texture2D(nt,w*1.9).r*.55,g=texture2D(nt,w*.021).r;float k=smoothstep(.40,.52,n+(g-.5)*.5+.02);if(k<.12)discard;diffuseColor.rgb*=mix(.50,1.,k)*mix(.84,1.,texture2D(nt,w*.23).g);}
#endif`)};return m}
export function platten(){const r=rng(33),[c,x]=cv(512),[h,z]=cv(512);x.fillStyle='#75716a';x.fillRect(0,0,512,512);z.fillStyle='#222';z.fillRect(0,0,512,512);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const g=168+r()*30|0,o=(j%2)*64;for(const u of[0,512]){x.fillStyle=`rgb(${g},${g-4},${g-13})`;x.fillRect(i*128+o+2-u,j*128+2,124,124);z.fillStyle='#ddd';z.fillRect(i*128+o+3-u,j*128+3,122,122)}}
 for(let i=0;i<14000;i++){const g=r()<.5?40:235;x.fillStyle=`rgba(${g},${g},${g-6},${.05+r()*.1})`;x.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}return{map:tex(c),normalMap:normal(h,1.2)}}
