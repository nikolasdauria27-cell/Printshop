// Motorklang, live berechnet: jede Zündung schickt einen Druckstoß durch Krümmer, Rohr und Schalldämpfer
const ART={
 // z: Zündzeitpunkte im Arbeitsspiel, a: Stärke, r: Rohrlänge in Metern je Bank, d: Dämpfer (Hz ohne/mit Gas), m: Mechanik, n: Rauschen, l: Lautstärke, t: Turbo, k: Knallen beim Gaswegnehmen
 sport:{z:[0,.125,.25,.375,.5,.625,.75,.875],a:[1,.74,.9,.62,.96,.7,.84,.66],b:[0,1,1,0,1,0,0,1],r:[2.3,2.75],d:[900,5200],m:.10,n:.34,l:1.1,t:0,k:.8,h:1},
 hatch:{z:[0,.25,.5,.75],a:[1,.92,.97,.9],b:[0,0,0,0],r:[2.0,.7],d:[620,3400],m:.16,n:.28,l:.92,t:.5,k:.25,h:1},
 limo:{z:[0,.1667,.3333,.5,.6667,.8333],a:[1,.95,.98,.93,.99,.94],b:[0,0,0,0,0,0],r:[2.9,.9],d:[520,2900],m:.08,n:.22,l:.86,t:.25,k:.15,h:1},
 kombi:{z:[0,.25,.5,.75],a:[1,.86,.95,.88],b:[0,0,0,0],r:[2.8,.8],d:[460,2100],m:.52,n:.24,l:.9,t:.8,k:0,h:.74},
 suv:{z:[0,.125,.25,.375,.5,.625,.75,.875],a:[1,.55,.95,.5,.9,.6,1,.52],b:[0,1,0,1,1,0,1,0],r:[3.3,3.9],d:[480,2700],m:.12,n:.26,l:1.05,t:.2,k:.3,h:.86},
 van:{z:[0,.25,.5,.75],a:[1,.8,.93,.84],b:[0,0,0,0],r:[3.4,1],d:[400,1700],m:.8,n:.26,l:.95,t:.9,k:0,h:.66},
 motard:{z:[0],a:[1],b:[0],r:[1.05,.5],d:[1100,5200],m:.26,n:.42,l:1.15,t:0,k:.9,h:1.15},
 sportler:{z:[0,.25,.5,.75],a:[1,.95,.97,.93],b:[0,0,0,0],r:[1.1,.55],d:[900,6800],m:.12,n:.36,l:1.0,t:0,k:.5,h:1.9},
 chopper:{z:[0,.4375],a:[1,.94],b:[0,1],r:[1.7,1.9],d:[700,3300],m:.24,n:.3,l:1.25,t:0,k:.7,h:.62}};
class Kern{constructor(sr,art='hatch'){this.sr=sr;this.ph=0;this.rpm=800;this.last=0;this.L=[new Float32Array(4096),new Float32Array(4096)];this.i=0;this.lp=[0,0];this.d1=this.d2=this.d3=this.hp=this.hx=0;this.tu=0;this.tp=0;this.knall=0;this.kz=0;this.saug1=this.saug2=0;this.m1=this.m2=0;this.alt=0;this.s=22222;this.setze(art,0)}
 setze(art,stufe){this.A=ART[art]||ART.hatch;this.stufe=stufe||0;const n=this.A.z.length;this.jit=new Float32Array(n).fill(1);this.zuletzt=new Float32Array(n)}
 r(){this.s=(this.s*1664525+1013904223)>>>0;return this.s/2147483648-1}
 rechne(o,rz,lz,an){const A=this.A,sr=this.sr,n=A.z.length,H=A.h||1,st=this.stufe;for(let q=0;q<o.length;q++){
   this.rpm+=(rz-this.rpm)*.0016;this.last+=(lz-this.last)*.0022;const rpm=this.rpm*H*(1+.004*this.r()),L=this.last,dp=rpm/120/sr,dreh=Math.min(1,this.rpm/6800);this.ph+=dp;if(this.ph>=1){this.ph-=1}
   const b=[0,0];let mech=0,puls=0;
   for(let i=0;i<n;i++){let x=this.ph-A.z[i];if(x<0)x+=1;if(x<this.zuletzt[i]){this.jit[i]=1+this.r()*(.06+.10*(1-L));this.m1+=(.5+.5*this.r())*A.m*(1.1-.3*dreh)}this.zuletzt[i]=x;
     // Auslass: steiler Anstieg, langes Ausströmen
     const w=.17;if(x<w){const u=x/w,e=(u<.13?u/.13:Math.exp(-(u-.13)*4.4)*(1-u*u*.55)),g=e*A.a[i]*this.jit[i]*(.34+.66*L);b[A.b[i]]+=g*(1+this.r()*A.n*(.45+.7*L));puls+=e}}
   // Nachbrennen im Schubbetrieb
   if(this.alt-L>.0004*1)this.kz=Math.min(1,this.kz+(this.alt-L)*1.6);this.alt=L;this.kz*=.99995;if(A.k&&L<.42&&dreh>.45&&this.kz>.2&&this.r()>.99972-.0002*st-.00008*A.k)this.knall=(.8+.5*this.r())*A.k*(1+st*.25);const kn=this.knall*this.r();this.knall*=.9972;
   let y=0;for(let k=0;k<2;k++){const D=Math.min(4000,Math.max(8,2*A.r[k]/500*sr|0)),z=this.L[k],e=z[(this.i-D)&4095];this.lp[k]+=(e-this.lp[k])*(.30+.25*L);const v=(k==0||A.r[k]>1.4?b[k]:b[0]*.35)-this.lp[k]*(.52+.12*L)+kn*(k?.7:1);z[this.i&4095]=v;y+=v}this.i++;
   // Gleichanteil weg, dann Schalldämpfer: mit Gas offener
   const hp=y-this.hx+.9965*this.hp;this.hx=y;this.hp=hp;const f=(A.d[0]+(A.d[1]-A.d[0])*L*(.35+.65*dreh))*(1+.22*st),c=1-Math.exp(-6.2832*f/sr);this.d1+=(hp-this.d1)*c;this.d2+=(this.d1-this.d2)*c;let a=this.d2*1.25+hp*.13*(1+L);
   // Ansaugen, Ventile, Turbolader
   const ns=this.r();this.saug1+=(ns-this.saug1)*.16;this.saug2+=(this.saug1-this.saug2)*.05;a+=(this.saug1-this.saug2)*(.10+.42*L*dreh)*(.4+.6*Math.min(1,puls))*.55;this.m1*=.985;this.m2+=(this.m1*this.r()-this.m2)*.55;a+=(this.m1*this.r()-this.m2*.6)*.22;
   if(A.t||st>1){const tz=(A.t||0)*.7+st*.25,zb=L*dreh*tz;this.tu+=(zb-this.tu)*(zb>this.tu?.00004:.0002);this.tp+=(3200+6500*this.tu)/sr*6.2832;if(this.tp>6.2832)this.tp-=6.2832;a+=Math.sin(this.tp)*this.tu*.035+ns*Math.max(0,this.tu-zb-.12)*.22}
   const v=a*(1.15+.9*L+.35*dreh)*A.l;o[q]=Math.tanh(v*.72)*.85*an}
 }}
if(typeof AudioWorkletProcessor!='undefined'){class M extends AudioWorkletProcessor{static get parameterDescriptors(){return[{name:'rpm',defaultValue:800,minValue:0,maxValue:9000},{name:'last',defaultValue:0,minValue:0,maxValue:1},{name:'an',defaultValue:0,minValue:0,maxValue:2}]}constructor(){super();this.k=new Kern(sampleRate);this.laut=0;this.port.onmessage=e=>this.k.setze(e.data.art,e.data.stufe)}process(i,o,p){const a=o[0][0],an=p.an[0];this.laut+=(an-this.laut)*.12;if(an<.001&&this.laut<.002){a.fill(0);return true}this.k.rechne(a,p.rpm[0],p.last[0],this.laut);for(let c=1;c<o[0].length;c++)o[0][c].set(a);return true}}registerProcessor('motorwerk',M)}
else globalThis.Kern=Kern;
