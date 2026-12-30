// Himmel, Sonne, Nebel und Tageszeiten
import * as T from 'three';
const Z=[{n:'Nachmittag',s:[-.62,.6,.52],oben:0x2f74c4,rand:0xc6dcec,dunst:0xf4e6cc,sonne:0xffe6c0,l:3.7,env:.85,neb:0xc3d5e0,nd:.0017,bel:.84,licht:0,berg:[0x9fb8d2,0x86a07f],stern:0,wolk:1},
{n:'Abend',s:[-.93,.2,.3],oben:0x3a5590,rand:0xf0a56c,dunst:0xffb36a,sonne:0xffa259,l:3.3,env:.85,neb:0xdba888,nd:.0021,bel:.9,licht:.9,berg:[0x9a7f98,0x7a6a5e],stern:.15,wolk:1},
{n:'Nacht',s:[.45,.68,-.42],oben:0x060d20,rand:0x182643,dunst:0x2c3856,sonne:0x9db8ff,l:.75,env:.95,neb:0x131c30,nd:.0023,bel:1.12,licht:2.1,berg:[0x141f36,0x101a22],stern:1,wolk:.25}];
export const zeiten=Z;
export function himmel(S,ren,welt,schoen){
 const u={oben:{value:new T.Color},rand:{value:new T.Color},dunst:{value:new T.Color},sonne:{value:new T.Color},sd:{value:new T.Vector3},t:{value:0},stern:{value:0},wolk:{value:1},disk:{value:1}};
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 oben,rand,dunst,sonne,sd;uniform float t,stern,wolk,disk;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sd),0.);vec3 c=mix(rand,oben,pow(clamp(y*1.25,0.,1.),.52));c=mix(c,dunst,pow(s,7.)*.55*(1.-y*.5)+pow(s,90.)*.5);
 if(stern>.05&&v.y>0.){vec2 q=v.xz/(v.y+.25)*60.;float k=h(floor(q));vec2 f=fract(q)-.5;c+=stern*step(.965,k)*smoothstep(.18,.0,length(f))*k*smoothstep(.05,.4,v.y);}
 if(v.y>.015){vec2 q=v.xz/(v.y+.13)*.85+t*.004;float f=fb(q),f2=fb(q+sd.xz*.16);float k=smoothstep(.50,.78,f)*smoothstep(.015,.2,v.y);float li=clamp(.72+(f-f2)*2.6,0.,1.25);vec3 w=mix(mix(rand,oben,.35)*.82,mix(vec3(1.),sonne,.55)*1.08,li);if(stern>.5)w=rand*1.3;c=mix(c,w,k*.88*mix(.5,1.,wolk));float z=smoothstep(.55,.95,fb(vec2(q.x*.35+q.y*.2,q.y*1.9)*1.2+9.));c=mix(c,mix(vec3(1.),dunst,.3),z*.28*wolk*smoothstep(.1,.5,v.y));}
 c+=sonne*disk*(smoothstep(.9994,.9998,s)*(stern>.5?1.:9.)+pow(s,900.)*.6);if(v.y<0.)c=mix(rand,rand*.55+vec3(.02),clamp(-v.y*6.,0.,1.));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const dom=new T.Mesh(new T.SphereGeometry(1000,32,20),m);dom.frustumCulled=false;dom.renderOrder=-1;S.add(dom);
 const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;const w=schoen?62:42;Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:10,far:420});sun.shadow.mapSize.setScalar(schoen?3072:1536);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;S.add(sun,sun.target);
 const hem=new T.HemisphereLight(0xffffff,0x887755,.25);S.add(hem);S.fog=new T.FogExp2(0xffffff,.001);
 const pm=new T.PMREMGenerator(ren),es=new T.Scene(),ed=new T.Mesh(new T.SphereGeometry(100,32,20),m);es.add(ed);let alt=null,k=new T.Vector3;
 const H={u,sun,z:0,setze(i){const z=Z[i];H.z=i;u.oben.value.set(z.oben);u.rand.value.set(z.rand);u.dunst.value.set(z.dunst);u.sonne.value.set(z.sonne);u.sd.value.set(...z.s).normalize();u.stern.value=z.stern;u.wolk.value=z.wolk;
   sun.color.set(z.sonne);sun.intensity=z.l;hem.color.set(i==2?z.rand:0xfff4e2);hem.groundColor.set(i==2?0x2a2c34:0x8a7a5c);hem.intensity=i==2?.9:.95;S.fog.color.set(z.neb);S.fog.density=z.nd*(schoen?1:1.5);ren.toneMappingExposure=z.bel;
   const tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;u.disk.value=0;const oa=u.oben.value.clone(),ra=u.rand.value.clone(),gr=c=>c.lerp(new T.Color().setScalar((c.r+c.g+c.b)/3*1.05),i==2?.3:.62);gr(u.oben.value);gr(u.rand.value);const r=pm.fromScene(es,.02,.1,200);u.disk.value=1;u.oben.value.copy(oa);u.rand.value.copy(ra);ren.toneMapping=tm;S.environment=r.texture;S.environmentIntensity=z.env;alt?.dispose();alt=r;
   for(const n of['alt','haus','eg','laden','neu','got'])welt.mats[n].emissiveIntensity=z.licht*(n=='laden'?.95:n=='got'?.35:.6);welt.lampenMat.emissiveIntensity=z.licht*2.4;welt.berge.forEach((b,j)=>b.material.color.set(z.berg[j]));},
  folge(p,cam,t){dom.position.copy(cam.position);u.t.value=t;const g=w*2/sun.shadow.mapSize.x*2;k.set(Math.round(p.x/g)*g,0,Math.round(p.z/g)*g);sun.target.position.copy(k);sun.position.copy(k).addScaledVector(u.sd.value,200)}};
 return H}
