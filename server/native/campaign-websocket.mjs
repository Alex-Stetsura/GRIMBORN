// Same-origin fallback mailbox, not a second simulation. D1 is the only
// coordination point; sockets may live in completely different Worker isolates.
const CAMPAIGN_WS_PROTOCOL="grimborn-mailbox-v1";
async function routeCampaignSocket(req,env,url){
 const db=env.DB;
 if(req.method!=="GET"||String(req.headers.get("upgrade")||"").toLowerCase()!=="websocket")return fail(426,"Требуется WebSocket.");
 if(url.search||req.headers.get("origin")!==url.origin)return fail(403,"Недопустимый источник.");
 if(!db?.batch||typeof WebSocketPair==="undefined")return fail(503,"WebSocket недоступен.");
 const protocols=String(req.headers.get("sec-websocket-protocol")||"").split(",").map(x=>x.trim());
 const auth=protocols.length===2&&protocols[0]===CAMPAIGN_WS_PROTOCOL&&/^auth\.([A-Za-z0-9_-]{32})$/.exec(protocols[1]);
 if(!auth)return fail(401,"Комната закрыта.");
 // Token is supplied only in the upgrade header. Never echoed, never in URLs.
 const h=await hash(auth[1]),row=await byToken(db,h,Date.now());
 if(!row)return fail(401,"Комната закрыта.");
 const r=JSON.parse(row.data),isHost=row.host_token===h;
 if(!r.campaign||transport(r)!=="relay"||phase(r,Date.now())!=="active")return fail(409,"Другой режим комнаты.");
 const [client,server]=Object.values(new WebSocketPair());
 server.accept();
 attachCampaignSocket(server,db,h,row,r,isHost);
 return new Response(null,{status:101,webSocket:client,headers:{"sec-websocket-protocol":CAMPAIGN_WS_PROTOCOL,"cache-control":"no-store"}});
}
function attachCampaignSocket(ws,db,h,initialRow,room,isHost){
 let closed=false,busy=false,pending=null,newest=-1,lastHeartbeat=0,rateAt=Date.now(),rateCount=0;
 const code=initialRow.code,roleColumn=isHost?"host_token":"guest_token",roleName=isHost?"host":"guest";
 let lastOther=-1;
 function close(reason,code=4000){if(closed)return;closed=true;pending=null;try{ws.close(code,reason);}catch{}}
 function send(v){if(closed)return false;try{if((ws.bufferedAmount||0)>240000){close("backpressure",4002);return false;}ws.send(JSON.stringify(v));return true;}catch{close("send failed",4002);return false;}}
 // Lightweight authenticated room heartbeat, separate from packet batches. If the
 // room is revoked/deleted or expired, every batch is guarded by its row as well.
 async function heartbeat(now){
  if(now-lastHeartbeat<4000)return true;
  for(let tries=0;tries<3;tries++){
   const row=await byToken(db,h,now);if(!row||row.code!==code||row[roleColumn]!==h)return false;
   const r=JSON.parse(row.data);if(!r.campaign||transport(r)!=="relay"||phase(r,now)!=="active"||!r[roleName])return false;
   if(now-r[roleName].seen<1200){lastHeartbeat=now;return true;}
   r[roleName].seen=now;if(await update(db,row,r)){lastHeartbeat=now;return true;}
  }
  return false;
 }
 async function exchange(b,now){
  // One transactional RPC for independent latest-only publish and read. No
  // global room map or assumption that both peers share an isolate.
  const gate="WHERE code=? AND "+roleColumn+"=? AND expires_at>? AND guest_token IS NOT NULL";
  const guard="EXISTS(SELECT 1 FROM native_rooms "+gate+")";
  const statements=[];
  if(isHost&&b.frame!==null){
   statements.push(db.prepare("INSERT INTO native_campaign_frames(code,host_seq,host_frame) SELECT ?,?,? WHERE "+guard+" ON CONFLICT(code) DO UPDATE SET host_seq=excluded.host_seq, host_frame=excluded.host_frame WHERE excluded.host_seq>native_campaign_frames.host_seq").bind(code,b.seq,JSON.stringify(b.frame),code,h,now));
  }else if(!isHost){
   statements.push(db.prepare("INSERT INTO native_campaign_frames(code,guest_seq,guest_input,guest_input_at) SELECT ?,?,?,? WHERE "+guard+" ON CONFLICT(code) DO UPDATE SET guest_seq=excluded.guest_seq,guest_input=excluded.guest_input,guest_input_at=excluded.guest_input_at WHERE excluded.guest_seq>native_campaign_frames.guest_seq").bind(code,b.seq,JSON.stringify(b.input),now,code,h,now));
  }
  const cols=isHost?"f.guest_seq,CASE WHEN f.guest_seq>? THEN f.guest_input ELSE NULL END AS guest_input,f.guest_input_at":"f.host_seq,CASE WHEN f.host_seq>? THEN f.host_frame ELSE NULL END AS host_frame";
  statements.push(db.prepare("SELECT "+cols+" FROM native_rooms r LEFT JOIN native_campaign_frames f ON f.code=r.code WHERE r.code=? AND r."+roleColumn+"=? AND r.expires_at>? AND r.guest_token IS NOT NULL").bind(isHost?lastOther:Math.max(lastOther,b.after),code,h,now));
  const results=await db.batch(statements),msg=results.at(-1)?.results?.[0];
  if(!msg){close("room closed",4001);return;}
  if(isHost){
   const age=msg.guest_input_at?Math.max(0,Date.now()-msg.guest_input_at):0,seq=msg.guest_seq??-1,fresh=msg.guest_input&&seq>lastOther&&age<850;
   if(fresh)lastOther=seq;
   send({ack:b.seq,input:fresh?JSON.parse(msg.guest_input):null,inputAge:age,inputSeq:seq});
  }else{
   const seq=msg.host_seq??-1,fresh=msg.host_frame&&seq>Math.max(lastOther,b.after);
   if(fresh)lastOther=seq;
   send({ack:b.seq,frame:fresh?JSON.parse(msg.host_frame):null,frameSeq:seq});
  }
 }
 async function drain(){
  if(busy||closed)return;busy=true;
  try{
   while(pending&&!closed){
    const b=pending;pending=null;const now=Date.now();
    if(!await heartbeat(now)){close("room closed",4001);break;}
    if(!closed)await exchange(b,Date.now());
   }
  }catch{close("mailbox unavailable",4003);}finally{busy=false;}
 }
 ws.addEventListener("message",ev=>{
  if(closed)return;const now=Date.now();
  if(now-rateAt>=1000){rateAt=now;rateCount=0;}if(++rateCount>24){close("rate limit",4008);return;}
  if(typeof ev.data!=="string"||ev.data.length>(isHost?240000:1024)){close("invalid packet",4004);return;}
  let b;try{b=JSON.parse(ev.data);}catch{close("invalid packet",4004);return;}
  if(!exact(b,["seq","input","frame","after"])||!Number.isSafeInteger(b.seq)||b.seq<0||b.seq>0x7fffffff||!Number.isSafeInteger(b.after)||b.after< -1||b.after>0x7fffffff){close("invalid packet",4004);return;}
  if(b.seq<=newest)return;
  // Authoritative frame and bounded intent are mutually exclusive. Validate
  // even a packet that is later coalesced, before it can enter the mailbox.
  if(isHost?(b.input!==null||b.frame!==null&&!campaignFrameOk(globalThis.CoopStream.unpack(b.frame),room.world)):(b.frame!==null||!campaignInputOk(b.input))){close("invalid role packet",4004);return;}
  newest=b.seq;pending=b;void drain();
 });
 ws.addEventListener("close",()=>{closed=true;pending=null;});
 ws.addEventListener("error",()=>close("socket error",4002));
 send({ready:true});
}
