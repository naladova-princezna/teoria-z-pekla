/* Úrovně: každá lekce je hra. Úkoly na grafu, skládání důkazu, závěrečná otázka. */

/* ---------- grafové nástroje ---------- */
const H=(()=>{
  const nbr=(g,v,dv,de)=>g.E.flatMap((e,k)=>de&&de.has(k)?[]:e[0]===v?[e[1]]:e[1]===v?[e[0]]:[]).filter(w=>!dv||!dv.has(w));
  const deg=g=>Array.from({length:g.n},(_,v)=>nbr(g,v).length);
  const adj=(g,a,b)=>g.E.some(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a));
  const compList=(g,dv=[],de=[])=>{ const D=new Set(dv), X=new Set(de), seen=new Set(D), out=[];
    for(let s=0;s<g.n;s++){ if(seen.has(s)) continue; const c=[s], st=[s]; seen.add(s);
      while(st.length){ for(const w of nbr(g,st.pop(),D,X)) if(!seen.has(w)){ seen.add(w); c.push(w); st.push(w); } } out.push(c); }
    return out; };
  const comps=(g,dv,de)=>compList(g,dv,de).length;
  const conn=g=>comps(g)<=1;
  const isTree=g=>conn(g)&&g.E.length===g.n-1;
  const combos=(a,k)=>k===0?[[]]:a.length<k?[]:[...combos(a.slice(1),k-1).map(c=>[a[0],...c]),...combos(a.slice(1),k)];
  const range=n=>[...Array(n).keys()];
  const colorable=(g,k)=>{ const c=[]; const go=v=>{ if(v===g.n) return true; for(let x=0;x<k;x++){ if(nbr(g,v).some(w=>c[w]===x)) continue; c[v]=x; if(go(v+1)) return true; c[v]=undefined; } return false; }; return go(0); };
  const chi=g=>{ let k=1; while(!colorable(g,k)) k++; return k; };
  const chiE=g=>chi({n:g.E.length,E:combos(range(g.E.length),2).filter(([i,j])=>g.E[i].some(x=>g.E[j].includes(x)))});
  const bip=g=>colorable(g,2);
  const omega=g=>{ for(let k=g.n;k>0;k--) if(combos(range(g.n),k).some(c=>combos(c,2).every(([a,b])=>adj(g,a,b)))) return k; return 0; };
  const isMatching=(g,S)=>new Set(S.flatMap(k=>g.E[k])).size===2*S.length;
  const matching=g=>{ for(let k=Math.floor(g.n/2);k>0;k--) if(combos(range(g.E.length),k).some(S=>isMatching(g,S))) return k; return 0; };
  const bridges=g=>range(g.E.length).filter(k=>comps(g,[],[k])>comps(g));
  const cuts=g=>range(g.n).filter(v=>comps(g,[v])>comps(g));
  const kappa=g=>{ for(let k=0;k<g.n-1;k++) if(combos(range(g.n),k).some(S=>comps(g,S)>1)) return k; return g.n-1; };
  const lambda=g=>{ for(let k=0;k<=g.E.length;k++) if(combos(range(g.E.length),k).some(S=>comps(g,[],S)>1)) return k; return 0; };
  const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
  const iso=(g,h)=>g.n===h.n&&g.E.length===h.E.length&&perms(range(g.n)).some(p=>g.E.every(([a,b])=>adj(h,p[a],p[b])));
  const same=(g,E)=>g.E.length===E.length&&E.every(([a,b])=>adj(g,a,b));
  const set=(S,T)=>S.length===T.length&&T.every(x=>S.includes(x));
  /* S jsou indexy hran: cesta z s do t */
  const sub=(g,S)=>({n:g.n,E:S.map(k=>g.E[k])});
  const isPath=(g,S,s,t)=>{ const x=sub(g,S), d=deg(x), used=range(g.n).filter(v=>d[v]); return S.length>0&&d[s]===1&&d[t]===1&&used.every(v=>v===s||v===t||d[v]===2)&&used.length===S.length+1; };
  const isCycle=(g,S)=>{ const x=sub(g,S), d=deg(x), used=range(g.n).filter(v=>d[v]); return S.length>2&&used.every(v=>d[v]===2)&&used.length===S.length&&compList(x).filter(c=>c.length>1).length===1; };
  const ends=(g,S)=>{ const d=deg(sub(g,S)); return range(g.n).filter(v=>d[v]===1); };
  const dist=(g,s,t)=>{ let front=[s], seen=new Set([s]), d=0; while(front.length){ if(front.includes(t)) return d; d++; front=front.flatMap(v=>nbr(g,v)).filter(w=>!seen.has(w)&&seen.add(w)); } return Infinity; };
  const N=(g,S)=>[...new Set(S.flatMap(v=>nbr(g,v)))];
  const graphic=s=>{ s=[...s].sort((a,b)=>b-a); while(s.length&&s[0]>0){ const d=s.shift(); if(d>s.length) return false; for(let i=0;i<d;i++){ if(--s[i]<0) return false; } s.sort((a,b)=>b-a); } return true; };
  const ore=g=>{ const d=deg(g); return combos(range(g.n),2).every(([a,b])=>adj(g,a,b)||d[a]+d[b]>=g.n); };
  return {nbr,deg,adj,comps,compList,conn,isTree,chi,chiE,bip,omega,isMatching,matching,bridges,cuts,kappa,lambda,iso,same,set,isPath,isCycle,ends,dist,N,graphic,ore,range,combos,sub};
})();

/* ---------- tvary ---------- */
const ring=(n,r=40,cx=50,cy=50)=>H.range(n).map(i=>[Math.round(cx+r*Math.cos((i/n)*2*Math.PI-Math.PI/2)),Math.round(cy+r*Math.sin((i/n)*2*Math.PI-Math.PI/2))]);
const cyc=n=>H.range(n).map(i=>[i,(i+1)%n]);
const full=n=>H.combos(H.range(n),2);
const bipE=(a,b)=>H.range(a).flatMap(i=>H.range(b).map(j=>[i,a+j]));
const sides=(a,b)=>[...H.range(a).map(i=>[18,10+80*(i+.5)/a]),...H.range(b).map(j=>[82,10+80*(j+.5)/b])];
const cubeV=[[10,10],[90,10],[32,32],[68,32],[10,90],[90,90],[32,68],[68,68]];
const cubeE=H.range(8).flatMap(i=>[1,2,4].filter(b=>!(i&b)).map(b=>[i,i|b]));
const G=(n,E)=>({n,E});

/* ---------- úkoly ----------
   build: stav hrany (ok(g)); pickv / picke: vyber (ok(S,g)); color / colore: obarvi k barvami;
   judge: ťukni na vyhovující; lists: barvy ze seznamů; greedy / peel: pořadí vrcholů;
   cross: táhni vrcholy; game: hra z karty Hry. sol je řešení. */
const LEVELS={
"0.1":{tasks:[
  {kind:"build",q:"Postav graf, ve kterém mají vrcholy stupně 3, 2, 2, 2, 1.",v:ring(5),ok:g=>H.set([...H.deg(g)].sort().map((d,i)=>i+":"+d),["0:1","1:2","2:2","3:2","4:3"]),sol:[[0,1],[0,2],[0,3],[1,2],[3,4]],why:"Součet stupňů je 10, hran je 5. Vždycky 2|E|."},
  {kind:"build",q:"Teď postav graf na 5 vrcholech, kde má každý stupeň 3.",v:ring(5),ok:g=>H.deg(g).every(d=>d===3),impossible:true,why:"Součet by byl 15, ale musí být sudý. Vrcholů lichého stupně je vždy sudý počet."}],
 goal:"Princip sudosti: součet stupňů je 2|E|, lichých vrcholů je sudý počet.",
 proof:["Sečtu stupně všech vrcholů.","Každá hrana uv se v součtu objeví dvakrát: u vrcholu u a u vrcholu v.","Součet stupňů je proto 2|E|, tedy sudé číslo.","Vrcholy sudého stupně dávají dohromady sudý součet.","Zbývá sudý součet lichých stupňů, takže lichých vrcholů je sudý počet."]},
"0.2":{tasks:[
  {kind:"picke",q:"Trik „vezmi nejdelší“: vyber hrany nejdelší cesty v tomhle stromu.",v:[[10,50],[30,50],[50,50],[70,50],[90,30],[30,20],[50,80],[62,95]],e:[[0,1],[1,2],[2,3],[3,4],[1,5],[2,6],[6,7]],ok:(S,g)=>H.set(S,[0,1,2,3])||H.set(S,[0,1,5,6])||H.set(S,[3,2,5,6]),sol:[0,1,2,3],why:"Konce nejdelší cesty nejdou prodloužit, proto jsou to v každém stromu listy."},
  {kind:"build",q:"Postav graf na 4 vrcholech, kde mají všechny vrcholy různý stupeň.",v:ring(4),ok:g=>new Set(H.deg(g)).size===4,impossible:true,why:"Dirichletův princip: stupně 0 a n−1 nemůžou být v jednom grafu zároveň."}],
 goal:"V každém grafu s aspoň dvěma vrcholy mají dva vrcholy stejný stupeň.",
 proof:["Pro spor nechť má graf s n vrcholy všechny stupně různé.","Stupně leží v {0, …, n−1}. To je n hodnot, takže se objeví každá.","Existuje tedy vrchol stupně 0 i vrchol stupně n−1.","Vrchol stupně n−1 sousedí se všemi, i s tím stupně 0.","To je spor, takže dva vrcholy mají stejný stupeň."]},
"1.1":{tasks:[
  {kind:"build",q:"Postav K₂,₃: úplný bipartitní graf s partiemi o 2 a 3 vrcholech.",v:sides(2,3),ok:g=>H.iso(g,G(5,bipE(2,3))),sol:bipE(2,3),why:"Každý z jedné party se spojí s každým z druhé: m·n hran."},
  {kind:"build",q:"Krychle Q₃: spoj vrcholy, jejichž kódy se liší právě v jednom bitu.",v:cubeV,names:["000","001","010","011","100","101","110","111"],ok:g=>H.same(g,cubeE),sol:cubeE,why:"Q₃ má 8 vrcholů stupně 3, tedy 12 hran."},
  {kind:"build",q:"Postav úplný graf K₅ a sleduj, kolik hran to stojí.",v:ring(5),ok:g=>g.E.length===10,sol:full(5),why:"K_n má n(n−1)/2 hran."}],
 goal:"Úplný graf K_n má n(n−1)/2 hran.",
 proof:["Vezmu úplný graf K_n.","Každý vrchol sousedí se všemi ostatními, jeho stupeň je n−1.","Součet stupňů je n(n−1).","Podle principu sudosti je 2m = n(n−1).","Tedy m = n(n−1)/2."]},
"1.2":{tasks:[
  {kind:"build",q:"Postav doplněk čárkovaného grafu.",v:ring(5),ref:[[0,1],[1,2],[2,3],[3,0],[0,4]],ok:g=>H.same(g,[[0,2],[1,3],[1,4],[2,4],[3,4]]),sol:[[0,2],[1,3],[1,4],[2,4],[3,4]],why:"Doplněk má hrany přesně tam, kde je původní graf nemá."},
  {kind:"judge",q:"Které grafy jsou izomorfní s kružnicí C₅?",items:[{v:ring(5),e:[[0,2],[2,4],[4,1],[1,3],[3,0]]},{v:ring(5),e:[[0,1],[1,2],[2,3],[3,0],[0,4]]},{v:ring(5),e:[[0,1],[1,2],[2,0],[3,4]]},{v:[[20,20],[80,20],[50,68],[20,80],[80,80]],e:[[0,4],[4,1],[1,3],[3,2],[2,0]]}],test:g=>H.iso(g,G(5,cyc(5))),why:"Nezáleží na kreslení, jen na sousednosti. Stupně musí sedět, ale samy nestačí."},
  {kind:"pickv",q:"Vyber vrcholy, které tvoří indukovanou kružnici C₄.",v:[[20,20],[55,20],[55,60],[20,60],[85,40],[40,90]],e:[[0,1],[1,2],[2,3],[3,0],[1,4],[0,2],[3,5],[2,5],[4,5]],ok:(S,g)=>{ const E=g.E.filter(([a,b])=>S.includes(a)&&S.includes(b)); return S.length===4&&E.length===4&&S.every(v=>E.filter(e=>e.includes(v)).length===2); },sol:[1,2,5,4],why:"Indukovaný podgraf bere všechny hrany mezi vybranými vrcholy, úhlopříčku nejde vynechat."}],
 goal:"Není-li G souvislý, je jeho doplněk souvislý.",
 proof:["Nechť G není souvislý a u, v jsou libovolné vrcholy.","Leží-li v různých komponentách G, sousedí v doplňku.","Leží-li ve stejné komponentě, vezmu vrchol w z jiné komponenty.","V doplňku jsou pak hrany uw i wv.","Mezi u a v tedy v doplňku vede cesta délky nejvýše 2."]},
"1.3":{tasks:[
  {kind:"build",q:"Malý obrázek je graf G. Postav jeho hranový graf L(G): vrcholy jsou hrany G.",v:ring(4),names:["a","b","c","d"],fig:{v:[[20,20],[20,80],[50,50],[90,50]],e:[[0,1],[1,2],[2,0],[2,3]],en:["a","b","c","d"]},ok:g=>H.same(g,[[0,1],[1,2],[0,2],[1,3],[2,3]]),sol:[[0,1],[1,2],[0,2],[1,3],[2,3]],why:"Dva vrcholy L(G) sousedí, když mají hrany v G společný vrchol."},
  {kind:"build",q:"Postav kartézský součin C₃ □ K₂.",v:[[50,8],[90,80],[10,80],[50,32],[70,66],[30,66]],names:["a1","b1","c1","a2","b2","c2"],ok:g=>H.same(g,[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]]),sol:[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]],why:"Dvě kopie trojúhelníku a hrany mezi stejnojmennými vrcholy."}],
 goal:"Počet hran hranového grafu je součet (deg v nad 2) přes všechny vrcholy.",
 proof:["Vrcholy L(G) jsou hrany grafu G.","V L(G) sousedí, když mají v G společný vrchol.","U vrcholu v vznikne takových dvojic (deg v nad 2).","V jednoduchém grafu mají dvě hrany nejvýš jeden společný vrchol, nic nepočítám dvakrát.","Sečtu přes všechny vrcholy."]},
"1.4":{tasks:[
  {kind:"picke",q:"Vyber hrany nejkratší cesty z A do B.",v:[[8,50],[30,20],[50,20],[72,20],[92,50],[35,75],[65,75]],names:["A","","","","B","",""],e:[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,4],[1,5],[3,6]],ok:(S,g)=>H.isPath(g,S,0,4)&&S.length===H.dist(g,0,4),sol:[4,5,6],why:"Vzdálenost d(A,B) je délka nejkratší cesty."},
  {kind:"build",q:"Přidej co nejméně hran, aby byl graf souvislý.",v:[[15,20],[35,35],[15,50],[75,20],[88,45],[50,82]],fix:[[0,1],[1,2],[3,4]],ok:g=>H.conn(g)&&g.E.length===5,sol:[[1,3],[2,5]],why:"Tři komponenty potřebují přesně dvě spojky."},
  {kind:"build",q:"Na 5 vrcholech postav nesouvislý graf s co nejvíce hranami.",v:ring(5),ok:g=>!H.conn(g)&&g.E.length===6,sol:full(4),why:"K₄ a izolovaný vrchol. Jakákoli další hrana graf spojí."}],
 goal:"Vede-li z u do v sled, vede tam i cesta.",
 proof:["Vezmu nejkratší sled z u do v.","Pro spor se v něm nějaký vrchol x opakuje.","Úsek mezi oběma výskyty x vystřihnu.","Zbude pořád sled z u do v, ale kratší.","To je spor, takže nejkratší sled je cesta."]},
"1.5":{tasks:[
  {kind:"color",k:2,q:"Rozděl vrcholy do dvou týmů tak, aby každá hrana vedla mezi týmy.",v:ring(8),e:[[0,3],[3,6],[6,1],[1,4],[4,7],[7,2],[2,5],[5,0],[0,7]],sol:[1,2,1,2,1,2,1,2],why:"Graf je bipartitní, i když vypadá zamotaně."},
  {kind:"picke",q:"Tenhle graf na dva týmy rozdělit nejde. Vyber viníka: lichou kružnici.",v:[[15,20],[50,12],[85,20],[85,70],[50,85],[15,70]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4],[1,3]],ok:(S,g)=>H.isCycle(g,S)&&S.length%2===1,sol:[1,2,7],why:"Graf je bipartitní, právě když nemá lichou kružnici."},
  {kind:"picke",q:"Smaž co nejméně hran, aby byl K₄ bipartitní.",v:ring(4),e:full(4),ok:(S,g)=>S.length===2&&H.bip(G(g.n,g.E.filter((_,k)=>!S.includes(k)))),sol:[0,5],why:"Zbude C₄. Z K₄ musí pryč hrana z každého trojúhelníku."}],
 goal:"Souvislý graf bez lichých kružnic je bipartitní.",
 proof:["Zvolím vrchol u a obarvím vrcholy podle parity vzdálenosti od u.","Pro spor mají oba konce hrany xy stejnou barvu.","Nejkratší cesty u→x a u→y pak mají délky stejné parity.","Od jejich posledního společného vrcholu tvoří s hranou xy lichou kružnici.","To je spor, takže obarvení je správné."]},
"1.6":{tasks:[
  {kind:"build",q:"Postav graf se stupni 4, 3, 3, 2, 2, 2. Napřed uspokoj ten největší.",v:ring(6),ok:g=>[...H.deg(g)].sort().join("")==="222334",sol:[[0,1],[0,2],[0,3],[0,4],[1,2],[1,5],[2,5],[3,4]],why:"Přesně tak postupuje Havel–Hakimi: vezme největší stupeň a spojí ho s dalšími největšími."},
  {kind:"judge",q:"Které posloupnosti jsou grafové?",items:[{t:"3, 3, 3, 1",s:[3,3,3,1]},{t:"2, 2, 2, 2, 2",s:[2,2,2,2,2]},{t:"4, 4, 4, 1, 1",s:[4,4,4,1,1]},{t:"3, 2, 2, 2, 1",s:[3,2,2,2,1]}],test:x=>H.graphic(x.s),why:"Sudý součet je nutný, ale nestačí."}],
 goal:"Zahraj Havel–Hakimi na posloupnosti (3,3,2,2,2).",
 proof:["(3,3,2,2,2) je seřazená sestupně.","Smažu 3 a od tří následujících odečtu 1: (2,1,1,2).","Seřadím: (2,2,1,1).","Smažu 2 a od dvou následujících odečtu 1: (1,0,1).","Seřadím (1,1,0), smažu 1 a zbude (0,0): posloupnost je grafová."]},
"2.1":{tasks:[
  {kind:"build",q:"Postav strom na 6 vrcholech s právě čtyřmi listy.",v:ring(6),ok:g=>H.isTree(g)&&H.deg(g).filter(d=>d===1).length===4,sol:[[0,1],[0,2],[0,3],[1,4],[1,5]],why:"Strom na n vrcholech má vždy n−1 hran."},
  {kind:"judge",q:"Které z grafů jsou stromy? Pozor na past.",items:[{v:ring(5),e:[[0,1],[0,2],[0,3],[0,4]]},{v:ring(5),e:[[0,1],[1,2],[2,0],[3,4]]},{v:ring(5),e:[[0,1],[1,2],[3,4]]},{v:ring(5),e:[[0,2],[2,4],[4,1],[1,3]]}],test:g=>H.isTree(g),why:"m = n−1 samo nestačí, chybí souvislost nebo acykličnost."}],
 goal:"Strom s aspoň dvěma vrcholy má aspoň dva listy.",
 proof:["Vezmu ve stromu nejdelší cestu a její konec x.","Na té cestě má x jediného souseda.","Druhý soused na cestě by uzavřel kružnici.","Soused mimo cestu by cestu prodloužil.","x je proto list a stejně tak druhý konec."]},
"2.2":{tasks:[
  {kind:"game",g:"tree",i:2},
  {kind:"picke",q:"Vyber nejlevnější kostru. Čísla jsou ceny hran.",v:[[10,50],[40,15],[40,85],[75,15],[75,85],[95,50]],e:[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5],[2,3]],w:[4,2,1,5,8,2,6,3,7],ok:(S,g,t)=>H.isTree(H.sub(g,S))&&S.reduce((a,k)=>a+t.w[k],0)===13,sol:[2,1,5,7,3],why:"Kruskal: ber nejlevnější hranu, která neuzavře kružnici."}],
 goal:"Kruskalův algoritmus najde minimální kostru.",
 proof:["T je kostra od Kruskala, T* minimální kostra s co nejdelším společným začátkem e₁, …, eᵢ₋₁.","Hrana eᵢ v T* chybí, takže T* + eᵢ obsahuje kružnici.","Na té kružnici leží hrana f, která není v T.","Kruskal mohl místo eᵢ vzít f, proto w(eᵢ) ≤ w(f).","T* + eᵢ − f není dražší a shoduje se s T déle. Spor."]},
"3.1":{tasks:[
  {kind:"game",g:"bridge",i:1},
  {kind:"pickv",q:"Vyber všechny artikulace.",v:[[10,25],[10,75],[32,50],[58,50],[78,25],[78,75],[95,50]],e:[[0,1],[1,2],[2,0],[2,3],[3,4],[3,5],[4,6],[5,6]],ok:(S,g)=>H.set(S,H.cuts(g)),sol:[2,3],why:"Artikulace je vrchol, po jehož smazání přibude komponent."},
  {kind:"build",q:"Na 5 vrcholech postav souvislý graf s kružnicí a právě dvěma mosty.",v:ring(5),ok:g=>H.conn(g)&&g.E.length>=5&&H.bridges(g).length===2,sol:[[0,1],[1,2],[2,0],[0,3],[1,4]],why:"Most je přesně hrana, která neleží na žádné kružnici."}],
 goal:"Hrana je most, právě když neleží na kružnici.",
 proof:["Nechť e = uv leží na kružnici.","Zbytek kružnice je objížďka z u do v, takže e není most.","Obráceně nechť e není most.","Pak v G − e existuje cesta z u do v.","Ta spolu s e tvoří kružnici obsahující e."]},
"3.2":{tasks:[
  {kind:"pickv",q:"Sabotér: smaž co nejméně vrcholů, aby se síť rozpadla.",v:[[10,30],[10,70],[35,50],[65,50],[90,30],[90,70]],e:[[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5],[0,3],[2,5]],ok:(S,g)=>S.length===H.kappa(g)&&H.comps(g,S)>1,sol:[2,3],why:"To je vrcholová souvislost κ."},
  {kind:"picke",q:"Teď totéž s kabely: přestřihni co nejméně hran.",v:[[10,30],[10,70],[35,50],[65,50],[90,30],[90,70]],e:[[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5],[0,3],[2,5]],ok:(S,g)=>S.length===H.lambda(g)&&H.comps(g,[],S)>1,sol:[0,2],why:"To je hranová souvislost κ′. Stačí odříznout vrchol nejmenšího stupně, proto κ′ ≤ δ."},
  {kind:"build",q:"Na 5 vrcholech postav graf s κ = 1 a κ′ = 2.",v:[[15,20],[15,80],[50,50],[85,20],[85,80]],ok:g=>H.kappa(g)===1&&H.lambda(g)===2,sol:[[0,1],[1,2],[2,0],[2,3],[3,4],[4,2]],why:"Motýlek: jeden vrchol ho rozdělí, ale na hrany potřebuješ dva střihy."}],
 goal:"Vrcholová souvislost je nejvýše hranová: κ ≤ κ′.",
 proof:["F je nejmenší hranový řez mezi částmi S a T.","Sousedí-li každý z S s každým z T, je |F| = |S||T| ≥ n−1 ≥ κ.","Jinak zvolím nesousední x ∈ S a y ∈ T.","Z každé hrany F vezmu jeden konec: ten v S, pokud to není x, jinak ten v T.","Po smazání nejvýše |F| vybraných vrcholů se x a y rozdělí, takže κ ≤ |F|."]},
"3.3":{tasks:[
  {kind:"build",q:"Postav 2-souvislou síť na 6 vrcholech s co nejméně kabely.",v:ring(6),ok:g=>H.kappa(g)>=2&&g.E.length===6,sol:cyc(6),why:"Kružnice: po výpadku kteréhokoli vrcholu zůstane zbytek spojený."},
  {kind:"picke",q:"Vyber dvě cesty z A do B, které nemají společný žádný vnitřní vrchol.",v:[[8,50],[35,18],[65,18],[92,50],[50,50],[35,82],[65,82]],names:["A","","","B","","",""],e:[[0,1],[1,2],[2,3],[0,4],[4,3],[0,5],[5,6],[6,3],[1,4],[4,6]],ok:(S,g)=>H.isCycle(g,S)&&[0,3].every(v=>S.some(k=>g.E[k].includes(v))),sol:[0,1,2,5,6,7],why:"Menger: kolik je disjunktních cest, tolik vrcholů musíš aspoň smazat."},
  {kind:"pickv",q:"Teď druhá strana Mengera: odděl A od B co nejméně vrcholy (ne A ani B).",v:[[8,50],[32,20],[32,80],[55,50],[70,20],[70,80],[92,50]],names:["A","","","","","","B"],e:[[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[4,6],[5,6],[1,4],[2,5]],ok:(S,g)=>S.length===2&&!S.includes(0)&&!S.includes(6)&&!H.compList(g,S).some(c=>c.includes(0)&&c.includes(6)),sol:[1,2],why:"Nejmenší oddělující množina má tolik vrcholů, kolik je nejvíc disjunktních cest."}],
 goal:"Leží-li každé dva vrcholy na společné kružnici, je graf 2-souvislý.",
 proof:["Každé dva vrcholy grafu leží na společné kružnici.","Smažu libovolný vrchol x a vezmu dva zbylé u, v.","Po kružnici mezi nimi vedou dvě cesty bez společných vnitřních vrcholů.","x přeruší nejvýše jednu z nich.","Druhá zůstane, takže G − x je souvislý."]},
"4.1":{tasks:[
  {kind:"game",g:"euler",i:0},{kind:"game",g:"euler",i:2},
  {kind:"build",q:"Dokresli hrany tak, aby šel celý obrázek projet uzavřeným tahem.",v:ring(5),fix:full(4),ok:g=>H.conn(g)&&H.deg(g).every(d=>d%2===0),sol:[[0,4],[1,4],[2,4],[3,4]],why:"Eulerovský graf: souvislý a všechny stupně sudé."}],
 goal:"Souvislý graf se sudými stupni je eulerovský.",
 proof:["Vezmu nejdelší tah v grafu.","Je uzavřený: jinak by v koncovém vrcholu zbyla nepoužitá hrana.","Kdyby nějaká hrana chyběla, ze souvislosti najdu nepoužitou hranu u vrcholu tahu.","Uzavřený tah začnu v tomto vrcholu a hranu přidám.","Vznikne delší tah, spor."]},
"4.2":{tasks:[
  {kind:"game",g:"ham",i:1},
  {kind:"pickv",q:"Dokaž, že okružní jízda nejde: smaž pár vrcholů tak, aby zbylo víc kusů, než jsi smazala.",v:sides(2,4),e:bipE(2,4),ok:(S,g)=>S.length>0&&H.comps(g,S)>S.length,sol:[0,1],why:"V hamiltonovském grafu platí k(G−S) ≤ |S|. Porušení je hotový důkaz."}],
 goal:"Hamiltonovský graf splňuje k(G−S) ≤ |S|.",
 proof:["Nechť C je hamiltonovská kružnice grafu G.","Smažu z ní vrcholy množiny S.","Kružnice se rozpadne nejvýše na |S| oblouků.","Ostatní hrany grafu G můžou komponenty jen spojovat.","Proto k(G−S) ≤ |S|."]},
"4.3":{tasks:[
  {kind:"build",q:"Udělej uzávěr: spojuj nesousední vrcholy se součtem stupňů aspoň 5, dokud to jde.",v:ring(5),fix:[[0,1],[1,2],[2,3],[3,4],[4,0],[0,2],[1,3]],ok:g=>g.E.length===10,sol:[[0,3],[1,4],[2,4]],why:"Uzávěr je K₅, takže už původní graf je hamiltonovský."},
  {kind:"build",q:"Dirac: na 6 vrcholech dej každému stupeň aspoň 3, hran co nejméně.",v:ring(6),ok:g=>g.E.length===9&&H.deg(g).every(d=>d>=3),sol:bipE(3,3),why:"δ ≥ n/2 zaručí hamiltonovskou kružnici."},
  {kind:"judge",q:"Které grafy splňují Oreho podmínku?",items:[{v:ring(5),e:cyc(5)},{v:ring(4),e:cyc(4)},{v:ring(5),e:bipE(2,3)},{v:ring(6),e:bipE(3,3)}],test:g=>H.ore(g),why:"Ore: každé dva nesousední mají součet stupňů aspoň n. C₅ ji nesplňuje, a přesto je hamiltonovská."}],
 goal:"Je-li deg u + deg v ≥ n a G+uv hamiltonovský, je hamiltonovský i G.",
 proof:["uv ∉ E, deg u + deg v ≥ n a G + uv má hamiltonovskou kružnici přes uv.","Bez hrany uv z ní zbude cesta u = v₁, …, vₙ = v.","A = {i : u sousedí s vᵢ₊₁} a B = {i : vᵢ sousedí s v} leží v {1, …, n−1}.","|A| + |B| ≥ n, takže mají společný prvek i.","v₁…vᵢ vₙ vₙ₋₁…vᵢ₊₁ v₁ je hamiltonovská kružnice v G."]},
"5.1":{tasks:[
  {kind:"game",g:"match",i:2},
  {kind:"picke",q:"Zelené hrany jsou párování M. Vyber M-rozšiřující cestu.",v:[[8,70],[25,30],[42,70],[58,30],[75,70],[92,30]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[0,2]],green:[1,3],ok:(S,g,t)=>{ const e=H.ends(g,S); if(e.length!==2||!H.isPath(g,S,e[0],e[1])) return false; const cov=t.green.flatMap(k=>g.E[k]); if(e.some(v=>cov.includes(v))) return false; return S.every(k=>S.every(j=>j===k||!g.E[j].some(x=>g.E[k].includes(x))||t.green.includes(j)!==t.green.includes(k))); },sol:[0,1,2,3,4],why:"Prohoď na ní hrany a máš o pár víc."},
  {kind:"picke",q:"Najdi past: párování, ke kterému nejde nic přidat, a přesto není největší.",v:[[8,50],[36,50],[64,50],[92,50],[36,15],[64,85]],e:[[0,1],[1,2],[2,3],[1,4],[2,5]],ok:(S,g)=>H.isMatching(g,S)&&S.length<H.matching(g)&&g.E.every(e=>e.some(x=>S.some(k=>g.E[k].includes(x)))),sol:[1],why:"Maximální na inkluzi není totéž co nejpočetnější."}],
 goal:"Bergeova věta: bez M-rozšiřující cesty je M největší.",
 proof:["Pro spor existuje větší párování M* než M.","V symetrickém rozdílu M △ M* má každý vrchol stupeň nejvýše 2.","Jeho komponenty jsou cesty a sudé kružnice se střídajícími se hranami.","Na kružnicích je hran z obou párování stejně.","Některá cesta má tedy víc hran z M*, a ta je M-rozšiřující. Spor."]},
"5.2":{tasks:[
  {kind:"pickv",q:"Vlevo jsou lidé, vpravo místa, o která stojí. Najdi skupinu lidí, na kterou míst nezbude.",v:sides(4,4),names:["A","B","C","D","1","2","3","4"],e:[[0,4],[0,5],[1,4],[1,5],[2,4],[2,5],[3,5],[3,6],[3,7]],ok:(S,g)=>S.length>0&&S.every(v=>v<4)&&H.N(g,S).length<S.length,sol:[0,1,2],why:"Hallova podmínka |N(S)| ≥ |S| je porušená, párování celé levé strany neexistuje."},
  {kind:"picke",q:"Tady to jde. Dej každému vlevo jeho místo.",v:sides(4,4),names:["A","B","C","D","1","2","3","4"],e:[[0,4],[0,5],[1,4],[2,5],[2,6],[3,6],[3,7]],ok:(S,g)=>S.length===4&&H.isMatching(g,S),sol:[1,2,4,6],why:"Když Hall platí, levá partie se spáruje celá."}],
 goal:"k-regulární bipartitní graf (k ≥ 1) má perfektní párování.",
 proof:["G je k-regulární bipartitní a S je část levé partie.","Z S vede přesně k|S| hran.","Všechny končí v N(S).","N(S) jich pojme nejvýše k|N(S)|.","Proto |S| ≤ |N(S)|, Hall platí a partie jsou stejně velké: párování je perfektní."]},
"5.3":{tasks:[
  {kind:"pickv",q:"Dokaž, že tady párování všech nejde: smaž S tak, aby zbylo víc lichých kusů než |S|.",v:[[50,48],[50,28],[32,6],[68,6],[28,66],[6,72],[20,92],[82,72]],e:[[0,1],[1,2],[2,3],[3,1],[0,4],[4,5],[5,6],[6,4],[0,7]],ok:(S,g)=>H.compList(g,S).filter(c=>c.length%2).length>S.length,sol:[0],why:"Tutte: perfektní párování existuje, právě když nikdy nevznikne víc lichých komponent než |S|."},
  {kind:"judge",q:"Které grafy mají perfektní párování?",items:[{v:ring(4),e:[[0,1],[0,2],[0,3]]},{v:ring(6),e:cyc(6)},{v:ring(6),e:[[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,3]]},{v:ring(6),e:[[0,1],[0,2],[0,3],[1,4],[1,5]]}],test:g=>H.matching(g)*2===g.n,why:"Sudý počet vrcholů je nutný, ale nestačí."}],
 goal:"Má-li G perfektní párování, má G−S nejvýše |S| lichých komponent.",
 proof:["G má perfektní párování a S je libovolná množina vrcholů.","Lichá komponenta G − S se nespáruje celá sama v sobě.","Aspoň jeden její vrchol má proto partnera v S.","Různé komponenty potřebují různé partnery v S.","Lichých komponent je tedy nejvýše |S|."]},
"6.1":{tasks:[
  {kind:"game",g:"color",i:2},
  {kind:"build",q:"Na 5 vrcholech postav graf bez trojúhelníku, na který nestačí 2 barvy.",v:ring(5),ok:g=>H.omega(g)===2&&H.chi(g)===3,sol:cyc(5),why:"C₅: χ = 3, ale klika jen 2. Odhad χ ≥ ω nemusí být těsný."},
  {kind:"build",q:"Na 6 vrcholech postav graf obarvitelný 3 barvami s co nejvíce hranami.",v:ring(6),ok:g=>H.chi(g)===3&&g.E.length===12,sol:full(6).filter(([a,b])=>a%3!==b%3),why:"Tři barevné třídy po dvou a mezi nimi všechno."}],
 goal:"Graf s chromatickým číslem χ má aspoň (χ nad 2) hran.",
 proof:["Vezmu optimální obarvení s χ barvami.","Kdyby mezi dvěma barevnými třídami nevedla žádná hrana, šly by sloučit.","To by dalo obarvení s χ−1 barvami, spor.","Mezi každými dvěma třídami tedy vede aspoň jedna hrana.","Dvojic tříd je (χ nad 2), takže m ≥ (χ nad 2)."]},
"6.2":{tasks:[
  {kind:"greedy",q:"Zlobivé pořadí: klepej vrcholy tak, aby hladové barvení potřebovalo 3 barvy, přestože stačí 2.",v:[[10,60],[37,35],[63,60],[90,35]],e:[[0,1],[1,2],[2,3]],ok:c=>Math.max(...c)>=3,sol:[0,3,1,2],why:"Hladové barvení závisí na pořadí."},
  {kind:"greedy",q:"A teď chytré pořadí: ať vystačí se 2 barvami.",v:[[10,60],[37,35],[63,60],[90,35]],e:[[0,1],[1,2],[2,3]],ok:c=>Math.max(...c)<=2,sol:[0,1,2,3],why:"Vždycky existuje pořadí, ve kterém hladové barvení použije přesně χ barev."},
  {kind:"peel",q:"Loupej graf: vždy odeber vrchol, který má v tom, co zbylo, nejmenší stupeň.",v:[[20,20],[55,20],[55,55],[20,55],[80,38],[95,75]],e:[[0,1],[1,2],[2,3],[3,0],[0,2],[1,4],[2,4],[4,5]],sol:[5,3,0,1,2,4],why:"Barvením pozpátku stačí degenerace + 1 barev."}],
 goal:"Stačí max δ(H) + 1 barev, kde H probíhá podgrafy.",
 proof:["Opakovaně odeberu vrchol nejmenšího stupně a zapíšu si ho.","Vrcholy pak barvím v opačném pořadí.","Každý má v tu chvíli obarvené jen sousedy, kteří v grafu byli při jeho odebrání.","Těch je nejvýše max δ(H) přes podgrafy H.","Stačí tedy max δ(H) + 1 barev."]},
"6.3":{tasks:[
  {kind:"colore",k:3,q:"Rozvrh: obarvi hrany 3 barvami, aby se u žádného vrcholu neopakovala.",v:[[50,8],[90,82],[10,82],[50,55]],e:full(4),sol:[1,2,3,3,2,1],why:"χ′(K₄) = 3 = Δ, třída 1."},
  {kind:"colore",k:3,q:"Obarvi hrany pětiúhelníku. Kolik barev nejméně potřebuješ?",v:ring(5),e:cyc(5),sol:[1,2,1,2,3],why:"Lichá kružnice potřebuje Δ+1. Vizing: víc nikdy potřeba není."},
  {kind:"judge",q:"Kterým grafům stačí Δ barev na hrany?",items:[{v:ring(6),e:cyc(6)},{v:ring(5),e:cyc(5)},{v:ring(6),e:bipE(3,3)},{v:ring(3),e:cyc(3)}],test:g=>H.chiE(g)===Math.max(...H.deg(g)),why:"König: bipartitní grafy mají χ′ = Δ vždy."}],
 goal:"Königova věta: bipartitní graf má χ′ = Δ.",
 proof:["Bipartitní graf doplním na Δ-regulární bipartitní multigraf.","Regulární bipartitní multigraf má podle Halla perfektní párování.","Párování dostane jednu barvu a odeberu ho.","Zbytek je (Δ−1)-regulární, takže pokračuju stejně.","Po Δ krocích mám Δ barev a tím i obarvení původního grafu."]},
"6.4":{tasks:[
  {kind:"lists",q:"Každý vrchol smí jen barvy ze svého seznamu. Obarvi to.",v:ring(4),e:cyc(4),lists:[[1,2],[2,3],[3,4],[4,1]],sol:[2,3,4,1],why:"Tomu se říká seznamové barvení."},
  {kind:"lists",q:"Bipartitní graf, dvě barvy v každém seznamu. Obarvi ho.",v:sides(2,4),e:bipE(2,4),lists:[[1,2],[3,4],[1,3],[1,4],[2,3],[2,4]],impossible:true,why:"K₂,₄ má χ = 2, ale seznamové číslo 3."}],
 goal:"χ ≤ χ_ℓ ≤ Δ+1.",
 proof:["Dám-li všem vrcholům stejný seznam, je seznamové barvení obyčejné barvení.","Odtud χ ≤ χ_ℓ.","Teď má každý vrchol seznam Δ+1 barev a barvím hladově.","Sousedé zablokují nejvýše Δ barev ze seznamu.","Jedna vždycky zbude, takže χ_ℓ ≤ Δ+1."]},
"7.1":{tasks:[
  {kind:"game",g:"untangle",i:2},
  {kind:"build",q:"Na 5 vrcholech postav souvislý rovinný graf, který bude mít 4 stěny (i s vnější).",v:ring(5),ok:g=>H.conn(g)&&g.E.length===7,sol:[...cyc(5),[0,2],[0,3]],why:"n − m + f = 2, tedy 5 − 7 + 4 = 2."}],
 goal:"Eulerův vzorec: n − m + f = 2.",
 proof:["Postupuju indukcí podle počtu hran souvislého rovinného grafu.","Je-li graf strom, je m = n−1, f = 1 a vzorec platí.","Jinak smažu hranu na kružnici, graf zůstane souvislý.","Ta oddělovala dvě různé stěny, takže m i f klesnou o 1.","Hodnota n − m + f se nezměnila a podle IP je 2."]},
"7.2":{tasks:[
  {kind:"build",q:"Na 5 vrcholech postav rovinný graf s co nejvíce hranami.",v:ring(5),ok:g=>g.E.length===9,sol:full(5).slice(0,9),why:"3n−6 = 9. Desátá hrana udělá K₅ a ta rovinná není."},
  {kind:"judge",q:"Které grafy jsou rovinné?",items:[{v:ring(4),e:full(4)},{v:ring(5),e:full(5)},{v:sides(3,3),e:bipE(3,3)},{v:ring(5),e:full(5).slice(1)}],ans:[true,false,false,true],why:"Zakázané jádro jsou K₅ a K₃,₃ (i podrozdělené)."}],
 goal:"Rovinný graf s n ≥ 3 má m ≤ 3n−6.",
 proof:["Vezmu souvislý rovinný graf s n ≥ 3.","Každou stěnu ohraničují aspoň 3 hrany.","Každá hrana leží nejvýše u dvou stěn, tedy 3f ≤ 2m.","Z Eulerova vzorce je f = 2 − n + m.","Dosazením 3(2 − n + m) ≤ 2m, tedy m ≤ 3n − 6."]},
"7.3":{tasks:[
  {kind:"build",q:"Postav 4-regulární graf na 6 vrcholech: je to osmistěn.",v:[[50,2],[98,90],[2,90],[50,72],[38,52],[62,52]],ok:g=>H.deg(g).every(d=>d===4),sol:full(6).filter(([a,b])=>!(a===0&&b===3)&&!(a===1&&b===4)&&!(a===2&&b===5)),why:"Platónských těles je právě pět, plyne to z Eulerova vzorce."},
  {kind:"color",k:4,q:"Mapa jako graf: sousední státy různou barvou.",v:[...ring(5,42),[50,50]],e:[...cyc(5),...H.range(5).map(i=>[i,5])],sol:[1,2,1,2,3,4],why:"Rovinné grafy zvládneš 4 barvami. Dokazovat budeš 5."}],
 goal:"Každý rovinný graf lze obarvit 5 barvami.",
 proof:["Vezmu vrchol v stupně nejvýše 5 a G − v obarvím 5 barvami (indukce).","Problém je jen, když má v pět sousedů v₁, …, v₅ pěti různých barev.","Prohodím barvy 1 a 3 v Kempeho řetězci z v₁.","Dojde-li řetězec do v₃, uzavírá s v křivku oddělující v₂ od v₄.","Pak prohodím barvy 2 a 4 od v₂ a pro v se uvolní barva."]},
"7.4":{tasks:[
  {kind:"cross",q:"Nakresli K₅ úsečkami tak, aby zbylo jediné křížení.",v:ring(5),e:full(5),target:1,sol:[[50,5],[5,92],[95,92],[38,55],[62,62]],why:"Průsečíkové číslo K₅ je 1."},
  {kind:"cross",q:"Teď K₆. Dostaň se na 3 křížení.",v:ring(6),e:full(6),target:3,sol:[[50,2],[2,95],[98,95],[49,54],[33,80],[68,80]],why:"Víc hran navíc nad rovinný graf znamená víc nutných křížení: ν ≥ m − (3n−6)."}],
 goal:"Dolní odhad křížení: ν ≥ m − (3n−6).",
 proof:["Rovinný graf na n vrcholech má nejvýše 3n−6 hran.","Vezmu nakreslení G s nejmenším počtem křížení.","Dokud se něco kříží, smažu jednu z křížících se hran.","Zbyde rovinný graf, smazala jsem tedy aspoň m − (3n−6) hran.","Každé smazání zrušilo aspoň jedno křížení, takže ν ≥ m − (3n−6)."]}
};

/* ---------- hraní úrovně ---------- */
let M=null;
const eq=(a,b)=>(a[0]===b[0]&&a[1]===b[1])||(a[0]===b[1]&&a[1]===b[0]);
function seeded(a,seed){ a=[...a]; let s=seed; for(let i=a.length-1;i>0;i--){ s=(s*9301+49297)%233280; const j=Math.floor(s/233280*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } if(a.every((x,i)=>x===i)) a.push(a.shift()); return a; }
const stepsOf=id=>[...LEVELS[id].tasks,{kind:"proof"},{kind:"quiz"}];
function startLevel(id){
  const l=LS.find(x=>x.id===id), steps=stepsOf(id);
  M={l,steps,i:S.at[id]<steps.length?S.at[id]:0};
  view="mission"; clearTimer(); enterStep(); render(); window.scrollTo(0,0);
}
function enterStep(){
  const t=M.steps[M.i];
  M.done=false; M.msg=""; M.fails=0;
  if(t.kind==="game"){ newGame(t.g,t.i); return; }
  M.edges=(t.fix||[]).map(e=>[...e]); M.sel=[]; M.col={}; M.from=null; M.order=[]; M.pos=(t.v||[]).map(p=>[...p]); M.ans=null;
  M.tiles=t.kind==="proof"?seeded(H.range(LEVELS[M.l.id].proof.length),M.l.id.charCodeAt(0)*31+M.l.id.charCodeAt(2)):[];
  M.placed=0; M.wrong=null;
}
function nextStep(){
  M.i++; if(M.i>=M.steps.length) return finishLevel();
  S.at[M.l.id]=M.i; save(); enterStep(); render(); window.scrollTo(0,0);
}
function finishLevel(){ S.l[M.l.id]=1; delete S.at[M.l.id]; S.v++; markDay(); save(); view="done"; render(); window.scrollTo(0,0); }

const task=()=>M.steps[M.i];
const curG=()=>{ const t=task(); return {n:t.v.length,E:t.kind==="build"?M.edges:t.e}; };
function greedyColors(){ const t=task(), c=Array(t.v.length).fill(0), g={n:t.v.length,E:t.e};
  M.order.forEach(v=>{ let k=1; const used=H.nbr(g,v).map(w=>c[w]); while(used.includes(k)) k++; c[v]=k; }); return c; }
function proper(g,col){ return g.E.every(([a,b])=>col[a]&&col[a]!==col[b]); }
function properE(g,col){ return g.E.every((e,i)=>col[i]&&g.E.every((f,j)=>i===j||col[i]!==col[j]||!e.some(x=>f.includes(x)))); }
function solved(){
  const t=task();
  if(t.impossible) return false;
  if(t.kind==="build") return t.ok(curG());
  if(t.kind==="pickv"||t.kind==="picke") return t.ok(M.sel,curG(),t);
  if(t.kind==="color") return proper(curG(),M.col);
  if(t.kind==="colore") return properE(curG(),M.col);
  if(t.kind==="lists") return proper(curG(),M.col);
  if(t.kind==="judge") return t.items.every((it,i)=>M.sel.includes(i)===(t.ans?t.ans[i]:t.test(it.e?{n:it.v.length,E:it.e}:it)));
  if(t.kind==="greedy") return M.order.length===t.v.length&&t.ok(greedyColors());
  if(t.kind==="peel") return M.order.length===t.v.length;
  if(t.kind==="cross") return crossOk();
  return false;
}
function solveTask(){ M.done=true; M.msg=""; render(); }
function check(){
  if(solved()) return solveTask();
  M.fails++; const t=task(), n=t.items.filter((_,i)=>M.sel.includes(i)!==truth(i)).length;
  M.msg=`Špatně zařazené: ${n}. Projdi každou možnost podle návodu nahoře.`; render();
}
function giveUp(){ const t=task(); if(t.impossible){ M.done=true; M.msg=""; return render(); }
  if(t.kind==="build") M.edges=[...(t.fix||[]),...t.sol.filter(e=>!(t.fix||[]).some(f=>eq(e,f)))];
  else if(t.kind==="pickv"||t.kind==="picke") M.sel=[...t.sol];
  else if(t.kind==="color"||t.kind==="colore"||t.kind==="lists") M.col=Object.assign({},t.sol);
  else if(t.kind==="judge") M.sel=H.range(t.items.length).filter(i=>{ const it=t.items[i]; return t.ans?t.ans[i]:t.test(it.e?{n:it.v.length,E:it.e}:it); });
  else if(t.kind==="greedy"||t.kind==="peel") M.order=[...t.sol];
  else if(t.kind==="cross") M.pos=t.sol.map(p=>[...p]);
  solveTask(); }
function toggle(a,x){ const i=a.indexOf(x); i<0?a.push(x):a.splice(i,1); }
function tapV(v){
  if(M.done) return; const t=task(); M.msg="";
  if(t.kind==="build"){
    if(M.from===null) M.from=v;
    else if(M.from===v) M.from=null;
    else { const e=[M.from,v], k=M.edges.findIndex(f=>eq(e,f));
      if(k<0) M.edges.push(e); else if((t.fix||[]).some(f=>eq(e,f))) M.msg="Tahle hrana je daná, smazat nejde."; else M.edges.splice(k,1);
      M.from=null; }
  } else if(t.kind==="pickv") toggle(M.sel,v);
  else if(t.kind==="color") M.col[v]=((M.col[v]||0)+1)%(t.k+1);
  else if(t.kind==="lists"){ const L=t.lists[v], i=L.indexOf(M.col[v]); M.col[v]=i<0?L[0]:L[i+1]||0; }
  else if(t.kind==="greedy"){ if(!M.order.includes(v)) M.order.push(v); if(M.order.length===t.v.length&&!solved()) M.msg="Tohle pořadí cíl nesplnilo. Dej Znovu a zkus jiné."; }
  else if(t.kind==="peel"){ if(M.order.includes(v)) return;
    const gone=new Set(M.order), g=curG(), d=w=>H.nbr(g,w,gone).length, min=Math.min(...H.range(g.n).filter(w=>!gone.has(w)).map(d));
    if(d(v)!==min) M.msg=`Tenhle má teď stupeň ${d(v)}, ale někdo má jen ${min}.`; else M.order.push(v);
    if(M.order.length===t.v.length) return solveTask(); }
  if(t.kind==="build"&&M.from!==null) M.msg="Teď klepni na druhý vrchol a vznikne mezi nimi čára.";
  settle();
}
function settle(){ if(!task().impossible&&solved()) solveTask(); else render(); }
function tapE(k){
  if(M.done) return; const t=task(); M.msg="";
  if(t.kind==="picke") toggle(M.sel,k);
  else if(t.kind==="colore") M.col[k]=((M.col[k]||0)+1)%(t.k+1);
  settle();
}
function crossCount(){ const t=task(); const keep=game; game={pos:M.pos,L:{e:t.e}}; const c=crossings(); game=keep; return c; }

/* vrchol ležící na cizí hraně by byl podvod */
const crossOk=()=>{ const c=crossCount(); return !c.touch&&c.count<=task().target; };

/* kreslení */
const lbl=(x,y,s,c="")=>`<text x="${x}" y="${y}" class="${c}">${esc(String(s))}</text>`;
function taskSVG(){
  const t=task(), P2=M.pos, g=curG(), edgeTap=(t.kind==="picke"||t.kind==="colore")&&!M.done;
  const col=t.kind==="greedy"?greedyColors():M.col;
  const gone=new Set(t.kind==="peel"?M.order:[]), deg=t.kind==="build"?H.deg(g):null;
  const bad=t.kind==="cross"?crossCount().bad:new Set();
  const line=(a,b,c)=>`<line x1="${P2[a][0]}" y1="${P2[a][1]}" x2="${P2[b][0]}" y2="${P2[b][1]}" class="${c}"/>`;
  const vr=edgeTap?3.6:6;
  let out=(t.ref||[]).map(([a,b])=>line(a,b,"ref")).join("");
  g.E.forEach(([a,b],k)=>{
    let c="";
    if(t.kind==="picke") c=M.sel.includes(k)?"hl":(t.green||[]).includes(k)?"green":"";
    else if(t.kind==="colore") c=M.col[k]?"e"+M.col[k]:"";
    else if(t.kind==="build") c=(t.fix||[]).some(f=>eq([a,b],f))?"fix":"hl";
    else if(t.kind==="pickv") c=(M.sel.includes(a)||M.sel.includes(b))&&/smaž|odděl|kus|jízda/i.test(t.q)?"gone":"";
    else if(t.kind==="color"||t.kind==="lists") c=M.col[a]&&M.col[a]===M.col[b]?"bad":"";
    else if(t.kind==="peel") c=gone.has(a)||gone.has(b)?"gone":"";
    else if(t.kind==="cross") c=bad.has(k)?"bad":"";
    out+=line(a,b,c);
    if(edgeTap) out+=line(a,b,"hit").replace("/>",` data-te="${k}" tabindex="0" role="button" aria-label="hrana ${a+1}–${b+1}"/>`);
    const mx=(P2[a][0]+P2[b][0])/2, my=(P2[a][1]+P2[b][1])/2;
    if(t.w) out+=lbl(mx,my-1.5,t.w[k],"w");
    if(t.kind==="colore"&&M.col[k]) out+=lbl(mx,my+2,M.col[k],"w");
  });
  P2.forEach((p,v)=>{
    const picked=(t.kind==="pickv"&&M.sel.includes(v))||M.from===v;
    const cls=[col[v]?"c"+col[v]:"",picked?"at":"",gone.has(v)?"out":""].join(" ");
    out+=`<circle cx="${p[0]}" cy="${p[1]}" r="${vr}" class="${cls}" data-tv="${v}" tabindex="0" role="button" aria-label="vrchol ${v+1}"/>`;
    const inside=col[v]||(deg?deg[v]:"");
    if(inside!=="") out+=lbl(p[0],p[1]+2.1,inside,picked?"inv":"");
    if(t.names&&t.names[v]) out+=lbl(p[0],p[1]>50?p[1]+12:p[1]-8,t.names[v],"nm");
    if(t.lists) out+=lbl(p[0],p[1]>50?p[1]+12:p[1]-8,"{"+t.lists[v].join(",")+"}","nm");
  });
  return `<svg id="tboard" class="board ${t.kind==="cross"?"untangle":""}" viewBox="-10 -12 120 124">${out}</svg>`;
}
function miniSVG(f){
  return `<svg class="mini" viewBox="-12 -12 124 124">${f.e.map(([a,b],k)=>`<line x1="${f.v[a][0]}" y1="${f.v[a][1]}" x2="${f.v[b][0]}" y2="${f.v[b][1]}"/>`+(f.en?lbl((f.v[a][0]+f.v[b][0])/2,(f.v[a][1]+f.v[b][1])/2-3,f.en[k]):"")).join("")}${f.v.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6"/>`).join("")}</svg>`;
}
const HOW={build:"Klepni na dva vrcholy: hrana vznikne nebo zmizí.",pickv:"Vyber klepnutím vrcholy.",picke:"Vyber klepnutím hrany.",color:"Klepáním měníš barvu vrcholu.",colore:"Klepáním měníš barvu hrany.",lists:"Klepáním vybíráš ze seznamu vrcholu.",judge:"Vyber všechny, které platí.",greedy:"Klepnutím určuješ pořadí, barva se přidělí sama.",peel:"Klepnutím vrchol odebereš.",cross:"Táhni vrcholy."};
const helpOf=()=>HELP[M.l.id].t[M.i];
function condsHTML(){
  const t=task(), h=helpOf(); if(!h||!h.c) return "";
  const x={g:curG(),S:M.sel,col:M.col,t,order:M.order}; x.d=H.deg(x.g);
  return h.c(x).map(([s,ok])=>`<li class="${ok?"ok":""}">${s}</li>`).join("");
}
function helpBox(h){ return `<div class="how"><p><strong>Co to znamená:</strong> ${h.w}</p><p><strong>Jak začít:</strong> ${h.t}</p></div>`; }
function taskHTML(){
  const t=task(), h=helpOf();
  let body="", wrong=0;
  if(t.kind==="judge"){
    body=`<div class="tiles">${t.items.map((it,i)=>`<button class="tile judge" data-tj="${i}" aria-pressed="${M.sel.includes(i)}" ${M.done?"disabled":""}>${it.e?miniSVG(it):`<strong>${it.t}</strong>`}<span class="legend">${M.done?`${truth(i)?"ano":"ne"}: ${h.r[i]}`:`obrázek ${i+1}`.replace("obrázek",it.e?"obrázek":"možnost")}</span></button>`).join("")}</div>`;
  } else body=(t.fig?`<div class="given">${miniSVG(t.fig)}<span class="legend">graf G</span></div>`:"")+taskSVG();
  return `<p class="ask">${t.q}</p>${helpBox(h)}${h.c?`<ul class="conds" id="conds" role="status">${condsHTML()}</ul>`:""}<p class="legend">${HOW[t.kind]}</p>${body}<p class="legend center" id="tstat" role="status">${M.msg}</p>
    ${M.done?`<div class="note win" role="status"><h2>${t.impossible?"Správně, nejde to.":"Vyšlo to."}</h2><p>${t.why}</p></div>`:""}`;
}
const truth=i=>{ const t=task(), it=t.items[i]; return t.ans?t.ans[i]:t.test(it.e?{n:it.v.length,E:it.e}:it); };
function proofHTML(){
  const L=LEVELS[M.l.id], n=L.proof.length;
  return `<p class="ask">Postav důkaz. Klepej kroky ve správném pořadí.</p><div class="note"><p><strong>${esc(L.goal)}</strong></p></div>
    <div class="how"><p><strong>Lidsky:</strong> ${HELP[M.l.id].p}</p><p><strong>Jak na to:</strong> důkaz začíná tím, co předpokládáš, a končí tím, co jsi chtěla ukázat. Najdi nejdřív první krok.</p></div>
    <ol class="steps">${L.proof.slice(0,M.placed).map(s=>`<li class="step">${esc(s)}</li>`).join("")}</ol>
    ${M.done?`<div class="note win" role="status"><h2>Důkaz stojí.</h2><p>Řekni ho ještě jednou nahlas bez koukání. Takhle ho budeš potřebovat u zkoušky.</p></div>`
    :`<div class="pool">${M.tiles.filter(i=>i>=M.placed).map(i=>`<button data-tp="${i}" class="${M.wrong===i?"shake":""} ${M.fails>1&&i===M.placed?"cue":""}">${esc(L.proof[i])}</button>`).join("")}</div>
    <p class="legend center" role="status">${M.msg||`zbývá ${n-M.placed}`}</p>`}`;
}
function vMission(){
  const t=task();
  const head=`<div class="mtop"><button class="quiet" data-a="quit" aria-label="Skončit, postup zůstane">✕</button>
    <div class="pips" role="img" aria-label="krok ${M.i+1} z ${M.steps.length}">${M.steps.map((_,i)=>`<i class="${i<M.i?"on":i===M.i?"now":""}"></i>`).join("")}</div></div>
    <div class="lhead"><span class="legend">${inline(M.l.title)}</span><details class="cheat"><summary>Tahák</summary><div class="row">${refBtns(M.l.c.length?M.l.c:[])||'<span class="legend">Tady nejsou kartičky.</span>'}</div></details></div>`;
  const next='<button class="primary grow" data-a="mnext">Dál<kbd>mezerník</kbd></button>';
  if(t.kind==="game"){
    h(`${head}${gameHTML()}`);
    dock(game.won?next:`${gameButtons()}<button class="quiet" data-a="mnext">Přeskočit</button>`);
    return bindBoard();
  }
  if(t.kind==="proof"){ h(head+proofHTML()); return dock(M.done?next:'<button class="quiet" data-a="mnext">Přeskočit</button>'); }
  if(t.kind==="quiz"){
    const l=M.l;
    h(`${head}<p class="ask">Závěrečná past</p><div class="sheet"><p>${inline(l.q)}</p><div class="opts">${l.a.map(([txt,ok],i)=>`<button data-tq="${i}" class="${M.ans===null?"":ok?"right":M.ans===i?"wrong":""}" ${M.ans===null?"":"disabled"}>${inline(txt)}</button>`).join("")}</div></div>
      ${M.ans===null?"":`<div class="note" role="status"><h2>${l.a[M.ans][1]?"Sedí.":"Tentokrát ne."}</h2>${md(l.w)}</div>`}`);
    return dock(M.ans===null?'<span class="legend">Tipnout si je v pořádku.</span>':next);
  }
  h(head+taskHTML());
  const auto=t.kind!=="judge";
  dock(M.done?next:`${auto?"":'<button class="primary grow" data-a="tcheck">Zkontrolovat</button>'}${t.impossible||t.kind==="build"?'<button data-a="tno">Nejde to</button>':""}${t.kind==="lists"?'<button data-a="tno">Nejde to</button>':""}<button data-a="treset">Znovu</button>${M.fails>1?'<button class="quiet" data-a="tshow">Ukázat řešení</button>':""}<button class="quiet" data-a="mnext">Přeskočit</button>`);
  if(M.done) document.querySelector(".note.win").scrollIntoView({block:"center",behavior:calm()?"auto":"smooth"});
  bindTask();
}
function bindTask(){
  const svg=document.getElementById("tboard"); if(!svg) return;
  const t=task();
  const hit=el=>{ if(el.dataset.te!==undefined) tapE(+el.dataset.te); else if(el.dataset.tv!==undefined&&t.kind!=="cross") tapV(+el.dataset.tv); };
  svg.addEventListener("click",e=>hit(e.target));
  const moved=()=>{ if(!M.done&&crossOk()) solveTask(); else render(); };
  svg.addEventListener("keydown",e=>{
    if(t.kind==="cross"){ const v=e.target.dataset.tv, d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
      if(v===undefined||!d||M.done) return; e.preventDefault(); const p=M.pos[v]; p[0]=Math.max(0,Math.min(100,p[0]+d[0])); p[1]=Math.max(0,Math.min(100,p[1]+d[1])); moved();
      const f=document.querySelector(`#tboard [data-tv="${v}"]`); f&&f.focus(); return; }
    if(e.key==="Enter"||e.key===" "){ e.preventDefault(); e.stopPropagation(); const sel=e.target.dataset.te!==undefined?`[data-te="${e.target.dataset.te}"]`:`[data-tv="${e.target.dataset.tv}"]`; hit(e.target); const f=document.querySelector("#tboard "+sel); f&&f.focus(); } });
  if(t.kind!=="cross") return;
  let drag=null;
  svg.addEventListener("pointerdown",e=>{ if(M.done||e.target.dataset.tv===undefined) return; drag=+e.target.dataset.tv; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener("pointermove",e=>{ if(drag===null) return; const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    M.pos[drag]=[Math.max(0,Math.min(100,pt.x)),Math.max(0,Math.min(100,pt.y))];
    const c=svg.querySelector(`[data-tv="${drag}"]`); c.setAttribute("cx",M.pos[drag][0]); c.setAttribute("cy",M.pos[drag][1]);
    const bad=crossCount().bad, lines=svg.querySelectorAll("line");
    t.e.forEach(([a,b],k)=>{ const L=lines[k]; L.setAttribute("x1",M.pos[a][0]); L.setAttribute("y1",M.pos[a][1]); L.setAttribute("x2",M.pos[b][0]); L.setAttribute("y2",M.pos[b][1]); L.setAttribute("class",bad.has(k)?"bad":""); });
    document.getElementById("conds").innerHTML=condsHTML(); });
  svg.addEventListener("pointerup",()=>{ if(drag===null) return; drag=null; moved(); });
  svg.addEventListener("pointercancel",()=>{ drag=null; });
}
function levelClick(b){
  const d=b.dataset;
  if(d.tj!==undefined){ toggle(M.sel,+d.tj); M.msg=""; render(); return true; }
  if(d.tp!==undefined){ const i=+d.tp, L=LEVELS[M.l.id];
    if(i===M.placed){ M.placed++; M.fails=0; M.wrong=null; M.msg=""; if(M.placed===L.proof.length) M.done=true; }
    else { M.fails++; M.wrong=i; M.msg="Tenhle přijde později."; }
    render(); return true; }
  if(d.tq!==undefined){ M.ans=+d.tq; render(); return true; }
  return false;
}

/* mapa úrovní */
const nextOpen=()=>LS.find(l=>S.l[l.id]!==1)||null;
function vLearn(){
  dock("");
  const done=LS.filter(l=>S.l[l.id]===1).length, nx=nextOpen();
  h(`<p class="read">Žádné čtení. Stavíš, sabotuješ, barvíš a skládáš důkazy.</p>
    <div class="bar"><i style="width:${done/LS.length*100}%"></i></div><div class="legend">dobyto ${done} z ${LS.length}</div>
    ${CH0.map((c,i)=>`<h2 class="chh">${c}</h2><div class="levels">${LS.filter(l=>l.ch===i).map(l=>`<button class="lv ${S.l[l.id]===1?"done":nx&&nx.id===l.id?"next":""}" data-les="${l.id}"><b>${S.l[l.id]===1?"✓":l.id}</b><span>${inline(l.title)}</span></button>`).join("")}</div>`).join("")}`);
}
