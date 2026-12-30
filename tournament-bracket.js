/* 筑紫グランプリ2026：コンパクト・ブラックメタリック トーナメント */
(()=>{'use strict';
const css=`.gpT{background:linear-gradient(145deg,#090b0e,#1c232b 58%,#090c11);border:1px solid #4c5662;border-radius:14px;padding:10px;margin-bottom:15px;color:#f8fafc;box-shadow:inset 0 1px 0 #ffffff30,0 9px 25px #0007}.gpT h3{margin:0 0 8px;font-size:15px;color:#f4d77e}.gpT svg{display:block;width:100%;height:auto;overflow:visible}.gpT .gpStage{width:100%;overflow:hidden}.gpT .gpExtras{border-top:1px dashed #64748b;margin-top:10px;padding-top:10px}.gpT .gpExtras h4{font-size:13px;color:#f6d77b;margin:0 0 8px}.gpT .gpCards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}.gpT .gpCard{background:linear-gradient(130deg,#151b23,#303846,#11151b);border:1px solid #697382;border-radius:9px;padding:8px}.gpT .gpCard b{color:#fbd77b;font-size:12px}.gpT .gpRow{display:flex;justify-content:space-between;gap:6px;font-size:11px;padding:4px 0;border-bottom:1px solid #ffffff20}.gpT .gpRow:last-child{border-bottom:0}.gpT .gpWin{color:#ffe08a;font-weight:800}.gpT .gpNum{background:#3159ad;border-radius:3px;padding:1px 5px}.gpT .gpFoot{font-size:10px;color:#b9c5d4;margin:7px 0 0}@media(max-width:600px){.gpT{padding:5px}.gpT h3{font-size:12px}.gpT .gpCards{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.gpT .gpCard{padding:5px}.gpT .gpRow{font-size:9px;overflow-wrap:anywhere}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const seed={A:['1位ー1','3位ー2','4位ー1','2位ー1','1位ー4','1位ー3','2位ー2','3位ー1','2位ー3','1位ー2'],B:['2位ー4','5位ー2','5位ー3','4位ー4','4位ー2','3位ー4','4位ー3','5位ー4','5位ー1','3位ー3']};
const stages=[36,37,38,39,40,41,44,45,50];
function bracket(c,rows){
 const data=new Map(rows.map(r=>[+r.match_no,r]));
 const S=seed[c];const defs={36:[S[1],S[2]],37:[S[7],S[8]],38:[S[3],S[4]],39:[S[5],S[6]],40:[S[0],`${c}36勝者`],41:[`${c}37勝者`,S[9]],42:[`${c}40敗者`,`${c}38敗者`],43:[`${c}39敗者`,`${c}41敗者`],44:[`${c}40勝者`,`${c}38勝者`],45:[`${c}39勝者`,`${c}41勝者`],46:[`${c}36敗者`,`${c}37敗者`],47:[`${c}42敗者`,`${c}43敗者`],48:[`${c}42勝者`,`${c}43勝者`],49:[`${c}44敗者`,`${c}45敗者`],50:[`${c}44勝者`,`${c}45勝者`]};
 const cache=new Map();function state(n){if(cache.has(n))return cache.get(n);const d=data.get(n);const names=defs[n].map(s=>{const a=s.match(/^[AB](\d+)(勝者|敗者)$/);if(!a)return s;const p=state(+a[1]);return (a[2]==='勝者'?p.winner:p.loser)||s;});const done=d?.status==='done'&&d.score_a!=null&&d.score_b!=null;const scores=done?[+d.score_a,+d.score_b]:[null,null];const k=done&&scores[0]!==scores[1]?(scores[0]>scores[1]?0:1):-1;const v={names,scores,k,winner:k<0?null:names[k],loser:k<0?null:names[1-k]};cache.set(n,v);return v;}
 Object.keys(defs).forEach(n=>state(+n));
 // Compact bracket, fixed ten leaves, junctions placed at the actual game round.
 const Y=Array.from({length:10},(_,i)=>27+i*48),avg=(a,b)=>(a+b)/2;
 const yy={36:avg(Y[1],Y[2]),37:avg(Y[7],Y[8]),38:avg(Y[3],Y[4]),39:avg(Y[5],Y[6])};yy[40]=avg(Y[0],yy[36]);yy[41]=avg(yy[37],Y[9]);yy[44]=avg(yy[40],yy[38]);yy[45]=avg(yy[39],yy[41]);yy[50]=avg(yy[44],yy[45]);
 const xx={36:228,37:228,38:335,39:335,40:335,41:335,44:450,45:450,50:566};
 const t=(x,y,s,size=11,color='#fff',weight=700)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}">${escape(s)}</text>`;
 const rect=(x,y,w,h,fill,stroke,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
 let paths='',text='',scores='';
 const entry=[{i:0,to:40,slot:0},{i:1,to:36,slot:0},{i:2,to:36,slot:1},{i:3,to:38,slot:0},{i:4,to:38,slot:1},{i:5,to:39,slot:0},{i:6,to:39,slot:1},{i:7,to:37,slot:0},{i:8,to:37,slot:1},{i:9,to:41,slot:1}];
 const next=[[36,40],[37,41],[40,44],[38,44],[39,45],[41,45],[44,50],[45,50]];
 function line(x1,y1,x2,y2,red=false){const mx=x1+(x2-x1)*.52;return `<path d="M${x1} ${y1} H${mx} V${y2} H${x2}" fill="none" stroke="${red?'#e11d48':'#667783'}" stroke-width="${red?4:1.7}" stroke-linejoin="round"/>`;}
 // Underlay complete paths first, then red overlays, to avoid overlapping grey covering winners.
 const all=[];for(const e of entry){const v=state(e.to);all.push([157,Y[e.i],xx[e.to],yy[e.to],v.k===e.slot]);}
 for(const [from,to] of next)all.push([xx[from],yy[from],xx[to],yy[to],!!state(from).winner]);
 paths=all.filter(e=>!e[4]).map(e=>line(...e)).join('')+all.filter(e=>e[4]).map(e=>line(...e)).join('');
 // Left column: one ranking label only; actual team name appears when upstream match data supplies it.
 for(let i=0;i<10;i++){const y=Y[i]-16;const val=S[i];text+=rect(6,y,151,33,'url(#gpBlack)','#77838e',6)+t(12,y+12,`予選${val}`,9,'#aabccc')+t(12,y+25,'',11);}
 // Round labels have NO boxes. Place labels to the LEFT of each junction, as annotated.
 for(const n of stages){const x=xx[n],y=yy[n];text+=t(x-34,y-7,`${c}${n}`,10,'#f7d77c',900);const v=state(n);if(v.k>=0){const sx=x-20; scores+=rect(sx,y+3,22,15,'#355db2','none',3)+t(sx+6,y+15,v.scores[v.k],10,'#fff',900);}}
 // Seed scores are attached to their entry lines, not duplicated as names.
 for(const e of entry){const v=state(e.to);if(v.scores[e.slot]!=null){const sx=164;const sy=Y[e.i]-16;scores+=rect(sx,sy,21,15,'#355db2','none',3)+t(sx+6,sy+12,v.scores[e.slot],10,'#fff',900);}}
 const final=state(50);paths+=`<path d="M${xx[50]} ${yy[50]} H648" fill="none" stroke="${final.winner?'#e11d48':'#667783'}" stroke-width="${final.winner?4:1.7}"/>`;
 const awards=rect(648,yy[50]-46,126,44,'url(#gpGold)','#fef08a',9)+t(656,yy[50]-31,'🏆 優勝',12,'#291700',900)+t(656,yy[50]-13,final.winner||'',11,'#291700',900)+rect(648,yy[50]+10,126,44,'url(#gpSilver)','#f8fafc',9)+t(656,yy[50]+25,'🥈 準優勝',12,'#111827',900)+t(656,yy[50]+43,final.loser||'',11,'#111827',900);
 const svg=`<svg viewBox="0 0 780 490" role="img" aria-label="${c}コートの10チーム勝ち上がり表"><defs><linearGradient id="gpBlack" x2="1" y2="1"><stop stop-color="#343d48"/><stop offset=".5" stop-color="#11161d"/><stop offset="1" stop-color="#262e38"/></linearGradient><linearGradient id="gpGold" x2="1" y2="1"><stop stop-color="#fff3b0"/><stop offset=".5" stop-color="#dba51e"/><stop offset="1" stop-color="#91600b"/></linearGradient><linearGradient id="gpSilver" x2="1" y2="1"><stop stop-color="#f8fafc"/><stop offset=".5" stop-color="#a3b1c2"/><stop offset="1" stop-color="#65748a"/></linearGradient></defs>${paths}${text}${scores}${awards}</svg>`;
 const titles={42:'5位・7位への振り分け',43:'5位・7位への振り分け',46:'9位決定戦',47:'7位決定戦',48:'5位決定戦',49:'3位決定戦'};
 const extras=[42,43,46,47,48,49].map(n=>{const v=state(n);return `<div class="gpCard"><b>${c}${n}　${titles[n]}</b>${v.names.map((s,i)=>`<div class="gpRow"><span class="${v.winner===s?'gpWin':''}">${escape(s)}</span><span class="gpNum">${v.scores[i]??'-'}</span></div>`).join('')}</div>`;}).join('');
 return `<section class="gpT"><h3>${c==='A'?'GRAND PRIX':'CHALLENGE'} TOURNAMENT（${c}コート）</h3><div class="gpStage">${svg}</div><div class="gpExtras"><h4>順位決定戦・振り分け戦</h4><div class="gpCards">${extras}</div></div><p class="gpFoot">赤線：勝ち上がり／青枠：得点。10チームを左側に固定表示。</p></section>`;
}
async function update(){const host=document.getElementById('panel-tournament');if(!host)return;let rows=[];try{const cfg=window.GP_CONFIG?.supabase;if(cfg&&window.supabase){const sb=window.supabase.createClient(cfg.url,cfg.anonKey);const {data,error}=await sb.from('matches').select('*').eq('stage','tournament');if(error)throw error;rows=data||[];}}catch(e){console.warn('トーナメント取得',e);}host.innerHTML='<h2 class="section-heading">トーナメント表</h2>'+['A','B'].map(c=>bracket(c,rows.filter(r=>r.court===c))).join('');}
let busy=false;document.addEventListener('click',e=>{if(e.target.closest('[data-tab="tournament"]')&&!busy){busy=true;setTimeout(()=>update().finally(()=>busy=false),0);}});
})();
