(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const G=window.gsap,ST=window.ScrollTrigger;if(G&&ST)G.registerPlugin(ST);
if(calm)document.documentElement.classList.add('still');
if(fine)document.documentElement.classList.add('fx');

/* sound: everything is synthesized with Web Audio and starts after the first tap or key */
let ac=null,bus=null,live=null,hiss=null,sound=true;try{sound=localStorage.getItem('snd')!=='0'}catch{}
function audio(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C;bus=ac.createGain();bus.gain.value=sound?1:0;const comp=ac.createDynamicsCompressor();bus.connect(comp).connect(ac.destination);
  hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const wind=(type,f,q)=>{const n=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();n.buffer=hiss;n.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;n.connect(fl).connect(g).connect(bus);n.start();return{f:fl.frequency,g:g.gain}};
  const voice=(type,f,lp)=>{const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=lp;fl.Q.value=6;g.gain.value=0;o.connect(fl).connect(g).connect(bus);o.start();return{o:o.frequency,f:fl.frequency,g:g.gain}};
  live={cursor:wind('bandpass',600,.8),scroll:wind('lowpass',300,.7),rubber:voice('sawtooth',90,500),hum:voice('sine',55,400),hum2:voice('triangle',82.6,260)}}
 if(ac.state==='suspended')ac.resume();return ac}
const ready=()=>sound&&ac&&ac.state==='running';
function set(param,v,t=.06){param.setTargetAtTime(v,ac.currentTime,t)}
function tone(f,to,dur,vol=.08,type='sine',delay=0,wob=0){if(!ready())return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);if(wob){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=wob;lg.gain.setValueAtTime(f*.4,t);lg.gain.exponentialRampToValueAtTime(1,t+dur);l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+dur)}g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(bus);o.start(t);o.stop(t+dur+.02)}
function noise(dur,freq,vol,to=freq,delay=0,q=1.2){if(!ready())return;const t=ac.currentTime+delay,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=hiss;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f).connect(g).connect(bus);n.start(t,Math.random());n.stop(t+dur+.02)}
const last_={};const every=(k,ms)=>{const n=performance.now();if(n-(last_[k]||0)<ms)return false;last_[k]=n;return true};
const sfx={hover:()=>tone(1250,1500,.05,.022),click:()=>tone(520,240,.11,.11,'triangle'),flip:()=>{noise(.3,500,.25,2800);tone(300,600,.18,.04,'triangle')},
 wipe:()=>{tone(900+Math.random()*500,1500+Math.random()*700,.09,.018,'triangle');noise(.13,3200+Math.random()*2200,.07);if(Math.random()<.4)noise(.025,7000,.12,5000,.05,4)},
 crack:n=>{tone(170,42,.28,.3+n*.025,'triangle');noise(.1,900,.42,260,0,.8);noise(.05,3400,.22,1500,0,.9);for(let i=0;i<4+n*3;i++){const d=.06+Math.random()*(.25+n*.07);tone(180+Math.random()*330,110,.05,.07,'triangle',d);noise(.035,1200+Math.random()*2600,.13,700,d,3)}},
 shatter:()=>{tone(95,28,1.4,.4);tone(140,40,.7,.2,'triangle');noise(1.5,320,.45,70,0,.5);noise(.35,2400,.35,600,0,.7);for(let i=0;i<42;i++){const d=Math.random()*1.25;tone(130+Math.random()*420,80,.06+Math.random()*.08,.065,'triangle',d);noise(.045,800+Math.random()*2800,.12,500,d,3)}[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,1,.032,'sine',.55+i*.07))},
 spinTick:()=>{tone(1500+Math.random()*120,900,.028,.07,'square');noise(.016,3200,.12,2600,0,5)},ding:i=>{const f=[880,988,1109,1319][i];tone(f,f,.6,.07);tone(f*2,f*2,.35,.025)},
 job:i=>{noise(.35,400,.13,3200);[0,7,12].forEach((n,j)=>tone(330*2**((n+i*3)/12),330*2**((n+i*3)/12),.28,.045,'triangle',j*.05))},
 open:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.5,.05,'sine',i*.07));noise(.7,900,.1,6000)},boom:()=>{tone(170,38,.55,.28);noise(.45,1400,.35,120);for(let i=0;i<9;i++)tone(600+Math.random()*1400,300,.09,.035,'triangle',.08+i*.045)},gather:()=>{tone(220,880,.4,.08);noise(.4,3000,.12,400)},
 step:i=>{noise(.55,250,.2,2400);tone(420+i*80,640+i*80,.22,.045,'sine',.18)},grab:()=>{tone(180,320,.09,.09,'triangle');noise(.05,1800,.1)},
 boing:p=>{const f=520+p*420;tone(f*1.35,f,.42,.13+p*.05,'triangle',0,31);tone(f*2.7,f*2,.16,.05,'sawtooth');tone(f*4.1,f*3.9,.09,.03);noise(.32,5200,.1+p*.1,900,.02)},creak:p=>{const f=620+p*1150+Math.random()*45;tone(f,f*1.09,.075,.045,'triangle');tone(f*2.01,f*2.15,.05,.014,'sawtooth');noise(.022,2400+p*2800,.11,2000,0,11)},
 pick:()=>tone(380,760,.08,.09),drop:()=>{tone(260,130,.12,.1);noise(.06,500,.1)},fling:v=>noise(.28,600+v*60,Math.min(.3,.06+v*.012),180),
 knock:v=>tone(240+Math.random()*420,150,.07,Math.min(.07,v*.006),'triangle'),sparkle:()=>[1568,2093,2637,3136].forEach((f,i)=>tone(f,f,.22,.022,'sine',i*.045)),
 cert:i=>{[0,4,7].forEach((n,k)=>tone(392*2**((n+i*2)/12),392*2**((n+i*2)/12),.3,.035,'sine',k*.04));noise(.22,1500,.07,4000)},
 dock:i=>{const f=392*2**([0,2,4,7,9,12,14][i]/12);tone(f,f,.2,.075);tone(f*4,f*4,.04,.015)},drip:()=>{tone(500,1400,.09,.07);tone(900,1900,.07,.03,'sine',.07)},
 puff:()=>noise(.5,350,.13,160),launch:()=>{tone(80,640,1.1,.07,'sawtooth');noise(1.1,200,.17,3500)},leave:()=>{tone(520,90,.7,.06);noise(.6,2500,.1,200)},
 coin:()=>{tone(988,988,.09,.08,'square');tone(1319,1319,.3,.07,'square',.09)},tick:()=>tone(2100,1700,.025,.03,'square'),twinkle:()=>tone(2400+Math.random()*1800,2000,.4,.014)};
/* background music: a soft, relaxed game-lobby loop, generated live */
let music=true;try{music=localStorage.getItem('bgm')!=='0'}catch{}
let mbus=null,echo=null,beat=0,nextAt=0;
const hz=n=>440*2**((n-69)/12);
const CHORDS=[[48,64,67,71],[45,64,67,72],[41,64,69,72],[43,62,67,71]];
const TUNE=[76,0,79,0,81,79,0,76, 72,0,76,0,79,0,0,0, 77,0,81,0,84,81,0,79, 74,0,79,76,74,0,0,0,
 79,0,84,0,83,0,79,0, 76,79,0,81,0,76,0,0, 72,0,77,0,81,0,84,0, 83,81,79,0,74,0,0,0];
function note(n,t,dur,vol,type,attack=.012,send=0){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz(n);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(mbus);if(send){const k=ac.createGain();k.gain.value=send;g.connect(k).connect(echo)}o.start(t);o.stop(t+dur+.03)}
function brush(t,vol){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=hiss;f.type='highpass';f.frequency.value=6500;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);n.connect(f).connect(g).connect(mbus);n.start(t,Math.random());n.stop(t+.07)}
function schedule(){if(!ac||ac.state!=='running'||!music||!sound||inSpace)return;
 if(!mbus){mbus=ac.createGain();mbus.gain.value=0;mbus.connect(bus);echo=ac.createDelay(1);echo.delayTime.value=.48;const fb=ac.createGain(),lp=ac.createBiquadFilter();fb.gain.value=.32;lp.type='lowpass';lp.frequency.value=2200;echo.connect(lp).connect(fb).connect(echo);lp.connect(mbus);mbus.gain.setTargetAtTime(.55,ac.currentTime,1.2)}
 const step=60/94/2;if(nextAt<ac.currentTime)nextAt=ac.currentTime+.05;
 while(nextAt<ac.currentTime+.3){const i=beat%64,pos=i%8,c=CHORDS[(i/8|0)%4],t=nextAt+(pos%2?step*.16:0);
  if(pos===0)c.slice(1).forEach(n=>note(n,t,step*8.4,.018,'sine',.35));
  if(pos===3||pos===6)c.slice(1).forEach((n,k)=>note(n,t+k*.014,.34,.012,'triangle'));
  if(pos===0||pos===5)note(c[0],t,pos?.34:.7,.075,'sine',.02);
  if(pos===4)note(c[0]+7,t,.4,.05,'sine',.02);
  if(TUNE[i]){note(TUNE[i],t,.55,.036,'sine',.008,.5);note(TUNE[i]+24,t,.09,.005,'sine',.004)}
  if(pos%2)brush(t,.016);if(pos===4)brush(t,.026);
  beat++;nextAt+=step}}
setInterval(schedule,80);
function setMusic(){if(mbus)set(mbus.gain,music&&!inSpace?.55:0,inSpace?.12:.5)}
['pointerdown','keydown'].forEach(t=>addEventListener(t,audio,{capture:true}));

const snd=$('#snd');snd.setAttribute('aria-pressed',sound);snd.onclick=()=>{sound=!sound;snd.setAttribute('aria-pressed',sound);audio();bus&&set(bus.gain,sound?1:0,.02);try{localStorage.setItem('snd',sound?'1':'0')}catch{}audio();setTimeout(sfx.click,30)};
const bgm=$('#bgm');bgm.setAttribute('aria-pressed',music);bgm.onclick=()=>{music=!music;bgm.setAttribute('aria-pressed',music);try{localStorage.setItem('bgm',music?'1':'0')}catch{}audio();setMusic()};
let lastHover=null;addEventListener('pointerover',e=>{const t=e.target.closest&&e.target.closest('a,button,#card,.cert,.skill,.stk,.tile,.panel,.proj');if(t&&t!==lastHover&&e.pointerType==='mouse'){if(t.matches('.dock a,.dock button'))sfx.dock([...t.parentNode.querySelectorAll('a,button')].indexOf(t));else if(t.matches('.cert'))sfx.cert([...t.parentNode.children].indexOf(t));else if(t.matches('.panel,.tile'))sfx.puff();else if(t.matches('.proj'))sfx.twinkle();else sfx.hover()}lastHover=t});
addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,#card,.skill,.stk,#splash,#bar'))sfx.drip()});
document.addEventListener('selectionchange',()=>{if(String(getSelection()).length&&every('sel',70))sfx.tick()});
addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('a,button');if(t&&t.id!=='boom'&&t.id!=='snd'&&t.id!=='copy')sfx.click()});

/* eased scroll */
let lenis=null;
if(window.Lenis&&!calm){lenis=new Lenis({lerp:.085});const f=t=>{lenis.raf(t);requestAnimationFrame(f)};requestAnimationFrame(f);if(ST)lenis.on('scroll',ST.update)}
const goTo=y=>lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo({top:y,behavior:calm?'auto':'smooth'});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=$(a.getAttribute('href'));goTo(t.getBoundingClientRect().top+scrollY)}));

/* splash: a brick wall. each tap knocks bricks out and lets light through; the fifth brings it down */
const splash=$('#splash'),cc=$('#crack'),k=cc.getContext('2d'),hammer=$('#hammer'),TAPS=5;
let open=false,done_=false,shattered=false,taps=0,burstAt=0,lastTap=0,jolt=0,origin=null,bricks=[],cracks=[],dust=[],WW=0,WH=0,BH=60,BW=140,prevT=0;
const clay=['#e8978a','#efa993','#de8883','#f3b59c','#e59d9c','#eb9f86'];
function sprite(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),R=Math.random,col=clay[R()*clay.length|0],box=(a,b,u,v,q,f)=>{g.fillStyle=f;g.beginPath();g.roundRect?g.roundRect(a,b,u,v,q):g.rect(a,b,u,v);g.fill()};
 g.fillStyle='#f6e4d8';g.fillRect(0,0,w,h);box(3,5,w-6,h-6,7,'#a85d5866');box(3,3,w-6,h-7,7,col);box(7,6,w-14,5,3,'#ffffff55');box(7,h-12,w-14,5,3,'#7c3f3a2e');
 for(let i=0;i<w*h/150;i++){g.fillStyle=i%3?'#7c3f3a30':'#ffffff55';const q=R()*2.6+.6;g.fillRect(5+R()*(w-12),5+R()*(h-13),q,q)}
 for(let i=0;i<2;i++)if(R()<.6){const a=R()<.5?3:w-3,b=R()*h;g.fillStyle='#f6e4d8';g.beginPath();g.arc(a,b,3+R()*5,0,7);g.fill()}return c}
function buildWall(){WW=cc.width=innerWidth;WH=cc.height=innerHeight;BH=Math.round(clamp(WH/12,48,72));BW=Math.round(BH*(WW<700?1.9:2.3));bricks=[];const sprites=Array.from({length:14},()=>sprite(BW,BH));
 for(let row=0;row*BH<WH;row++)for(let a=row%2?-BW/2:0;a<WW;a+=BW)bricks.push({x:Math.round(a),y:row*BH,img:sprites[Math.random()*14|0],gone:false,fly:null})}
function throwBrick(b,from,power,delay){const cx0=b.x+BW/2,cy0=b.y+BH/2,a=Math.atan2(cy0-from.y,cx0-from.x)+(Math.random()-.5)*.8,v=(220+Math.random()*520)*power;b.gone=true;b.fly={t:-delay,x:cx0,y:cy0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-260*power,spin:(Math.random()-.5)*9,grow:.2+Math.random()*1.1*power}}
function puff(a,b,n,force){for(let i=0;i<n;i++){const g=Math.random()*6.29,v=(40+Math.random()*420)*force;dust.push({x:a,y:b,vx:Math.cos(g)*v,vy:Math.sin(g)*v-90,r:2+Math.random()*(i%5?5:16),life:.5+Math.random()*.8,age:0,c:i%5?clay[i%6]:'#f6e4d8'})}if(dust.length>420)dust.splice(0,dust.length-420)}
/* cracks run through the mortar, so they step along brick edges */
function crackFrom(a,b,count,steps){for(let i=0;i<count;i++){const g=i/count*6.283+Math.random(),dx=Math.cos(g),dy=Math.sin(g);let u=a,v=Math.round(b/BH)*BH;const pts=[[a,b],[u,v]];for(let j=0;j<steps;j++){if(Math.random()<Math.abs(dx)/(Math.abs(dx)+Math.abs(dy)))u+=Math.sign(dx)*BW*(.25+Math.random()*.3);else v+=Math.sign(dy)*BH;pts.push([u+(Math.random()-.5)*9,v+(Math.random()-.5)*7])}cracks.push({pts,t:performance.now()})}}
function tap(a,b){const now=performance.now();if(open||now-lastTap<170)return;lastTap=now;if(!origin)origin={x:a,y:b};taps++;jolt=1;
 const near=bricks.filter(q=>!q.gone).sort((m_,n_)=>Math.hypot(m_.x+BW/2-a,m_.y+BH/2-b)-Math.hypot(n_.x+BW/2-a,n_.y+BH/2-b));near.slice(0,1+taps).forEach((q,i)=>throwBrick(q,{x:a,y:b+30},.7+taps*.08,i*.02));
 crackFrom(a,b,4+taps,2+taps*2);puff(a,b,26+taps*8,.7+taps*.12);
 $$('.meter i')[taps-1]?.classList.add('hit');splash.classList.remove('shake');void splash.offsetWidth;splash.classList.add('shake');
 hammer.style.translate=`${a}px ${b}px`;hammer.classList.add('show');hammer.classList.remove('swing');void hammer.offsetWidth;hammer.classList.add('swing');
 const c=audio(),n=taps;c&&c.resume().then(()=>sfx.crack(n));
 if(taps>=TAPS)breakOpen()}
function breakOpen(){open=true;if(calm){finish();return}burstAt=performance.now();splash.style.pointerEvents='none';for(let i=0;i<5;i++)crackFrom(Math.random()*WW,Math.random()*WH,5,7)}
function reveal(){splash.classList.add('bursting');shattered=true;sfx.shatter();const far=Math.hypot(WW,WH);
 bricks.forEach(b=>{if(!b.gone){const d=Math.hypot(b.x+BW/2-origin.x,b.y+BH/2-origin.y);throwBrick(b,origin,1.35,d/far*.38)}});
 for(let i=0;i<9;i++)puff(Math.random()*WW,Math.random()*WH,30,1.1);
 if(G&&!calm){G.from('.in',{y:70,opacity:0,stagger:.1,duration:1.1,ease:'power4.out',delay:.45,clearProps:'all'});drop()}}
function finish(){if(done_)return;done_=true;open=true;splash.classList.add('gone');lenis&&lenis.start()}
function glow(path,power){k.lineJoin=k.lineCap='round';[['rgba(255,208,120,.16)',26],['rgba(255,214,130,.34)',14],['rgba(255,231,156,.8)',7],['#fff3c4',3.6],['#ffffff',1.4]].forEach(([c,w])=>{k.strokeStyle=c;k.lineWidth=w*power;k.stroke(path)})}
const low=document.createElement('canvas'),lk=low.getContext('2d'),LS=.09;
function rays(strength,len,turn){if(!origin||strength<=0)return;const{x:a,y:b}=origin,w_=Math.ceil(WW*LS),h_=Math.ceil(WH*LS);if(low.width!==w_||low.height!==h_){low.width=w_;low.height=h_}else lk.clearRect(0,0,w_,h_);lk.save();lk.scale(LS,LS);lk.globalCompositeOperation='lighter';
 for(let i=0;i<13;i++){const q=i*.4833+turn,w=.045+(i%3)*.03,L=len*(.7+(i%4)*.2);lk.fillStyle=['#ffe79c','#ffd0a0','#ffc0df','#ffffff'][i%4];lk.globalAlpha=clamp(strength*(.42+.14*Math.sin(performance.now()*.006+i*2)),0,.9);lk.beginPath();lk.moveTo(a,b);lk.lineTo(a+Math.cos(q-w)*L,b+Math.sin(q-w)*L);lk.lineTo(a+Math.cos(q+w)*L,b+Math.sin(q+w)*L);lk.fill()}
 lk.fillStyle='#fff3cf';[[1,.18],[.65,.28],[.35,.55]].forEach(([r_,al])=>{lk.globalAlpha=clamp(strength*al,0,1);lk.beginPath();lk.arc(a,b,(24+strength*130)*r_,0,6.29);lk.fill()});lk.restore();
 k.save();k.globalCompositeOperation='lighter';k.imageSmoothingEnabled=true;k.drawImage(low,0,0,w_/LS,h_/LS);k.restore()}
function drawWall(){if(done_)return;const now=performance.now(),dt=Math.min(.05,(now-(prevT||now))/1000);prevT=now;jolt*=.86;
 const t=burstAt?Math.max(0,(now-burstAt)/1000):0;if(burstAt&&t>.6&&!shattered)reveal();const u=Math.max(0,t-.6);
 k.clearRect(0,0,WW,WH);k.save();const shake=calm?0:jolt*9+(burstAt&&!shattered?t*14:0);k.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 for(const b of bricks)if(!b.gone)k.drawImage(b.img,b.x,b.y);
 if(!shattered){
  const holes=new Path2D;for(const b of bricks)if(b.gone)holes.rect(b.x,b.y,BW,BH);glow(holes,.42+taps*.055+t);
  if(cracks.length){const path=new Path2D;for(const c of cracks){const n=Math.min(c.pts.length-1,(now-c.t)/28),whole=Math.floor(n),f=n-whole;path.moveTo(...c.pts[0]);for(let i=1;i<=whole;i++)path.lineTo(...c.pts[i]);if(whole<c.pts.length-1){const a=c.pts[whole],z=c.pts[whole+1];path.lineTo(a[0]+(z[0]-a[0])*f,a[1]+(z[1]-a[1])*f)}}glow(path,.38+taps*.055+jolt*.25+t*1.4)}
  rays(taps?taps*.032+jolt*.11+t*1.7:0,Math.hypot(WW,WH)*(.2+taps*.1+t),now*.00012+t*t*1.4)}
 else rays(clamp(1-u/1.4,0,1)*1.2,Math.hypot(WW,WH)*(1.2+u),now*.00012+.6+u*.8);
 for(const b of bricks){const f=b.fly;if(!f)continue;f.t+=dt;const g=Math.max(0,f.t),alpha=clamp(1-(g-.55)/.7,0,1);if(!alpha){b.fly=null;continue}
  const sc_=1+g*f.grow*1.5;k.save();k.globalAlpha=alpha;k.translate(f.x+f.vx*g,f.y+f.vy*g+900*g*g);k.rotate(f.spin*g);k.scale(sc_,sc_*Math.max(.25,Math.abs(Math.cos(g*f.spin*.7))));k.drawImage(b.img,-BW/2,-BH/2);k.restore()}
 dust=dust.filter(d=>(d.age+=dt)<d.life);for(const d of dust){d.vy+=520*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=.96;k.globalAlpha=(1-d.age/d.life)*(d.r>7?.5:1);k.fillStyle=d.c;k.beginPath();k.arc(d.x,d.y,d.r*(d.r>7?1+d.age*2:1),0,6.29);k.fill()}k.globalAlpha=1;k.restore();
 if(burstAt){const white=shattered?clamp(.85-u/.45,0,1):clamp((t-.35)*3.4,0,.85);if(white){k.fillStyle=`rgba(255,248,230,${white})`;k.fillRect(0,0,WW,WH)}if(u>1.6)finish()}}
buildWall();lenis&&lenis.stop();
splash.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))tap(e.clientX,e.clientY)});
splash.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!open){hammer.style.translate=`${e.clientX}px ${e.clientY}px`;hammer.classList.toggle('show',!e.target.closest('button'))}});
splash.addEventListener('pointerleave',()=>hammer.classList.remove('show'));
$('#skip').onclick=()=>{if(done_)return;open=true;if(G&&!calm){drop()}finish()};
addEventListener('keydown',e=>{if(done_)return;if(e.key==='Escape')$('#skip').click();else if((e.key==='Enter'||e.key===' ')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();tap(innerWidth*(.2+Math.random()*.6),innerHeight*(.2+Math.random()*.6))}});
addEventListener('resize',()=>{if(!open&&innerWidth!==WW){buildWall();taps=0;origin=null;cracks=[];dust=[];$$('.meter i').forEach(i=>i.classList.remove('hit'))}else if(!open&&innerHeight!==WH&&!taps)buildWall()});

/* lanyard: verlet rope + draggable card */
const stage=$('#stage'),card=$('#card'),N=7;let pts=[],W=0,H=0,seg=18,cardH=392,cw=280,drag=null,moved=0,vis=true,AY=-30;
function build(){AY=innerWidth<=860?44:-30;W=stage.clientWidth;H=stage.clientHeight;seg=clamp((H-cardH-110)/N,10,30);pts=[];for(let i=0;i<=N+1;i++){const y=AY+(i<=N?i*seg:N*seg+cardH*.8);pts.push({x:W/2,y,px:W/2,py:y})}}
function drop(){pts.forEach((p,i)=>{if(i){p.x=p.px=W/2+i*20;p.y=p.py=AY+i*4}})}
function link(a,b,len,wa,wb){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=(d-len)/d/(wa+wb);a.x+=dx*k*wa;a.y+=dy*k*wa;b.x-=dx*k*wb;b.y-=dy*k*wb}
function sim(){const A=pts[N],B=pts[N+1];
 pts.forEach((p,i)=>{if(!i)return;const vx=(p.x-p.px)*.975,vy=(p.y-p.py)*.975;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.75});
 for(let k=0;k<30;k++){if(drag){const tx=drag.x-drag.ox,ty=drag.y-drag.oy,mx=(A.x+B.x)/2,my=(A.y+B.y)/2,sx=(tx-mx)*.3,sy=(ty-my)*.3;A.x+=sx;A.y+=sy;B.x+=sx;B.y+=sy}
  pts[0].x=W/2;pts[0].y=AY;for(let i=0;i<N;i++)link(pts[i],pts[i+1],seg,i?1:0,i+1===N?.35:1);link(A,B,cardH*.8,1,1)}
 const ang=Math.atan2(B.x-A.x,B.y-A.y);
 card.style.transform=`translate(${A.x-cw/2}px,${A.y-14}px) rotate(${-ang}rad)`;
 let d=`M${pts[0].x} ${pts[0].y}`;for(let i=1;i<N;i++){const p=pts[i],q=pts[i+1];d+=` Q${p.x} ${p.y} ${(p.x+q.x)/2} ${(p.y+q.y)/2}`}d+=` L${A.x} ${A.y}`;$('#strap').setAttribute('d',d);$('#stitch').setAttribute('d',d)}
const local=e=>{const r=stage.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
card.addEventListener('pointerdown',e=>{card.setPointerCapture(e.pointerId);const m=local(e);drag={...m,ox:m.x-(pts[N].x+pts[N+1].x)/2,oy:m.y-(pts[N].y+pts[N+1].y)/2,sx:m.x,sy:m.y,lx:m.x,ly:m.y,acc:0};moved=0;sfx.grab()});
card.addEventListener('pointermove',e=>{if(!drag)return;const m=local(e);const step=Math.hypot(m.x-drag.lx,m.y-drag.ly);drag.lx=m.x;drag.ly=m.y;drag.acc+=step;if(drag.acc>13){drag.acc=0;sfx.creak(tension())}drag.x=m.x;drag.y=m.y;moved=Math.max(moved,Math.hypot(m.x-drag.sx,m.y-drag.sy))});
card.addEventListener('pointerup',()=>{if(drag&&moved<7){card.classList.toggle('back');sfx.flip();gloss()}else if(drag)sfx.boing(tension());drag=null});card.addEventListener('pointercancel',()=>drag=null);
card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.classList.toggle('back');sfx.flip();gloss()}});
function tension(){return drag?clamp((Math.hypot(drag.x-drag.ox-W/2,drag.y-drag.oy-AY)-N*seg)/240,0,1):0}
function gloss(){card.classList.remove('gloss');void card.offsetWidth;card.classList.add('gloss')}
const tl=card.querySelector('.tilt');card.addEventListener('pointerenter',gloss);
card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),a=clamp((e.clientX-r.left)/r.width,0,1),b=clamp((e.clientY-r.top)/r.height,0,1);if(!calm){tl.style.setProperty('--ry',(a-.5)*22+'deg');tl.style.setProperty('--rx',(.5-b)*18+'deg')}card.querySelectorAll('.glare').forEach((g,i)=>{g.style.setProperty('--gx',(i?1-a:a)*100+'%');g.style.setProperty('--gy',b*100+'%')})});
card.addEventListener('pointerleave',()=>{tl.style.setProperty('--rx','0deg');tl.style.setProperty('--ry','0deg')});
build();new ResizeObserver(()=>{if(stage.clientWidth!==W||stage.clientHeight!==H)build()}).observe(stage);
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(stage);

/* original stickers, draggable */
const face='<circle cx="38" cy="48" r="4" fill="#2a2352"/><circle cx="62" cy="48" r="4" fill="#2a2352"/><path d="M40 60q10 10 20 0" fill="none" stroke="#2a2352" stroke-width="4" stroke-linecap="round"/>';
const shapes={star:['#ffe27a','M50 6l12 27 30 3-23 20 7 30-26-16-26 16 7-30L8 36l30-3z'],cloud:['#bfe6ff','M25 76a20 20 0 013-40 25 25 0 0146-3 22 22 0 011 43z'],blob:['#bcefd6','M52 8c26 0 42 20 40 43S74 93 48 91 7 74 9 49 26 8 52 8z'],heart:['#ffb0d6','M50 90C20 70 6 52 10 33c5-22 31-22 40-5 9-17 35-17 40 5 4 19-10 37-40 57z']};
[['#home','star','left:46%;top:13%'],['#home','cloud','left:43%;bottom:13%',92,1],['#about','blob','right:4%;top:70px',86],['#certs','heart','right:12%;top:80px'],['#exp','star','right:6%;top:110px',64],['#contact','cloud','left:6%;top:90px',100]].forEach(([s,k,pos,w,h])=>{
 const el=document.createElement('div');el.className='stk'+(h||s==='#home'?' hide':'');el.style.cssText=pos+(w?';--w:'+w+'px':'');el.dataset.cur='move';const[c,p]=shapes[k];el.setAttribute('aria-hidden','true');
 el.innerHTML=`<svg viewBox="0 0 100 100"><path d="${p}" fill="${c}" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>${face}</svg>`;$(s).appendChild(el);
 let ox=0,oy=0,st=null;el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);st=[e.clientX-ox,e.clientY-oy];sfx.pick()};el.onpointermove=e=>{if(!st)return;ox=e.clientX-st[0];oy=e.clientY-st[1];el.style.translate=`${ox}px ${oy}px`};el.onpointerup=el.onpointercancel=()=>{if(st)sfx.drop();st=null}});

/* ribbons */
const cols=['var(--lilac)','var(--butter)','var(--sky)','var(--pink)','var(--mint)','var(--peach)'];
const words=['Design','Visual Storytelling','Machine Learning','Full-Stack','Product Innovation','Data Analysis','UI / UX','AI Research'];
[$('#r1'),$('#r2')].forEach((r,j)=>{r.innerHTML=Array(4).fill(words).flat().map((w,i)=>`<span style="--c:${cols[(i+j*3)%6]}">${w}</span>`).join('')});

/* skill box (Matter.js): skills stay packed in the middle until they explode */
const skills=['Python','Pandas','NumPy','Scikit-Learn','TensorFlow','Neural Networks','NLP','Next.js','TypeScript','SQL','MongoDB','Firebase','Flutter','Figma','Data Analysis','Product R&D','Design Thinking','Agile / Scrum','Design','Visual Storytelling','Creative Thinking','Illustration','Layout'];
const jar=$('#jar'),tile=$('.t-jar'),boomBtn=$('#boom');const els=skills.map((s,i)=>{const e=document.createElement('div');e.className='skill';e.textContent=s;e.style.setProperty('--c',cols[i%6]);e.dataset.cur='fling';jar.appendChild(e);return e});
let eng=null,bodies=[],walls=[],jarOn=false,blown=false,home=[],jw=0;
function pack(){const w=jar.clientWidth,h=jar.clientHeight,max=Math.min(w-30,560);let rows=[[]],rw=0;els.forEach((e,i)=>{const ew=e.offsetWidth;if(rw+ew>max&&rw){rows.push([]);rw=0}rows.at(-1).push(i);rw+=ew+4});const rh=els[0].offsetHeight+2,top=h/2+26-rows.length*rh/2;home=[];rows.forEach((row,j)=>{let a=w/2-row.reduce((t,i)=>t+els[i].offsetWidth+4,-4)/2;row.forEach(i=>{home[i]={x:a+els[i].offsetWidth/2,y:top+j*rh+rh/2,a:(i%5-2)*.025};a+=els[i].offsetWidth+4})})}
function walls_(){const M=Matter,w=jar.clientWidth,h=jar.clientHeight,o={isStatic:true,restitution:1};if(walls.length)M.Composite.remove(eng.world,walls);walls=[M.Bodies.rectangle(w/2,h+50,w+400,100,o),M.Bodies.rectangle(w/2,18,w+400,100,o),M.Bodies.rectangle(-50,h/2,100,h+400,o),M.Bodies.rectangle(w+50,h/2,100,h+400,o)];M.Composite.add(eng.world,walls)}
function startJar(){if(eng||!window.Matter)return;const M=Matter;eng=M.Engine.create();eng.gravity.y=0;jw=jar.clientWidth;pack();walls_();
 bodies=els.map((e,i)=>M.Bodies.rectangle(home[i].x,home[i].y,e.offsetWidth,e.offsetHeight,{chamfer:{radius:e.offsetHeight/2-1},restitution:.85,friction:.05,frictionAir:.018,angle:home[i].a}));
 M.Composite.add(eng.world,bodies);
 M.Events.on(eng,'collisionStart',ev=>{if(!blown||!jarOn)return;const c=ev.pairs[0],v=Math.hypot(c.bodyA.velocity.x-c.bodyB.velocity.x,c.bodyA.velocity.y-c.bodyB.velocity.y);if(v>2&&every('knock',65))sfx.knock(v)});
 els.forEach((e,i)=>{let hist=null;const b=bodies[i],pos=ev=>{const r=jar.getBoundingClientRect();return{x:clamp(ev.clientX-r.left,20,r.width-20),y:clamp(ev.clientY-r.top,80,r.height-20)}};
  e.onpointerdown=ev=>{if(!blown){explode();return}e.setPointerCapture(ev.pointerId);hist=pos(ev);M.Body.setStatic(b,true);sfx.pick()};
  e.onpointermove=ev=>{if(!hist)return;const p=pos(ev);e._v={x:p.x-hist.x,y:p.y-hist.y};hist=p;M.Body.setPosition(b,p)};
  e.onpointerup=e.onpointercancel=()=>{if(!hist)return;hist=null;M.Body.setStatic(b,false);const v=e._v||{x:0,y:0};M.Body.setVelocity(b,{x:clamp(v.x,-25,25),y:clamp(v.y,-25,25)});sfx.fling(Math.hypot(v.x,v.y))}});
 new ResizeObserver(()=>{if(jar.clientWidth===jw)return;jw=jar.clientWidth;pack();walls_();bodies.forEach((b,i)=>M.Body.setPosition(b,blown?{x:clamp(b.position.x,60,jw-60),y:b.position.y}:home[i]))}).observe(jar)}
function burst(){for(let i=0;i<3;i++){const g=document.createElement('i');g.className='ring2';g.style.cssText=`--c:${cols[(i*2+3)%6]};animation-delay:${i*.09}s`;jar.appendChild(g);setTimeout(()=>g.remove(),1200)}
 for(let i=0;i<46;i++){const g=document.createElement('i');g.className='bit';g.style.setProperty('--c',cols[i%6]);jar.appendChild(g);const a=Math.random()*6.29,d=90+Math.random()*jar.clientWidth*.45;g.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d*.6}px) rotate(${Math.random()*720}deg) scale(.3)`,opacity:0}],{duration:700+Math.random()*600,easing:'cubic-bezier(.15,.8,.3,1)',fill:'forwards'}).onfinish=()=>g.remove()}
 tile.classList.remove('quake');void tile.offsetWidth;tile.classList.add('quake')}
function explode(){startJar();if(!eng)return;blown=true;boomBtn.textContent='Regroup';sfx.boom();if(!calm)burst();const cx=jar.clientWidth/2,cy=jar.clientHeight/2+26;
 bodies.forEach(b=>{Matter.Body.setStatic(b,false);const a=Math.atan2(b.position.y-cy,b.position.x-cx)+(Math.random()-.5)*.9,v=13+Math.random()*13;Matter.Body.setVelocity(b,{x:Math.cos(a)*v,y:Math.sin(a)*v});Matter.Body.setAngularVelocity(b,(Math.random()-.5)*.45)})}
function regroup(){blown=false;boomBtn.textContent='Explode';sfx.gather();bodies.forEach(b=>Matter.Body.setStatic(b,true))}
boomBtn.onclick=()=>blown?regroup():explode();
function drawJar(){bodies.forEach((b,i)=>{const e=els[i];if(!blown){const h=home[i],p=b.position;Matter.Body.setPosition(b,{x:p.x+(h.x-p.x)*.14,y:p.y+(h.y-p.y)*.14});Matter.Body.setAngle(b,b.angle+(h.a-b.angle)*.14)}else if(b.position.x<-80||b.position.x>jar.clientWidth+80||b.position.y<-80||b.position.y>jar.clientHeight+80)Matter.Body.setPosition(b,{x:jar.clientWidth/2,y:jar.clientHeight/2});
 e.style.transform=`translate(${b.position.x-e.offsetWidth/2}px,${b.position.y-e.offsetHeight/2}px) rotate(${b.angle}rad)`})}
if(window.Matter){new IntersectionObserver(e=>{jarOn=e[0].isIntersecting;if(jarOn)document.fonts.ready.then(startJar)},{threshold:.05}).observe(jar)}else{jar.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-content:center;padding:80px 24px 24px';els.forEach(e=>e.style.position='static');boomBtn.hidden=true}

/* projects: depth tunnel */
const certsGrid=$('.certs');
const certImages=[
 ['assets/claude%20101.png','Claude 101 course certificate'],
 ['assets/ai%20fluentcy.png','AI Fluency course certificate'],
 ['assets/cert-rhcsa9.png','Red Hat System Administration 9.3 certificate'],
 ['assets/cert-rhcsa8.png','Red Hat System Administration 8.2 certificate']
];
certImages.forEach(([src,alt],i)=>{
 const card=certsGrid.children[i+1],preview=document.createElement('a');
 preview.className='cert-preview';preview.href=src;preview.target='_blank';preview.rel='noopener';
 preview.innerHTML=`<img src="${src}" alt="${alt}" loading="lazy">`;card.insertBefore(preview,card.querySelector('.seal'));
});
certsGrid.insertAdjacentHTML('beforeend',`<article class="cert glass rv" style="--c:var(--peach)"><div class="glare"></div><i class="clip"></i><div class="seal">NASA</div><a class="cert-preview" href="assets/cert-nasa.png" target="_blank" rel="noopener"><img src="assets/cert-nasa.png" alt="NASA Open Science Essentials certificate" loading="lazy"></a><small>NASA, July 2026</small><h3>Open Science Essentials</h3><p>Certificate of achievement for NASA's Open Science Essentials curriculum.</p></article>`);
const P=[
 ['AutoPic.','AutoPic: AI Smart Photo Gallery','An AI photo gallery that organizes and categorizes photos, analyzes lighting, and applies non-destructive adjustments.',['Python','Computer Vision','AI'],'#cdbbff','#b5dcff'],
 ['Equal<br>Voice.','EqualVoice: Sign Language Translator','A computer vision extension that translates sign language in real time during virtual meetings. It currently recognizes 50 words.',['Python','Computer Vision','R&D'],'#b5dcff','#bcefd6'],
 ['Human<br>/ AI','AI Text Detection Engine','A classifier that tells human writing from AI-generated text using features such as perplexity and burstiness.',['Python','NLP','Feature Engineering'],'#ffcab0','#ffc0df',null,null,'assets/output.png'],
 ['ProofOps<br>AI.','ProofOps AI','A facility operations platform that turns maintenance reports into work orders, validates proof of completion, and analyzes recurring failures.',['Next.js','TypeScript','Supabase','Gemini'],'#ffc0df','#cdbbff'],
 ['Web3<br>CRM.','Web3 CRM','A full-stack platform for a campus SME with a real-time dashboard to track orders and purchase data.',['Next.js','Tailwind','MongoDB'],'#bcefd6','#ffe79c'],
 ['Vault<br>Bank.','VaultBank: Mobile Banking MVP','An offline-first mobile banking app with PIN transfers, virtual account top-ups, cash withdrawal codes, and Clean Architecture.',['Flutter','Firebase','BLoC','Isar'],'#ffe79c','#ffcab0','https://github.com/ToastF/VaultBank',null,'assets/vaultbank.jpeg'],
 ['Emotion<br>CNN.','Emotion Classification (CNN)','A machine learning model that classifies facial expressions and emotions using a Convolutional Neural Network.',['Python','CNN','Machine Learning'],'#ffc0df','#cdbbff','https://github.com/DRoDREW/klasifikasi-emosi',null,'assets/emotion.png'],
 ['Batik<br>Vision.','Indonesian Batik Classification','Explores classifying Indonesian batik patterns with SVM Linear, Neural Network, Decision Tree, and transfer learning (ResNet, Xception, MobileNet, EfficientNet).',['Python','SVM','ResNet','MobileNet'],'#ffcab0','#ffe79c','https://github.com/DRoDREW/klasifikasi-batik',null,'assets/batik.png'],
 ['Self<br>Driving.','Self-Driving Car NN','A self-driving car simulation with a neural network built from scratch in Java. The car learns to avoid obstacles through backpropagation, with no external ML libraries.',['Java','Machine Learning'],'#bcefd6','#b5dcff','https://github.com/DRoDREW/self-driving-car-nn-java',null,'assets/self_driving.png'],
 ['Stroke<br>Alert.','Early Stroke Detection ML','A model for early stroke risk detection from clinical patient data, comparing the accuracy of Random Forest and K-Nearest Neighbors.',['Python','Machine Learning','Healthcare'],'#cdbbff','#ffc0df','https://github.com/DRoDREW/EARLY-STROKE-DETECTION-ML',null,'assets/stroke_detection.png'],
 ['Creative<br>Hub.','Central Creative Hub','A digital platform for creative communities on campus. A group design project with event management, member portfolios, and a discussion forum.',['UI/UX','Platform'],'#b5dcff','#bcefd6','https://github.com/satoriaa/uts-softdev',null,'assets/creative_hub.jpeg'],
 ['WAYAN<br>TARA.','WAYANTARA','A group midterm project for Front-end Development: a responsive website with CSS Grid and Flexbox layouts, CSS animations, and interactive components, built without a framework.',['Front-end','CSS'],'#ffe79c','#ffcab0','https://uts-front-end-kelompok10-1.vercel.app/','View live site','assets/front_end_uts.png'],
 ['WEB<br>UNTAR.','WEB UNTAR','A REST API for the Back-end Development final project, with JWT authentication, CRUD operations, and MongoDB integration in a clean MVC architecture.',['Back-end','API'],'#ffc0df','#b5dcff','https://github.com/DRoDREW/UAS-BACKEND']];
const pin=$('#pin'),work=$('#work'),dots=$('#dots');work.style.setProperty('--n',P.length);
const rings=Array.from({length:9},(_,i)=>{const r=document.createElement('div');r.className='ring';r.style.setProperty('--c',cols[i%6]);pin.appendChild(r);return r});
const projs=P.map((p,i)=>{const a=document.createElement('article');a.className='proj glass';a.innerHTML=`<div class="art${p[8]?' has-image':''}" style="--c:${p[4]};--d:${p[5]}">${p[8]?`<img src="${p[8]}" alt="${p[1]} project preview" loading="lazy">`:''}<b>${p[0]}</b></div><div class="info"><h3>${p[1]}</h3><p>${p[2]}</p><div class="meta"><div class="tags">${p[3].map(t=>`<span>${t}</span>`).join('')}</div><a class="go" href="${p[6]||'https://github.com/DRoDREW'}" target="_blank" rel="noopener">${p[7]||'View code'}</a></div></div>`;pin.appendChild(a);
 const d=document.createElement('button');d.setAttribute('aria-label','Project '+p[1]);d.dataset.name=p[1];d.onclick=()=>goTo(work.offsetTop+(work.offsetHeight-innerHeight)*i/(P.length-1));dots.appendChild(d);return a});
let cam=-1,mx=0,my=0,shown=-1;
function tunnel(){if(calm)return;const r=work.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 const t=clamp(-r.top/(r.height-innerHeight),0,1)*(P.length-1),k=Math.floor(t),f=clamp((t-k-.18)/.64,0,1),e=k+f*f*(3-2*f);cam=cam<0?e:cam+(e-cam)*.14;
 projs.forEach((el,i)=>{const d=i-cam,z=-d*1500,o=d<0?clamp(1+d*2.4,0,1):clamp(1-d*.62,0,1),side=(i%2?1:-1)*Math.min(Math.max(d,0),1)*innerWidth*.3;
  el.style.transform=`translate3d(${side-mx*14}px,${20+Math.max(d,0)*-40-my*10}px,${Math.min(z,700)}px) rotateY(${-mx*5}deg) rotateX(${my*4}deg)`;el.style.opacity=o;el.style.zIndex=100-Math.round(d*10);
  const near=Math.abs(d)<.35;el.style.visibility=o<.02?'hidden':'visible';el.style.pointerEvents=near?'auto':'none';el.inert=!near;el.style.filter=d>.5?`blur(${Math.min(5,(d-.5)*5)}px)`:'none'});
 rings.forEach((el,i)=>{const d=((i-cam*2.2)%9+9)%9-1.2,z=-d*750;el.style.transform=`translateZ(${Math.min(z,800)}px) rotate(${d*2.5}deg)`;el.style.opacity=clamp(d<0?1+d:1-d/7,0,1)*.75});
 const now=Math.round(cam);if(now!==shown){if(shown>=0&&open)sfx.step(now);shown=now}[...dots.children].forEach((b,i)=>b.classList.toggle('on',i===now))}

/* scroll reveals, parallax, timeline */
if(G&&ST&&!calm){
 $$('.rv').forEach(el=>G.from(el,{y:70,opacity:0,scale:.95,duration:1,ease:'power3.out',clearProps:'transform,opacity,translate,rotate,scale',scrollTrigger:{trigger:el,start:'top 90%',once:true}}));
 G.fromTo('#r1',{xPercent:-4},{xPercent:-34,ease:'none',scrollTrigger:{trigger:'.ribbon',scrub:1,start:'top bottom',end:'bottom top'}});
 G.fromTo('#r2',{xPercent:-34},{xPercent:-4,ease:'none',scrollTrigger:{trigger:'.ribbon',scrub:1,start:'top bottom',end:'bottom top'}});
 G.from('.draw',{scaleY:0,ease:'none',scrollTrigger:{trigger:'.line',scrub:.5,start:'top 75%',end:'bottom 60%'}});
 $$('.stk').forEach((el,i)=>G.to(el,{y:i%2?-120:-70,ease:'none',scrollTrigger:{trigger:el.parentNode,scrub:1,start:'top bottom',end:'bottom top'}}));
}

/* tilt + spotlight */
$$('.tile:not(.t-jar)').forEach(el=>{el.onpointermove=e=>{const r=el.getBoundingClientRect(),a=e.clientX-r.left,b=e.clientY-r.top;if(fine&&!calm)el.style.transform=`perspective(900px) rotateY(${(a/r.width-.5)*7}deg) rotateX(${(.5-b/r.height)*7}deg)`};el.onpointerleave=()=>{el.style.transform=''}});
if(fine&&!calm)$$('.mag').forEach(el=>{el.onpointermove=e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.22}px,${(e.clientY-r.top-r.height/2)*.35}px)`};el.onpointerleave=()=>el.style.transform=''});

/* cursor */
const cur=$('#cur'),dot=$('#dot');let cx=-100,cy=-100,rx=-100,ry=-100;
addEventListener('pointermove',e=>{cx=e.clientX;cy=e.clientY;mx=cx/innerWidth-.5;my=cy/innerHeight-.5;const l=e.target.closest&&e.target.closest('[data-cur]'),h=e.target.closest&&e.target.closest('a,button');cur.textContent=l?l.dataset.cur:'';cur.classList.toggle('big',!!(l||h));dot.style.opacity=l?0:1});

/* custom scrollbar */
const bar=$('#bar'),th=$('#thumb');let grab=null;
function sbar(){const max=document.documentElement.scrollHeight-innerHeight,bh=bar.clientHeight,h=Math.max(50,bh*innerHeight/(max+innerHeight));th.style.height=h+'px';th.style.transform=`translateY(${max>0?scrollY/max*(bh-h):0}px)`}
const seek=e=>{const r=bar.getBoundingClientRect(),h=th.offsetHeight,y=clamp((e.clientY-r.top-grab)/(r.height-h),0,1)*(document.documentElement.scrollHeight-innerHeight);lenis?lenis.scrollTo(y,{immediate:true}):scrollTo(0,y)};
bar.onpointerdown=e=>{bar.setPointerCapture(e.pointerId);grab=e.target===th?e.clientY-th.getBoundingClientRect().top:th.offsetHeight/2;seek(e)};bar.onpointermove=e=>{if(grab!==null){seek(e);if(every('bar',55))sfx.tick()}};bar.onpointerup=bar.onpointercancel=()=>grab=null;

/* dock: magnify near the pointer, mark the current section */
const dockEl=$('.dock'),items=$$('.dock a,.dock button'),links=$$('.dock a');
if(fine&&!calm){dockEl.addEventListener('pointermove',e=>items.forEach(a=>{const r=a.getBoundingClientRect(),d=Math.abs(e.clientX-r.left-r.width/2);a.style.setProperty('--s',(1+.42*Math.max(0,1-d/130)).toFixed(3))}));dockEl.addEventListener('pointerleave',()=>items.forEach(a=>a.style.setProperty('--s',1)))}
function spy(){let n=0;links.forEach((a,i)=>{if($(a.getAttribute('href')).getBoundingClientRect().top<innerHeight*.5)n=i});links.forEach((a,i)=>a.classList.toggle('on',i===n))}

/* interactive dot matrix: dots flee the cursor, clicks send ripples */
const gc=$('#grid'),gx=gc.getContext('2d'),dotCols=['#c3b2f5','#a9cdf5','#a6dfc4','#f5d98a','#f5b8a0','#f5aed2'];let ds=[],waves=[],px=-999,py=-999,gw=0,gh=0;
function mkGrid(){const k=Math.min(devicePixelRatio||1,2);gw=innerWidth;gh=innerHeight;gc.width=gw*k;gc.height=gh*k;gx.setTransform(k,0,0,k,0,0);const sp=gw<700?26:30;ds=[];for(let b=sp/2;b<gh;b+=sp)for(let a=sp/2;a<gw;a+=sp)ds.push({x:a,y:b,ox:0,oy:0,vx:0,vy:0,c:(((a/260)+(b/220))|0)%6})}
addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY});addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;waves.push({x:px,y:py,t:performance.now()})});['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{if(e.pointerType!=='mouse')px=py=-999}));document.documentElement.addEventListener('pointerleave',()=>px=py=-999);
let still=false;
function grid(now){if(calm&&still)return;still=true;waves=waves.filter(w=>now-w.t<1600);gx.clearRect(0,0,gw,gh);const batch=dotCols.map(()=>new Path2D);
 for(const d of ds){let tx=0,ty=0,boost=0;if(!calm){const dx=d.x-px,dy=d.y-py,q=Math.hypot(dx,dy)||1;if(q<150){const f=(1-q/150)**2;tx=dx/q*f*46;ty=dy/q*f*46;boost=f*3.2}
  for(const w of waves){const a=d.x-w.x,b=d.y-w.y,r=Math.hypot(a,b)||1,age=now-w.t,off=r-age*.65;if(Math.abs(off)<60){const f=(1-Math.abs(off)/60)*(1-age/1600);tx+=a/r*f*26;ty+=b/r*f*26;boost+=f*3}}
  boost+=Math.max(0,Math.sin((d.x+d.y)*.012-now*.0016))*.7}
  d.vx=(d.vx+(tx-d.ox)*.09)*.8;d.vy=(d.vy+(ty-d.oy)*.09)*.8;d.ox+=d.vx;d.oy+=d.vy;const rad=1.7+boost,u=d.x+d.ox,v=d.y+d.oy;batch[d.c].moveTo(u+rad,v);batch[d.c].arc(u,v,rad,0,6.29)}
 batch.forEach((path,i)=>{gx.fillStyle=dotCols[i];gx.fill(path)})}
mkGrid();addEventListener('resize',()=>{mkGrid();still=false});

/* heading shine */
$$('h1,.head h2,.pin-title h2,.panel h2,.jar-head h3').forEach(h=>{const c=document.createElement('span');c.className='sheen';c.setAttribute('aria-hidden','true');c.innerHTML=h.innerHTML.replace(/class="in( hue)?"/g,'');h.classList.add('shiny');h.appendChild(c);
 const run=()=>{if(h.classList.contains('run'))return;h.classList.add('run');sfx.sparkle()};h.addEventListener('pointerenter',run);h.addEventListener('pointerdown',run);c.addEventListener('animationend',()=>h.classList.remove('run'))});

/* certificate cards: spring tilt and pendulum swing, like the ID card */
const certs=$$('.cert,.svc article').map((el,i)=>{const c={el,i,rx:0,ry:0,rz:0,s:1,v:[0,0,0,0],t:[0,0,0,1],on:false,live:false,lx:null};
 el.addEventListener('pointerenter',e=>{c.on=c.live=true;c.lx=e.clientX;c.v[2]+=(e.clientX<el.getBoundingClientRect().left+el.offsetWidth/2?1:-1)*1.3;el.classList.add('hovering')});
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),a=clamp((e.clientX-r.left)/r.width,0,1),b=clamp((e.clientY-r.top)/r.height,0,1);c.t=[(.5-b)*18,(a-.5)*22,0,1.045];c.v[2]+=clamp((e.clientX-(c.lx??e.clientX))*.025,-.6,.6);c.lx=e.clientX;const g=el.querySelector('.glare');g.style.setProperty('--gx',a*100+'%');g.style.setProperty('--gy',b*100+'%')});
 el.addEventListener('pointerleave',()=>{c.on=false;c.t=[0,0,0,1]});el.addEventListener('pointerdown',()=>{c.live=true;c.v[2]+=3;sfx.boing(.5)});return c});
function swing(){if(calm)return;for(const c of certs){if(!c.live)continue;let energy=0;['rx','ry','rz','s'].forEach((k,j)=>{c.v[j]=(c.v[j]+(c.t[j]-c[k])*(j===2?.035:.09))*(j===2?.93:.8);c[k]+=c.v[j];energy+=Math.abs(c.v[j])+Math.abs(c.t[j]-c[k])});
 c.el.style.transform=`perspective(900px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotate(${clamp(c.rz,-9,9)}deg) scale(${c.s})`;if(!c.on&&energy<.02){c.live=false;c.el.style.transform=''}}}

/* clouds: solid puffs, drawn twice side by side so they can drift forever */
function bank(host,pos,layers){const box=document.createElement('div');box.className='clouds '+pos;box.setAttribute('aria-hidden','true');
 layers.forEach(([color,base,rad,speed],n)=>{let seed=n*97+(pos==='top'?5:41);const R=()=>(seed=(seed*16807)%2147483647)/2147483647;let c='';const top=pos==='top';
  for(let a=0;a<1000;a+=rad*.85){const q=rad*(.45+R()*1.05),y=top?base+R()*26-8:150-base-R()*26+8;c+=`<circle cx="${a}" cy="${y}" r="${q}"/><circle cx="${a+q*.7}" cy="${y+(top?q*.35:-q*.35)}" r="${q*.55}"/>`;if(a<q)c+=`<circle cx="${a+1000}" cy="${y}" r="${q}"/>`;if(a>1000-q)c+=`<circle cx="${a-1000}" cy="${y}" r="${q}"/>`}
  const rect=top?`<rect width="1000" height="${base}"/>`:`<rect y="${150-base}" width="1000" height="${base}"/>`;
  box.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 2000 150" preserveAspectRatio="none" style="animation-duration:${speed}s"><g fill="${color}">${rect}${c}</g><g fill="${color}" transform="translate(1000)">${rect}${c}</g></svg>`)});
 host.appendChild(box)}
bank($('#home'),'top',[['#cdbbff',46,44,95],['#cfe8ff',28,40,70],['#ffffff',8,36,50]]);
bank($('.contact .panel'),'bottom',[['#cdbbff',58,46,90],['#cfe8ff',34,42,65],['#ffffff',10,38,45]]);

/* outer space for the projects */
const spc=$('#space'),zx=spc.getContext('2d');let SW=0,SH=0,stars=[],pcam=0,speed=0,shoot=null,inSpace=false;
function mkSpace(){SW=spc.width=pin.clientWidth;SH=spc.height=pin.clientHeight;stars=Array.from({length:SW<700?220:420},(_,i)=>({x:(Math.random()-.5)*2,y:(Math.random()-.5)*2,z:Math.random(),c:['#ffffff','#ffffff','#ffffff','#cdbbff','#b5dcff','#ffe79c','#ffc0df'][i%7]}))}
const ball=(c,d,ring)=>`<svg viewBox="-80 -80 160 160">${ring?`<ellipse rx="74" ry="22" fill="none" stroke="${d}" stroke-width="9" transform="rotate(-18)"/>`:''}<circle r="44" fill="${c}"/><g fill="${d}"><circle cx="-16" cy="-14" r="10"/><circle cx="18" cy="8" r="7"/><circle cx="-6" cy="23" r="5"/></g>${ring?`<path d="M-74 0A74 22 0 0 0 74 0" fill="none" stroke="${d}" stroke-width="9" transform="rotate(-18)"/>`:''}</svg>`;
const rocket=`<svg viewBox="0 0 100 100"><g transform="rotate(40 50 50)"><path d="M41 70q9 30 18 0z" fill="#ffe79c"/><path d="M33 72l8-22v24zM67 72l-8-22v24z" fill="#ffc0df"/><path d="M50 8c15 12 17 38 10 64H40C33 46 35 20 50 8z" fill="#fff"/><circle cx="50" cy="38" r="9" fill="#b5dcff" stroke="#8a6cf0" stroke-width="4"/></g></svg>`;
const planets=[[ball('#ffcab0','#f5a98c',true),6,17,190,1],[ball('#bcefd6','#8fdcb8'),83,66,130,1.6],[ball('#cdbbff','#a890f7'),86,12,80,.6],[ball('#ffc0df','#f59ac8'),9,72,70,2],[rocket,74,40,90,2.4]].map(([svg,x,y,w,depth])=>{const d=document.createElement('div');d.className='planet';d.style.cssText=`--x:${x}%;--y:${y}%;--w:min(${w}px,${w/9}vw + 20px)`;d.innerHTML=svg;d.setAttribute('aria-hidden','true');spc.after(d);return{d,x,y,depth}});
function space(){const r=work.getBoundingClientRect(),vh=innerHeight;const was=inSpace;inSpace=r.top<vh*.45&&r.bottom>vh*.55;if(inSpace!==was){setMusic();if(open)(inSpace?sfx.launch:sfx.leave)()}
 if(r.bottom<0||r.top>vh)return;if(!calm){const k=clamp(1-Math.max(r.top,vh-r.bottom)/vh,0,1);pin.style.clipPath=k<.995?`circle(${12+k*k*100}% at 50% ${r.top>0?38:62}%)`:'none'}
 const cm=calm?0:Math.max(cam,0),dv=cm-pcam;pcam=cm;speed+=(Math.min(Math.abs(dv)*14,1)-speed)*.12;
 zx.fillStyle='#17123a';zx.fillRect(0,0,SW,SH);const cx_=SW/2-mx*40,cy_=SH/2-my*30,F=Math.max(SW,SH)*.32;
 for(const s of stars){if(!calm){s.z-=.0009+dv*.28;if(s.z<=.03){s.z+=.97;s.x=(Math.random()-.5)*2;s.y=(Math.random()-.5)*2}if(s.z>1){s.z-=.97}}
  const u=cx_+s.x/s.z*F,v=cy_+s.y/s.z*F;if(u<0||v<0||u>SW||v>SH)continue;const size=Math.min(3.4,(1-s.z)*2.6+.4),z2=s.z+speed*.09,u2=cx_+s.x/z2*F,v2=cy_+s.y/z2*F;zx.strokeStyle=s.c;zx.lineWidth=size;zx.lineCap='round';zx.beginPath();zx.moveTo(u,v);zx.lineTo(speed>.04?u2:u+.1,speed>.04?v2:v);zx.stroke()}
 if(!calm){if(!shoot&&Math.random()<.006){shoot={x:Math.random()*SW,y:Math.random()*SH*.4,t:0};if(inSpace)sfx.twinkle()}if(shoot){shoot.t++;const a=shoot.x+shoot.t*11,b=shoot.y+shoot.t*5;zx.globalAlpha=1-shoot.t/45;zx.strokeStyle='#fff';zx.lineWidth=2.5;zx.beginPath();zx.moveTo(a,b);zx.lineTo(a-70,b-32);zx.stroke();zx.globalAlpha=1;if(shoot.t>45)shoot=null}}
 planets.forEach(p=>{const off=(cm-2.5)*p.depth;p.d.style.transform=`translate(${(p.x-50)*off*2.2-mx*30*p.depth}px,${(p.y-50)*off*1.2-my*22*p.depth}px) scale(${clamp(1+off*.07,.5,1.7)})`})}
mkSpace();new ResizeObserver(mkSpace).observe(pin);

/* continuous sounds follow the motion: cursor wind, scroll air, rubber strap, space hum */
let ox_=0,oy_=0,oS=scrollY,wv=0,sv=0;
function motion(){const dc=px<-900||ox_<-900?0:Math.hypot(px-ox_,py-oy_);ox_=px;oy_=py;const ds_=Math.abs(scrollY-oS);oS=scrollY;wv+=(Math.min(dc,90)-wv)*.2;sv+=(Math.min(ds_,90)-sv)*.15;if(!live||ac.state!=='running')return;
 const w=fine&&!drag?clamp((wv-5)/55,0,1):0;set(live.cursor.g,w*w*.16+w*.02);set(live.cursor.f,350+wv*26);
 const q=clamp((sv-2)/50,0,1);set(live.scroll.g,q*.2);set(live.scroll.f,180+sv*14);
 const t=tension(),mv=drag?clamp(wv/30,0,1):0;set(live.rubber.g,drag?t*.03+mv*.022:0,.03);set(live.rubber.o,330+t*760+mv*70+Math.random()*10,.05);set(live.rubber.f,1200+t*3200,.05);
 set(live.hum.g,inSpace&&open?.075:0,.5);set(live.hum2.g,inSpace&&open?.03+speed*.05:0,.4);set(live.hum.o,55+speed*60,.2)}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});

/* stats: four spin wheels with rolling digits */
const wheelCols=['#cdbbff','#ffc0df','#ffcab0','#ffe79c','#bcefd6','#b5dcff'];
const wheels=$$('.wheel').map((el,i)=>{const sv_=el.querySelector('svg');let h='';for(let j=0;j<12;j++){const a=j*Math.PI/6,b=a+Math.PI/6;h+=`<path d="M0 0L${48*Math.cos(a)} ${48*Math.sin(a)}A48 48 0 0 1 ${48*Math.cos(b)} ${48*Math.sin(b)}Z" fill="${wheelCols[(j+i)%6]}"/><circle cx="${43*Math.cos(a)}" cy="${43*Math.sin(a)}" r="2" fill="#fff"/>`}sv_.innerHTML=`<g>${h}</g><circle r="48" fill="none" stroke="#fff" stroke-width="3"/>`;
 const box=el.querySelector('b'),strips=[];let d=0;for(const ch of el.dataset.v){if(ch==='.'){box.append('.');continue}const reel=document.createElement('span');reel.className='reel';const n=20+d*10+ +ch;reel.innerHTML='<i>'+Array.from({length:n+1},(_,q)=>`<em>${q%10}</em>`).join('')+'</i>';box.appendChild(reel);const strip=reel.firstChild;strip.style.transform=`translateY(${-n}em)`;strips.push({strip,n});d++}
 const w={el,i,g:sv_.firstChild,disc:el.querySelector('.disc'),strips,start:0,dur:2600+i*380,seg:0,kick:0};el.addEventListener('click',()=>spin(w));return w});
function spin(w,delay=0){if(calm)return;w.start=performance.now()+delay;w.seg=0;w.el.classList.remove('done');w.strips.forEach(q=>q.strip.style.transform='translateY(0)')}
let wheelsSeen=false,wheelsArmed=true;const numTile=$('.t-num');
new IntersectionObserver(e=>{const v=e[0];wheelsSeen=v.intersectionRatio>.45;if(!v.isIntersecting)wheelsArmed=true},{threshold:[0,.5]}).observe(numTile);
function spinWheels(){const now=performance.now();if(wheelsSeen&&wheelsArmed&&done_){wheelsArmed=false;wheels.forEach(w=>spin(w,w.i*110))}
 for(const w of wheels){w.kick*=.8;if(w.start&&now>=w.start){const t=clamp((now-w.start)/w.dur,0,1),e=1-(1-t)**3.4,deg=e*(1440+w.i*180);w.g.style.transform=`rotate(${deg}deg)`;w.strips.forEach(q=>q.strip.style.transform=`translateY(${-q.n*e}em)`);
   const seg=deg/30|0;if(seg!==w.seg){w.seg=seg;w.kick=-24;if(every('spin',42))sfx.spinTick()}
   if(t>=1){w.start=0;w.el.classList.add('done');sfx.ding(w.i)}}
  w.disc.style.setProperty('--kick',w.kick.toFixed(1)+'deg')}}

/* work experience: colour floods in from the pointer, badge pops, sparks fly */
const badges=['<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M4 7.500l8 4.500 8-4.500M12 12v9"/>','<path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 013 0l.5.5a2.100 2.100 0 010 3L8.500 19z"/><path d="M14 6.500l3.500 3.500"/>','<ellipse cx="12" cy="5.500" rx="8" ry="3"/><path d="M4 5.500v13c0 1.700 3.600 3 8 3s8-1.300 8-3v-13M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>'];
$$('.job').forEach((el,i)=>{el.insertAdjacentHTML('afterbegin','<div class="fill" aria-hidden="true"></div>');el.insertAdjacentHTML('beforeend',`<div class="badge" aria-hidden="true"><svg viewBox="0 0 24 24">${badges[i]}</svg></div>`);el.tabIndex=0;
 const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,r]};
 const on=(x_,y_)=>{if(el.classList.contains('lit'))return;el.style.setProperty('--mx',x_+'px');el.style.setProperty('--my',y_+'px');el.classList.add('lit');sfx.job(i);if(!calm)for(let n=0;n<14;n++){const q=document.createElement('i');q.className='spark';q.style.left=x_+'px';q.style.top=y_+'px';el.appendChild(q);const a=Math.random()*6.29,d=40+Math.random()*110;q.animate([{transform:'scale(.4)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(${1+Math.random()}) rotate(180deg)`,opacity:0}],{duration:650+Math.random()*450,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'}).onfinish=()=>q.remove()}};
 const off=()=>{el.classList.remove('lit');el.style.transform=''};
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){const[a,b]=at(e);on(a,b)}});
 el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm)return;const[a,b,r]=at(e);el.style.transform=`perspective(1100px) rotateX(${(.5-b/r.height)*5}deg) rotateY(${(a/r.width-.5)*4}deg)`});
 el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')off()});
 el.addEventListener('click',e=>{if(e.pointerType==='mouse')return;if(el.classList.contains('lit'))off();else{const[a,b]=at(e);on(a,b)}});
 el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))on(40,40)});el.addEventListener('blur',off)});

$('#copy').onclick=async e=>{const b=e.currentTarget,m=$('#mail'),t='andrewgeorge0619@gmail.com';try{await navigator.clipboard.writeText(t);m.textContent='Email copied';b.classList.add('ok');sfx.coin()}catch{getSelection().selectAllChildren(m)}setTimeout(()=>{m.textContent=t;b.classList.remove('ok')},2200)};

/* mobile drawer + doodles */
const burger=$('#burger'),scrim=$('#scrim'),dk=$('#dock');
const menu=o=>{dk.classList.toggle('open',o);scrim.classList.toggle('on',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu')};
burger.onclick=()=>menu(!dk.classList.contains('open'));scrim.onclick=()=>menu(false);
$$('.dock a').forEach(a=>a.addEventListener('click',()=>menu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});addEventListener('resize',()=>{if(innerWidth>860)menu(false)});

let acc=0,prev=performance.now();
(function loop(now=prev){acc=Math.min(acc+now-prev,50);prev=now;while(acc>=16.6){if(vis&&!calm)sim();if(eng&&jarOn)Matter.Engine.update(eng,16.6);acc-=16.6}
 if(calm&&!loop.once){sim();loop.once=1}
 if(eng&&jarOn)drawJar();grid(now);
 tunnel();space();swing();drawWall();spinWheels(now);motion();spy();sbar();rx+=(cx-rx)*.18;ry+=(cy-ry)*.18;dot.style.transform=`translate(${cx}px,${cy}px)`;cur.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(loop)})();
})();
