const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
// Reveal sections as they come into view
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');seen.unobserve(e.target)}}),{threshold:.08});
$$('.rv').forEach(e=>seen.observe(e));
// Feature cards
$$('.card button').forEach(b=>b.onclick=()=>b.setAttribute('aria-expanded',b.closest('.card').classList.toggle('open')));
// Architecture steps
$$('.arch button').forEach(b=>b.onclick=()=>{$$('.arch button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#archinfo').textContent=b.dataset.d});
$('.arch button')?.click();
// Gallery
$$('.gal button').forEach(b=>b.onclick=()=>{const i=$('img',b),d=$('dialog');$('img',d).src=i.src;$('img',d).alt=i.alt;d.showModal()});
// Light and dark
const tb=$('#theme');if(tb){let k=document.body.dataset.mode;tb.onclick=()=>{k=k==='dark'?'light':'dark';document.body.dataset.mode=k;tb.textContent=k==='dark'?'Light view':'Dark view'}}
// Choose one button from a group, then call fn(value)
function choose(sel,fn){const g=$(sel),bs=$$('button',g);bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));g.dataset.v=b.value;fn(b.value)});g.dataset.v=bs[0].value;bs[0].setAttribute('aria-pressed','true')}

const cap=i=>{const s=i*5;let m='Links are working and the convoy is moving.';if(s>=15)m='First drone observations arrive.';if(s>=30)m='The air link is delayed. Reports now arrive late.';if(s>=45)m='The cyber link has dropped.';if(s>=60)m='Two reports conflict, and the commander must decide.';return 'About T+'+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'. '+m};
const show=i=>{$('#tl').value=i;$('#fr').src='../docs/assets/screens/run-'+String(i).padStart(2,'0')+'.webp';$('#cap').textContent=cap(+i)};$('#tl').oninput=e=>show(e.target.value);show(0);
let tm;$('#play').onclick=()=>{clearInterval(tm);let i=0;show(0);tm=setInterval(()=>{if(++i>12)return clearInterval(tm);show(i)},900)};
const R={hold:'The convoy stops. Arrival is 2 minutes 30 seconds later. About four seconds on, a follow-up scan reports 6 to 8 people in Sector B, with medium confidence.',adv:'The convoy continues at 45 km/h. A follow-up report mentions unconfirmed movement on a nearby ridge, with low confidence.',red:'The convoy takes the Sector F bypass at 35 km/h and arrives 4 minutes later. A drone sweep then finds no confirmed contact there.',rec:'The drone moves over Sector B. About four seconds later it reports 6 to 8 people, with medium confidence.'};
const dec=()=>{const v=$('#dec').dataset.v;$('#res').textContent=v==='adv'&&$('#blk').checked?'Order refused. The convoy stays stopped before the obstruction, and the commander must choose again.':R[v]};choose('#dec',dec);$('#blk').onchange=dec;dec();
