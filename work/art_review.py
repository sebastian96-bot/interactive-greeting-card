"""Local art brief, side-by-side review and change tracking. Never modifies art."""
import argparse
import hashlib
from html import escape
import json
from pathlib import Path
import re

from PIL import Image

ROOT = Path(__file__).resolve().parent
ROLES = dict(cover='封面', inside='左页插画', envelope='信封', paper='右页信纸',
             background='电脑背景', mobile='手机背景', thumbnail='缩略图')


def theme_dir(name):
    if not re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*', name):
        raise ValueError('主题名请使用小写字母、数字和连字符')
    return ROOT / 'themes' / name


def digest(data):
    return hashlib.sha256(data).hexdigest()


def inspect(folder):
    spec = json.loads((folder / 'art.json').read_text('utf8'))
    ref = spec['reference']
    if ref not in ROLES or set(spec['briefs']) != set(ROLES):
        raise ValueError('检查 reference 和 briefs，应为七项素材分别写构图要求')
    assets, hashes, issues = {}, {}, []
    shared = {k: spec[k] for k in ('reference', 'style', 'samples')}
    shared_hash = digest(json.dumps(shared, ensure_ascii=False, sort_keys=True).encode())
    for role, label in ROLES.items():
        path = folder / (role + '.webp')
        if not path.is_file():
            issues.append(label + '缺图')
            continue
        with Image.open(path) as img:
            img.load()
            w, h = img.size
            if img.format != 'WEBP':
                issues.append(label + '需要 WebP')
            if role == 'background' and w <= h or role == 'mobile' and w >= h:
                issues.append(label + '方向不符')
            if role == ref:
                palette = {}
                for name, (x, y) in spec['samples'].items():
                    if not (0 <= x < w and 0 <= y < h):
                        raise ValueError(f'{name} 取色点超出主图')
                    palette[name] = '#%02X%02X%02X' % img.getpixel((x, y))[:3]
            assets[role] = (path, w, h)
            hashes[role] = digest(path.read_bytes())
    if ref not in assets:
        raise ValueError('先准备视觉主图 ' + ref + '.webp')
    if 'envelope' in assets and any(hashes['envelope'] == hashes.get(k) for k in ('cover','inside','paper')):
        issues.append('信封与其他页面文件相同，请独立构图')
    record = {k: digest((shared_hash + hashes[ref] + hashes[k] + spec['briefs'][k]).encode())
              for k in assets}
    return spec, assets, palette, record, issues


def pending(folder, record):
    path = folder / 'review.json'
    old = json.loads(path.read_text('utf8')) if path.exists() else {}
    return [k for k in record if record[k] != old.get(k)]


def board(folder, spec, assets, palette, changes, issues):
    ref = spec['reference']
    colors = ''.join(f'<span><i style="background:{v}"></i>{escape(k)} {v}</span>'
                     for k, v in palette.items())
    notes = ''.join(f'<p><b>{escape(k)}</b> {escape(v)}</p>' for k,v in spec['style'].items())
    cards = []
    for k, label in ROLES.items():
        img = '<div>等待素材</div>'
        size = ''
        if k in assets:
            path, w, h = assets[k]
            size = f'{w} × {h}'
            img = f'<a href="{path.as_uri()}"><img src="{path.as_uri()}" alt="{label}"></a>'
        state = '主参考 · ' if k == ref else ''
        state += '待复核' if k in changes or k not in assets else '已核对'
        cards.append(f'<article class="{k}">{img}<h3>{label} <small>{state}　{size}</small></h3>'
                     f'<p>{escape(spec["briefs"][k])}</p></article>')
    template = (ROOT / 'art-board.html').read_text('utf8')
    values = dict(title=escape(spec['title']), notes=notes, colors=colors,
                  issues=escape(' · '.join(issues)), cards=''.join(cards))
    target = ROOT / 'dist' / folder.name / 'art.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(re.sub(r'{{(\w+)}}', lambda m: values[m[1]], template), 'utf8')
    print(target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('theme')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--approve', help='目视核对后记录本次对照页的校验码')
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--brief', choices=ROLES)
    args = parser.parse_args()
    folder = theme_dir(args.theme)
    spec, assets, palette, record, issues = inspect(folder)
    if args.brief:
        print('主图', assets[spec['reference']][0])
        print(*spec['style'].values(), sep='\n')
        print('主图取色', palette)
        print(ROLES[args.brief], spec['briefs'][args.brief])
        return
    changes = pending(folder, record)
    code = digest(json.dumps(record, sort_keys=True).encode())[:12]
    if args.approve:
        if issues or args.approve != code:
            raise SystemExit('素材不全、存在问题或校验码已变，请重新核对')
        (folder / 'review.json').write_text(json.dumps(record, indent=2) + '\n', 'utf8')
        changes = []
    if not args.check:
        board(folder, spec, assets, palette, changes, issues)
    print('本组校验码', code, '待核对', ', '.join(changes) or '无', *issues)
    if args.check and (changes or issues):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
