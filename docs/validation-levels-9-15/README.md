# 第 9、15 关验证记录

资料来自隔离浏览器。基线为 41 张新采集截图，公开精简证据在本目录，完整素材与模型原始日志位于 D:/work/aoao-math-review-runs/levels-9-15。

- touch-results.json：Chromium CDP 完整触摸，两次刷新保留题目与操作，6 次明确提交、4 次正确，两首通合计增加 8 根。两指取消、禁止滚动和清除悬浮物均检查；桶内 1、3、6 条可数、五次朝已占的水面拖回后鱼不重叠。
- chromium-layout-results.json、webkit-layout-results.json：各 16 个横屏场景，1024×768、1180×820、1366×1024、1024×650；触摸导航、重听、明确提交和控件范围。
- legacy-undo-results.json：前八关中的五种直接回退玩法，共 10 项；轻点计数和拖回、取消及续玩。
- parent-results.json：合成存档检查家长筛选、JSON、CSV、备份导入。
- audio-chromium-results.json：技术检查覆盖原 15 个声音、兔子触摸、限频、静音与读题衰减；WebKit 仅记录该 Windows 环境无 Web Audio 时仍可触摸。新题音频打包及请求检查见逻辑与触摸测试。
- build-results.json：dist 和单文件 release 隔离浏览器触摸入口冒烟。

复跑两关：python scripts/test-bonus-touch.py <输出目录>。布局：python scripts/test-bonus-layout.py chromium <输出目录>，或设 PLAYWRIGHT_BROWSERS_PATH=D:/work/aoao-math/.tools/pw-browsers 后以 webkit 替换。逻辑测试使用 npm test，普通话文件通过 scripts/weekend-audio.mjs 和 scripts/make-audio.py 维护。

声音的真实听感、iPad 的手指遮挡与 Safari 恢复、孩子能否自己理解以及是否想重玩，仍有待真实使用验证。
