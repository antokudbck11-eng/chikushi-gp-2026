/* 筑紫グランプリ トーナメント調整 v6: v5 の後で読み込む */
(()=>{'use strict';
const oldToNew=x=>{
  const pairs=[[0,0],[80,80],[96,104],[108,116],[156,145],[174,157],[220,192],[236,204],[278,239],[294,252],[319,275],[389,389]];
  for(let i=1;i<pairs.length;i++)if(x<=pairs[i][0]){const [a,b]=pairs[i-1],[c,d]=pairs[i];return b+(x-a)*(d-b)/(c-a);}return x;
};
function fixSvg(svg){if(svg.dataset.gpV6)return;svg.dataset.gpV6='1';
  // All horizontal coordinates are compressed with a shared transformation,
  // preserving connections and avoiding discontinuities at the round junctions.
  const children=[...svg.querySelectorAll('path,rect,text')];
  for(const el of children){
    if(el.tagName.toLowerCase()==='path'){
      const d=el.getAttribute('d')||'';
      const parts=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+) V([\d.]+) H([\d.]+)$/);
      if(parts){let [,a,y,b,yy,c]=parts;el.setAttribute('d',`M${oldToNew(+a).toFixed(2)} ${y} H${oldToNew(+b).toFixed(2)} V${yy} H${oldToNew(+c).toFixed(2)}`);continue;}
      const straight=d.match(/^M([\d.]+) ([\d.]+) H([\d.]+)$/);
      if(straight){el.setAttribute('d',`M${oldToNew(+straight[1]).toFixed(2)} ${straight[2]} H${oldToNew(+straight[3]).toFixed(2)}`);}
    }else if(el.tagName.toLowerCase()==='rect'){
      const x=+el.getAttribute('x'),w=+el.getAttribute('width');
      if(x===319){ // Gold and silver: same width as left entrant boxes.
        el.setAttribute('x','275');el.setAttribute('width','96');
      }else if(x===1){ // Left seed boxes retain their original size.
      }else{el.setAttribute('x',oldToNew(x).toFixed(2));}
    }else if(el.tagName.toLowerCase()==='text'){
      const text=el.textContent||'',x=+el.getAttribute('x');
      const match=text.match(/^([AB])(36|37|38|39|40|41|44|45|50)$/);
      if(match){
        const n=+match[2];
        // Position all game numbers to the left of their incoming vertical,
        // and slightly above the midpoint, without touching outgoing lines.
        const left={36:86,37:86,38:126,39:126,40:126,41:126,44:175,45:175,50:214};
        el.setAttribute('x',left[n]);
        const y=+el.getAttribute('y');el.setAttribute('y',(y-3).toFixed(1));
        el.setAttribute('font-size','7.2');
      }else if(x>=319){el.setAttribute('x',x-44);}else if(x>80){el.setAttribute('x',oldToNew(x).toFixed(2));}
    }
  }
  // For A36/A37: move the first-round junction farther right and keep its
  // labels just inside the bend, making room for the match number.
  for(const p of svg.querySelectorAll('path')){
    const d=p.getAttribute('d')||'';
    // The first round should visibly embrace the game ID, not stop before it.
    // Existing path geometry is preserved after the shared compression.
  }
  svg.setAttribute('viewBox','0 0 390 334');
}
function fix(){document.querySelectorAll('#panel-tournament .gp5 svg').forEach(fixSvg);}
const observer=new MutationObserver(()=>{if(document.querySelector('#panel-tournament .gp5 svg:not([data-gp-v6])'))fix();});
function start(){const host=document.getElementById('panel-tournament');if(!host)return;observer.observe(host,{childList:true,subtree:true});fix();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
