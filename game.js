const canvas=document.getElementById('pitch'),ctx=canvas.getContext('2d');
let W,H,scale,last=0,paused=false,matchTime=38418;
const keys={};
const ball={x:.5,y:.5,vx:0,vy:0,owner:null,spin:0};
const players=[];
function addPlayer(team,i){const home=team===0;let x,y;if(i===10)x=home?.91:.09,y=.5;else if(i===9)x=home?.78:.22,y=.5;else{x=(home?.66:.34)+((i%3)-1)*.08;y=.18+(i%7)*.108}players.push({team,i,x,y,vx:0,vy:0,tx:x,ty:y,number:i+1,stamina:1,card:0,tackle:0})}
for(let i=0;i<11;i++)addPlayer(0,i);for(let i=0;i<11;i++)addPlayer(1,i);
players[10].x=.91;players[21].x=.09;let active=5;
function resize(){const r=canvas.getBoundingClientRect();const d=window.devicePixelRatio||1;W=r.width;H=r.height;canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)}addEventListener('resize',resize);resize();
addEventListener('keydown',e=>{keys[e.key.toLower?e.key.toLower():e.key]=true;if(e.key===' '){e.preventDefault();shoot()}if(e.key.toLower()==='e')pass();if(e.key.toLower()==='f')tackle();if(e.key.toLower()==='p')togglePause()});
addEventListener('keyup',e=>{keys[e.key.toLower()?e.key.toLower():e.key]=false});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;const down=e=>{e.preventDefault();keys[k]=true;if(k===' '){e.prevent;shoot()}if(k==='e')pass();if(k==='f')tackle()};const up=e=>{keys[k]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)});
function togglePause(){paused=!paused;document.getElementById('pauseOverlay').classList.toggle('show',paused)}document.getElementById('pauseBtn').onclick=togglePause;document.getElementById('resumeBtn').onclick=togglePause;
function nearest(team,x,y){let best=null,bestD=1e9;for(const p of players)if(p.team===team){const d=(p.x-x)**2+(p.y-y)**2;if(d<bestD){best=p;bestD=d}}return best}
function ballWorld(){return{x:ball.owner?ball.owner.x:ball.x,y:ball.owner?ball.owner.y:ball.y}}
function pass(){
  const p=players[active];
  const mates=players.filter(q=>q.team===0&&q!==p);
  const t=mates.reduce((a,b)=>{
    const da=(a.x-p.x)*(a.x-p.x)+(a.y-p.y)*(a.y-p.y);
    const db=(b.x-p.x)*(b.x-p.x)+(b.y-p.y)*(b.y-p.y);
    return db>da?b:a;
  });
  if(p===ball.owner){
    ball.owner=null; ball.x=p.x; ball.y=p.y;
    ball.vx=(t.x-p.x)*.58; ball.vy=(t.y-p.y)*.58;
    showEvent('Pase medido','Aurora cambia el ritmo','#bedc78');
  }
}
function shoot(){const p=ball.owner===players[active]?players[active]:nearest(0,ball.x,ball.y);if(p){ball.owner=null;ball.x=p.x;ball.y=p.y;const goal={x:.98,y:.5};ball.vx=(goal.x-p.x)*.92+(Math.random()-.5)*.11;ball.vy=(goal.y-p.y)*.92+(Math.random()-.5)*.13;showEvent('Disparo','Aurora busca la portería','#efb44a')}}
function tackle(){const p=players[active];p.tackle=.55;let victim=null,best=.055;for(const q of players)if(q.team===1){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<best){best=d;victim=q}}if(!victim)return;const approach=best<.055;const fromBehind=qBehind(p,victim);const violent=Math.random()<.18||p.tackle>.5&&fromBehind;if(violent){refDecision('Falta grave','Entrada por detrás · amarilla',true,false)}else if(Math.random()<.45){refDecision('Contacto sancionable','Pierna alta · falta directa',true,false);ball.owner=null}else{if(ball.owner===victim)ball.owner=p;refDecision('Buena entrada','Contacto limpio sobre el balón',false,false)} }
function qBehind(a,b){return a.team===0?a.x>b.x:a.x<b.x}
function refDecision(title,text,yellow,red){document.getElementById('decisionTitle').textContent=title;document.getElementById('decisionText').textContent=text;document.querySelector('.decision').style.borderLeftColor=yellow?'#efc83e':red?'#d54d3c':'#69a56e';showEvent(title,text,yellow?'#efc83e':'#69a56e');if(yellow){const n=document.getElementById('yellowA');n.textContent=+n.textContent+1}}
function showEvent(title,text,color){const el=document.getElementById('eventToast');document.getElementById('eventTitle').textContent=title;document.getElementById('eventText').textContent=text;el.querySelector('span').style.background=color||'#1b5d3a';el.style.opacity='0';el.style.transform='translateY(8px)';requestAnimationFrame(()=>{el.style.opacity='1';el.style.transform='translateY(0)'})}
function drawPitch(){ctx.fillStyle='#5d945c';ctx.fillRect(0,0,W,H);const pw=W*.88,px=(W-pw)/2,ph=H*.82,py=(H-ph)/2;ctx.fillStyle='#668f5b';ctx.fillRect(px,py,pw,ph);for(let i=0;i<10;i++){ctx.fillStyle=i%2?'rgba(255,255,255,.018)':'rgba(12,70,30,.018)';ctx.fillRect(px+i*pw/10,py,pw/10,ph)}ctx.strokeStyle='rgba(246,248,237,.78)';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);ctx.beginPath();ctx.moveTo(px+pw/2,py);ctx.lineTo(px+pw/2,py+ph);ctx.stroke();ctx.beginPath();ctx.arc(px+pw/2,py+ph/2,ph*.13,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(246,248,237,.9)';ctx.beginPath();ctx.arc(px+pw/2,py+ph/2,3,0,Math.PI*2);ctx.fill();ctx.strokeRect(px,py+ph*.22,pw*.16,ph*.56);ctx.strokeRect(px+pw*.84,py+ph*.22,pw*.16,ph*.56);ctx.strokeRect(px,py+ph*.36,pw*.06,ph*.28);ctx.strokeRect(px+pw*.94,py+ph*.36,pw*.06,ph*.28);return{px,py,pw,ph}}
function pos(p,field){return{x:field.px+p.x*field.pw,y:field.py+p.y*field.ph}}
function drawPlayer(p,field){const c=pos(p,field);ctx.save();ctx.translate(c.x,c.y);ctx.shadowColor='rgba(0,0,0,.25)';ctx.shadowBlur=5;ctx.shadowOffsetY=4;ctx.beginPath();ctx.arc(0,0,Math.max(7,Math.min(W,H)*.012),0,Math.PI*2);ctx.fillStyle=p.team===0?'#eff4e9':'#dc593d';ctx.fill();ctx.shadowColor='transparent';ctx.lineWidth=2;ctx.strokeStyle=p.team===0?'#1d5a3c':'#873a2d';ctx.stroke();ctx.fillStyle=p.team===0?'#1d5a3c':'#fff';ctx.font='700 8px Inter';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.number,0,1);if(p===players[active]){ctx.beginPath();ctx.arc(0,-14,4,0,Math.PI*2);ctx.fillStyle='#c7ed45';ctx.fill()}ctx.restore()}
function drawBall(field){const b=ball.owner?ball.owner:ball;const c=pos(b,field);ctx.beginPath();ctx.arc(c.x,c.y,6,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#1d2b22';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(c.x,c.y,2,0,Math.PI*2);ctx.fillStyle='#1d2b22';ctx.fill()}
function update(dt){if(paused)return;matchTime+=dt*.08;const m=Math.floor(matchTime/60000),s=Math.floor(matchTime/1000)%60;document.getElementById('clock').textContent=`${m}:${String(s).padStart(2,'0')}`;
 const p=players[active];let dx=0,dy=0;if(keys.w||keys.arrowup)dy-=1;if(keys.s||keys.arrowdown)dy+=1;if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;if(dx||dy){const l=Math.hypot(dx,dy);dx/=l;dy/=l;const spd=(keys.shift?.195:.125)*dt;p.x=Math.max(.04,Math.min(.96,p.x+dx*spd));p.y=Math.max(.04,Math.min(.96,p.y+dy*spd));p.x+=dx*spd;p.y+=dy*spd;if(ball.owner===p)ball.owner=p}
 for(const q of players){if(q===p)continue;if(q.team===0){const base=q.i===0?.08:.6+Math.sin(matchTime*.0004+q.i)*.05;q.tx=base+((q.i%3)-1)*.07;q.ty=.18+(q.i%7)*.108}else{const target=nearest(0,q.x,q.y);if(target&&q.i<8){q.tx=target.x+(target.x>.5?-.05:.05);q.ty=target.y}else{q.tx=.35+q.i*.02;q.ty=.18+(q.i%7)*.108}}q.vx=(q.tx-q.x)*.035*dt;q.vy=(q.ty-q.y)*.035*dt;q.x+=q.vx;q.y+=q.vy}
 if(!ball.owner){ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vx*=.992;ball.vy*=.992;if(ball.x<.02||ball.x>.98){if(ball.x>.98&&ball.y>.38&&ball.y<.62){document.getElementById('scoreA').textContent=+document.getElementById('scoreA').textContent+1;showEvent('¡GOL!','Aurora aumenta la ventaja','#c9ed38');refDecision('Gol válido','Ataque sin posición antirreglamentaria',false,false)}ball.x=Math.max(.02,Math.min(.98,ball.x));ball.vx*=-.35}if(ball.y<.02||ball.y>.98){ball.y=Math.max(.02,Math.min(.98,ball.y));ball.vy*=-.45}else{const k=nearest(0,ball.x,ball.y);const k2=nearest(1,ball.x,ball.y);const kp=k&&Math.hypot(k.x-ball.x,k.y-ball.y)<.035?k:null;const op=k2&&Math.hypot(k2.x-ball.x,k2.y-ball.y)<.035?k2:null;if(kp||op){ball.owner=kp||op;ball.vx=ball.vy=0}}}
}
function loop(t){const dt=Math.min(2,(t-last)/16.67||1);last=t;update(dt);const field=drawPitch();for(const p of players.filter(q=>q.team===1))drawPlayer(p,field);for(const p of players.filter(q=>q.team===0))drawPlayer(p,field);drawBall(field);requestAnimationFrame(loop)}requestAnimationFrame(loop);
setInterval(()=>{if(paused)return;const poss=Math.round(54+Math.random()*8);document.getElementById('possA').style.width=poss+'%';document.getElementById('possB').style.width=(100-poss)+'%';document.getElementById('posText').textContent=poss+'% '+(100-poss)+'%'},3000);
