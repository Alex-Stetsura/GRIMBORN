// GRIMBORN | audio
/* Six distinct procedural dark-fantasy compositions with smooth transitions. */
const soundtrack = (() => {
 let ctx=null, master=null, buses=[], active=0, timer=null, transitionTimer=null, mode="ambient", step=0;
 let enabled=true, volume=.28, playing=false, themeIndex=0;
 const themes=[
  {name:"Ashen Keep",roots:[55,65.41,73.42,61.74,55,49,58.27,65.41],scale:[1,1.19,1.5,1.34,1.12,1.5,1.78,1.34],pulse:1450,colour:0,bass:"triangle",lead:"sine",motif:[0,2,4,2,5,4,2,1],rhythm:2},
  {name:"Sunken Cathedral",roots:[49,58.27,65.41,73.42,55,65.41,58.27,49],scale:[1,1.2,1.5,1.26,1.12,1.5,1.68,1.26],pulse:1650,colour:1,bass:"sine",lead:"triangle",motif:[0,3,5,4,2,5,3,1],rhythm:3},
  {name:"The Hollow March",roots:[65.41,73.42,82.41,73.42,61.74,65.41,55,61.74],scale:[1,1.12,1.34,1.5,1.34,1.12,1.5,1.78],pulse:1250,colour:2,bass:"sawtooth",lead:"sine",motif:[0,1,3,5,3,1,4,2],rhythm:1},
  {name:"Forgotten Throne",roots:[55,61.74,73.42,82.41,73.42,65.41,58.27,55],scale:[1,1.26,1.5,1.78,1.5,1.34,1.12,1.26],pulse:1750,colour:3,bass:"triangle",lead:"sawtooth",motif:[0,4,2,6,5,3,1,4],rhythm:4},
  {name:"The Black Reliquary",roots:[46.25,55,61.74,69.3,58.27,51.91,46.25,41.2],scale:[1,1.2,1.42,1.5,1.78,1.5,1.34,1.12],pulse:1350,colour:4,bass:"sawtooth",lead:"triangle",motif:[0,5,2,4,7,4,2,1],rhythm:2},
  {name:"Crown of Cinders",roots:[58.27,69.3,77.78,87.31,73.42,65.41,58.27,51.91],scale:[1,1.25,1.5,1.68,1.34,1.12,1.5,1.78],pulse:1500,colour:5,bass:"sine",lead:"sawtooth",motif:[0,3,6,4,1,5,2,7],rhythm:1}
 ];
 function init(){
  if(ctx)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ctx=new AC();master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination);
  buses=[ctx.createGain(),ctx.createGain()];
  buses.forEach((b,i)=>{b.gain.value=i===0?0.62:0;b.connect(master);});
 }
 function note(bus,freq,dur,type,level,at,cutoff){
  const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  o.type=type;o.frequency.setValueAtTime(freq,at);f.type="lowpass";f.frequency.value=cutoff;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+.55);
  g.gain.setTargetAtTime(.0001,at+dur*.58,.85);o.connect(f);f.connect(g);g.connect(buses[bus]);
  o.start(at);o.stop(at+dur);
 }
 function hit(){
  if(!ctx||!enabled||!playing)return;
  const theme=themes[themeIndex],i=step%8,bar=Math.floor(step/4),root=theme.roots[bar%theme.roots.length],t=ctx.currentTime,b=active;
  // Driving percussion layer: kick on the downbeat, snare on the backbeat, tight hats between.
  const kick=ctx.createOscillator(),kg=ctx.createGain();kick.type="sine";kick.frequency.setValueAtTime(112,t);kick.frequency.exponentialRampToValueAtTime(43,t+.13);kg.gain.setValueAtTime(.0001,t);kg.gain.exponentialRampToValueAtTime(.105,t+.008);kg.gain.exponentialRampToValueAtTime(.0001,t+.19);kick.connect(kg);kg.connect(buses[b]);kick.start(t);kick.stop(t+.2);
  if(i%2===1){const sn=ctx.createOscillator(),sg=ctx.createGain(),sf=ctx.createBiquadFilter();sn.type="triangle";sn.frequency.value=185;sf.type="highpass";sf.frequency.value=850;sg.gain.setValueAtTime(.0001,t);sg.gain.exponentialRampToValueAtTime(.035,t+.008);sg.gain.exponentialRampToValueAtTime(.0001,t+.11);sn.connect(sf);sf.connect(sg);sg.connect(buses[b]);sn.start(t);sn.stop(t+.12);}
  if(i%2===0){const hat=ctx.createOscillator(),hg=ctx.createGain(),hf=ctx.createBiquadFilter();hat.type="square";hat.frequency.value=7600;hf.type="highpass";hf.frequency.value=6200;hg.gain.setValueAtTime(.0001,t);hg.gain.exponentialRampToValueAtTime(.009,t+.003);hg.gain.exponentialRampToValueAtTime(.0001,t+.045);hat.connect(hf);hf.connect(hg);hg.connect(buses[b]);hat.start(t);hat.stop(t+.05);}
  const degree=theme.motif[i],tone=theme.scale[degree%theme.scale.length];
  // Six arrangements with deliberately different rhythm, register and harmonic density.
  if(theme.colour===0){
   // Ashen Keep: slow, solemn organ-like chords.
   note(b,root*.5,4.8,"sine",.075,t,260);
   if(i%2===0){note(b,root,3.8,"triangle",.034,t+.12,520);note(b,root*1.5,3.4,"sine",.025,t+.18,900);}
   if(i===0||i===4)note(b,root*2,4.2,"triangle",.021,t+.42,1450);
   if(i===6)note(b,root*tone,2.4,"sine",.018,t+.25,1100);
  }else if(theme.colour===1){
   // Sunken Cathedral: bright, sparse bell-like arpeggios over a soft drone.
   note(b,root*.5,4.2,"sine",.044,t,330);
   note(b,root*tone*2,2.1,"sine",.043,t+.08,3000);
   if(i%2===1)note(b,root*3*theme.scale[(degree+2)%8],1.7,"triangle",.027,t+.28,3600);
   if(i===0||i===3||i===6)note(b,root*4,2.8,"sine",.022,t+.5,4200);
  }else if(theme.colour===2){
   // The Hollow March: driving, clipped low pulses and a hard rhythmic accent.
   note(b,root*.5,1.05,"sawtooth",.064,t,210);
   if(i%2===0)note(b,root,0.8,"square",.032,t+.06,620);
   if(i%4===0)note(b,root*2,1.0,"square",.026,t+.18,1150);
   if(i===2||i===6)note(b,root*1.5,1.1,"sawtooth",.022,t+.12,850);
   note(b,root*tone,1.25,"triangle",.018,t+.35,1300);
  }else if(theme.colour===3){
   // Forgotten Throne: wide sustained cinematic pads and a slow high counterline.
   note(b,root*.5,6.2,"sawtooth",.036,t,520);
   note(b,root*.75,5.6,"triangle",.032,t+.15,780);
   if(i===0||i===4)note(b,root*1.5,5.0,"sine",.028,t+.3,1250);
   if(i%2===0)note(b,root*tone*2,3.2,"triangle",.021,t+.55,2200);
  }else if(theme.colour===4){
   // The Black Reliquary: sub-bass dread, irregular knocks and dissonant upper notes.
   note(b,root*.25,3.4,"sawtooth",.085,t,150);
   if(i===0||i===3||i===7)note(b,root*.5,1.15,"square",.038,t+.08,260);
   if(i===2||i===6)note(b,root*1.42,2.2,"sawtooth",.025,t+.22,700);
   if(i===4)note(b,root*2.1,1.6,"triangle",.021,t+.1,1250);
  }else{
   // Crown of Cinders: quicker, rising arpeggio with bright metallic upper voices.
   note(b,root*.5,2.4,"triangle",.042,t,420);
   note(b,root*tone*2,1.45,"sawtooth",.031,t+.04,2100);
   note(b,root*theme.scale[(degree+2)%8]*3,1.25,"triangle",.028,t+.24,3400);
   if(i%2===0)note(b,root*4,1.15,"sine",.023,t+.42,4200);
   if(i===7)note(b,root,2.2,"sawtooth",.026,t+.1,850);
  }
  if(mode==="boss"){
   note(b,root*.25,1.9,"sawtooth",.07,t,190);
   if(i%2===0)note(b,root*1.5,1.5,"square",.035,t+.12,900);
   if(i%4===0)note(b,root*2,2.0,"triangle",.028,t+.28,1500);
  }
  step++;
 }
 function playSfx(kind="normal",critical=false){
  if(!ctx||!enabled||!playing)return;
  const now=ctx.currentTime;
  const presets={
   normal:{a:520,b:115,w:"triangle",level:.23,dur:.13,filter:2100,noise:.13,nf:1900},
   fire:{a:145,b:38,w:"sawtooth",level:.25,dur:.27,filter:900,noise:.23,nf:1150},
   spear:{a:1250,b:230,w:"triangle",level:.25,dur:.19,filter:5600,noise:.18,nf:4700},
   poison:{a:185,b:48,w:"sine",level:.27,dur:.22,filter:780,noise:.3,nf:620},
   ice:{a:2100,b:360,w:"sine",level:.28,dur:.25,filter:7200,noise:.27,nf:5700},
   gust:{a:420,b:55,w:"sawtooth",level:.23,dur:.25,filter:1050,noise:.24,nf:1050},
   dragon:{a:95,b:360,w:"square",level:.25,dur:.25,filter:1450,noise:.2,nf:720},
   lightning:{a:2450,b:105,w:"square",level:.29,dur:.2,filter:6200,noise:.3,nf:4800},
   melee:{a:260,b:62,w:"triangle",level:.25,dur:.14,filter:1300,noise:.18,nf:1500}
  };
  const q=presets[kind]||presets.normal,boost=critical?1.12:1;
  const tone=(a,b,w,level,dur,filter,delay=0)=>{
   const at=now+delay,o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
   o.type=w;o.frequency.setValueAtTime(a,at);
   o.frequency.exponentialRampToValueAtTime(Math.max(28,b),at+dur);
   f.type="lowpass";f.frequency.setValueAtTime(filter,at);
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level*boost,at+.006);
   g.gain.exponentialRampToValueAtTime(.0001,at+dur+.055);
   o.connect(f);f.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.07);
  };
  const noise=(level,filter,dur,delay=0,band="bandpass")=>{
   const at=now+delay,n=Math.max(1,Math.floor(ctx.sampleRate*dur));
   const buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
   src.buffer=buffer;f.type=band;f.frequency.setValueAtTime(filter,at);f.Q.value=kind==="ice"?1.5:.75;
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level*boost,at+.004);
   g.gain.exponentialRampToValueAtTime(.0001,at+dur);
   src.connect(f);f.connect(g);g.connect(master);src.start(at);src.stop(at+dur+.012);
  };
  tone(q.a,q.b,q.w,q.level,q.dur,q.filter);
  noise(q.noise,q.nf,kind==="ice"?.11:kind==="poison"?.15:.085,.002);
  if(kind==="poison"){
   tone(115,42,"sine",.31,.2,520,.012);
   tone(760,230,"sine",.16,.11,1250,.075);
   tone(490,170,"triangle",.12,.09,900,.14);
   noise(.22,420,.12,.025,"lowpass");
  }else if(kind==="ice"){
   tone(2850,720,"sine",.24,.16,7600,.008);
   tone(1680,360,"triangle",.17,.2,5100,.035);
   tone(3400,1450,"sine",.12,.12,7600,.075);
   noise(.28,6400,.12,.006);
  }else if(kind==="lightning"){
   noise(.34,5200,.055,.002);
   tone(3100,190,"sawtooth",.26,.13,6800,.004);
   tone(740,95,"square",.17,.19,1900,.025);
   tone(120,42,"sine",.2,.22,480,.045);
  }else if(kind==="fire"){
   noise(.3,1550,.17,.018);
   tone(82,38,"sawtooth",.18,.2,650,.025);
  }else if(kind==="dragon"){
   tone(72,34,"sawtooth",.24,.22,540,.012);
   noise(.2,780,.12,.02);
  }else if(kind==="spear"){
   tone(1750,280,"sine",.18,.14,6500,.018);
  }else if(kind==="gust"){
   noise(.3,1150,.2,.012);
   tone(520,65,"sawtooth",.16,.23,1450,.02);
  }
 }
 function schedule(){clearInterval(timer);hit();timer=setInterval(hit,mode==="boss"?1250:themes[themeIndex].pulse);}
 function planTransition(){clearTimeout(transitionTimer);if(!playing||mode==="boss")return;
  transitionTimer=setTimeout(()=>{if(!playing||mode==="boss")return;crossfadeTheme();},65000);
 }
 function crossfadeTheme(){
  if(!ctx||!playing||!enabled)return;
  const next=1-active,old=active,now=ctx.currentTime;
  themeIndex=(themeIndex+1)%themes.length;step=0;active=next;
  buses[next].gain.cancelScheduledValues(now);buses[old].gain.cancelScheduledValues(now);
  buses[next].gain.setValueAtTime(Math.max(.0001,buses[next].gain.value),now);
  buses[next].gain.linearRampToValueAtTime(.62,now+12);
  buses[old].gain.setValueAtTime(buses[old].gain.value,now);buses[old].gain.linearRampToValueAtTime(0,now+12);
  schedule();planTransition();
 }
 function start(next){init();if(!ctx)return;mode=next||"ambient";themeIndex=(themeIndex+1)%themes.length;playing=true;step=0;ctx.resume();
  buses[0].gain.setValueAtTime(.62,ctx.currentTime);buses[1].gain.setValueAtTime(0,ctx.currentTime);active=0;
  schedule();if(mode!=="boss")planTransition();
 }
 function setMode(next){if(mode===next)return;mode=next;if(ctx&&playing&&enabled){schedule();if(mode==="boss")clearTimeout(transitionTimer);else planTransition();}}
 function pause(){if(!ctx)return;playing=false;clearInterval(timer);clearTimeout(transitionTimer);
  const now=ctx.currentTime;buses.forEach(b=>{b.gain.cancelScheduledValues(now);b.gain.setTargetAtTime(0,now,.18);});}
 function resume(){if(!ctx)return;playing=true;ctx.resume();if(enabled){const now=ctx.currentTime;buses.forEach((b,i)=>b.gain.setTargetAtTime(i===active?.62:0,now,.7));schedule();if(mode!=="boss")planTransition();}}
 function setEnabled(v){enabled=!!v;if(!ctx)return;if(enabled){resume();}else{pause();}}
 function setVolume(v){volume=Math.max(0,Math.min(1,Number(v)));if(ctx)master.gain.setTargetAtTime(volume,ctx.currentTime,.08);}
 return {start,setMode,pause,resume,setEnabled,setVolume,playSfx};
})();
window.soundtrack=soundtrack;
