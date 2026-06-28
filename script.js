const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const loader = $('#loader');
const startBtn = $('#startBtn');
const sadMusic = $('#sadMusic');
const happyMusic = $('#happyMusic');
const hearts = $('#hearts');
const petals = $('#petals');
const stars = $('#stars');
const yesBtn = $('#yesBtn');
const noBtn = $('#noBtn');
const success = $('#successScreen');
const closeSuccess = $('#closeSuccess');
const canvas = $('#confettiCanvas');
const ctx = canvas.getContext('2d');
let confetti = [];
let confettiRAF = null;

window.addEventListener('load', () => setTimeout(() => loader.classList.add('hide'), 850));

function safePlay(audio){
  audio.play().catch(()=>{});
}

startBtn.addEventListener('click', () => {
  sadMusic.volume = .52;
  happyMusic.volume = .82;
  safePlay(sadMusic);
  startBtn.textContent = 'Müzik başladı ❤️';
  startBtn.disabled = true;
  startBtn.style.opacity = '.75';
  heartBurst(35);
  document.querySelector('.letter-section').scrollIntoView({behavior:'smooth'});
});

const observer = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('show'); });
},{threshold:.16});
$$('.reveal').forEach(el=>observer.observe(el));

function makeStars(){
  for(let i=0;i<95;i++){
    const s=document.createElement('span');
    s.className='star';
    s.style.left=Math.random()*100+'vw';
    s.style.top=Math.random()*100+'vh';
    s.style.animationDelay=Math.random()*3+'s';
    s.style.opacity=Math.random();
    stars.appendChild(s);
  }
}
makeStars();

function makeHeart(sizeBoost=0){
  const h=document.createElement('span');
  h.className='heart';
  h.textContent=['❤️','💕','💖','💘','💗','💞','💝'][Math.floor(Math.random()*7)];
  h.style.left=Math.random()*100+'vw';
  h.style.fontSize=(16+Math.random()*24+sizeBoost)+'px';
  h.style.animationDuration=(5+Math.random()*6)+'s';
  h.style.animationDelay=Math.random()*1.2+'s';
  hearts.appendChild(h);
  setTimeout(()=>h.remove(),12000);
}
function heartBurst(n=80){ for(let i=0;i<n;i++) setTimeout(()=>makeHeart(10), i*25); }
setInterval(()=>makeHeart(),420);

function makePetal(){
  const p=document.createElement('span');
  p.className='petal';
  p.textContent=['🌹','🌸','💮','🌷'][Math.floor(Math.random()*4)];
  p.style.left=Math.random()*100+'vw';
  p.style.fontSize=(18+Math.random()*18)+'px';
  p.style.animationDuration=(7+Math.random()*7)+'s';
  petals.appendChild(p);
  setTimeout(()=>p.remove(),15000);
}
setInterval(makePetal,760);

$$('.photo-card').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5;
    const y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(900px) rotateX(${y*-7}deg) rotateY(${x*7}deg) translateY(-8px)`;
  });
  card.addEventListener('mouseleave',()=>card.style.transform='');
});

function moveNo(){
  const maxX=innerWidth-noBtn.offsetWidth-20;
  const maxY=innerHeight-noBtn.offsetHeight-20;
  noBtn.style.position='fixed';
  noBtn.style.left=Math.max(10,Math.random()*maxX)+'px';
  noBtn.style.top=Math.max(10,Math.random()*maxY)+'px';
  noBtn.style.zIndex='15000';
  noBtn.textContent=['Emin misin? 🥺','Bir daha düşün 😭','Kaçıyorum 🙈','Lütfen affet ❤️'][Math.floor(Math.random()*4)];
}
['mouseenter','click','touchstart'].forEach(ev=>noBtn.addEventListener(ev,moveNo,{passive:true}));

yesBtn.addEventListener('click',()=>{
  success.classList.add('show');
  sadMusic.pause(); sadMusic.currentTime=0;
  safePlay(happyMusic);
  heartBurst(160);
  startConfetti();
});
closeSuccess.addEventListener('click',()=>success.classList.remove('show'));

function resizeCanvas(){ canvas.width=innerWidth; canvas.height=innerHeight; }
addEventListener('resize',resizeCanvas); resizeCanvas();

function startConfetti(){
  const colors=['#ff2e88','#ffffff','#ffd1e8','#ffcf40','#b78cff','#ff8ac4'];
  confetti=[];
  for(let i=0;i<260;i++){
    confetti.push({
      x:Math.random()*canvas.width,y:-30-Math.random()*canvas.height,
      w:6+Math.random()*10,h:8+Math.random()*16,
      c:colors[Math.floor(Math.random()*colors.length)],
      s:2+Math.random()*5,r:Math.random()*Math.PI*2,rv:(Math.random()-.5)*.18
    });
  }
  if(!confettiRAF) animateConfetti();
  setTimeout(()=>{confetti=[]; cancelAnimationFrame(confettiRAF); confettiRAF=null; ctx.clearRect(0,0,canvas.width,canvas.height);},8000);
}
function animateConfetti(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  confetti.forEach(o=>{
    o.y+=o.s; o.x+=Math.sin(o.y*.02); o.r+=o.rv;
    ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.r); ctx.fillStyle=o.c; ctx.fillRect(-o.w/2,-o.h/2,o.w,o.h); ctx.restore();
  });
  confetti=confetti.filter(o=>o.y<canvas.height+60);
  confettiRAF=requestAnimationFrame(animateConfetti);
}

// Eksik fotoğraf varsa kırık görüntü yerine hoş bir kart gösterir.
$$('.photo-card img').forEach((img,idx)=>{
  img.onerror=()=>{
    img.style.display='none';
    img.parentElement.style.background=`linear-gradient(135deg, rgba(255,79,159,.7), rgba(142,91,255,.65))`;
    img.parentElement.insertAdjacentHTML('afterbegin',`<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:28px;font-weight:800;font-size:22px;z-index:0">Fotoğraf ${idx+1}<br><small style="font-size:14px;font-weight:500">img/${idx+1}.jpg olarak ekle</small></div>`);
  };
});
