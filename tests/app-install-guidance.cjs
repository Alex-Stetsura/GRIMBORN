// Actual settings script + modeled document metadata, not a physical iPhone test.
// The inliner is exercised on a minimal local fixture to avoid packing all art.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),os=require('node:os');
const {inlineDocument}=require('../scripts/inline-preview.cjs');
const root=path.resolve(__dirname,'..'),script=fs.readFileSync(path.join(root,'settings.js'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const selector='meta[name="grimborn-distribution"][content="portable"]';
const hasMarker=s=>s.includes('<meta name="grimborn-distribution" content="portable">');
function render({metadata=html,legacyStandalone=false,displayStandalone=false,state='menu'}={}){
 let output='',writes=0,visited=0;
 const ctx=vm.createContext({document:{querySelector:s=>s===selector&&hasMarker(metadata)?{}:null,createElement:()=>({style:{}}),body:{appendChild(){}},addEventListener(){}},
  localStorage:{getItem:()=>null,setItem(){writes++}},resetArtDensity(){},performance:{now:()=>0},addEventListener(){},canvas:{width:390,height:844},state,
  navigator:{standalone:legacyStandalone},matchMedia:q=>({matches:q==='(display-mode: standalone)'&&displayStandalone}),
  panel:s=>output=s,open(){visited++},location:{assign(){visited++}}});
 ctx.window=ctx;vm.runInContext(script,ctx);vm.runInContext('openSettings()',ctx);
 A.equal(writes,0);A.equal(visited,0);
 return output;
}
A(!hasMarker(html),'Canonical source must not mark itself portable');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gb-app-guide-'));let portable;
try{
 fs.writeFileSync(path.join(tmp,'index.html'),'<html><head><link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="app/icon-180.png"></head><body>test</body></html>');
 portable=inlineDocument(tmp);
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
const regular=render(),legacy=render({legacyStandalone:true}),display=render({displayStandalone:true});
A.match(regular,/На iPhone: открой страницу в Safari/);A.match(regular,/Сначала скопируй код прогресса/);
A.match(legacy,/Игра уже открыта отдельно от браузера/);A.equal(legacy,display);
A.match(render({metadata:portable}),/автономная HTML-копия/i,'Portable output must not advertise installing itself');
A(hasMarker(portable),'Portable output needs an explicit distribution marker');
A.match(regular,/не нативное приложение iOS/);A.match(legacy,/не нативное приложение iOS/);
A(!/rel="(?:manifest|apple-touch-icon)"/.test(portable));
for(const flags of [{},{legacyStandalone:true},{displayStandalone:true}]){
 const result=render({metadata:portable,...flags});
 A.match(result,/автономная HTML-копия/i);A.match(result,/Сначала скопируй код прогресса/);
 A.match(result,/href="https:\/\/alex-stetsura\.github\.io\/GRIMBORN\/" target="_blank" rel="noopener noreferrer"/);
 A.doesNotMatch(result,/Игра уже открыта отдельно от браузера|На iPhone: открой страницу в Safari/);
}
A.doesNotMatch(render({state:'pause',metadata:portable}),/ПРИЛОЖЕНИЕ И ПРОГРЕСС/);
console.log('PASS actual settings render: canonical browser, legacy and display standalone, portable wins over standalone signals; marker only in inlined document; no writes/navigation or pause changes');
