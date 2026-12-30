/* v7: v6 のトーナメントSVGに対する位置調整 */
(()=>{'use strict';
// v6 coordinates -> v7. First round unchanged; subsequent round spans 48 units,
// champion connector 24 units. Both sides use the same mapping.
const anchors=[[0,0],[80,80],[104,104],[116,116],[145,151],[157,164],[192,199],[204,212],[239,247],[252,260],[275,284],[371,380],[390,399]];
function map(x){for(let i=1;i<anchors.length;i++){const [a,b]=anchors[i-1],[c,d]=anchors[i];if(x<=c)return b+(x-a)*(d-b)/(c-a);}return x+9;}
function fix(svg){if(svg.dataset.gpV7)return;svg.dataset.gpV7='1';
 for(const p of svg.querySelectorAll('path')){
  const d=p.getAttribute('d')||'';
  const m=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+) V([\d.]+) H([\d.]+)$/);
  if(m){p.setAttribute('d',`M${map(+m[1]).toFixed(2)} ${m[2]} H${map(+m[3]).toFixed(2)} V${m[4]} H${map(+m[5]).toFixed(2)}`);continue;}
  const s=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+)$/);
  if(s)p.setAttribute('d',`M${map(+s[1]).toFixed(2)} ${s[2]} H${map(+s[3]).toFixed(2)}`);
 }
 for(const r of svg.querySelectorAll('rect')){
  const x=+r.getAttribute('x');if(x<=1)continue;
  r.setAttribute('x',map(x).toFixed(2));
 }
 const labelX={36:84,37:84,38:142,39:142,40:142,41:142,44:190,45:190,50:238};
 for(const t of svg.querySelectorAll('text')){
  const x=+t.getAttribute('x');const m=(t.textContent||'').match(/^[AB](36|37|38|39|40|41|44|45|50)$/);
  if(m){
    t.setAttribute('x',labelX[+m[1]]);
    // Move down to vertical junction's centre, while leaving space above the outgoing line.
    t.setAttribute('y',(+t.getAttribute('y')+7).toFixed(1));
    t.setAttribute('font-size','7.2');
  }else if(x>80)t.setAttribute('x',map(x).toFixed(2));
 }
 svg.setAttribute('viewBox','0 0 400 334');
}
function scan(){document.querySelectorAll('#panel-tournament .gp5 svg[data-gp-v6]:not([data-gp-v7])').forEach(fix);}
function start(){const host=document.getElementById('panel-tournament');if(!host)return;new MutationObserver(scan).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-gp-v6']});scan();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
