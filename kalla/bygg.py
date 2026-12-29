#!/usr/bin/env python3
"""Bygger ../fragor.json av textfilerna fragor-*.txt i den här mappen.

  #nummer|tema|beskrivning|varför just den siffran
  Q<nivå 1-3>|fråga|rätt svar|fel|fel|fakta|(närliggande tema)
  -|följdfråga|rätt svar|fel|fel|fakta
"""
import glob, json, os, re, sys
här = os.path.dirname(os.path.abspath(__file__))

def tal(s):
    s = re.sub(r"^Ungefär ", "", s).replace("\u00a0", " ")
    m = re.match(r"^(\d{1,3}(?: \d{3})+|\d+)(,\d+)?(?:\s*(?:–|och)\s*(\d+))?(.*)$", s)
    if not m: return None
    v = float(m[1].replace(" ", "") + (m[2] or "").replace(",", "."))
    if "miljon" in m[4]: v *= 1e6
    return (v, float(m[3] or 0))

def post(fält, rad):
    if len(fält) < 4 or len(set(fält[1:4])) != 3 or not all(fält[:4]):
        sys.exit(f"Fel på rad: {rad}")
    p = {"f": fält[0], "s": fält[1:4]}
    t = [tal(x) for x in p["s"]]
    if all(t): p["o"] = sorted(range(3), key=lambda i: t[i])
    if len(fält) > 4 and fält[4].strip(): 
        p["i"] = re.sub(r"^(\d{1,2}–\d{1,2}(?: i (?:set|leg))?\.)", r"Det slutade \1", fält[4].strip())
    return p

teman, sedda = [], {}
for fil in sorted(glob.glob(os.path.join(här, "fragor-*.txt"))):
    for rad in open(fil, encoding="utf8"):
        rad = rad.rstrip("\n")
        if not rad.strip(): continue
        typ, *fält = rad.split("|")
        if typ.startswith("#"):
            tema = {"nr": int(typ[1:]), "namn": fält[0], "om": fält[1], "varfor": fält[2], "fragor": []}
            teman.append(tema); continue
        p = post(fält, rad)
        if typ.startswith("Q"):
            p["niva"] = int(typ[1:])
            p["id"] = f"{tema['nr']}-{len(tema['fragor']) + 1}"
            p["dj"] = []
            if len(fält) > 5 and fält[5].strip(): p["mer"] = int(fält[5])
            tema["fragor"].append(p)
        else:
            tema["fragor"][-1]["dj"].append(p)
        if typ.startswith("Q"):
            if p["f"] in sedda: sys.exit("Dubblett: " + p["f"])
            sedda[p["f"]] = 1
teman.sort(key=lambda t: -t["nr"])
assert [t["nr"] for t in teman] == list(range(20, 0, -1))
for t in teman:
    assert len(t["fragor"]) == 6, t["namn"]
    for q in t["fragor"]: assert len(q["dj"]) == 3, q["f"]
json.dump(teman, open(os.path.join(här, "..", "fragor.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(sum(len(t["fragor"]) for t in teman), "huvudfrågor,", sum(len(q["dj"]) for t in teman for q in t["fragor"]), "följdfrågor")
