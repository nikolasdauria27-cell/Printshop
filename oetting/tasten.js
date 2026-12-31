// Tastatur und Controller mit freier Belegung. Eigene Tasten werden auf die Standardtasten übersetzt.
export const AKTION=[
 ['rennen','Rennen',0,'ShiftLeft'],['springen','Springen',2,'Space'],['einsteigen','Ein- und aussteigen',3,'KeyE'],['angriff','Schlagen, schießen',7,'KeyX'],['zielen','Zielen',6,'KeyG'],['nachladen','Nachladen',1,'KeyR'],['rad','Waffenrad',4,'KeyQ'],['naechste','Nächste Waffe',15,'KeyN'],['kaufen','Laden, Tanken',13,'KeyB'],['klappe','Tür, Haube, Kofferraum',14,'KeyK'],['handy','Handy',12,'KeyT'],['mission','Auftrag annehmen',5,'KeyO'],['interagieren','Mit Freund interagieren',10,'KeyI'],['emotes','Emotes',11,'KeyL'],['inventar','Inventar',17,'KeyU'],
 ['gas','Gas',7,'KeyW'],['bremse','Bremse, rückwärts',6,'KeyS'],['handbremse','Handbremse',5,'Space'],['nos','NOS zünden',0,'ShiftLeft'],['hupe','Hupe',10,'KeyH'],['sicht','Cockpit oder außen',11,'KeyC'],['karte','Karte',8,'KeyM'],['menue','Pause',9,'Escape']];
const FEST=new Set(['nos','gas','bremse','handbremse','menue']);
const PS=['Kreuz','Kreis','Quadrat','Dreieck','L1','R1','L2','R2','Create','Options','L3','R3','Steuerkreuz hoch','Steuerkreuz runter','Steuerkreuz links','Steuerkreuz rechts','PS','Touchpad'],XB=['A','B','X','Y','LB','RB','LT','RT','Ansicht','Menü','L-Stick','R-Stick','Steuerkreuz hoch','Steuerkreuz runter','Steuerkreuz links','Steuerkreuz rechts','Xbox','Teilen'];
export function baueTasten(st,X){const $=i=>document.getElementById(i);const B=st.belegung||={pad:{},key:{}};B.pad||={};B.key||={};
 const pb=id=>B.pad[id]??AKTION.find(a=>a[0]==id)[2],kb=id=>B.key[id]??AKTION.find(a=>a[0]==id)[3];
 let uebers={};const neu=()=>{uebers={};for(const[id,,,d]of AKTION){if(FEST.has(id))continue;const k=B.key[id];if(k&&k!=d){uebers[k]=d;if(!(d in uebers))uebers[d]=null}}};neu();
 const code=c=>c in uebers?uebers[c]:c;
 const pad=()=>[...(navigator.getGamepads?.()||[])].find(q=>q&&q.connected&&q.buttons.length>=10);
 const ps=p=>/054c|playstation|dualsense|dualshock|wireless controller/i.test(p?.id||''),name=n=>(ps(pad())?PS:XB)[n]||'Taste '+(n+1);
 const kn=c=>({Space:'Leertaste',ShiftLeft:'Shift links',ShiftRight:'Shift rechts',Escape:'Esc',ControlLeft:'Strg',Tab:'Tab',Enter:'Enter'}[c]||c.replace(/^Key|^Digit/,'').replace('Arrow','Pfeil '));
 let fang=null,alt=[];
 function liste(){const L=$('belegung');if(!L)return;L.textContent='';const p=pad();$('padinfo').textContent=p?`Verbunden: ${ps(p)?'PlayStation-Controller':'Xbox- oder anderer Controller'}`:'Kein Controller erkannt. Verbinde ihn per Bluetooth und drück eine Taste.';for(const[id,t]of AKTION){const z=document.createElement('div'),a=document.createElement('span');a.textContent=t;z.append(a);for(const art of['pad','key']){const b=document.createElement('button');b.className='kl';b.textContent=fang&&fang.id==id&&fang.art==art?'Drück jetzt …':art=='pad'?name(pb(id)):kn(kb(id));b.disabled=art=='key'&&FEST.has(id);b.onclick=()=>{fang={id,art,t:performance.now()};liste()};z.append(b)}L.append(z)}}
 $('belreset').onclick=()=>{B.pad={};B.key={};neu();fang=null;liste();X.sichern()};
 // true = Taste wurde für die Belegung verbraucht
 const fangTaste=c=>{if(!fang||fang.art!='key')return false;if(c!='Escape'){for(const[id]of AKTION)if(id!=fang.id&&!FEST.has(id)&&kb(id)==c)B.key[id]=kb(fang.id);B.key[fang.id]=c;neu();X.sichern()}fang=null;liste();return true};
 const auto=new Set(['gas','bremse','handbremse']);
 const druck=(p,id)=>p.buttons[pb(id)]?.value||(p.buttons[pb(id)]?.pressed?1:0);
 const vor={};const kante=(p,id)=>{const n=druck(p,id)>.5,k=n&&!vor[id];vor[id]=n;return k};
 // Menüs mit Steuerkreuz und Stick bedienen
 let wieder=0;function menue(oben,dt){const p=pad();if(!p)return;const now=p.buttons.map(b=>b.value>.5||b.pressed);if(fang?.art=='pad'){const i=now.findIndex((n,i)=>n&&!alt[i]);if(i>=0&&performance.now()-fang.t>250){const f=fang.id;for(const[id]of AKTION)if(id!=f&&auto.has(id)==auto.has(f)&&pb(id)==i)B.pad[id]=pb(f);B.pad[f]=i;fang=null;liste();X.sichern()}alt=now;return}
  if(oben){wieder-=dt;const x=Math.abs(p.axes[0])>.55?Math.sign(p.axes[0]):(now[15]?1:0)-(now[14]?1:0),y=Math.abs(p.axes[1])>.55?Math.sign(p.axes[1]):(now[13]?1:0)-(now[12]?1:0);if((x||y)&&wieder<=0){wieder=.2;const L=[...oben.querySelectorAll('button,[data-i],a')].filter(b=>!b.disabled&&b.getClientRects().length&&!b.hidden),f=document.activeElement;if(!L.includes(f))L[0]?.focus?.();else{const r=f.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let b=null,m=1e9;for(const e of L){if(e==f)continue;const q=e.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy,v=dx*x+dy*y,s=Math.abs(dx*y)+Math.abs(dy*x);if(v>4&&v+s*2.2<m){m=v+s*2.2;b=e}}if(b){b.focus();b.scrollIntoView({block:'nearest'})}}}else if(!x&&!y)wieder=0;if(now[0]&&!alt[0]){const f=document.activeElement;if(oben.contains(f))f.click()}if((now[1]&&!alt[1])||(now[9]&&!alt[9]))X.zurueck();for(const[id]of AKTION)vor[id]=druck(p,id)>.5}
  alt=now}
 const ruck=(s,l,d=120)=>{const p=pad();try{p?.vibrationActuator?.playEffect?.('dual-rumble',{duration:d,strongMagnitude:s,weakMagnitude:l})?.catch?.(()=>{})}catch{}};
 addEventListener('gamepadconnected',()=>{liste();X.meld(ps(pad())?'PlayStation-Controller verbunden':'Controller verbunden','Tasten ändern im Pause-Menü')});
 return{code,pad,druck,kante,menue,liste,fangTaste,ruck,name,pb,get faengt(){return!!fang}}}
