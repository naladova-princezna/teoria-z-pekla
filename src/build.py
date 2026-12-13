#!/usr/bin/env python3
"""Sestaví index.html z p*.txt, theory.txt a template.html."""
import json, pathlib, random, re, sys

HERE = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "index.html"


def blocks(path):
    for chunk in re.split(r"(?m)^@@ ", path.read_text(encoding="utf-8"))[1:]:
        head, _, body = chunk.partition("\n")
        ident, name = (x.strip() for x in head.split("|", 1))
        fields, key = {}, None
        for line in body.split("\n"):
            m = re.match(r"^([ZHSUPKDCFLXQW]):(?: (.*))?$", line)
            if m:
                key = m.group(1)
                fields[key] = [m.group(2)] if m.group(2) else []
            elif key:
                fields[key].append(line)
        yield ident, name, {k: "\n".join(v).strip() for k, v in fields.items()}


theory = [{"id": i, "name": n, "k": f.get("K", "def"), "s": f["S"], "d": f.get("D", "")}
          for i, n, f in blocks(HERE / "theory.txt")]
problems = []
for path in sorted(HERE.glob("p?.txt")):
    for i, n, f in blocks(path):
        problems.append({
            "id": i, "ch": int(i.split(".")[0]), "title": n, "z": f["Z"], "h": f["H"],
            "s": [s for s in f["S"].split("\n\n") if s.strip()],
            "u": [u.strip() for u in f.get("U", "").split(",") if u.strip()],
            "p": f.get("P", ""),
        })

counts = [35, 19, 16, 15, 12, 32, 17]
want = [f"{c}.{i}" for c, n in enumerate(counts, 1) for i in range(1, n + 1)]
got = [p["id"] for p in problems]
assert got == want, ("chybí/přebývá", set(want) - set(got), set(got) - set(want))
ids = [t["id"] for t in theory]
assert len(ids) == len(set(ids)), "duplicitní kartička"
missing = {(p["id"], u) for p in problems for u in p["u"] if u not in ids}
assert not missing, ("neznámý odkaz", sorted(missing))

lessons = []
for i, n, f in blocks(HERE / "lessons.txt"):
    q = f["Q"].split("\n")
    lessons.append({
        "id": i, "ch": int(i.split(".")[0]), "title": n,
        "c": [x.strip() for x in f.get("C", "").split(",") if x.strip()],
        "f": [x.strip() for x in f.get("F", "").split("||") if x.strip()],
        "l": f["L"], "x": f.get("X", ""), "d": f.get("D", ""),
        "q": q[0], "a": [[o[2:], o[0] == "*"] for o in q[1:] if o[:2] in ("- ", "* ")], "w": f["W"],
    })
for l in lessons:
    random.Random(l["id"]).shuffle(l["a"])
    assert sum(ok for _, ok in l["a"]) == 1, ("právě jedna správná odpověď", l["id"])
    assert not [c for c in l["c"] if c not in ids], ("neznámá kartička", l["id"])
uncovered = set(ids) - {c for l in lessons for c in l["c"]}
assert not uncovered, ("kartičky mimo lekce", sorted(uncovered))

games = json.loads((HERE / "games.json").read_text(encoding="utf-8"))
assert all(g["lesson"] in {l["id"] for l in lessons} for g in games)

day = []
for blk in (HERE / "day.txt").read_text(encoding="utf-8").split("@@ ")[1:]:
    lines = [l for l in blk.strip().split("\n")]
    key, name, mins = [x.strip() for x in lines[0].split("|")]
    items = []
    for l in lines[3:]:
        i, k = l.split("|", 1)
        items.append({"id": i.rstrip("*"), "hard": i.endswith("*"), "k": k})
    day.append({"key": key, "name": name, "min": int(mins), "tool": lines[1].replace("Nástroj: ", ""), "words": lines[2].replace("Slova: ", ""), "items": items})
seen = [x["id"] for b in day for x in b["items"]]
assert sorted(seen) == sorted(p["id"] for p in problems), ("plán nesedí", set(p["id"] for p in problems) ^ set(seen), [i for i in seen if seen.count(i) > 1])

detail = {}
for path in sorted((HERE / "detail").glob("d?.txt")):
    for chunk in re.split(r"(?m)^@@ ", path.read_text(encoding="utf-8"))[1:]:
        ident, _, body = chunk.partition("\n")
        detail[ident.strip()] = body.strip()
assert set(detail) == set(seen), ("postupy nesedí", set(detail) ^ set(seen))
for blk in day:
    for x in blk["items"]:
        x["d"] = detail[x["id"]]

data = json.dumps({"day": day, "problems": problems, "theory": theory, "lessons": lessons, "games": games}, ensure_ascii=False).replace("</", "<\\/")
html = (HERE / "template.html").read_text(encoding="utf-8").replace("/*PLAY*/", (HERE / "levels.js").read_text(encoding="utf-8") + (HERE / "help.js").read_text(encoding="utf-8") + (HERE / "day.js").read_text(encoding="utf-8") + (HERE / "play.js").read_text(encoding="utf-8")).replace("/*DATA*/null", data)
OUT.write_text(html, encoding="utf-8")
print(f"OK: {len(problems)} příkladů, {len(theory)} kartiček, {len(lessons)} lekcí, {len(html.encode()) // 1024} kB -> {OUT}")
