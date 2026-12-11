# 新显示第35关：算术守菜园验证

旧33菜园/34飞帽保留；新关稳定ID63，显示35，旧35..62顺延显示36..63，旧runs/completed/ledger/event.level不重编号。测试全部隔离context与合成存档，无真实孩子数据读取或清除。

- `round1/`初版与`round2/`第一轮修改、`round3/`第二轮修改：本轮新实屏PNG/SVG。Neon只读图与非技术说明。round3/results.json：滑出/取消不计答题、错一题偷一本局道具、刷新同题/选项/粮、已赢弹药恢复、取消不发射、六命中首次只奖4、四错失败0且真实库存不减、旧ID35完成记录保留、重开新run。早期失败为测试等待旧题/JSON字符串键/领养流水无level字段的断言问题，不记通过；最终完整调用通过。
- `failure-check/`为独立补采失败过程；验收以round3完整结果为准。
- `safety/results.json`：答题写盘故障不丢粮/不记attempt；胜利写盘故障不发奖；切后台不能绕过全局失败闸；刷新第六次命中只结算一次。
- `layout/chromium-results.json`与`layout-final/webkit-results.json`：每引擎四横屏×七状态28场景，无横溢出，主数字/返回/规则/重玩控件≥44px，防选择（WebKit按其前缀计算样式核实）。Windows WebKit无Web Audio，不声称音效通过。
- `build/results.json`：dist/单文件release导入合成备份，直接选数字得一颗弹药、真实触摸投掷、再做题、四错失败与回家重开入口均通过；build-metadata.json记录源码哈希与dist一致。729条本地普通话，新增31条。语音文件/请求存在不等于真人听感。
- `node-tests.txt`：75项逻辑。新增6项覆盖显示排序与旧稳定ID、所有加减数图答案、每投答题/投偏规则、四错无奖、六中只一次奖励、JSON续玩与长局题库扩展；旧69项继续通过。

本局四根为守园道具，不扣真实胡萝卜；胜利首通4、复玩至多2且共享原每日8预算，失败0不标通关。CSV增加displayLevel、学习JSON提供levelCatalog，不重写旧事件。

复跑：scripts/test-garden-challenge.py <目录>、capture-garden-states.py <目录>、test-garden-safety.py <目录>、test-garden-layout.py <目录> [webkit]、test-garden-build.py。

[精确模型与评审](../review/garden-challenge-20261211/README.md)。真实iPad普通话/外放、数字键滑出手感、偷粮节奏与儿童兴趣待家庭实测，模型不是儿童验收。
