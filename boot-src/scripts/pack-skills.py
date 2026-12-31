"""Packs skills/ into the zips people download, so a download is never older than the skill. python3 scripts/pack-skills.py [another folder to fill]"""
import pathlib, sys, zipfile
R = pathlib.Path(__file__).resolve().parents[1]; S = sorted(p.parent for p in (R / "skills").glob("*/SKILL.md")); outs = [R / "dist"] + [pathlib.Path(a) for a in sys.argv[1:]]
def add(z, path, name): i = zipfile.ZipInfo(name, (2027, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16; z.writestr(i, path.read_bytes())   # one fixed date, so an unchanged skill makes an unchanged file
for o in outs:
    o.mkdir(exist_ok=True)
    with zipfile.ZipFile(o / "boot-skills-all.zip", "w") as z:
        for s in S: add(z, s / "SKILL.md", f"skills/{s.name}/SKILL.md")
    for s in S:
        with zipfile.ZipFile(o / f"{s.name}.zip", "w") as z: add(z, s / "SKILL.md", f"{s.name}/SKILL.md")
P = R / "plugin" / "skills"   # the same skills, in the small folder Claude Code installs
for s in S: (P / s.name).mkdir(parents=True, exist_ok=True); (P / s.name / "SKILL.md").write_bytes((s / "SKILL.md").read_bytes())
gone = [d.name for d in P.iterdir() if d.name not in {s.name for s in S}]
if gone: sys.exit(f"plugin/skills has folders that no longer exist: {gone}")
print(f"packed {len(S)} skills")
