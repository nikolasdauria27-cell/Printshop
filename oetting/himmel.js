// Himmel, Sonne, Nebel und Tageszeiten
import * as T from 'three';
// Schlüsselbilder nach echter Sonnenhöhe in Grad; dazwischen wird weich übergeblendet
const Z=[{e:-13,oben:0x060d20,rand:0x182643,dunst:0x2c3856,sonne:0x9db8ff,l:.75,env:.95,neb:0x131c30,nd:.0023,bel:1.12,licht:2.1,berg:[0x141f36,0x101a22],stern:1,wolk:.25,hh:0x182643,hb:0x2a2c34,hi:.9},
{e:-7,oben:0x10204a,rand:0x3a4a74,dunst:0x66587a,sonne:0x9db8ff,l:.35,env:.95,neb:0x2c3a5c,nd:.0022,bel:1.08,licht:2,berg:[0x2c3250,0x232a38],stern:.55,wolk:.5,hh:0x445484,hb:0x35343c,hi:.92},
{e:-3,oben:0x2a4478,rand:0xb8867e,dunst:0xe88a5c,sonne:0xff8a4a,l:.02,env:.92,neb:0x84748c,nd:.0022,bel:1,licht:1.6,berg:[0x5e5676,0x4c4a50],stern:.2,wolk:.85,hh:0x9a86a0,hb:0x5a5048,hi:.95},
{e:1.5,oben:0x3a5590,rand:0xf0a56c,dunst:0xffb36a,sonne:0xff9a50,l:2.1,env:.85,neb:0xdba888,nd:.0021,bel:.92,licht:.9,berg:[0x9a7f98,0x7a6a5e],stern:.05,wolk:1,hh:0xffe6cc,hb:0x8a7a5c,hi:.95},
{e:7,oben:0x3568ae,rand:0xe2cdb4,dunst:0xffd29a,sonne:0xffcb92,l:3.2,env:.85,neb:0xcfc8bf,nd:.0019,bel:.88,licht:.12,berg:[0x9dabc4,0x80917a],stern:0,wolk:1,hh:0xfff0dc,hb:0x8a7a5c,hi:.95},
{e:15,oben:0x2f74c4,rand:0xc6dcec,dunst:0xf4e6cc,sonne:0xffe6c0,l:3.7,env:.85,neb:0xc3d5e0,nd:.0017,bel:.84,licht:0,berg:[0x9fb8d2,0x86a07f],stern:0,wolk:1,hh:0xfff4e2,hb:0x8a7a5c,hi:.95}];
const FARBIG=['oben','rand','dunst','sonne','neb','hh','hb'],ZAHL=['l','env','nd','bel','licht','stern','wolk','hi'],fa=c=>new T.Color(c);for(const z of Z){for(const k of FARBIG)z[k]=fa(z[k]);z.berg=z.berg.map(fa)}
function misch(e){let i=0;while(i<Z.length-2&&e>Z[i+1].e)i++;const a=Z[i],b=Z[i+1],f=Math.min(1,Math.max(0,(e-a.e)/(b.e-a.e))),o={};for(const k of FARBIG)o[k]=a[k].clone().lerp(b[k],f);for(const k of ZAHL)o[k]=a[k]+(b[k]-a[k])*f;o.berg=a.berg.map((c,q)=>c.clone().lerp(b.berg[q],f));return o}
// Bewölkung, Nebel und Schnee färben Himmel, Licht und Dunst um
const grauF=new T.Color;function wolkig(z,w,e){if(!w)return z;const k=Math.min(1,w.wolken*w.wolken*1.05),n=w.nebel,tag=Math.min(1,Math.max(0,(e+6)/12));for(const f of['oben','rand','dunst','neb','hh']){const c=z[f],l=(c.r*.3+c.g*.5+c.b*.2)*(f=='oben'?1.25:.98);c.lerp(grauF.setRGB(l*.95,l*.99,l*1.06),(f=='dunst'?.95:.82)*Math.max(k,n*.9))}if(n)z.oben.lerp(z.rand,n*.85);z.neb.lerp(z.rand,Math.max(k*.7,n));z.sonne.lerp(grauF.setRGB(.9,.95,1),k*.7);z.l*=1-.86*k-.1*n;z.hi*=1+.22*k*tag+.25*w.liegt*tag;z.env*=1-.12*k;z.bel*=1-.10*w.liegt*tag+.04*k;z.nd+=n*.016+w.regen*.0035+(w.schneit||0)*.007;z.licht=Math.min(2.1,z.licht+(k*.35+n*.6)*tag);z.wolk=Math.max(z.wolk,k);z.stern*=1-.95*Math.max(k,n);z.berg.forEach(b=>b.lerp(z.rand,.35*k+.6*n));if(w.liegt)z.hb.lerp(grauF.setRGB(.75,.8,.9),w.liegt*.6*tag);return z}
// Echter Sonnenstand über Altötting (48,23° Nord, 12,68° Ost): Höhe und Richtung in Radiant, Norden = 0, Osten = 90°
export function sonne(ms){const R=Math.PI/180,d=ms/864e5+2440587.5-2451545,g=(357.529+.98560028*d)*R,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=(23.439-3.6e-7*d)*R,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),de=Math.asin(Math.sin(e)*Math.sin(L)),w=(280.46061837+360.98564736629*d+12.6763)*R-ra,b=48.2267*R,h=Math.asin(Math.sin(b)*Math.sin(de)+Math.cos(b)*Math.cos(de)*Math.cos(w)),a=Math.atan2(-Math.cos(de)*Math.sin(w),Math.sin(de)*Math.cos(b)-Math.cos(de)*Math.cos(w)*Math.sin(b));return{h,a}}
// Nächster Sonnenauf- und -untergang des Tages (Oberkante der Sonne, mit Lichtbrechung)
export function aufUnter(ms){const t0=Math.floor(ms/864e5)*864e5,g=-.833*Math.PI/180,o=[0,0];let v=sonne(t0).h;for(let t=t0+3e5;t<=t0+864e5;t+=3e5){const h=sonne(t).h;if(v<g&&h>=g)o[0]=t-3e5*(h-g)/(h-v);if(v>=g&&h<g)o[1]=t-3e5*(h-g)/(h-v);v=h}return o}
const mond=new T.Vector3(.45,.68,-.42).normalize();
export function himmel(S,ren,welt,schoen){
 const u={oben:{value:new T.Color},rand:{value:new T.Color},dunst:{value:new T.Color},sonne:{value:new T.Color},sd:{value:new T.Vector3},t:{value:0},stern:{value:0},wolk:{value:1},disk:{value:1},deck:{value:0}};
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 oben,rand,dunst,sonne,sd;uniform float t,stern,wolk,disk,deck;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sd),0.);vec3 c=mix(rand,oben,pow(clamp(y*1.25,0.,1.),.52));c=mix(c,dunst,pow(s,7.)*.55*(1.-y*.5)+pow(s,90.)*.5);
 if(stern>.05&&v.y>0.){vec2 q=v.xz/(v.y+.25)*60.;float k=h(floor(q));vec2 f=fract(q)-.5;c+=stern*step(.965,k)*smoothstep(.18,.0,length(f))*k*smoothstep(.05,.4,v.y);}
 if(v.y>.015){vec2 q=v.xz/(v.y+.13)*.85+t*.004;float f=fb(q),f2=fb(q+sd.xz*.16);float k=smoothstep(.50-deck*.42,.78-deck*.30,f)*smoothstep(.015,.2,v.y);float li=clamp(.72+(f-f2)*2.6,0.,1.25);vec3 w=mix(mix(rand,oben,.35)*.82,mix(vec3(1.),sonne,.55)*1.08,li);w=mix(w,rand*1.3,smoothstep(.15,.6,stern));c=mix(c,w,k*.88*mix(.5,1.,wolk));float z=smoothstep(.55,.95,fb(vec2(q.x*.35+q.y*.2,q.y*1.9)*1.2+9.));c=mix(c,mix(vec3(1.),dunst,.3),z*.28*wolk*smoothstep(.1,.5,v.y));}
 c+=sonne*disk*(smoothstep(.9994,.9998,s)*mix(9.,1.,step(.3,stern))+pow(s,900.)*.6);if(v.y<0.)c=mix(rand,rand*.55+vec3(.02),clamp(-v.y*6.,0.,1.));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const dom=new T.Mesh(new T.SphereGeometry(1000,32,20),m);dom.frustumCulled=false;dom.renderOrder=-1;S.add(dom);
 const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;const w=schoen?62:42;Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:10,far:420});sun.shadow.mapSize.setScalar(schoen?3072:1536);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;S.add(sun,sun.target);
 const hem=new T.HemisphereLight(0xffffff,0x887755,.25);S.add(hem);S.fog=new T.FogExp2(0xffffff,.001);
 const pm=new T.PMREMGenerator(ren),es=new T.Scene(),ed=new T.Mesh(new T.SphereGeometry(100,32,20),m);es.add(ed);let alt=null,k=new T.Vector3;
 const ld=new T.Vector3(0,1,0),grau=new T.Color;let envE=99,envW=0;
 const H={u,sun,hem,dom,z:0,dunkel:0,hoehe:0,setze(ms=Date.now()){const p=sonne(ms),e=p.h*180/Math.PI,z=wolkig(misch(e),H.w,e),nacht=e<-4.5;H.hoehe=e;H.z=e>4?0:e>-5?1:2;const f=Math.min(1,Math.max(0,(4-e)/10));H.dunkel=f*f*(3-2*f);
   for(const k of['oben','rand','dunst','sonne'])u[k].value.copy(z[k]);u.stern.value=z.stern;u.wolk.value=z.wolk;u.deck.value=H.w?.wolken||0;const mz=Math.min(1,Math.max(0,(-4.5-e)/4));
   if(nacht)u.sd.value.copy(mond);else u.sd.value.set(Math.sin(p.a)*Math.cos(p.h),Math.sin(p.h),-Math.cos(p.a)*Math.cos(p.h));H.disk=u.disk.value=(nacht?mz:1)*(1-.97*Math.min(1,(H.w?.wolken||0)*1.15));if(nacht)u.dunst.value.lerp(u.rand.value,1-mz);
   // Für die Schatten steht die Sonne nie ganz flach, sonst werden sie endlos lang
   if(nacht)ld.copy(mond);else{const q=Math.max(p.h,.13);ld.set(Math.sin(p.a)*Math.cos(q),Math.sin(q),-Math.cos(p.a)*Math.cos(q))}
   sun.color.copy(z.sonne);sun.intensity=nacht?.75*mz*(1-.7*(H.w?.wolken||0)):z.l;hem.color.copy(z.hh);hem.groundColor.copy(z.hb);hem.intensity=z.hi;S.fog.color.copy(z.neb);S.fog.density=z.nd*(schoen?1:1.5);ren.toneMappingExposure=z.bel;S.environmentIntensity=z.env;
   const wk=H.w?H.w.wolken+H.w.nebel+H.w.liegt*.5:0;if(Math.abs(e-envE)>.8||Math.abs(wk-envW)>.12){envE=e;envW=wk;const tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;u.disk.value=0;const oa=u.oben.value.clone(),ra=u.rand.value.clone(),gr=c=>c.lerp(grau.setScalar((c.r+c.g+c.b)/3*1.05),.62-.32*H.dunkel);gr(u.oben.value);gr(u.rand.value);const r=pm.fromScene(es,.02,.1,200);u.disk.value=H.disk;u.oben.value.copy(oa);u.rand.value.copy(ra);ren.toneMapping=tm;S.environment=r.texture;alt?.dispose();alt=r}
   for(const n of['alt','haus','eg','laden','neu','got'])welt.mats[n].emissiveIntensity=z.licht*(n=='laden'?.95:n=='got'?.35:.6);welt.lampenMat.emissiveIntensity=z.licht*2.4;welt.berge.forEach((b,j)=>b.material.color.copy(z.berg[j]));},
  folge(p,cam,t){dom.position.copy(cam.position);u.t.value=t;const g=w*2/sun.shadow.mapSize.x*2;k.set(Math.round(p.x/g)*g,0,Math.round(p.z/g)*g);sun.target.position.copy(k);sun.position.copy(k).addScaledVector(ld,200)}};
 return H}
