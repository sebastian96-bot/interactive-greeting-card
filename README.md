# 星夜邮局 · 互动贺卡工作室

[![今晚的星星，分你一半。点击拆开星夜小熊的信](previews/hero.jpg)](https://sebastian96-bot.github.io/interactive-greeting-card/examples/star-bear.html)

[逛作品集](https://sebastian96-bot.github.io/interactive-greeting-card/) · [选一款模板写信](https://sebastian96-bot.github.io/interactive-greeting-card/outputs/gallery.html) · [查看制作 Skill](skills/greeting-card-studio/SKILL.md) · [下载完整项目](https://github.com/sebastian96-bot/interactive-greeting-card/archive/refs/heads/main.zip)

点一下火漆，抽出画着星空的卡片。轻触蛋糕上的烛火，许个愿，再点一次，等流星划过。点空白处，就能读到写在里面的信。

## 四封可以亲手拆开的信

点击封面拆信，点空白处翻开贺卡。

| [星夜小熊](https://sebastian96-bot.github.io/interactive-greeting-card/examples/star-bear.html) | [向日葵](https://sebastian96-bot.github.io/interactive-greeting-card/examples/sunflowers.html) | [羊角里的初日](https://sebastian96-bot.github.io/interactive-greeting-card/examples/first-sun.html) | [圣诞特别行动](https://sebastian96-bot.github.io/interactive-greeting-card/examples/operation-noel.html) |
| :---: | :---: | :---: | :---: |
| [![星夜小熊](previews/star-bear.jpg)](https://sebastian96-bot.github.io/interactive-greeting-card/examples/star-bear.html) | [![向日葵](previews/sunflowers.jpg)](https://sebastian96-bot.github.io/interactive-greeting-card/examples/sunflowers.html) | [![羊角里的初日](previews/first-sun.jpg)](https://sebastian96-bot.github.io/interactive-greeting-card/examples/first-sun.html) | [![圣诞特别行动](previews/operation-noel.jpg)](https://sebastian96-bot.github.io/interactive-greeting-card/examples/operation-noel.html) |
| 点两次烛火，看流星 | 点花朵，等蓝蝶停下 | 点红日，许个新年愿望 | 点金色指纹，解锁密件 |

## 写一张自己的卡

1. 打开[模板册](https://sebastian96-bot.github.io/interactive-greeting-card/outputs/gallery.html)，点击喜欢的封面进入编辑器。
2. 改称呼、正文和落款，选择信纸、背景、信封和开场动画。预览后点击「下载贺卡」。
3. 把下载的 HTML 文件发给朋友。朋友用浏览器打开文件，离线也能拆信。手机上打开双页贺卡，轻点「放大阅读」即可看清正文。

编辑器会把草稿保存在当前浏览器。公开版没有登录或短链上传功能，分享文件前请先检查内容。请不要把私人贺卡提交到公开仓库。

![星夜小熊展开后的插画和信纸](previews/inside.jpg)

## 在 Codex 中使用 Skill

下载并解压整个仓库，或执行下面的命令。只用现成模板时，直接打开 `index.html` 即可，无需安装开发依赖。

```powershell
git clone https://github.com/sebastian96-bot/interactive-greeting-card.git
Set-Location interactive-greeting-card
```

在 Codex 中打开仓库，直接指定 [SKILL.md](skills/greeting-card-studio/SKILL.md) 作为制作说明。也可以在仓库根目录运行下列命令安装到个人技能目录，重新打开会话后使用 `$greeting-card-studio`。如果本机已装同名技能，先比较两个版本。

```powershell
$skills = Join-Path $HOME '.codex/skills'
New-Item -ItemType Directory -Force -Path $skills | Out-Null
if (Test-Path "$skills/greeting-card-studio") { throw '已有同名技能，请先比较版本' }
Copy-Item -Recurse -LiteralPath skills/greeting-card-studio -Destination $skills
```

> 用 $greeting-card-studio 做一张雨天小猫贺卡。点窗上的雾气，露出一盏小灯。翻开后写着「今天不用赶路。雨停之前，坐我旁边吧。」先给我两种封面构图。

`greeting-card-studio` 已包含原 `interactive-greeting-card` 的脚本、字体、渲染器和示例，只需安装一次。制作带信封和编辑器的主题时，请在完整仓库中工作。新主题的插画需自行提供或使用图像生成工具制作。

若只想把一张图和祝福做成独立 HTML，可在 [技能目录](skills/greeting-card-studio/) 中按[独立制卡说明](skills/greeting-card-studio/SKILL.md#how-to-make-a-card)运行 `scripts/make_card.py`。烫金预览另需 NumPy。

## 从源码构建

下面以 Windows PowerShell 为例，需 Python 3.10+、Pillow、Node.js 和 npm。浏览器验收另需 `playwright-cli.cmd` 和 Chrome。

```powershell
python -m pip install Pillow
$renderer = (Get-Item work/letter-src/*/renderer).FullName
npm.cmd ci --prefix $renderer
python -X utf8 work/test_theme_engine.py
python -X utf8 work/theme_engine.py
# 安装浏览器验收工具后，可检查实际下载件
npm.cmd install -g @playwright/cli
& ./skills/greeting-card-studio/scripts/verify.ps1 -Theme star-bear
```

- [星夜小熊](work/themes/star-bear/)、[向日葵](work/themes/sunflowers/)、[羊角里的初日](work/themes/first-sun/) 和 [圣诞特别行动](work/themes/operation-noel/) 均可从源码重建。`card.json` 存文案，`theme.json` 管信纸与取景，`interactions.json` 定义光源、触摸范围、许愿、蓝蝶飞行和指纹解锁等互动。
- [主题引擎](work/theme_engine.py) 把插画、字体、编辑器和 WebGL 渲染器组合成一个 HTML 文件。[信封组件](work/envelope-export.js) 在下载时包装只读贺卡。
- [示例贺卡](examples/) 由编辑器下载生成。重建主题后，重新下载才能更新对应的演示文件。
- [美术与互动](skills/greeting-card-studio/references/direction.md) · [新建主题与验收](skills/greeting-card-studio/references/production.md) · [上游渲染器源码](work/letter-src/)

项目代码和自编 Skill 采用 [MIT](LICENSE)。插画、字体、音乐和第三方组件的来源与使用范围见 [第三方说明](THIRD_PARTY.md)。
