// Autos und Leute bleiben starr: Statt jeden Eckpunkt einzeln auf das Gelände zu setzen, liegt ein Auto auf einer Ebene durch seine vier Räder.
// Die Ebene geht als festes Attribut (Platz 15) an die Grafikkarte, siehe gelaende.js. So verbiegt sich an Brücken und Böschungen nichts mehr.
import {G,hoehe} from './gelaende.js';
const{sin,cos,exp,min,max,abs,hypot}=Math,klemm=(v,a,b)=>max(a,min(b,v));
export function baueStarr({ren,stufe,autos}){const gl=ren.getContext(),aus=()=>gl.vertexAttrib4f(15,0,0,0,1);
 const haken=(o,setz)=>{if(o.userData.hk)return;o.userData.hk=1;const an=()=>{if(G.an&&G.malt)setz()};o.onBeforeRender=an;o.onAfterRender=aus;o.onBeforeShadow=an;o.onAfterShadow=aus};
 // Oberfläche unter einem Punkt: Gelände oder Brücke, samt Bordstein
 const flaeche=(x,z,y)=>{const h=hoehe(x,z);return h+stufe(x,z,y-h)};
 function ebene(a,dt){if(!G.an||a.x>7000){a.eb=null;return}const s=sin(a.h),c=cos(a.h),h0=hoehe(a.x,a.z),y=h0+(a.b||0),bx=a.t.moto?0:a.t.w*.8,v=a.t.r[0][2],r=a.t.r[1][2],P=(l,q)=>flaeche(a.x+s*l+c*q,a.z+c*l-s*q,y);let V,R,L,K;if(a.t.moto){V=P(v,0);R=P(r,0);L=K=0}else{const vl=P(v,bx),vr=P(v,-bx),hl=P(r,bx),hr=P(r,-bx);V=(vl+vr)/2;R=(hl+hr)/2;L=(vl+hl)/2;K=(vr+hr)/2}
  const sf=klemm((V-R)/(v-r),-.6,.6),sq=bx?klemm((L-K)/(2*bx),-.4,.4):0;let m=R+(V-R)*(0-r)/(v-r);const mitte=flaeche(a.x,a.z,y);if(y-mitte>.35)m=y;/* fällt gerade irgendwo hinunter */
  const e=a.eb??={sf,sq,m,x:a.x,z:a.z};if(hypot(a.x-e.x,a.z-e.z)>8||abs(m-e.m)>2.5){e.sf=sf;e.sq=sq;e.m=m}const k=1-exp(-dt*16),w=(a.x-e.x)*e.gx+(a.z-e.z)*e.gz||0;e.sf+=(sf-e.sf)*k;e.sq+=(sq-e.sq)*k;e.m+=w;e.m+=(m-e.m)*(1-exp(-dt*26));e.x=a.x;e.z=a.z;e.gx=e.sf*s+e.sq*c;e.gz=e.sf*c-e.sq*s;e.a=e.m-(a.b||0)-e.gx*a.x-e.gz*a.z}
 const hoeheE=(e,x,z)=>e.a+e.gx*x+e.gz*z;// dazu kommt noch a.b
 const leute=new Set;let t=0;
 function person(g){leute.add(g);hakenP(g)}
 function hakenP(g){g.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine)||o.userData.hk)return;haken(o,()=>{const e=g.matrixWorld.elements,x=e[12],z=e[14];if(x>7000)return;const a=g.userData.ebA;if(a?.eb&&a.t.moto&&hypot(a.x-x,a.z-z)<1.3)return gl.vertexAttrib4f(15,a.eb.a,a.eb.gx,a.eb.gz,2);const h=hoehe(x,z);if(e[5]<.75&&e[13]<.6){const u=(hoehe(x+1,z)-hoehe(x-1,z))/2,v=(hoehe(x,z+1)-hoehe(x,z-1))/2;return gl.vertexAttrib4f(15,h-u*x-v*z,u,v,2)}gl.vertexAttrib4f(15,h,0,0,2)})})}
 function hakenA(a){a.g.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine)&&!o.userData.hk)haken(o,()=>{const e=a.eb;if(e)gl.vertexAttrib4f(15,e.a,e.gx,e.gz,2)})})}
 return{ebene,person,hoeheE,neu:hakenA,takt(dt){for(const a of autos){if(!a.g.visible&&a.eb)continue;ebene(a,dt)}if((t-=dt)<0){t=.2;for(const a of autos)if(a.g.visible)hakenA(a);for(const g of leute){if(!g.parent)leute.delete(g);else if(g.visible)hakenP(g)}}}}}
