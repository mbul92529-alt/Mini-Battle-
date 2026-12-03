(()=>{
const canvas=document.getElementById('c'),ctx=canvas.getContext('2d'),W=900,H=560;
const $=id=>document.getElementById(id); let keys={},mouse={x:650,y:280},running=false,player,bots,shots,score,last=0,fireHeld=false;
function reset(){player={x:W/2,y:H/2,r:15,hp:100,cd:0};score=0;shots=[];bots=[];for(let i=0;i<6;i++){let a=i*Math.PI/3;bots.push({x:W/2+Math.cos(a)*300,y:H/2+Math.sin(a)*220,r:14,hp:2,cd:Math.random()*1.5})}updateUI()}
function updateUI(){$('hp').textContent=Math.max(0,Math.ceil(player.hp));$('score').textContent=score;$('left').textContent=bots.length}
function start(){reset();$('start').style.display='none';$('end').style.display='none';running=true;last=performance.now();requestAnimationFrame(loop)}
function finish(win){running=false;$('endtitle').textContent=win?'ARENA DIMENANGKAN!':'PERMAINAN SELESAI';$('endtext').textContent=win?`Hebat! Semua bot berhasil dikalahkan. Skor: ${score}.`:`HP habis. Skor akhir: ${score}. Coba strategi bergerak dan membidik lagi!`;$('end').style.display='flex'}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function draw(){ctx.fillStyle='#24483f';ctx.fillRect(0,0,W,H);
 // arena grid and cover
 ctx.strokeStyle='#ffffff0c';for(let x=0;x<W;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.fillStyle='#426b58';[[100,100,95,38],[690,110,110,42],[130,420,125,45],[660,405,120,48],[400,70,65,24]].forEach(a=>{ctx.fillRect(...a);ctx.fillStyle='#5b8067';ctx.fillRect(a[0],a[1],a[2],7);ctx.fillStyle='#426b58'});
 bots.forEach(b=>{circle(b.x,b.y,b.r,'#e76f51');circle(b.x-4,b.y-3,3,'#fff');circle(b.x+4,b.y-3,3,'#fff');ctx.fillStyle='#402b2b';ctx.fillRect(b.x-7,b.y+5,14,3)});
 shots.forEach(s=>circle(s.x,s.y,4,s.from==='p'?'#ffe08a':'#ff9a8b'));
 let ang=Math.atan2(mouse.y-player.y,mouse.x-player.x);ctx.save();ctx.translate(player.x,player.y);ctx.rotate(ang);ctx.fillStyle='#78e6c1';ctx.fillRect(0,-5,25,10);circle(0,0,player.r,'#4da8da');circle(5,-5,3,'#eaf8ff');ctx.restore();
 ctx.fillStyle='#d9f3e9';ctx.font='14px system-ui';ctx.fillText('AREA LATIHAN • HINDARI BOT',18,26)}
function shoot(x,y,from){let a=Math.atan2(y-(from==='p'?player.y:x),x-(from==='p'?player.x:y));}
function loop(t){if(!running)return;let dt=Math.min((t-last)/1000,.04);last=t;
 let dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0),len=Math.hypot(dx,dy)||1;
 player.x=Math.max(18,Math.min(W-18,player.x+dx/len*220*dt));player.y=Math.max(18,Math.min(H-18,player.y+dy/len*220*dt));
 player.cd-=dt;if((keys.Space||fireHeld||mouse.down)&&player.cd<=0){let a=Math.atan2(mouse.y-player.y,mouse.x-player.x);shots.push({x:player.x+Math.cos(a)*20,y:player.y+Math.sin(a)*20,vx:Math.cos(a)*520,vy:Math.sin(a)*520,from:'p',life:1.4});player.cd=.22}
 bots.forEach(b=>{let a=Math.atan2(player.y-b.y,player.x-b.x),d=Math.hypot(player.x-b.x,player.y-b.y);if(d>120){b.x+=Math.cos(a)*65*dt;b.y+=Math.sin(a)*65*dt}b.cd-=dt;if(d<390&&b.cd<=0){shots.push({x:b.x,y:b.y,vx:Math.cos(a)*235,vy:Math.sin(a)*235,from:'b',life:2});b.cd=1.4+Math.random()*.7}if(d<player.r+b.r+3){player.hp-=12*dt}});
 shots=shots.filter(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(s.life<=0||s.x<0||s.y<0||s.x>W||s.y>H)return false;
 if(s.from==='p'){for(let i=bots.length-1;i>=0;i--){let b=bots[i];if(Math.hypot(s.x-b.x,s.y-b.y)<b.r+5){b.hp--;if(b.hp<=0){bots.splice(i,1);score+=100;updateUI()}return false}}}else if(Math.hypot(s.x-player.x,s.y-player.y)<player.r+4){player.hp-=8;return false}return true});
 updateUI();draw();if(player.hp<=0){finish(false);return}if(!bots.length){finish(true);return}requestAnimationFrame(loop)}
canvas.addEventListener('pointermove',e=>{let r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height});
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture?.(e.pointerId);mouse.down=true});canvas.addEventListener('pointerup',()=>mouse.down=false);canvas.addEventListener('pointerleave',()=>mouse.down=false);
window.addEventListener('keydown',e=>{keys[e.key]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault()});window.addEventListener('keyup',e=>keys[e.key]=false);
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>$('fire').addEventListener(ev,()=>fireHeld=false));
$('play').onclick=start;$('again').onclick=start;reset();draw();
})();
