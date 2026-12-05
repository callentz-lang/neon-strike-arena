// Neon Strike Arena - original browser FPS
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W=innerWidth,H=innerHeight,playing=false,paused=false,last=0,timeLeft=180,health=100,ammo=30,reserve=120;
let sens=5,volume=.7,selectedMap='NIGHT MARKET',weapon='VX-7';
let keys={},mouse={x:W/2,y:H/2,down:false},yaw=0,pitch=0;
const player={x:240,y:240,r:12};
const walls=[{x:90,y:90,w:330,h:30},{x:90,y:90,w:30,h:250},{x:390,y:90,w:30,h:200},{x:90,y:310,w:150,h:30},{x:280,y:310,w:140,h:30},{x:90,y:430,w:330,h:30},{x:90,y:430,w:30,h:150},{x:390,y:430,w:30,h:150},{x:180,y:200,w:160,h:25},{x:180,y:200,w:25,h:110},{x:315,y:200,w:25,h:110},{x:180,y:555,w:240,h:25}];
let bots=[];
function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight}resize();addEventListener('resize',resize);

function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id)?.classList.add('active')}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showScreen(b.dataset.page)));
document.getElementById('settingsBtn').onclick=()=>showScreen('settings');
document.getElementById('closeSettings').onclick=()=>showScreen('home');
document.getElementById('applySettings').onclick=()=>{sens=+document.getElementById('sensitivity').value;volume=+document.getElementById('volume').value/100;showScreen('home')};

document.querySelectorAll('.weapon').forEach(b=>b.onclick=()=>{document.querySelectorAll('.weapon').forEach(x=>x.classList.remove('active'));b.classList.add('active');weapon=b.dataset.name;document.getElementById('weaponName').textContent=weapon;document.getElementById('damageStat').textContent=b.dataset.stat;document.getElementById('weaponHud').textContent=weapon.split(' ')[0]});
document.querySelectorAll('.map-card').forEach(b=>b.onclick=()=>{document.querySelectorAll('.map-card').forEach(x=>x.classList.remove('active'));b.classList.add('active');selectedMap=b.dataset.map;document.getElementById('selectedMapName').textContent=selectedMap});

function spawnBots(){bots=[];for(let i=0;i<5;i++)bots.push({x:500+Math.random()*280,y:130+Math.random()*430,r:10,health:100,hit:0})}
function startGame(){showScreen('none');document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById('home').classList.remove('active');document.getElementById('hud').classList.remove('hidden');canvas.style.display='block';playing=true;paused=false;health=100;ammo=30;reserve=120;timeLeft=180;spawnBots();player.x=250;player.y=260;yaw=0;pitch=0;canvas.requestPointerLock?.();last=performance.now();requestAnimationFrame(loop)}
document.getElementById('playBtn').onclick=startGame;
function pauseGame(){if(!playing)return;paused=!paused;if(paused){document.exitPointerLock?.();showScreen('pause')}else{document.getElementById('pause').classList.remove('active');canvas.requestPointerLock?.()}}
document.getElementById('pauseBtn').onclick=pauseGame;document.getElementById('resumeBtn').onclick=pauseGame;
document.getElementById('quitBtn').onclick=()=>{playing=false;paused=false;document.exitPointerLock?.();canvas.style.display='none';document.getElementById('hud').classList.add('hidden');showScreen('home')};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Escape'&&playing)pauseGame();if(e.key.toLowerCase()==='r')reload()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('mousemove',e=>{if(playing&&!paused&&document.pointerLockElement===canvas){yaw+=(e.movementX*.0025*(sens/5));pitch=Math.max(-.5,Math.min(.5,pitch-e.movementY*.002*(sens/5)))}});
canvas.addEventListener('mousedown',()=>{mouse.down=true;shoot()});addEventListener('mouseup',()=>mouse.down=false);

function blocked(x,y,r=10){if(x-r<0||y-r<0||x+r>900||y+r>700)return true;return walls.some(w=>x+r>w.x&&x-r<w.x+w.w&&y+r>w.y&&y-r<w.y+w.h)}
function reload(){if(ammo===30||reserve<=0)return;const n=Math.min(30-ammo,reserve);ammo+=n;reserve-=n;updateAmmo()}
function updateAmmo(){document.getElementById('ammoText').textContent=ammo}
function shoot(){if(!playing||paused)return;if(ammo<=0){reload();return}ammo--;updateAmmo();
 let best=null,bd=999,angle=yaw;
 bots.forEach(b=>{let dx=b.x-player.x,dy=b.y-player.y,d=Math.hypot(dx,dy),ba=Math.atan2(dy,dx),diff=Math.abs(Math.atan2(Math.sin(ba-angle),Math.cos(ba-angle)));if(diff<.12&&d<bd){bd=d;best=b}});
 if(best){best.health-=weapon.includes('SPECTRE')?55:weapon.includes('K-45')?28:36;best.hit=1;if(best.health<=0){document.getElementById('killfeed').insertAdjacentHTML('afterbegin','<div>ROOKIE_01 <b style="color:#42e8d2">◆</b> OMEGA-'+Math.floor(Math.random()*10)+'</div>');setTimeout(()=>document.getElementById('killfeed').firstChild?.remove(),3500);best.x=500+Math.random()*280;best.y=130+Math.random()*430;best.health=100}}
}

function loop(now){if(!playing)return;if(!paused){const dt=Math.min(.032,(now-last)/1000);last=now;update(dt);draw()}else last=now;requestAnimationFrame(loop)}
function update(dt){let dx=(keys.d?1:0)-(keys.a?1:0),dy=(keys.s?1:0)-(keys.w?1:0),l=Math.hypot(dx,dy)||1;let ca=Math.cos(yaw),sa=Math.sin(yaw);let nx=player.x+(dx*ca-dy*sa)*170*dt,ny=player.y+(dx*sa+dy*ca)*170*dt;if(!blocked(nx,player.y,12))player.x=nx;if(!blocked(player.x,ny,12))player.y=ny;
 if(mouse.down) {if(!canvas._lastShot||nowMs()>canvas._lastShot+110){canvas._lastShot=nowMs();shoot()}}
 bots.forEach(b=>{let dx=player.x-b.x,dy=player.y-b.y,d=Math.hypot(dx,dy)||1;if(d>150){if(!blocked(b.x+dx/d*35*dt,b.y))b.x+=dx/d*35*dt;if(!blocked(b.x,b.y+dy/d*35*dt))b.y+=dy/d*35*dt}else if(Math.random()<dt*.7){health-=3;document.querySelector('.damage-flash').style.borderWidth='18px';setTimeout(()=>document.querySelector('.damage-flash').style.borderWidth='0',100)}});b.hit=Math.max(0,(b.hit||0)-dt);
 health=Math.max(0,health);document.getElementById('healthText').textContent=Math.ceil(health);document.getElementById('healthBar').style.width=health+'%';
 timeLeft-=dt;if(timeLeft<=0){timeLeft=180;health=100}
 let m=Math.floor(timeLeft/60),s=Math.floor(timeLeft%60);document.getElementById('timer').textContent=m+':'+String(s).padStart(2,'0')
}
function nowMs(){return performance.now()}

function draw(){ctx.fillStyle='#090f16';ctx.fillRect(0,0,W,H);
 // radar/ground pseudo-3D arena
 let horizon=H*.48+pitch*H*.5;ctx.fillStyle='#101923';ctx.fillRect(0,horizon,W,H-horizon);ctx.fillStyle='#090e13';ctx.fillRect(0,0,W,horizon);
 ctx.fillStyle='#182630';for(let i=-15;i<15;i++){let x=W/2+(i*100)-((yaw*100)%100);ctx.fillRect(x,horizon,2,H-horizon)}
 // ceiling grid
 ctx.strokeStyle='rgba(66,232,210,.08)';ctx.beginPath();for(let i=0;i<=10;i++){let y=horizon+(H-horizon)*(i*i/100);ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();
 // simple first-person wall renderer
 ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-yaw);ctx.scale(W/900,H/700);
 walls.forEach(w=>{ctx.fillStyle='#263a44';ctx.fillRect(w.x-player.x+450,w.y-player.y+350,w.w,w.h);ctx.strokeStyle='#42e8d2';ctx.strokeRect(w.x-player.x+450,w.y-player.y+350,w.w,w.h)});
 bots.forEach(b=>{let x=b.x-player.x+450,y=b.y-player.y+350;if(x>-30&&x<W&&y>-30&&y<H){ctx.fillStyle=b.hit?'#fff':'#d95a70';ctx.beginPath();ctx.arc(x,y,15,0,7);ctx.fill();ctx.fillStyle='#101820';ctx.fillRect(x-12,y-25,24,10)}});ctx.restore();
 // weapon view model
 ctx.save();ctx.translate(W*.58,H*.82);ctx.rotate(-.08);ctx.fillStyle='#263640';ctx.fillRect(-40,-35,260,115);ctx.fillStyle='#42e8d2';ctx.fillRect(70,-25,150,18);ctx.fillStyle='#111920';ctx.fillRect(190,-12,120,22);ctx.restore();
 // minimap
 ctx.fillStyle='rgba(7,14,20,.85)';ctx.fillRect(25,H-165,130,130);ctx.strokeStyle='#36505a';ctx.strokeRect(25,H-165,130,130);walls.forEach(w=>ctx.fillRect(25+w.x/7,H-165+w.y/7,w.w/7,w.h/7));ctx.fillStyle='#42e8d2';ctx.beginPath();ctx.arc(25+player.x/7,H-165+player.y/7,3,0,7);ctx.fill();bots.forEach(b=>{ctx.fillStyle='#ff4668';ctx.fillRect(25+b.x/7,H-165+b.y/7,3,3)});
}
