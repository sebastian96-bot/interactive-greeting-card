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

def star_delivery(bundle):
    folder = work/'themes/star-bear'
    return dict(bundle, css=bundle['css']+'\n'+(folder/'delivery.css').read_text('utf8'),
                js=bundle['js']+'\n'+(folder/'delivery.js').read_text('utf8'))

def scene_delivery(bundle):
    return dict(bundle, css=bundle['css']+'\n'+(work/'scene-delivery.css').read_text('utf8'),
                js=bundle['js']+'\n'+(work/'scene-delivery.js').read_text('utf8'))


def wrapper_assets(glass=False, delivery=None):
    bundle = assets
    if delivery == 'star-bear':
        # The theme carries its own desk, so omit the generic desk photos.
        bundle = star_delivery(viewer_assets)
    elif delivery in ('sunflowers', 'operation-noel', 'first-sun'):
        bundle = scene_delivery(viewer_assets)
    if not glass:
        return bundle
    return dict(bundle,
                css=bundle['css'] + '\n' + (work/'engine/glass.css').read_text('utf8'),
                js=bundle['js'] + '\n' + (work/'engine/glass.js').read_text('utf8'))


def export_helper(glass=False, delivery=None):
    bundle = json.dumps(wrapper_assets(glass, delivery), ensure_ascii=False).replace('<', '\\u003c')
    return '\n'.join(['/* envelope-export:start */', sound, 'installCardOpeningSound();',
                      themes, picker, 'const GREETING_ENVELOPE_ASSETS=' + bundle + ';',
                      (work/'envelope-export.js').read_text('utf8'), '/* envelope-export:end */', ''])


helper = export_helper()
