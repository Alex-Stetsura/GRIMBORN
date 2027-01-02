/*
 * GRIMBORN SOLO release audit. No browser/physical device claim.
 * Usage: node tests/solo-release-smoke.cjs [baseline-checkout]
 * If omitted, native pixel/state comparisons use the same checkout only
 * as a repeatability check, not as evidence of parity with an old release.
 */
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root);
if(!fs.existsSync(path.join(before,'index.html')))throw Error('Missing baseline checkout: '+before);
// Historical before-fix regressions (story repeat .172, axle width .173)
// remain candidate-only here once fixed. Their explicit tests still accept
// the original exact pre-fix checkout for differential proof.
const regular=['chapter-journey','random-encounters','regional-rare-encounters','caravan-intercept-organic169','chapel-sortie-organic170','expedition','cave-scout-expedition171','expedition-ledger','guardian-battle-shifts','guardian-transformations','regional-guardian-phases','guardian-root-barrier','recurring-boss-pressure','recurring-boss-pressures','recurring-boss-shifts','recurring-pressure-arena','special-guardian-aim','guardians','forest-guardian-art','guardian-art-cross-map','campaign-roster-audit','ordinary-raster-coverage','mob-art-v2-runtime','hero-portfolios','hero-signatures','signature-visible-target','signature-menu-plan172','weapon-path-ui','weapon-path-upgrade-ui','hero-ultimates','current-heroes-50','friend-heroes','friend-hero-visuals','arachnid-spit-dash-audit','gold-altar','gold-altar-activation','save-transfer-native','save-recovery','save-cross-tab','audio','guardian-root-cut-audio','music','weather','landscape-altar-audio','style-reference-lock','bestiary-regional-index','bestiary-portraits-atlas','bestiary-portraits-portable','guardian-dossier-portraits-atlas','guardian-dossier-portraits-portable','mobile-controls','mobile-layout-stability','mobile-cramped-viewport','mobile-editor-pointer-owner','fps-lifecycle-gap','mobile-compact-prompts','mobile-run-lifecycle-audit','mobile-page-lifecycle-native','intro-background-lifecycle','seal-cinematic-lifecycle','seal-cinematics','story-cinematography','upgrade-audio-lifecycle','mobile-controls-storage-failure','settings-persistence-native','hud-keyboard-native','keyboard-space-transition','keyboard-movement-transition','trial-summary-detail','nocturne-prewarm-reentry','death-review','app-install-manifest','app-install-guidance','projectile-cover','fortress-strip-cover-corners','cathedral-reflection-warning','cathedral-organ-cover-warning','forge-pendulum-warning-width','village-censer-cap172','swamp-brood-warning-width','swamp-beacon-audio173','wagon-cargo-organic173','village-arm-audio174','mobile-control-confirmation174','altar-trial-organic174','story-keyboard-repeat','crypt-axle-contact-warning','thread-cards175','passive-rank-display175','sustain-balance','menu-icons','malkar-upgrade-presentation','upgrade-preview','profile-write-confirmation175','save-unsaved-export-native','save-import-external-winner','menu-audio-page-lifecycle176'];
const paired=['caravan-intercept169','chapel-sortie170','refugee-evacuation','cave-expedition','village-expedition','swamp-expedition','fortress-expedition','cathedral-expedition','necropolis-expedition','abyss-expedition','sharp-resolution','app-viewport-regression','death-review-tactics','wagon-cargo173','altar-trial174'];
const results=[];
for(const [name,args] of [...regular.map(n=>[n,[]]),...paired.map(n=>[n,[before]])]){
 const start=Date.now(),ret=spawnSync(process.execPath,[path.join(__dirname,name+'.cjs'),...args],{cwd:root,encoding:'utf8',maxBuffer:24*1024*1024});
 const ok=ret.status===0&&!ret.error;
 results.push({name,ok,seconds:Math.round((Date.now()-start)/100)/10});
 if(!ok){console.error(ret.stderr||ret.stdout||String(ret.error));}
 console.log((ok?'PASS ':'FAIL ')+name);
}
console.log(JSON.stringify({reference:before===root?'self-repeatability':before,passed:results.filter(x=>x.ok).length,total:results.length,physicalIPhone:false,results},null,2));
process.exitCode=results.some(x=>!x.ok)?1:0;
