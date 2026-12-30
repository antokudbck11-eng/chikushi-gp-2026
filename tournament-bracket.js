/* 筑紫グランプリ2026：トーナメント表示差し替え（既存app.jsを変更しない） */
(() => {
  'use strict';
  const css = `
  .gp-bracket-section{margin:0 0 20px;padding:12px;background:#0d261b;color:#fff;border:1px solid #42634c;border-radius:14px}
  .gp-bracket-section h3{margin:0 0 10px;font-size:17px;color:#ffe28a}
  .gp-bracket-scroll{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}
  .gp-bracket-svg{display:block;min-width:790px;width:100%;height:auto;font-family:'BIZ UDPGothic',sans-serif}
  .gp-placement{margin-top:14px;border-top:1px dashed #53705d;padding-top:12px}
  .gp-placement h4{margin:0 0 8px;color:#fbd38d;font-size:14px}
  .gp-placement-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px}
  .gp-place-card{background:#122e21;border:1px solid #587360;border-radius:9px;padding:9px}
  .gp-place-title{font-size:12px;color:#f9d978;font-weight:800;margin-bottom:5px}
  .gp-place-row{display:flex;justify-content:space-between;gap:6px;font-size:12px;padding:3px 0;border-bottom:1px solid #345343}
  .gp-place-row:last-child{border-bottom:0}
  .gp-place-score{color:#fff;background:#3459a8;padding:1px 6px;border-radius:4px;font-weight:800}
  .gp-place-winner{color:#ffdf7e;font-weight:800}
  .gp-bracket-note{font-size:11px;color:#c4d6c8;margin:8px 0 0}
  `;
  const style = document.createElement('style');style.textContent=css;document.head.appendChild(style);
  const seeds = {
    A: ['3位ー2','4位ー1','3位ー1','2位ー3','2位ー1','1位ー4','1位ー3','2位ー2','1位ー1','1位ー2'],
    B: ['5位ー2','5位ー3','5位ー4','5位ー1','4位ー4','4位ー2','3位ー4','4位ー3','2位ー4','3位ー3']
  };
  const byCourt = c => ({
    36:[seeds[c][0],seeds[c][1]],37:[seeds[c][2],seeds[c][3]],
    38:[seeds[c][4],seeds[c][5]],39:[seeds[c][6],seeds[c][7]],
    40:[seeds[c][8],`${c}36勝者`],41:[`${c}37勝者`,seeds[c][9]],
    42:[`${c}40敗者`,`${c}38敗者`],43:[`${c}39敗者`,`${c}41敗者`],
    44:[`${c}40勝者`,`${c}38勝者`],45:[`${c}39勝者`,`${c}41勝者`],
    46:[`${c}36敗者`,`${c}37敗者`],47:[`${c}42敗者`,`${c}43敗者`],
    48:[`${c}42勝者`,`${c}43勝者`],49:[`${c}44敗者`,`${c}45敗者`],
    50:[`${c}44勝者`,`${c}45勝者`]
  });
  const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  function draw(c, rows){
    const lookup=new Map(rows.map(r=>[Number(r.match_no),r]));
    const defs=byCourt(c), state=new Map();
    function resolve(no){
      if(state.has(no))return state.get(no);
      const r=lookup.get(no), labels=defs[no].map(s=>{
        const m=s.match(/^([AB])(\d+)(勝者|敗者)$/);
        if(!m)return s;
        const prev=resolve(Number(m[2]));
        return (m[3]==='勝者'?prev.winner:prev.loser)||s;
      });
      const done=r?.status==='done'&&Number.isFinite(Number(r.score_a))&&Number.isFinite(Number(r.score_b))&&r.score_a!=null&&r.score_b!=null;
      const a=done?Number(r.score_a):null,b=done?Number(r.score_b):null;
      const winner=done&&a!==b?labels[a>b?0:1]:null;
      const loser=done&&a!==b?labels[a>b?1:0]:null;
      const val={labels,scores:[a,b],winner,loser,done};state.set(no,val);return val;
    }
    [36,37,38,39,40,41,42,43,44,45,46,47,48,49,50].forEach(resolve);
    const W=860,H=650, x=[16,196,376,556], boxW=140, boxH=39;
    const nodes=[
      {no:40,x:1,y:99},{no:36,x:0,y:62},{no:38,x:0,y:202},
      {no:44,x:2,y:170},{no:39,x:0,y:342},{no:37,x:0,y:482},
      {no:41,x:1,y:455},{no:45,x:2,y:420},{no:50,x:3,y:295}
    ];
    // Visual layout: ten seeded entrants, four opening games, two next-stage games, semis and final.
    const pos={36:[0,77],37:[0,497],38:[0,217],39:[0,357],40:[1,112],41:[1,462],44:[2,182],45:[2,420],50:[3,301]};
    const lines=[];const boxes=[];
    const rect=(xx,yy,w,h,fill,stroke,rad=8)=>`<rect x="${xx}" y="${yy}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}"/>`;
    function text(xx,yy,s,size=11,color='#fff',weight=600){return `<text x="${xx}" y="${yy}" fill="${color}" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;}
    const node=(no,xx,yy)=>{
      const v=state.get(no),a=v.labels[0],b=v.labels[1];
      const truncate=s=>s.length>16?s.slice(0,15)+'…':s;
      let h= ` ${rect(xx,yy,boxW,48,'#13291e',v.done?'#f43f5e':'#6a806f')}`;
      h+=text(xx+7,yy+12,`${c}${no}`,10,'#f9d978',800);
      h+=text(xx+7,yy+27,truncate(a),10,v.winner===a?'#ffe08a':'#fff',v.winner===a?900:600);
      h+=text(xx+7,yy+41,truncate(b),10,v.winner===b?'#ffe08a':'#fff',v.winner===b?900:600);
      if(v.scores[0]!=null){h+=rect(xx+boxW-24,yy+15,22,14,'#3459a8','none',3)+text(xx+boxW-18,yy+26,v.scores[0],10);}
      if(v.scores[1]!=null){h+=rect(xx+boxW-24,yy+30,22,14,'#3459a8','none',3)+text(xx+boxW-18,yy+41,v.scores[1],10);}
      return h;
    };
    // Link winners to next games. Red when the previous game has a winner.
    const edges=[[36,40],[37,41],[40,44],[38,44],[39,45],[41,45],[44,50],[45,50]];
    for(const [from,to] of edges){
      const [fi,fy]=pos[from],[ti,ty]=pos[to];
      const sx=x[fi]+boxW,sy=fy+24,ex=x[ti],ey=ty+24,mx=(sx+ex)/2;
      lines.push(`<path d="M${sx} ${sy} H${mx} V${ey} H${ex}" fill="none" stroke="${state.get(from).winner?'#e11d48':'#557262'}" stroke-width="${state.get(from).winner?5:2}" stroke-linejoin="round"/>`);
    }
    // First-round seed entry labels, including byes.
    const labels=[['3位ー2 / 4位ー1',36],['2位ー1 / 1位ー4',38],['1位ー3 / 2位ー2',39],['3位ー1 / 2位ー3',37]];
    for(const [lab,no] of labels){const [i,yy]=pos[no];boxes.push(text(x[i],yy-7,lab,10,'#cbd9c9'));}
    for(const [no,[i,yy]] of Object.entries(pos))boxes.push(node(Number(no),x[i],yy));
    const final=state.get(50);
    let award=rect(714,265,138,88,'#7f1d1d','#eab308',12)+text(725,285,'🏆 優勝',13,'#ffe28a',900)+text(725,308,final.winner||'未確定',11,'#fff',800)+text(725,331,'🥈 準優勝',12,'#dce6ed',800)+text(725,349,final.loser||'未確定',11);
    lines.push(`<path d="M${x[3]+boxW} 325 H714" stroke="${final.winner?'#e11d48':'#557262'}" stroke-width="${final.winner?5:2}"/>`);
    const svg=`<svg class="gp-bracket-svg" viewBox="0 0 ${W} ${H-35}" role="img" aria-label="${c}コート勝ち上がりトーナメント表"><g>${lines.join('')}${boxes.join('')}${award}</g></svg>`;
    const placement=[46,42,43,47,48,49].map(no=>{
      const v=state.get(no),rank={46:'9位決定関連',42:'順位決定戦',43:'順位決定戦',47:'7位決定戦',48:'5位決定戦',49:'3位決定戦'}[no];
      return `<div class="gp-place-card"><div class="gp-place-title">${c}${no} ${rank}</div>${v.labels.map((name,i)=>`<div class="gp-place-row"><span class="${v.winner===name?'gp-place-winner':''}">${esc(name)}</span><span class="gp-place-score">${v.scores[i]??'-'}</span></div>`).join('')}</div>`;
    }).join('');
    return `<section class="gp-bracket-section"><h3>${c==='A'?'🏆 GRAND PRIX':'🥈 CHALLENGE'} TOURNAMENT（${c}コート）</h3><div class="gp-bracket-scroll">${svg}</div><div class="gp-placement"><h4>順位決定戦（メインの山とは別表示）</h4><div class="gp-placement-grid">${placement}</div></div><p class="gp-bracket-note">左右にスクロールして確認できます。赤い線は勝者の進路です。試合結果の反映にはページの再読み込みが必要です。</p></section>`;
  }
  async function load(){
    const cfg=window.GP_CONFIG||{},sup=window.supabase;
    if(!sup||!cfg.supabase?.url)return [];
    try{const sb=sup.createClient(cfg.supabase.url,cfg.supabase.anonKey);const {data,error}=await sb.from('matches').select('*').eq('stage','tournament');if(error)throw error;return data||[];}catch(e){console.warn('Bracket load:',e);return [];}
  }
  let rendering=false;
  async function replace(){
    if(rendering)return;rendering=true;
    try{
      const host=document.getElementById('panel-tournament');if(!host)return;
      const data=await load();
      host.innerHTML='<h2 class="section-heading">トーナメント表</h2>'+['A','B'].map(c=>draw(c,data.filter(r=>r.court===c))).join('');
    }finally{rendering=false;}
  }
  document.addEventListener('click',e=>{if(e.target.closest('[data-tab="tournament"]'))setTimeout(replace,0);});
  // Existing app.js renders its initial tab contents asynchronously.
  window.addEventListener('load',()=>{if(!document.getElementById('panel-tournament')?.classList.contains('hidden'))replace();});
})();
