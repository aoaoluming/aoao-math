# 晾衣院 74～80 · 审查取舍与验证

2026-12-12。先有[主题](neon-themes.md)、[设计报告](neon-courtyard.md)和第 74 关 [独立实触](../../validation-courtyard/round1/)，再接入其余六关。原小样只用 sessionStorage，保留在验证目录复现早期问题。首页只加载正式模块。

## 材料与身份

Neon 实际回执 gemini-4-neon，52705d9b-1603-4cdd-8144-6b34790d9f90，只读新分镜、说明与运行画面。Claude Code 实际回执 claude-opus-5-5，069e4e72-7f5d-460a-8a52-e3cbae965ff5，冻结代码、操作脚本、结果和画面。两者按本机 agent-test-invocation 的 run_claude.py 入口及 --resume-from 续聊。原始报告旁的同名 JSON 记录目录、模型、时间、材料和耗时。材料为运行导出的 SVG，含位置、形状与轻触过程中间帧。评审按矢量几何核查，无法从中还原动画、声音或孩子反应。原图和脚本断言用于交叉核实。

|阶段|儿童体验报告与秒数|技术报告与秒数|材料|
|---|---|---|---|
|独立小样|[38.265](neon-sample-r1.md)|[56.139](tech-sample-r1.md)|[冻结清单](tech-r1-files.json)|
|实装一|[167.188](neon-batch1.md)|[141.941](tech-batch1.md)|[摘要](batch1-sha256.json) · [画面](boards/run1/)|
|实装二|[263.666](neon-batch2.md)|[246.419](tech-batch2.md)|[摘要](batch2-sha256.json) · [画面](boards/run2/)|
|实装三|[158.987](neon-batch3.md)|[344.586](tech-batch3.md)|[摘要](batch3-sha256.json) · [画面](boards/run3/)|
|实装四定点|[150.888](neon-batch4.md)|[83.339](tech-batch4.md)|[摘要](batch4-sha256.json) · [画面](boards/run4/)|

小样摘要对应送审当时的字节，归档时移入验证目录并调整模块相对路径，删除早期 SVG 空行尾空格。实装各轮的合并分镜和摘要另存。

最初两次小样调用采集连接中断，耗时不可核，[技术](tech-r1-interrupted.json)和[体验](neon-r1-interrupted.json)分别留档，不计轮次。原会话恢复后报告能指出夹子数与绳环位置。技术补交使用前次已读上下文，未重新读图。实装各轮均另有新材料。

## 决策

- 小样反馈落在正式模块。底栏预留脚印位置，夹子、绳与布角同高，木杆和绳环分形。重听语音只回放，主动要提示单列。数学草稿按局保存，试触页不接真实账本。
- 第一轮收紧误操作。夹子随答对锁住，布角避免交叠。风旗按已观察次数去重，提示只记首次并保留按钮空间。冲洗后的架子、探头的手偶、遮阳帘和衣篮保留到结束。袜子叠好即成卷。衣服直接换向并逐件点数，移除选择盘。
- 第二轮补弯箭头，保存最近 16 次数学操作的可撤回状态。撤回不抹提示、答题历史和时长。对勾变色取决于编辑状态，避免用高亮缺位或标错物件泄露答案。两杆使用同宽同色布尺，两枚选杆实物同时示意。风叶记录齐后停止催吹风。小手示范在衣物上，帘柄移到兔耳外。拓展至跨控件第二指、丢失捕获、动作写失败及结算事务中断。旧存档队列会在上一笔失败后继续写，现锁住本页全部后续写入，保留紧急导出。
- 第三轮根据错误浮条追查快速重听时旧音频被取消的情况，只有仍为当前语音的拒播才发提示，提示避开底栏。挤水先演示按，结束空杯；海绵与转贴在编辑后给孩子检查时间，重听会重新示范。袜子竖提，避免直接把手指到匹配的一对。衣领空心标记点亮。旧试验稿调整夹子间距和风次，取已见次数与当前风次的较大值。没有采纳从两片叶子倒推看过两阵风的建议，孩子可能先摆后看。技术第三轮已更正早先“切后台不存档”的判断。

第四轮只复查所改问题。Neon 核对 75、76、78、80 四张七帧图，明确记录杯中清空、竖提不指邻袜、摆后暂收手、点衣前后圆标变化。技术核实草稿兼容与同一答案对勾去色，指出冻结包漏放 independent 结果和双指顺序覆盖不足。实测文件在下方 solo4，后补独立脚本记录真实指针事件和操作前后数据。没有把技术报告当作执行结果。

## 逐关复核

|关|触摸和数学检查点|结果证据|
|---|---|---|
|74|推杆、缺角逐夹、试错取回、轻点不拆、答后摇绳|[试错](../../validation-courtyard/production4/74-retry.png)|
|75|挤水与换杯分开，任意两杯等量且非空可过，水珠可吸回|[倒水](../../validation-courtyard/production4/75-playing.png)|
|76|翻袜口、图案相同的两只成卷、单只入篮、滚出|[成卷](../../validation-courtyard/production4/76-placed.png)|
|77|两根错位杆逐段测量，选错可改，最后铺巾挡雨|[铺巾](../../validation-courtyard/production4/77-playing.png)|
|78|绕中心转两只布耳，撤回不抹提示，拉出手偶|[布贴](../../validation-courtyard/production4/78-placed.png)|
|79|拨扇、重放两阵风、叶片带顺序点、拉帘乘凉|[记录](../../validation-courtyard/production4/79-placed.png)|
|80|横拨、点衣计数、向下拖退标、推过软帘|[过门](../../validation-courtyard/production4/80-playing.png)|

[七关截图回放](../../validation-courtyard/index.html)。脚本 scripts/test-courtyard.py 在随机回环端口为每关新建上下文。以下目录均在 docs/validation-courtyard 下，以 results.json 为准。Chromium 实触使用 CDP Input.dispatchTouchEvent。切后台用模拟 visibilitychange、pagehide，覆盖逻辑，无法代表 iPad 真实后台冻结。

- [production4](../../validation-courtyard/production4/results.json) 包括分页、取消、丢失捕获、双指、偏移、分步拖动、单步快拖、正式语音与重听请求、错误去重、重听提示不重复记录、撤回、回家刷新、续玩、动作、奖励、换局、家长筛选、CSV 和 JSON、禁止选中与拖图。结果与逐帧截图关联。重放数据基于同一局的 variant。
- [solo4](../../validation-courtyard/solo4/results.json) 在数学物件靠边处抓取、第二指点重听和确认、后台清理、无提示首次独立完成并回家。75 首指轻按会正常挤出水，隔离第二指测试改为不换杯的垂直拖动。
- [safety4](../../validation-courtyard/safety4/results.json) 和 [settle4](../../validation-courtyard/settle4/results.json) 注入数学、动作写入失败与结算事务中止。失败后排队的后台写入无法越过锁。重载保留最后成功保存的数据，重新完成及刷新仅一条首通流水。
- [webkit4](../../validation-courtyard/webkit4/results.json) 仅验证 1024×650、1180×820 的自由玩布局、重听与回家。两种构建分别经 [dist4](../../validation-courtyard/dist4/results.json)、[release4](../../validation-courtyard/release4/results.json) 走 74、80。单文件音频为内嵌，未按 URL 比对播放。
- 关联回归见 [64～73](../../validation-courtyard/regression/family-safety/results.json)、[月团团](../../validation-courtyard/regression/pet-companion/results.json)、[玩具与喂食](../../validation-courtyard/regression/moon-after/results.json)。1024×650 首轮风车超时，发现泡泡瓶与风车重叠，改为依风车顶部定位后两尺寸复测通过。
- npm test 共 100 项。npm run build、node scripts/release.mjs、node scripts/check-release.mjs 通过，862 条本地音频。原发布说明硬编码旧关数，已改为由关卡目录生成。未做真实 iPad 扬声器、手感、系统边缘手势、Safari 后台恢复或儿童陪玩。

[反向双指实测](../../validation-courtyard/ownership.json) 使用 scripts/test-courtyard-ownership.py 逐关记录 3 对 pointerdown 的首指状态、目标和前后数据。第一指握物、第二指碰提示或撤回，以及第一指按重听、第二指拖画布，七关操作数、尝试、提示、可撤回步数都未改变。海绵和立起的衣服本来就接受主指轻点，测试采用短竖移隔离主指轻点动作。
