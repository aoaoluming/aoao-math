# 第 21～23 关与月团团触摸记录

全部使用隔离浏览器和独立的游戏存档。环境为本机 Windows。

- `1180-820-results.json`、`1024-650-results.json` 各有三个关卡通关。两次错答、六次正确提交、首通奖励 12 根。包含掀布与重盖、轻点已摆点心、看过后如实归入提示、错旗与错误拖珠不写尝试、续玩恢复、撤下错灯与换灯。两种场景中月团团的存档数据均保持一致。
- `layout-chromium.json`、`layout-webkit.json` 各含四种横屏尺寸下第 20～23 关的 32 个实触导航与布局场景。每关两道正式题，旧关提交与三道新关的操作入口布局分别核对。
- `build-results.json` 记录静态产物与单文件发布包的触摸入口和三关的题面切换。`npm test` 含 35 项测试。
- `moon-comfort.json` 和 `moon-toys-regression.json` 各覆盖 1180×820 与 1024×650。包含帘环落下后与篮子按区分离、两指取消、拉上与拉开、顺毛后可立刻轻点耳朵、自由玩不扣粮、一次喂食扣一根和离开首页清理。原有风车和紫球也复查。
- `moon-webkit.json` 核对项目 WebKit 的帘环与耳朵点按入口。`parent-results.json` 用合成存档检查 23 个筛选项、混合新旧关记录、提示后标记、JSON/CSV 导出和备份恢复。

运行 `python scripts/test-math-studio-touch.py <输出目录>` 和 `python scripts/test-moon-comfort.py <输出目录>` 可生成新截图与结果。布局使用 `python scripts/test-bonus-layout.py chromium <输出目录> 20 21 22 23`。核对 WebKit 时将 `PLAYWRIGHT_BROWSERS_PATH` 指向项目 `.tools/pw-browsers`。本机 WebKit 缺 Web Audio。普通话及拟音实际听感、iPad 手指遮挡、跟手程度和儿童重玩仍待观察。
