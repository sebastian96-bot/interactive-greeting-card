---
name: greeting-card-studio
description: 在用户的 Windows 互动贺卡项目中，从一句创意、照片、插画或祝福制作、修改、导出和验收可拆信封的 3D 双页电子贺卡。适用于“做张贺卡”“给朋友做生日卡”“像星夜小熊或窗边小猫一样”“互动贺卡工作室”、新建主题、封面互动、手机阅读与收件人成品。支持先提创意或全自动制作。只想做普通海报、静态插画或聊天祝福时无需启用。 原 interactive-greeting-card。Turns a picture and a message into an interactive 3D greeting card, a folded card in WebGL whose foil or thick paint catches the light as you move, that opens to the message handwritten inside and turns over to its back, and can come alive with glowing lights, falling snow, floating hearts and parts that sway and react to a tap. Makes one self-contained HTML file that works offline and can be sent or hosted anywhere. Use it whenever someone wants a greeting card, e-card or digital card (birthday, Christmas, holiday, Valentine, Mother's Day, thank-you, wedding, anniversary, congratulations, get well), or wants to turn their own artwork, painting, illustration or photo into a card with a message inside, even if they never say interactive or 3D.
metadata:
  compatibility: Needs Python 3.8+ (Pillow recommended, numpy for the foil preview). Node with Playwright is optional, for screenshots and a check of what moves.
---

# 互动贺卡工作室

让收件人从第一幕、拆信、认识主角到读完祝福，感受到同一个故事。用中文交流，优先遵循本次要求。在本仓库根目录工作，先读 README.md，查看 `work/current-templates.json` 与 Git 状态，保留进行中的其他工作。

原 `interactive-greeting-card` 已并入本技能。项目贺卡沿用工作室流程和下文的本地制作默认偏好。独立制卡沿用下文的 [How to make a card](#how-to-make-a-card) 和 [参数说明](references/options.md)。其中 `scripts/`、`references/`、`assets/` 均相对于本技能目录。

## 先认清委托

- **直接制作**。一句主题就可以开工。根据场合和关系补齐风格、故事与简短文案，说明重要假设。未提供名字可留空，不虚构私人经历。只有关键信息确实缺失且会改变成品时再问。
- **先看方案**。用户说“先讲讲”“只给创意”时先回答，在要求的阶段停下。想共同选择时给 2–3 个有区别的场景，每个讲清封面、开卡后发生什么、核心互动和一句祝福。用户说“先说再做”时先说明，再按原请求执行。
- **修改、复用或导出**。只改指定内容。保留原文、设计、互动、旧稿和已有链接。先定位新引擎主题或旧模板的实际来源。不为一次修改迁移所有旧模板，不擅自重画用户的图片。

## 制作顺序

1. **想清楚故事。** 写出信怎样送达、拆信时看到的环境、封面动作、左页的下一幕、右页的落点。把最值得点的一处设计成可跳过的连续互动。先读 [美术与互动](references/direction.md)。
2. **看实际参考。** 新建主题先看 `outputs/window-snow.html` 和 `work/themes/star-bear/`。结合本技能的 [Interactive greeting card](#interactive-greeting-card) 和 [互动说明](references/living-cards.md) 理解材质、裁切、遮挡、互动和灯光。按本卡重测位置。项目用共享引擎封装编辑器和信封。
3. **建立独立主题。** 遵循 [构建与交付](references/production.md) 的路径和命令。新建可用 `scripts/new_theme.py`。主图优先，建立角色、服装、笔触、光源、色样和独立构图档案。需要生成或编辑图像时使用图像生成工具，以主图为视觉参考。用美术对照页检查整套，只重做有问题的部分。
4. **实现互动和版式。** 先配真实对象的动作、光和点击，再做主题专属互动。保留空白开卡、折痕特效、只在开卡时的轻柔纸声。正文可编辑，原文不擅改。手机默认居中展示完整双页，可放大阅读、切换插画、返回。默认使用已调小的透明玻璃控件。
5. **验收实际文件。** 草稿验证后再登记主题。按照构建指南用 `playwright-cli` 技能和 `scripts/verify.ps1` 从正式编辑器下载，打开下载件并亲自查看关键截图。逐一检查独有的动作、光效、误触和声音。修复问题后重新下载验证。交付独立 HTML，收件人只看和互动。
6. **交付与版本。** 默认只在本地生成文件。公开发布或外发前先获得授权。报告成品、体验方法、验证范围、提交号、未验证之处及发布结果。

## 开场与整套贺卡统一

- 新卡从点开链接或文件的第一帧就进入本卡场景。让画面里原有的光、天气或物件先动起来，自然引出递信动作。下载期间也延续这套画风，不插入统一等待页。纸飞机、脚印、书桌光影只在契合故事时使用。构思与慢网验收见[开场第一帧](references/direction.md#开场第一帧)。
- 以主图为准，逐项核对开场、背景、信封、火漆、封面、内页插画和信纸的笔触、材质、配色与光源。开场的角色沿用原来的轮廓、比例、服饰、表情和标志物，另画送信动作。复用通用动画时重做不合画风的素材。
- 让角色和场景决定信怎样到来。动作、光点和环境反应要有画面依据，信送到手中时对齐实际可拆信封的位置、图案和封蜡。比如星夜小熊穿蓝色针织衫、戴条纹生日帽，沿花丘走近，星光落在金色封蜡上。
- 每张新卡只制作一套开场。根据主图、故事和情绪自行选定最合适的动作与节奏，不做备选方案，也不用让用户挑选。从下载首帧到递信、拆信连贯过渡。保留预览、跳过、减少动态效果和独立更换信封。旧卡保留已有开场及用户选择。在手机和电脑上查看开场中段及交接帧，检查角色、遮挡、光线和裁切，确认拆信后没有残留。

## 新卡封面反光

所有新卡默认沿用星夜小熊调暗后的柔和反光。亮斑跟随当前鼠标或触点，卡片倾斜时也要对准。保留画面原有的灯火和互动光效。独立制卡、项目主题和复用旧模板制作的新卡都要按 [美术与互动](references/direction.md) 检查。

## 交付标准

- 保留每张卡的个性。新卡可以换角色、画风、火漆、光影、互动和文字，不沿用上一张的故事、网格或特效参数。
- 当用户给出特定媒介、静态效果、文字或交付形式，优先满足这些明确选择。背景与操作栏不能抢走正文的注意力。
- 自动脚本通过只能证明已检查的行为。美术一致性、手机可读性、实际反馈仍需看图和实测。缺少浏览器、图片、网络或授权时，完成可以验证的部分，并明确剩余限制。


# Interactive greeting card

## 本地制作默认偏好

制作带信封的互动贺卡时，开场也属于整套美术设计。先看主图，按本卡故事设计信的来路与递交动作，统一背景、角色比例与服饰、笔触、材质、色温、信封、火漆和内页。通用效果只复用机制，按主题调整画面和动效。让递来的信自然接上真正可拆的信封。新卡只做最契合主题的一套开场，支持预览与跳过，检查桌面与手机的完整过渡及导出成品。

用户要求后续制作的贺卡默认带封面点击互动。制作时先查看实际封面，根据图中的对象选择合适反馈，读 `references/living-cards.md` 定位和配置 `live`。小猫等角色可摆尾、动耳并冒爱心，花朵轻晃，礼物抖动并闪光，灯火被点击后变亮。默认复用雪夜提灯的互动机制。根据每张图的构图重新测量区域，给留白、开合按钮和手机触屏操作保留空间。检验点击各对象能触发对应反馈，并检查完整的开合和下载流程。只有对应图案存在时才设置该对象，用户指定静态效果或其他交互时遵循用户指示。

修改已有模板时，合并已有的 `live.movers`、`taps`、`glows` 和 `greet`。保留已配置的飘雪、窗格遮罩和其他互动。「窗边小猫」的红果花环被点击后应晃动并抖落积雪，新增角色或礼物互动后仍要验证这项效果和下载导出。

Make a card someone will want to play with: their picture on the front of a folded card that sways
on the page, catches a moving light in its foil or paint, opens with a tap to their message in
handwriting, and turns over to show its back. A short build turns a picture and a few settings
into **one HTML file** with everything inside it (picture, font, renderer), so it opens straight
from a file, works offline, and goes on any web host unchanged.

What's in this skill:

- `scripts/make_card.py` builds the page from the card data (JSON). It checks the data and explains
  any mistake before writing anything.
- `scripts/grid.py` draws a labelled pixel grid over the picture, cut exactly as the card cuts it,
  for reading positions off it (only needed for living effects and colour picks).
- `scripts/foil_preview.py` shows exactly what turns to foil, in magenta, so you can tune the foil
  before building (needs numpy).
- `scripts/snapshot.mjs` (optional, needs Node and Playwright) screenshots the front, inside and
  back, and with `--live` shows what moves on a living card and what each tap does.
- `references/options.md` lists every setting. `references/living-cards.md` explains how to make a
  card come alive. Read them when you need them, not before.

## How to make a card

### 1. Get the picture and the message

The two things you need from the person are the picture for the front and what to write inside.
If either is missing, ask for it, or offer to write the message for them (ask who it's for, and
from whom). Everything else has a sensible default, so don't make them answer a questionnaire;
pick well and mention the choices you made so they can change them.

Take the message as they give it. Don't polish their words unless they ask, but do put in line
breaks where a handwritten card would have them (a greeting on its own line, the sign-off at the
end); a line too long for the sheet wraps by itself, at about 20 letters. Up to about 60 words
reads large and comfortable; longer letters are written smaller, and past what fits, the end is
cut, so suggest trimming a very long one.

Several pictures make several cards on one page, dealt one after another with a dock to switch
between them. That suits a set of cards, or one card in a few designs to choose from.

### 2. Look at the picture and choose the finish

The finish decides how the front catches the light. Look at the picture before choosing:

| The picture | Finish | Notes |
| --- | --- | --- |
| A painting with brush texture (oils, gouache, acrylic, thick watercolour) | `paint` | The paint's own strokes stand up and glisten under the light. If it has gold paint, make that shine too: `foil.on: "colour"` with the gold picked. |
| An illustration, line art, lettering or flat design, especially on plain paper | `foil` | `on: "details"` stamps the lines and dark detail in foil; `"colour"` stamps one colour you pick (gold lettering, say); `"darks"` stamps the darkest shapes (silhouettes). |
| A photo | `print` | Printed on matte card. A thin foil `border` frames it nicely. Foil on a photo's details tends to look noisy. |

Foil colours: `gold` (classic, warm), `silver` (winter, weddings, cool palettes), `rose` (romance),
`copper` (autumn, rustic), `pink` (playful), `holo` (holographic, birthdays). Match the picture's
own palette and the occasion.

Check the foil with `foil_preview.py` before building (once the card data is written, step 5). What
you meant to be foil should come out solid, and nothing else caught. Two things often need it:

- What you want in foil shares its colour or darkness with things you don't, say gold lettering
  above flowers with gold centres. Keep the foil to a box round it with `foil.area`.
- The stock gold is pale and classic. Art drawn in a much deeper gold can have its own ink, so the
  foil matches it.

The Foil section of `references/options.md` has the inks, what `amount` does in each mode, and
`area`.

Paper (the inside, back and edges): `white`, `cream`, `blush`, `sage`, `sky`, `midnight`, or any
`#rrggbb`. If the picture is drawn on plain paper, the card takes that paper by default, which
usually looks best.

The card is cut from the picture's middle to its shape: `portrait` (5:7, the default), `square`,
`landscape` (7:5), or `original` (the picture's own shape, within limits). Use `landscape` for wide
pictures. If the subject sits near an edge, run `grid.py` to see what the cut keeps.

### 3. Add effects for the occasion (optional)

These need no positions, so add them freely when they suit the card:

- `snow`: flakes drift down over the front (winter, Christmas)
- `hearts`: little painted hearts float up off the picture now and then (love, Valentine's, Mother's Day, weddings)
- `fireflies`: soft lights wander over the lower part (summer nights, dreamy scenes)
- `shootingStars`: a star streaks across the top now and then (night skies)
- `sparkle`: points of the foil catch the light and twinkle (any foil card)

One or two effects is plenty; more gets busy.

### 4. Bring it alive (optional, and the best part)

A card can do much more: the lantern in the picture glows and flickers and flares when tapped, the
sun throws rays, a cat's tail swishes and hearts rise off it when it's petted, branches sway and
drop their snow, scarves flutter in the breeze of the pointer. That needs positions on the
picture, which you read off `grid.py`'s grid. Read `references/living-cards.md` and follow it.

Do it when the person asks for the card to be alive, animated or interactive, or when the picture
has obvious lights (candles, lanterns, the sun, the moon, lit windows) or characters. It takes a
while, so for a quick card offer it as a next step instead.

### 5. Write the card data

Save it as JSON next to the picture. One card:

```json
{
  "title": "Happy birthday, Ellie",
  "image": "ellie-birthday.jpg",
  "alt": "A watercolour of a fox in a meadow of poppies.",
  "name": "Fox and Poppies",
  "finish": "foil",
  "foil": { "colour": "rose", "on": "details", "amount": 0.12 },
  "paper": "cream",
  "message": "Dear Ellie,\nHappy birthday to my favourite person.\nHere's to your best year yet!\nLove, Nora",
  "signature": ["Made with love by", "Nora"],
  "effects": { "hearts": true, "sparkle": true }
}
```

`alt` describes the front for screen readers; always write one. `name` goes on the back as small
print unless `back` or `signature` says otherwise. Several cards go in `"cards": [ {...}, {...} ]`,
with `title` and `page` at the top. Every setting is in `references/options.md`.

### 6. Build it

```bash
python scripts/make_card.py card.json --check      # checks the data, prints the card's pixel size
python scripts/make_card.py card.json -o card.html
```

Paths in the JSON are relative to the JSON file. For a quick card there's also a one-line form:

```bash
python scripts/make_card.py --image front.jpg --message "Happy birthday!" --finish foil --foil gold -o card.html
```

If the script reports an error, it says what's wrong and how to fix it. Warnings (a missing
message, a setting it doesn't know, a position off the card) still build, but fix them.

### 7. Check it

If Node and Playwright are available, look at the card before handing it over:

```bash
node scripts/snapshot.mjs card.html shots/
node scripts/snapshot.mjs card.html shots/ --live   # a card that comes alive: also checks what moves
```

This writes the front, the front with the light held over it (`front-lit`: the foil or paint
catching the light), the inside and the back as PNGs. Look at them: is the message easy to read,
does the foil look stamped rather than speckled, is the picture cut where you expected? Adjust and
rebuild; each round is quick. Without a browser, say plainly that you couldn't preview it (the foil
preview still works).

### 8. Hand it over

Give the person the HTML file and tell them how to use it:

- Open it in any browser to see the card. Tap it (or press O) to open it; drag it sideways (or
  press T) to turn it over.
- To send it, put it online and share the link: GitHub Pages, Netlify Drop or any static host
  takes the file as it is. Or send the file itself; it works offline.
- It's one to two megabytes, almost all of it the picture.

Mention what you chose (finish, foil, paper, effects) in a sentence, so they can ask for changes.

## Good to know

- Phone photos are turned the right way up and big pictures are shrunk (with Pillow). Transparent
  areas become white. HEIC photos need converting to JPEG first unless Pillow can read them.
- The handwriting is Caveat, embedded in the page. It covers Latin, extended Latin and Cyrillic;
  other scripts (Vietnamese, Greek, CJK) fall back to the device's own handwriting font.
- Without WebGL, the page still shows the picture and the message, flat.
- The page is light-themed by design: the card sits on white with soft shadows.
- To change how the cards look or behave beyond these settings, the renderer's source is in the
  skill's GitHub repository (`renderer/`), and rebuilding it replaces `assets/greeting-card.js`.
