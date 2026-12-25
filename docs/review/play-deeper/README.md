# 自己接着玩、找规律、动手分与小镇试车

本轮从 4706797 开始。只改现有体验，保留 50 章、250 个关卡，存储 ID、历史题目、胡萝卜结算和学习流水不变。先改交互及第 26、43 章，再做小镇试车，随后将普通话、自由玩、复玩变化和续玩入口扩展到旧关。

## 分镜取舍

[分镜](board.txt) · [Neon 设计报告](design.md) · [回执](design.json)。2026-12-25。用本机 agent-discuss 兼容入口，Neon 只读本轮画面重绘的文字分镜。此前用合成档案复现画具和镜头重置、地图返回章节、第一格通关、第二题引导收掉还需要的花。已用触摸在第 133 关试过推车遇到矮拱停，改高后通过，两次都没有新增作答。参考材料是本游戏现有动作和家长反馈，没有安装其他游戏。

1. 只标最后一个未完局。用该关图画和继续箭头区分玩具的爪印，保留已熟悉的首页和分章顺序。全景、四向定位、长按清空和撤销为已有大作品与防误触保留。
2. 规律题保留不同实物操作。空位做成会呼吸的槽，点它可重听和唤起可操作区。数量和图案都换留空位置。轻点已摆物仍只点数，避免为了找回示范而误删。
3. 第 43 章直接把实物分给两只伙伴后确认。下一幕改成调整已分好的两份。与其他夜游保留上一幕位置的玩法分开。提交按钮不按正确与否提前发亮。
4. 试车采用可见车尾、可换高低、撞停能直接挪砖。保留小镇原有视角工具。试车本身不改变搭建，不结算。只在孩子明确挪动砖时修改作品。
5. 正式题突出整组可操作物，不用方向示范暗示答案。放回和增减都在自由阶段学。以实际画面与首指触摸检查结果决定是否继续调整。

## 先完成第 26、43 章

- 第一轮 [实触分镜](chapter1.txt) · [复评](chapter1-review.md) · [回执](chapter1-review.json)。不采纳从多的那盘画箭头到少的那盘，这会提示答案。调整为只闪当前可动的礼盒和手柄。星轨接受点空星位，已有星可点数，沿弧拖动仍可反向。花灯有时多挂一盏，让孩子从组内接下去。
- 第二轮 [实触分镜](chapter2.txt) · [复评](chapter2-review.md) · [回执](chapter2-review.json)。加减键让星位可以逐颗调整，扣住预挂灯。拖礼盒门槛由 10 调至 17 个画布单位，托盘还有礼盒时点勾先教操作，不登记错误。点下方图案也能放入空槽。
- 第三轮 [实触分镜](chapter3.txt) · [复评](chapter3-review.md) · [回执](chapter3-review.json)。只闪月牙，保留增减键；新局第二题和首题数量不同。可指定最后一个空槽再选灯。调平两盘时取消上方空托盘，换成双向移动提示。[改后实触重画与小镇分镜](road-board.txt)。
- 旧局仍按保存的题目和位置恢复。点击地图里的上次冒险图可以直达。第 50 章四张列车卡分画不同的目标。家长新增一行剔除家长提示和误触后的首次无提示样本，原始数据与统计保留。
- 技术审查 [设计](tech-plan.txt) · [回执](tech-design.json) 和 [实装](chapter-tech1.txt) · [回执](chapter-tech1-result.json)。本机 Hub 分别对 Opus、Sonnet 返回 HTTP 400 model_not_supported，无有效技术报告。首次失败的会话不接受续聊，实装使用新会话。没有改用其他认证。现场复核与自动化另计。

## 试车前取舍

[第三轮修改后实拍重绘与试车分镜](road-board.txt) · [设计回复](road-design.md) · [回执](road-design.json)。先在小镇里试一辆矮车和一辆高车。沿用第 133 关的正面门洞和向上推车，组合当前作品实际砖块。采用撞停回弹、亮边、撞砖后提示搬砖、过门星光与不同动物反应。车型移到上方，取消重置键，往后拉即可倒车。试车不放建造导航箭头，松手后向边缘跟随，建造页的全景与长按清空保留。空地给独立的示范桥，不能写进孩子的作品。月牙盘保留轻点数数，不把点到的实物直接拿走。

## 试车实装

- 第一轮 [实拍重画](road1.txt) · [体验复核](road1-review.md) · [回执](road1-review.json) · [技术说明](road-tech.txt) · [技术复核](road-tech1.md) · [回执](road-tech1.json)。仅在真实门洞留薄荷色车道，空路不闪星。车道边缘有换道容差，按车顶轨迹与立柱前沿交点锁定列。快速斜推和 20 段慢推都在第 7 列撞停。试车捕获在稳定画板上。整件作品包含负列、画面外的长砖都参与计算。独立试车视口并不更改搭建视角。
- 第二轮 [新图重画](road2.txt) · [体验复核](road2-review.md) · [回执](road2-review.json) · [技术说明](road-tech2.txt) · [技术复核](road-tech2-review.md) · [回执](road-tech2-review.json)。车可抓范围扩至 118 个画布单位。矮车可过时提示换矮车，不引导拆横梁。最后一座门洞被移走后，原有积木键晃动，短句引导回去搭。示范桥继续独立，放弃自动带回。保存撞停状态，回弹后的距离与作品在同一事务中保存，试车里和回到搭建后都可以撤销本次移动。
- 第三轮 [新实拍重画与旧关分镜](road3-night.txt) · [复评](road3-night-review.md) · [回执](road3-night-review.json) · [技术说明](road-tech3.txt) · [复核](road-tech3-review.md) · [回执](road-tech3-review.json)。积木按钮已带晃动与语音提示。实测再次加载阻挡仍在，已过桥也能倒车。实装技术审查请求 Claude Haiku 5.5，实际回执为 claude-haiku-5-5-zen，只读合成步骤和技术说明，未发送代码。根据复现保留车顶为碰撞界线；行程、负列坐标、高度和作品重算，已分完但不等量仍在明确提交时记一次错答。

## 旧关深化前取舍

依据上面同一份新分镜和第八轮报告。先教孩子动下方道具，集齐两件后再让兔子和整朵云参与，不采用限时或自动通关。让上方的实物换队形，遮住和揭开都能自己控制。第二题选择实际不同的数量，方向增减不固定。正式题操作提示不依据答案。守护保留主动拉放，用低干扰的图画表达切换。首页在现有位置提供续玩，避免再叠一层提示条或打乱已领奖顺序。

## 旧关深化和入口复评

| 轮次 | 新画面重绘、体验意见与回执 | 技术说明、意见与回执 | 根据实测处理 |
| --- | --- | --- | --- |
| 第一轮 | [分镜](explore1.txt) · [体验](explore1-review.md) · [回执](explore1-review.json) | [材料](explore-tech1.txt) · [复核](explore-tech1-review.md) · [回执](explore-tech1-review.json) | 横屏标题栏遮掉了续玩图，改为只隐藏标题栏的直接子项。先教兔子换摆法，下一次引导再教白云。轻点已摆物仍只报数。 |
| 第二轮 | [分镜](explore2.txt) · [体验](explore2-review.md) · [回执](explore2-review.json) | [材料](explore-tech2.txt) · [复核](explore-tech2-review.md) · [回执](explore-tech2-review.json) | 续玩图加云并放大，点亮物件数变化时云复位。首颗花示范点开，收回从外侧往里划。第二幕未调整前和撤回原样时点勾重听。 |
| 第三轮 | [分镜](explore3.txt) · [体验](explore3-review.md) · [回执](explore3-review.json) | [材料](explore-tech3.txt) · [复核](explore-tech3-review.md) · [回执](explore-tech3-review.json) | 未摆完、空灯圈和原样未改都不给可提交的亮边。保留空圈轻点，所有可选颜色一起提示。补测直接入口两侧落点、超时取消、缺片后的恢复和多指取消。 |

Neon 通过本机工具收到按本轮实际画面重绘的中文分镜。技术评审使用合成复现和技术说明，评审没有直接读仓库或原始 PNG。每轮原报告旁的 JSON 存放实际模型、会话、耗时和材料摘要。前两次不支持的模型未产出意见。没有把截图、模拟结论或自动化算作真机陪玩。最后对第 26 章增加一组约束，前四题都覆盖 1、2、3，相邻题答案不同，后两题复用第 3、4 题的周期和空位，换成图案后也不能连续选同一种图案。

## 隔离横屏实测画面

| 想看什么 | 打开画面 |
| --- | --- |
| 从别处回到同一局 | [原章续玩](screens/resume.png) · [地图](screens/map.png) · [换到加法页](screens/0-entry.png) · [最近玩具和爪印](screens/recent.png) |
| 回到上次创作的位置 | [积木视角](screens/restored.png) · [画具恢复](screens/drawing-restored.png) |
| 第 26 章 | [数星星](screens/pattern-question.png) · [调数量](screens/pattern-adjust.png) · [选灯圈](screens/pattern-last.png) · [守护](screens/pattern-guard.png) |
| 第 43 章 | [上桌](screens/picnic-ask.png) · [错后调整](screens/picnic-retry.png) · [分好](screens/picnic-balanced.png) · [移动已有礼物](screens/picnic-adjust.png) · [守护](screens/share-guard.png) |
| 试车 | [入口](screens/enter.png) · [示范桥](screens/demo.png) · [碰到横梁](screens/own-stop.png) · [矮车通过](screens/own-pass.png) · [移砖](screens/own-shift.png) · [高车通过](screens/tall-through.png) · [WebKit 恢复](screens/road-restored-wk.png) |
| 自由玩 | [五朵花](screens/0-five.png) · [换队形](screens/0-groups.png) · [藏起来](screens/0-hidden.png) · [小鱼](screens/6-hidden.png) · [第 50 章四张列车图](screens/trains.png) |
| 画面和答案 | 第 28 关 [修前](screens/28-before.png) · [修后](screens/28-after.png)，第 231 关 [修前](screens/231-before.png) · [修后](screens/231-after.png) |

补窗和躲猫猫沿用了减法中“拿走几颗”的画法。这两种题里 b 表示看得见的星星数，原图把它当成看不见的数。按扩展后的题库将两幕逐一渲染，共 432 个展示位置，修前 216 个与答案不符，修后 0 个。涉及显示第 28、176～179、181～184、231～234、236～239 和 249 关。数字是测试枚举数，不代表有多少实际作答。旧流水和提示记录保留。看这些关的旧错题时要考虑题图问题。

## 核对范围与重跑

[测试汇总](checks.json) · [读题覆盖](../../validation-audio/README.md) · [经济约束](../../economy.md) · [开发交接](../../DEVELOPMENT.md#57-续玩星星规律平分礼物和小镇试车)

- Node 24，`npm test` 410 项通过，`npm run build`、`node scripts/release.mjs` 和 `node scripts/check-release.mjs` 通过。单文件游客版内嵌音频 1364 条。测试只用新建浏览器上下文和合成档案，不读取家庭浏览器资料或修改系统音量。
- 两种引擎在 1024×650、1024×768、1180×820、1366×1024 各走 50 页，共检查 2000 个关卡卡片位置。两个未完局来回切换，点续玩按钮左右两侧都回到原来那一局。两种小尺寸按钮为 88×51 CSS 像素，大尺寸为 100×55。
- 章内连玩使用空档走四关练习和一次守护。第 26、43 章各 18 次独立提交、20 根入账。源码和单文件分别通关，刷新后核对原事件和流水。两种引擎各检查新守护战 2352 个题目位置，最小选项为 108 CSS 像素。50 章都通关，11 章抽测失败、恢复和重启，含经典守护。另覆写盘中断、首指取消、第二指、丢失捕获、重复提交和切换投弹模式。
- 夜游 93 关逐关做错后调整、求助、第二幕续玩、运送、重新开始和结算。两引擎分别操作九种自由玩道具。三种尺寸分别检查花灯、船和木板的边缘触摸。积木试车覆盖 Chromium 五种和 WebKit 四种横屏尺寸，含 844×390。试车额外检查碰撞后搬砖写盘失败，旧桥与车位一同恢复。
- 隔离测试中，存储 ID 186 刷新时有一次等待超过 18 秒。诊断又记录到两次 166 个请求仅剩一个模块未完成，约 21 秒才触发加载事件。测试服务改用 HTTP/1.1 复用连接并扩大等待队列。相同关卡九次源码和三次单文件复测通过，全部夜游使用原超时重跑。没有更改正式服务器和读档等待时间。WebKit 离场用真实的首句播放事件触发，避免繁忙环境下定时器落在第二句。两种引擎连续五轮各 13 项通过。
- 家长标记、筛选、CSV 与 JSON、游客转账号、同步和冲突恢复使用一次性本机服务。Chromium 的 20 种拟音与静音检查通过。Windows WebKit 在这里没有 Web Audio 和系统朗读，拖动是鼠标轨迹，轻点为触摸。真实 iPad 的声音、系统菜单、边缘手势和四岁儿童自主发现能力待观察。

在仓库根目录使用下列 PowerShell 命令。输出放在忽略目录。关卡参数用存储 ID，守护及整章用章节号。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
python -X utf8 scripts/test-deeper.py test-results/chapters chromium 4
python -X utf8 scripts/test-deeper.py test-results/chapters-wk webkit 2
python -X utf8 scripts/test-linked-chapter.py test-results/linked-26 --release
python -X utf8 scripts/test-linked-chapter.py test-results/linked-43 --release --share
python -X utf8 scripts/test-visible-gaps.py test-results/gaps
python -X utf8 scripts/test-lantern.py test-results/lantern
python -X utf8 scripts/test-checkpoints.py test-results/guards
python -X utf8 scripts/test-guard-mode.py test-results/modes
python -X utf8 scripts/test-course-resume.py test-results/legacy
python -X utf8 scripts/test-trip-boundaries.py test-results/edges
python -X utf8 scripts/check-voice-clips.py test-results/clips
foreach ($engine in 'chromium','webkit') {
  python -X utf8 scripts/test-prompt-playback.py "test-results/voice-$engine" $engine
  python -X utf8 scripts/test-course-shelf.py "test-results/catalog-$engine" $engine
  python -X utf8 scripts/test-latest-route.py "test-results/routes-$engine" $engine
  python -X utf8 scripts/test-night-explore.py "test-results/free-$engine" $engine
  python -X utf8 scripts/test-town-drive.py "test-results/drive-$engine" $engine 4
  python -X utf8 scripts/test-drive-recovery.py "test-results/drive-recovery-$engine" $engine
  python -X utf8 scripts/test-checkpoint-layout.py "test-results/layout-$engine" $engine
  python -X utf8 scripts/test-checkpoint-recovery.py "test-results/faults-$engine" $engine
  python -X utf8 scripts/test-accounts.py $engine
}
```
