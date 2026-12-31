// Kinobild: weiche Schatten in Ecken (AO), Leuchten, Filmfarben, Schärfe, Tiefenunschärfe in Filmszenen, Rausch-Effekte
import * as T from 'three';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const AO=`varying vec2 u;uniform sampler2D tiefe;uniform vec2 px;uniform mat4 inv;uniform mat4 pro;uniform float zeit;
vec3 ort(vec2 c){float d=texture2D(tiefe,c).r;vec4 p=inv*vec4(c*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
void main(){float d0=texture2D(tiefe,u).r;if(d0>.99999){gl_FragColor=vec4(1.,1.,0.,1.);return;}vec3 p=ort(u);float z=-p.z;
 vec3 r=ort(u+vec2(px.x,0.)),l=ort(u-vec2(px.x,0.)),o=ort(u+vec2(0.,px.y)),w=ort(u-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(o.z-p.z)<abs(w.z-p.z)?o-p:p-w;vec3 n=normalize(cross(dx,dy));
 float a=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.2831,s=0.,R=.35+min(z*.028,1.1),rp=min(R*pro[1][1]*.5/z,.11);float asp=px.x/px.y;
 for(int i=0;i<11;i++){float f=(float(i)+.6)/11.;a+=2.39996;vec2 q=u+vec2(cos(a)*asp,sin(a))*rp*f;vec3 v=ort(q)-p;float vv=dot(v,v),vn=dot(v,n)-.012*z*.12-.012;s+=max(vn,0.)/(vv+.012)*step(0.,vn)*max(0.,1.-vv/(R*R*1.6))*R;}
 float ao=clamp(1.-s*.19,0.,1.);ao=mix(ao,1.,smoothstep(45.,110.,z));gl_FragColor=vec4(ao,clamp(z/120.,0.,1.),0.,1.);}`;
const WEICH=`varying vec2 u;uniform sampler2D a;uniform vec2 px;void main(){vec4 m=texture2D(a,u);float s=m.r,w=1.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec4 q=texture2D(a,u+(vec2(float(i),float(j))-.5)*px);float k=max(0.,1.-abs(q.g-m.g)*60./(m.g*8.+.25));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,m.g,0.,1.);}`;
const RUNTER=`varying vec2 u;uniform sampler2D a;uniform vec2 px;uniform float erst;uniform float bel;void main(){vec3 c=texture2D(a,u).rgb*4.;c+=texture2D(a,u+px).rgb+texture2D(a,u-px).rgb+texture2D(a,u+vec2(px.x,-px.y)).rgb+texture2D(a,u+vec2(-px.x,px.y)).rgb;c/=8.;if(erst>.5){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b))*bel;c*=smoothstep(.75,2.2,l);}gl_FragColor=vec4(c,1.);}`;
const HOCH=`varying vec2 u;uniform sampler2D a,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(a,u+vec2(px.x,0.)).rgb+texture2D(a,u-vec2(px.x,0.)).rgb+texture2D(a,u+vec2(0.,px.y)).rgb+texture2D(a,u-vec2(0.,px.y)).rgb;c=c*2.+texture2D(a,u+px*.7).rgb+texture2D(a,u-px*.7).rgb+texture2D(a,u+vec2(px.x,-px.y)*.7).rgb+texture2D(a,u+vec2(-px.x,px.y)*.7).rgb;gl_FragColor=vec4(texture2D(b,u).rgb+c/12.*k,1.);}`;
const ENDE=`varying vec2 u;uniform sampler2D bild,ao,glow,tiefe;uniform vec2 px;uniform float aoAn,bel,nacht,film,fok,zeit,schaerf,asp,nah,weit,warm;uniform float alk,gras,koks,pille,pilz,kater;
vec3 aces(vec3 v){const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=I*(v/.6);vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(O*(a/b),0.,1.);}
vec3 dreh(vec3 c,float h){const vec3 k=vec3(.57735);float s=sin(h),o=cos(h);return c*o+cross(k,c)*s+k*dot(k,c)*(1.-o);}
float lin(vec2 c){float d=texture2D(tiefe,c).r*2.-1.;return 2.*nah*weit/(weit+nah-d*(weit-nah));}
vec3 hol(vec2 c){vec3 b=min(texture2D(bild,c).rgb,vec3(60.));if(aoAn>.5){float a=texture2D(ao,c).r;float l=dot(b,vec3(.3,.5,.2))*bel;b*=mix(a,1.,smoothstep(.55,2.4,l)*.55);}return b;}
void main(){vec2 c=u;vec2 m=u-.5;
 // Wabern bei Pilzen und Alkohol
 c+=vec2(sin(u.y*9.+zeit*1.3)+sin(u.y*21.-zeit*.9)*.4,cos(u.x*8.+zeit*1.1)+cos(u.x*19.+zeit*.7)*.4)*(pilz*.0065+alk*.0028);c=mix(c,.5+(c-.5)*(1.-.035*pilz*sin(zeit*.8)-.02*koks*pow(max(0.,sin(zeit*7.)),8.)),1.);
 vec3 h;float ca=(koks*.004+pilz*.006+alk*.0035)*dot(m,m)*4.;
 if(ca>.0004){h=vec3(hol(c+m*ca).r,hol(c).g,hol(c-m*ca).b);}else h=hol(c);
 if(alk>.12){vec2 v=vec2(sin(zeit*1.4),cos(zeit*1.05)*.5)*.016*alk;h=mix(h,(hol(c+v)+hol(c-v))*.5,min(.62,alk*.55));}
 if(film>.01||alk>.5||gras>.3){float z=lin(c),co=film>.01?clamp(abs(z-fok)/max(z,.3)*film,0.,1.):0.;float rr=co*co*.0095+max(0.,alk-.5)*.0035*dot(m,m)*4.+gras*.0045*dot(m,m)*4.;if(rr>.0006){vec3 s=h;float w=1.;float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<18;i++){a+=2.39996;float f=sqrt((float(i)+.5)/18.);vec2 q=c+vec2(cos(a),sin(a)*asp)*rr*f;float zz=lin(q);float k=film>.01?smoothstep(.0,.25,zz-min(z,fok)+.35):1.;vec3 t=hol(q);t*=1.+max(0.,dot(t,vec3(.33))-1.2)*.6;s+=t*k;w+=k;}h=s/w;}}
 else if(schaerf>.01){vec3 n=hol(c+vec2(0.,px.y)),s=hol(c-vec2(0.,px.y)),e=hol(c+vec2(px.x,0.)),w=hol(c-vec2(px.x,0.));vec3 mn=min(h,min(min(n,s),min(e,w))),mx=max(h,max(max(n,s),max(e,w)));h=clamp(h+(h*4.-n-s-e-w)*schaerf,mn,mx);}
 vec3 g=texture2D(glow,c).rgb;h+=g*(.055+nacht*.05+pille*.16+pilz*.05+gras*.03);
 h*=bel;h=aces(h);
 // Filmfarben: warme Lichter, kühle Schatten, satte Töne
 float l=dot(h,vec3(.2126,.7152,.0722));h=mix(vec3(l),h,1.09+pille*.55+pilz*.5-kater*.4-koks*.12);{float gr=clamp(h.g-max(h.r,h.b),0.,1.);h=mix(h,vec3(l*.96,l*1.02,l*.86),min(.5,gr*1.5)*(1.-pille));}h=mix(h,h*h*(3.-2.*h),.24+koks*.25);
 h+=mix(vec3(-.004,.002,.013),vec3(.022,.009,-.016),smoothstep(.12,.75,l))*warm;if(pilz>.03)h=mix(h,dreh(h,sin(zeit*.35+u.x*2.+l*2.5)*1.3),pilz*.75);if(gras>.03)h=mix(h,h*vec3(1.02,1.05,.88)+vec3(.015,.02,0.),gras*.8);if(pille>.03)h=mix(h,h*vec3(1.07,.96,1.10),pille*.7);
 float v=dot(m*vec2(1.,.82),m*vec2(1.,.82));h*=1.-v*(.36+film*.25+alk*.7+koks*.5+gras*.5+kater*.6);
 h=max(h,0.);h=mix(h*12.92,1.055*pow(h,vec3(1./2.4))-.055,step(.0031308,h));h+=(fract(sin(dot(gl_FragCoord.xy+fract(zeit)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*(.012+film*.014);gl_FragColor=vec4(h,1.);}`;
export function baueOptik(ren,S,cam,H){const gl=ren.getContext();if(!ren.extensions.has('EXT_color_buffer_float')&&!ren.extensions.has('EXT_color_buffer_half_float'))return null;ren.extensions.has('OES_texture_float_linear');
const tri=new T.BufferGeometry;tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));const sz=new T.Scene,k=new T.Camera,me=new T.Mesh(tri);me.frustumCulled=false;sz.add(me);
const mat=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending}),v2=()=>({value:new T.Vector2}),t1=()=>({value:null}),f1=(v=0)=>({value:v});
const mA=mat(AO,{tiefe:t1(),px:v2(),inv:{value:new T.Matrix4},pro:{value:new T.Matrix4},zeit:f1()}),mW=mat(WEICH,{a:t1(),px:v2()}),mR=mat(RUNTER,{a:t1(),px:v2(),erst:f1(),bel:f1(1)}),mH=mat(HOCH,{a:t1(),b:t1(),px:v2(),k:f1(1)}),mE=mat(ENDE,{bild:t1(),ao:t1(),glow:t1(),tiefe:t1(),px:v2(),aoAn:f1(1),bel:f1(1),nacht:f1(),film:f1(),fok:f1(5),zeit:f1(),schaerf:f1(.16),asp:f1(1),nah:f1(.2),weit:f1(2600),warm:f1(1),alk:f1(),gras:f1(),koks:f1(),pille:f1(),pilz:f1(),kater:f1()});
const RT=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,...o});let szene,aoA,aoB,run=[],auf=[],W=0,Ho=0,stufe=2;
function groesse(){const d=ren.getDrawingBufferSize(new T.Vector2);if(d.x==W&&d.y==Ho)return;W=d.x;Ho=d.y;frei();const w=max2(W),h=max2(Ho);szene=RT(w,h,{depthBuffer:true,samples:4});szene.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);const a=max2(w>>1),b=max2(h>>1);aoA=RT(a,b,{type:T.UnsignedByteType});aoB=RT(a,b,{type:T.UnsignedByteType});for(let i=0,x=w,y=h;i<6;i++){x=max2(x>>1);y=max2(y>>1);run.push(RT(x,y));if(i<5)auf.push(RT(x,y))}}
const max2=v=>Math.max(2,v|0),frei=()=>{for(const r of[szene,aoA,aoB,...run,...auf])if(r){r.depthTexture?.dispose();r.dispose()}run=[];auf=[]};
const zug=(m,ziel)=>{me.material=m;ren.setRenderTarget(ziel);ren.render(sz,k)};
let probe=0,tot=false;
function bild(o){if(tot||stufe<=0)return false;groesse();const E=mE.uniforms,al=ren.shadowMap.autoUpdate;ren.setRenderTarget(szene);ren.clear();ren.info.render.calls=0;ren.render(S,cam);const echt=ren.info.render.calls>0;ren.shadowMap.autoUpdate=false;
 const ao=stufe>1;if(ao){const U=mA.uniforms;U.tiefe.value=szene.depthTexture;U.px.value.set(1/aoA.width,1/aoA.height);U.inv.value.copy(cam.projectionMatrixInverse);U.pro.value.copy(cam.projectionMatrix);zug(mA,aoA);mW.uniforms.a.value=aoA.texture;mW.uniforms.px.value.copy(U.px.value);zug(mW,aoB)}
 const bel=ren.toneMappingExposure;let q=szene;run.forEach((r,i)=>{mR.uniforms.a.value=q.texture;mR.uniforms.px.value.set(1/q.width,1/q.height);mR.uniforms.erst.value=i?0:1;mR.uniforms.bel.value=bel;zug(mR,r);q=r});for(let i=4;i>=0;i--){mH.uniforms.a.value=q.texture;mH.uniforms.b.value=run[i].texture;mH.uniforms.px.value.set(1/q.width,1/q.height);zug(mH,auf[i]);q=auf[i]}
 E.bild.value=szene.texture;E.ao.value=aoB.texture;E.glow.value=q.texture;E.tiefe.value=szene.depthTexture;E.px.value.set(1/W,1/Ho);E.aoAn.value=ao?1:0;E.bel.value=bel*(1.08+.42*H.dunkel);E.nacht.value=H.dunkel;E.film.value=o.film||0;E.fok.value=o.fok||5;E.zeit.value=o.t%1000;E.asp.value=W/Ho;E.nah.value=cam.near;E.weit.value=cam.far;E.warm.value=1-.6*(H.w?.wolken||0);const r=o.rausch;for(const n of['alk','gras','koks','pille','pilz','kater'])E[n].value=r?r[n]:0;
 // Einmal prüfen, ob das Gerät das auch wirklich zeichnet
 if(probe<3&&echt){probe++;if(probe==3){const p=new T.WebGLRenderTarget(8,8),b=new Uint8Array(256);zug(mE,p);ren.readRenderTargetPixels(p,0,0,8,8,b);p.dispose();let s=0;for(let i=0;i<256;i+=4)s+=b[i]+b[i+1]+b[i+2];const f=gl.getError();if(s<60||f){console.error('Kinobild geht hier nicht',s,f);tot=true;ren.setRenderTarget(null);ren.shadowMap.autoUpdate=al;frei();return false}}}
 zug(mE,null);ren.shadowMap.autoUpdate=al;return true}
return{bild,weniger(){if(stufe>0){stufe--;if(!stufe)frei(),W=0}return stufe},get stufe(){return tot?0:stufe},set stufe(v){stufe=v},mE,_:{get szene(){return szene},get aoB(){return aoB}}}}
