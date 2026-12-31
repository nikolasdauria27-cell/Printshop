// Mod-Menü für den Besitzer: nur auf dem Gerät, auf dem der Code eingegeben wurde
const $=i=>document.getElementById(i),{sin,cos,hypot}=Math;
const spur=t=>{let h=2166136261;for(const c of'oetting#'+t)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;for(let i=0;i<4000;i++)h=Math.imul(h^(h>>>13),1274126177)>>>0;return h};
export function baueAdmin(X){const{st,ich,innen,kampf,geld,meld,TYP,auto,autos,autoFrei,tuning,sichern,ton,FARB,sprungZu,orte,missionen,rausch,wetter,extras}=X;let voll=false,farbe=0;
const zeig=()=>{$('bmod').hidden=!st.admin;$('modz').hidden=!st.admin;$('modein').hidden=!!st.admin};
$('modok').onclick=()=>{const e=$('modcode');if(spur(e.value.trim())===SOLL){st.admin=1;sichern();zeig();ton.kling();$('modtext').textContent='Freigeschaltet. Den Knopf findest du oben rechts im Spiel.'}else{ton.klick?.();$('modtext').textContent='Der Code stimmt nicht.'}e.value=''};
$('modweg').onclick=()=>{st.admin=0;st.gott=0;sichern();zeig();$('modtext').textContent='Mod-Menü ist wieder aus.'};
const ok=f=>()=>{f();ton.klick?.();innen.mal?.()};
// Fahrzeug vor die Füße stellen
function hol(typ){innen.zu();const a0=ich.auto;const h0=a0?a0.h:ich.h;for(const d of[5,6.5,8,10,4])for(const w of[0,.5,-.5,1.1,-1.1,1.7,-1.7,2.6,-2.6,3.14]){const h=h0+w,x=ich.x+sin(h)*d,z=ich.z+cos(h)*d,hh=h0+(TYP[typ].moto?0:1.2);if(autos.some(o=>hypot(o.x-x,o.z-z)<4))continue;const probe={t:TYP[typ],x,z,h:hh};if(!autoFrei(probe,x,z,hh))continue;const a=auto(typ,x,z,hh,farbe||undefined);a.meins=true;a.b=ich.auto?ich.auto.b:ich.b||0;if(voll)tuning.anwenden(a,TYP[typ].moto?{m:3,au:3,b:2,g:2,n:2,ne:1}:{m:3,au:3,b:2,g:2,n:2,su:3,r:3,rf:1,sp:2,fs:1,hs:1,sw:1,tf:2,ne:1});meld(TYP[typ].n,'Steht bereit');ton.kling();return}meld('Hier ist kein Platz','Geh auf eine freie Fläche')}
function auf(){if(!st.admin||innen.da||kampf.aus())return;const L=(m)=>Object.keys(TYP).filter(k=>!!TYP[k].moto==m).map(k=>({t:TYP[k].n,u:TYP[k].art,f:()=>hol(k)}));
 const ein=[{t:'Voll getunt holen',u:voll?'An':'Aus',an:voll,f:ok(()=>voll=!voll)},{t:'Farbe wechseln',u:'Lack '+(farbe+1)+' von '+FARB.length,farbe:FARB[farbe],f:ok(()=>farbe=(farbe+1)%FARB.length)}];
 innen.tafel({titel:'Mod-Menü',fertig:'Zu',tabs:[
 {n:'Geld',z:()=>[1000,10000,100000,1000000].map(n=>({t:'+ '+n.toLocaleString('de-DE')+' €',f:ok(()=>{geld(n,'Mod-Menü');sichern()})}))},
 {n:'Autos',z:()=>[...ein,...L(false)]},{n:'Motorräder',z:()=>[...ein,...L(true)]},
 {n:'Ich',z:()=>[{t:'Unverwundbar',u:st.gott?'An':'Aus',an:!!st.gott,f:ok(()=>{st.gott=st.gott?0:1;sichern()})},{t:'Volle Gesundheit',f:ok(()=>kampf.heile(100))},{t:'Polizei weg',f:ok(()=>kampf.ruhe())},{t:'5 Sterne',f:ok(()=>kampf.stern(5))},{t:'Wieder nüchtern',f:ok(()=>rausch().aus())},{t:'Tank und NOS voll',f:ok(()=>{const a=ich.auto;if(a){a.sprit=100;a.nos=1;if(a.tank!=null)a.tank=1}})}]},
 {n:'Reisen',z:()=>[...(missionen().naechste()?[{t:'Zum nächsten Story-Punkt',f:()=>{innen.zu();const n=missionen().naechste();sprungZu(n.x+2,n.z+2)}}]:[]),...orte.slice(0,34).map(o=>({t:o[0],f:()=>{innen.zu();sprungZu(o[1]+6,o[2]+6)}}))]},
 {n:'Wetter',z:()=>[['Echtes Wetter',null],['Sonne',{art:'klar',wolken:.1,t:22}],['Regen',{art:'regen',regen:.7,wolken:1,nass:1,t:9}],['Gewitter',{art:'gewitter',regen:1,wolken:1,nass:1,blitz:1,t:16}],['Schnee',{art:'schnee',schneit:.8,wolken:.9,liegt:1,t:-3}],['Nebel',{art:'nebel',nebel:1,wolken:.9,t:4}]].map(([n,o])=>({t:n,f:ok(()=>wetter.setz(o))}))}]})}
$('bmod').onclick=auf;zeig();return{auf,hol,zeig}}
const SOLL=1692259277;
