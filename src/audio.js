/* Fifteen original 120-second dark-fantasy cues, plus the title lament.
 * The score follows simulation time; audio synthesis itself follows the audio clock. */
const soundtrack = (() => {
 let ctx=null, master=null, effects=null, noiseBuffer=null, buses=[], active=0, timer=null, mode="ambient", step=0;
 let enabled=true, effectsEnabled=true, volume=.28, playing=false, themeIndex=0, runClock=0, scoreMap=null;
 const TRACK_SECONDS=120, MUSIC_GAIN=1.15;
 let unlockBuffer=null,needsRecovery=false;
 // The game suspension handler already pauses a run and level-up panel.
 // Menu music has its own intent: retain the selected score and beat phase,
 // but do not schedule audio while the page is hidden or parked in BFCache.
 let pageObscured=typeof document!=="undefined"&&!!document.hidden;
 const menuSuppressed=()=>mode==="menu"&&pageObscured;
 // Individual melodies, harmonic journeys, meters, tempos and instrumental colours.
 // MIDI roots: D minor, C minor, etc.; motifs are semitone intervals relative to each chord.
 const themes=[
  {name:"Ashen Keep",roots:[38,38,34,41,38,36,33,38],harmony:[0,0,1,1,0,0,2,0],motif:[7,10,3,null,2,0,-2,null],beat:.92,meter:4,colour:0,drum:0},
  {name:"Sunken Cathedral",roots:[36,39,32,34,36,41,31,36],harmony:[0,1,1,2,0,0,2,0],motif:[12,7,null,3,14,10,null,0],beat:1.04,meter:3,colour:1,drum:0},
  {name:"The Hollow March",roots:[40,40,36,38,40,43,35,40],harmony:[0,2,1,1,0,0,2,0],motif:[0,7,3,0,-2,3,1,0],beat:.72,meter:4,colour:2,drum:2},
  {name:"Forgotten Throne",roots:[33,36,38,34,33,41,35,33],harmony:[0,1,0,1,0,1,2,0],motif:[3,null,7,10,12,null,8,7],beat:.84,meter:6,colour:3,drum:1},
  {name:"Black Reliquary",roots:[34,34,31,32,29,34,33,34],harmony:[3,0,3,1,0,0,2,3],motif:[1,null,-5,6,null,1,-1,0],beat:1.13,meter:5,colour:4,drum:1},
  {name:"Crown of Cinders",roots:[37,40,33,35,37,42,36,37],harmony:[0,1,1,2,0,0,3,0],motif:[7,3,0,3,10,7,1,0],beat:.68,meter:4,colour:2,drum:2},
  {name:"The Widow's Crypt",roots:[35,38,31,33,35,40,34,35],harmony:[0,1,1,0,0,0,3,0],motif:[15,14,12,null,7,5,3,null],beat:.96,meter:3,colour:0,drum:0},
  {name:"Beneath the Hollow Earth",roots:[31,32,31,37,34,32,30,31],harmony:[0,3,0,3,0,0,2,0],motif:[-5,0,null,1,6,null,-2,0],beat:1.08,meter:5,colour:4,drum:1},
  {name:"Choir of the Forsaken",roots:[39,36,34,31,39,41,34,39],harmony:[0,1,0,1,0,0,2,0],motif:[7,null,12,10,7,3,null,2],beat:.88,meter:4,colour:3,drum:0},
  {name:"Blood on the Altar",roots:[42,42,38,40,35,37,41,42],harmony:[0,3,1,0,0,0,2,0],motif:[0,3,7,6,3,1,0,-2],beat:.62,meter:6,colour:2,drum:3},
  {name:"Bell of Mourning",roots:[37,33,40,35,37,42,32,37],harmony:[0,1,0,2,0,0,3,0],motif:[12,null,null,7,3,null,8,7],beat:1.18,meter:4,colour:1,drum:0},
  {name:"Wolves in the Mist",roots:[40,35,38,36,40,41,39,40],harmony:[0,0,1,1,0,3,2,0],motif:[5,7,0,null,3,0,1,-2],beat:.71,meter:5,colour:0,drum:2},
  {name:"The Last Ossuary",roots:[32,35,30,27,32,38,31,32],harmony:[0,1,0,0,3,3,2,0],motif:[6,0,-5,null,1,6,3,null],beat:.89,meter:3,colour:4,drum:1},
  {name:"Night of the Fallen",roots:[38,41,36,34,38,43,37,38],harmony:[0,1,0,1,0,0,2,0],motif:[0,7,10,14,12,10,7,3],beat:.65,meter:4,colour:3,drum:3},
  {name:"Requiem at the Black Gate",roots:[36,32,39,34,36,41,31,36],harmony:[0,1,1,2,0,0,3,0],motif:[12,10,7,3,2,0,-5,null],beat:1.1,meter:6,colour:1,drum:2}
 ];
 const titleTheme={name:"Grimborn — A Deathless Lament",roots:[33,33,36,38,34,33,31,33],harmony:[0,0,1,0,1,0,2,0],motif:[12,7,3,null,10,7,2,0],beat:1.16,meter:4,colour:3,drum:0};
 // The original authored score is unchanged: each land simply traverses
 // the same fifteen complete cues in its own order. Forest keeps the exact
 // established order. Capture the selected land when the actual run starts.
 const scoreOrder=Object.freeze([
  [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14], // Forest: existing score
  [7,4,10,12,1,6,2,8,11,3,5,0,9,13,14], // Cave: hollow earth, relics
  [9,6,11,10,2,13,4,5,8,0,1,12,3,7,14], // Bloody village: altar, crypt, mist
  [6,7,4,1,11,10,12,3,8,2,0,5,13,9,14], // Swamp: mourning, drowned spaces
  [5,0,2,13,9,3,11,10,4,1,6,12,8,7,14], // Fortress: cinders, keep, march
  [8,1,10,4,6,3,12,7,0,2,11,13,5,9,14], // Cathedral: choir, bells
  [12,6,3,4,10,7,1,8,2,11,0,5,9,13,14], // Necropolis: ossuary, throne
  [14,4,7,3,12,13,1,8,10,6,11,2,0,5,9]  // Abyss: black gate, final pressure
 ].map(order=>Object.freeze(order)));
 const selectedTrack=()=>scoreOrder[scoreMap??0][themeIndex];
 const currentTheme=()=>themes[selectedTrack()];
 const hz=m=>440*Math.pow(2,(m-69)/12);
 let instruments={};
 function init(){
  if(ctx)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{ctx=new AC();}catch(e){return;}
  master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination);
  effects=ctx.createGain();effects.gain.value=.85;
  if(typeof ctx.createDynamicsCompressor==="function"){
   const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-14;compressor.knee.value=18;
   compressor.ratio.value=5;compressor.attack.value=.004;compressor.release.value=.15;
   effects.connect(compressor);compressor.connect(master);
  }else effects.connect(master);
  buses=[ctx.createGain(),ctx.createGain()];
  buses.forEach((b,i)=>{b.gain.value=i===0?MUSIC_GAIN:0;b.connect(master);});
  if(ctx.createPeriodicWave){
   // Harmonic profiles deliberately avoid square-wave chip tones.
   for(const [name,partials] of Object.entries({
    cello:[0,1,.46,.20,.14,.08,.05,.025],choir:[0,1,.14,.38,.07,.17,.025,.065],
    organ:[0,1,.06,.22,.025,.055,.01],bell:[0,1,.07,.25,.13,.09,.04,.025,.03],
    reed:[0,1,.31,.44,.12,.17,.05,.07],skin:[0,1,.45,.27,.12,.07]
   }))instruments[name]=ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
  }
  // Recover the beat clock after iOS interruption/backgrounding, not just resume().
  if(typeof ctx.addEventListener==="function")ctx.addEventListener("statechange",contextChanged);
 }
 function timbre(o,patch){if(instruments[patch]&&o.setPeriodicWave)o.setPeriodicWave(instruments[patch]);else o.type=patch==="cello"||patch==="reed"||patch==="skin"?"triangle":"sine";}
 function note(bus,midi,dur,patch,level,at,cutoff,attack=.35){
  const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  timbre(o,patch);const freq=hz(midi);o.frequency.setValueAtTime(freq,at);
  if(patch==="cello"||patch==="choir")o.frequency.linearRampToValueAtTime(freq*1.003,at+dur*.65);
  f.type="lowpass";f.frequency.value=cutoff;f.Q.value=.55;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+Math.min(attack,dur*.32));
  g.gain.setValueAtTime(level*.72,at+dur*.65);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  o.connect(f);f.connect(g);g.connect(buses[bus]);o.start(at);o.stop(at+dur+.01);
 }
 function warDrum(bus,at,heavy){
  const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();timbre(o,"skin");
  o.frequency.setValueAtTime(heavy?84:132,at);o.frequency.exponentialRampToValueAtTime(heavy?43:67,at+.20);
  f.type="lowpass";f.frequency.value=heavy?440:780;
  envelope(g.gain,at,heavy?.105:.055,heavy?.46:.30);
  o.connect(f);f.connect(g);g.connect(buses[bus]);o.start(at);o.stop(at+.48);
 }
 function hit(){
  if(!ctx||!enabled||!playing||menuSuppressed()||(ctx.state&&ctx.state!=="running"))return;
  const menu=mode==="menu",q=menu?titleTheme:currentTheme(),i=step%q.meter,bar=Math.floor(step/q.meter),section=menu?Math.floor(bar/8)%4:Math.min(3,Math.floor((runClock%TRACK_SECONDS)/30));
  const root=q.roots[bar%8],kind=q.harmony[bar%8],third=kind===1?4:kind===2?5:3,fifth=kind===3?6:7,t=ctx.currentTime,b=active,beat=q.beat;
  const layers=[["cello","reed"],["organ","bell"],["cello","reed"],["choir","cello"],["reed","organ"]][q.colour];
  const down=i===0;
  // Four sections progressively add counter-melody, rhythmic pressure, then a sparse cadence.
  if(down){
   note(b,root-12,beat*q.meter+1,"organ",.053,t,300,.4);
   note(b,root,beat*q.meter+1,layers[0],.042,t+.03,790,.48);
   note(b,root+third,beat*q.meter+.6,layers[0],.032,t+.09,1100,.55);
   if(q.colour!==4||section>0)note(b,root+fifth,beat*q.meter+.4,q.colour===3?"choir":"cello",.029,t+.12,950,.6);
  }
  const pos=(step+(section===2?2:0))%q.motif.length,interval=q.motif[pos];
  if(interval!==null&&(section!==3||i%2===0)){
   const octave=q.colour===1?12:0,lead=layers[1];
   note(b,root+interval+octave,beat*(q.colour===1?1.9:1.35),lead,.037,t+.045,q.colour===1?1900:1300,lead==="bell"?.035:.22);
  }
  if(section>=1&&section<3&&(i===1||i===q.meter-1)){
   note(b,root+12+(i===1?fifth:third),beat*2.15,"choir",.024,t+.16,1500,.4);
  }
  if(!menu){
   const drum=q.drum+(mode==="boss"?1:0);
   if(drum&&(down||(drum>=2&&i===q.meter-2)||(drum>=3&&section!==0&&i===1)))warDrum(b,t,down);
   if(mode==="boss"&&i===1)note(b,root-5,beat*2.4,"reed",.052,t,530,.27);
  }
  step++;
 }
 // Distinct material effects use a dedicated bus; no music-derived voices overlap combat cues.
 // No sound path uses gameplay Math.random() or allocates a noise PCM buffer per hit.
 const impact={
  raven:{a:497,b:84,w:"triangle",level:.20,dur:.15,filter:2300,n:.18,nf:1620},
  graveChain:{a:1370,b:310,w:"triangle",level:.24,dur:.24,filter:2900,n:.20,nf:2170},
  funeralLantern:{a:96,b:41,w:"sawtooth",level:.21,dur:.30,filter:760,n:.20,nf:580},
  ashasArc:{a:495,b:157,w:"sine",level:.20,dur:.23,filter:2800,n:.11,nf:1240},
  leinadWeb:{a:332,b:66,w:"triangle",level:.18,dur:.19,filter:1150,n:.19,nf:930},
  leinadClaw:{a:860,b:83,w:"triangle",level:.23,dur:.14,filter:3200,n:.24,nf:2450},
  chapaEcho:{a:112,b:37,w:"triangle",level:.19,dur:.22,filter:680,n:.17,nf:420},
  ashasStorm:{a:700,b:86,w:"sawtooth",level:.20,dur:.28,filter:1600,n:.14,nf:900},
  leinadPounce:{a:385,b:46,w:"square",level:.25,dur:.24,filter:1250,n:.18,nf:1510},
  chapaRoar:{a:74,b:30,w:"triangle",level:.25,dur:.32,filter:450,n:.2,nf:370},
  hex:{a:940,b:95,w:"sawtooth",level:.12,dur:.22,filter:1800,n:.08,nf:1300},
  normal:{a:520,b:115,w:"triangle",level:.20,dur:.13,filter:2100,n:.11,nf:1900},
  melee:{a:260,b:62,w:"triangle",level:.23,dur:.14,filter:1300,n:.16,nf:2150},
  magic:{a:830,b:165,w:"triangle",level:.20,dur:.24,filter:2700,n:.11,nf:1600},
  arrow:{a:1550,b:410,w:"triangle",level:.17,dur:.085,filter:4500,n:.13,nf:3100},
  bat:{a:1180,b:220,w:"sawtooth",level:.12,dur:.19,filter:2400,n:.10,nf:1100},
  fire:{a:145,b:38,w:"sawtooth",level:.22,dur:.27,filter:900,n:.20,nf:1150},
  spear:{a:1250,b:230,w:"triangle",level:.21,dur:.19,filter:5600,n:.15,nf:4700},
  poison:{a:185,b:48,w:"sine",level:.24,dur:.22,filter:780,n:.20,nf:620},
  ice:{a:2100,b:360,w:"sine",level:.25,dur:.25,filter:7200,n:.22,nf:5700},
  gust:{a:420,b:55,w:"sawtooth",level:.16,dur:.25,filter:1050,n:.21,nf:1050},
  dragon:{a:95,b:360,w:"square",level:.19,dur:.25,filter:1450,n:.16,nf:720},
  lightning:{a:2450,b:105,w:"square",level:.24,dur:.2,filter:6200,n:.23,nf:4800},
  blades:{a:1180,b:255,w:"triangle",level:.23,dur:.16,filter:4500,n:.18,nf:3150},
  multishot:{a:890,b:275,w:"triangle",level:.18,dur:.16,filter:3700,n:.16,nf:2300},
  chakram:{a:1850,b:550,w:"triangle",level:.21,dur:.15,filter:5200,n:.12,nf:2800},
  runeMine:{a:310,b:58,w:"square",level:.16,dur:.22,filter:980,n:.17,nf:1500},
  hammer:{a:105,b:31,w:"triangle",level:.27,dur:.30,filter:660,n:.22,nf:620},
  vortex:{a:270,b:43,w:"sawtooth",level:.17,dur:.32,filter:1150,n:.15,nf:850},
  boneShield:{a:910,b:180,w:"square",level:.13,dur:.18,filter:2700,n:.17,nf:2350},
  voidBeam:{a:410,b:1700,w:"sawtooth",level:.16,dur:.22,filter:2900,n:.12,nf:3500},
  dawnWard:{a:740,b:1970,w:"sine",level:.16,dur:.26,filter:4300,n:.05,nf:1100},
  morbius:{a:170,b:48,w:"sawtooth",level:.25,dur:.36,filter:1050,n:.15,nf:700}
 };
 // A cast is a different sound from a hit; these signatures belong to each weapon.
 const cast={
  raven:[220,81,"sawtooth",.14,.20,970,.11,950],
  graveChain:[1570,390,"triangle",.13,.19,3400,.13,2500],
  funeralLantern:[110,58,"sawtooth",.12,.25,660,.17,700],
  ashasArc:[275,788,"sine",.14,.20,2100,.07,1450],
  leinadWeb:[215,435,"square",.10,.19,920,.15,1140], // tensioning silk and abrupt release
  leinadClaw:[430,102,"square",.13,.16,2200,.15,2780],
  melee:[185,70,"triangle",.16,.16,980,.18,2200],       // heavy axe and displaced air
  magic:[190,710,"sine",.16,.22,1800,.035,900],        // rising violet spell
  arrow:[760,290,"triangle",.14,.095,2100,.055,3600],  // plucked bowstring and hiss
  bat:[1850,820,"sine",.08,.14,4100,.065,1300],        // wing flutter and shrill chirp
  fire:[90,210,"sawtooth",.11,.20,950,.15,1200],       // whoosh/crackle
  lightning:[230,1800,"square",.10,.105,3800,.15,5100],// electrical charge snap
  spear:[540,1280,"triangle",.09,.12,4200,.15,3400],  // cutting whistle
  poison:[178,71,"sine",.14,.16,640,.11,780],           // effervescent vial
  ice:[620,2080,"sine",.12,.18,5800,.12,5000],        // frost chime
  gust:[300,82,"triangle",.10,.24,780,.20,980],        // moving wind
  dragon:[71,205,"sawtooth",.13,.25,820,.13,680],      // low growl
  blades:[1620,440,"triangle",.16,.14,4100,.15,2850], // ringing sword orbit
  multishot:[920,345,"triangle",.14,.12,3800,.12,3100], // staggered shots
  chakram:[2250,980,"triangle",.16,.19,6200,.13,4000], // ringing spinning metal
  runeMine:[392,587,"sine",.13,.14,2200,.06,1100], // rune placement
  hammer:[82,198,"triangle",.18,.24,820,.15,740], // wind-up before earth strike
  vortex:[530,90,"sawtooth",.15,.36,1480,.14,610], // dark vacuum collapse
  boneShield:[660,285,"square",.12,.16,2200,.15,2750], // rattling bones
  voidBeam:[175,990,"sawtooth",.17,.23,3100,.15,4300] // rising void laser
 };
 const extraEvolution={
  raven:[180,45,"sawtooth",.18,.27,970],graveChain:[2090,490,"triangle",.19,.25,3400],funeralLantern:[55,29,"sawtooth",.22,.34,480],
  spear:[2580,920,"triangle",.14,.18,6900],poison:[140,42,"sine",.18,.27,580],ice:[3350,1420,"sine",.16,.24,7200],gust:[250,45,"triangle",.18,.28,780],dragon:[110,310,"sawtooth",.17,.24,1350],
  chakram:[2850,620,"sine",.13,.23,7100],runeMine:[740,196,"square",.15,.24,2300],hammer:[72,28,"sawtooth",.21,.38,440],vortex:[620,38,"triangle",.18,.34,1350],boneShield:[1580,410,"triangle",.16,.22,4600],voidBeam:[320,2450,"square",.16,.22,6200]
 };
 // Horn, howl/air, demon growl, armour, chthonic rumble, bone/string, rune/chime, vampire.
 // Layout: [start,end,wave,level,duration,filter,noise level,noise centre].
 const speciesVoice=[
  [410,132,"triangle",.07,.20,1800,.13,2700],
  [870,320,"sine",.13,.36,1650,.075,1250],
  [115,45,"sawtooth",.16,.32,670,.09,460],
  [280,78,"square",.08,.23,1200,.12,2050],
  [73,32,"sawtooth",.18,.40,620,.13,370],
  [590,180,"triangle",.085,.18,2100,.12,2850],
  [523,790,"sine",.11,.30,3000,.055,1800],
  [280,56,"triangle",.15,.42,1100,.11,800]
 ];
 const enemyAttack=[
  [760,160,"triangle",.11,.15,2300,.14,2100],
  [520,1120,"sine",.11,.23,1850,.12,1400],
  [92,32,"sawtooth",.19,.25,750,.13,640],
  [480,100,"square",.095,.18,1600,.18,2650],
  [120,35,"triangle",.22,.31,870,.18,810],
  [1350,320,"triangle",.13,.12,3900,.12,3000],
  [740,1568,"sine",.15,.20,4400,.06,3100],
  [660,75,"sawtooth",.15,.25,1650,.13,960]
 ];
 // Distinct death cues, not just lower-pitched versions of the ambient monster voices.
 // Each has a characteristic transient and spectral/rhythmic tail.
 const death=[
  [1420,360,"triangle",.23,.09,4300,.20,3100], // skeleton: dry bone fracture, then a rattle
  [1160,270,"sine",.19,.47,2600,.11,1400],    // ghost: long dissolving, airy wail
  [142,32,"sawtooth",.27,.38,650,.16,470],    // demon: deep guttural last roar
  [880,230,"square",.17,.17,3000,.22,2850],  // fallen knight: armour crash
  [77,28,"triangle",.27,.42,400,.23,610],    // forest martyr: trunk-like collapse
  [410,86,"triangle",.19,.23,1350,.13,2000], // raider: dry gasp, belt/weapon clatter
  [1680,620,"sine",.19,.36,6400,.15,5100],   // guardian: breaking crystal and fading rune
  [460,42,"sawtooth",.23,.46,1250,.13,850]   // Morbius: blood echo and falling screech
 ];
 // Actual player damage caused by each enemy species. Separate from attack/warning audio;
 // an attack can miss, so this signature plays only from a confirmed damage event.
 const inflicted=[
  [310,85,"triangle",.21,.13,1750,.19,2200], // skeleton: dry claw/punch
  [810,180,"sine",.16,.25,1600,.15,1060],    // ghost: chilling spirit drain
  [116,38,"sawtooth",.25,.25,760,.17,810],   // demon: tearing slash
  [740,110,"square",.17,.17,2600,.21,3250], // knight: steel-on-armour cleave
  [67,29,"triangle",.27,.28,450,.24,420],    // martyr: weighty earth shock
  [2020,255,"triangle",.19,.11,4900,.16,3800], // raider: piercing projectile strike
  [710,1470,"sine",.20,.24,3700,.15,2800],  // guardian: rune backlash
  [225,43,"sawtooth",.21,.29,980,.17,720]   // Morbius: dark blood impact
 ];
 const stepHero=[
  [130,48,"triangle",.10,.08,570,.09,770], // barbarian: heavy boots
  [230,98,"sine",.045,.085,750,.07,1700], // necromancer: robe and soft leather
  [410,155,"triangle",.055,.055,1700,.065,2900], // ranger: quick, crisp tread
  [570,280,"sine",.045,.105,1850,.075,1120], // Morbius: cloak flutter
  [170,62,"triangle",.085,.06,800,.12,1200],
  [90,33,"square",.075,.12,420,.10,900],
  [410,220,"sine",.04,.105,1400,.04,1800],
  [185,90,"sine",.06,.12,760,.09,1150], // Ashas: robe, leather
  [680,112,"triangle",.047,.048,1800,.08,2500], // Leinad: four hard feet
  [146,65,"triangle",.09,.085,690,.095,910] // Chapaevsk: unarmoured boots
 ];
 const stride=[23,33,25,30,21,34,27,30,17,25],heroWalkFPS=[9,7,11,8,12,7,8,8,13,9];
 const stepEnemy=[
  [320,120,"triangle",.05,.065,1900,.055,2600],
  [470,225,"sine",.04,.12,1250,.05,940],
  [110,38,"triangle",.09,.09,420,.065,610],
  [250,75,"square",.04,.075,800,.07,2000],
  [83,30,"triangle",.13,.15,350,.09,390],
  [530,170,"triangle",.04,.055,1950,.06,3000],
  [320,500,"sine",.035,.13,1550,.045,1300],
  [95,42,"sine",.08,.13,420,.07,920]
 ];
 // The deep cavern bestiary has its own material palette, not aliases of surface mobs.
 // Columns: low voice, locomotion, warning, attack, confirmed hit, death.
 const caveSounds=[
  [ // stone thrower: grinding stone, gravel tread, winding rumble, rock release, crush, rubble
   [57,88,"sawtooth",.13,.37,460,.13,540],[78,36,"triangle",.09,.12,380,.1,1050],
   [45,135,"triangle",.16,.33,570,.09,750],[148,48,"square",.16,.24,820,.20,940],
   [52,22,"triangle",.25,.25,290,.24,1100],[105,23,"sawtooth",.23,.37,530,.27,1650]],
  [ // gargoyle: rasping call, leather wings, screech, dive, talons, broken wings
   [710,205,"square",.075,.28,1750,.10,1850],[165,70,"sine",.05,.17,850,.15,820],
   [360,1640,"triangle",.13,.32,3000,.085,2700],[1710,210,"sawtooth",.12,.22,3000,.16,2200],
   [1260,104,"triangle",.18,.19,3400,.19,3400],[890,55,"square",.14,.36,1650,.18,2200]],
  [ // spider: mandible ticks, scuttle, silk tension, sticky web, whip, chitin collapse
   [1820,490,"triangle",.065,.085,4200,.11,4100],[1980,620,"square",.035,.04,3000,.065,4600],
   [450,2000,"sine",.09,.26,4300,.06,3000],[2460,480,"sine",.13,.15,4500,.13,1850],
   [550,132,"square",.16,.16,1650,.20,2100],[2550,190,"triangle",.16,.13,5400,.21,3900]],
  [ // blind hunter: echolocation, dragging pad, sonar lock, rushing howl, bite, last call
   [1280,920,"sine",.09,.12,2100,.035,900],[210,45,"triangle",.065,.13,650,.11,620],
   [1100,2150,"sine",.14,.10,3800,.025,2450],[265,74,"sawtooth",.19,.28,1150,.14,790],
   [385,51,"square",.19,.24,920,.19,670],[690,37,"triangle",.19,.38,1150,.14,800]],
  [ // crystal guardian: singing facets, glass clicks, resonant charge, beam, fracture, shatter
   [880,1320,"sine",.083,.34,4100,.045,3600],[3250,1100,"sine",.04,.10,5500,.045,4300],
   [630,1890,"sine",.17,.38,4800,.055,3600],[415,2300,"square",.16,.30,4200,.08,4500],
   [1940,530,"triangle",.19,.21,4900,.11,5700],[3800,760,"sine",.18,.31,7100,.19,5700]],
  [ // fungus: wet bubbling breath, squelch, expanding sac, puff, spore burn, deflation
   [94,165,"sine",.11,.29,430,.13,680],[92,47,"sine",.075,.12,520,.12,1300],
   [72,245,"sine",.14,.35,730,.10,620],[185,42,"triangle",.15,.28,880,.21,1200],
   [185,83,"sine",.18,.22,490,.22,900],[165,25,"sine",.17,.43,380,.23,850]]
 ];
 function caveCue(now,id,part,gain,priority){
  const n=id-13,profile=caveSounds[n][part];
  signature(now,profile,gain,1,priority);
  if(part===1){ // movement: second flap, tick, or droplet, never a new sound loop
   if(n===1)hiss(now+.085,.08*gain,1150,.085,"bandpass",priority);
   else if(n===2)sweep(now+.045,1720,510,"triangle",.045*gain,.04,4200,priority);
   else if(n===5)sweep(now+.065,145,65,"sine",.06*gain,.065,520,priority);
   return;
  }
  if(part===0&&n===3)sweep(now+.12,1500,1100,"sine",.06*gain,.08,3000,priority);
  if(part===2){
   if(n===3)sweep(now+.14,2160,2420,"sine",.10*gain,.09,4200,priority);
   else if(n===4)sweep(now+.10,945,2835,"sine",.07*gain,.25,6100,priority);
   return;
  }
  if(part<3)return;
  // Character-specific material accents after the cast, landed blow, or death.
  const death=part===5,impact=part===4;
  if(n===0){hiss(now+.10,.16*gain,death?2100:730,.14,"bandpass",priority);if(death)sweep(now+.22,65,21,"triangle",.16*gain,.20,350,priority);}
  else if(n===1){hiss(now+.06,.14*gain,death?1700:2500,.16,"highpass",priority);if(death)sweep(now+.18,460,74,"triangle",.09*gain,.18,1200,priority);}
  else if(n===2){sweep(now+.065,death?1940:impact?710:990,death?510:280,"square",.10*gain,.075,3200,priority);if(death)sweep(now+.145,1020,220,"triangle",.08*gain,.08,3200,priority);}
  else if(n===3){sweep(now+.075,death?1360:impact?185:220,death?120:43,"sawtooth",.10*gain,.19,1500,priority);}
  else if(n===4){sweep(now+.075,death?5240:impact?2870:1060,death?1250:impact?720:3180,"sine",.12*gain,.23,7300,priority);if(death)sweep(now+.19,2650,860,"triangle",.08*gain,.22,5500,priority);}
  else{hiss(now+.10,.16*gain,death?530:1100,.22,"lowpass",priority);sweep(now+.085,death?102:impact?68:150,35,"sine",.08*gain,.14,540,priority);}
 }
 // The fungal shaman's sounds follow the ritual: low minor chant, dry staff
 // strike on release, then a clearly separate rising healing resonance at the ally.
 // All sounds are one-shots, so an interrupted ritual never leaves a loop playing.
 const healerSounds=[
  [196,147,"triangle",.12,.36,580,.09,750], // throaty antiphonal chant
  [330,85,"triangle",.07,.10,1150,.075,1600], // staff tap, soft robe
  [147,175,"sine",.14,.72,1000,.065,550], // preparing magic
  [417,123,"triangle",.17,.23,1550,.10,1800], // completed wand strike
  [262,392,"sine",.17,.42,2600,.055,1000], // restoring flesh, successful heal
  [247,36,"sawtooth",.18,.44,510,.17,850] // breath falls away into mycelium
 ];
 function healerCue(now,part,gain,priority){
  signature(now,healerSounds[part],gain,1,priority);
  if(part===0)sweep(now+.14,294,220,"sine",.07*gain,.29,950,priority);
  else if(part===1)sweep(now+.055,125,75,"sine",.045*gain,.09,470,priority);
  else if(part===2){
   sweep(now+.18,220,294,"triangle",.075*gain,.48,1450,priority);
   sweep(now+.56,349,440,"sine",.10*gain,.31,2500,priority);
  }else if(part===3)sweep(now+.065,740,196,"triangle",.09*gain,.15,1950,priority);
  else if(part===4){
   sweep(now+.09,392,523,"sine",.12*gain,.33,3700,priority);
   sweep(now+.20,523,659,"sine",.085*gain,.25,4100,priority);
  }else if(part===5){
   sweep(now+.09,311,55,"triangle",.10*gain,.32,1150,priority);
   hiss(now+.19,.14*gain,520,.23,"lowpass",priority);
  }
 }
 function confirmedHeal(payload){
  const source=payload?.source,target=payload?.target;
  if(source?.type!==20||!Number.isFinite(payload.amount)||payload.amount<=0||!target)return;
  const gain=sceneGain(target);if(gain<.08)return;
  const now=beginCue("healer:heal",.20,2);
  if(now!==null)healerCue(now,4,gain,2);
 }
 const voiceEnds=[], cueTimes=new Map();
 let cueWindowStart=-1000,cueCount=0,noiseCursor=0;
 let lastX=null,lastY=null,stepTravel=0,lastStepBeat=null,stepClock=0,ambientTick=0,enemyVoiceCD=0,cueSpecies=0;
 const nearby=new Array(61),nearDistance=new Float64Array(61),nearMoving=new Uint8Array(61);
 let enemyPositions=new WeakMap();
 let landscapeAt=0,landscapeKey="",landscapeSerial=0;
 function allowed(){return !!(ctx&&effectsEnabled&&playing&&!menuSuppressed()&&volume>0&&(ctx.state==null||ctx.state==="running"));}
 function cleanVoices(now){for(let i=voiceEnds.length-1;i>=0;i--)if(voiceEnds[i]<=now){voiceEnds[i]=voiceEnds[voiceEnds.length-1];voiceEnds.pop();}}
 function reserveVoice(end,priority=false){
  cleanVoices(ctx.currentTime);
  // Reserve four final slots for actual damage/deaths and boss telegraphs; regular
  // casts/attack cues stop at twenty and low-priority ambience/hits at sixteen.
  if(voiceEnds.length>=(priority===2?24:priority?20:16))return false;
  voiceEnds.push(end);return true;
 }
 function beginCue(group,cooldown,priority=false){
  if(!allowed())return null;
  const now=ctx.currentTime;
  if(now-cueWindowStart>=1){cueWindowStart=now;cueCount=0;}
  if(cueCount>=(priority===2?18:priority?15:12)||(cueTimes.get(group)??-Infinity)+cooldown>now)return null;
  cleanVoices(now);if(voiceEnds.length>=(priority===2?24:priority?20:16))return null;
  cueCount++;cueTimes.set(group,now);return now;
 }
 function envelope(g,at,level,dur){
  g.setValueAtTime(.0001,at);g.exponentialRampToValueAtTime(Math.max(.0002,level),at+Math.min(.008,dur*.22));
  g.exponentialRampToValueAtTime(.0001,at+dur);
 }
 // The combat Foley atlas is synthesized once, not streamed from oscillator
 // glissandos. Each material uses a different damped inharmonic resonance and
 // noise envelope. One mono PCM buffer; no allocations/synthesis per hit.
 const FOLEY_SLOT=.88,FOLEY_BASE=.64;
 const foleyMaterials=[
  // name       modal frequencies (Hz)         decay  noise  drive  attack
  ["mass",      [49,81,138],                    .044, .72, .62,.002],
  ["stone",     [103,207,371,639],               .061, .85, .44,.002],
  ["steel",     [243,611,1037,1741],             .110, .59, .66,.001],
  ["bone",      [187,429,813],                   .040, .89, .48,.001],
  ["leather",   [70,159,286],                    .050, .82, .42,.005],
  ["cloth",     [86,191],                        .065, .94, .18,.018],
  ["wet",       [62,121,247],                    .065, .76, .50,.004],
  ["glass",     [389,769,1307,2077],             .092, .76, .49,.001],
  ["fire",      [39,73,137],                     .095, .93, .26,.010],
  ["thunder",   [38,67,113,193],                 .120, .82, .55,.002],
  ["wind",      [57,139,223],                    .120, .96, .18,.026],
  ["arcane",    [62,93,147,213],                 .165, .62, .43,.025],
  ["growl",     [70,111,179,311],                .100, .70, .52,.015],
  ["silk",      [125,287,493],                   .044, .91, .30,.007]
 ];
 const materialIndex=Object.fromEntries(foleyMaterials.map((m,i)=>[m[0],i]));
 const weaponFoley={
  raven:"bone",graveChain:"steel",funeralLantern:"fire",
  normal:"mass",melee:"steel",magic:"arcane",arrow:"bone",bat:"cloth",fire:"fire",
  spear:"steel",poison:"wet",ice:"glass",gust:"wind",dragon:"growl",lightning:"thunder",
  blades:"steel",multishot:"bone",chakram:"steel",runeMine:"stone",hammer:"mass",
  vortex:"wind",boneShield:"bone",voidBeam:"arcane",dawnWard:"stone",morbius:"wet",hex:"arcane",
  ashasArc:"arcane",ashasStorm:"thunder",leinadClaw:"bone",leinadPounce:"mass",
  leinadWeb:"silk",chapaEcho:"mass",chapaRoar:"thunder"
 };
 function getNoiseBuffer(){
  if(noiseBuffer)return noiseBuffer;
  const rate=Math.min(22050,ctx.sampleRate||44100),n=Math.ceil(rate*(FOLEY_BASE+FOLEY_SLOT*foleyMaterials.length));
  noiseBuffer=ctx.createBuffer(1,n,rate);const data=noiseBuffer.getChannelData(0);
  let seed=0x9e3779b9;const noise=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return ((seed>>>0)/4294967296)*2-1;};
  for(let i=0;i<Math.floor(rate*FOLEY_BASE);i++)data[i]=noise();
  for(let k=0;k<foleyMaterials.length;k++){
   const [name,modes,decay,noiseMix,drive,attack]=foleyMaterials[k];
   const start=Math.floor(rate*(FOLEY_BASE+k*FOLEY_SLOT)),end=Math.min(n,start+Math.floor(rate*FOLEY_SLOT));
   // Damped fixed-frequency resonators (no sliding notes) evaluated recursively.
   const coefficients=modes.map(f=>2*Math.cos(2*Math.PI*f/rate)*Math.exp(-1/(rate*decay)));
   const modalWeights=modes.map((f,m)=>Math.sin(2*Math.PI*f/rate)/(m+1));
   const r2=Math.exp(-2/(rate*decay)),prev=modes.map(()=>1),prior=modes.map(()=>0);
   let slow=0,fast=0,wet=0,peak=.001;
   for(let p=start;p<end;p++){
    const t=(p-start)/rate,w=noise();slow+=.022*(w-slow);fast+=.23*(w-fast);
    let modal=0;
    for(let m=0;m<modes.length;m++){
     const next=coefficients[m]*prev[m]-r2*prior[m];prior[m]=prev[m];prev[m]=next;
     modal+=next*modalWeights[m];
    }
    const a=1-Math.exp(-t/attack),tail=Math.exp(-t/(decay*1.6));
    let texture=name==="mass"||name==="thunder"||name==="wet"?slow*3.2+fast*.4:
       name==="cloth"||name==="wind"||name==="arcane"?fast*.65+slow*1.7:
       name==="fire"?fast*1.8+w*.32:fast*.88+(w-fast)*.64;
    if(name==="wet"){wet+=.035*(w-wet);texture+=wet*1.9*Math.exp(-t/.09);}
    if(name==="bone"||name==="stone"||name==="silk")texture*=1+Math.exp(-Math.pow((t-.026)/.010,2))*.75;
    if(name==="steel"||name==="glass")texture*=.65+.35*Math.exp(-t/.02);
    const v=(modal*drive+texture*noiseMix*tail)*a*Math.min(1,(end-p)/(rate*.025));
    data[p]=v;peak=Math.max(peak,Math.abs(v));
   }
   for(let p=start;p<end;p++)data[p]=data[p]*.83/peak;
  }
  return noiseBuffer;
 }
 function foley(at,material,level,dur,filter,identity=1,priority=false){
  if(level<=0)return;const length=Math.min(FOLEY_SLOT-.025,Math.max(.038,dur));
  if(!reserveVoice(at+length+.016,priority))return;
  const src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  src.buffer=getNoiseBuffer();
  const id=materialIndex[material]??0,rate=.86+Math.abs(identity%1)*.28;
  if(src.playbackRate)src.playbackRate.value=rate;
  f.type="lowpass";f.frequency.value=Math.min(3900,Math.max(260,filter));f.Q.value=.55;
  // Preserve the recorded-like transient; fade only the end of short crops.
  g.gain.setValueAtTime(Math.max(.0002,level*.93),at);
  g.gain.setValueAtTime(Math.max(.0002,level*.75),at+length*.58);
  g.gain.exponentialRampToValueAtTime(.0001,at+length);
  src.connect(f);f.connect(g);g.connect(effects);
  const offset=FOLEY_BASE+FOLEY_SLOT*id+.002;
  src.start(at,offset,Math.min(length*rate,FOLEY_SLOT-.012));src.stop(at+length+.012);
 }
 function sweep(at,a,b,w,level,dur,filter,priority=false){
  // Compatibility with authored cue timing: these parameters now select Foley
  // material, stable playback texture and bandwidth, never a laser-like pitch glide.
  const material=w==="square"?(a>550?"bone":a<190?"stone":"leather"):
    w==="sawtooth"?(a<160?"growl":a>650?"steel":"fire"):
    w==="triangle"?(a<185?"mass":a>1000?"steel":"bone"):
    a>1500?"glass":a<190?"wet":a>450?"arcane":"wind";
  foley(at,material,level,dur,filter*.64,(a*13+b*7)/997,priority);
 }
 function hiss(at,level,filter,dur,band="bandpass",priority=false,soft=false){
  if(level<=0||!reserveVoice(at+dur+.016,priority))return;
  const buffer=getNoiseBuffer(),src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  src.buffer=buffer;f.type=band;f.frequency.setValueAtTime(Math.max(190,filter*.78),at);f.Q.value=.82;
  if(soft){g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(Math.max(.0002,level),at+dur*.22);g.gain.setValueAtTime(Math.max(.0002,level*.86),at+dur*.76);g.gain.exponentialRampToValueAtTime(.0001,at+dur);}
  else envelope(g.gain,at,level*1.12,dur);
  src.connect(f);f.connect(g);g.connect(effects);
  // Start at varying points of the same prebuilt PCM so hits don't sound cloned.
  const offset=(noiseCursor++%9)*.018;
  src.start(at,offset);src.stop(at+dur+.012);
 }
 function signature(at,preset,gain=1,pitch=1,priority=false){
  const [a,b,w,level,dur,filter,n,nf]=preset;
  sweep(at,a*pitch,b*pitch,w,level*gain,dur,filter,priority);
  if(n)hiss(at+.003,n*gain,nf,Math.min(.21,dur*.82),"bandpass",priority);
 }
 // A fictional human shout: a voiced reed source through parallel vowel formants.
 // No voice sample, no imitation of any real person. Repeated attenuated sources
 // model a stone-room echo; reserve each repeat against the shared mobile voice budget.
 function shoutVoice(at,base,gain,dur,priority){
  if(!reserveVoice(at+dur+.02,priority))return;
  const o=ctx.createOscillator(),g=ctx.createGain();o.type="sawtooth";
  const f=base;
  o.frequency.setValueAtTime(f*.91,at);
  o.frequency.exponentialRampToValueAtTime(f*1.22,at+dur*.18);
  o.frequency.exponentialRampToValueAtTime(f,at+dur*.49);
  o.frequency.exponentialRampToValueAtTime(f*.64,at+dur);
  for(const [center,q,level] of [[750,3.8,.85],[1180,5,.54],[2350,8,.22]]){
   const resonator=ctx.createBiquadFilter(),mix=ctx.createGain();resonator.type="bandpass";resonator.frequency.value=center;resonator.Q.value=q;
   mix.gain.value=level;o.connect(resonator);resonator.connect(mix);mix.connect(g);
  }
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+dur*.13);
  g.gain.exponentialRampToValueAtTime(gain*.72,at+dur*.44);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  g.connect(effects);o.start(at);o.stop(at+dur+.016);
 }
 function echoShout(now,ultimate=false){
  const base=ultimate?116:154,dur=ultimate?.58:.34;
  shoutVoice(now,base,ultimate?.26:.20,dur,true);
  hiss(now+.012,.11,950,.15,"bandpass",true);
  shoutVoice(now+.19,base*.96,.10,dur*.82,true);
  shoutVoice(now+.37,base*.89,.043,dur*.72,true);
  if(ultimate)shoutVoice(now+.61,base*.82,.023,.34,true);
 }
 function playSfx(kind="normal",critical=false,options={}){
  const now=beginCue("impact:"+kind,.068,false);if(now===null)return;
  if(kind==="villageBell"){
   // One original worn-bronze alarm, not music or a weapon impact.
   foley(now,"steel",.11,.12,2800,.54);
   sweep(now,244,238,"sine",.16,.85,1600);
   sweep(now+.008,491,481,"sine",.08,.64,2600);
   sweep(now+.016,729,705,"triangle",.047,.36,3500);return;
  }
  const q=impact[kind]||impact.normal,boost=(critical?1.12:1)*(options?.evolution?1.08:1);
  foley(now,weaponFoley[kind]||"mass",q.level*boost,q.dur,q.filter*.75,(q.a*13+q.b*7)/997);
  hiss(now+.002,q.n*boost,q.nf,Math.min(.15,q.dur*.65));
  // Secondary texture supplies the unmistakable material/elemental accent.
  if(kind==="raven"){foley(now+.035,"cloth",.09*boost,.13,1500,.21);hiss(now+.07,.11*boost,1250,.09,"bandpass");}
  else if(kind==="graveChain"){foley(now+.055,"steel",.14*boost,.14,2200,.68);foley(now+.115,"steel",.08*boost,.13,1750,.19);}
  else if(kind==="funeralLantern"){foley(now+.065,"wet",.10*boost,.16,770,.85);hiss(now+.12,.10*boost,420,.15,"lowpass");}
  else if(kind==="ashasArc")sweep(now+.046,710,195,"sine",.10*boost,.16,1600);
  else if(kind==="leinadClaw")hiss(now+.042,.13*boost,1760,.09,"bandpass");
  else if(kind==="leinadWeb"){hiss(now+.038,.17*boost,620,.13,"lowpass");sweep(now+.066,126,56,"sine",.08*boost,.15,480);}
  else if(kind==="chapaEcho"||kind==="chapaRoar")sweep(now+.05,96,29,"sine",.14*boost,.18,380);
  else if(kind==="poison"){sweep(now+.075,760,230,"sine",.13*boost,.11,1250);}
  else if(kind==="ice"){sweep(now+.025,2850,720,"sine",.16*boost,.16,7600);}
  else if(kind==="lightning"){sweep(now+.022,3100,190,"sawtooth",.16*boost,.12,6800);}
  else if(kind==="magic"){sweep(now+.045,520,1040,"sine",.09*boost,.16,3400);}
  else if(kind==="bat"){sweep(now+.04,1600,760,"sine",.065*boost,.085,4800);}
  else if(kind==="fire"){hiss(now+.018,.16*boost,1550,.16);}
  else if(kind==="dragon"){sweep(now+.012,72,34,"sawtooth",.14*boost,.19,540);}
  else if(kind==="morbius"){sweep(now+.04,95,34,"sine",.18*boost,.26,430);}
  else if(kind==="blades"){sweep(now+.028,2140,650,"sine",.13*boost,.10,5600);}
  else if(kind==="gust"){hiss(now+.065,.12*boost,620,.17,"lowpass");}
  else if(kind==="spear"){sweep(now+.022,2540,540,"triangle",.14*boost,.11,5300);}
  else if(kind==="multishot"){sweep(now+.055,660,175,"triangle",.11*boost,.085,3500);}
  else if(kind==="chakram")sweep(now+.055,2440,740,"sine",.13*boost,.14,6400);
  else if(kind==="runeMine")hiss(now+.04,.13*boost,800,.18,"lowpass");
  else if(kind==="hammer")sweep(now+.05,58,28,"sine",.20*boost,.28,360);
  else if(kind==="vortex")sweep(now+.10,700,140,"sine",.13*boost,.18,1500);
  else if(kind==="boneShield")sweep(now+.08,1460,310,"triangle",.11*boost,.12,4200);
  else if(kind==="voidBeam")sweep(now+.05,1460,420,"square",.11*boost,.15,3900);
  else if(kind==="dawnWard")sweep(now+.075,988,1568,"sine",.11*boost,.22,5000);
  if(options?.evolution){
   if(kind==="fire"){sweep(now+.09,112,29,"sawtooth",.16*boost,.27,580);}
   else if(kind==="lightning"){sweep(now+.08,1320,3100,"square",.12*boost,.10,6400);}
   else if(kind==="blades"){sweep(now+.10,2900,780,"triangle",.12*boost,.19,5900);}
   else if(extraEvolution[kind]){const [a,b,w,vol,dur,filter]=extraEvolution[kind];sweep(now+.09,a,b,w,vol*boost,dur,filter);}
   else {sweep(now+.065,1560,410,"triangle",.12*boost,.13,4200);}
  }
 }
 function playCast(payload={}){
  const kind=payload.kind||({0:"melee",1:"magic",2:"arrow",3:"bat",7:"ashasArc",8:"leinadClaw",9:"chapaEcho"}[payload.hero]||"magic");
  const now=beginCue("cast:"+kind,.085,true);if(now===null)return;
  const evolved=!!payload.evolution;
  if(kind==="spiderSpit"){hiss(now,.13,1790,.12,"bandpass",true);sweep(now,660,134,"triangle",.09,.15,1840,true);return;}
  if(kind==="tollBell"){for(const f of [293,586,791])sweep(now,f,f*.98,"sine",.086,.81,2900,true);return;}
  if(kind==="glassBow"){sweep(now,970,260,"triangle",.13,.14,2200,true);hiss(now,.17,4200,.10,"highpass",true);return;}
  if(kind==="bloodQuill"){hiss(now,.15,2350,.12,"bandpass",true);sweep(now+.08,391,80,"triangle",.10,.18,1100,true);return;}
  if(kind==="starCompass"){for(let j=0;j<3;j++)sweep(now+.04*j,420+j*175,920+j*175,"sine",.075,.16,2800,true);return;}
  if(kind==="chapaEcho"||kind==="chapaRoar"){echoShout(now,kind==="chapaRoar");return;}
  signature(now,cast[kind]||cast.magic,evolved?1.12:1,kind==="melee"&&payload.hero===4?1.3:kind==="melee"&&payload.hero===5?.72:kind==="hex"?.82:1,true);
  if(kind==="raven"){foley(now+.030,"cloth",.14,.14,1400,.42,true);foley(now+.13,"growl",.10,.14,1300,.75,true);}
  else if(kind==="graveChain"){foley(now+.05,"steel",.14,.14,2200,.72,true);foley(now+.105,"steel",.09,.12,1950,.31,true);}
  else if(kind==="funeralLantern"){foley(now+.08,"fire",.14,.22,720,.26,true);hiss(now+.17,.075,440,.17,"lowpass",true);}
  else if(kind==="ashasArc")sweep(now+.075,341,940,"triangle",.10,.19,2200,true);
  else if(kind==="leinadWeb"){hiss(now+.055,.16,1580,.105,"bandpass",true);sweep(now+.068,412,97,"triangle",.09,.12,1180,true);}
  else if(kind==="leinadClaw"){hiss(now+.035,.12,2200,.10,"highpass",true);sweep(now+.060,166,45,"sawtooth",.08,.12,640,true);}
  if(kind==="hex")sweep(now+.075,880,190,"triangle",.1,.22,2200,true);
  if(kind==="melee")hiss(now+.035,.09,3800,.06,"highpass",true);
  else if(kind==="magic")sweep(now+.04,330,1320,"sine",.06,.17,2800,true);
  else if(kind==="bat")sweep(now+.075,1440,1840,"sine",.065,.08,4400,true);
  else if(kind==="poison")sweep(now+.035,390,155,"sine",.075,.12,900,true);
  else if(kind==="ice")sweep(now+.04,1180,2360,"sine",.07,.16,6900,true);
  else if(kind==="lightning")hiss(now+.07,.11,4900,.045,"highpass",true);
  else if(kind==="spear")sweep(now+.030,1770,950,"sine",.10,.10,4100,true);
  else if(kind==="gust")hiss(now+.045,.10,440,.17,"lowpass",true);
  else if(kind==="dragon")sweep(now+.06,182,54,"sawtooth",.11,.20,660,true);
  else if(kind==="fire")hiss(now+.04,.11,2300,.12,"bandpass",true);
  else if(kind==="blades")sweep(now+.048,2440,740,"sine",.11,.13,5700,true);
  else if(kind==="multishot"){
   const heroTones=[620,980,1480,1920],f=heroTones[payload.hero]||980;
   sweep(now+.044,f,f*.49,payload.hero===3?"sine":"triangle",.13,.09,4400,true);
   sweep(now+.10,f*.77,f*.4,"triangle",.085,.08,3500,true);
  }
  else if(kind==="chakram")sweep(now+.065,1650,2850,"sine",.10,.14,6100,true);
  else if(kind==="runeMine")sweep(now+.057,523,784,"sine",.08,.12,2800,true);
  else if(kind==="hammer")hiss(now+.075,.17,530,.18,"lowpass",true);
  else if(kind==="vortex")sweep(now+.08,420,72,"sine",.14,.25,900,true);
  else if(kind==="boneShield")sweep(now+.045,1360,285,"triangle",.11,.115,3700,true);
  else if(kind==="voidBeam")sweep(now+.09,630,1780,"square",.12,.15,4400,true);
  // Evolved weapons retain the original recognizable sound plus their own distinctive finisher.
  if(evolved){
   if(kind==="fire"){sweep(now+.11,95,28,"sawtooth",.20,.31,520,true);}
   else if(kind==="lightning"){sweep(now+.10,840,3100,"square",.14,.11,6400,true);}
   else if(kind==="blades"){sweep(now+.115,2980,720,"triangle",.13,.24,5600,true);}
   else if(kind==="multishot"||kind==="arrow"||kind==="magic"||kind==="bat"||kind==="melee"){sweep(now+.18,1380,310,"triangle",.15,.12,3800,true);}
   else if(extraEvolution[kind]){const [a,b,w,vol,dur,filter]=extraEvolution[kind];sweep(now+.12,a,b,w,vol,dur,filter,true);}
  }
 }
 function sceneGain(e){if(!e||!p)return 0;const dx=e.x-p.x,dy=e.y-p.y,n=dx*dx+dy*dy;return Number.isFinite(n)?Math.max(0,1-Math.sqrt(n)/470):.8;}
 // The five additional biomes each have their own bestiary material palette.
 // Voice, movement, warning, swing/cast, landed hit, death, optional support.
 // Each row chooses a primary and secondary material, cadence, and spectral weight.
 const newMobFoley=[
  // swamp: drowned, bog stalker, toad, witch
  [["wet","wet","growl","wet","mass","wet","arcane"],"cloth",.09,780],
  [["growl","leather","silk","bone","bone","growl","silk"],"wet",.045,1500],
  [["growl","wet","wet","mass","wet","mass","wet"],"wet",.12,560],
  [["arcane","cloth","wind","fire","wet","arcane","fire"],"wind",.16,1350],
  // fortress: legionary, crossbowman, smith, standard bearer
  [["leather","steel","steel","steel","mass","steel","steel"],"bone",.066,1950],
  [["cloth","leather","silk","bone","steel","bone","bone"],"steel",.036,2450],
  [["growl","mass","stone","mass","stone","mass","stone"],"steel",.13,1120],
  [["leather","steel","cloth","cloth","mass","steel","cloth"],"growl",.105,1320],
  // cathedral: monk, gargoyle, cantor, censer healer
  [["arcane","cloth","arcane","leather","mass","cloth","arcane"],"stone",.14,960],
  [["growl","cloth","stone","steel","stone","stone","stone"],"wind",.085,1780],
  [["arcane","leather","glass","arcane","arcane","glass","arcane"],"glass",.18,1900],
  [["wind","cloth","fire","fire","fire","cloth","arcane"],"fire",.17,870],
  // necropolis: guardian, chariot, scarab, shield priest
  [["bone","stone","bone","steel","stone","bone","stone"],"steel",.075,1730],
  [["stone","steel","mass","mass","mass","stone","mass"],"bone",.11,1000],
  [["silk","bone","silk","bone","bone","silk","silk"],"bone",.027,2850],
  [["arcane","cloth","stone","arcane","glass","bone","glass"],"stone",.15,1070],
  // abyss: knight, eye, shadow, herald
  [["growl","steel","thunder","steel","steel","mass","steel"],"thunder",.10,1420],
  [["wet","wind","arcane","thunder","arcane","wet","arcane"],"glass",.20,1240],
  [["wind","cloth","wind","silk","growl","wind","wind"],"cloth",.055,1040],
  [["growl","mass","arcane","arcane","thunder","growl","thunder"],"fire",.19,820]
 ];
 function regionalCue(now,id,part,gain,priority){
  const n=id-21,q=newMobFoley[n];if(!q)return;
  const [parts,accent,cadence,filter]=q;
  const durations=[.27,.09,.31,.18,.17,.34,.29];
  const levels=[.115,.075,.15,.19,.22,.21,.16];
  const d=durations[part]+(n%4)*.009;
  const identity=(n+1)*.139+(part+1)*.083;
  foley(now,parts[part],levels[part]*gain,d,filter*(part===4?1.18:1),identity,priority);
  const accentAt=now+cadence*(part===1?.44:part===2?1.32:1);
  foley(accentAt,accent,levels[part]*gain*(part===1?.45:.60),Math.max(.06,d*.68),filter*.78,identity+.39,priority);
  // A falling corpse, actual blow and support effect get a short, distinct material tail.
  if(part===4||part===5||part===6)foley(now+cadence+.06,part===5?"mass":part===6?"arcane":"leather",levels[part]*gain*.54,d*.7,filter*.58,identity+.57,priority);
 }
 const regionalGuardians=[
  ["wet","mass","growl",830,.13], // swamp: submerged giant uprooting from mud
  ["steel","stone","thunder",1700,.085], // fortress: plated siege weight
  ["glass","arcane","stone",2200,.19], // cathedral: broken bell and sacred resonance
  ["bone","stone","mass",1180,.11], // necropolis: ancient stone and bone collapse
  ["thunder","growl","wind",720,.17] // abyss: deep pressure and void wind
 ];
 function regionGuardianCue(now,biome,event,gain,phase=1,pattern=0){
  const q=regionalGuardians[biome-3];if(!q)return;
  const [voice,blow,tail,filter,cadence]=q;
  const part=({spawn:0,phase:1,warn:2,attack:3,death:4,hit:5}[event]??3);
  const material=[voice,tail,voice,blow,blow,blow][part],id=biome*.17+phase*.13+pattern*.11+part*.19;
  foley(now,material,.22*gain,.29+part*.016,filter,id,2);
  foley(now+cadence,part===2?tail:voice,.15*gain,.24,filter*.71,id+.29,2);
  foley(now+cadence+.12,part===4?"mass":part===2?voice:tail,.14*gain,.26,filter*.62,id+.54,2);
 }
 function regionalSupport(payload,event){
  const source=payload?.source||payload?.enemy,target=payload?.target;
  if(![24,28,32,36,40].includes(source?.type)||!target)return;
  if(event==="heal"&&(!Number.isFinite(payload.amount)||payload.amount<=0))return;
  const gain=sceneGain(target);if(gain<.08)return;
  const now=beginCue("regional:support:"+source.type,.22,2);
  if(now!==null)regionalCue(now,source.type,6,gain,2);
 }
 // New ordinary enemies have their own material vocabulary: voice, stride,
 // warning, release, actual hit, death. Cadence and filter distinguish even
 // shared materials. No extra sample buffer, music or gameplay randomness.
 const lateMobFoley=[
  ["wet","silk","wet","mass","wet","leather","wind",820,.085], // reed ambusher
  ["bone","glass","glass","glass","bone","stone","silk",2350,.053], // gem scavenger
  ["steel","mass","steel","steel","mass","steel","bone",1940,.096], // chain bearer
  ["leather","steel","stone","steel","steel","mass","steel",1260,.12], // pavise
  ["glass","cloth","glass","glass","glass","glass","arcane",2920,.071], // mirror
  ["wind","stone","arcane","wind","mass","stone","thunder",960,.167], // organ
  ["bone","bone","bone","stone","bone","bone","stone",1550,.065], // screen
  ["wind","silk","silk","wind","silk","cloth","stone",1370,.115], // sand
  ["cloth","leather","wind","silk","bone","cloth","wind",2110,.045], // cross step
  ["growl","cloth","arcane","thunder","thunder","growl","wind",650,.18], // darkness
  ["wet","mass","wet","silk","wet","wet","bone",1040,.132], // crawling brood
  ["steel","stone","steel","mass","steel","mass","steel",1820,.077], // forged pendulum
  ["leather","cloth","steel","stone","mass","leather","steel",1435,.104], // choir grille
  ["bone","bone","leather","bone","steel","bone","mass",1640,.055], // escaped bone prisoner
  ["stone","mass","arcane","stone","glass","stone","thunder",1560,.151], // Rift Carrier
  ["growl","leather","steel","wind","wet","mass","bone",1160,.143] // Village Censer
 ];
 function lateMobCue(now,type,part,gain,priority){
  const q=lateMobFoley[type-45];if(!q||part<0||part>5)return;
  const accent=q[6],filter=q[7],cadence=q[8],id=(type*17+part*11)/127;
  const level=[.112,.105,.17,.22,.20,.23][part]*gain;
  const dur=[.20,.12,.19,.23,.17,.29][part]+cadence*.25;
  foley(now,q[part],level,dur,filter,id,priority);
  const tail=part===1?q[1]:part===4?"leather":part===5?"mass":accent;
  foley(now+cadence,tail,level*(part===1?.40:.64),dur*.68,filter*.74,id+.21,priority);
  if(part===2||part===3||part===5)foley(now+cadence*2.15,part===5?q[5]:q[part],level*.47,dur*.76,filter*.63,id+.49,priority);
 }
 function species(e){const n=e?.type;return Number.isInteger(n)&&n>=0&&(n<8||(n>=13&&n<=18)||(n>=20&&n<=40)||(n>=45&&n<=60))?n:({8:4,9:2,10:0,11:1,12:3}[n]??4);}
 function playDeath(e,id,gain,now){
  // Raise death transients above ambient footsteps, without changing the master volume.
  const loudness=Math.min(1,gain+.26)*(e.big?1.10:1);
  signature(now,death[id],loudness,e.big?.82:1,2);
  if(id===0){ // bone snap, two dry ribs falling to stone
   sweep(now+.075,790,190,"triangle",.12*loudness,.065,3100,2);
   sweep(now+.147,470,140,"square",.078*loudness,.06,2000,2);
  }else if(id===1){ // the ghost pulls into silence, then its echo vanishes
   sweep(now+.075,660,1280,"sine",.12*loudness,.31,2800,2);
   hiss(now+.17,.075*loudness,760,.23,"lowpass",2);
  }else if(id===2){ // snarled scream breaks into breath
   sweep(now+.04,285,58,"square",.17*loudness,.31,820,2);
   hiss(now+.18,.13*loudness,360,.21,"lowpass",2);
  }else if(id===3){ // helmet and sword land at different instants
   sweep(now+.095,2350,710,"triangle",.13*loudness,.23,6100,2);
   sweep(now+.22,420,108,"square",.08*loudness,.10,1900,2);
  }else if(id===4){ // wood splits and the heavy body lands
   hiss(now+.075,.23*loudness,1650,.14,"bandpass",2);
   sweep(now+.155,110,30,"sine",.23*loudness,.31,350,2);
  }else if(id===5){ // short gasping fall, bowstring stops vibrating
   sweep(now+.05,260,70,"sine",.10*loudness,.18,850,2);
   sweep(now+.18,920,340,"triangle",.09*loudness,.085,3200,2);
  }else if(id===6){ // fractured rune, a pair of receding bell partials
   sweep(now+.065,2800,1250,"sine",.15*loudness,.23,6900,2);
   sweep(now+.17,1460,390,"sine",.12*loudness,.26,5300,2);
  }else{ // Morbius: shriek fading into a low blood pulse
   sweep(now+.10,1890,470,"sine",.15*loudness,.23,3600,2);
   sweep(now+.20,78,28,"sawtooth",.18*loudness,.31,480,2);
  }
 }
 function mobCue(e,event){
  if(!e)return;const id=species(e),gain=sceneGain(e);if(gain<.08&&!e.big)return;
  if(e.finalGuardian&&e.guardianMap>=3&&e.guardianMap<=7&&event==="death"){
   const now=beginCue("regional:guardian:death:"+e.guardianMap,.25,2);if(now!==null)regionGuardianCue(now,e.guardianMap,"death",Math.max(.35,gain),e.phase||1,e.specialType||0);
   return;
  }
  if(id===58&&event==="attack"&&e.attackKind==="prisoner-break"){
   const now=beginCue("prisoner:break",.22,2);if(now!==null){foley(now,"steel",.19*gain,.20,1620,.44,2);foley(now+.075,"bone",.24*gain,.16,2200,.68,2);foley(now+.155,"mass",.16*gain,.22,720,.81,2);}return;
  }
  if(id>=45&&id<=60){
   const warning=event==="telegraph"||event==="attack"&&(/(?:-warn|-warning)$/.test(String(e.attackKind||""))||e.attackKind==="reed-ambush"||e.attackKind==="glass-reflect");
   const part=event==="death"?5:warning?2:event==="attack"||event==="release"?3:0;
   const priority=part===5||part===2?2:part===3;
   const now=beginCue("late:"+part+":"+id,part===0?1.75:part===5?.22:.19,priority);
   if(now!==null)lateMobCue(now,id,part,part===5?Math.min(1,gain+.26):part===0?gain*.62:gain*.94,priority);
   return;
  }
  if(e.type===43||e.type===44){
   const wind=event==="attack"&&/-warn$/.test(e.attackKind||""),attack=event==="attack"&&!wind;
   const now=beginCue("village-hunter:"+e.type+":"+(wind?"wind":event),wind?.3:attack?.22:1.55,wind?2:1);if(now===null)return;
   if(e.type===43){hiss(now,.10*gain,wind?900:1600,.13,"bandpass",1);sweep(now+.03,wind?340:170,85,"triangle",.1*gain,.2,900,1);}
   else{hiss(now,.07*gain,wind?700:3200,.12,wind?"lowpass":"highpass",1);sweep(now+.04,wind?250:930,wind?115:240,"triangle",.075*gain,.12,1900,1);}
   return;
  }
  if(e.type===42){
   const plant=event==="attack"&&e.attackKind==="village-coffin-planted",wind=event==="attack"&&e.attackKind==="village-coffin-warn";
   const now=beginCue("village-coffin:"+(plant?"plant":wind?"wind":event),plant?.4:wind?.25:1.4,plant||wind?2:1);if(now===null)return;
   sweep(now,plant?93:wind?220:145,plant?44:wind?95:55,"triangle",.12*gain,.20,650,2);
   hiss(now+.035,.12*gain,plant?580:1100,.16,"lowpass",1);if(plant)sweep(now+.045,520,170,"square",.038*gain,.14,1300,1);return;
  }
  if(e.type===41){
   const wind=e.attackKind==="village-bell-warn",ring=event==="attack"&&e.attackKind==="village-bell-call",part=event==="death"?"death":wind?"wind":ring?"ring":event;
   const now=beginCue("village-bell:"+part,part==="ring"?.4:part==="wind"?.25:1.75,ring||wind?2:1);if(now===null)return;
   if(ring){sweep(now,510,468,"sine",.16*gain,.48,1400,2);sweep(now,1177,1109,"sine",.085*gain,.3,2600,2);sweep(now+.025,2240,2090,"triangle",.047*gain,.17,3500,2);}
   else if(wind){hiss(now,.07*gain,1450,.1,"bandpass",2);sweep(now+.04,930,640,"triangle",.08*gain,.15,2400,2);}
   else{hiss(now,.065*gain,530,.16,"lowpass",1);sweep(now+.04,220,72,"triangle",.065*gain,.23,790,1);}
   return;
  }
  if(id>=21){
   const warning=event==="attack"&&(/(?:-warn|-warning)$/.test(String(e.attackKind||"")));
   const part=event==="death"?5:event==="attack"?warning?2:3:0;
   const priority=part===5||warning?2:part===3;
   const now=beginCue("regional:"+part+":"+id,part===0?1.75:part===5?.22:.19,priority);
   if(now!==null)regionalCue(now,id,part,part===5?Math.min(1,gain+.26):part===0?gain*.62:gain*.94,priority);
   return;
  }
  if(id===20){
   const part=event==="death"?5:event==="attack"?e.attackKind==="cave-heal-warn"?2:e.attackKind==="cave-heal"?3:-1:0;
   if(part<0)return;
   const priority=part===5||part===2?2:part===3;
   const now=beginCue("healer:"+part,part===0?1.75:part===5?.22:.19,priority);
   if(now!==null)healerCue(now,part,part===5?Math.min(1,gain+.26):part===0?gain*.58:gain*.94,priority);
   return;
  }
  if(id>=13){
   const warning=event==="attack"&&String(e.attackKind||"").endsWith("-warn");
   const part=event==="death"?5:event==="attack"?warning?2:3:0;
   const priority=part===5||warning?2:part===3;
   const now=beginCue("cave:"+part+":"+id,part===0?1.75:part===5?.22:.19,priority);
   if(now!==null)caveCue(now,id,part,part===5?Math.min(1,gain+.26):part===0?gain*.58:gain*.94,priority);
   return;
  }
  const priority=event==="death"?2:event==="attack";
  const now=beginCue("mob:"+event+":"+id,event==="attack"?.19:event==="death"?.22:1.75,priority);if(now===null)return;
  if(e.type>=8&&e.type<=12&&(event==="attack"||event==="death")){
   const dying=event==="death",gain2=gain*(dying?.9:.75);
   if(e.type===8){sweep(now,dying?108:82,dying?27:51,"triangle",.20*gain2,.27,580,2);hiss(now+.04,.12*gain2,760,.17,"lowpass",2);}
   else if(e.type===9){sweep(now,dying?590:380,dying?62:850,"sine",.14*gain2,.23,1450,2);hiss(now+.05,.16*gain2,1820,.19,"bandpass",2);}
   else if(e.type===10){sweep(now,dying?142:190,dying?33:72,"sawtooth",.13*gain2,.28,780,2);hiss(now,.09*gain2,930,.17,"lowpass",2);}
   else if(e.type===11){sweep(now,dying?920:340,dying?84:1320,"triangle",.12*gain2,.22,2850,2);hiss(now+.06,.13*gain2,2400,.12,"highpass",2);}
   else{sweep(now,dying?300:180,dying?45:68,"square",.10*gain2,.14,1500,2);sweep(now+.075,94,34,"sine",.16*gain2,.21,500,2);}
   return;
  }
  if(event==="attack"){
   if(id===1&&e.attackKind==="pursuit-warning"){sweep(now,270,920,"sine",.12*gain,.25,2300,true);hiss(now+.06,.10*gain,2200,.19,"highpass",true);return;}
   if(id===1&&e.attackKind==="pursuit"){sweep(now,1250,180,"triangle",.16*gain,.25,3000,true);hiss(now,.13*gain,1400,.19,"lowpass",true);return;}
   signature(now,enemyAttack[id],gain*.90,1,true);
   // One distinct follow-on material accent for each enemy attack, even if it misses.
   if(id===0)sweep(now+.065,380,150,"square",.10*gain,.065,1900,true);
   else if(id===1)hiss(now+.04,.12*gain,900,.16,"lowpass",true);
   else if(id===2)sweep(now+.05,180,48,"triangle",.15*gain,.18,660,true);
   else if(id===3)sweep(now+.045,1720,560,"triangle",.11*gain,.14,4800,true);
   else if(id===4)sweep(now+.115,75,29,"sine",.18*gain,.20,370,true);
   else if(id===5)sweep(now+.024,790,230,"triangle",.09*gain,.07,2200,true);
   else if(id===6)sweep(now+.09,1230,2270,"sine",.10*gain,.13,5700,true);
   else sweep(now+.07,2350,610,"sine",.11*gain,.14,4600,true);
  }else if(event==="death")playDeath(e,id,Math.max(e.big?.42:0,gain),now);
  else signature(now,speciesVoice[id],gain*.49);
 }
 function bossCue(e,event){
  if(!e)return;const id=species(e)>=13?4:species(e),phase=Math.max(1,Math.min(3,e.phase||1)),pattern=Number(e.morbiusBoss?e.mPattern:e.specialType)||0;
  const now=beginCue("boss:"+event,event==="warn"?.20:.13,2);if(now===null)return;
  const gain=Math.max(.35,sceneGain(e));
  if(e.trialJudge){const warn=event==="warn";sweep(now,144+phase*24,warn?810:65,"triangle",.20*gain,.38,1200,2);sweep(now+.11,560,warn?1120:210,"sine",.14*gain,.32,2500,2);hiss(now+.06,.18*gain,900,.20,"bandpass",2);return;}
  if(e.finalGuardian){
   const biome=e.guardianMap||0,weight=gain*(.88+phase*.06),warn=event==="warn";
   if(biome>=3&&biome<=7){regionGuardianCue(now,biome,event,weight,phase,pattern);return;}
   if(biome===0){sweep(now,72,178,"triangle",.19*weight,.42,750,2);hiss(now+.08,.28*weight,680,.12,"lowpass",2);sweep(now+.18,warn?133:400,warn?560:110,"sine",.12*weight,.23,1200,2);}
   else if(biome===1){sweep(now,1350,warn?2600:450,"triangle",.13*weight,.30,4200,2);sweep(now+.10,210,65,"sawtooth",.17*weight,.31,900,2);}
   else{sweep(now,64,warn?250:29,"sawtooth",.24*weight,.43,640,2);hiss(now+.03,.35*weight,1100,.22,"lowpass",2);sweep(now+.16,340,warn?850:75,"triangle",.15*weight,.30,1300,2);}
   return;
  }
  // The actual Village transformation is an independent creature, not a
  // second generic boss arrival. Keep the existing spawn budget and noise
  // cursor; replace only the two tonal/material transients on that receipt.
  if(event==="spawn"&&e.bossKind==="detachedArm"&&e===guardianRun.arm&&guardianRun.enemy?.guardianId==="village"&&guardianRun.enemy.armDetached){
   foley(now,"bone",.18*gain,.20,2050,.54,2);
   hiss(now+.003,.12*gain*1.1,2050,Math.min(.21,.23*.82),"bandpass",2);
   foley(now+.12,"mass",.16*gain,.29,610,.31,2);
   return;
  }
  if(event==="spawn"||event==="phase"){
   signature(now,speciesVoice[id],gain*1.1,.75+phase*.10,2);
   sweep(now+.12,78+phase*13,174+phase*47,"sawtooth",.12*gain,.29,980,2);
   if(event==="phase")sweep(now+.24,330+phase*50,142+phase*44,"sine",.09*gain,.24,2150,2);
  }else if(event==="warn"){
   // Rising charge signals the warning geometry before actual damage; pattern alters pitch/rhythm.
   const pitch=.88+phase*.12+(pattern%7)*.065;
   signature(now,enemyAttack[id],gain*.75,pitch,2);
   sweep(now+.06,120*pitch,530*pitch,"triangle",.09*gain,.18,2400,2);
  }else{
   signature(now,enemyAttack[id],gain*(1+phase*.075),.85+(pattern%7)*.12,2);
   if(pattern===2||pattern===5)hiss(now+.04,.14*gain,2200+phase*320,.17,"highpass",2);
   else sweep(now+.035,105+pattern*15,35,"sawtooth",.15*gain,.25,770,2);
  }
 }
 const heroPain=[[245,66,"triangle",.18,.17,900,.07,920],[380,102,"sine",.16,.23,1200,.04,1400],[520,185,"triangle",.13,.14,1800,.05,1850],[145,44,"sawtooth",.16,.20,620,.05,710]];
 function confirmedDamage(payload,now,id){
  const source=Number.isInteger(payload?.sourceType)?payload.sourceType:payload?.enemy?.type;
  // Ranged boss hazards retain their title/source type even without an enemy object.
  const guardianBiome=payload?.enemy?.finalGuardian?payload.enemy.guardianMap:
   (payload?.guardianMap??payload?.sourceGuardianMap??({
    "УТОНУВШИЙ ПАТРИАРХ":3,"ПЕПЕЛЬНЫЙ МАРШАЛ":4,"АРХИЕПИСКОП БЕЗМОЛВИЯ":5,"ЦАРЬ САРКОФАГОВ":6,"ВЛАДЫКА ТРОНА БЕЗДНЫ":7
   }[payload?.sourceTitle])??(payload?.big&&payload?.kind==="boss-special"?({21:3,25:4,31:5,33:6,38:7})[source]:undefined));
  if(guardianBiome>=3&&guardianBiome<=7){regionGuardianCue(now,guardianBiome,"hit",1,payload?.enemy?.phase||1,payload?.enemy?.specialType||0);return;}
  if(source>=45&&source<=60){lateMobCue(now,source,4,payload?.big?1.12:1,2);return;}
  if(source>=21&&source<=40){regionalCue(now,source,4,payload?.big?1.12:1,2);return;}
  if(source>=13&&source<=18){caveCue(now,source,4,payload?.big?1.12:1,2);return;}
  if(!Number.isInteger(source)||source<0||source>=inflicted.length){signature(now,heroPain[id]||heroPain[0],1,1,2);return;}
  const kind=payload?.kind,weight=payload?.big?1.12:1;
  const q=inflicted[source],material=["bone","wind","growl","steel","stone","bone","glass","wet"][source];
  foley(now,material,q[3]*weight,q[4],q[5],(q[0]*13+q[1]*7)/997,2);
  hiss(now+.003,q[6]*weight,q[7],Math.min(.18,q[4]),"bandpass",2);
  if(source===0)sweep(now+.04,590,160,"triangle",.11,.075,2200,2);
  else if(source===1)sweep(now+.05,390,950,"sine",.10,.18,1900,2);
  else if(source===2)hiss(now+.045,.19,570,.17,"lowpass",2);
  else if(source===3)sweep(now+.04,1620,500,"triangle",.13,.16,4600,2);
  else if(source===4)sweep(now+.10,78,28,"sine",.19,.23,350,2);
  else if(source===5)sweep(now+.024,1100,190,"triangle",.10,.09,3200,2);
  else if(source===6)sweep(now+.07,1520,760,"sine",.12,.18,4700,2);
  else sweep(now+.06,148,34,"square",.13,.23,730,2);
  // Distant ranged and boss-special impacts have an extra, short material accent.
  if(kind==="projectile"||kind==="ranged"||kind==="arrow")hiss(now+.012,.075,4200,.065,"highpass",2);
  else if(kind==="boss-special"||kind==="boss"||kind==="special")sweep(now+.08,95,38,"triangle",.12,.18,510,2);
 }
 function heroCue(payload,event){
  const id=payload?.hero??hero;
  const now=beginCue("hero:"+event,event==="hurt"?.20:.13,event==="hurt"?2:true);if(now===null)return;
  if(event==="dash"){
   if(id===7){signature(now,cast.ashasArc,.62,.75,true);sweep(now+.11,270,99,"sine",.08,.16,900,true);}
   else if(id===8){signature(now,stepHero[8],1.2,.72,true);signature(now+.065,stepHero[8],.85,1.15,true);hiss(now+.10,.12,1500,.12,"bandpass",true);}
   else if(id===9){signature(now,stepHero[9],1.2,1.05,true);hiss(now+.07,.11,650,.17,"lowpass",true);}
   else signature(now,cast.gust,.72,1.1+id*.16,true);
  }
  else if(event==="hurt"){
   confirmedDamage(payload,now,id);
   // Preserve mob hit provenance, adding a quiet character-specific reaction.
   if(id===7)sweep(now+.065,315,122,"triangle",.09,.13,1020,2);
   else if(id===8)hiss(now+.046,.13,1860,.13,"bandpass",2);
   else if(id===9)shoutVoice(now+.038,107,.11,.21,2);
  }
  else if(event==="ultimate"){
   if(id===7){sweep(now,210,840,"sine",.17,.46,2000,true);sweep(now+.16,325,1010,"triangle",.13,.31,2500,true);hiss(now+.24,.15,1800,.17,"bandpass",true);}
   else if(id===8){sweep(now,187,45,"sawtooth",.24,.32,720,true);hiss(now+.07,.23,2500,.16,"bandpass",true);sweep(now+.18,530,88,"triangle",.14,.19,1700,true);}
   else if(id===9)echoShout(now,true);
   else if(id===0){sweep(now,150,45,"sawtooth",.24,.38,720,true);hiss(now+.06,.26,1220,.18,"lowpass",true);sweep(now+.18,870,190,"triangle",.13,.26,3200,true);}
   else if(id===1){sweep(now,58,98,"sine",.22,.55,850,true);sweep(now+.09,260,660,"triangle",.13,.5,1900,true);sweep(now+.22,390,780,"sine",.11,.4,2300,true);}
   else if(id===2){sweep(now,680,1560,"triangle",.13,.18,4300,true);hiss(now+.12,.30,3900,.14,"highpass",true);sweep(now+.20,1480,380,"sine",.10,.25,4000,true);}
   else if(id===4){sweep(now,200,45,"square",.16,.35,930,true);hiss(now+.06,.22,4000,.12,"highpass",true);}
   else if(id===5){sweep(now,96,55,"triangle",.21,.43,650,true);sweep(now+.11,650,210,"sine",.10,.4,1800,true);}
   else if(id===6){sweep(now,320,880,"sine",.15,.42,2800,true);sweep(now+.18,1240,210,"triangle",.12,.46,3200,true);}
   else{sweep(now,120,40,"sawtooth",.20,.45,870,true);sweep(now+.05,1650,520,"sine",.12,.28,2900,true);hiss(now+.12,.37,1250,.12,"lowpass",true);}
  }
 }
 function ultimateStep(v){
  const id=v?.hero??0,now=beginCue("ult:step:"+id,.20,true);if(now===null)return;
  if(id===7){sweep(now,610,142,"sine",.13,.17,1700,true);sweep(now+.075,810,220,"triangle",.082,.16,2000,true);}
  else if(id===8){sweep(now,204,49,"triangle",.17,.19,770,true);hiss(now+.05,.14,2200,.105,"bandpass",true);}
  else if(id===9){sweep(now,88,30,"triangle",.20,.23,410,true);hiss(now+.035,.13,560,.18,"lowpass",true);}
  else if(id===0){hiss(now,.12,1450,.12,"bandpass",true);sweep(now+.015,420,145,"triangle",.10,.13,2100,true);}
  else if(id===1){sweep(now,410,135,"triangle",.10,.14,1500,true);sweep(now+.04,820,460,"sine",.06,.14,2200,true);}
  else if(id===2){hiss(now,.11,v.stage==="arrow-hit"?3000:6000,.10,"highpass",true);sweep(now,1250,440,"triangle",.10,.11,3000,true);}
  else if(id===4){hiss(now,.10,3900,.12,"highpass",true);hiss(now+.075,.10,2600,.10,"highpass",true);}
  else if(id===5){sweep(now,150,45,"triangle",.16,.20,550,true);sweep(now+.06,900,175,"triangle",.10,.15,2100,true);}
  else if(id===6){sweep(now,v.stage==="hex-mark"?440:1050,v.stage==="hex-mark"?980:120,"sine",.10,.22,2300,true);}
  else{sweep(now,1400,430,"sine",.10,.16,2800,true);hiss(now+.02,.13,1100,.065,"lowpass",true);}
 }
 function resetScene(){lastX=lastY=null;stepTravel=0;lastStepBeat=null;stepClock=0;ambientTick=0;enemyVoiceCD=1.1;cueSpecies=0;enemyPositions=new WeakMap();landscapeAt=(ctx?.currentTime||0)+.8;landscapeKey="";landscapeSerial=0;}
 // One quiet original environmental transient, never a new loop or voice
 // pool. The existing effects mute, pause, recovery and low-priority quota
 // apply to every source. Combat warnings keep their reserved slots.
 const landscapeMaterials=[
  ["wind",.048,.32,590,2.7],     // Forest: soft rustle
  ["wet",.043,.18,1080,3.8],      // Cave: distant drip
  ["cloth",.044,.24,780,3.3],     // Village: abandoned fabric
  ["wet",.049,.32,470,2.8],      // Swamp: slow water
  ["steel",.036,.22,950,3.6],    // Fortress: distant loose iron
  ["wind",.042,.40,355,4.0],     // Cathedral: air through stone
  ["stone",.037,.25,610,4.2],    // Necropolis: settling masonry
  ["arcane",.037,.32,540,3.4]    // Abyss: hollow pressure
 ];
 function updateLandscape(){
  if(!allowed()||state!=="play"||typeof map!=="number"||!landscapeMaterials[map])return;
  const now=ctx.currentTime,weather=typeof WeatherState!=="undefined"?WeatherState.current(time):null,
   wet=weather&&["drizzle","rain","storm"].includes(weather.weather)&&weather.intensity>.07,
   key=map+":"+(wet?weather.weather:"clear")+":"+mode;
  if(key!==landscapeKey){landscapeKey=key;landscapeAt=now+.25;}
  if(now<landscapeAt)return;
  // Do not add a competing regional sound to a boss telegraph. Rain can
  // remain faintly audible so the visible weather does not disappear in combat.
  if(!wet&&mode==="boss"){landscapeAt=now+1;return;}
  if(wet){
   const kind=weather.weather,amount=Math.min(1,Math.max(0,weather.intensity)),
    level=(kind==="storm"?.066:kind==="rain"?.051:.033)*amount*(mode==="boss"?.38:1);
   landscapeAt=now+.48;
   const at=beginCue("landscape:weather",.48,false);
   if(at!==null)hiss(at,level,kind==="storm"?1050:kind==="rain"?1750:2400,.43,"bandpass",false,true);
   return;
  }
  const [material,level,dur,filter,spacing]=landscapeMaterials[map],variant=landscapeSerial++%3;
  landscapeAt=now+spacing+variant*.49;
  const at=beginCue("landscape:biome",2.4,false);
  if(at!==null)foley(at,material,level,dur,filter,.21+variant*.19,false);
 }
 function altarReward(){
  if(state!=="play")return;
  const at=beginCue("altar:reward",.18,true);if(at===null)return;
  // Warm metal, a soft stone release and a falling glass glint. All three
  // are original material transients, not a pitched musical fanfare.
  foley(at,"steel",.15,.24,1950,.24,true);
  foley(at+.085,"stone",.10,.19,850,.55,true);
  foley(at+.16,"glass",.12,.32,2750,.76,true);
 }
 function updateScene(dt){
  // Defensive transport reconciliation: story/cinematic overlays pause the
  // transport. If control returns to a real run without the resume signal,
  // recover the existing score/effects once, respecting saved mute settings.
  if(state==="play"&&!playing)resume();
  if(playing&&state==="play"&&mode!=="menu"){
   // Use authoritative gameplay clock (not wall time, so pauses and bosses cannot shift playlist).
   runClock=typeof time==="number"?Math.max(0,time):runClock+Math.max(0,dt);
   selectTheme(Math.min(themes.length-1,Math.floor(runClock/TRACK_SECONDS)));
  }
  if(!allowed()||state!=="play"){lastX=lastY=null;stepTravel=0;lastStepBeat=null;return;}
  stepClock+=dt;
  const visualTime=typeof anim==="number"?anim:stepClock,beat=Math.floor(visualTime*(heroWalkFPS[hero]||9)/3);
  if(lastX!==null){
   const dx=p.x-lastX,dy=p.y-lastY,n=Math.hypot(dx,dy);
   // Reset on teleport, and don't make walking noises during the dash animation.
   if(n<100&&p.burst<=0&&n>.015){
    stepTravel=Math.min((stride[hero]||24)*1.6,stepTravel+n);
    // Footfalls share the six-frame walk cycle: one for each three-frame stride.
    if(lastStepBeat!==null&&lastStepBeat!==beat&&stepTravel>2){
     const now=beginCue("hero:step",.12,false);
     if(now!==null){signature(now,stepHero[hero]||stepHero[0],1,(beat%2)?.95:1.05);if(hero===8)signature(now+.055,stepHero[8],.65,1.26);stepTravel=0;}
    }
   }else stepTravel=0;
  }
  lastX=p.x;lastY=p.y;lastStepBeat=beat;
  ambientTick-=dt;enemyVoiceCD-=dt;if(ambientTick>0)return;
  ambientTick=.52;nearby.fill(null);nearDistance.fill(Infinity);nearMoving.fill(0);
  // At most an occasional single scan (no per-enemy audio node or allocation).
  for(const e of enemies){
   if(e.dead||e.frozen>0)continue;const id=species(e),dx=e.x-p.x,dy=e.y-p.y,n=dx*dx+dy*dy;
   if(n<190*190){
    const prior=enemyPositions.get(e),moving=prior&&((e.x-prior.x)**2+(e.y-prior.y)**2)>9;
    if(prior){prior.x=e.x;prior.y=e.y;}else enemyPositions.set(e,{x:e.x,y:e.y});
    if(n<nearDistance[id]){nearDistance[id]=n;nearby[id]=e;nearMoving[id]=moving?1:0;}
   }
  }
  for(let offset=0;offset<nearby.length;offset++){
   const id=(cueSpecies+offset)%nearby.length,e=nearby[id];if(!e)continue;
   cueSpecies=(id+1)%nearby.length;
   const gain=Math.max(.1,1-Math.sqrt(nearDistance[id])/220);
   if(nearMoving[id]){const now=beginCue("mob:step",.26);if(now!==null){if(id>=45)lateMobCue(now,id,1,gain*.65,false);else if(id>=21)regionalCue(now,id,1,gain*.65,false);else if(id===20)healerCue(now,1,gain*.65,false);else if(id>=13)caveCue(now,id,1,gain*.65,false);else signature(now,stepEnemy[id],gain*.65,e.big?.75:1);}}
   if(enemyVoiceCD<=0){mobCue(e,"voice");enemyVoiceCD=1.6;}
   break;
  }
  updateLandscape();
 }
 // Distinct material transitions on committed player interactions only.
 // Enemy arrivals retain their own rift:exit cue; no persistent portal loop.
 function portalEntry(fold){
  if(state!=="play")return;
  const at=beginCue(fold?"portal:fold":"portal:nightmare",.22,true);if(at===null)return;
  if(fold){
   // Tight tear, passing air, short crystal closure at the paired gate.
   foley(at,"silk",.12,.13,1720,.34,true);
   foley(at+.035,"wind",.14,.22,960,.59,true);
   foley(at+.105,"glass",.11,.22,2580,.83,true);
  }else{
   // A heavier threshold: pressure, arcane surge, distant impact.
   foley(at,"mass",.18,.24,620,.19,true);
   foley(at+.045,"arcane",.17,.36,1550,.67,true);
   foley(at+.12,"thunder",.13,.36,780,.42,true);
  }
 }
 GameEvents.on("portal:entered",()=>portalEntry(false));
 GameEvents.on("abyss:quest-fold-cross",()=>portalEntry(true));
 // Actual mandatory Forest objective: crack only on destruction, never on a
 // partial hit, a root relocation or an attack into the protected Guardian.
 // The second sever includes a heavier release of the barrier. Materials come
 // from the existing combat Foley bank; no sustained layer or oscillator.
 function guardianRootCut(v){
  const e=v?.guardian,points=e?.rootHearts?.points;
  if(state!=="play"||!e?.finalGuardian||e.guardianId!=="forest"||e.dead||!points?.some(q=>q.id===v.id&&q.cut&&q.dead&&q.hp===0))return;
  const gain=sceneGain(v);if(gain<.08)return;
  const at=beginCue("guardian:root:cut:"+v.id,.18,2);if(at===null)return;
  const last=points.every(q=>q.cut);
  // Reserve the decisive low release first so even one remaining shared
  // voice can identify the final sever under pressure.
  if(last)foley(at,"stone",.16*gain,.30,650,.26,2);
  foley(at+(last?.025:0),"bone",.18*gain,.12,2150,.52,2);
  foley(at+(last?.070:.045),"leather",.12*gain,.17,1080,.81,2);
 }
 GameEvents.on("guardian:rootCut",guardianRootCut);
 // The carried flame can expire without an enemy hit. Give the player a
 // material cue at the actual lantern state transition, including retries.
 // Use the existing shared bank and priority slots, never an ambient loop.
 function beaconCue(v,lit){
  if(typeof Expedition==="undefined"||state!=="play"||map!==3||p.hp<=0||!Expedition.active())return;
  const q=Expedition.snapshot(),lamp=q?.lamps?.[v?.index];
  if(!lamp||q.id!==v.id||q.index!==v.index)return;
  if(lit?(!lamp.lit||lamp.litAt!==time||q.flame!==0):(q.phase!=="recover"||q.flame!==0||lamp.lit))return;
  const at=beginCue("expedition:beacon:"+(lit?"lit":"out"),.18,2);if(at===null)return;
  if(lit){
   foley(at,"fire",.17,.23,1870,.43,2);
   foley(at+.075,"steel",.10,.24,1370,.71,2);
  }else{
   foley(at,"wet",.19,.24,1230,.39,2);
   foley(at+.055,"cloth",.11,.20,740,.74,2);
  }
 }
 GameEvents.on("expedition:beacon-lit",v=>beaconCue(v,true));
 GameEvents.on("expedition:beacon-extinguished",v=>beaconCue(v,false));
 GameEvents.on("altar:activated",altarReward);
 GameEvents.on("weapon:cast",playCast);
 GameEvents.on("player:dash",v=>heroCue(v,"dash"));
 GameEvents.on("player:hurt",v=>heroCue(v,"hurt"));
 GameEvents.on("player:ultimate",v=>heroCue(v,"ultimate"));
 GameEvents.on("player:ultimate-step",ultimateStep);
 GameEvents.on("relic:activation",v=>{const now=beginCue("relic:"+v.id,.18,true);if(now===null)return;
  if(v.id==="ancientHeart"){sweep(now,290,730,"sine",.14,.42,1900,true);}
  else if(v.id==="fallenSeal"){sweep(now,600,92,"triangle",.16,.22,1800,true);}
  else{sweep(now,92,42,"sawtooth",.18,.27,900,true);hiss(now+.04,.20,1600,.12,"lowpass",true);}
 });
 GameEvents.on("enemy:spawn",e=>mobCue(e,"spawn"));
 GameEvents.on("enemy:attack",e=>mobCue(e,"attack"));
 GameEvents.on("expedition:arsenal-warning",e=>mobCue(e,"attack"));
 GameEvents.on("expedition:arsenal-shot",e=>mobCue(e,"attack"));
 GameEvents.on("enemy:telegraph",e=>{if(e?.type>=45&&e.type<=60)mobCue(e,"telegraph");});
 GameEvents.on("enemy:rift-emerge",v=>{const gain=sceneGain(v);if(gain<.08)return;const now=beginCue("rift:exit",.22,2);if(now!==null){foley(now,"arcane",.20*gain,.16,2020,.66,2);foley(now+.045,"glass",.14*gain,.13,3150,.81,2);foley(now+.09,"stone",.11*gain,.09,1180,.92,2);}});
 GameEvents.on("enemy:release-sound",e=>{if(e?.type>=45&&e.type<=60)mobCue(e,"release");});
 GameEvents.on("enemy:death",e=>mobCue(e,"death"));
 GameEvents.on("guardian:retainerDeath",e=>mobCue(e,"death"));
 GameEvents.on("enemy:heal",v=>{confirmedHeal(v);regionalSupport(v,"heal");});
 for(const event of ["buff","shield","debuff","support"])GameEvents.on("enemy:"+event,v=>regionalSupport(v,event));
 for(const event of ["spawn","phase","warn","attack"])GameEvents.on("boss:"+event,e=>bossCue(e,event));
 function schedule(){
  clearInterval(timer);timer=null;
  if(!ctx||!enabled||!playing||menuSuppressed()||(ctx.state&&ctx.state!=="running"))return;
  hit();timer=setInterval(hit,Math.round((mode==="menu"?titleTheme:currentTheme()).beat*1000));
 }
 function selectTheme(index){
  if(index===themeIndex)return;
  themeIndex=index;step=0;
  if(!ctx||!playing||!enabled||(ctx.state&&ctx.state!=="running"))return;
  const next=1-active,old=active,now=ctx.currentTime;active=next;
  buses[next].gain.cancelScheduledValues(now);buses[old].gain.cancelScheduledValues(now);
  buses[next].gain.setValueAtTime(Math.max(.0001,buses[next].gain.value),now);
  buses[next].gain.linearRampToValueAtTime(MUSIC_GAIN,now+3.5);
  buses[old].gain.setValueAtTime(buses[old].gain.value,now);buses[old].gain.linearRampToValueAtTime(0,now+3.5);
  schedule();
 }
 function syncSavedSettings(){
  if(typeof window.gameSettings?.music==="boolean")enabled=window.gameSettings.music;
  effectsEnabled=window.gameSettings?.sfx!==false;
  const v=Number(window.gameSettings?.musicVolume);if(Number.isFinite(v))volume=Math.max(0,Math.min(1,v));
  if(master&&ctx)master.gain.setTargetAtTime(volume,ctx.currentTime,.08);
 }
 function contextChanged(){
  if(!ctx)return;
  if(ctx.state&&ctx.state!=="running"){
   clearInterval(timer);timer=null;needsRecovery=true;
   return;
  }
  if(playing&&!menuSuppressed()){
   const now=ctx.currentTime;
   if(needsRecovery){syncSavedSettings();effects.gain.cancelScheduledValues(now);effects.gain.setTargetAtTime(effectsEnabled?.85:0,now,.035);needsRecovery=false;}
   if(enabled&&timer===null){
    // A theme might have advanced while WebKit suspended the audio clock.
    buses.forEach((b,i)=>{b.gain.cancelScheduledValues(now);b.gain.setTargetAtTime(i===active?MUSIC_GAIN:0,now,.08);});
    schedule();
   }
  }
 }
 function wakeContext(){
  if(ctx?.resume&&ctx.state!=="running"){
   try{const result=ctx.resume();if(result?.then)result.then(contextChanged).catch(()=>{});}catch(e){}
  }
 }
 // Touch activation happens on release in Safari; pointerdown alone is insufficient.
 // Start a silent one-frame source directly inside the real gesture, then resume.
 // A pending autoplay resume must NEVER prevent subsequent genuine gesture attempts.
 function unlockAudio(){
  if(menuSuppressed())return;
  // The actual tap that closes a paused dialogue can be the only trusted
  // activation Safari provides. Prime that gesture even while transport is
  // paused; priming alone does not start music or effects.
  syncSavedSettings();
  if(!enabled&&!effectsEnabled)return;
  if(typeof state!=="undefined"&&state==="play"&&!playing)resume();
  init();if(!ctx)return;
  if(ctx.state&&ctx.state!=="running"){
   try{
    if(ctx.createBuffer&&ctx.createBufferSource){
     unlockBuffer=unlockBuffer||ctx.createBuffer(1,1,ctx.sampleRate||44100);
     const source=ctx.createBufferSource();source.buffer=unlockBuffer;
     source.connect(ctx.destination);source.onended=()=>source.disconnect?.();source.start(0);
    }
   }catch(e){}
   needsRecovery=true;wakeContext();
  }else contextChanged();
 }
 if(typeof addEventListener==="function"){
  for(const event of ["pointerdown","pointerup","touchend","click","keydown"])
   addEventListener(event,unlockAudio,{capture:true,passive:true});
 }

 function silenceMusic(){
  clearInterval(timer);timer=null;
  if(!ctx)return;const now=ctx.currentTime;
  buses.forEach(b=>{b.gain.cancelScheduledValues(now);b.gain.setTargetAtTime(0,now,.11);});
 }
 function silenceEffects(){if(!ctx)return;const now=ctx.currentTime;effects.gain.cancelScheduledValues(now);effects.gain.setTargetAtTime(0,now,.035);}
 function unmuteEffects(){
  if(!ctx||!effectsEnabled||!playing||menuSuppressed())return;
  wakeContext();const now=ctx.currentTime;effects.gain.cancelScheduledValues(now);effects.gain.setTargetAtTime(.85,now,.045);
 }
 function unmuteMusic(){
  if(!ctx||!enabled||!playing||menuSuppressed())return;
  wakeContext();const now=ctx.currentTime;
  buses.forEach((b,i)=>{b.gain.cancelScheduledValues(now);b.gain.setTargetAtTime(i===active?MUSIC_GAIN:0,now,.7);});
  schedule();
 }
 function start(next){
  syncSavedSettings();if(next!=="menu"||!pageObscured)init();resetScene();mode=next||"ambient";scoreMap=mode!=="menu"&&typeof map!=="undefined"&&Number.isInteger(map)&&scoreOrder[map]?map:null;themeIndex=0;runClock=0;playing=true;step=0;active=0;
  if(menuSuppressed()){silenceMusic();silenceEffects();needsRecovery=true;return;}
  if(!ctx)return;wakeContext();const now=ctx.currentTime;cueTimes.clear();cueWindowStart=-1000;cueCount=0;
  buses.forEach(b=>b.gain.cancelScheduledValues(now));
  buses[0].gain.setValueAtTime(enabled?MUSIC_GAIN:0,now);buses[1].gain.setValueAtTime(0,now);effects.gain.cancelScheduledValues(now);effects.gain.setValueAtTime(effectsEnabled?.85:0,now);
  if(enabled)schedule();else silenceMusic();
  if(!effectsEnabled)silenceEffects();
 }
 function funeralCue(stage,area){
  syncSavedSettings();if(!effectsEnabled||volume<=0)return;init();if(!ctx)return;wakeContext();
  const now=ctx.currentTime;effects.gain.cancelScheduledValues(now);effects.gain.setTargetAtTime(.85,now,.018);
  if(stage==="embers"){hiss(now,.18,460+area*150,.32,"lowpass",true);sweep(now,72,48,"sine",.11,.36,550,true);}
  if(stage==="flare"){hiss(now,.24,1000+area*350,.46,"bandpass",true);sweep(now,105,260+area*60,"triangle",.13,.40,1250,true);}
  if(stage==="rise"){hiss(now,.15,2600,.36,"bandpass",true);sweep(now+.05,130,285,"sine",.15,.42,1100,true);sweep(now+.18,390+area*40,185,"triangle",.075,.25,1800,true);}
 }
 function startMenu(){if(playing&&mode==="menu")return;start("menu");}
 function menuCue(primary=false){
  if(menuSuppressed())return;
  syncSavedSettings();if(!effectsEnabled||volume<=0)return;init();if(!ctx)return;wakeContext();
  if(ctx.state&&ctx.state!=="running")return;
  const now=ctx.currentTime;if((cueTimes.get("menu")??-10)+.065>now)return;
  cueTimes.set("menu",now);effects.gain.cancelScheduledValues(now);effects.gain.setTargetAtTime(.85,now,.018);
  // A soft metallic click and a deeper confirmation chime, never a combat sound.
  sweep(now,primary?305:780,primary?590:430,"triangle",primary?.10:.08,.085,1800,true);
  if(primary)sweep(now+.06,610,915,"sine",.055,.18,2200,true);
 }
 function setMode(next){if(mode!==next)mode=next;}
 function pause(){playing=false;resetScene();silenceMusic();silenceEffects();}
 function resume(){
  syncSavedSettings();
  // Selecting a visible level-up card returns to play while the score was
  // never paused. Keep its active beat timer rather than inserting a beat.
  const keepBeat=playing&&ctx&&(!ctx.state||ctx.state==="running")&&enabled&&timer!==null;
  playing=true;resetScene();init();
  if(enabled){if(!keepBeat)unmuteMusic();}else silenceMusic();
  if(effectsEnabled)unmuteEffects();else silenceEffects();
 }
 function setEnabled(v){enabled=!!v;if(!enabled)silenceMusic();else if(playing&&!menuSuppressed()){init();unmuteMusic();}}
 function setEffectsEnabled(v){effectsEnabled=!!v;resetScene();if(!effectsEnabled)silenceEffects();else if(playing&&!menuSuppressed()){init();unmuteEffects();}}
 function suspendMenuPage(){
  if(pageObscured)return;
  pageObscured=true;
  if(mode==="menu"){silenceMusic();silenceEffects();needsRecovery=true;}
 }
 function restoreMenuPage(){
  if(!pageObscured||(typeof document!=="undefined"&&document.hidden))return;
  pageObscured=false;
  if(mode!=="menu"||!playing)return;
  // Honor the stored toggles, not the pre-hide gains. No simulation or
  // dialogue state changes; only a foreground menu may restart transport.
  syncSavedSettings();init();if(!ctx)return;
  needsRecovery=true;
  if(ctx.state&&ctx.state!=="running"){wakeContext();return;}
  contextChanged();if(!enabled)silenceMusic();
 }
 if(typeof document!=="undefined"&&typeof document.addEventListener==="function")
  document.addEventListener("visibilitychange",()=>{if(document.hidden)suspendMenuPage();else restoreMenuPage();});
 if(typeof addEventListener==="function"){
  addEventListener("pagehide",suspendMenuPage);
  addEventListener("pageshow",e=>{if(e.persisted)restoreMenuPage();});
 }
 function setVolume(v){v=Number(v);if(!Number.isFinite(v))return;volume=Math.max(0,Math.min(1,v));if(ctx)master.gain.setTargetAtTime(volume,ctx.currentTime,.08);}
 return {start,setMode,pause,resume,setEnabled,setEffectsEnabled,setVolume,playSfx,updateScene,startMenu,menuCue,funeralCue,unlock:unlockAudio,
  // Read-only metadata is useful for regression and future soundtrack credits.
  nowPlaying:()=>({name:mode==="menu"?titleTheme.name:currentTheme().name,index:mode==="menu"?-1:themeIndex,trackId:mode==="menu"?-1:selectedTrack(),map:scoreMap,count:themes.length,elapsed:runClock,mode,secondsPerTrack:TRACK_SECONDS})};
})();
window.soundtrack=soundtrack;
