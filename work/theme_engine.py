"""Assemble a standalone greeting editor from shared components and one local theme."""
import argparse
import base64
from html import escape
import json
import os
from pathlib import Path
import re
import subprocess

from art_review import ROOT, inspect, pending, theme_dir
from envelope_bundle import export_helper

ENGINE = ROOT / 'engine'
OUT = ROOT.parent / 'outputs'
FONT_DIR = ROOT.parent / 'skills/greeting-card-studio/assets/fonts'


def read(path):
    return path.read_text(encoding='utf8')


def packed(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def encoded(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')


def image(path):
    return 'data:image/webp;base64,' + encoded(path)


def fill(path, **fields):
    # Only declared slots in the source are expanded. Never reinterpret embedded user text.
    return re.sub(r'%%([\w-]+)%%', lambda m: fields[m[1]], read(path))


def mobile_css(theme):
    rules = []
    for query, (x, y) in zip(['', '7/5', '1/1', '31/50'], theme['framing'], strict=True):
        if not all(type(n) in (int, float) and 0 <= n <= 100 for n in (x, y)):
            raise ValueError('背景取景比例须在 0 到 100 之间')
        rule = f'body{{--scene-x:{x}%;--scene-y:{y}%}}'
        rules.append(f'@media(max-aspect-ratio:{query}){{{rule}}}' if query else rule)
    for key in ['accent', 'fallbackColor']:
        if not re.fullmatch('#[0-9a-fA-F]{6}', theme[key]):
            raise ValueError('Invalid color: ' + key)
    return fill(ENGINE / 'mobile.css', **dict(theme, framing='\n'.join(rules)))


def validate_interactions(live):
    if 'sunrise' in live:
        story = live['sunrise']
        light = story.get('light')
        glows = live.get('glows', [])
        if (type(light) is not int or not 0 <= light < len(glows)
                or not any(t.get('sunrise') for t in live.get('taps', []))
                or any(k in live for k in ('wish', 'scan', 'butterfly'))):
            raise ValueError('初日互动需要独立的红日光源和点击区域')
        if not all(isinstance(story.get(k), str) and story[k].strip() for k in ('hint', 'prompt', 'blessing')):
            raise ValueError('请填写初日提示和祝福')
    if 'scan' in live:
        scan = live['scan']
        if 'wish' in live or 'butterfly' in live or not any(t.get('scan') for t in live.get('taps', [])):
            raise ValueError('扫描动画需要独立的点击区')
        box = scan.get('box')
        if (not isinstance(box, list) or len(box) != 4 or
                not all(type(n) in (float, int) and 0 <= n <= 1280 for n in box)
                or not box[2] or not box[3] or box[0]+box[2] > 1280 or box[1]+box[3] > 1280):
            raise ValueError('请检查扫描区域')
        if not all(isinstance(scan.get(k), str) and scan[k].strip() for k in ('hint', 'prompt', 'blessing')):
            raise ValueError('请填写扫描提示和祝福')
    if 'butterfly' in live:
        flight = live['butterfly']
        if 'wish' in live or not any(t.get('butterfly') for t in live.get('taps', [])):
            raise ValueError('蓝蝶需要独立的花朵点击区')
        for key in ('approach', 'departure'):
            path = flight.get(key)
            if (not isinstance(path, list) or len(path) != 4 or
                    not all(isinstance(p, list) and len(p) == 2 and
                            all(type(n) in (float, int) and 0 <= n <= 1280 for n in p) for p in path)):
                raise ValueError('请检查蓝蝶飞行路线 ' + key)
        if flight['approach'][-1] != flight['departure'][0]:
            raise ValueError('蓝蝶停留点不一致')
        if not all(isinstance(flight.get(k), str) and flight[k].strip() for k in ('hint', 'blessing')):
            raise ValueError('请填写蓝蝶提示和祝福')
    if 'wish' in live:
        wish = live['wish']
        light = wish.get('light')
        glows = live.get('glows', [])
        if (type(light) is not int or not 0 <= light < len(glows)
                or glows[light].get('kind') != 'flame' or not glows[light].get('tap')):
            raise ValueError('许愿互动需要指定可点击的烛火')
        for field, length in [('wick', 2), ('meteor', 4), ('hearts', 2)]:
            coords = wish.get(field)
            if (not isinstance(coords, list) or len(coords) != length or
                    not all(type(n) in (float, int) and 0 <= n <= 1280 for n in coords)):
                raise ValueError('请检查许愿坐标 ' + field)
        if not all(isinstance(wish.get(k), str) and wish[k].strip() for k in ('hint', 'prompt', 'blessing')):
            raise ValueError('请填写许愿提示和祝福')
    movers = live.get('movers', {})
    targets = list(live.get('greet', []))
    for tap in live.get('taps', []):
        targets.extend(tap.get('kick', []))
    missing = set(targets).difference(movers)
    if missing:
        raise ValueError('未定义的互动对象 ' + ', '.join(sorted(missing)))


def render(folder, renderer, share_config, preview=False):
    spec, assets, _, record, issues = inspect(folder)
    changes = pending(folder, record)
    if changes and not preview:
        issues.append('请先对照复核 ' + ', '.join(changes))
    if issues:
        raise ValueError(folder.name + ' · ' + ' · '.join(issues))
    images = {key: image(path) for key, (path, _, _) in assets.items()}
    card = json.loads(read(folder / 'card.json'))
    theme = json.loads(read(folder / 'theme.json'))
    design = theme.pop('design')
    if 'singleArrival' in theme:
        if theme['singleArrival'] not in ('paper', 'desk', 'courier'):
            raise ValueError('singleArrival 需为 paper、desk 或 courier')
        design['arrivalStyle'] = theme['singleArrival']
    theme.update({k: design[k] for k in ['set', 'background', 'paper', 'envelopeTheme']})
    theme['insideAlt'] = card.pop('insideAlt')
    title = escape(card['name'])
    teaser, alt = escape(card.pop('teaser')), escape(card.pop('galleryAlt'))
    design['body'] = card['message']
    card['image'] = images['cover']
    card['live'] = json.loads(read(folder / 'interactions.json'))
    validate_interactions(card['live'])
    story = card['live'].get('sunrise') or card['live'].get('wish') or card['live'].get('butterfly') or card['live'].get('scan', {})
    hint = story.get('hint', '点图案互动，点空白处打开贺卡')
    art = json.loads(read(ROOT / 'set-art.json'))
    reserved = set(art) | {'themePaper', 'starEnvelope', 'plain', 'christmas-room',
                           'ivory', 'watercolor', 'kraft', 'pearl', 'ruled', 'constructor', 'prototype'}
    for key in ('set', 'background', 'paper'):
        name = theme[key]
        if not re.fullmatch('[a-z][a-z0-9-]*', name) or name in reserved:
            raise ValueError('无效或与共用选项冲突的标识 ' + name)
    # starEnvelope is the existing offline and hosted viewer's illustration slot.
    if len(images['envelope']) > 2097152:
        raise ValueError('信封插画超过展示页限制，请压缩至 1.5 MiB 以内')
    art.update({theme['set']: images['inside'], 'themePaper': images['paper'],
                'starEnvelope': images['envelope']})
    delivery = theme.get('delivery')
    if delivery == 'star-bear':
        art['starDelivery'] = {key: image(folder/(key+'.webp')) for key in ('steps','path','desk','wide')}
    backgrounds = dict(room=image(ENGINE / 'room.webp'), landscape=images['background'],
                       portrait=images['mobile'])
    glass = theme.get('glassControls', False)
    program = '\n'.join([export_helper(glass, delivery), read(ENGINE / 'reader.js'),
                         read(ENGINE / 'editor.js')])
    if glass:
        program += '\n' + read(ENGINE / 'glass.js')
    page = fill(ENGINE / 'page.html', title=title,
                control_styles='<style>' + read(ENGINE / 'glass.css') + '</style>' if glass else '',
                style=fill(ENGINE / 'page.css', **{p.stem: encoded(p) for p in FONT_DIR.glob('*.woff2')}),
                credits=read(ENGINE / 'credits.txt'), background_css=read(ROOT / 'card-background.css'),
                theme=packed(theme), backgrounds=packed(backgrounds), backdrop=read(ENGINE / 'backdrop.js'),
                mobile_css=mobile_css(theme), renderer=renderer, art=packed(art),
                hint=escape(hint), card_data=packed(dict(page=dict(hintText=hint), cards=[card])),
                dust=read(ROOT / 'cat-fold-dust.js'), editor_css=read(ENGINE / 'editor.css'),
                state=packed(dict(design=design)), program=program)
    entry = (f'<article><a href="{folder.name}.html#edit-letter"><div>'
             f'<img src="{images["thumbnail"]}" alt="{alt}"></div>'
             f'<small>{teaser}</small><h2>{title} ↗</h2></a></article>')
    return page, entry


def gallery_entry(gallery, name, entry):
    link = f'<article><a href="{name}.html#edit-letter">'
    if link in gallery:
        if gallery.count(link) != 1:
            raise ValueError('模板册有重复条目 ' + name)
        start = gallery.index(link)
        return gallery[:start] + entry + gallery[gallery.index('</article>', start) + len('</article>'):]
    anchor = '经典款</h2><section>'
    if gallery.count(anchor) != 1:
        raise ValueError('模板册缺少唯一的经典款区段')
    return gallery.replace(anchor, anchor + entry, 1)


def build(names, preview=False):
    manifest = json.loads(read(ROOT / 'current-templates.json'))
    registered = manifest['engine']
    names = names or [Path(page).stem for page in registered]
    for name in names:
        if not preview and (name+'.html' not in registered or name+'.html' not in manifest['templates']):
            raise ValueError('请先注册主题或用 --preview 构建草稿')
    subprocess.run(['node', ROOT / 'build-cat-opening.cjs', '--theme'], check=True)
    renderer = read(ROOT / 'dist/renderer.js')
    config = ''
    changes = {}
    if not preview:
        gallery = (OUT / 'gallery.html').read_bytes().decode('utf8')
    for name in names:
        page, entry = render(theme_dir(name), renderer, config, preview)
        target = (ROOT / 'dist' / name if preview else OUT) / (name + '.html')
        changes[target] = page.replace('\n', os.linesep).encode('utf8')
        if not preview:
            gallery = gallery_entry(gallery, name, entry)
    if not preview:
        changes[OUT / 'gallery.html'] = gallery.encode()
    for path, data in changes.items():
        if not path.exists() or path.read_bytes() != data:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        print(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('themes', nargs='*')
    parser.add_argument('--preview', action='store_true', help='仅在 work/dist 中生成待检查模板')
    args = parser.parse_args()
    build(args.themes, args.preview)


if __name__ == '__main__':
    main()
