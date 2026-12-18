# 月团团的冬日玩具箱

2026-12-18 从 `5f96de9` 接手，已快进核对远端 main。正式版 101 关，810 件装扮。九件原玩具在 1024×650 的新隔离 Chromium 逐件触摸，换轮、双指、取消和撤回通过，原有 139 项逻辑通过。原架子是一屏 3×3，部分图标看不出兔子会怎么回应。反复玩的直接反馈以家长提到的装饰蛋糕、吹蜡烛和换装为依据。没有新的真人试玩结论。

## 玩法筛选

本轮实际读取了 [Sago Mini Snow Day](https://sagomini.com/apps/snow-day/) 的堆雪人与自由装饰介绍、[Road Trip 设计师说明](https://sagomini.com/article/road-trip-letter-to-parents/) 的直接控制、随时停下清洗及无时限原则和 [W3C 对拖动替代动作的说明](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)。这些是文字资料，没有安装竞品。结合[原玩法库](../classic-game-fragment-library.md)及旧玩具实触，另画[三行十二格分镜](board.svg)。下列动作与场景为本次设计，所有场内物件均免费。

|候选|动作依据与取舍|实物关系、重玩与失手|
|---|---|---|
|星光滑冰|借鉴 Road Trip 可直接带动角色。孩子直接在冰上画弯，兔子压刃、转身，碰星奏音，去掉赛道与倒计时。|线路长短和转向影响滑痕，换星位，停手即可改道，不要求逐一吃星。|
|泡泡温泉|清洗停靠点加实物洗澡玩具。搓出泡沫，再冲掉，还能按小鸭玩水。区别于擦雾露图。|看泡泡从哪长、哪消失；可以反复洗，按当前剩余位置重教，没擦到不丢进度。|
|堆堆雪兔|取 Snow Day 堆雪人与自由装饰主题。推滚改变球大小、托头、试配件，月团团跟着出力。|分段滚、比较大小，换起点、装饰和样式，拖回可改，放偏能接着推。|
|雪地接礼物|旧 48～52 关已经可以横移接果。|舍弃，只增加下落物种类无法改变动作。|
|冰糖串|旧穿珠和生日蛋糕都能拖摆。|舍弃，避免和正式喂食、口粮混淆。|
|灯笼追萤火|已有影戏、泡泡和手电引路。|舍弃，窄屏持续追小目标难以照顾手指遮挡。|

## 分镜评审与取舍

[Neon 设计报告](design.md)正确辨认亮黄小鸭、粉红围巾和左上月亮。只发新分镜与简短操作说明，未开放工具。采用停指短收尾、花洒海绵小鸭常驻、搓冲能反复、半途放下雪球、身顶预览、配件放回。保留单屏四列，实测间距和最小触区后再决定是否翻页。保留小手、普通话、重听、撤回十步、换轮和直接回家。无正式题，不写入钱包或衣柜，延续玩具离场及刷新复位、已记探索保留的规则。

## 散步实触与设计

家长反馈散步没什么乐趣。1024×650 下把兔子从约 (79,398) 拖到 (510,500)，松手回到 (79,398)。三个脚印逐个到访，直接拖每件景物都没改变位置，轻触后短暂变大。整趟只记录了三次 visit 和三次 look。

[散步分镜](walk.svg)借用直接推着玩具车走的控制感，再把沿途材料变成可重玩的乐器、花园和鱼池。放弃走完三站自动领奖、进站二级菜单和限定次序，保留旧脚印、点景和 lastStop。移动方向改变踏音顺序、花和蝶可结伴、倒回去还能再试，昼夜改变同一条路的色光与细节。场景不计分、不提问。

[独立设计复核](walk-design.md)辨认出三色蘑菇和三条鱼。采纳直接摸景和带兔路过都能有回应、踏音乐符升出手指、鱼绕指游、太阳可点且明暗切换有实物变化、同处可反复玩、闲时轻示范。是否会主动发现和重玩仍需观察。

## 可以怎样玩

| 白天出发 | 踩一段曲子 | 带花和蝶坐荷叶 |
| --- | --- | --- |
| ![刚进花园](images/walk-day.png) | ![蘑菇音符升到脸上方](images/walk-song.png) | ![换上雪绒兔装扮的夜游](images/walk-night.png) |

[旧版散步入口](images/walk-before.png)只能选三个停靠点。现在拖兔子或点路都可以停在中途。手指拂过花苞、带蝴蝶飞上耳朵、倒回来弹三个蘑菇，反方向能听到另一串音。到了鱼塘，摸水会有鱼群跟游，带兔子下水才坐上荷叶。点太阳变成有萤火虫的夜晚，再点月亮切回白天。只记最后落脚点、昼夜、花、蝶等少量状态，旧档从原脚印起步。

| [十二格玩具架](images/shelf.png) 左列 | 动作和变化 |
| --- | --- |
| ![星光滑冰](images/ice.png) | 点到冰上挪一小段，或带着团团滑弯。点亮三颗星后出现下一组，滑痕换色，可以不离场继续。 |
| ![泡泡温泉](images/foam.png) | 海绵在碰过的地方起泡，花洒沿途冲净。也能分次点洗。摸摸兔子甩水，试着把[小鸭捏到左边喷水](images/duck.png)。 |
| ![堆堆雪兔](images/snow.png) | 分几次推雪球、托起放上去，兔耳和帽子可以互换，围巾和蝴蝶结也能换，空格有轮廓提示。穿好后点雪兔一起跳。 |

保留九件旧玩具、当前穿戴、重听小手和返回。十步撤回只在当次玩具内有效，退出玩具或刷新后重新开始。蘑菇蹦床、风筝、吊床、小船、印章和雨云加了远景。静态背景不随每次手指移动重建。

## 评审后做了哪些修改

| 新材料和独立反馈 | 复现、调整与后续证据 |
| --- | --- |
| [散步一](walk-r1.md) · [原音符位置](images/walk-note-1.png) | 音符压脸，首次下水前看不见荷叶。调整音符前后层次，加空荷叶、花苞的开合和耳边蝴蝶的独立触区。 |
| [散步二](walk-r2.md) · [调整后仍压手](images/walk-note-2.png) | 上移三色音符，重拂同色花保留手中的花。给鱼、荷叶和蝴蝶留出屏边空间。 |
| [散步三](walk-r3.md) · [右岸复现](images/walk-pond-3.png) | 用多个耳边落点避开脚印，鱼群随荷叶和手指位置让开，荷叶右界收至画幅 866/1000，水纹向内。重复触花能看到重新合苞。[联合复核](toys-r3.md)再次核对右岸。 |
| [玩具一](toys-r1.md) · [花洒贴边](images/rinse-1.png) | 下移花洒和兔子，加水珠与摇摆小鸭，滑完给新星，堆头前配件变暗。 |
| [玩具二](toys-r2.md) · [小鸭与海绵相挤](images/duck-2.png) | 旧冰痕淡出，新星错位，鸭子左界从 278 调到 320。配饰分色，空木格保留轮廓，可以拖回。 |
| [玩具三与散步四](toys-r3.md) | 复核滑冰换线、小鸭左界、卸装和池岸。再用触摸查图格缝，发现 Chromium 会把缝中点按派给邻格，现仅在选玩具时核对真实落点。 |
| [玩具技术建议](toys-tech1.md) | 撤回停音，空花洒预览不写存档，自动续滑后手动换轮沿用当前轮号，完成后念出下一句。捏鸭和同一件玩具反复探索仍属合法陪玩。玩具局面本来不落盘，未引入持久化撤回或数学进度。 |
| [散步技术建议](walk-tech4.md) | 用线段与椭圆求交补齐快速擦过池边的漏判。划出太阳再回原位不切换，连点蝴蝶原处的天空不移动兔子。关于第一脚印会把自由蝴蝶挤到花上的猜测，与实际坐标不符。蝴蝶限高到 y=255，第一脚印中心 y=363，相差至少 108，大于 98 的纵向半径。保留原逻辑，补上全幅网格的读档一致性和触区测试。 |

### 评审范围和可追溯记录

本机 CodeMaker Hub，通过 agent-discuss 只读评审。Neon 看了本轮两张分镜，实装时只读操作简述与隔离触摸场面的前景 SVG，部分渐变、背景和顶栏有简化。Claude 只读相关代码片段、测试摘录和操作画面。未提供真实存档或凭据。没有将这次新增的关卡排序交给外部模型。上面的 PNG 是留给家长和接手者看的完整试玩截图。

- Neon 实际模型 `gemini-4-neon`，任务 `16b8488b1b51`，会话 `a0734797-a6de-46d1-9607-8a353a048145`。8 轮完成，合计 614.292 秒。
- Claude 请求 `claude-haiku-5-5`，通道回报 `claude-haiku-5-5-zen`。任务 `e2c09a472669`，会话 `9a1840f0-84e9-4630-8cfa-9302db5ed496`。玩具 277.465 秒、散步 241.705 秒，均完成。技术建议逐条本地核查。
- 此前 Opus 和 Sonnet 两次请求分别在 4.355 秒和 5.088 秒返回 HTTP 400 model_not_supported。失败调用保留在[逐轮记录](runs.json)，未算入有效评审。记录中的 `sha256` 是当轮输入字节摘要，`reportSha256LF` 是归档报告按 UTF-8、LF 换行读取的摘要。

## 关卡顺序

以“获得过胡萝卜算玩过”为准。用原始 ID 关联历史正数首通或复玩流水，旧流水没有关号时由同一局回查。已结算的正数奖励也能作为证据。初始赠送、消费、零额、只有答题或只点进关卡都不算。首页先排尚未领过的，再排已领过的，每组各自按显示关号从小到大。分组后按原有容量分页，空位从后面补齐。没有新增需要迁移的排序字段。

| [只剩六关没领过](images/home-late.png) | [全部领过后的长标题](images/home-paid.png) |
| --- | --- |
| ![24、32、35、52、95、101 之后接 1 和 2](images/home-late.png) | ![对勾放回关号一行，副标题和奖励分开](images/home-paid.png) |

- 从新档以触摸完成前三关，拿到 3、5、8 根，回家第一张依次是第 2、3、4 关。含领养礼余额 19，8 次作答中 7 次正确。
- 用家长界面导入已经用完当日复玩额度的合成备份，[第一页](images/home-first.png)是 4、6、9、10、11、15、17、18。遍历 20 页，101 张卡无遗漏或重复。显示第 26 关移到第二页后，重开仍能续玩。换用只剩六关未领和全通的备份再次验证。
- 显示第 35 关胜利只入账一次，4 根。另一局丢光园粮，真实余额不变，没有首通入账，能重试。存档 ID 35 对应显示第 36 关，ID 63 对应显示第 35 关，已领取的两张卡按 35、36 次序留在最后。

## 本地验证及限制

[测试摘要](checks.json)汇总自动检查，未收录存档和原始事件。前台触摸和合成存档只在 Playwright 临时上下文中完成，未接触家庭数据。

- 160 项 Node 测试通过。Chromium 用 CDP 模拟拖动、快划、点按、两指、取消、失捕、后台和重入。WebKit 验证点按路径。两种引擎都查了 1024×650、1024×768、1180×820、1366×1024 横屏。原九件玩具、喂食、聚会、衣柜、合奏和家长 JSON/CSV 导出分别回归。模拟写入失败时锁定交互，不继续重试。另用七槽雪绒兔装扮走完一次。
- 新增 20 条[普通话音频](voice-clips.json)，总长 77.256 秒，原 992 条映射不变。Chromium 渲染 19 种音效，检查同音限频、静音、旁白压低音效和恢复。测试脚本将媒体播放请求与实际播放事件分开记录。
- 整个语音库放进单个脚本时，Windows WebKit 的首次导航超过 60 秒。同一程序去掉音频约 0.23 秒出现开始按钮。每 8 条分一个脚本后，经本机 HTTP 打开单文件约 1 秒出现入口，恢复原 7.5 秒测试超时后能完整试玩。校验器逐项核对单文件中的 1012 条音频字节。
- 源码与静态目录在 Chromium 和本机 WebKit 都观测到 13 条不同的流程语音实际起播。单文件在 Chromium 也有 13 条，未请求额外资源。Windows WebKit 对同一 MP3 的 data URL 和 Blob URL 均返回媒体错误 4，使用独立 HTTP 地址时可播放。该环境既没有 Web Audio 也没有语音合成接口，单文件只验证触摸、提示和存档。首次不支持时提醒一次，避免每句都让孩子点重听。
- 尚无真 iPad 或儿童试玩。需要重点观察第一次出声、切后台回来、手指遮挡、池岸系统手势和孩子会不会主动再玩。真实兴趣和听感没有用截图或自动化代替。

### 复跑

在项目根目录运行。先在另一个 PowerShell 窗口设定 `$env:PORT='4174'` 和 `$env:AOAO_PREVIEW_HOST='127.0.0.1'` 后启动 `npm start`。隔离测试要求 Python Playwright 及对应浏览器。

```powershell
npm test
npm run build
node scripts/release.mjs
node scripts/check-release.mjs
python -X utf8 scripts/test-home-order.py test-results/order chromium
python -X utf8 scripts/test-adventure-full-touch.py test-results/first-three
python -X utf8 scripts/test-garden-challenge.py test-results/garden35
python -X utf8 scripts/test-moon-winter.py test-results/play chromium
python -X utf8 scripts/test-moon-box-layout.py test-results/layout chromium
python -X utf8 scripts/test-moon-box.py test-results/nine
python -X utf8 scripts/test-moon-box-replay.py test-results/replay
python -X utf8 scripts/test-moon-box-safety.py test-results/safety
python -X utf8 scripts/test-pet-companion.py test-results/pet
python -X utf8 scripts/test-moon-box-build.py test-results/outputs
python -X utf8 scripts/test-action-audio.py chromium test-results/audio
$env:PLAYWRIGHT_BROWSERS_PATH="$PWD/.tools/pw-browsers"
python -X utf8 scripts/test-moon-box-layout.py test-results/layout webkit
python -X utf8 scripts/test-action-audio.py webkit test-results/audio
python -X utf8 scripts/test-home-order.py test-results/order webkit
python -X utf8 scripts/test-moon-winter.py test-results/play webkit
```

排序和冬日试玩可用 `MOON_URL` 指向同一预览下的 `dist/` 或 `release/`。冬日试玩支持 `MOON_WIDTH` 取 1024、1180 或 1366。仅在有源码模块的页面设 `MOON_DRESSED=1`，以临时档检查七槽装扮。
