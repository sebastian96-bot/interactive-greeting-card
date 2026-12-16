"""Shared offline envelope, picker and sound for editors and saved cards."""
from pathlib import Path
import base64,re,json
root=Path(__file__).resolve().parent.parent
work=root/'work'
css=(work/'envelope-wrap.css').read_text(encoding='utf-8')
texture=re.search(r'background-image:(url\(.*?\));',css).group(1)
css=':root{--paper-texture:'+texture+'}\n'+css
sound=(work/'card-opening-sound.js').read_text(encoding='utf-8')
themes=(work/'envelope-themes.js').read_text(encoding='utf-8')
picker=(work/'envelope-picker.js').read_text(encoding='utf-8')
desk_images = ('arrival-desk.webp', 'arrival-mobile.webp')
css += '\n' + (work/'arrival.css').read_text('utf8') + '\n'
markup = (work/'envelope-wrap.html').read_text('utf8').replace(
    '<!-- gift-envelope:end -->', (work/'arrival.html').read_text('utf8')+'<!-- gift-envelope:end -->')
js = '\n'.join([sound, themes, (work/'envelope-wrap.js').read_text('utf8'), (work/'arrival.js').read_text('utf8')])
viewer_assets = dict(css=css, markup=markup, js=js)
# Only the desk opening fetches a photo on the web. Downloads work without a network.
for image in desk_images:
    data = base64.b64encode((work/image).read_bytes()).decode('ascii')
    css = css.replace('url("'+image+'")', 'url("data:image/webp;base64,'+data+'")')
assets = dict(viewer_assets, css=css)

def wrapper_assets(glass=False):
    if not glass:
        return assets
    return dict(assets,
                css=assets['css'] + '\n' + (work/'engine/glass.css').read_text('utf8'),
                js=assets['js'] + '\n' + (work/'engine/glass.js').read_text('utf8'))


def export_helper(glass=False):
    bundle = json.dumps(wrapper_assets(glass), ensure_ascii=False).replace('<', '\\u003c')
    return '\n'.join(['/* envelope-export:start */', sound, 'installCardOpeningSound();',
                      themes, picker, 'const GREETING_ENVELOPE_ASSETS=' + bundle + ';',
                      (work/'envelope-export.js').read_text('utf8'), '/* envelope-export:end */', ''])


helper = export_helper()
