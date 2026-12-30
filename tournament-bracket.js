/* 筑紫グランプリ 2026 トーナメント compact v4 */
(()=>{'use strict';
const style=document.createElement('style');style.textContent=`.gp4{background:linear-gradient(135deg,#080b0f,#242b34 55%,#0a0d12);border:1px solid #57606b;border-radius:12px;padding:7px;margin-bottom:14px;color:white}.gp4 h3{margin:2px 0 7px;font-size:13px;color:#f6d985}.gp4 svg{width:100%;height:auto;display:block}.gp4 .lower{border-top:1px dashed #596473;padding-top:9px;margin-top:8px}.gp4 .lower h4{margin:0 0 7px;color:#e9c979;font-size:12px}.gp4 .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px}.gp4 .card4{padding:6px;border:1px solid #66707c;border-radius:7px;background:linear-gradient(145deg,#171c24,#343c47,#11151b)}.gp4 .card4 b{font-size:11px;color:#f3d583}.gp4 .row4{display:flex;justify-content:space-between;gap:4px;padding:3px 0;font-size:10px;border-bottom:1px solid #ffffff22}.gp4 .num4{background:#355cb2;border-radius:3px;padding:1px 4px}.gp4 .winner4{color:#ffe084;font-weight:800}@media(max-width:550px){.gp4{padding:3px}.gp4 .cards{grid-template-columns:repeat(2,minmax(0,1fr))}.gp4 .row4{font-size:9px}}`;document.head.appendChild(style);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const seeds={A:['1位ー1','3位ー2','4位ー1','2位ー1','1位ー4','1位ー3','2位ー2','3位ー1','2位ー3','1位ー2'],B:['2位ー4','5位ー2','5位ー3','4位ー4','4位ー2','3位ー4','4位ー3','5位ー4','5位ー1','3位ー3']};
function draw(c,rows){
 const m=new Map(rows.map(r=>[+r.match_no,r])),s=seeds[c];
 const d={36:[s[1],s[2]],37:[s[7],s[8]],38:[s[3],s[4]],39:[s[5],s[6]],40:[s[0],`${c}36勝者`],41:[`${c}37勝者`,s[9]],42:[`${c}40敗者`,`${c}38敗者`],43:[`${c}39敗者`,`${c}41敗者`],44:[`${c}40勝者`,`${c}38勝者`],45:[`${c}39勝者`,`${c}41勝者`],46:[`${c}36敗者`,`${c}37敗者`],47:[`${c}42敗者`,`${c}43敗者`],48:[`${c}42勝者`,`${c}43勝者`],49:[`${c}44敗者`,`${c}45敗者`],50:[`${c}44勝者`,`${c}45勝者`]};
 const cache=new Map();function state(n){if(cache.has(n))return cache.get(n);const r=m.get(n);const names=d[n].map(x=>{const a=x.match(/^[AB](\d+)(勝者|敗者)$/);if(!a)return x;const p=state(+a[1]);return (a[2]==='勝者'?p.w:p.l)||x;});const done=r?.status==='done'&&r.score_a!=null&&r.score_b!=null;const v=done?[+r.score_a,+r.score_b]:[null,null];const k=done&&v[0]!==v[1]?(v[0]>v[1]?0:1):-1;const o={names,v,k,w:k<0?null:names[k],l:k<0?null:names[1-k]};cache.set(n,o);return o;}
 Object.keys(d).forEach(n=>state(+n));
 // All coordinates in a 480-unit wide canvas, sized to fit a phone without scrolling.
 const Y=Array.from({length:10},(_,i)=>18+i*35),avg=(a,b)=>(a+b)/2;
 const y={36:avg(Y[1],Y[2]),37:avg(Y[7],Y[8]),38:avg(Y[3],Y[4]),39:avg(Y[5],Y[6])};y[40]=avg(Y[0],y[36]);y[41]=avg(y[37],Y[9]);y[44]=avg(y[40],y[38]);y[45]=avg(y[39],y[41]);y[50]=avg(y[44],y[45]);
 const x={36:138,37:138,38:208,39:208,40:208,41:208,44:277,45:277,50:346};
 const txt=(a,b,z,sz=8,color='#fff',weight=700)=>`<text x="${a}" y="${b}" fill="${color}" font-size="${sz}" font-weight="${weight}">${safe(z)}</text>`;
 const rect=(a,b,w,h,fill,stroke,r=4)=>`<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`;
 let lines='',labels='',scoreLabels='';
 // Exact junction alignment: each second-round vertical is at one common x-coordinate.
 const edges=[
  [0,40,0],[1,36,0],[2,36,1],[3,38,0],[4,38,1],[5,39,0],[6,39,1],[7,37,0],[8,37,1],[9,41,1],
  [36,40,1],[37,41,0],[40,44,0],[38,44,1],[39,45,0],[41,45,1],[44,50,0],[45,50,1]
 ];
 const all=[];for(const [from,to,slot] of edges){const leaf=from<10;const x1=leaf?98:x[from],y1=leaf?Y[from]:y[from],x2=x[to],y2=y[to];const active=leaf?state(to).k===slot:!!state(from).w;const bx=leaf?(to===36||to===37?120:to===40||to===41?174:174):(to===40||to===41?174:to===44||to===45?243:312);all.push({x1,y1,x2,y2,bx,active});}
 // Underlying paths then red winning paths; no short extra hooks at junctions.
 for(const active of [false,true])for(const e of all.filter(v=>v.active===active))lines+=`<path d="M${e.x1} ${e.y1} H${e.bx} V${e.y2} H${e.x2}" fill="none" stroke="${active?'#e11d48':'#6a7884'}" stroke-width="${active?2.8:1.1}" stroke-linejoin="round"/>`;
 for(let i=0;i<10;i++){const z=Y[i]-13;labels+=rect(2,z,96,26,'url(#blackMetal)','#71808d',4)+txt(6,z+10,`予選${s[i]}`,7,'#b9c8d6');}
 // Match IDs are free-floating at the left of the junctions (not boxed).
 for(const n of [36,37,38,39,40,41,44,45,50]){const lx=n===36||n===37?120:n===38||n===39||n===40||n===41?174:n===44||n===45?243:312;labels+=txt(lx+2,y[n]-4,`${c}${n}`,8,'#f7d77c',900);const z=state(n);if(z.k>=0){scoreLabels+=rect(x[n]-17,y[n]+3,15,12,'#365bb0','none',2)+txt(x[n]-13,y[n]+12,z.v[z.k],8);}}
 for(const [from,to,slot] of edges.filter(e=>e[0]<10)){const v=state(to);if(v.v[slot]!=null){scoreLabels+=rect(101,Y[from]-12,15,12,'#365bb0','none',2)+txt(105,Y[from]-3,v.v[slot],8);}}
 const final=state(50),center=y[50];
 // Final connector goes to the exact vertical centre of the gold champion box.
 lines+=`<path d="M${x[50]} ${center} H391" stroke="${final.w?'#e11d48':'#6a7884'}" stroke-width="${final.w?2.8:1.1}" fill="none"/>`;
 const awards=rect(391,center-18,86,36,'url(#goldMetal)','#fff0a8',6)+txt(395,center-6,'🏆 優勝',9,'#251800',900)+txt(395,center+8,final.w||'',8,'#251800',900)+rect(391,center+25,86,36,'url(#silverMetal)','#f1f5f9',6)+txt(395,center+37,'🥈 準優勝',8,'#111827',900)+txt(395,center+51,final.l||'',8,'#111827',900);
 const svg=`<svg viewBox="0 0 480 355" aria-label="${c}コートのトーナメント表" role="img"><defs><linearGradient id="blackMetal" x2="1" y2="1"><stop stop-color="#323b46"/><stop offset=".5" stop-color="#0d1117"/><stop offset="1" stop-color="#262e38"/></linearGradient><linearGradient id="goldMetal" x2="1" y2="1"><stop stop-color="#fff3ae"/><stop offset=".5" stop-color="#d8a21c"/><stop offset="1" stop-color="#93610c"/></linearGradient><linearGradient id="silverMetal" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#b7c1cd"/><stop offset="1" stop-color="#68788d"/></linearGradient></defs>${lines}${labels}${scoreLabels}${awards}</svg>`;
 const titles={42:'5・7位への振り分け',43:'5・7位への振り分け',46:'9位決定戦',47:'7位決定戦',48:'5位決定戦',49:'3位決定戦'};
 const cards=[42,43,46,47,48,49].map(n=>{const z=state(n);return `<div class="card4"><b>${c}${n}　${titles[n]}</b>${z.names.map((name,i)=>`<div class="row4"><span class="${z.w===name?'winner4':''}">${safe(name)}</span><span class="num4">${z.v[i]??'-'}</span></div>`).join('')}</div>`;}).join('');
 return `<section class="gp4"><h3>${c==='A'?'GRAND PRIX':'CHALLENGE'} TOURNAMENT（${c}コート）</h3>${svg}<div class="lower"><h4>順位決定戦・振り分け戦</h4><div class="cards">${cards}</div></div></section>`;
}
async function update(){const host=document.getElementById('panel-tournament');if(!host)return;let data=[];try{const cfg=window.GP_CONFIG?.supabase;if(cfg&&window.supabase){const sb=window.supabase.createClient(cfg.url,cfg.anonKey);const result=await sb.from('matches').select('*').eq('stage','tournament');if(result.error)throw result.error;data=result.data||[];}}catch(e){console.warn(e);}host.innerHTML='<h2 class="section-heading">トーナメント表</h2>'+['A','B'].map(c=>draw(c,data.filter(r=>r.court===c))).join('');}
let busy=false;document.addEventListener('click',e=>{if(e.target.closest('[data-tab="tournament"]')&&!busy){busy=true;setTimeout(()=>update().finally(()=>busy=false),0);}});
})();
