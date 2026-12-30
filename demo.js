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
