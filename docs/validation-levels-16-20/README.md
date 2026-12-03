# 第 16～20 关、数学分镜与月团团验证

素材都来自隔离浏览器或新画的示意图。关卡和月团团实触没有使用真实孩子存档。

- touch-results.json 与 drum-results.json：第 16～20 关 Chromium CDP 全流程，共 20 次明确提交、10 次正确。两指取消、逐题刷新、回家续玩、自动读题请求、木板拼接检查和首通各 4 根。17 关中央余量窗另行实触验证，点窗只提示鼓面。
- chromium-layout.json、webkit-layout.json：两引擎各 40 个横屏用例，尺寸为 1024×768、1180×820、1366×1024、1024×650，五关每关两道题均测试触摸导航、重听及提交。
- pet-touch-results.json：1180×820、1024×650 各一次拨风车、取消和截取返滚中的球。每种尺寸重复玩球多次，账本及肚子计数保持，再正常喂一根并直接进入冒险。pet-webkit.json 是项目 Windows WebKit 的两款玩具触摸冒烟。
- previous-bonus.json、parent-results.json、build-results.json：第 9、15 关旧流程、20 关筛选与合成备份/记录导出、静态产物与单文件触摸入口。
- math-sketches.png 是数学小样分镜。其他图片来自隔离触摸试玩。

复跑用 npm test、python scripts/test-playroom-touch.py <输出目录>、python scripts/test-moon-toys.py <输出目录>。布局用 python scripts/test-bonus-layout.py chromium <输出目录> 16 17 18 19 20，WebKit 用项目 .tools/pw-browsers 及 webkit 参数。Windows WebKit 无 Web Audio。真实 iPad 跟手、手指遮挡、普通话和拟音听感，以及儿童的自主理解和重玩意愿仍待实测。
