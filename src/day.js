/* Plán na jeden den: příklady podle čísel, ke každému klíč a rozepsaný postup. */
let dayOpen=null;
const CHAPTERS=["Grafy, základní pojmy","Stromy a kostry","Souvislost","Eulerovské a hamiltonovské grafy","Párování","Barvení","Planární grafy"];
let dq="";
const exNo=id=>id.split(".").map(Number);
const DAY_ALL=DATA.day.flatMap(b=>b.items.map(x=>({...x,fam:b}))).sort((a,b)=>exNo(a.id)[0]-exNo(b.id)[0]||exNo(a.id)[1]-exNo(b.id)[1]);
const plain=s=>s.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
function dayMatch(x,term){
  if(/^\d+$/.test(term)) return exNo(x.id)[0]===+term;
  if(/^\d+\.\d*$/.test(term)) return x.id.startsWith(term);
  const p=PI[x.id];
  return plain([p.title,p.z,x.k,x.fam.name].join(" ")).includes(plain(term));
}
function dayCard(x){
  const p=PI[x.id];
  return `<div class="ex ${S.day[x.id]?"done":""}"><div class="exh"><b>${x.id}${x.hard?" ★":""} · ${inline(p.title)}</b><button class="chip" data-have="${x.id}" aria-pressed="${!!S.day[x.id]}">${S.day[x.id]?"✓ mám":"mám"}</button></div>
    ${md(p.z)}<div class="row">${refBtns(p.u)}</div><details><summary>Klíč</summary><p><strong>${inline(x.k)}</strong></p><p class="legend">Nástroj: ${inline(x.fam.tool)}</p>
    <details data-full="${x.id}"><summary>Postup krok za krokem</summary>${md(x.d)}</details></details></div>`;
}
function fillDay(){
  const box=document.getElementById("dlist"); if(!box) return;
  const term=dq.trim();
  if(term){
    const hit=DAY_ALL.filter(x=>dayMatch(x,term));
    box.innerHTML=`<div class="legend">nalezeno ${hit.length}</div>${hit.length?hit.map(dayCard).join(""):"<p>Nic takového tu není. Zkus číslo (6.21) nebo slovo (kostra).</p>"}`;
  } else {
    box.innerHTML=CHAPTERS.map((name,i)=>{ const items=DAY_ALL.filter(x=>exNo(x.id)[0]===i+1), k=String(i+1), open=dayOpen===k;
      return `<details class="block" data-day="${k}" ${open?"open":""}><summary><b>${k}. ${name}</b><span class="legend">${items.filter(x=>S.day[x.id]).length}/${items.length}</span></summary>${open?items.map(dayCard).join(""):""}</details>`; }).join("");
    box.querySelectorAll("details.block").forEach(d=>d.querySelector("summary").addEventListener("click",e=>{ e.preventDefault(); const k=d.dataset.day; dayOpen=dayOpen===k?null:k; fillDay(); const n=box.querySelector(`[data-day="${k}"]`); n&&n.scrollIntoView({block:"start"}); }));
  }
  tex(box);
}
function vDay(){
  dock("");
  const total=DAY_ALL.length, done=DAY_ALL.filter(x=>S.day[x.id]).length;
  h(`<h2 class="big-h">Jeden den, ${total} příkladů</h2>
  <div class="how"><p>U každého příkladu: přečti zadání, zkus 1 minutu říct nápad, pak ukaž klíč. Postup otevři, když klíči nerozumíš. „Mám“ zaškrtni, když klíč řekneš bez koukání.</p><p>Příklady s hvězdičkou jsou těžké, nech si je na večer.</p></div>
  <div class="bar"><i style="width:${done/total*100}%"></i></div><div class="legend">mám ${done} z ${total}</div>
  <input id="dq" type="search" placeholder="Najdi příklad: 6.21 nebo kostra" aria-label="Hledat příklad" autocomplete="off">
  <div id="dlist"></div>`);
  const inp=document.getElementById("dq"); inp.value=dq;
  fillDay();
}
function dayClick(b){
  if(b.dataset.have){ const id=b.dataset.have; S.day[id]?delete S.day[id]:S.day[id]=1; save();
    const card=b.closest(".ex"); card.classList.toggle("done",!!S.day[id]); b.textContent=S.day[id]?"✓ mám":"mám"; b.setAttribute("aria-pressed",!!S.day[id]); return true; }
  return false;
}
