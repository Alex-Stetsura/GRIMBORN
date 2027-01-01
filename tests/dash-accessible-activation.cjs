// Actual input handlers, modeled pointer/click provenance. Not a real phone
// or VoiceOver test; ordinary physical pointerdown remains immediate.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),buttons={},handlers={},documentHandlers={};let now=0,dashes=0,ults=0,pauses=0;
const el=id=>buttons[id]||=( {id,handlers:{},addEventListener(k,f){this.handlers[k]=f;}});
const ctx=vm.createContext({window:null,canvas:el('game'),$:el,state:'play',hero:7,stick:null,mx:0,my:0,keys:{},performance:{now:()=>now},document:{hidden:false,addEventListener(k,f){documentHandlers[k]=f;}},addEventListener(k,f){handlers[k]=f;},dash(){dashes++},ultimate(){ults++},pause(){pauses++},store(){}});
ctx.window=ctx;vm.runInContext(fs.readFileSync(path.join(root,'src/input.js'),'utf8'),ctx);
const dash=el('dash'),ult=el('ultimate'),pause=el('pause'),click=(detail=0,extra={})=>({detail,...extra});
const press=id=>({pointerId:id,preventDefault(){this.prevented=true;}}),keyboard=code=>({code,target:dash,preventDefault(){this.prevented=true;}});
A.equal(typeof dash.onclick,'function','Dash needs a keyboard/assistive detail=0 click path');
dash.onclick(click());A.equal(dashes,1);dash.onclick(click());A.equal(dashes,2,'two independent assistive activations');
const down=press(11);dash.handlers.pointerdown(down);A(down.prevented);A.equal(dashes,3);
dash.onclick(click(1));dash.onclick(click(0,{pointerType:'touch'}));dash.onclick(click(0,{sourceCapabilities:{firesTouchEvents:true}}));dash.onclick(click());A.equal(dashes,3,'pointer-origin follow-ups cannot duplicate');
now=800;dash.handlers.pointerup(press(11));dash.onclick(click());A.equal(dashes,3,'long press follow-up guarded at pointerup');
now=1200;dash.onclick(click());A.equal(dashes,4,'guard expires for genuine later assistive action');
// Two actual touches stay immediate, no artificial touch cooldown here.
dash.handlers.pointerdown(press(12));dash.handlers.pointerup(press(12));dash.handlers.pointerdown(press(13));A.equal(dashes,6);
dash.handlers.pointercancel(press(13));dash.onclick(click());A.equal(dashes,6);
// Explicit keyboard Enter can activate immediately even after pointer input.
dash.handlers.keydown(keyboard('Enter'));dash.onclick(click());A.equal(dashes,7);
handlers.keydown(keyboard('Space'));A.equal(dashes,8);handlers.keyup(keyboard('Space'));dash.onclick(click());A.equal(dashes,8);
now=1601;dash.onclick(click());A.equal(dashes,9);
ult.handlers.pointerdown(press(14));ult.onclick(click(1));ult.onclick(click());A.equal(ults,2,'ultimate existing behavior unchanged');
pause.onclick();A.equal(pauses,1);ctx.state='pause';dash.onclick(click()); // state guard belongs to actual dash(); native test verifies it.
console.log('PASS detail=0 fallback, pointer provenance and short follow-up guard, long press, immediate physical touches, explicit Enter/Space, unchanged ultimate/pause actions');
