"""Create an unregistered theme in the greeting-card project, without overwriting existing work."""
import argparse
import json
from pathlib import Path
import re


def write(folder, name, data):
    with (folder / name).open('x', encoding='utf-8', newline='\n') as out:
        json.dump(data, out, indent=2, ensure_ascii=False)
        out.write('\n')


def create(project, slug, title, message, arrival='paper'):
    if arrival not in ('paper', 'desk', 'courier'):
        raise ValueError('开场动作需为 paper、desk 或 courier')
    if not re.fullmatch(r'[a-z][a-z0-9]*(?:-[a-z0-9]+)*', slug):
        raise ValueError('使用小写字母开头的英文目录名，可以包含数字和连字符')
    if slug in {'con', 'prn', 'aux', 'nul'} or re.fullmatch('(com|lpt)[1-9]', slug):
        raise ValueError('请更换 Windows 保留名')
    if not title.strip():
        raise ValueError('缺少贺卡名')
    work = project / 'work'
    manifest = json.loads((work / 'current-templates.json').read_text('utf-8'))
    page = slug + '.html'
    if (page in manifest['templates'] or page in manifest.get('engine', [])
            or (project / 'outputs' / page).exists()):
        raise FileExistsError('此模板名已有页面，请换名或直接修改原主题')
    folder = work / 'themes' / slug
    folder.mkdir(exist_ok=False)
    write(folder, 'card.json', dict(name=title, alt='', insideAlt='', galleryAlt='', teaser='',
                                    shape='original', finish='paint', relief=1.6, paper='cream',
                                    message=message, back=[title]))
    write(folder, 'art.json', {
        'title': title, 'reference': 'cover',
        'style': dict.fromkeys(('角色比例', '服饰', '笔触与颜料', '光源与气氛', '重复元素'), ''),
        'samples': {},
        'briefs': {
            'cover': '明确主角与点击对象，给动作和开卡留出空间。',
            'inside': '换一个镜头延续封面故事，保留角色特征。',
            'paper': '装饰沿边缘分布，称呼、正文、落款区域留白。',
            'envelope': '独立场景，上半部留出封盖和火漆位置，不预画折线。',
            'background': '宽景，中间让给双页。',
            'mobile': '竖向重新取景，避开贺卡与底部操作栏。',
            'thumbnail': '保留主角与视觉焦点，小尺寸也能辨认。'
        }
    })
    write(folder, 'interactions.json', {'glows': [], 'movers': {}, 'taps': [], 'greet': []})
    mark = dict(type='star', x=.5, y=.78, s=.06, setMark=True)
    write(folder, 'theme.json', {
        'glassControls': True,
        'singleArrival': arrival,
        'design': {
            'to': '', 'from': '', 'set': slug+'-inside', 'paper': slug+'-paper',
            'background': slug+'-scene', 'envelopeTheme': 'star-bear',
            'align': 'center', 'spacing': '1.7', 'fonts': dict.fromkeys(('to', 'body', 'from'), 'hand'),
            'colors': {'to': '#713833', 'body': '#233657', 'from': '#70372d'},
            'scales': {'to': 100, 'body': 90, 'from': 100}, 'stamps': [mark],
        },
        'backgroundName': title+' · 远景', 'paperOption': ['主题信笺', '#fff2d9', '#efdfc2'],
        'setOption': dict(name=title, detail='主题插画与信笺', board='#f3deb3', font='hand',
                          align='center', mark=mark['type'], x=mark['x'], y=mark['y'], s=mark['s']),
        'framing': [[50, 50], [50, 50], [50, 50], [50, 50]],
        'fallbackColor': '#0b1b3b', 'accent': '#142d60'
    })
    return folder


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('slug')
    parser.add_argument('--title', required=True)
    parser.add_argument('--arrival', default='paper', help='本卡唯一的开场动作，可用 paper、desk 或 courier')
    parser.add_argument('--message-file', type=Path, help='UTF-8 祝福正文，可留空后填')
    parser.add_argument('--project', type=Path, default=Path.cwd())
    args = parser.parse_args()
    body = args.message_file.read_text('utf-8-sig') if args.message_file else ''
    try:
        print(create(args.project.resolve(), args.slug, args.title, body, args.arrival))
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
