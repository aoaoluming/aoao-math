# 第 24～32 关触摸与验收记录

所有存档为隔离浏览器生成或合成。浏览器模拟验证触摸事件与保存流程，实机手感和孩子的重玩意愿另由实际使用观察。

- `touch-results.json` 是 1180×820 九关 CDP 触摸通关。覆盖选择、拖拽、回弹、取消、重试、逐题刷新与回家续玩。两题各一次正确提交，首通奖励合计 36 根。鞋放错脚印与量尺铺放失败不生成数学错误记录。
- `small-results.json` 用 1024×650 回归重点关卡，包括开口添取、余鞋回收和逐一点亮、选择区与小车间隔、同长测量及分页。
- `layout-chromium.json` 与 `layout-webkit.json` 各含四种横屏下九关的 72 个题面、布局和导航检查。用系统默认 Chromium 及项目 `.tools/pw-browsers`。本机 WebKit 缺 Web Audio。
- `build-results.json` 记录两种构建产物通过触摸进入新页，`parent-results.json` 记录 32 个关卡筛选、合成记录导出及备份恢复。此前第 21～23 关的触摸基线也一并保留。
- `npm test` 运行 39 项逻辑测试。包括新局换布局、合理解法、鞋子对应与余量、完整且同一单位测量和已有经济预算。

用 `python scripts/test-discovery-touch.py <输出目录>` 复跑九关。输出目录名含 `small` 时采用 1024×650，可加关卡号码只复跑重点。布局使用 `python scripts/test-bonus-layout.py chromium <输出目录> 24 25 26 27 28 29 30 31 32`，WebKit 改用 `webkit` 和项目浏览器路径。
