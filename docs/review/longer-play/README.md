# 关卡时长、乐器音量和章节守护战

2026-12-24，从 fdd7b62 接手。家长认为新关偏短、音乐被引导声盖过，希望把算术守菜园扩展为按章节复习，拆开加法和减法，同时排查历史关卡。

[50 章关卡表](chapters.md) · [实际触摸结果](touch.json) · [检查汇总](checks.json) · [第 43 章](screens/sharing.png)

## 体验基线与分镜

- 在原有独立 Chromium 档逐关走通 1～101，复玩 102～108 与 109～117 各动作。1～3 已有多段故事，第 9 关有两段驾驶、第 22 关每次都做滚动实验，第 35 关要六次命中，33～73 其余已有两段完整的自由操作、情境数学和主动验证。4～8 和不少工坊关能直接跳过自由操作。74～201 只有一次正式作答，其中 93 关能一划开场、一划摆数、再一划走完。
- [原分镜](board.txt)、[新增守护分镜](checkpoint-board.txt)和[设计评审](design.md)。最初评审请求被自动审批拦截，在本机先整理旧关、量音量、用现有组件做隔离探索和旧包回放。家长明确同意通过本机 CodeMaker Hub 向 Neon 提供分镜、合成试玩图和说明，向 Claude 提供技术说明，均不含真实数据、凭据和源码。随后 Neon 返回有效设计意见。设计会话 ead1024a036b / e9e75bc7-126c-4547-8593-0ab8c2087001，gemini-4-neon，completed，51.059 秒。技术会话 733cbb22ce50 / 9b8be508-a445-477c-8831-083ac5c321c0，认证或网络失败，10.899 秒，未得到报告，未换线路重发。
- 采纳章节和关底按同一来源组题、实物卡和首步示范，仅在正式题显示提交。保留原版六次成功的挑战节奏和拉环瞄准。家长喜欢这个模式且认为太短，改为三题和一点发射会削弱玩法。两次同动作后再换，不限时。轻点已摆实物仍只点数，移走用回划、拖回或撤回，保持儿童触摸规范。复核示范是否确实教会退回。
- 参考[片段库](../classic-game-fragment-library.md)的手控驾驶、擦开、装卸、可视化拉放，及本项目第 35 关、踩星、扫叶、接果、转灯的实际触控，未另外试玩商业原作。研究重点是让孩子控制到达、揭开、装载和方向，用可以改回的动作拉长体验，避免额外计时。


## 加减法和数量规律的衔接

[单独评审的点数画面和规律分镜](visual7.txt)及[意见](visual7.md)。决定在新加减题里按手指点过的先后报数，每根只能数一次。已经数过的留下记号，跳着数时轻轻提示未点到的实物，守园粮图案退到背景。不会自动报总数、替孩子点完或禁用答案。第 26 章的四张练习卡都有两段星星数量规律和一串图形灯，守护战前四题复用练习里的星星组和分组弧，之后换图形。保留已学的两格、三格分组。取消选卡飞入的额外等待，选定后直接交给孩子操作。

## 调整 105 个分配结尾

在同一版游戏逐关完成 128 个三幕流程后，统计到分船 105 关、接灯 17 关、搭桥 6 关。同章多张分配题连玩时重复。见[三组追加分镜](finale-board.txt)及[设计报告](finale-design.md)。选择让每章内的分配题用不同的手势。小火车同轨分开，车厢也能拖分隔杆。花房花心与露珠分层，支持一键退回、往上拖和撤回。信封摊开可点数，横划或直接放进邮箱，也能改投。动作和数学确认沿用原流程。旧局仍按题目里保存的玩法开场。

参考物来自项目里的双子列车、苹果篮、扫叶与转灯，以及[片段库](../classic-game-fragment-library.md)里的滑杆分隔、按压装填、擦拭显露和可视化拉放。每章更换动手方式的同时保留这章练过的数学关系。全程不限时，动作完成后可以接着玩。

### 三幕练习的最终分布

原 74～201 共 128 关，现在每关先探索、摆实物，再调整，最后用一次新的操作验证。原 4～8、10～21、23～32 这 27 关在两段故事间增加可重玩的动作。保留 1～3、9、22、33～73 原来的多段玩法。以上范围按存储 ID，首页显示的关号见[关卡表](chapters.md)。

| 结尾 | 关数 | 孩子可以做什么 | 画面 |
|---|---:|---|---|
| 小船 | 25 | 直接拖到两边分配，装好后把两条船推到月亮岛 | [出发](screens/109-deliver.png) |
| 列车 | 27 | 横拉分隔杆或任一车厢调分法，拉开两边的车头 | [分车厢](r11/train-1024-placed.png) · [发车](screens/train-1024-deliver.png) |
| 花房 | 29 | 点花心送一滴，或拖一滴过去。拖回或按云朵收回。自己抹开雾让花开 | [起手](screens/dew-1024-ready.png) · [送水](r11/dew-1024-placed.png) · [擦雾](screens/dew-1024-deliver.png) · [花开](screens/dew-1024-done.png) |
| 邮局 | 24 | 左右划出信件，或直接投递、改投。转动大风车让气球送信 | [未寄](screens/post-1024-ready.png) · [改投](r11/post-1024-placed.png) · [转轮](screens/post-1024-deliver.png) |
| 花灯 | 17 | 接规律、照样排或照镜子，提起绳子两端 | [接灯](r6/151-last.png) · [挂起](screens/151-deliver.png) |
| 木桥 | 6 | 同时满足桥长和木板数，推车接礼物再开回来 | [选木板](screens/77-last.png) · [开小车](screens/77-deliver.png) |

每章的分配题不重复使用同一结尾。每一套题的类型、题面、提示、数量、答案都跟着这局保存。旧局含分船题的继续分船。切换网站或浏览器不会自动迁移游客档。普通话优先用本地文件，未录制的句子调用设备已有的中文声音。

## 评审证据和改动

下表为本机 Hub 的 Neon 回执，实际型号均为 `gemini-4-neon`。有内容的两次分镜和九次画面报告才计入，主会话按实物和触摸回放核对。各 JSON 留有本机标识、会话、轮次、秒数和模型，图像输入还提供文件名和 SHA-256。原始评价是模拟四岁玩家看图，不能代替儿童试玩。报告描述的修正建议与下表实际采纳的行为可能不同。

| 材料和报告 | 状态 | 秒 | 核对与决定 |
|---|---|---:|---|
| [章节分镜](design-request.txt) · [报告](design.md) | [完成](design.json) | 51.059 | 练习和考核共用同一份技能表。保留手动瞄准，补上纯投弹模式。 |
| [灯笼](visual2.txt) · [报告](visual2.md) | [完成](visual2.json) | 68.709 | 例子和待挂位置放同一根绳，加目标环，撤回移出回家键旁边。 |
| [双池调整](visual4.txt) · [报告](visual4.md) | [完成](visual4.json) | 66.745 | 两池之间加双向箭头，念清已有几条和总数。数量切换花纹时保持分组长度。灯没挂满时只教动作。 |
| [数量到图案](visual5.txt) · [报告](visual5.md) | [完成](visual5.json) | 57.111 | 标出重复组和下一格，点问号重演。已挂的圈变淡，点按只计数，不误删。 |
| [复核](visual6.txt) · [报告](visual6.md) | [完成](visual6.json) | 34.570 | [调整](r6/151-adjust.png) · [待挂](r6/151-last.png) · [已挂好](r6/151-arranged.png)。本组未再报告卡关点。 |
| [加减和规律](visual7.txt) · [报告](visual7.md) | [完成](visual7.json) | 53.211 | 按手指点的顺序数，重复点不累加。数过的打勾，最新一根报数。场内萝卜降低亮度。 |
| [再验](visual8.txt) · [报告](visual8.md) | [完成](visual8.json) | 40.371 | [减法](r8/sub-count.png) · [数量](r8/repeat-3.png) · [花纹](r8/repeat-5.png)。确认同样的分组能延续到图案题。 |
| [结尾分镜](finale-board.txt) · [报告](finale-design.md) | [完成](finale-design.json) | 45.056 | 信件摊开，露珠和花心分层，允许拖车厢，两台车同轨出发。 |
| [首轮试玩](visual9.txt) · [报告](visual9.md) | [完成](visual9.json) | 73.354 | 去掉花心的露珠图，允许直接拖。轨道白点改刻度，无待投信件时收起箭头。 |
| [六件堆一边](visual10.txt) · [报告](visual10.md) | [完成](visual10.json) | 43.900 | 车头到发车时才出现。云空了花心变暗，单边收回改成云箭头，信件避开头像。 |
| [定点复验](visual11.txt) · [报告](visual11.md) | [完成](visual11.json) | 24.587 | 维持错误摆法、三个初始目标不变，复看上表的最新摆放状态。未见影响判断或通关的问题。 |

[技术说明](tech-request.txt)的 [Claude 回执](claude1.json)为认证或网络错误，未获得独立技术意见。两次额外看图请求分别在 12.771 秒和 34.675 秒收到 CLIJSONDecodeError，分别见[首次](visual1.json)和[第三次](visual3.json)。这两次没有可用意见，未当作完成。后续只按新问题或修改后的新画面复核。归档不含真实账号、家庭档案或鉴权信息。

## 验收范围

[逐关触摸结果](touch.json)覆盖 200 个练习和 50 场守护战。[汇总](checks.json)另记故障注入、专题投弹、整章连玩、旧档兼容、横屏布局和声音。记录来自本轮分阶段回放，修改过的场景用后续结果覆盖。原始游戏画面均来自一次性浏览器，未加载家庭账号或真实存档。

- **练习长度**　200 个练习走一遍由 273 道增加为 529 道正式题，其中 71 关两题、129 关三题。每关至少四种开局。守护战另计。体验加长来自操作和调整，不给按时长等待的奖励。自动化耗时不能当作儿童游戏时长。
- **守护**　50 场成功局共 300 次成功操作、311 次作答，包含 11 次刻意答错和续玩。11 章再走四次答错的失败流程，未重复领奖。[地图](screens/1024-650-map.png) · [加法页](screens/add-shelf.png) · [点数](screens/add-count.png) · [接果](screens/1-play-1.png) · [投弹](screens/add-aim.png)。[题面图册一](screens/problems-1.png)和[二](screens/problems-2.png)由题面绘制函数排成对照页，非实际游戏的多题同屏。49 场新关各八组、每组前六题共 2352 个位置，按 SVG 内容去重检查 836 个画面，包含 31 个知识点和独立的数量规律示例。修正竖水管伸出边框。
- **连续游玩**　第 26 章初版的最后两张练习卡都出现双子列车，改为转盘、捞鱼、列车和盖印。对照[旧局列车](screens/old-train.png)和[新局贝壳](screens/stamp-shells.png)。[四关完成](screens/four-ready.png) → [本章完成](screens/all-five.png)。第 43 章[入口](screens/sharing.png)和[五张卡完成](screens/shared-five.png)。此前跳到第 43 章，结束后会跳回第 1 章，现默认章节顺序接着去第 44 章。两章分别在未注入进度的新档从头走完，均为 18 道正式题、首通共 20 根，刷新记录一致。
- **触摸容差**　灯笼源区宽 152 个画面单位，三盏连续灯的中心间距 104。向左偏 64 抓取，松在第一格中心时，旧逻辑会落到隔壁。改成比较接触点和物件中心距格心的距离，接近时优先指尖。船边放礼物同时接纳手指与物件。1024×650、1180×820、1366×1024 三种横屏都验证了偏移、反向、第二指、取消、丢失捕获和撤回。见[边缘拖灯](screens/chain-edge.png)。另测满六件时，点送、收回任意一边、改投、拉分隔杆和中途重载。三组新结尾初始场景的最小触摸目标短边约 77 CSS 像素。
- **存档和家长记录**　用合成旧局核对原题、动作、提示和首通流水。故意中断点数、答题、动作、胜负和第三幕结算，重载恢复。家长筛选、JSON 目录、CSV 来源、备份恢复、游客迁移与版本冲突经临时内网服务验证。没有把导出的测试账号或数据库收进仓库。
- **音量**　[前](audio-before.json) · [后](audio-after.json) · [测量方法](../../validation-audio/README.md)。使用原有音和录音，9 个乐器单音对 20 句引导，独奏和朗读中分别低 1.48 和 5.22 dB。音量为离线电平，不代表外放声压。
- **限制**　Chromium 使用触摸。Windows WebKit 使用触摸点按与鼠标拖动，仅作补充，没有系统朗读接口或 Web Audio。触摸速度与真实孩子不同，仍要现场听普通话、测手指摩擦和小范围拖动、看孩子是否自主重玩。

## 复跑

以下在仓库根目录运行，依赖已安装的 Node、Python 和 Playwright 浏览器。新脚本的输出目录只放测试材料。练习和守护也可以分别按脚本组和章号复跑。单文件版先运行构建命令。

```powershell
npm test
npm run build
node scripts/release.mjs
node scripts/check-release.mjs
python -X utf8 scripts/test-practice-library.py test-results/practice
python -X utf8 scripts/test-checkpoints.py test-results/guards
python -X utf8 scripts/test-guard-mode.py test-results/throws
python -X utf8 scripts/test-linked-chapter.py test-results/pattern
python -X utf8 scripts/test-linked-chapter.py test-results/share --share --release
python -X utf8 scripts/test-checkpoint-recovery.py test-results/recovery
python -X utf8 scripts/test-course-resume.py test-results/legacy
python -X utf8 scripts/test-trip-boundaries.py test-results/edges
python -X utf8 scripts/test-delivery.py test-results/delivery
python -X utf8 scripts/test-checkpoint-layout.py test-results/questions chromium
python -X utf8 scripts/test-course-shelf.py test-results/shelf chromium dist/
python -X utf8 scripts/test-course-shelf.py test-results/shelf-wk webkit release/
python -X utf8 scripts/test-home-order.py test-results/order chromium
python -X utf8 scripts/test-accounts.py chromium
python -X utf8 scripts/test-instrument-balance.py test-results/balance.json
```
