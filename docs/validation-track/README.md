# 95～101 泥地车站 · 验证记录

[首关独立样例](results.json)只在合成标签页写 sessionStorage。先验证方石抬起留印、碰撞不吞石、错后撤回、刷新和转角六步，再开发同批。正式代码接入 394e706 后的 94 关与九个免费玩具。[五轮设计讨论和取舍](../review/track-20261212/README.md)。

## 范围

- [逻辑](node.txt)通过 136 项。新增四套变体、按题目复原、可逆移动、资源完整、重复领奖和近远间距传递测试。
- 使用 Playwright 新建临时上下文和合成数据。Chromium 1180×820 通过 CDP 派发触摸。[第一轮](r1/results.json)、[第二轮](r2/results.json)、[第三轮](r3/results.json)各七关。第三轮 99 回拖曾断言位移恰等于 132，改用小于一个逻辑单位的浮点容差后通过。[第四轮](r4/results.json)复测 97、98、99、101。[第五轮](r5/results.json)只复查 98 和 101。对应目录内有实际 PNG。评审使用同期导出的 SVG。
- 在主目录合并玩具箱后，每关实走首页、自由尝试和回退、停顿后手势、偏移、多指、快慢、取消、正式题语音和重听、连续点确认防重、提示、撤回、调整、回家及刷新后续玩、答后动作、领奖、复玩新局、家长筛选、JSON/CSV。七关×四变体为 [0](variant0/results.json)、[1](variant1/results.json)、[2](variant2/results.json)、[3](variant3/results.json)。97、98、99、101 后续有变更，最终按 [0](final-variant0/results.json)、[1](final-variant1/results.json)、[2](final-variant2/results.json)、[3](final-variant3/results.json)覆盖原相应行。各目录 frames-sha256.json 是同期截图摘要。
- [独立完成](independent/results.json)、[保存锁](safety/results.json)、[结算中断](settle/results.json)每关另测。四关变更后复跑[失捕获、边缘和后台恢复](final-independent/results.json)、[写盘失败](final-safety/results.json)、[中断重进与仅一次奖励](final-settle/results.json)。最终矮拱测试分别用两种低块放左右两侧，木牌测试有半格密排和过宽两种。
- [WebKit](final-webkit/results.json)1024×650、1180×820 共 14 组，在临时上下文触摸首页、重听、帮助、回家，正式题用合成进度直达测布局。最小目标约 71 CSS 像素，未做全程 WebKit 多指拖放。
- npm run build、node scripts/release.mjs、node scripts/check-release.mjs。984 条本地语音，独立回放 [dist](final-dist/results.json)、[release](final-release/results.json) 各七关，smoke 略截图，单文件内嵌声音不按网络 URL 核对。仅重启本项目 4174。预览脚本第一次多翻了一页，已改成 [20 页 101 个入口](preview/results.json)并点末关再回家。回归 [88、92、94](window/results.json) 无提示完成和[九件玩具、家长导出](moon/build.json)。
- 复跑示例为 python -X utf8 scripts/test-track.py .tools/check101 --levels 101 --mode variant3。其它模式包括 independent、safety、settle、variant0～variant2、--engine webkit --mode layout，构建用 --mode smoke --path /release/ 或 /dist/。scripts/test-track-preview.py 依赖 4174 上的本项目服务。

音频内容在真 iPad 上是否听清、Safari 长按和边缘系统手势、指腹遮挡及四岁儿童能否自行发现场景变化仍待陪玩。没有操作真实浏览器档案或部署到 NAS。
