/* Dnes, hry a krátké mise. Zásady: malý začátek, nejdřív hra, viditelný posun, žádné tresty. */
const GAMES = DATA.games, GI = Object.fromEntries(GAMES.map(g=>[g.id,g]));
const dayKey = () => { const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
function markDay(){ const d=dayKey(); if(!S.days.includes(d)){ S.days.push(d); save(); } }
const lv = l => S.l[l.id]===1 ? 9 : (S.m[l.id]||0);
const maxLv = l => l.d ? 3 : 2;
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const plural = (n,a,b,c) => n===1?a:(n>1&&n<5?b:c);

/* ---------- tvůj graf: za každou dokončenou věc přibude vrchol ---------- */
function myGraph(fresh){
  const n=S.v, P2=[], E=[];
  if(!n) return `<svg class="mine" viewBox="0 0 300 40" role="img" aria-label="Zatím prázdný graf"><circle cx="150" cy="20" r="7" class="ghost"/></svg>`;
  for(let i=0;i<n;i++){ const a=i*2.39996, r=Math.sqrt((i+.3)/Math.max(n,8)); P2.push([150+135*r*Math.cos(a), 75+62*r*Math.sin(a)]); }
  for(let i=1;i<n;i++){
    const near=[...Array(i).keys()].sort((a,b)=>Math.hypot(P2[a][0]-P2[i][0],P2[a][1]-P2[i][1])-Math.hypot(P2[b][0]-P2[i][0],P2[b][1]-P2[i][1]));
    E.push([near[0],i]); if(i%3===2&&near[1]!==undefined) E.push([near[1],i]);
  }
  return `<svg class="mine${fresh?" fresh":""}" viewBox="0 0 300 150" role="img" aria-label="Tvůj graf: vrcholů ${n}, hran ${E.length}">
    ${E.map(([a,b])=>`<line x1="${P2[a][0]}" y1="${P2[a][1]}" x2="${P2[b][0]}" y2="${P2[b][1]}" class="${b===n-1?"new":""}"/>`).join("")}
    ${P2.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i===n-1?7:5}" class="c${i%4+1}${i===n-1?" new":""}"/>`).join("")}</svg>
    <p class="legend center">Tvůj graf: ${n} ${plural(n,"vrchol","vrcholy","vrcholů")}, ${E.length} ${plural(E.length,"hrana","hrany","hran")}</p>`;
}

/* ---------- mise ---------- */
let M=null;
function pickLesson(){
  const open=k=>LS.filter(l=>lv(l)===k && k<maxLv(l));
  if(open(2).length>=3) return open(2)[0];
  if(open(1).length>=3) return open(1)[0];
  return open(0)[0] || open(1)[0] || open(2)[0] || null;
}
function nextLevel(gid){ const g=GI[gid]; const i=g.levels.findIndex((_,i)=>!S.won[gid+i]); return i<0?0:i; }
const paras = s => s.split("\n\n").filter(x=>x.trim());
function buildMission(){
  const l=pickLesson(); if(!l) return null;
  const level=lv(l), q=[];
  const seen=LS.filter(x=>x!==l&&lv(x)>0).flatMap(x=>x.c).filter(c=>c!=="LV");
  if(seen.length){ const weak=seen.filter(c=>S.c[c]===0); const pool=weak.length?weak:seen; q.push({t:"card",id:pool[Math.floor(Math.random()*pool.length)],warm:true}); }
  if(level===0){
    const g=GAMES.find(g=>g.lesson===l.id);
    if(g) q.push({t:"game",g:g.id,i:nextLevel(g.id)});
    else if(!S.v) q.push({t:"game",g:"euler",i:0});  /* úplně první kolo začíná hrou */
    paras(l.l).forEach((p,i)=>q.push({t:"text",html:md(p),figs:i===0?l.f:[]}));
    q.push({t:"quiz"});
  } else if(level===1){
    const cards=l.c.filter(c=>c!=="LV"&&S.c[c]!==1).slice(0,3);
    cards.forEach(id=>q.push({t:"card",id}));
    if(l.x) q.push({t:"text",head:"Příklad",html:md(l.x),figs:l.f.slice(0,2)});
    q.push({t:"quiz"});
  } else {
    paras(l.d).forEach(p=>q.push({t:"text",head:"Proč to platí",html:md(p),figs:[]}));
    q.push({t:"quiz"});
  }
  return {l,level,q,i:0,ans:null,shown:false,retried:false};
}
function startMission(){
  M=buildMission(); if(!M){ view="today"; return render(); }
  view="mission"; clearTimer(); enterStep(); render(); window.scrollTo(0,0);
}
function enterStep(){ const s=M.q[M.i]; M.ans=null; M.shown=false; if(s&&s.t==="game") newGame(s.g,s.i); }
function nextStep(){ M.i++; if(M.i>=M.q.length) return finishMission(); enterStep(); render(); window.scrollTo(0,0); }
function finishMission(){
  const l=M.l;
  const cardsLeft = M.level===1 && l.c.some(c=>c!=="LV"&&S.c[c]!==1);
  if(!cardsLeft){ S.m[l.id]=M.level+1; if(M.level+1>=maxLv(l)) S.l[l.id]=1; }
  S.v++; markDay(); save(); view="done"; render(); window.scrollTo(0,0);
}
const ROUND=["Poznej","Řekni přesně","Dokaž"];
function vMission(){
  const s=M.q[M.i];
  const head=`<div class="mtop"><button class="quiet" data-a="quit" aria-label="Skončit">✕</button>
    <div class="pips" role="img" aria-label="krok ${M.i+1} z ${M.q.length}">${M.q.map((_,i)=>`<i class="${i<M.i?"on":i===M.i?"now":""}"></i>`).join("")}</div></div>
    <p class="legend">${ROUND[M.level]}: ${inline(M.l.title)}</p>`;
  if(s.t==="text"){
    h(`${head}${s.head?`<h2>${s.head}</h2>`:""}<div class="read big">${s.html}</div>${s.figs.length?`<div class="figs">${s.figs.map(figure).join("")}</div>`:""}`);
    dock(`<button class="primary grow" data-a="mnext">Dál<kbd>mezerník</kbd></button>`);
  } else if(s.t==="card"){
    const t=TI[s.id];
    h(`${head}<h2>${s.warm?"Na rozehřátí. Nevadí, když nevíš.":"Zkus to říct nahlas vlastními slovy."}</h2>
      <div class="sheet flash"><p class="name">${inline(title(t))}</p>${M.shown?`<hr>${md(t.s)}`:""}</div>`);
    dock(M.shown?`<button class="g g1" data-mk="0">Ještě ne<kbd>1</kbd></button><button class="g g2" data-mk="1">Mám to<kbd>2</kbd></button>`
                :`<button class="primary grow" data-a="mshow">Ukázat<kbd>mezerník</kbd></button>`);
  } else if(s.t==="quiz"){
    const l=M.l;
    h(`${head}<h2>${M.retried?"Ještě jednou, už víš":"Otázka"}</h2><div class="sheet"><p>${inline(l.q)}</p><div class="opts">${l.a.map(([txt,ok],i)=>`<button data-mans="${i}" class="${M.ans===null?"":ok?"right":M.ans===i?"wrong":""}" ${M.ans===null?"":"disabled"}>${inline(txt)}</button>`).join("")}</div></div>
      ${M.ans===null?"":`<div class="note" role="status"><h2>${l.a[M.ans][1]?"Sedí.":"Tentokrát ne."}</h2>${md(l.w)}</div>`}`);
    dock(M.ans===null?'<span class="legend">Tipnout si je v pořádku.</span>':`<button class="primary grow" data-a="mnext">Dál<kbd>mezerník</kbd></button>`);
  } else {
    h(`${head}${gameHTML()}`);
    dock(game.won?`<button class="primary grow" data-a="mnext">Dál<kbd>mezerník</kbd></button>`:`${gameButtons()}<button class="quiet" data-a="mnext">Přeskočit</button>`);
    bindBoard();
  }
}
const WHEN=["po ranní kávě","po obědě","cestou v tramvaji","večer před spaním"];
function vDone(){
  dock("");
  const more=!!pickLesson();
  h(`<div class="donebox"><h2 class="big-h">Hotovo. Teď můžeš klidně skončit.</h2>${myGraph(true)}
    ${S.when?"":`<p>Kdy si dáš příště jedno kolo?</p><div class="row center">${WHEN.map(w=>`<button class="chip" data-when="${w}">${w}</button>`).join("")}</div>`}
    <div class="stack"><button class="primary big" data-a="home0">Stačí</button>${more?'<button data-a="mission">Ještě jedno kolo</button>':""}<button class="quiet" data-a="rnd">Jedna hra na rozloučenou</button></div></div>`);
}
let nope=false, bye=false;
function vToday(){
  dock("");
  const l=pickLesson(), days=S.days.length, today=S.days.includes(dayKey());
  if(bye) return h(`<div class="donebox"><h2 class="big-h">V pořádku.</h2><p>Nic se ti nesmazalo a nic nedoháníš. Až se vrátíš, bude zase stačit jedno malé kolo.</p><button data-a="home0">Zpět</button></div>`);
  if(nope) return h(`<div class="donebox"><h2 class="big-h">Jasně. Zmenšíme to.</h2><p>Vyber jen jednu věc. Po ní můžeš zavřít.</p>
    <div class="stack"><button class="primary big" data-a="rnd">Jedna hra, žádná teorie</button><button data-a="onecard">Jedna kartička</button><button data-a="onepic">Jen se podívat na obrázek</button><button class="quiet" data-a="bye">Dnes opravdu ne</button></div></div>`);
  h(`<div class="donebox">
    <h2 class="big-h">${today?"Dnešek už se počítá.":days?"Dobře, že jsi tady.":"Nemusíš to mít ráda."}</h2>
    <p>${l?`Stačí jedno krátké kolo, pár obrazovek. ${S.v?"":"Začneme hrou, ne definicí."}`:"Všechna kola máš hotová. Teď losuj příklady."}</p>
    <div class="stack">${l?`<button class="primary big" data-a="mission">${today?"Další kolo":"Začít"}<small>${ROUND[lv(l)]}: ${inline(l.title)}</small></button>`:`<button class="primary big" data-v="exam">Losovat příklad</button>`}
    <button class="quiet" data-a="nope">Nechce se mi</button></div>
    ${myGraph()}
    <p class="legend center">${days?`Učila ses v ${days} ${plural(days,"dni","dnech","dnech")}. Vynechaný den nic nemaže.`:"Za každé dokončené kolo nebo hru přibude vrchol."}${S.when?`<br>Tvůj čas: ${S.when}. <button class="link" data-a="nowhen">změnit</button>`:""}</p></div>`);
}
function vPic(){
  const pool=LS.filter(l=>l.f.length), l=pool[Math.floor(Math.random()*pool.length)];
  view="pic"; markDay(); document.getElementById("nav").innerHTML="";
  h(`<div class="donebox"><h2>${inline(l.title)}</h2><div class="figs">${l.f.map(figure).join("")}</div><div class="read big">${md(paras(l.l)[0])}</div><div class="stack"><button class="primary" data-a="home0">Stačí</button></div></div>`);
  dock("");
}
function vCardOne(){
  const t=T.filter(t=>t.k==="def"&&S.c[t.id]!==1)[0]||T[0];
  M={l:LS.find(l=>l.c.includes(t.id)),level:0,q:[{t:"card",id:t.id}],i:0,ans:null,shown:false,retried:false,single:true};
  view="mission"; render();
}

/* ---------- hry ---------- */
let game=null;
function newGame(id,i){
  const g=GI[id], L=g.levels[i];
  game={id,i,g,L,path:[],used:new Set(),col:{},cut:new Set(),pick:new Set(),pos:L.v.map(p=>[...p]),won:false,msg:""};
}
const other=(e,v)=>e[0]===v?e[1]:e[1]===v?e[0]:-1;
const edgeBetween=(a,b)=>game.L.e.findIndex(e=>other(e,a)===b);
function connectedWithout(skip){
  const n=game.L.v.length, seen=new Set([0]), st=[0];
  while(st.length){ const v=st.pop(); game.L.e.forEach((e,k)=>{ const w=other(e,v); if(w>=0&&!skip.has(k)&&!seen.has(w)){ seen.add(w); st.push(w); } }); }
  return seen.size===n;
}
function bestMatching(){
  const E=game.L.e; let best=0;
  const go=(k,used,size)=>{ if(size>best) best=size; for(let j=k;j<E.length;j++){ const [a,b]=E[j]; if(!used.has(a)&&!used.has(b)) go(j+1,new Set([...used,a,b]),size+1); } };
  go(0,new Set(),0); return best;
}
function crossings(){
  const P2=game.pos, E=game.L.e, bad=new Set(); let count=0;
  const o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(let i=0;i<E.length;i++) for(let j=i+1;j<E.length;j++){
    const [a,b]=E[i],[c,d]=E[j]; if(a===c||a===d||b===c||b===d) continue;
    if(o(P2[a],P2[b],P2[c])*o(P2[a],P2[b],P2[d])<0 && o(P2[c],P2[d],P2[a])*o(P2[c],P2[d],P2[b])<0){ count++; bad.add(i); bad.add(j); }
  }
  /* vrchol ležící na cizí hraně taky nepočítáme jako rozmotané */
  E.forEach(([a,b],k)=>P2.forEach((p,v)=>{ if(v===a||v===b) return;
    const A=P2[a],B=P2[b], dx=B[0]-A[0], dy=B[1]-A[1], t=Math.max(0,Math.min(1,((p[0]-A[0])*dx+(p[1]-A[1])*dy)/(dx*dx+dy*dy||1)));
    if(Math.hypot(p[0]-A[0]-t*dx,p[1]-A[1]-t*dy)<4){ count++; bad.add(k); } }));
  return {count,bad};
}
function win(){
  if(game.won) return; game.won=true; game.msg="";
  const key=game.id+game.i; if(!S.won[key]){ S.won[key]=1; S.v++; }
  markDay(); save();
}
function tapVertex(v){
  const G=game, L=G.L; if(G.won) return; G.msg="";
  if(G.id==="color"){ G.col[v]=((G.col[v]||0)+1)%5;
    const all=L.v.every((_,i)=>G.col[i]), ok=L.e.every(([a,b])=>!G.col[a]||G.col[a]!==G.col[b]);
    if(all&&ok){ if(new Set(Object.values(G.col).filter(Boolean)).size<=L.k) win(); else G.msg="Obarveno správně, ale jde to s méně barvami."; } }
  else if(G.id==="euler"){
    const cur=G.path[G.path.length-1];
    if(cur===undefined) G.path=[v];
    else { const k=L.e.findIndex((e,k)=>!G.used.has(k)&&other(e,cur)===v);
      if(k<0) G.msg="Tudy žádná volná čára nevede."; else { G.used.add(k); G.path.push(v); } }
    if(G.used.size===L.e.length) win();
    else if(G.path.length>1&&!L.e.some((e,k)=>!G.used.has(k)&&other(e,G.path[G.path.length-1])>=0)) G.msg="Slepá ulice. Zkus to znovu, třeba z jiného místa.";
  }
  else if(G.id==="ham"){
    const P2=G.path, cur=P2[P2.length-1];
    if(!P2.length) P2.push(v);
    else if(v===cur) P2.pop();
    else if(edgeBetween(cur,v)<0) G.msg="Tam z tohoto vrcholu cesta nevede.";
    else if(v===P2[0]&&P2.length===L.v.length){ P2.push(v); win(); }
    else if(P2.includes(v)) G.msg="Tam už jsi byla. Klepnutím na poslední vrchol se vrátíš o krok.";
    else P2.push(v);
  }
  render();
}
function tapEdge(k){
  const G=game, L=G.L; if(G.won) return; G.msg="";
  if(G.id==="bridge"){
    if(connectedWithout(new Set([k]))) G.msg="Tahle má objížďku. Graf by držel.";
    else { G.pick.add(k); if(L.e.every((_,j)=>G.pick.has(j)||connectedWithout(new Set([j])))) win(); }
  } else if(G.id==="tree"){
    if(G.cut.has(k)) return;
    if(!connectedWithout(new Set([...G.cut,k]))) G.msg="To by graf roztrhlo.";
    else { G.cut.add(k); if(L.e.length-G.cut.size===L.v.length-1) win(); }
  } else if(G.id==="match"){
    if(G.pick.has(k)) G.pick.delete(k);
    else if([...G.pick].some(j=>L.e[j].some(x=>L.e[k].includes(x)))) G.msg="Jeden z nich už partnera má. Klepnutím na vybranou hranu ji zrušíš.";
    else G.pick.add(k);
    if(G.pick.size===bestMatching()) win();
  }
  render();
}
function boardSVG(){
  const G=game, L=G.L, P2=G.pos, edgeGame=["bridge","tree","match"].includes(G.id);
  const bad=G.id==="untangle"&&!G.won?crossings().bad:new Set();
  const cls=(e,k)=>{ const [a,b]=e;
    if(G.id==="euler") return G.used.has(k)?"hl":"";
    if(G.id==="ham") return G.path.some((v,i)=>i&&other(e,v)===G.path[i-1])?"hl":"";
    if(G.id==="color") return G.col[a]&&G.col[a]===G.col[b]?"bad":"";
    if(G.id==="tree") return G.cut.has(k)?"gone":G.won?"hl":"";
    if(G.id==="untangle") return bad.has(k)?"bad":G.won?"hl":"";
    return G.pick.has(k)?"hl":""; };
  const at=G.path[G.path.length-1];
  return `<svg id="board" class="board ${G.id}" viewBox="-8 -8 116 116">
    ${L.e.map((e,k)=>{const [a,b]=e, c=`x1="${P2[a][0]}" y1="${P2[a][1]}" x2="${P2[b][0]}" y2="${P2[b][1]}"`;
      return `<line ${c} class="${cls(e,k)}"/>${edgeGame?`<line ${c} class="hit" data-e="${k}" tabindex="0" role="button" aria-label="hrana ${a+1}–${b+1}"/>`:""}`;}).join("")}
    ${P2.map((p,v)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${edgeGame?3.6:6}" data-n="${v}" ${edgeGame?"":`tabindex="0" role="button" aria-label="vrchol ${v+1}"`} class="${G.id==="color"&&G.col[v]?"c"+G.col[v]:""} ${v===at?"at":G.path.includes(v)?"was":""}"/>${G.id==="color"&&G.col[v]?`<text x="${p[0]}" y="${p[1]+2}">${G.col[v]}</text>`:""}`).join("")}
  </svg>`;
}
function gameStatus(){
  const G=game;
  if(G.id==="untangle") return `křížení: ${crossings().count}`;
  if(G.id==="euler") return `projeté čáry: ${G.used.size} z ${G.L.e.length}`;
  if(G.id==="match") return `páry: ${G.pick.size} z ${bestMatching()}`;
  if(G.id==="tree") return `smazáno: ${G.cut.size}`;
  return "";
}
function gameHTML(){
  const G=game;
  return `<h2 class="big-h">${G.g.name}</h2><p class="read">${G.g.task}</p><p class="legend">${G.L.note}</p>${boardSVG()}
    <p class="legend center" id="gstat" role="status">${G.msg||gameStatus()}</p>
    ${G.won?`<div class="note win" role="status"><h2>Vyšlo to. Právě jsi použila kus teorie.</h2><p>${G.g.why}</p></div>`:""}`;
}
function gameButtons(){
  return `<button data-a="greset">Znovu</button>${game.id==="euler"||game.id==="ham"?'<button data-a="gno">Nejde to</button>':""}`;
}
function bindBoard(){
  const svg=document.getElementById("board"); if(!svg) return;
  if(game.won) document.querySelector(".note.win").scrollIntoView({block:"center",behavior:calm()?"auto":"smooth"});
  const hit=t=>{ if(t.dataset.e!==undefined) tapEdge(+t.dataset.e); else if(t.dataset.n!==undefined&&["color","euler","ham"].includes(game.id)) tapVertex(+t.dataset.n); };
  svg.addEventListener("click",e=>hit(e.target));
  svg.addEventListener("keydown",e=>{
    if(game.id==="untangle"){ const v=e.target.dataset.n, d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
      if(v===undefined||!d||game.won) return; e.preventDefault(); const p=game.pos[v];
      p[0]=Math.max(0,Math.min(100,p[0]+d[0])); p[1]=Math.max(0,Math.min(100,p[1]+d[1]));
      if(!crossings().count) win(); render(); document.querySelector(`#board [data-n="${v}"]`).focus(); return; }
    if(e.key==="Enter"||e.key===" "){ e.preventDefault(); e.stopPropagation(); hit(e.target); } });
  if(game.id!=="untangle") return;
  let drag=null;
  const move=e=>{ if(drag===null) return; const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    game.pos[drag]=[Math.max(0,Math.min(100,pt.x)),Math.max(0,Math.min(100,pt.y))];
    svg.querySelector(`[data-n="${drag}"]`).setAttribute("cx",game.pos[drag][0]); svg.querySelector(`[data-n="${drag}"]`).setAttribute("cy",game.pos[drag][1]);
    const c=crossings(), lines=svg.querySelectorAll("line");
    game.L.e.forEach(([a,b],k)=>{ const L=lines[k]; L.setAttribute("x1",game.pos[a][0]); L.setAttribute("y1",game.pos[a][1]); L.setAttribute("x2",game.pos[b][0]); L.setAttribute("y2",game.pos[b][1]); L.setAttribute("class",c.bad.has(k)?"bad":""); });
    document.getElementById("gstat").textContent=`křížení: ${c.count}`; };
  svg.addEventListener("pointerdown",e=>{ if(game.won||e.target.dataset.n===undefined) return; drag=+e.target.dataset.n; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener("pointermove",move);
  svg.addEventListener("pointerup",()=>{ if(drag===null) return; drag=null; if(!crossings().count){ win(); render(); } });
  svg.addEventListener("pointercancel",()=>{ drag=null; });
}
function openGame(id,i){ newGame(id,i===undefined?nextLevel(id):i); view="game"; clearTimer(); render(); window.scrollTo(0,0); }
function randomGame(){
  const fresh=GAMES.filter(g=>g.levels.some((_,i)=>!S.won[g.id+i])); const pool=fresh.length?fresh:GAMES;
  const easy=pool.slice().sort((a,b)=>nextLevel(a.id)-nextLevel(b.id)), min=nextLevel(easy[0].id), c=easy.filter(g=>nextLevel(g.id)===min);
  openGame(c[Math.floor(Math.random()*c.length)].id);
}
function vGame(){
  const G=game, n=G.g.levels.length;
  h(`<div class="mtop"><button class="quiet" data-v="games">Všechny hry</button><span class="legend">úroveň ${G.i+1} z ${n}</span></div>${gameHTML()}
    ${G.won?`<div class="row center"><button class="chip" data-les="${G.g.lesson}">Chci vědět víc</button></div>`:""}`);
  dock(G.won?`${G.i+1<n?'<button class="primary grow" data-a="gnext">Další úroveň</button>':'<button class="primary grow" data-v="games">Jiná hra</button>'}<button data-a="home0">Stačí</button>`:gameButtons());
  bindBoard();
}
function vGames(){
  dock("");
  h(`<p class="read">Žádné definice. Jen grafy, se kterými si hraješ. Teorie se ukáže, až to vyřešíš.</p><div class="tiles">${GAMES.map(g=>{
    const done=g.levels.filter((_,i)=>S.won[g.id+i]).length;
    return `<button class="tile" data-game="${g.id}">${figureOf(g)}<strong>${g.name}</strong><span class="legend">${g.levels.map((_,i)=>i<done?"●":"○").join(" ")}</span></button>`;}).join("")}</div>`);
}
function figureOf(g){
  const L=g.levels[g.levels.length>1?1:0];
  return `<svg viewBox="-8 -8 116 116" aria-hidden="true">${L.e.map(([a,b])=>`<line x1="${L.v[a][0]}" y1="${L.v[a][1]}" x2="${L.v[b][0]}" y2="${L.v[b][1]}"/>`).join("")}${L.v.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" class="c${i%4+1}"/>`).join("")}</svg>`;
}
function vMore(){
  dock("");
  h(`<div class="stack left"><button data-v="list">Všech 146 příkladů</button><button data-v="cards">Kartičky definic a vět</button><button data-v="traps">Pasti a chyby v zadání</button></div>`);
}

/* ovládání nových obrazovek */
function playClick(b){
  const d=b.dataset;
  if(d.game){ openGame(d.game); return true; }
  if(d.when){ S.when=d.when; save(); render(); return true; }
  if(d.mk!==undefined){ const s=M.q[M.i]; S.c[s.id]=+d.mk; save(); M.single?(S.v++,markDay(),save(),view="done",render()):nextStep(); return true; }
  if(d.mans!==undefined){ M.ans=+d.mans; if(!M.l.a[M.ans][1]&&!M.retried){ M.retried=true; M.q.push({t:"quiz"}); } render(); return true; }
  const a={
    mission:startMission, mnext:nextStep, mshow:()=>{ M.shown=true; render(); },
    quit:()=>{ view="today"; nope=bye=false; render(); window.scrollTo(0,0); },
    home0:()=>{ view="today"; nope=bye=false; render(); window.scrollTo(0,0); },
    nope:()=>{ nope=true; render(); }, bye:()=>{ bye=true; render(); },
    rnd:()=>{ nope=false; randomGame(); }, onepic:()=>{ nope=false; vPic(); }, onecard:()=>{ nope=false; vCardOne(); },
    nowhen:()=>{ S.when=WHEN[(WHEN.indexOf(S.when)+1)%WHEN.length]; save(); render(); },
    greset:()=>{ newGame(game.id,game.i); render(); },
    gnext:()=>{ openGame(game.id,game.i+1); },
    gno:()=>{ if(game.L.impossible){ win(); } else game.msg="Jde to. Zkus jiný start nebo jiné pořadí."; render(); }
  }[d.a];
  if(a){ a(); return true; }
  return false;
}
