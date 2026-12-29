// Standalone procedural art for the Obelisk and its judge.
function drawChallengeSite(){
 if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active()){GuardianEcho.draw();return;}
 const q=challengeDiscovery;if(!q||q.defeated||q.enemy)return;
 const x=X(q.x),y=Y(q.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
 c.save();c.translate(x,y);
 c.fillStyle="#221d2a";c.beginPath();c.ellipse(0,0,37,22,0,0,Math.PI*2);c.fill();
 c.strokeStyle="#69558b";c.lineWidth=2;c.beginPath();c.ellipse(0,0,29,17,0,0,Math.PI*2);c.stroke();
 for(let i=0;i<8;i++){const a=i*Math.PI/4;rect(Math.cos(a)*25-2,Math.sin(a)*14-2,4,4,"#9f82d2");}
 rect(-14,-10,28,8,"#3e354e");rect(-10,-47,20,37,"#554968");rect(-7,-44,3,33,"#9284ab");
 c.fillStyle="#22202d";c.beginPath();c.moveTo(-13,-46);c.lineTo(0,-62);c.lineTo(13,-46);c.fill();
 c.font="bold 17px serif";c.textAlign="center";c.fillStyle="#dfceff";c.fillText("?",0,-20-Math.sin(anim*3)*3);
 c.restore();glow(x,y-27,45,"#ac8cf4");
}
function drawTrialJudge(e,x,y){
 const t=anim*5,phase=e.phase||1,wind=e.warn>0?1-e.warn/(e.warnMax||1):0,levitate=Math.sin(t)*3;
 c.save();c.translate(x,y);c.fillStyle="#15111a";c.beginPath();c.ellipse(0,0,29,9,0,0,Math.PI*2);c.fill();
 c.translate(0,-levitate-5);const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(v=>c.lineTo(...v));c.closePath();c.fill();};
 poly([[-17,-57],[-28,-36],[-33,-5],[-14,-11],[0,1],[13,-11],[33,-5],[28,-36],[17,-57]],"#252030");
 poly([[-15,-54],[-21,-35],[-25,-11],[-12,-18],[0,-6],[13,-18],[25,-11],[21,-35],[15,-54]],"#5a4a72");
 for(let i=0;i<5;i++)rect(-10+i*5,-45+i%2*4,2,27,"#8b7ba5");
 poly([[-17,-56],[-12,-76],[0,-83],[12,-76],[17,-56],[0,-50]],"#39334c");
 poly([[-8,-67],[0,-75],[8,-67],[5,-56],[-5,-56]],"#d9c9b0");
 rect(-7,-67,5,3,"#892e8e");rect(2,-67,5,3,"#892e8e");
 rect(-10,-50,20,5,"#a698c7");rect(-4,-48,8,17,"#34273e");rect(-2,-45,4,11,"#efceff");
 for(const sign of [-1,1]){c.save();c.translate(sign*21,-45);c.rotate(sign*(.26+wind*.65+Math.sin(t+sign)*.08));rect(-6,0,12,24,"#77708b");rect(-3,19,6,9,"#d4c7aa");
  if(sign===1){rect(-2,20,4,47,"#ad9d7c");poly([[-6,21],[-12,6],[0,-3],[12,6],[6,21]],"#b6a0d4");poly([[0,1],[7,10],[0,18],[-7,10]],"#f2dbff");}
  c.restore();}
 for(let j=0;j<phase*2;j++){const a=t*.35+j*Math.PI*2/(phase*2);rect(Math.cos(a)*31-2,-38+Math.sin(a)*18,4,6,"#d0b1fa");}
 c.restore();glow(x,y-36,55,"#a88bdc");
}
