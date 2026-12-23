// DISCO NOISE: a record that behaves like a record. All sound and drawing is generated here.
const SIDE=20*60;              // seconds per side
const OUTER=92,INNER=44,LOCK=42,REST=118; // needle radius, in SVG units (disc radius = 96)
const $=i=>document.getElementById(i),TAU=Math.PI*2,REV=1.8,STYLUS=.57 /* angle where the needle touches */;
let sleeves=Object.create(null); // colours chosen by hand: album name -> index in THEMES
const THEME_NAMES=['Mint','Salmon','Mustard','Sky','Lilac','Manila'];
const THEMES=[['#93c7ab','#e8451f','#1a1714'],['#f2a48f','#1f3fbf','#fff'],['#e3b23c','#7a1f3d','#fff'],['#9cc3e6','#f4c430','#1a1714'],['#c3b1e1','#0f6b4f','#fff'],['#d9c7a0','#ee7fb0','#1a1714']];
const hash=s=>{let h=2166136261;for(const c of s.trim().toLowerCase())h=Math.imul(h^c.codePointAt(0),16777619);h^=h>>>15;h=Math.imul(h,0x85ebca6b);return(h^h>>>13)>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// a record = seed -> sleeve, tracks and scratches. Both sides share the sleeve.
function record(name,side){const root=hash(name),seed=side=='B'?hash(name+' / side b'):root,r=rng(seed),theme=THEMES[sleeves[name.toLowerCase()]??root%THEMES.length],scr=[],gaps=[];
  for(let i=0,n=3+r()*4|0;i<n;i++)scr.push({a:r()*TAU,r0:.5+r()*.25,len:.06+r()*.2,skew:(r()-.5)*.35,amp:.35+r()*.65});
  for(let x=.88;x>.52;x-=.07+r()*.08)gaps.push(x);
  return{name,side,seed,theme,scr,gaps}}
function drawBase(c,rec){const g=c.getContext('2d'),S=c.width,R=S*.436,r=rng(rec.seed+1);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);g.translate(S/2,S/2);
  g.fillStyle='rgba(26,23,20,.22)';g.beginPath();g.arc(R*.025,R*.04,R,0,TAU);g.fill();
  g.fillStyle='#141312';g.beginPath();g.arc(0,0,R,0,TAU);g.fill();
  const step=Math.max(1.1,S/900);for(let q=R*.975;q>R*.46;q-=step){const v=r();g.strokeStyle=v>.5?`rgba(255,250,240,${.02+v*.07})`:`rgba(0,0,0,${.2+v*.5})`;g.lineWidth=step*.7;g.beginPath();g.arc(0,0,q,0,TAU);g.stroke()}
  g.strokeStyle='#0a0908';g.lineWidth=R*.012;for(const x of rec.gaps){g.beginPath();g.arc(0,0,R*x,0,TAU);g.stroke()}
  const k=g.createConicGradient(-.9,0,0),L=[[0,0],[.05,.05],[.09,.42],[.115,.12],[.14,.3],[.2,0],[.5,0],[.56,.06],[.59,.36],[.615,.1],[.645,.24],[.71,0],[1,0]];
  for(const[p,a]of L)k.addColorStop(p,`rgba(240,238,228,${a})`);g.fillStyle=k;g.beginPath();g.arc(0,0,R*.985,0,TAU);g.arc(0,0,R*.34,0,TAU,true);g.fill()}
function drawSpin(c,rec,msg){const g=c.getContext('2d'),S=c.width,R=S*.436,r=rng(rec.seed+2),big=S>600;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);g.translate(S/2,S/2);
  g.lineCap='round';for(const s of rec.scr){for(let j=0;j<3;j++){g.strokeStyle=`rgba(244,242,232,${s.amp*(j?.25:.8)})`;g.lineWidth=S*(j?.0012:.0024);const o=j*.012;g.beginPath();const p=(q,a)=>[Math.cos(a)*q*R,Math.sin(a)*q*R];g.moveTo(...p(s.r0,s.a-s.skew/2+o));g.quadraticCurveTo(...p(s.r0+s.len/2,s.a+o),...p(Math.min(.96,s.r0+s.len),s.a+s.skew/2+o));g.stroke()}}
  for(let i=0;i<(big?90:30);i++){const a=r()*TAU,q=R*(.36+r()*.6);g.fillStyle=`rgba(244,242,232,${.2+r()*.5})`;g.fillRect(Math.cos(a)*q,Math.sin(a)*q,S*.0016*(1+r()),S*.0016)}
  if(big){g.fillStyle='#a9a49a';g.font=`${R*.07}px "Reenie Beanie",cursive`;g.textAlign='center';const t=msg||'DN-'+String(hash(rec.name)%1000).padStart(3,'0')+'-'+rec.side+'   cut quietly';let a=-Math.PI/2-t.length*.034;for(const ch of t){g.save();g.rotate(a+Math.PI/2);g.fillText(ch,0,-R*.38);g.restore();a+=.068}}
  const[sl,lb,on]=rec.theme;g.fillStyle=lb;g.beginPath();g.arc(0,0,R*.335,0,TAU);g.fill();
  g.fillStyle=on;g.fillRect(-R*.26,-R*.035,R*.16,R*.012);g.fillRect(R*.1,-R*.035,R*.16,R*.012);
  g.textAlign='center';g.font=`900 ${R*.066}px Anybody,"Arial Black",sans-serif`;g.fillText('DISCO NOISE',0,-R*.14);
  if(big){let f=R*.062;do{g.font=`600 ${f}px "Instrument Sans",sans-serif`;f*=.94}while(g.measureText(rec.name).width>R*.5);g.fillText(rec.name,0,R*.14);g.font=`600 ${R*.04}px "Instrument Sans",sans-serif`;g.fillText('SIDE '+rec.side+'   33⅓',0,R*.21)}
  g.fillStyle=sl;g.beginPath();g.arc(0,0,R*.024,0,TAU);g.fill()}

// ---- sound ----
function click(d,at,sr,amp,r){const f=700+r()*2600,tau=.0004+r()*.0016,n=sr*.014|0,ph=r()*.6,sg=r()<.5?-1:1;for(let i=0;i<n;i++){const t=i/sr,k=(at+i)%d.length;d[k]+=sg*amp*(Math.exp(-t/tau)*Math.cos(TAU*f*t+ph)+.22*Math.exp(-t/.004)*Math.sin(TAU*210*t))}}
const strikes=rec=>rec.scr.map(s=>({t:(((STYLUS-s.a)/TAU%1)+1)%1*REV,amp:s.amp}));
function pcm(kind,rec,sr){const r=rng(rec.seed+9),len=kind=='scr'||kind=='lock'?REV:kind=='dust'?REV*9:7,n=Math.round(len*sr),d=new Float32Array(n);
  if(kind=='scr')for(const s of strikes(rec)){click(d,s.t*sr|0,sr,s.amp*.5,r);click(d,(s.t+.004+r()*.01)*sr|0,sr,s.amp*.16,r)}
  if(kind=='dust')for(let t=0;t<len;t+=-Math.log(1-r())/16)click(d,t*sr|0,sr,.02+.32*Math.pow(r(),7),r);
  if(kind=='lock'){for(const[o,a]of[[.3,.5],[.42,.2]])for(let i=0;i<sr*.09;i++){const t=i/sr;d[(o*sr|0)+i]+=a*Math.sin(TAU*(62-160*t)*t)*Math.exp(-t/.022)+a*.3*(r()*2-1)*Math.exp(-t/.012)}}
  if(kind=='hiss'){let a=0,b=0;for(let i=0;i<n;i++){const w=r()*2-1;a=.985*a+.12*w;b=.75*b+.25*w;d[i]=(a*.5+b*.35)*.16}}
  if(kind=='hum'){let b=0;for(let i=0;i<n;i++){b=.996*b+.004*(r()*2-1);const t=i/sr;d[i]=b*1.6+.02*Math.sin(TAU*60*t)+.008*Math.sin(TAU*180*t)}}
  if(kind=='hiss'||kind=='hum'){const m=sr*.2|0;for(let i=0;i<m;i++){const k=i/m;d[n-m+i]=d[n-m+i]*(1-k)+d[i]*k}return d.slice(m)}
  return d}

let ac,nodes={},srcs=[],timer,rec,side='A';
let playing=false,runout=false,busy=false,pos=0,t0=0; // pos = seconds into the side when the needle last landed
const KINDS=['scr','dust','hiss','hum','lock'],cache=new Map;
function buffer(kind){const key=kind+rec.seed;if(cache.has(key))return cache.get(key);
  const sr=ac.sampleRate,L=pcm(kind,rec,sr),b=ac.createBuffer(2,L.length,sr);let R=L;
  if(kind=='dust'||kind=='hiss'){R=pcm(kind,{...rec,seed:rec.seed+77},sr);if(kind=='dust')R=R.map((v,i)=>v*.6+L[i]*.4)}
  b.copyToChannel(L,0);b.copyToChannel(R,1);if(cache.size>14)cache.clear();cache.set(key,b);return b}
function setup(){
  try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{} // iOS: mix with other apps instead of pausing them
  ac=new AudioContext();const m=nodes.master=ac.createGain(),lp=ac.createBiquadFilter();lp.frequency.value=11000;m.gain.value=0;
  m.connect(lp).connect(ac.destination);nodes.fx=ac.createGain();nodes.fx.connect(lp);
  for(const k of KINDS){nodes[k]=ac.createGain();nodes[k].gain.value=0;nodes[k].connect(m)}}
function mix(){if(!ac)return;const v=i=>($(i).value/100)**1.5*2.2,s=(n,x)=>n.gain.setTargetAtTime(x,ac.currentTime,.05),all=Math.min(1,Math.max(v('dust'),v('wear'),v('hum')));
  s(nodes.scr,runout?0:v('dust'));s(nodes.dust,v('dust')*(runout?.35:1));s(nodes.hiss,v('wear')*.8);s(nodes.hum,v('hum'));s(nodes.lock,runout?.9*all:0);s(nodes.fx,all)}
function thump(up){const sr=ac.sampleRate,n=sr*.35|0,b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);
  for(let i=0;i<n;i++){const t=i/sr;d[i]=(up?.25:.6)*Math.sin(TAU*(75-90*t)*t)*Math.exp(-t/.05)+(up?.1:.25)*(Math.random()*2-1)*Math.exp(-t/.018)}
  const s=ac.createBufferSource();s.buffer=b;s.connect(nodes.fx);s.start()}
const now=()=>pos+(playing&&!runout?Math.max(0,ac.currentTime-t0):0);
function stopLoops(delay=0){if(timer){timer.onended=null;timer.stop();timer=null}srcs.forEach(s=>s.stop(ac.currentTime+delay));srcs=[]}
function startLoops(){stopLoops(.02);const at=ac.currentTime+.02;t0=at;
  srcs=KINDS.map(k=>{const s=ac.createBufferSource();s.buffer=buffer(k);s.loop=true;s.connect(nodes[k]);s.start(at);return s});
  // the end of the side is timed by the audio clock, so it also happens in a hidden tab
  if(!runout){timer=ac.createConstantSource();timer.connect(ac.createGain());timer.onended=endSide;timer.start(at);timer.stop(at+Math.max(.1,SIDE-pos))}}
function endSide(){timer=null;pos=SIDE;runout=true;mix();show()}
// ---- actions ----
async function drop(at=pos){if(!ac)setup();await ac.resume();pos=Math.min(SIDE,Math.max(0,at));runout=pos>=SIDE;playing=true;
  thump();startLoops();mix();nodes.master.gain.cancelScheduledValues(ac.currentTime);nodes.master.gain.setTargetAtTime(1,ac.currentTime+.12,.12);show()}
function lift(){pos=now();playing=false;thump(true);nodes.master.gain.cancelScheduledValues(ac.currentTime);nodes.master.gain.setTargetAtTime(0,ac.currentTime,.03);stopLoops(.3);show()}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function flip(){if(busy)return;busy=true;const was=playing;if(was){lift();await wait(650)}
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,turn=(a,b,e)=>calm?0:$('plate').animate([{transform:`scaleX(${a})`},{transform:`scaleX(${b})`}],{duration:240,easing:e,fill:'forwards'}).finished;
  await turn(1,0,'ease-in');side=side=='A'?'B':'A';pos=0;runout=false;load();await turn(0,1,'ease-out');
  if(was){await wait(350);await drop(0)}busy=false}
const toggle=()=>{if(!busy)playing?lift():drop()};
function show(){drawSpin($('spin'),rec,runout?'turn me over   turn me over':'');
  $('play').textContent=playing?'Lift the needle':'Drop the needle';$('flip').textContent='Flip to side '+(side=='A'?'B':'A');
  $('status').textContent=runout?`Side ${side} is over. Flip the record.`:playing?`Playing side ${side}`:''}
function paint(){const s=document.documentElement.style;s.setProperty('--sleeve',rec.theme[0]);s.setProperty('--label',rec.theme[1]);
  [...$('sleeves').children].forEach((b,i)=>b.setAttribute('aria-pressed',THEMES[i]==rec.theme))}
// pick a sleeve for this album; picking the chosen one again goes back to the album's own colour
function pick(i){const k=rec.name.toLowerCase();if(sleeves[k]===i)delete sleeves[k];else sleeves[k]=i;rec.theme=record(rec.name,side).theme;paint();show();store.set()}
function load(){rec=record($('name').value.trim()||'untitled',side);paint();
  drawBase($('base'),rec);show();if(playing){pos=now();startLoops();mix()}}
const store={get(){try{return JSON.parse(localStorage.discoNoise)||{}}catch{return{}}},set(){try{localStorage.discoNoise=JSON.stringify({...Object.fromEntries(['name','dust','wear','hum'].map(k=>[k,$(k).value])),sleeves})}catch{}}};
$('play').onclick=toggle;$('flip').onclick=flip;
$('plate').onclick=e=>{if(busy)return;const b=$('plate').getBoundingClientRect(),r=Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)/b.width*220;
  if(r<33)toggle();else if(r<=96)drop((OUTER-r)/(OUTER-INNER)*SIDE)};
addEventListener('keydown',e=>{if(e.code=='Space'&&!e.repeat&&!e.target.closest('input:not([type=range]),button')){e.preventDefault();toggle()}});
for(const i of['dust','wear','hum'])$(i).oninput=()=>{mix();store.set()};
let typing;$('name').oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>{store.set();load()},300)};
// ---- motion: the angle comes from the audio clock, so a scratch clicks as it passes the needle ----
let armR=REST,ang=0;const calm=matchMedia('(prefers-reduced-motion:reduce)');
function frame(){if(playing){const lag=ac.outputLatency||0;ang=Math.max(0,ac.currentTime-lag-t0)/REV%1*360}
  const goal=!playing?REST:runout?LOCK:OUTER-(OUTER-INNER)*Math.min(1,now()/SIDE);armR+=(goal-armR)*.12;
  const D=Math.hypot(112,78),L=132,al=Math.acos((D*D+L*L-armR*armR)/(2*D*L));
  $('arm').setAttribute('transform',`translate(112 -78) rotate(${(Math.atan2(78,-112)-al)*180/Math.PI})`);
  $('spin').style.transform=`rotate(${calm.matches?0:ang}deg)`;requestAnimationFrame(frame)}
THEMES.forEach(([sl,lb],i)=>{const b=document.createElement('button');b.style.cssText=`--s:${sl};--l:${lb}`;b.title=THEME_NAMES[i];b.setAttribute('aria-label',THEME_NAMES[i]);b.onclick=()=>pick(i);$('sleeves').append(b)});
const saved=store.get();sleeves=Object.assign(Object.create(null),saved.sleeves);$('name').value=saved.name??'Clube da Esquina';for(const k of['dust','wear','hum'])if(saved[k]!=null)$(k).value=saved[k];
load();frame();
Promise.all(['900 40px Anybody','40px "Reenie Beanie"','600 40px "Instrument Sans"'].map(f=>document.fonts.load(f))).then(show,()=>{});
