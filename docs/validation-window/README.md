# 窗边剧场触摸验证 · 2026-12-12

[设计、四轮反馈和实际取舍](../review/window-20261212/README.md)。[88 探索小样](index.html)只写当前标签页，[样例实测](results.json)。下列产品测试全部使用 Playwright 新建的隔离上下文与合成数据。

## 实际覆盖

- npm test 通过 [119 项](node.txt)。四种变体逐关验证可从自由操作走到答题、改摆、续局和完成，并检查音频文件、首通幂等及跨批当天预算。
- Chromium 1180×820 由 CDP Input.dispatchTouchEvent 发触摸。[首轮](r1/results.json)、[二轮第四变体](r2b/results.json)、[三轮第一变体](r3/results.json)各跑七关，含首指、多人触点、取消、停顿抖动、快速与多步拖动、错误后重摆、撤回、正式题自动语音和重听请求、重载保留、答后动作、回家、复玩变题、家长过滤和 JSON/CSV。另有[第二](variant1/results.json)、[第三](variant2/results.json)、[第四](variant3/results.json)变体。后者运行期间处理了 92 的相碰问题，92 最终以专项复跑为准。
- [无提示完成](independent/results.json)检查边缘按下、失捕获、模拟切后台。另测[保存失败](safety/results.json)锁定、[结算中止](settle/results.json)后重进与奖励仅一次。复跑[81～87](dock-regression.json)共用控制器无提示路线。
- [WebKit](webkit/results.json)两种横屏 1024×650、1180×820 共 14 组。实际轻触入口、重听与回家，合成状态进正式题核对布局与帮助按钮，最小实测目标边长约 84.7 CSS 像素。未跑 WebKit 全程拖动。
- 终版第 92 关独立重跑 [0](r4/variant0/results.json)、[1](r4/variant1/results.json)、[2](r4/variant2/results.json)、[3](r4/variant3/results.json)，含触摸分开、继续键收起、重新相碰。另有 [无提示](r4/independent/results.json)、[结算](r4/settle/results.json)、[写入失败](r4/safety/results.json)和[横屏布局](r4/layout/results.json)。上下镜下半侧兔子按水平轴上下翻转。浏览器目录曾选错，启动失败均未计入结果，改用各自的可执行文件重跑。
- npm run build、node scripts/release.mjs、node scripts/check-release.mjs，932 条本地语音。分别跑 [dist](final-dist/results.json) 与 [单文件](final-release/results.json) 七关，smoke 省略截图，单文件内嵌语音不按 URL 验证。主目录单文件 SHA256 为 38e5b002b60416f7e6afe09c39c5231fb7be20da24864305a2894d4fba162f24，与隔离包仅换行符有别，去除 CRLF 差异逐字节相等。另在[主目录产物](root-release.json)跑 88、92 和 94。
- 仅重启本项目 4174 预览，核对 [19 页全部 94 个入口和第 94 关进出](preview/results.json)、[玩具和喂食](moon/results.json)、[衣柜等](pet/results.json)。未清除真实存档，未部署。

## 复跑

例如 python -X utf8 scripts/test-window.py .tools/check-window --levels 92 --mode variant3。模式还有 variant0、variant1、variant2、independent、settle、safety；布局追加 --engine webkit --mode layout。构建产物用 --mode smoke 配 --path /dist/ 或 /release/。项目缓存 WebKit 时，将 PLAYWRIGHT_BROWSERS_PATH 指到 .tools/pw-browsers，Chromium 用本机安装目录。预览跑 scripts/test-window-preview.py 和带独立输出目录的 scripts/test-moon-toys.py、scripts/test-pet-companion.py。

普通话请求和资源对应可验证，未在实体 iPad 验听。真机边缘系统手势、指腹遮挡、慢拖舒适度与四岁儿童能否自行发现下一步仍待陪玩。
