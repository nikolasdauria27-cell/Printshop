// Autos: Klarlack mit Spiegelung von Himmel und Häuserzeile, Scheiben mit Innenraum, Leuchten mit Innenleben, Chrom und Gummi
import * as T from 'three';
import {UMW,UMWP} from './kino.js';
const GEMEINSAM=`varying vec3 vLp,vLd;
#ifdef USE_ENVMAP
uniform samplerCube umw;uniform vec4 umwP;
vec3 autoSpiegel(vec3 R,float rau){vec3 e=textureCubeUV(envMap,envMapRotation*R,rau).rgb*HELL;float az=atan(R.x,R.z)*7.+dot(cameraPosition.xz,vec2(.021,.017)),b=floor(az),f=fract(az);float h1=fract(sin(b*127.1)*43758.5),h2=fract(sin((b+1.)*127.1)*43758.5);float ho=mix(.07+h1*.15,.07+h2*.15,smoothstep(.86,.96,f));float m=smoothstep(ho-.03-rau*.3,ho+.03+rau*.3,R.y),g=smoothstep(-.12,.02,R.y);vec3 b0=mix(e*(.20+.10*h1)*g+e*.16*(1.-g),e*1.12,m);
#ifndef OHNE_GEL
 if(umwP.w>0.&&rau<.3){float k=umwP.w*(1.-smoothstep(7.,16.,distance(vOrt.xz,umwP.xz)));if(k>0.){vec3 r=normalize(R*11.+(vOrt-umwP.xyz)),c=textureCube(umw,r).rgb;if(rau>.1)c=(c+textureCube(umw,r+vec3(.05,.03,0.)).rgb+textureCube(umw,r+vec3(-.04,0.,.05)).rgb+textureCube(umw,r+vec3(0.,-.05,-.04)).rgb)*.25;b0=mix(b0,min(c,vec3(24.)),k);}}
#endif
return b0;}
#endif
float autoFres(vec3 n,vec3 v,float f0){float c=clamp(dot(n,v),0.,1.);float q=1.-c;return f0+(1.-f0)*q*q*q*q*q;}
`;
const VERT=q=>{q.vertexShader='varying vec3 vLp,vLd;\n#ifdef FUGEN\nattribute vec4 fu0,fu1,fu2;varying vec4 vF0,vF1,vF2;\n#endif\nattribute vec4 lb;varying vec4 vLb;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLp=position;vLd=transpose(mat3(modelViewMatrix))*mvPosition.xyz;\n#ifdef FUGEN\nvF0=fu0;vF1=fu1;vF2=fu2;\n#endif\n#ifdef LAMPE\nvLb=lb;\n#endif')};
const R=`vec3 av=normalize(vViewPosition),an0=normalize(normal),aR=inverseTransformDirection(reflect(-av,an0),viewMatrix);`;
const an=(m,name,frag,def)=>{m.defines={...m.defines,HELL:'1.0',...def};m.onBeforeCompile=q=>{q.uniforms.umw=UMW;q.uniforms.umwP=UMWP;m.userData.vor?.(q);VERT(q);frag(q)};m.customProgramCacheKey=()=>'auto-'+name;const c0=m.clone;m.clone=function(){const c=c0.call(this);an(c,name,frag,def);return c};return m};
const vorLicht=(q,t)=>{q.fragmentShader=q.fragmentShader.replace('void main() {',GEMEINSAM+'void main() {').replace('#include <opaque_fragment>',t+'\n#include <opaque_fragment>')};
// Fugen: Abstand zum Umriss von Tür, Haube, Klappe; Breite wächst mit der Entfernung und wird dafür blasser
const FUGE=`varying vec4 vF0,vF1,vF2;
float fuK(vec2 p,vec4 b,float r){vec2 c=(b.xy+b.zw)*.5,h=(b.zw-b.xy)*.5-r;vec2 d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float fuL(float d,float w){float a=fwidth(d)*1.1;return(1.-smoothstep(w,w+a,abs(d)))*clamp(w*2.2/(a+1e-5),0.,1.);}
float fuge(){if(vF1.z<.1)return 0.;vec3 g=normalize(cross(dFdx(vLp),dFdy(vLp)));float s=smoothstep(.35,.6,abs(g.x)),o=smoothstep(.3,.5,abs(g.y)),l=0.;
 if(vF0.y>vF0.x)l=max(l,fuL(fuK(vLp.zy,vec4(vF0.x,vF0.z,vF0.y,vF0.w),.07),.0045)*s);
 l=max(l,fuL(fuK(vec2(abs(vLp.x),vLp.z),vec4(-vF1.z,vF1.x,vF1.z,vF1.y),.10),.0045)*o);
 if(vF2.x>1.5)l=max(l,fuL(fuK(vec2(abs(vLp.x),vLp.y),vec4(-vF2.w,vF2.y,vF2.w,vF2.z+.3),.08),.0045)*step(vLp.z,-1.)*smoothstep(.35,.6,abs(g.z)));else if(vF2.x>.5)l=max(l,fuL(fuK(vec2(abs(vLp.x),vLp.z),vec4(-vF2.w,vF2.y,vF2.w,vF2.z),.08),.0045)*o);
 if(vLp.x<0.)l=max(l,fuL(fuK(vec2(vLp.z,vLp.y),vec4(vF1.w-.075,.80,vF1.w+.075,.94),.035),.003)*s);return l;}
`;
export const lackArt=m=>an(m,'lack',q=>{q.fragmentShader=q.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{float bl=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);diffuseColor.rgb*=.72+.5*bl*bl;}');
 vorLicht(q,`#ifdef USE_ENVMAP
{${R}float kl=1.-smoothstep(.3,.62,material.roughness),f=autoFres(an0,av,.085)*kl;outgoingLight+=diffuseColor.rgb*autoSpiegel(inverseTransformDirection(an0,viewMatrix),.75)*.40*(1.-metalnessFactor*.5);outgoingLight*=.42+.58*smoothstep(.12,.55,vLp.y);outgoingLight=mix(outgoingLight,autoSpiegel(aR,.05)*1.25,f);}
#endif
outgoingLight*=1.-fuge()*.88;`);q.fragmentShader=q.fragmentShader.replace('void main() {',FUGE+'void main() {')},{FUGEN:1});
// Hinter der Scheibe: Sitze, Kopfstützen, Lenkrad und je nachdem ein Fahrer, als Ebenen im Blickstrahl
export const glasArt=(m,fahrer)=>an(m,fahrer?'glasF':'glas',q=>vorLicht(q,`#ifdef USE_ENVMAP
{${R}an0=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(an0,av)<0.)an0=-an0;aR=inverseTransformDirection(reflect(-av,an0),viewMatrix);vec3 d=normalize(vLd),in0=vec3(.006,.007,.008);float tn=99.;
 float kasten=0.;
 for(int i=0;i<2;i++){float z=i==0?-.32:-1.05;float t=(z-vLp.z)/(abs(d.z)<1e-3?1e-3:d.z);if(t<.02||t>4.)continue;vec3 p=vLp+d*t;p.y-=(INNEN_Y);float x=abs(p.x)-.37;float s=max(abs(x)-.235+max(0.,p.y+.12)*.22,p.y+.10);float k=max(abs(x)-.125,abs(p.y-.03)-.085)+0.*x;k=length(max(vec2(abs(x)-.075,abs(p.y-.02)-.04),0.))-.05;float a=1.-smoothstep(-.012,.012,min(s,k));if(a>.01&&t<tn){tn=t;in0=mix(in0,vec3(.075,.072,.068)*(1.-.35*float(i))*(.6+.8*smoothstep(-.5,.1,p.y)),a);}}
 #ifdef FAHRER
 {float t=(-.16-vLp.z)/(abs(d.z)<1e-3?1e-3:d.z);vec2 q=vec2(9.);if(t>.0&&t<4.){vec3 p=vLp+d*t;q=vec2(p.x-.37,p.y-(INNEN_Y));}
  float tx=(.37-vLp.x)/(abs(d.x)<1e-3?1e-3:d.x);vec2 q2=vec2(9.);if(tx>0.&&tx<3.){vec3 p=vLp+d*tx;q2=vec2(p.z+.14,p.y-(INNEN_Y));}
  vec2 u=abs(d.z)>abs(d.x)?q:q2;float ko=length(vec2(u.x,(u.y-.03)*.82))-.092,sch=max(length(vec2(u.x*.62,u.y+.40))-.22,-(u.y+.7));float a=1.-smoothstep(-.012,.012,ko),b=1.-smoothstep(-.012,.012,sch);in0=mix(in0,vec3(.05,.06,.085),b);in0=mix(in0,u.y>.075?vec3(.03,.02,.014):vec3(.20,.125,.09),a);}
 #endif
 in0*=.35+.75*dot(autoSpiegel(vec3(0.,1.,0.),.8),vec3(.33));
 float f=autoFres(an0,av,.10);outgoingLight=in0+outgoingLight*.22;outgoingLight=mix(outgoingLight,autoSpiegel(aR,.0)*1.2,f);}
#endif`),{INNEN_Y:'1.04',...(fahrer?{FAHRER:1}:{})});
export const teilArt=m=>an(m,'teil',q=>{q.fragmentShader=q.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{float h=dot(vColor.rgb,vec3(.33)),sa=max(vColor.r,max(vColor.g,vColor.b))-min(vColor.r,min(vColor.g,vColor.b)),c=smoothstep(.28,.5,h)*(1.-smoothstep(.75,.82,h))*(1.-smoothstep(.1,.25,sa));metalnessFactor=mix(.05,.9,c);roughnessFactor=mix(.68,.26,c);}');vorLicht(q,`#ifdef USE_ENVMAP
{${R}float c=metalnessFactor;outgoingLight+=diffuseColor.rgb*autoSpiegel(inverseTransformDirection(an0,viewMatrix),.75)*.30*(1.-c)+diffuseColor.rgb*(autoSpiegel(aR,.25)*.8+autoSpiegel(vec3(0.,1.,0.),.8)*.35)*c+autoSpiegel(aR,.5)*.03*(1.-c);}
#endif`)});
// lb = Lage in der Leuchte (0…1), w = 1 vorn, −1 hinten
export const lichtArt=(m,anU)=>an(m,'licht',q=>{q.uniforms.an=anU;q.fragmentShader='uniform float an;varying vec4 vLb;\n'+q.fragmentShader;vorLicht(q,`{float gl=0.;vec3 kern;vec3 w=vLb.xyz;if(vLb.w>0.){vec2 a=vec2((abs(w.x-.5)-.24)*2.,(w.y-.52)*1.1);float r=length(a);float li=1.-smoothstep(.26,.31,r),ri=smoothstep(.30,.34,r)*(1.-smoothstep(.40,.44,r));float dr=1.-smoothstep(.13,.19,w.y);kern=vec3(.035,.038,.042)+vec3(.30,.32,.34)*ri+vec3(.10,.12,.15)*li+vec3(.55,.62,.70)*dr*.8;gl=li*1.25+dr*.75+ri*.25;kern+=vec3(1.,.97,.9)*gl*an;}
else{float b=max(1.-smoothstep(.05,.09,abs(w.y-.28)),1.-smoothstep(.05,.09,abs(w.y-.72)));float ru=1.-smoothstep(.04,.10,min(w.x,1.-w.x));b=max(b,ru);kern=vec3(.16,.004,.004)+vec3(.42,.012,.01)*b;gl=.22+b*1.1;kern+=vec3(1.,.035,.02)*gl*an*.8;}
#ifdef USE_ENVMAP
${R}outgoingLight=mix(kern*(.45+.9*dot(autoSpiegel(vec3(0.,1.,0.),.8),vec3(.33)))*1.+kern*an*.25,autoSpiegel(aR,.02),autoFres(an0,av,.06));
#else
outgoingLight=kern;
#endif
}`)},{LAMPE:1});
// Leuchten in zusammenhängende Stücke teilen und jedem seine eigene Lage geben
export function lampenLage(g){const p=g.attributes.position,n=p.count,el=new Int32Array(n).map((_,i)=>i),f=i=>{while(el[i]!=i)i=el[i]=el[el[i]];return i},M=new Map;for(let i=0;i<n;i++){const k=(p.getX(i)*200|0)+'|'+(p.getY(i)*200|0)+'|'+(p.getZ(i)*200|0);M.has(k)?el[f(i)]=f(M.get(k)):M.set(k,i)}const I=g.index?.array,m=I?I.length:n;for(let i=0;i<m;i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2;el[f(a)]=f(b);el[f(b)]=f(c)}
 const B=new Map;for(let i=0;i<n;i++){const k=f(i);let b=B.get(k);if(!b)B.set(k,b=[9,9,9,-9,-9,-9]);const v=[p.getX(i),p.getY(i),p.getZ(i)];for(let j=0;j<3;j++){b[j]=Math.min(b[j],v[j]);b[j+3]=Math.max(b[j+3],v[j])}}
 const o=new Float32Array(n*4),c=g.attributes.color;for(let i=0;i<n;i++){const b=B.get(f(i)),v=[p.getX(i),p.getY(i),p.getZ(i)];for(let j=0;j<3;j++)o[i*4+j]=(v[j]-b[j])/Math.max(.001,b[j+3]-b[j]);o[i*4+3]=c&&c.getY(i)<.3?-1:1}g.setAttribute('lb',new T.BufferAttribute(o,4));return g}
