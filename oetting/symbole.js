// Kartensymbole mit Legende: man sieht auf einen Blick, was wo ist, und tippt sich die Route dorthin
const PI2=Math.PI*2,{hypot,min,max}=Math;
export const ORTE={tanke:['Tankstelle','#e23b3b'],tuning:['Tuning-Werkstatt','#f28a1a'],barber:['Barbershop','#2f7de0'],mode:['Kleidung','#d64a9a'],shisha:['Shisha-Bar','#9a4fe0'],bank:['Bank','#2f9a5a'],dult:['Dult','#e0567a'],heim:['Wohnung','#3a8fb0'],auftrag:['Auftrag','#7a5cf0'],don:['Don Alessandro, Waffen','#2a2320'],brezn:['Brezn-Express','#d99a1a'],sehen:['Sehenswürdigkeit','#5a7a70'],spieler:['Mitspieler','#19b5d8']};
const G={tanke(c){c.fillRect(-5.5,-6,7,12.5);c.clearRect;c.beginPath();c.lineWidth=1.7;c.moveTo(1.5,1);c.lineTo(4,1);c.lineTo(4,5);c.quadraticCurveTo(6.6,6,6.4,3);c.lineTo(6.2,-3);c.lineTo(3.8,-5.4);c.stroke();return[[-4,-4.4,4,3.6]]},
tuning(c){c.save();c.rotate(-.78);c.fillRect(-1.6,-3,3.2,10);c.beginPath();c.arc(0,-4.4,4.2,0,PI2);c.fill();c.restore();return[]},
barber(c){c.lineWidth=1.7;c.beginPath();c.arc(-3,4.6,2.1,0,PI2);c.moveTo(5.1,4.6);c.arc(3,4.6,2.1,0,PI2);c.moveTo(-1.8,2.8);c.lineTo(3.6,-6.5);c.moveTo(1.8,2.8);c.lineTo(-3.6,-6.5);c.stroke()},
mode(c){c.beginPath();for(const[i,[x,y]]of[[-2.4,-5.5],[2.4,-5.5],[7,-2.4],[5,.8],[3.6,0],[3.6,6],[-3.6,6],[-3.6,0],[-5,.8],[-7,-2.4]].entries())c[i?'lineTo':'moveTo'](x,y);c.fill()},
shisha(c){c.fillRect(-.9,-4,1.8,6);c.beginPath();c.ellipse(0,4,3.6,3,0,0,PI2);c.fill();c.fillRect(-2.4,-6.4,4.8,2.2);c.lineWidth=1.4;c.beginPath();c.moveTo(1,-1);c.bezierCurveTo(7,-2,3,4,7,2.6);c.stroke()},
bank(c){c.beginPath();c.moveTo(-6.5,-2.2);c.lineTo(0,-6.6);c.lineTo(6.5,-2.2);c.fill();for(const x of[-5,-1.1,2.8])c.fillRect(x,-1.2,2.2,5);c.fillRect(-6.3,4.4,12.6,2)},
dult(c){c.lineWidth=1.5;c.beginPath();c.arc(0,-1,5.4,0,PI2);for(let i=0;i<4;i++){const a=i*.785;c.moveTo(Math.cos(a)*5.4,-1+Math.sin(a)*5.4);c.lineTo(-Math.cos(a)*5.4,-1-Math.sin(a)*5.4)}c.moveTo(0,-1);c.lineTo(-4,7);c.moveTo(0,-1);c.lineTo(4,7);c.stroke()},
heim(c){c.beginPath();c.moveTo(-7,.2);c.lineTo(0,-6.6);c.lineTo(7,.2);c.fill();c.fillRect(-4.8,0,9.6,6.4);return[[-1.3,2,2.6,4.4]]},
auftrag(c){c.fillRect(-1.4,-6.6,2.8,8);c.beginPath();c.arc(0,4.7,1.8,0,PI2);c.fill()},
don(c){c.fillRect(-6.5,-4,12,3.4);c.beginPath();c.moveTo(-6,-1);c.lineTo(-2,-1);c.lineTo(-3.2,6);c.lineTo(-7,6);c.fill();c.lineWidth=1.2;c.beginPath();c.arc(-.4,.4,2,0,PI2);c.stroke()},
brezn(c){c.lineWidth=2;c.beginPath();c.moveTo(-3.4,4.6);c.bezierCurveTo(2,1.5,7.6,-5.5,2.6,-5.5);c.bezierCurveTo(.6,-5.5,0,-3.4,0,-3);c.bezierCurveTo(0,-3.4,-.6,-5.5,-2.6,-5.5);c.bezierCurveTo(-7.6,-5.5,-2,1.5,3.4,4.6);c.stroke()},
sehen(c){c.fillRect(-1.6,-1.5,8,8);c.fillRect(-6,-2.5,4.4,9);c.beginPath();c.moveTo(-6.6,-2.5);c.lineTo(-3.8,-7.4);c.lineTo(-1,-2.5);c.fill()},
spieler(c){c.beginPath();c.arc(0,-2.6,3,0,PI2);c.fill();c.beginPath();c.arc(0,6.4,5.2,Math.PI,0);c.fill()}};
const lager=new Map;
export function icon(art,r=26){const k=art+r;if(lager.has(k))return lager.get(k);const c=document.createElement('canvas');c.width=c.height=r*2;const x=c.getContext('2d');x.translate(r,r);x.beginPath();x.arc(0,0,r-2,0,PI2);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(0,0,r-2-r*.1,0,PI2);x.fillStyle=ORTE[art][1];x.fill();x.scale(r/12,r/12);x.fillStyle=x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';const L=G[art](x);if(L)for(const q of L){x.fillStyle=ORTE[art][1];x.fillRect(...q)}lager.set(k,c);return c}
export function baueSymbole({innen,missionen,kampf,netz,laden1,orte,spiel,ich,zeigAuf,NETZ,dultP}){
const $=i=>document.getElementById(i),aus=new Set;
const punkte=()=>{const L=[];for(const t of NETZ.ts)L.push(['tanke','Tankstelle',t[0],t[1]]);for(const t of innen.TUER)if(t.art!='tanke'&&t.art!='zelt'&&!/^garage/.test(t.art))L.push([t.art.replace(/\d$/,''),t.n,t.x,t.z]);L.push(['dult','Altöttinger Dult',...dultP]);const m=missionen();if(!m.aktiv){for(const[n,x,z]of m.orte())L.push(['auftrag',n,x,z]);if(!spiel.auf)L.push(['brezn','Brezn-Express',...laden1])}const D=kampf().don();L.push(['don','Don Alessandro',D.x,D.z]);orte.forEach((o,i)=>L.push(['sehen',o[0],o[1],o[2],spiel.gef.has(i)]));return L};
const RANG=['sehen','brezn','bank','heim','dult','mode','barber','shisha','tuning','tanke','auftrag','don'];
let L=[],alt=0;const liste=()=>{const t=performance.now();if(t-alt>700){alt=t;L=punkte().sort((a,b)=>RANG.indexOf(a[0])-RANG.indexOf(b[0]))}return L};
// pu rechnet Welt in Bildpunkte um; s = Bildpunkte je Meter, d = Pixeldichte
function male(c,pu,s,d,w,h,text){const T=[],gr=s/d;for(const[a,n,x,z,ge]of liste()){if(aus.has(a))continue;if(a=='sehen'&&gr<.3)continue;const[u,v]=pu(x,z);if(u<-30||v<-30||u>w+30||v>h+30)continue;const r=(a=='sehen'?9:gr<.25?11:14)*d;c.globalAlpha=a=='sehen'&&ge?.75:1;c.drawImage(icon(a),u-r,v-r,r*2,r*2);c.globalAlpha=1;const immer=a=='auftrag'||a=='don'||a=='tuning';if(gr>(immer?.35:a=='sehen'?1:.7))T.push([n,u,v+r+12*d,a])}
 // Namen nur dort, wo sie sich nicht überdecken; Wichtiges zuerst
 const be=[];c.textAlign='center';c.font=`700 ${13.5*d}px "Sofia Sans Semi Condensed",sans-serif`;for(const[n,u,v,a]of T.reverse()){const b=c.measureText(n).width/2+4*d;if(be.some(q=>Math.abs(q[0]-u)<q[2]+b&&Math.abs(q[1]-v)<16*d))continue;be.push([u,v,b]);text(n,u,v,a=='auftrag'?'#cfc0ff':a=='don'?'#e8b04a':a=='sehen'?'#cfe0d8':'#fff')}}
function mini(c,m,r){for(const[a,,x,z]of liste()){if(a=='sehen')continue;const[u,v]=m(x,z);const i=u>-r&&v>-r&&u<264+r&&v<264+r;if(!i)continue;c.drawImage(icon(a),u-r,v-r,r*2,r*2)}}
// Nächstes Symbol unter dem Finger
const treffer=(x,z,m)=>{let b=null;for(const p of liste()){if(aus.has(p[0]))continue;const d=hypot(p[2]-x,p[3]-z);if(d<m&&(!b||d<b[0]))b=[d,p]}return b?.[1]};
function legende(){const e=$('legl');e.textContent='';const q=liste();for(const a of Object.keys(ORTE)){let N=q.filter(p=>p[0]==a);if(a=='spieler')N=netz().liste().filter(p=>p.da).map(p=>['spieler',p.n,p.x,p.z]);if(!N.length)continue;N.sort((p,q)=>hypot(p[2]-ich.x,p[3]-ich.z)-hypot(q[2]-ich.x,q[3]-ich.z));const b=document.createElement('button'),n=N[0],m=hypot(n[2]-ich.x,n[3]-ich.z);const i=document.createElement('img');i.src=icon(a).toDataURL();i.alt='';const s=document.createElement('span');s.textContent=ORTE[a][0];const k=document.createElement('small');k.textContent=(a=='sehen'?'':n[1]==ORTE[a][0]?'':n[1]+', ')+(m>950?(m/1000).toFixed(1).replace('.',',')+' km':Math.round(m/10)*10+' m');s.append(k);b.append(i,s);b.onclick=()=>zeigAuf(n);e.append(b)}}
$('legk').onclick=()=>{const z=$('legende').classList.toggle('zu');$('legk').textContent=z?'Legende':'Legende zuklappen'};
return{male,mini,treffer,legende,liste}}
