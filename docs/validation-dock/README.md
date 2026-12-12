# 81～87 小鸭码头验证 · 2026-12-12

使用 Playwright 新建临时浏览器上下文。每关从空存档或合成状态开始，未连接日常使用的浏览器。每个目录中的 results.json 合并同轮各关结果。早期试跑保留供对比，以最后一轮和各专项 final 为准。[设计与取舍](../review/dock-20261212/README.md)

|范围|实际跑法和结果|
|---|---|
|逻辑|npm test 通过 [111 项](node.txt)，包括四套变体、撤回、库存、写入中止和旧关回归。|
|触摸|[81 样例](sample/results.json)先行。[首轮](r1/results.json) · [二轮](r2/results.json) · [三轮](r3/results.json) · [四轮](r4/results.json)各 7 关。Chromium 1180×820 通过 CDP 派发触摸。由首页进，做偏移、多指、取消、拖放、错后调整、撤回、重听、刷新与续玩、答对、后续操作、完成回家、复玩换题、家长筛选及导出。85 三四轮另指定两种三拍变体。|
|独立完成|[7 关](independent-final/results.json)额外覆盖边缘拾取、失捕获、模拟后台、无提示完成和回家。发现 82 失捕获后仍动，修正后重跑。共用控制器再跑[74～80](yard-regression.json)。|
|写盘失败|[7 关](safety-final/results.json)注入保存失败，检查锁定和重进。[结算中止](settle-final/results.json)逐关重进续玩、领奖后刷新，首通各 4 根且不重复。|
|WebKit|[14 组](webkit-final/results.json)，1024×650 和 1180×820。实点入口、重听及回家，正式题布局用合成进度直达。脚本测得最小目标边长约 76 CSS 像素。未在 WebKit 全程拖玩。|
|构建|npm run build、node scripts/release.mjs、node scripts/check-release.mjs。分别对 [dist](dist/results.json) 和 [release](release/results.json) 跑 7 关 smoke 流程。单文件嵌入音频不按网络 URL 核对。主目录与隔离测试副本 release/index.html 的 SHA256 均为 8dc52340b698a93beb614142be2b90aa1b0ce79cdbfcc7550b231e19772623a0。|
|重启预览|仅重启已核实的 scripts/serve.mjs 本机 4174 进程。[遍历 17 页](preview/results.json)覆盖 1～87，保留生日入口，点 87 后回家。两个尺寸回归[接球、风和喂食](moon/results.json)、[月团团和衣柜](pet/results.json)。|

复跑示例为 python -X utf8 scripts/test-dock.py .tools/check81 --levels 81。可追加 --mode independent、safety、settle、cycle 或 reverse-cycle 分别复测。布局用 --engine webkit --mode layout。构建产物用 --path /dist/ 或 /release/ 配合 --mode smoke。预览脚本为 scripts/test-dock-preview.py、scripts/test-moon-toys.py 和 scripts/test-pet-companion.py，后两者接独立输出目录。

可验证普通话请求、对应语句和音频资源，未在实机听辨。真实 iPad 的系统长按、多指边缘手势、指腹遮挡、触摸舒适度和孩子能否自行发现下一步仍需陪玩。浏览器静态截图不能证明这些体验。未部署。
