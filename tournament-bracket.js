/* 筑紫グランプリ トーナメント表 v5 */
(()=>{'use strict';
const style=document.createElement('style');style.textContent=`
.gp5{background:linear-gradient(135deg,#080b0f,#202731 55%,#0b0e13);border:1px solid #5b6570;border-radius:12px;padding:6px;margin:0 0 14px;color:#fff}
.gp5 h3{margin:2px 0 6px;font-size:13px;color:#f6d985}
.gp5 .bracket5{width:100%;display:flex;justify-content:center;overflow:hidden}
.gp5 svg{display:block;width:100%;height:auto;max-height:calc(100dvh - 155px)}
.gp5 .below5{margin-top:9px;border-top:1px dashed #596473;padding-top:9px}
.gp5 .below5 h4{font-size:12px;color:#f3d383;margin:0 0 7px}
.gp5 .cards5{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:7px}
.gp5 .card5{padding:7px;border:1px solid #6b7681;border-radius:8px;background:linear-gradient(135deg,#161c24,#303844,#10151c)}
.gp5 .card5 b{font-size:11px;color:#f3d583}
.gp5 .row5{display:flex;justify-content:space-between;gap:6px;padding:4px 0;font-size:11px;border-bottom:1px solid #ffffff22}
.gp5 .row5:last-child{border-bottom:0}.gp5 .win5{color:#ffe084;font-weight:800}.gp5 .score5{background:#3159ae;border-radius:3px;padding:1px 5px}
@media(max-width:650px){.gp5{padding:3px}.gp5 .cards5{display:flex;flex-direction:column;gap:6px}.gp5 .card5{width:100%;box-sizing:border-box}.gp5 .row5{font-size:12px}}
`;document.head.appendChild(style);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const seeds={A:['1位ー1','3位ー2','4位ー1','2位ー1','1位ー4','1位ー3','2位ー2','3位ー1','2位ー3','1位ー2'],B:['2位ー4','5位ー2','5位ー3','4位ー4','4位ー2','3位ー4','4位ー3','5位ー4','5位ー1','3位ー3']};
function make(c,rows){
 const S=seeds[c],match=new Map(rows.map(r=>[+r.match_no,r]));
 const defs={36:[S[1],S[2]],37:[S[7],S[8]],38:[S[3],S[4]],39:[S[5],S[6]],40:[S[0],`${c}36勝者`],41:[`${c}37勝者`,S[9]],42:[`${c}40敗者`,`${c}38敗者`],43:[`${c}39敗者`,`${c}41敗者`],44:[`${c}40勝者`,`${c}38勝者`],45:[`${c}39勝者`,`${c}41勝者`],46:[`${c}36敗者`,`${c}37敗者`],47:[`${c}42敗者`,`${c}43敗者`],48:[`${c}42勝者`,`${c}43勝者`],49:[`${c}44敗者`,`${c}45敗者`],50:[`${c}44勝者`,`${c}45勝者`]};
 const memo=new Map();function result(n){if(memo.has(n))return memo.get(n);const r=match.get(n);const names=defs[n].map(s=>{const a=s.match(/^[AB](\d+)(勝者|敗者)$/);if(!a)return s;const p=result(+a[1]);return (a[2]==='勝者'?p.win:p.lose)||s;});const done=r?.status==='done'&&r.score_a!=null&&r.score_b!=null;const scores=done?[+r.score_a,+r.score_b]:[null,null];const k=done&&scores[0]!==scores[1]?(scores[0]>scores[1]?0:1):-1;const v={names,scores,k,win:k<0?null:names[k],lose:k<0?null:names[1-k]};memo.set(n,v);return v;}
 Object.keys(defs).forEach(n=>result(+n));
 // Compact: 390px total width, 10 seed slots at 34px vertical intervals.
 const Y=Array.from({length:10},(_,i)=>16+i*34),avg=(a,b)=>(a+b)/2;
 const y={36:avg(Y[1],Y[2]),37:avg(Y[7],Y[8]),38:avg(Y[3],Y[4]),39:avg(Y[5],Y[6])};y[40]=avg(Y[0],y[36]);y[41]=avg(y[37],Y[9]);y[44]=avg(y[40],y[38]);y[45]=avg(y[39],y[41]);y[50]=avg(y[44],y[45]);
 // Every round's vertical junction is aligned: 108, 174, 236, 294.
 const X={36:108,37:108,38:174,39:174,40:174,41:174,44:236,45:236,50:294};
 const T=(x,yy,s,size=7,color='#fff',weight=700)=>`<text x="${x}" y="${yy}" fill="${color}" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;
 const R=(x,yy,w,h,fill,stroke,rad=4)=>`<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}" stroke-width=".75"/>`;
 const edges=[[0,40,0],[1,36,0],[2,36,1],[3,38,0],[4,38,1],[5,39,0],[6,39,1],[7,37,0],[8,37,1],[9,41,1],[36,40,1],[37,41,0],[40,44,0],[38,44,1],[39,45,0],[41,45,1],[44,50,0],[45,50,1]];
 let grey='',red='',nodes='',nums='';
 // Each match has ONE shared vertical junction; source segments join it directly.
 for(const [from,to,slot] of edges){const leaf=from<10,fx=leaf?80:X[from],fy=leaf?Y[from]:y[from],tx=X[to],ty=y[to];
 const junction=leaf?(to===36||to===37?96:to===38||to===39?156:156):(to===40||to===41?156:to===44||to===45?220:278);
 const path=`<path d="M${fx} ${fy} H${junction} V${ty} H${tx}" fill="none" stroke="COLOR" stroke-width="WIDTH" stroke-linejoin="round"/>`;
 const won=leaf?result(to).k===slot:!!result(from).win;
 if(won)red+=path.replace('COLOR','#e11d48').replace('WIDTH','2.8');else grey+=path.replace('COLOR','#687987').replace('WIDTH','1.1');
 }
 // One label at each fixed seed; no duplicated ranking below it.
 for(let i=0;i<10;i++){nodes+=R(1,Y[i]-12,79,24,'url(#metalBlack)','#748392')+T(5,Y[i]-2,`予選${S[i]}`,7,'#d4e0eb');}
 // Match numbers exactly LEFT of the vertical segment, near its vertical midpoint.
 const positions={36:84,37:84,38:144,39:144,40:144,41:144,44:207,45:207,50:264};
 for(const n of [36,37,38,39,40,41,44,45,50]){
 nodes+=T(positions[n],y[n]-3,`${c}${n}`,8,'#f9d67a',900);
 const v=result(n);if(v.k>=0){nums+=R(X[n]-16,y[n]+3,14,11,'#355eb5','none',2)+T(X[n]-12,y[n]+11,v.scores[v.k],7);}
 }
 for(const [from,to,slot] of edges.filter(e=>e[0]<10)){const v=result(to);if(v.scores[slot]!=null){nums+=R(82,Y[from]-10,14,11,'#355eb5','none',2)+T(86,Y[from]-2,v.scores[slot],7);}}
 const final=result(50),cy=y[50];grey+=`<path d="M294 ${cy} H319" fill="none" stroke="${final.win?'#e11d48':'#687987'}" stroke-width="${final.win?2.8:1.1}"/>`;
 // Champion box is centred exactly on the final horizontal line.
 nodes+=R(319,cy-18,70,36,'url(#metalGold)','#fef08a',5)+T(323,cy-6,'🏆 優勝',8,'#231500',900)+T(323,cy+8,final.win||'',7,'#231500',900);
 nodes+=R(319,cy+25,70,36,'url(#metalSilver)','#f8fafc',5)+T(323,cy+37,'🥈 準優勝',7,'#111827',900)+T(323,cy+51,final.lose||'',7,'#111827',900);
 const svg=`<svg viewBox="0 0 390 334" role="img" aria-label="${c}コート勝ち上がり表"><defs><linearGradient id="metalBlack" x2="1" y2="1"><stop stop-color="#303c49"/><stop offset=".5" stop-color="#0a0e13"/><stop offset="1" stop-color="#28313d"/></linearGradient><linearGradient id="metalGold" x2="1" y2="1"><stop stop-color="#fff3ae"/><stop offset=".5" stop-color="#dda91f"/><stop offset="1" stop-color="#91610c"/></linearGradient><linearGradient id="metalSilver" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#b7c1cd"/><stop offset="1" stop-color="#68788d"/></linearGradient></defs>${grey}${red}${nodes}${nums}</svg>`;
 const titles={42:'5位・7位への振り分け',43:'5位・7位への振り分け',46:'9位決定戦',47:'7位決定戦',48:'5位決定戦',49:'3位決定戦'};
 const cards=[42,43,46,47,48,49].map(n=>{const v=result(n);return `<div class="card5"><b>${c}${n}　${titles[n]}</b>${v.names.map((name,i)=>`<div class="row5"><span class="${v.win===name?'win5':''}">${esc(name)}</span><span class="score5">${v.scores[i]??'-'}</span></div>`).join('')}</div>`;}).join('');
 return `<section class="gp5"><h3>${c==='A'?'GRAND PRIX':'CHALLENGE'} TOURNAMENT（${c}コート）</h3><div class="bracket5">${svg}</div><div class="below5"><h4>順位決定戦・振り分け戦（試合順）</h4><div class="cards5">${cards}</div></div></section>`;
}
async function update(){const el=document.getElementById('panel-tournament');if(!el)return;let data=[];try{const cfg=window.GP_CONFIG?.supabase;if(cfg&&window.supabase){const sb=window.supabase.createClient(cfg.url,cfg.anonKey);const {data:rows,error}=await sb.from('matches').select('*').eq('stage','tournament');if(error)throw error;data=rows||[];}}catch(e){console.warn('トーナメント',e);}el.innerHTML='<h2 class="section-heading">トーナメント表</h2>'+['A','B'].map(c=>make(c,data.filter(r=>r.court===c))).join('');}
let busy=false;document.addEventListener('click',e=>{if(e.target.closest('[data-tab="tournament"]')&&!busy){busy=true;setTimeout(()=>update().finally(()=>busy=false),0);}});
})();
