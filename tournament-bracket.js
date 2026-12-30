/* 筑紫グランプリ2026：PDF準拠の10チーム固定トーナメント */
(()=>{
'use strict';
const style=document.createElement('style');style.textContent=`
.gpt-wrap{background:#0c261b;color:#fff;border:1px solid #42634c;border-radius:13px;padding:12px;margin:0 0 18px}
.gpt-wrap h3{margin:0 0 10px;color:#ffe5a0;font-size:16px}
.gpt-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
.gpt-scroll svg{display:block;width:100%;min-width:920px;height:auto;font-family:'BIZ UDPGothic',sans-serif}
.gpt-bottom{border-top:1px dashed #53705d;margin-top:10px;padding-top:12px}
.gpt-bottom h4{color:#fbd38d;margin:8px 0;font-size:13px}
.gpt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:9px}
.gpt-game{border:1px solid #536d5b;background:#102d20;border-radius:9px;padding:8px}
.gpt-game strong{color:#f6d77b;font-size:12px}
.gpt-row{display:flex;justify-content:space-between;gap:6px;font-size:12px;padding:4px 0;border-bottom:1px solid #33513d}
.gpt-row:last-child{border-bottom:0}.gpt-win{color:#ffdf86;font-weight:800}
.gpt-score{background:#345bb0;border-radius:4px;padding:1px 6px;font-weight:800}
.gpt-note{font-size:11px;color:#bfd1c4}
`;document.head.appendChild(style);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const base={
A:['1位ー1','3位ー2','4位ー1','2位ー1','1位ー4','1位ー3','2位ー2','3位ー1','2位ー3','1位ー2'],
B:['2位ー4','5位ー2','5位ー3','4位ー4','4位ー2','3位ー4','4位ー3','5位ー4','5位ー1','3位ー3']};
function build(c,records){
 const m=new Map(records.map(r=>[+r.match_no,r]));
 const defs={36:[base[c][1],base[c][2]],37:[base[c][7],base[c][8]],38:[base[c][3],base[c][4]],39:[base[c][5],base[c][6]],40:[base[c][0],`${c}36勝者`],41:[`${c}37勝者`,base[c][9]],42:[`${c}40敗者`,`${c}38敗者`],43:[`${c}39敗者`,`${c}41敗者`],44:[`${c}40勝者`,`${c}38勝者`],45:[`${c}39勝者`,`${c}41勝者`],46:[`${c}36敗者`,`${c}37敗者`],47:[`${c}42敗者`,`${c}43敗者`],48:[`${c}42勝者`,`${c}43勝者`],49:[`${c}44敗者`,`${c}45敗者`],50:[`${c}44勝者`,`${c}45勝者`]};
 const memo=new Map();
 function get(n){if(memo.has(n))return memo.get(n);
 const r=m.get(n),names=defs[n].map(s=>{const a=s.match(/^[AB](\d+)(勝者|敗者)$/);if(!a)return s;const p=get(+a[1]);return (a[2]==='勝者'?p.winner:p.loser)||s;});
 const done=r?.status==='done'&&r.score_a!=null&&r.score_b!=null;
 const scores=done?[+r.score_a,+r.score_b]:[null,null];const k=done&&scores[0]!==scores[1]?(scores[0]>scores[1]?0:1):-1;
 const o={names,scores,winner:k<0?null:names[k],loser:k<0?null:names[1-k],winIndex:k};memo.set(n,o);return o;}
 Object.keys(defs).forEach(n=>get(+n));
 const y=Array.from({length:10},(_,i)=>40+i*58),mid=(a,b)=>(a+b)/2;
 const Y={36:mid(y[1],y[2]),37:mid(y[7],y[8]),38:mid(y[3],y[4]),39:mid(y[5],y[6])};
 Y[40]=mid(y[0],Y[36]);Y[41]=mid(Y[37],y[9]);Y[44]=mid(Y[40],Y[38]);Y[45]=mid(Y[39],Y[41]);Y[50]=mid(Y[44],Y[45]);
 const X={36:236,37:236,38:356,39:356,40:356,41:356,44:496,45:496,50:636};
 let paths='',labels='',nodes='';
 const tx=(x,yy,s,size=11,color='#fff',weight=600)=>`<text x="${x}" y="${yy}" fill="${color}" font-size="${size}" font-weight="${weight}">${E(s)}</text>`;
 const box=(x,yy,w,h,stroke='#5e7765',fill='#122b1f',radius=7)=>`<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`;
 const seedNode=(i)=>{let x=10,yy=y[i]-19;let n=base[c][i];return box(x,yy,145,38)+tx(x+8,yy+13,`予選${n}`,10,'#b7d0bc')+tx(x+8,yy+29,n,12,'#fff',800);};
 for(let i=0;i<10;i++)nodes+=seedNode(i);
 // Exact advancement paths: every entrant starts in the fixed left column.
 const edges=[
  {from:0,to:40,slot:0},{from:1,to:36,slot:0},{from:2,to:36,slot:1},
  {from:3,to:38,slot:0},{from:4,to:38,slot:1},{from:5,to:39,slot:0},{from:6,to:39,slot:1},
  {from:7,to:37,slot:0},{from:8,to:37,slot:1},{from:9,to:41,slot:1},
  {from:36,to:40,slot:1},{from:37,to:41,slot:0},
  {from:40,to:44,slot:0},{from:38,to:44,slot:1},
  {from:39,to:45,slot:0},{from:41,to:45,slot:1},
  {from:44,to:50,slot:0},{from:45,to:50,slot:1}
 ];
 // Incoming lines are highlighted only when their entrant has actually won the target match.
 for(const e of edges){
  const leaf=typeof e.from==='number'&&e.from<10;
  const name=leaf?base[c][e.from]:get(e.from).winner;
  const target=get(e.to),won=leaf ? (!!name&&target.winner===name&&target.winIndex===e.slot) : !!get(e.from).winner;
  const x1=leaf?155:X[e.from]+12,yy1=leaf?y[e.from]:Y[e.from],x2=X[e.to],yy2=Y[e.to];
  const bend=x1+Math.max(12,(x2-x1)*.62);
  paths+=`<path d="M${x1} ${yy1} H${bend} V${yy2} H${x2}" fill="none" stroke="${won?'#e11d48':'#426754'}" stroke-width="${won?5:2}" stroke-linejoin="round"/>`;
  if(leaf){const v=get(e.to),s=v.scores[e.slot];if(s!=null){const sx=Math.min(x2-29,x1+20);labels+=box(sx,yy1-17,23,16,'none','#365cb4',3)+tx(sx+7,yy1-5,s,11,'#fff',900);}}
 }
 // Round identifiers at connection points.
 for(const n of [36,37,38,39,40,41,44,45,50]){
  const xx=X[n],yy=Y[n],v=get(n);
  nodes+=box(xx-3,yy-11,45,22,'#55715c','#102b1e',4)+tx(xx+2,yy+4,`${c}${n}`,10,'#f9dc88',900);
  if(v.winner){nodes+=box(xx+45,yy-10,23,18,'none','#365cb4',3)+tx(xx+52,yy+3,v.scores[v.winIndex],11,'#fff',900);}
 }
 // Championship and runner-up are separate boxes.
 const f=get(50);paths+=`<path d="M678 ${Y[50]} H752" stroke="${f.winner?'#e11d48':'#426754'}" stroke-width="${f.winner?5:2}"/>`;
 nodes+=box(752,Y[50]-42,168,49,'#eab308','#851a2a',11)+tx(762,Y[50]-25,'🏆 優勝',12,'#ffe28a',900)+tx(762,Y[50]-8,f.winner||'未確定',12,'#fff',800);
 nodes+=box(752,Y[50]+17,168,49,'#9ca3af','#182e25',11)+tx(762,Y[50]+34,'🥈 準優勝',12,'#dbe4ec',900)+tx(762,Y[50]+52,f.loser||'未確定',12,'#fff',800);
 const svg=`<svg viewBox="0 0 930 640" role="img" aria-label="${c}コート10チーム固定トーナメント表">${paths}${nodes}${labels}</svg>`;
 const placements=[
 [42,'5位・7位決定戦への振り分け'],[43,'5位・7位決定戦への振り分け'],[46,'9位決定戦'],[47,'7位決定戦'],[48,'5位決定戦'],[49,'3位決定戦']
 ].map(([n,title])=>{const v=get(n);return `<div class="gpt-game"><strong>${c}${n}　${title}</strong>${v.names.map((s,i)=>`<div class="gpt-row"><span class="${v.winner===s?'gpt-win':''}">${E(s)}</span><span class="gpt-score">${v.scores[i]??'-'}</span></div>`).join('')}</div>`;}).join('');
 return `<section class="gpt-wrap"><h3>${c==='A'?'🏆 GRAND PRIX':'🥈 CHALLENGE'} TOURNAMENT（${c}コート）</h3><div class="gpt-scroll">${svg}</div><div class="gpt-bottom"><h4>順位決定戦・振り分け戦</h4><div class="gpt-grid">${placements}</div></div><p class="gpt-note">左側の10チームは固定配置。青い枠は得点、赤線は勝ち上がりです。スマートフォンでは横にスクロールできます。</p></section>`;
}
async function update(){const el=document.getElementById('panel-tournament');if(!el)return;let data=[];
try{const c=window.GP_CONFIG?.supabase;if(c&&window.supabase){const sb=window.supabase.createClient(c.url,c.anonKey);const result=await sb.from('matches').select('*').eq('stage','tournament');if(result.error)throw result.error;data=result.data||[];}}catch(err){console.warn('トーナメント読込エラー',err);}
el.innerHTML='<h2 class="section-heading">トーナメント表</h2>'+['A','B'].map(c=>build(c,data.filter(r=>r.court===c))).join('');}
let busy=false;document.addEventListener('click',e=>{if(e.target.closest('[data-tab="tournament"]')&&!busy){busy=true;setTimeout(()=>update().finally(()=>busy=false),0);}});
})();
