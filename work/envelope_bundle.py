"""Shared offline envelope, picker and sound for editors and saved cards."""
from pathlib import Path
import re,json
root=Path(__file__).resolve().parent.parent
work=root/'work'
css=(work/'envelope-wrap.css').read_text(encoding='utf-8')
texture=re.search(r'background-image:(url\(.*?\));',css).group(1)
css=':root{--paper-texture:'+texture+'}\n'+css
sound=(work/'card-opening-sound.js').read_text(encoding='utf-8')
themes=(work/'envelope-themes.js').read_text(encoding='utf-8')
picker=(work/'envelope-picker.js').read_text(encoding='utf-8')
assets=dict(css=css,markup=(work/'envelope-wrap.html').read_text(encoding='utf-8'),js=sound+'\n'+themes+'\n'+(work/'envelope-wrap.js').read_text(encoding='utf-8'))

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
