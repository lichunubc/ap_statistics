"""Run ALL historical course-navigation tests with manifest-derived topic counts.
The original comprehensive test remains byte-identical as check_navigation_legacy.py.
"""
from pathlib import Path
path=Path(__file__).with_name('check_navigation_legacy.py')
source=path.read_text()
replacements=[
 ("assert units[0]['available_topics'] == [t['id'] for t in topics]", """active_units = [u for u in units if u['available_topics']]
assert [u['id'] for u in active_units] == [1, 2, 3]
for u in units:
    assert u['available_topics'] == [t['id'] for t in topics if t['id'].startswith(str(u['id']) + '.')]"""),
 ("for u in units[1:]","for u in units if not u['available_topics']"),
 ("len(home.select('main [data-unit-status=\"under-construction\"]')) == 4","len(home.select('main [data-unit-status=\"under-construction\"]')) == len(units) - len(active_units)"),
 ("assert buttons.count() == 1, 'Only Unit 1 currently has published topics.'","assert buttons.count() == len(active_units)"),
 ("assert buttons.first.get_attribute('aria-expanded') == 'false'","assert all(buttons.nth(i).get_attribute('aria-expanded') == 'false' for i in range(buttons.count()))"),
 ("page.locator('#quarto-sidebar .course-topic-list[hidden]').count() == 1","page.locator('#quarto-sidebar .course-topic-list[hidden]').count() == len(active_units)"),
 ("button = page.locator('#quarto-sidebar .course-unit-toggle')","button = page.locator('#quarto-sidebar .course-unit-toggle').first"),
 ("page.locator('#quarto-sidebar .course-unit-toggle').click()","page.locator('#quarto-sidebar .course-unit-toggle').first.click()"),
 ("if i != 1:","if not unit['available_topics']:"),
 ("else:\n                    assert page.locator('main .topic-grid .route-card').count() == 6","else:\n                    assert page.locator('main .topic-grid .route-card').count() == len(units[i-1]['available_topics'])"),
 ("            assert soup.select_one('main [data-chart=\"commute-dot\"]')", """            assert soup.select_one('main [data-chart="commute-dot"]')
        elif unit['available_topics']:
            links = soup.select('main .topic-grid .route-card a[href*="topic-"]')
            assert len(soup.select('main .topic-grid .route-card')) == len(unit['available_topics'])
            assert [Path(unquote(urlsplit(a['href']).path)).stem for a in links] == [
                'topic-' + tid.replace('.', '-') for tid in unit['available_topics']
            ]"""),
 ("unit1-topics-{width}.png", "unit{i}-topics-{width}.png"),
 ("== 6", "== len(units[0]['available_topics'])"),
 ("'topic_cards': 6", "'topic_cards': sum(len(u['available_topics']) for u in active_units)")
]
for old,new in replacements:
    assert old in source, 'Unexpected change to navigation checker: '+old
    source=source.replace(old,new)
exec(compile(source,str(path),'exec'),{'__file__':str(path),'__name__':'__main__'})
