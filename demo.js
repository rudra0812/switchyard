const el=id=>document.getElementById(id);
const records=[[5684,28053,96],[5508,54017,85],[12527,57048,94],[12216,113795,98]];
function compare(){
  const i=el('trial').selectedIndex;
  const [a,b,c]=i?records[i-1]:records.reduce((s,r)=>s.map((n,k)=>n+r[k]),[0,0,0]);
  el('saving').textContent=((1-a/b)*100).toFixed(1)+'%';
  el('runs').textContent=(i?100:400)+' simulated incidents · 2–5 stalls each';
  el('local').textContent=a.toLocaleString('en-US');
  el('stop').textContent=b.toLocaleString('en-US');
  el('length').style.width=100*a/b+'%';
  el('conflict').textContent='Both coordinated responses avoided grid conflicts. Without coordination, '+c+' incidents had conflicts.';
}
el('trial').onchange=compare;compare();

const [lead,follow,free]=document.querySelectorAll('main svg rect[rx]');
let start,raf;
function paint(){
 const u=el('time').value/1000;
 lead.setAttribute('x',165+Math.min(0,u-.25)*300+Math.max(0,u-.6)*475);
 follow.setAttribute('x',94+Math.min(0,u-.25)*300+Math.max(0,u-.6)*475);
 free.setAttribute('x',15+u*360);
 el('clock').textContent=(u*6).toFixed(1)+' s';
 document.querySelectorAll('main svg text').forEach((e,i)=>{if(i<2)e.style.opacity=u>=.25&&u<=.6?1:0});
}
function pause(){cancelAnimationFrame(raf);raf=0;el('play').textContent='Play'}
function frame(now){el('time').value=Math.min(1000,(now-start)/6);paint();if(+el('time').value>=1000)pause();else raf=requestAnimationFrame(frame)}
el('play').onclick=()=>{if(raf)return pause();if(+el('time').value>=1000)el('time').value=0;start=performance.now()-6*el('time').value;el('play').textContent='Pause';raf=requestAnimationFrame(frame)};
el('time').oninput=()=>{pause();paint()};paint();

if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}));
 document.querySelectorAll('figure').forEach(f=>observer.observe(f))
}
