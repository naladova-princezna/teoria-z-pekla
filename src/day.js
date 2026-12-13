/* Plán na jeden den: rodiny příkladů, ke každému klíč na jeden řádek. */
let dayOpen=null;
const dayDone=b=>b.items.filter(x=>S.day[x.id]).length;
function vDay(){
  dock("");
  const total=DATA.day.reduce((a,b)=>a+b.items.length,0), done=DATA.day.reduce((a,b)=>a+dayDone(b),0);
  h(`<h2 class="big-h">Jeden den, ${total} příkladů</h2>
  <div class="how"><p>U každého příkladu: přečti zadání, zkus 1 minutu říct nápad, pak ukaž klíč. Celé řešení otevři, jen když klíči nerozumíš. „Mám“ zaškrtni, když klíč řekneš bez koukání.</p><p>Jdi shora dolů. Příklady s hvězdičkou jsou těžké, nech si je na večer.</p></div>
  <div class="bar"><i style="width:${done/total*100}%"></i></div><div class="legend">mám ${done} z ${total}</div>
  ${DATA.day.map((b,i)=>`<details class="block" data-day="${b.key}" ${dayOpen===b.key?"open":""}><summary><b>${i+1}. ${b.name}</b><span class="legend">${dayDone(b)}/${b.items.length} · asi ${b.min} min</span></summary>
    <div class="how"><p><strong>Slova:</strong> ${b.words}</p><p><strong>Nástroj:</strong> ${b.tool}</p></div>${dayOpen===b.key?b.items.map(x=>{const p=PI[x.id]; return `<div class="ex ${S.day[x.id]?"done":""}"><div class="exh"><b>${x.id}${x.hard?" ★":""}</b><button class="chip" data-have="${x.id}" aria-pressed="${!!S.day[x.id]}">${S.day[x.id]?"✓ mám":"mám"}</button></div>
      ${md(p.z)}<div class="row">${refBtns(p.u)}</div><details><summary>Klíč</summary><p><strong>${inline(x.k)}</strong></p><details data-full="${x.id}"><summary>Celé řešení</summary>${p.s.map(md).join("")}</details></details></div>`;}).join(""):""}</details>`).join("")}`);
  main.querySelectorAll("details.block").forEach(d=>d.querySelector("summary").addEventListener("click",e=>{ e.preventDefault(); const k=d.dataset.day; dayOpen=dayOpen===k?null:k; render(); const n=main.querySelector(`[data-day="${k}"]`); n&&n.scrollIntoView({block:"start"}); }));
}
function dayClick(b){
  if(b.dataset.have){ const id=b.dataset.have; S.day[id]?delete S.day[id]:S.day[id]=1; save();
    const card=b.closest(".ex"); card.classList.toggle("done",!!S.day[id]); b.textContent=S.day[id]?"✓ mám":"mám"; b.setAttribute("aria-pressed",!!S.day[id]); return true; }
  return false;
}
