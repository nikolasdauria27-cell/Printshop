// Filmszenen: Kamerafahrten, Darsteller, Untertitel, Stimmen. Spielt in der echten Spielwelt.
import * as T from 'three';
import {FILM} from './sprueche.js';
const{sin,cos,abs,hypot,atan2,PI,min,max,random:rnd}=Math,klemm=(v,a,b)=>max(a,min(b,v)),weich=u=>u*u*(3-2*u);
const NAME={don:'Don Alessandro',ferdl:'Onkel Ferdl',resi:'Resi',kevin:'Kevin',carmen:'Carmen',sepp:'Sepp',sabine:'Die Baronin',klaus:'Klaus',polizei:'Polizei'},MODELL={sabine:4,klaus:7,ferdl:9,resi:5,kevin:8,carmen:2,sepp:6};
// ---------- Drehbuch: s = Satz [wer, Nummer], k = Kamera, a = Bewegung des Sprechers
export const SZENEN={
prolog:[{ort:[-150,520],leer:1,ich:1,entlang:1},{titel:['Altötting','Sechs Jahre später'],t:3},{s:['ferdl',0],k:'flug',brief:1},{s:['ferdl',1],k:'geh',brief:1},{s:['ferdl',2],k:'gehnah',brief:1},{ort:[4,-26],leer:1,ich:1,platz:1},{s:['ferdl',3],k:'kran',brief:1},{s:['ferdl',4],k:'heldtief',brief:1,t:2.4},{bei:'don',solo:1},{s:['don',26],k:'tief',a:'red_boss'},{s:['don',27],k:'nah',a:'red_boss'},{s:['don',28],k:'tief',a:'schulter'},{ort:[4,-26],leer:1,ich:1,platz:1},{gross:'Ötting Open World',k:'heldtief',t:3.2}],
brezn:[{s:['resi',0],k:'total',a:'winken'},{s:['resi',1],k:'nah',a:'red'},{s:['resi',2],k:'schulter',a:'red'}],
rennen:[{s:['kevin',0],k:'nah',a:'red_wut'},{s:['kevin',1],k:'tief',a:'cooler_gang'},{s:['kevin',2],k:'schulter',a:'red'}],
rennen_nach:[{bei:'don'},{s:['don',0],k:'tief',a:'red_boss'},{s:['don',1],k:'nah',a:'red_boss'}],
oeber:[{s:['carmen',0],k:'schulter',a:'red'},{s:['carmen',1],k:'nah',a:'red_wut'},{s:['carmen',2],k:'total',a:'red'}],
schulden:[{s:['don',2],k:'tief',a:'red_boss'},{k:'held',t:1.6},{s:['don',3],k:'nah',a:'red_boss'},{s:['don',4],k:'schulter',a:'red_boss'},{s:['don',5],k:'total',a:'red_boss'}],
ware:[{s:['don',6],k:'schulter',a:'red_boss'},{s:['don',7],k:'nah',a:'red_boss'},{s:['don',8],k:'tief',a:'schulter'}],
falke:[{s:['don',9],k:'tief',a:'red_boss'},{s:['don',10],k:'nah',a:'red_wut'},{s:['don',11],k:'schulter',a:'red_boss'}],
falke_nach:[{ort:[878,-1547],cast:['sabine','klaus'],auto:['suv',9]},{k:'kran',t:2.6},{s:['sabine',0],k:'nah',a:'red_boss'},{k:'zweite',t:1.8,b:'notiz'}],
kurier:[{s:['kevin',3],k:'nah',a:'nervoes'},{s:['kevin',4],k:'schulter',a:'red'},{s:['kevin',5],k:'total',a:'red_wut'}],
schatten:[{s:['sepp',0],k:'nah',a:'nervoes'},{s:['sepp',1],k:'schulter',a:'red'},{s:['sepp',2],k:'total',a:'lachen'}],
schatten_nach:[{ort:[-196,-66],cast:['klaus','sabine'],auto:['suv',9]},{k:'kran',t:2.4},{s:['klaus',0],k:'nah',a:'notiz'},{s:['sabine',1],k:'nah',a:'red_boss'},{s:['sabine',2],k:'tief',a:'red_boss'}],
bremse:[{s:['sepp',3],k:'nah',a:'red_wut'},{s:['sepp',4],k:'schulter',a:'nervoes'},{s:['sepp',5],k:'tief',a:'red_wut'},{s:['sepp',6],k:'total',a:'red_wut'}],
beweis:[{s:['don',12],k:'nah',a:'red_boss'},{k:'held',t:1.4},{s:['don',13],k:'schulter',a:'red_boss'},{s:['don',14],k:'tief',a:'red_wut'}],
razzia:[{blau:1,s:['polizei',0],k:'kran'},{s:['don',15],k:'nah',a:'red_wut'},{s:['don',16],k:'schulter',a:'red_wut'},{s:['don',17],k:'tief',a:'schulter'}],
coup:[{s:['don',18],k:'nah',a:'red_boss'},{k:'held',t:1.6},{s:['don',19],k:'schulter',a:'red_boss'},{s:['don',20],k:'tief',a:'red_boss'}],
coup_nach:[{hier:1,cast:['ferdl','don'],ich:1},{s:['ferdl',5],k:'nah',a:'winken'},{k:'held',t:1.6},{s:['don',21],k:'tief',a:'schulter'},{s:['ferdl',6],k:'nah',a:'red'},{s:['don',22],k:'total',a:'red_wut'}],
finale:[{ort:[-14,-88],cast:['sabine','klaus'],auto:['suv',9]},{k:'kran',t:2.4},{s:['sabine',3],k:'tief',a:'red_boss'},{s:['klaus',1],k:'nah',a:'nervoes'},{s:['sabine',4],k:'nah',a:'red_wut'}],
finale_stopp:[{hier:1,cast:['sabine'],ich:1},{k:'held',t:1.4},{s:['sabine',5],k:'nah',a:'red_boss'},{s:['sabine',6],k:'schulter',a:'red_boss'}],
ende_gut:[{ort:[6,-24],cast:['resi','don','ferdl'],ich:1,platz:1},{k:'kran',t:2.6,glocke:1},{s:['resi',3],k:'nah',a:'klatsch'},{s:['don',23],k:'nah',a:'schulter'},{s:['ferdl',7],k:'nah',a:'jubel'},{s:['don',29],k:'tief',a:'red_boss'},{gross:'Willkommen in der Familie',k:'heldtief',t:5,tanz:1,allein:1}],
ende_boese:[{ort:[6,-24],cast:['don','ferdl'],ich:1,platz:1},{k:'kran',t:2.6},{s:['don',24],k:'tief',a:'red_boss'},{s:['ferdl',8],k:'nah',a:'nervoes'},{k:'held',t:1.6},{gross:'Rechte Hand vom Don',k:'heldtief',t:5,allein:1}]};
export function baueFilm(X){const{S,cam,ich,leute,autos,A,was,zu,ton,extra,bewege,reden,kampf,person,FR,stufe,ladeB,welt}=X,$=i=>document.getElementById(i),B=$('film'),U=$('fuut'),TI=$('ftitel');
let an=false,daten=null,rede=null,St=null,schritt=null,weiterT=0,abbruch=false,G=null,Z=null,cast=[],eigene=[],wagen=[],seite=1,musik=null,blau=null;const V=()=>new T.Vector3,kp=V(),kz=V(),hin=V();
const holen=()=>daten?Promise.resolve():X.holen('film.mp3').then(b=>{daten=b}).catch(()=>{});
const ruhe=(x,z)=>!zu(x,z)&&!zu(x+.45,z)&&!zu(x-.45,z)&&!zu(x,z+.45)&&!zu(x,z-.45);
const frei1=(x,z)=>{for(let r=0;r<16;r+=.6)for(let a=0;a<6.3;a+=.5){const p=x+cos(a)*r,q=z+sin(a)*r;if(ruhe(p,q)&&was(p,q)!=6)return[p,q]}return[x,z]};
const LOOK={ferdl:[11,3,6,4,4,0,0,5],klaus:[10,3,2,2,0,3,0,2],sabine:[10,5,0,0,0,1,1,3]};
async function spieler(w){if(w=='don')return kampf.don();if(LOOK[w])try{const f=LOOK[w][6],n=f?'w0':'p1';A[n]||=await X.glb(n+'.glb');const p=person(n,f);p.frau=!!f;Object.assign(p,{v:0,pause:9e9,tempo:1.2,flucht:0,hp:100,wer:w,ruhe:1e9,x:ich.x,z:ich.z,h:0,mission:true});leute.push(p);eigene.push(p);await Promise.race([X.zieh(p,LOOK[w]),warte(5)]);return p}catch(e){console.error('Kostüm',e)}const n=A['p'+MODELL[w]]?MODELL[w]:null;let m=n;if(!m){m=MODELL[w];try{A['p'+m]=await X.glb('p'+m+'.glb')}catch{m=[6,5,2,4][m%4]}}const p=person('p'+m,FR[m]);p.frau=!!FR[m];Object.assign(p,{v:0,pause:9e9,tempo:1.2,flucht:0,hp:100,wer:w,ruhe:1e9,x:ich.x,z:ich.z,h:0,mission:true});leute.push(p);eigene.push(p);return p}
const zueinander=()=>{if(!G||!Z)return;G.h=atan2(Z.x-G.x,Z.z-G.z);Z.h=G.h+PI};
// Partner vor die Hauptfigur stellen, wo Platz ist
function gegenueber(p,q,d=1.5){for(const w of[0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,PI])for(const l of[d,d+.4]){const x=p.x+sin(p.h+w)*l,z=p.z+cos(p.h+w)*l;if(ruhe(x,z)&&was(x,z)!=1){q.x=x;q.z=z;return}}q.x=p.x+sin(p.h)*d;q.z=p.z+cos(p.h)*d}
function kameraSeite(){if(!G||!Z)return;const h=atan2(Z.x-G.x,Z.z-G.z),f=s=>{let n=0;for(const d of[1,2,3])if(was(G.x+sin(h+s*.9)*d,G.z+cos(h+s*.9)*d)!=1)n++;return n};seite=f(1)>=f(-1)?1:-1}
const wo=new Map,p0=new Map;
async function buehne(q,geber){{const d=kampf.don();if(d.g&&!wo.has(d))p0.set(d,[d.x,d.z])}if(q.ort||q.hier||q.bei){B.classList.add('dunkel');await warte(.35);for(const p of cast)p.film=false;for(const p of eigene)X.raeum(p);eigene=[];for(const a of wagen)X.autoWeg(a);wagen=[];cast=[];G=Z=null}
 if(q.ort){ich.x=q.ort[0];ich.z=q.ort[1];const p=q.platz?frei1(...q.ort):frei1(...X.wohin(...q.ort));ich.x=p[0];ich.z=p[1];await X.kach.warte([{x:p[0],z:p[1]}],120);if(!q.platz){const r=frei1(...X.wohin(...q.ort));ich.x=r[0];ich.z=r[1]}}
 const e=welt.strasseBei(ich.x,ich.z,4,4,false);if(q.ort)ich.h=q.platz?PI*.98:q.entlang&&e?atan2(e.q.p[e.i+1][0]-e.q.p[e.i][0],e.q.p[e.i+1][1]-e.q.p[e.i][1]):e?atan2(e.x-ich.x,e.z-ich.z):0;
 if(q.bei=='don'){const d=kampf.don();ich.x=d.x+1.5;ich.z=d.z+1;await X.kach.warte([{x:d.x,z:d.z}],120);cast=[d];G=d;gegenueber(d,ich);Z=ich}
 if(geber){cast=[geber];G=geber;gegenueber(geber,ich);Z=ich}
 if(q.cast){for(const w of q.cast)cast.push(await spieler(w));const o={x:ich.x,z:ich.z,h:ich.h};G=cast[0];if(q.ich){Z=ich;ich.h=o.h;gegenueber(ich,G,1.6);cast.slice(1).forEach((p,i)=>{const b=ich.h+(i?-.75:.75);let r=null;for(const l of[1.8,2.2,1.4]){const x=ich.x+sin(b)*l,z=ich.z+cos(b)*l;if(ruhe(x,z)){r=[x,z];break}}[p.x,p.z]=r||[G.x+.9,G.z+(i?-.6:.6)];p.h=atan2(ich.x-p.x,ich.z-p.z)})}else{G.x=o.x;G.z=o.z;G.h=o.h+PI/2;Z=cast[1];gegenueber(G,Z,1.35)}}
 if(q.auto&&e){const h=atan2(e.q.p[e.i+1][0]-e.q.p[e.i][0],e.q.p[e.i+1][1]-e.q.p[e.i][1]),a=X.auto(q.auto[0],e.x+(ich.x-e.x)*.12,e.z+(ich.z-e.z)*.12,h,q.auto[1]);a.einsatz='film';wagen.push(a)}
 for(const p of cast){if(!eigene.includes(p)&&!wo.has(p))wo.set(p,p0.get(p)||[p.x,p.z]);p.film=true;p.v=0;p.flucht=0;p.hw=null;extra(p,null)}ich.v=0;zueinander();kameraSeite();ich.film=!q.solo&&(q.ich||geber||q.bei||q.leer)?1:0;B.classList.remove('dunkel')}
const kopf=p=>[p.x,(p.b??stufe(p.x,p.z))+(p.frau||p==ich&&X.st.figur==2?1.6:1.68)*(p.g.scale?.y||1),p.z];
// Kamera nie in eine Wand stellen
let dreh=0,enge=1;const enger=(x,z)=>was(x,z)==1;
function sicherSetzen(zx,zy,zz,x,y,z){if(dreh){const a=x-zx,b=z-zz;x=zx+a*cos(dreh)+b*sin(dreh);z=zz-a*sin(dreh)+b*cos(dreh)}let u=1;const l=hypot(x-zx,z-zz);for(let d=.5;d<l;d+=.3)if(zy+(y-zy)*d/l<13&&was(zx+(x-zx)*d/l,zz+(z-zz)*d/l)==1){u=max(.25,(d-.45)/l);break}enge=u;if(l*u<.62)u=min(1,.62/l);kp.set(zx+(x-zx)*u,zy+(y-zy)*u,zz+(z-zz)*u);kp.y=max(kp.y,stufe(kp.x,kp.z)+.22);kz.set(zx,zy,zz)}
const KAM={nah(u,s,o){const[x,y,z]=kopf(s),h=s.h+seite*.36,d=1.18-.14*u;sicherSetzen(x,y-.03,z,x+sin(h)*d,y+.02,z+cos(h)*d);return 33},
 schulter(u,s,o){const[x,y,z]=kopf(s),[a,b,c]=kopf(o),h=atan2(x-a,z-c);sicherSetzen(x,y-.05,z,a-sin(h)*(.78-.1*u)-cos(h)*.46*seite,b+.12,c-cos(h)*(.78-.1*u)+sin(h)*.46*seite);return 38},
 tief(u,s,o){const[x,y,z]=kopf(s),h=s.h+seite*(.5-.2*u);sicherSetzen(x,y-.22,z,x+sin(h)*1.75,y-.95,z+cos(h)*1.75);return 44},
 total(u,s,o){const x=(s.x+o.x)/2,z=(s.z+o.z)/2,h=s.h+PI/2*seite+(.5-u)*.5,y=stufe(x,z);sicherSetzen(x,y+1.12,z,x+sin(h)*4.1,y+1.5+.5*u,z+cos(h)*4.1);return 42},
 kran(u,s,o){const x=(s.x+o.x)/2,z=(s.z+o.z)/2,w=weich(u),h=s.h+PI/2*seite+.9-w*.8,y=stufe(x,z),d=17-w*11.5;sicherSetzen(x,y+1.3,z,x+sin(h)*d,y+10.5-w*8.3,z+cos(h)*d);return 50},
 held(u,s,o){return KAM.nah(u,ich,s)},zweite(u,s,o){return KAM.nah(u,o,s)},
 heldtief(u){const y=stufe(ich.x,ich.z),h=ich.h+.55-u*.5,d=3.4-.5*u;sicherSetzen(ich.x,y+1.5,ich.z,ich.x+sin(h)*d,y+.35,ich.z+cos(h)*d);return 48},
 flug(u){const w=weich(u),h=ich.h+.6,y=stufe(ich.x,ich.z),d=46-w*36;sicherSetzen(ich.x,y+1.6,ich.z,ich.x+sin(h)*d,y+24-w*20.5,ich.z+cos(h)*d);return 50},
 geh(u){const y=stufe(ich.x,ich.z),h=ich.h+.35;sicherSetzen(ich.x,y+1.05,ich.z,ich.x+sin(h)*3.6,y+.6,ich.z+cos(h)*3.6);return 46},
 gehnah(u){return KAM.nah(u,ich,ich)}};
const warte=t=>new Promise(r=>setTimeout(r,t*1000));
async function ton2(){try{const k=ton.kontext();if(!k)return;const b=await X.holen('szene.mp3');const q=await new Promise((r,f)=>k.c.decodeAudioData(b,r,f));if(!an)return;const s=k.c.createBufferSource(),g=k.c.createGain();s.buffer=q;s.loop=true;g.gain.value=0;g.gain.linearRampToValueAtTime(.3,k.c.currentTime+1.5);s.connect(g).connect(k.m);s.start();musik={s,g,c:k.c}}catch(e){}}
// ---------- Ablauf: Schritte nacheinander, Tippen springt weiter
async function spiele(name,o={}){const L=SZENEN[name];if(!L||an)return;an=true;abbruch=false;const vorher=[ich.x,ich.z,ich.h],sicht=ich.g.visible;let versetzt=false;document.body.classList.add('imfilm');B.hidden=false;B.classList.add('dunkel');U.textContent='';TI.className='';X.beginn();const lad=holen();for(const q of L)for(const b of[q.a,q.b])if(b)ladeB(b).catch(()=>{});await warte(.4);await Promise.race([lad,warte(6)]);ton2();
 try{if(o.titel)await karte(o.titel);let erst=true;for(const q of L){if(abbruch)break;if(q.ort||q.hier||q.bei){versetzt=versetzt||!!(q.ort||q.bei);await buehne(q);erst=false;continue}if(erst){await buehne({},o.geber);erst=false}
  if(q.titel){await karte(q.titel);continue}await new Promise(fertig=>{const z=q.s&&FILM[q.s[0]]?.[q.s[1]],w=q.s?.[0],sp=q.brief||w=='polizei'?null:cast.find(p=>p.wer==w||w=='don'&&p==kampf.don())||G;let oo=null;if(z){oo=ton.stimme(daten&&daten.slice(z[1],z[1]+z[2]));U.innerHTML='';const b=document.createElement('b');b.textContent=NAME[w];U.append(b,': '+z[0])}else U.textContent='';if(sp&&oo)X.redet({p:sp,z,o:oo,t:0,ende:z[3]+.2,film:true});for(const p of cast)extra(p,p==sp&&q.a&&A[q.a]?q.a:p==Z&&q.b?q.b:null);if(q.tanz)extra(ich,A.jubel?'jubel':null);if(q.glocke)ton.glocke(1);if(q.gross){TI.textContent=q.gross;TI.className='gross an';ton.schlag?.()}if(q.blau){blau=8;ton.sirene?.()}
   schritt={q,sp:sp||(q.k=='held'?ich:G)||ich,ot:null,t:0,d:max(q.t||0,z?z[3]+.4:0)||2,ende(){oo?.stopp();X.redet(null);schritt=null;if(q.gross)TI.className='';fertig()}};const s=schritt.sp;schritt.ot=s==Z?G||ich:s==G?Z||ich:Z==ich||!Z?ich:G})}
 }catch(e){console.error('Film',e)}
 if(versetzt||abbruch)B.classList.add('dunkel'),await warte(.3);U.textContent='';TI.className='';if(musik){const m=musik;musik=null;m.g.gain.linearRampToValueAtTime(0,m.c.currentTime+.8);m.s.stop(m.c.currentTime+.9)}for(const p of cast){p.film=false;extra(p,null);if(p.h0!=null)p.h=p.h0}for(const[p,o]of wo)[p.x,p.z]=o;wo.clear();for(const p of eigene)X.raeum(p);eigene=[];for(const a of wagen)X.autoWeg(a);wagen=[];cast=[];G=Z=null;extra(ich,null);ich.film=0;blau=null;
 if(versetzt&&!o.bleib){[ich.x,ich.z,ich.h]=vorher;await X.kach.warte([{x:ich.x,z:ich.z}],120)}ich.v=0;ich.g.visible=sicht||!ich.auto;an=false;schritt=null;document.body.classList.remove('imfilm');X.ende();B.classList.remove('dunkel');B.hidden=true}
async function karte(t){B.classList.add('schwarz');TI.innerHTML='';const s=document.createElement('small');s.textContent=t[0];TI.append(s,t[1]);TI.className='an';ton.schlag?.();for(let i=0;i<28&&!abbruch&&!weiterT;i++)await warte(.1);weiterT=0;TI.className='';await warte(.35);B.classList.remove('schwarz')}
const weiter=()=>{if(schritt)schritt.t>.25&&schritt.ende();else weiterT=1},ueber=()=>{abbruch=true;schritt?.ende()};
B.addEventListener('pointerdown',e=>{if(e.target.id!='fskip')weiter()});$('fskip').onclick=ueber;addEventListener('keydown',e=>{if(!an)return;if(/Space|Enter/.test(e.code)){e.preventDefault();weiter()}if(e.code=='Escape'||e.code=='KeyX')ueber()});let k0=0;
function takt(dt){const p=[...(navigator.getGamepads?.()||[])].find(Boolean),k=p?(p.buttons[0]?.pressed?1:0)|(p.buttons[1]?.pressed?2:0):0;if(k&1&&!(k0&1))weiter();if(k&2&&!(k0&2))ueber();k0=k;
 const s=schritt;if(s){s.t+=dt;const geht=/^geh/.test(s.q.k)||s.q.k=='flug';ich.v+=((geht?1.35:0)-ich.v)*min(1,dt*6);if(ich.v>.05){const n=[ich.x+sin(ich.h)*ich.v*dt,ich.z+cos(ich.h)*ich.v*dt];if(!zu(...n)){ich.x=n[0];ich.z=n[1]}else ich.v=0}const u=klemm(s.t/s.d,0,1);if(!s.k){s.k=s.q.k;const gut=()=>{let m=1;for(const v of[0,.5,1]){(KAM[s.k]||KAM.total)(v,s.sp,s.ot);m=min(m,enge)}return m};let b=0,bw=0;for(const w of s.k=='schulter'?[0]:[0,.5,-.5,1.1,-1.1,1.8,-1.8,2.6,-2.6,PI]){dreh=w;const g=gut();if(g>b+.04){b=g;bw=w}if(b>.96)break}dreh=bw;if(s.k=='schulter'&&b<.9)s.k='total'}const f=(KAM[s.k]||KAM.total)(u,s.sp,s.ot);cam.position.copy(kp);cam.up.set(0,1,0);cam.lookAt(kz);const fz=innerWidth<X.VH()?f*1.5:f;if(abs(cam.fov-fz)>.05){cam.fov=fz;cam.updateProjectionMatrix()}if(cam.near!=.12){cam.near=.12;cam.updateProjectionMatrix()}if(s.t>=s.d)s.ende()}
 bewege(ich,ich.v,dt);ich.b=stufe(ich.x,ich.z);ich.g.visible=!!ich.film;ich.g.position.set(ich.x,ich.b,ich.z);ich.g.rotation.set(0,ich.h,0);reden(ich,dt);if(blau!=null&&(blau-=dt)>0)kampf.blitzLicht(cam.position.x+sin(blau*9)*6,3,cam.position.z+cos(blau*7)*6,blau*3%1<.5?0x2050ff:0x2050ff)}
// Darsteller stehen da, wo der Film sie braucht
function figur(p,dt){bewege(p,0,dt);reden(p,dt);p.b=stufe(p.x,p.z);p.g.visible=!schritt?.q.allein;p.g.position.set(p.x,p.b,p.z);p.g.rotation.set(0,p.h,0)}
// Fremde aus dem Bild halten
function nach(){const c=cam.position;for(const p of leute)if(!p.film&&(hypot(p.x-c.x,p.z-c.z)<3.5||G&&hypot(p.x-G.x,p.z-G.z)<3||hypot(p.x-ich.x,p.z-ich.z)<3))p.g.visible=false;for(const a of autos)if(!wagen.includes(a)&&(hypot(a.x-c.x,a.z-c.z)<5||G&&hypot(a.x-G.x,a.z-G.z)<3.4||hypot(a.x-ich.x,a.z-ich.z)<3.4))a.g.visible=false}
return{get fokus(){return cam.position.distanceTo(kz)},spiele,takt,figur,nach,holen,get an(){return an},_:{SZENEN,KAM,get schritt(){return schritt},weiter,ueber}}}
