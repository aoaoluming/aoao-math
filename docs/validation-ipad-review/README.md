# 本轮 iPad 交互体验证据（2026-12-02）

所有浏览器使用隔离上下文。未清理真实用户存档，未使用真实儿童记录。黄圈是采集脚本标记的触点，不是游戏UI。

- round1–round4：每阶段41张新画面；第4轮卡车26–29在进一步拉开描边间距后重新采集。覆盖首页、宠物、八关玩法、数学、错答/改正、结束与回家。
- round4-detail：实际连续触摸接到1–5颗苹果；卡车库存与车身边界；初始/错答后提交对勾不透明度一致。第一次边界检查发现描边相交，修正后通过，失败不算通过。
- direct-undo/results.json：五关轻点不误撤、拖回、取消恢复、刷新续玩且无额外数学attempt，10项。
- regression/touch/results.json：五关CDP触摸完整通关；每题先错后对，20提交；10题逐题刷新保留；余额21。
- final-touch/results.json：最后卡车停靠位修正后重跑6–8关，12提交、余额15。
- regression/safety/results.json：10题进入及重听的本地音频请求，五关取消和多指，共20项。
- regression/chromium、regression/webkit：每引擎40数学场景，1024×768、1180×820、1366×1024、1024×650；布局、触摸目标、导航。
- legacy：前三关完整剧情回归8提交/余额18。
- child：公园点击目的地/鱼食拖放/取消、分餐互拖、装饰调整、宠物单次扣费。
- parent：隔离合成数据，八关筛选、JSON/CSV导出、备份导入；奖励及余额保留。
- build-results.json：dist与单文件release触摸进入、八关入口、提交控件。

可复跑脚本：`scripts/capture-ipad-review.py <轮次目录>`、`scripts/test-ipad-direct-undo.py`、`scripts/test-ipad-visual-details.py`。既有回归脚本为test-weekend-touch/safety/layout/parent/build、test-child-interaction、test-adventures；本轮临时副本仅将输出根目录替换为本目录以保留历史证据。Chromium使用默认浏览器路径；WebKit需设PLAYWRIGHT_BROWSERS_PATH=D:/work/aoao-math/.tools/pw-browsers。

18项Node逻辑测试通过；254条本地语音打包。音频请求核验不是实听。没有真实iPad或真实儿童试玩；手感、遮挡、声音和反复玩意愿必须另行观察。


2026-12-11现行73关，64～73十个家庭新游戏的最新触摸、四横屏、恢复/记录/奖励、构建及Neon材料位于[validation-family-ten](../validation-family-ten/README.md)。本目录保留历史八关证据，不能拿旧报告充当新关评审或真实iPad验收。

## 2026-12-18 本轮入口

当前正式版 101 关。本轮隔离浏览器的[重排、散步与十二件玩具测试](../review/moon-winter/README.md)保留了横屏实拍、设计取舍、按轮复评与局限。首页按是否实际领取过奖励重排，旧页码只适用于未领过奖励的新档。Windows WebKit 对单文件的内嵌语音支持有限，建议用同一固定地址的静态目录版做真机验收。此处保留旧测试原文。

## 2026-12-20 玩具箱翻页

[52 件玩具的操作图和测试入口](../review/moon-fair/README.md) · [验证摘要](../review/moon-fair/checks.json)。Chromium 和本机 WebKit 分别在 1024×650、1024×768、1180×820、1366×1024 横屏打开全部 52 件，触摸换轮与重听。Chromium 另跑持续拖动、横划、多指、取消和恢复。换装后照小手轨迹偏开少许，40 件新玩具仍能完成。暂无真实 iPad 和孩子实测。特别留意手指遮挡、单文件语音和刚玩过的玩具能否自行找回。
