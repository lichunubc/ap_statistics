"""Run ALL historical structure checks with counts derived from the course manifest.
The original source is preserved byte-for-byte as check_structure_legacy.py.
Adapt the single-unit expectations while retaining the original regressions.
"""
from pathlib import Path
path=Path(__file__).with_name("check_structure_legacy.py")
source=path.read_text()
changes=[
 ("page.locator('#quarto-sidebar .course-unit-toggle').click()", "page.locator('#quarto-sidebar .course-unit-toggle').first.click()"),

 ("assert len(parts)==1 and parts[0]['part']=='Unit 1/unit-1.qmd'", '''assert [p['part'] for p in parts] == [f'Unit {i}/unit-{i}.qmd' for i in (1, 2, 3)]
for i, part in enumerate(parts[1:], 2):
    expected = [f"Unit {i}/Topic {t['id']}/topic-{t['id'].replace('.','-')}.qmd"
                for t in manifest['topics'] if t['id'].startswith(str(i) + '.')
                and (t['status'].startswith('implemented') or t['status']=='preview_candidate')]
    assert part['chapters'] == expected and expected, part['part']'''),
 ("range(2,6)","range(len(parts)+1,6)"),
 ("'unit_parts_with_topics':1","'unit_parts_with_topics':len(parts)"),
 ("if n.get_text().startswith('Topic ')", "if n.get_text().startswith('Topic 1.')"),

 ("titles=['Introducing Statistics: What Can We Learn from Data?','Variables','Tabular Representation and Summary Statistics for One Categorical Variable','Graphical Representations for One Categorical Variable','Graphical Representations for One Quantitative Variable','Descriptions for One Quantitative Variable Distributions']",
 "titles=[t['title'] for t in manifest['topics'] if t['id'].startswith('1.')]"),
 ("range(1,7)","range(1,len(titles)+1)"),
 ("parts[0]['chapters'][:6]==chapters","parts[0]['chapters'][:len(chapters)]==chapters"),
 ("count()==6","count()==len(chapters)"),
 ("'official_topics':6","'official_topics':len(titles)")
]
for old,new in changes:
    assert old in source, 'Unexpected change to historical structure checker: '+old
    source=source.replace(old,new)
exec(compile(source,str(path),'exec'),{'__file__':str(path),'__name__':'__main__'})
