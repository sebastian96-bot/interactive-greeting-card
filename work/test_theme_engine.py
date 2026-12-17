"""Run with python work/test_theme_engine.py. No project outputs or user drafts are touched."""
import json
import re
from shutil import copytree
from tempfile import TemporaryDirectory
import unittest
from pathlib import Path

from art_review import inspect, pending, theme_dir
from theme_engine import gallery_entry, render, validate_interactions


def section(page, key):
    match = re.search(r'<script[^>]*id="' + key + r'"[^>]*>(.*?)</script>', page, re.S)
    return json.loads(match[1])


class ThemeTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.original = theme_dir('star-bear')
        self.other = copytree(self.original, Path(temp.name) / 'another-card')

    def change(self, filename, **fields):
        path = self.other / (filename + '.json')
        data = json.loads(path.read_text('utf8'))
        data.update(fields)
        path.write_text(json.dumps(data, ensure_ascii=False), 'utf8')

    def test_sunrise(self):
        live = dict(sunrise=dict(light=0, hint='点红日', prompt='许愿', blessing='新年快乐'),
                    glows=[dict(at=[100, 100])], taps=[dict(sunrise=True)])
        validate_interactions(live)
        for bad in [dict(glows=[]), dict(taps=[]), dict(wish={})]:
            with self.assertRaisesRegex(ValueError, '初日'):
                validate_interactions(dict(live, **bad))

    def test_visual_review(self):
        self.change('art', briefs={**inspect(self.other)[0]['briefs'], 'inside': '另一种构图'})
        self.assertEqual(pending(self.other, inspect(self.other)[3]), ['inside'])
        with self.assertRaisesRegex(ValueError, 'inside'):
            render(self.other, '', '')
        self.change('art', style={'角色': '新角色'})
        self.assertEqual(len(pending(self.other, inspect(self.other)[3])), 7)
        (self.other / 'envelope.webp').write_bytes((self.other / 'inside.webp').read_bytes())
        with self.assertRaisesRegex(ValueError, '独立构图'):
            render(self.other, '', '', preview=True)

    def test_single_arrival(self):
        self.change('theme', singleArrival='desk')
        page, _ = render(self.other, '', '')
        self.assertEqual(section(page, 'card-theme')['singleArrival'], 'desk')
        self.assertEqual(section(page, 'letter-state')['design']['arrivalStyle'], 'desk')
        self.change('theme', singleArrival='unknown')
        with self.assertRaisesRegex(ValueError, 'singleArrival'):
            render(self.other, '', '', preview=True)

    def test_star_delivery_is_opt_in(self):
        page, _ = render(self.original, '', '')
        self.assertNotIn('singleArrival', section(page, 'card-theme'))
        self.assertEqual(section(page, 'letter-state')['design']['arrivalStyle'], 'courier')
        images = section(page, 'le-set-art')['starDelivery']
        self.assertEqual(set(images), {'steps', 'path', 'desk', 'wide'})
        for src in images.values():
            self.assertTrue(src.startswith('data:image/webp;base64,') and len(src) <= 2097152)
        self.assertIn('function startStarDelivery(', page)
        self.change('theme', delivery=None)
        generic, _ = render(self.other, '', '')
        self.assertNotIn('starDelivery', section(generic, 'le-set-art'))
        self.assertNotIn('function startStarDelivery(', generic)
        self.assertIn('function startArrival(', generic)

    def test_independent_theme(self):
        base, _ = render(self.original, '', '')
        self.change('card', name='A & B', message='第二张</script>%%title%%', insideAlt='新插画')
        self.change('theme', design=dict(set='new-set', paper='new-paper',
                                         background='new-view', envelopeTheme='forest'),
                    backgroundName='新背景', legacyDraft=False, glassControls=False)
        (self.other / 'interactions.json').write_text('{}', 'utf8')
        (self.other / 'cover.webp').write_bytes((self.other / 'paper.webp').read_bytes())
        other, entry = render(self.other, '', '', preview=True)
        left = section(base, 'card-data')['cards'][0]
        right = section(other, 'card-data')['cards'][0]
        self.assertNotEqual(left['image'], right['image'])
        self.assertNotEqual(left['live'], right['live'])
        self.assertIn(left['live']['wish']['hint'], base)
        self.assertNotIn('wish', right['live'])
        self.assertNotIn(left['live']['wish']['prompt'], other)
        self.assertTrue(section(base, 'card-theme')['glassControls'])
        self.assertIn('--glass-filter', base)
        self.assertNotIn('--glass-filter', other)
        self.assertEqual(section(other, 'letter-state')['design']['body'], '第二张</script>%%title%%')
        self.assertEqual(section(other, 'card-theme')['insideAlt'], '新插画')
        self.assertIn('new-set', section(other, 'le-set-art'))
        self.assertNotIn('stargazing', section(other, 'le-set-art'))
        self.assertIn('<title>A &amp; B</title>', other)
        self.assertEqual(render(self.original, '', '')[0], base)
        start = '经典款</h2><section>'
        gallery = gallery_entry(start, self.other.name, entry)
        self.assertEqual(gallery_entry(gallery, self.other.name, entry), gallery)

    def test_invalid_interaction(self):
        self.change('interactions', greet=['missing'])
        with self.assertRaisesRegex(ValueError, 'missing'):
            render(self.other, '', '')

    def test_scan_requires_zone_and_valid_box(self):
        scan = dict(hint='点图案', prompt='扫描中', blessing='已解锁', box=[10, 20, 30, 40])
        live = dict(scan=scan, taps=[])
        with self.assertRaisesRegex(ValueError, '点击区'):
            validate_interactions(live)
        live['taps'].append(dict(scan=True, area=[25, 40, 20, 25]))
        validate_interactions(live)
        scan['box'][2] = 0
        with self.assertRaisesRegex(ValueError, '扫描区域'):
            validate_interactions(live)

    def test_wish_requires_tappable_candle(self):
        self.change('interactions', wish={'light': 1})
        with self.assertRaisesRegex(ValueError, '烛火'):
            render(self.other, '', '')


    def test_butterfly_needs_a_trigger_and_a_continuous_path(self):
        flight = dict(hint='点花', blessing='生日快乐', approach=[[12, 14]] * 4,
                      departure=[[12, 14]] * 4)
        live = dict(butterfly=flight, taps=[])
        with self.assertRaisesRegex(ValueError, '点击区'):
            validate_interactions(live)
        live['taps'].append(dict(butterfly=True, area=[12, 14, 10, 10]))
        validate_interactions(live)
        flight['departure'][0] = [250, 350]
        with self.assertRaisesRegex(ValueError, '停留点'):
            validate_interactions(live)


if __name__ == '__main__':
    unittest.main()
