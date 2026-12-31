// Rausch: jede Droge wirkt anders, auf Bild, Gang, Gesicht und Fahren. Alles hat seinen Preis.
import * as T from 'three';import {zeigZustand} from './gesicht.js';
const{sin,cos,abs,min,max,PI,random:rnd}=Math,glatt=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
export const STOFF=['alk','gras','koks','pille','pilz'],NAME={alk:'Alkohol',gras:'Gras',koks:'Koks',pille:'Pillen',pilz:'Pilze'};
const HALB={alk:210,gras:200,koks:80,pille:170,pilz:200}; // Sekunden, bis eine Einheit abgebaut ist
export function baueRausch(X){const{ich,cam,ton,meld,kampf,st}=X;const R={alk:0,gras:0,koks:0,pille:0,pilz:0},W={alk:0,gras:0,koks:0,pille:0,pilz:0};let uhr=0,kater=0,puls=0,lachT=9,gangJetzt=null,warn=0,hungerG=0;
const text={alk:['Angeheitert','Dir ist warm und leicht schwindlig'],gras:['Tiefenentspannt','Alles ist ein bisschen langsamer und lustiger'],koks:['Hellwach','Du rennst schneller, dein Herz rast'],pille:['Euphorisch','Die Farben leuchten, die Musik ist überall'],pilz:['Es geht los …','Die Häuser atmen']};
function nimm(k,n=.5){if(!(k in R))return;const vor=R[k];R[k]=min(2.4,R[k]+n);if(vor<.15)meld(...text[k]);const S=STOFF.reduce((s,q)=>s+R[q],0);if(S>2.9||R.alk>2.1){for(const q of STOFF)R[q]=0;kater=60;meld('Kollabiert','Das war viel zu viel. Der Notarzt kommt');kampf.umkippen()}else if(S>2){meld('Vorsicht!','Noch mehr und du kippst um')}}
function takt(dt){uhr+=dt;for(const k of STOFF){const v=R[k];R[k]=max(0,v-dt/HALB[k]);W[k]+=(R[k]-W[k])*min(1,dt*(R[k]>W[k]?.35:1));if(v>0&&R[k]==0&&k=='koks'){kater=45;meld('Der Absturz','Koks lässt nach, du bist müde und leer')}}kater=max(0,kater-dt);
 // Gang und Gesicht
 const g=W.alk>.4||W.pilz>.55?'besoffen':W.gras>.25?'cooler_gang':null;if(g!=gangJetzt){gangJetzt=g;X.gangArt(ich,g)}
 // Herzklopfen bei Koks, Kichern beim Kiffen, Torkeln bei Alkohol
 if(W.koks>.3&&(puls-=dt)<=0){puls=.46-.08*min(1,W.koks);ton.herz?.(min(1,W.koks))}if(W.gras>.5&&!ich.auto&&(lachT-=dt)<=0){lachT=24+rnd()*22;if(ich.v<.3&&!X.belegt())X.emote('lachen',3.6)}
 if(W.alk>1&&!ich.auto&&ich.v>1&&rnd()<dt*.10)ich.torkel={t:0,s:rnd()<.5?1:-1};if(ich.torkel){const t=ich.torkel;t.t+=dt;ich.h+=t.s*sin(t.t*PI/1.1)*dt*1.4;if(t.t>1.1)ich.torkel=null}
 if(W.koks>1.1&&(warn-=dt)<=0){warn=6;kampf.schaden?.(3)}
 ich.rauschK=STOFF.some(k=>W[k]>.05)?STOFF.map(k=>Math.round(min(1,W[k])*100)/100):0}
// Lider und Kopf: bekifft halb zu, auf Koks weit offen
function gesicht(p,r){if(r||p.zuAn){p.zuAn=!!r;zeigZustand(p.kopfZ,r?{alk:r[0],gras:r[1],koks:r[2],pille:r[3],pilz:r[4]}:null,uhr)}if(!p.lid){p.lid=[];p.g.traverse(o=>{if(/EyeBlinkTop|EyeBlinkBottom/.test(o.name))p.lid.push([o,o.position.x,/Bottom/.test(o.name)])})}const zu=r?min(.8,r[1]*.48+r[0]*.45+r[4]*.2)-min(.5,r[2]*.5+r[3]*.3):0;if(!zu&&!p.lidZu)return;p.lidZu=zu;for(const[o,x,u]of p.lid)o.position.x=x-(u?-.18:.95)*zu*X.LID}
const faktor=()=>({rennen:1+.28*min(1,W.koks)+.1*min(1,W.pille)-.22*min(1,W.gras)-.25*min(1,W.alk*.7)-(kater>0?.2:0),
 lenk:W.alk>.25||W.pilz>.3?(sin(uhr*1.7)*.5+sin(uhr*.9+1)*.5)*(max(0,W.alk-.25)*.42+W.pilz*.25):0,traege:1+W.gras*.7+W.alk*.6,zeit:1-.14*min(1,W.gras)-.08*min(1,W.pilz)+.05*min(1,W.koks)});
// Werte fürs Bild
const bild=()=>({alk:min(1.2,W.alk),gras:min(1,W.gras),koks:min(1,W.koks),pille:min(1,W.pille),pilz:min(1,W.pilz),kater:min(1,kater/20),t:uhr});
function kamera(dt){const a=W.alk,m=W.pilz,k=W.koks;if(a>.1){cam.rotateZ((sin(uhr*1.1)*.06+sin(uhr*.63)*.04)*min(1.2,a));cam.rotateX(sin(uhr*.8+1)*.025*a)}if(m>.05)cam.rotateZ(sin(uhr*.4)*.05*m);if(k>.2){cam.rotateX((rnd()-.5)*.003*k);cam.rotateY((rnd()-.5)*.003*k)}}
return{R,W,nimm,takt,gesicht,faktor,bild,kamera,get kater(){return kater},promille:()=>Math.round(W.alk*1.45*100)/100,drogen:()=>STOFF.slice(1).filter(k=>W[k]>.12),aus(){for(const k of STOFF)R[k]=W[k]=0;kater=0}}}
