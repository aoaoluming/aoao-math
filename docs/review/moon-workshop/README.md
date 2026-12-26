# 露珠花房与月团团美术

2026-12-26，从 bcb5805 开始。家长选择了美术迭代和一个有深度的新玩法。保留 50 章、250 关、52 件原有玩具与经济规则。美术投入 20%、新玩法 15% 是规划比例。

## 实触与设计取舍

先在隔离的 1024×650 横屏用真实触摸事件试过小水车的弯管、积木搭桥、换车、夜游九种下方玩具和分礼物。原先积木背景只有圆日、云和山，长砖用途不易区分。九种夜游有不同玩法，背景是相同的星空山坡，缩图重复。原有花盆水渠能拨闸给两盆花浇水，小水车靠旋转管道接通。以下设计只借用亲手玩过的本项目动作和生活中常见的玩水原理。

| 方案 | 动作与关系 | 取舍 |
| --- | --- | --- |
| 露珠花房 | 点云放水、拨动两层叶子、让经过的水触发翻面。孩子能观察同一滴水的路线和六滴水的分配 | 采用。先试一滴，随后试连下雨与轮流分，最后可按花盆上的愿望尝试分水。没有限时或扣分 |
| 水管拼装 | 旋转接通、预测出口 | 已有小水车，旋转接通后可调的地方少 |
| 继续加一条车道 | 选门、试车、改桥 | 之前已经交付试车，这轮深化环境和反馈，保留原碰撞规则 |

[本轮分镜](design.txt)。项目要求的外部 Neon 首审在发出前被自动审批拦截，原因是没有对外发送未公开的玩法和美术设计的明确授权。未重试、未转交其他外部模型。没有外部设计报告、会话或审核结论。以下以本机分镜走查、模型测试和隔离触摸验证为依据，不能代替外部复核或真实儿童陪玩。

本机分镜检查的决定如下。

1. 只保留一条主线。首页花房为单独的免费创作入口。第一手点云就可以浇花，不要求读字或先开任何开关。
2. 叶子高低改变路线。轻点想压低的一边或按住上下拖，拖拽中暂停当前露珠。蝴蝶翅膀的开合区分自动翻面与固定方向，不靠颜色。叶子改变时不能凭空增加或减少水量。
3. 自由玩和花愿各保留自己的摆法。收回一滴、全部回云、撤销都允许重试。只在孩子主动换愿时更换图样。没有作答、提示等级或胡萝卜收支。
4. 旧场景的装饰和能数的实物分层，不在题卡里铺装饰。小镇保持相同的积木宽度、孔位、车高和列坐标。新图不改变原有题目或碰撞。

## 试玩顺序

1. 在[首页](screens/home.png)点玩具箱左边的「花房」。先点云朵看第一滴滚到哪里，接着把最上面叶子的另一头往下压。落下的过程中仍能拨动叶子，松开后露珠从新的坡度继续走。[刚进花房](screens/garden.png) · [点醒蝴蝶](screens/butterfly.png)
2. 点醒一只蝴蝶，让水珠每次经过叶子时都换方向。单点放一滴，连点排队，按住持续下雨。点同一滴水两次仍报原来的数。往上推可取回一滴，云里用空后点回收箭头重来。[三只蝴蝶](screens/garden-wk.png) · [原有小水车](screens/old-pipes.png)
3. 选「花愿」看三个花盆的空圈。第一局可以尝试每盆两滴。多加了会看到橙色边圈，往上推就能再分。十种图样共用同一间花房。完成后换愿、返回或撤销由孩子决定。[多放了一滴](screens/overflow.png) · [按住也能收花](screens/harvest-held.png) · [矢车菊入册](screens/blue.png)
4. 打开右上角的花册或点兔子，挑一朵摆回小屋。花愿中封面展示当前的花，浅色表示尚未收集。自由玩时封面和小屋展示自选的花。旧档案没有花房字段时不改其他作品。[十朵花](screens/ten-flowers.png) · [带回家](screens/keepsake.png)

## 本机走查与改动

### 第一次，动作和物件

首次版本在 Chromium 刚打开花册就可能被一次兼容点击选中手下的花。屏蔽这次合成点击，弹层下的面板暂停和禁用。重复开合十次，再走完整收集。返还多余水珠的小手改为对准橙圈，五六滴水挤在一起时按相邻中点分区，空圈不计入。云朵要等最后一滴落稳才显示回收箭头。

两层叶子共三个支点，各有两个方向和开、关两种自动翻面状态。按 120 Hz 模拟露珠的下落、接触、滚动和离开。手按住叶子时可改变坡度。每次发射记录起点，发射途中的拨动与这滴水一起撤回。切换到另一块板时，当前板的在途位置和队列保留。不会在后台继续浇花。两块板各保留最近十八次可撤回操作。收藏按花去重，撤销不会重复发放或抹掉纪念花。

模型穷举 64 种摆法，连续走六滴得到 18 种不同分法，涵盖 8 个花愿。最后两种分法 4、1、1 和 1、1、4 需要孩子分段改变机关或取回调整。自动试玩实际拨叶、按住、松手、切向、收花、换愿循环，未直接填答案。长按后松手原来会截断入册动画，修正后在单文件版按住和分次放水两条路径都验证了收花。

### 第二次，场景与角色

| 观察点 | 旧画面 | 新画面 | 本机检查 |
| --- | --- | --- | --- |
| 入口 | [首页](screens/home-before.png) | [平板](screens/home.png) · [矮横屏](screens/home-compact.png) | 首章四张图直接画小鱼、巴士、蛋糕和苹果。六个创作入口分开点按 |
| 夜游 | [旧车站](screens/train-before.png) | [双子列车](screens/train.png) · [风筝](screens/kite.png) · [萤花坡](screens/flowers.png) | 九处场景的远近层在可数实物后面，重复画面不再每次跟着手指重建背景 |
| 物件 | [金鱼](screens/stream-before.png) | [金池与蓝池](screens/stream.png) · [规律](screens/chapter-26.png) · [礼物](screens/chapter-43.png) | 轮廓与动作状态分开，九类玩具再配任务图样。93 个封面 SVG 各不相同，儿童能否都认出还需观察 |
| 分享 | [原来两只兔子](screens/share-before.png) | [收到两份](screens/share.png) | 珊瑚色和蓝色领结对应两个盘子，收到就笑，暂时不均分也有相同反馈 |
| 积木小镇 | [原桥](screens/town-before.png) | [风车村](screens/town.png) · [高车停下](screens/tall.png) · [矮车通过](screens/short.png) | 桥板和短砖有不同压纹，司机表情随撞停和通过变化。只校正背景比例，车高和桥洞碰撞不变 |

小屏单独检查中，760×360 有 77 张题卡说明挤到奖励条，缩短留白后还剩第 35 关。给卡片正文使用剩余宽度后，两套引擎八种尺寸分别查 250 张卡，越界和文字重叠用例均为零。家长端、游客、账号、购买、离线冲突和跨设备登录用一次性本机数据库。旧围巾和原有支出不变，两个设备能分别接着玩自由和花愿。模拟写入中止后[停止交互并保留备份入口](screens/write-failure.png)，刷新后取上次成功的状态。

## 验收与复现

[检查汇总](checks.json) · [普通话](../../validation-audio/README.md) · [经济](../../economy.md) · [下次观察](../child-iteration-log.md)

用 Node 24、Playwright Python 与空白隔离档案。所有新触摸脚本经 Replay 在导航前静音。Chromium 用 CDP 触摸并覆盖双指、取消和丢失捕获。Windows WebKit 用触摸按钮、鼠标拖动，缺少 Web Audio。没有真实 iPad、儿童试玩、外部 Neon 或 Claude 审核，也未部署到 NAS。

在仓库根目录运行。第三个尺寸参数是要测的尺寸数。WebKit 使用项目的浏览器目录。单文件需先生成，脚本中使用本机回环静态服务器。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
python -X utf8 scripts/test-dew.py test-results/greenhouse chromium 5
python -X utf8 scripts/test-dew.py test-results/greenhouse-wk webkit 5
python -X utf8 scripts/test-dew-wishes.py test-results/wishes release/
python -X utf8 scripts/test-dew-boundaries.py test-results/interrupt chromium
python -X utf8 scripts/test-dew-guide.py test-results/guide chromium
python -X utf8 scripts/test-moon-visuals.py test-results/scenes webkit
python -X utf8 scripts/test-course-shelf.py test-results/compact chromium --compact
python -X utf8 scripts/test-lantern.py test-results/night 109 201
python -X utf8 scripts/test-visible-gaps.py test-results/gaps
python -X utf8 scripts/test-linked-chapter.py test-results/rule --release
python -X utf8 scripts/test-linked-chapter.py test-results/share --share --release
python -X utf8 scripts/test-accounts.py chromium
```
