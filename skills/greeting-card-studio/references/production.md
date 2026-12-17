# 用项目引擎制作和验收

以下命令在 Windows PowerShell 中执行。请把 `$id`、标题和文件名换成本次内容。`$S` 指当前技能的实际安装目录。需要 Python 3.10+ 与 Pillow、Node.js、项目渲染器依赖和 Playwright CLI。若命令报错先解决原因，验证成功后再交付。

## 1. 确认来源

```powershell
# 从克隆的仓库根目录运行
$S = Join-Path $PWD 'skills/greeting-card-studio'
$id = 'rain-cat'
git status --short
Get-Content -LiteralPath work/current-templates.json -Encoding utf8
```

- `engine` 中的模板从 `work/themes/<id>/` 构建。共享界面、编辑器、阅读和玻璃样式在 `work/engine/`，互动渲染器在 `work/letter-src/*/renderer/src/`，包装入口为 `work/envelope-export.js`。共享改动要回归已有主题，主题专属效果用配置控制。
- 旧模板是可编辑的 HTML 快照，请保留原版并另存成品。
- 新卡用下列命令。已有同名主题时检查来源，禁止为重跑脚本删除原目录。脚本只创建四个配置文件，不登记模板。已有正文可加 `--message-file` 指向 UTF-8 文件。

```powershell
python -X utf8 "$S/scripts/new_theme.py" $id --title '雨天小猫 · 给你留一盏灯'
New-Item -ItemType Directory -Force -Path "work/dist/$id" | Out-Null
```

## 2. 完成四个配置和独立图稿

对照 `work/themes/star-bear/` 理解现有字段，不从其他卡的 HTML 提取引擎。

新卡只设计一套开场。根据主图和故事自行决定如何把信送到收件人面前。用 `--arrival` 指定最接近的基础动作，或在 `theme.json` 顶层设置 `singleArrival`。可用 `paper`（信笺飘入）、`desk`（桌面揭晓）或 `courier`（角色递信）。默认值为 `paper`。只为选定的动作适配本卡的画面与节奏。预览和实际下载时检查开场一致，更换信封不改变开场。旧主题未设置该字段时保留原有选项。

- `card.json` 填写标题、封面与内页描述、图库图注、互动简介、正文、背面文字和材质。编辑器用 `message` 初始化正文。保留用户原文，检查祝福、称呼与落款有没有重复。
- `art.json` 按 [美术与互动](direction.md) 逐项写清 `style` 和七份 `briefs`。将主图放入主题目录，按主图实际像素在 `samples` 写取色点，如 `{"天空":[58,290]}`。下方第一条命令为单张关联图输出参考信息，按需替换 inside。生成或编辑关联图时实际附上主图。七份 WebP 都放到主题目录，信封预留编码开销，控制在 1.5 MiB 以内。
- `theme.json` 改成此次的字色、称呼、署名、纸色、印章、套装说明、环境和按钮配色。保持 set、paper、background 各自独立。`framing` 依次为默认、宽高比不超过 7/5、1/1、31/50 时的背景取景百分比 [x,y]。`envelopeTheme` 的 `star-bear` 是沿用现有插画信封的兼容标识，`starEnvelope` 装载本主题的 envelope.webp。检查默认月亮火漆是否合适。切换到纯色预设会失去独立插画。新增火漆样式时检查本地包装与线上展示页的兼容性。
- `interactions.json` 直接作为 `card.live` 使用。先画网格，再填写光源、移动部件、点击区、登场动作及专属互动。网格的 shape 与卡片一致，长边 1280，和浏览器点击坐标分开计算。`kick` 和 `greet` 引用的对象需在 `movers` 中定义。更换或裁切图片后重新量取。

```powershell
python -X utf8 work/art_review.py $id --brief inside
python -X utf8 "$S/scripts/grid.py" "work/themes/$id/cover.webp" --shape original -o "work/dist/$id/grid.png"
```

## 3. 先验草稿，再正式构建

```powershell
python -X utf8 work/art_review.py $id
python -X utf8 work/theme_engine.py $id --preview
& "$S/scripts/verify.ps1" -Theme $id -Preview
```

构建时自动调用 `work/build-cat-opening.cjs --theme`。若缺依赖，先查渲染器目录的包清单与锁文件。按项目约定使用 `playwright-cli` 技能和 `playwright-cli.cmd`，每次使用任务专属命名会话。查看 `work/dist/<id>/art.html` 和验收目录里的截图。若 CLI 直接打开本地文件受限，先 open about:blank，再用 run-code 让 page.goto 打开本地文件 URL。完成后关闭自己的会话。

目视对照主图、六份关联图与实际排版，复核互动和信封，解决问题后重建。确认通过才用对照页本次输出的校验码执行 `python -X utf8 work/art_review.py $id --approve 实际校验码`，随后运行 `python -X utf8 work/art_review.py $id --check`。不能沿用别卡的 review.json 或自动批准未看的图。

按现有格式将 `<id>.html` 分别加入 `work/current-templates.json` 的 engine 与 templates 各一次。检查正式构建后的模板册入口。

```powershell
python -X utf8 work/theme_engine.py $id
python -X utf8 work/test_theme_engine.py
& "$S/scripts/verify.ps1" -Theme $id
& "$S/scripts/verify.ps1" -Theme $id -WebKit
```

## 4. 验收下载件

`verify.ps1` 针对共享引擎的双页阅读界面。默认从 `outputs/<id>.html` 打开编辑器并实际下载。`-Preview` 改用草稿。每次启动独立会话并输出 `work/dist/<id>/card-…/`，其中有 recipient.html、各阶段截图和 result.json。`-Recipient` 直接检查指定成品，跳过下载。失败先看报错和截图。

- 检查火漆能点、只拆一次信封、收件人附加 `#edit-letter` 仍只读、默认封面、展开合上再开、重播。检查 390×844、320×568、844×390、1280×800 的折痕位置与页面宽度，窄屏阅读、切换插画与返回。还要目视看双页是否完整、文字有无截断、玻璃按钮和火漆是否遮挡。WebKit 模拟不能代替真机。
- 可加 `-Probes work/dist/<id>/taps.json`。数组中的 x、y 是 390×844 视口的 CSS 像素。每次点后检查是否开卡，默认保持合上。wait 单位为毫秒。wish 可选，仅检查小熊的烛火状态。以下示例只适用于当前小熊，测试许愿、吹灭和中途开卡。

```json
[{"x":197,"y":401,"wish":"waiting"},{"x":197,"y":401,"wish":"blown","wait":950},{"x":195,"y":225,"open":true}]
```

- 对新互动另外验证正确反馈、完整收尾、连续点击、跳过和重置。补测拆信跳过、拖动与翻背、声音、不同字数、横竖屏切换和无 WebGL 降级。旧模板按实际界面另测。验收中发现问题回到源文件修复并重新导出。

## 5. 保存与交付

将验收通过的下载文件另存到 private/。检查差异，保留其他工作。默认本地交付，不提交私人信件或发布凭据。公开版无账号或短链服务。
