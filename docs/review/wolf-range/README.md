# 炸弹鸟拆狼堡 · 看山谷估距离

2026-12-29。打开「地图 → 守护战」，选第 9 章第 45 关。以后每隔 20 关一次，到第 245 关共 11 场。旧版第 35 关、分路行走的僵尸狼、海盗狼和气球狼保持各自的玩法。

[家长反馈与分镜](board.txt) · [历次评审与取舍](decisions.md) · [射程检查](range.json) · [触摸、存档与验证范围](checks.json)

## 怎么玩

答题时场景停住。答对得到一只小鸟。按住它，往后拉，松手。手指往下压，小鸟向上飞。松手以前可以随时改力度、改角度，拖回叉口就能取消。小手只示范抓和拉，按住后就让开。

拉弓时全景固定，三座楼的位置与高度不同。飞行虚线、落点星标、目标亮边和上一发的轨迹全部取消。力度和角度要看皮筋、弓叉、小鸟本身以及地形来估。出手后镜头跟着小鸟。碰到的第一处木头、瓦片或狼决定爆点。可先拆上层，也可以打底下看楼倒下。

| 第一座 · 花石窄溪 | 第二座 · 风车台地 | 第三座 · 雪山高坡 |
| --- | --- | --- |
| ![弓与狼堡隔着窄溪](screens/field-1.png) | ![隔河的风车在平地上](screens/field-2.png) | ![宽谷尽头的山顶狼堡](screens/field-3.png) |
| 弓叉到最前方木件约占画宽 35% 至 38% | 约占 48% 至 50% | 约占 57% 至 60% |

[旧版有瞄准线](screens/old-high.png) · [旧版物体大小](screens/old-field.png) · [首发示范](screens/demo.png) · [第一座平拉](screens/pull-1.png) · [第二座斜拉](screens/pull-2.png) · [第三座拉远](screens/full.png)

## 上一发落在哪里

| 打短落水 | 越过狼堡 | 拆掉底层 |
| --- | --- | --- |
| ![小鸟在水花上面弹起，狼堡完好](screens/short.png) | ![草地上的小鸟与左侧狼堡同时可见](screens/overshoot.png) | ![左下角爆开，上层倾落，下层狼向右弹开](screens/boom-3.png) |

越过屋顶时镜头稍微拉远，保留狼堡和落地处。水花与土花在鸟身后，约一秒后小鸟重新在弓上。[高抛越顶](screens/high-arc.png) · [落稳后的木屋](screens/land-3.png)。不报正确发射方向，不计数学错误，不扣粮，也不重答。每座两层，仍是六次命中。答错才会扣掉场内的一根守园粮。

## 怎样核对

- 以 1000×540 画板为准。三段弓叉都在 (212,310)，可抓取半径 66。投影比例随地形变化，有效范围内手指移动一个画面单位，鸟也移动一个。弓叉附近保留 22 个单位的取消区。三段用相同的发射力度换算。手指按在鸟边缘时保持起始偏移。
- 用[轻拉](screens/small-grip.png)、[半拉](screens/half-grip.png)、[用力拉](screens/strong-grip.png)三张实触截图比较指腹遮挡。实心圆是测试用的遮挡物，游戏中不会出现。
- 取 22 种几何组合，每种测 33 个向后位移、26 个向下位移，三段共 56,628 次起始试射。在这些测试中，没有一种拉法能原样重复打完六层。此项只衡量测试输入的覆盖情况，无法推出儿童的实际命中率。三段的最小水平间隔、飞行时间与落点分类见 [range.json](range.json)。
- 459 项 Node 测试通过。全部 11 场狼堡各 8 套题，检查先上后下和先下后上。独立计算鸟身、嘴尖到河岸与木件的距离，并补测短于旧采样间隔的擦边。用合成档案通关 11 场狼堡和第 35、40、50、55 关。另测六种横屏、重听与题板暂停、切换经典、多指、取消、旧版落点、写入中断和结算重试。测试过程中未清除个人数据。
- 最终预览、WebKit 目录版和断网单文件各单独实射。Windows Chromium 使用触摸流，Windows WebKit 用触摸轻点和鼠标拖动。浏览器内测试已静音。无法确认真机触控延迟、扬声器效果及孩子对难度的接受程度。普通话文件与上一版相同。
- Neon 一次设计讨论和四次实装复评均返回指定型号。技术入口被网关路由到不同型号，未获得 Claude 技术报告，见[技术复核记录](decisions.md)。

## 复跑

从项目根目录运行。test-checkpoints.py 的数字参数是章号。使用 --preview 前在 4174 启动本机预览。

```powershell
npm test
npm run build
node scripts/release.mjs
node scripts/check-release.mjs
node scripts/check-fort-range.mjs
python -B -X utf8 scripts/test-checkpoints.py test-results/range-levels 9 13 17 21 25 29 33 37 41 45 49 7 8 10 11
python -B -X utf8 scripts/test-wolf-parade.py test-results/range-edges --edges
python -B -X utf8 scripts/test-wolf-parade.py test-results/range-edges-kit --edges --webkit
python -B -X utf8 scripts/test-fort-sling.py test-results/range-live --preview
python -B -X utf8 scripts/test-fort-sling.py test-results/range-kit --webkit --dist --wide
python -B -X utf8 scripts/test-fort-sling.py test-results/range-offline --offline --wide
python -B -X utf8 scripts/test-checkpoint-recovery.py test-results/range-recovery chromium fort-hit fort-legacy fort-win parade-hit
python -B -X utf8 scripts/test-checkpoint-recovery.py test-results/range-recovery-kit webkit fort-hit fort-legacy fort-win
```
