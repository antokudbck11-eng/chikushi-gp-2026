/* v8: A36/A37の位置を維持し、他の試合番号と横線の長さを調整 */
(()=>{'use strict';
// v7 -> v8: 1回戦の横方向はそのまま、後続の各ラウンド間を24単位に統一。
const anchors=[[0,0],[80,80],[104,104],[116,116],[151,133.5],[164,140],[199,157.5],[212,164],[247,181.5],[260,188],[284,212],[380,308],[400,328]];
function map(x){for(let i=1;i<anchors.length;i++){const [a,b]=anchors[i-1],[c,d]=anchors[i];if(x<=c)return b+(x-a)*(d-b)/(c-a);}return x-72;}
function fix(svg){if(svg.dataset.gpV8)return;svg.dataset.gpV8='1';
 for(const path of svg.querySelectorAll('path')){
  const d=path.getAttribute('d')||'';
  const m=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+) V([\d.]+) H([\d.]+)$/);
  if(m){path.setAttribute('d',`M${map(+m[1]).toFixed(2)} ${m[2]} H${map(+m[3]).toFixed(2)} V${m[4]} H${map(+m[5]).toFixed(2)}`);continue;}
  const s=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+)$/);
  if(s)path.setAttribute('d',`M${map(+s[1]).toFixed(2)} ${s[2]} H${map(+s[3]).toFixed(2)}`);
 }
 for(const r of svg.querySelectorAll('rect')){const x=+r.getAttribute('x');if(x>1)r.setAttribute('x',map(x).toFixed(2));}
 const labelX={36:84,37:84,38:115,39:115,40:115,41:115,44:139,45:139,50:163};
 for(const t of svg.querySelectorAll('text')){
  const content=t.textContent||'',m=content.match(/^[AB](36|37|38|39|40|41|44|45|50)$/);
  if(m){const n=+m[1];t.setAttribute('x',labelX[n]);
   // Keep A36/A37 perfect as requested. Other labels use the same baseline relative to junction.
   t.setAttribute('font-size','7.2');
  }else{const x=+t.getAttribute('x');if(x>80)t.setAttribute('x',map(x).toFixed(2));}
 }
 svg.setAttribute('viewBox','0 0 310 334');
}
function scan(){document.querySelectorAll('#panel-tournament .gp5 svg[data-gp-v7]:not([data-gp-v8])').forEach(fix);}
function start(){const host=document.getElementById('panel-tournament');if(!host)return;new MutationObserver(scan).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-gp-v7']});scan();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
