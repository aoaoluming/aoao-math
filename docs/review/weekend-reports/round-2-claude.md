读完改动后的 weekend.js、weekend-model.js 及 round2 全部截图。上一轮的遮挡、洗澡回退、压模造型、绳子箭头、车斗倾倒、背景分层均已在代码与截图中确认落实（`weekend.js:30` 供料箱上移至 y160、`:61` 单只点回泥巴、`:31` 压模工具、`:24` 箭头朝下、`:64` tip 点击倾倒、`:37` 三套背景）。随机题也已修好（`weekend-model.js:12` 的 `Math.floor(variant/3)` 使 8 个 variant 产生 8 组 a/b）。

本轮仍存在的最严重 3 个问题：

**1. 第4关苹果只有按住手指时才掉落（核心玩法失效）**
为抑制空点日志，`weekend.js:74` 给 tick 加了 `&&held&&held.hit!=='remove'`。结果松手后 `fall.y` 冻结，画面静止；孩子按引导语"移动篮子接苹果"松手观察时，苹果永远停在半空，只能一直按着屏幕才有雨。建议恢复无条件下落，噪声问题改在 `operation()` 侧治理：接到苹果时只 `d().operations++` 并记事件，不复用会误报的通用路径。顺带 `fall` 是闭包局部量（`:12`），刷新后苹果回到 `300+variant*83`，与"续玩"语义不符，宜并入 `w.drafts[stage]`。

**2. 第5关第3题参照卡仍显示"不洗的那几只"，没有方向标记**
`weekend.js:25` 在 `w.stage===3` 时画 `t.b` 只小熊，而题目 `weekend-model.js:15` 要求洗净 `8-b` 只、正确答案也是 `8-b`。绳子关这轮补了向下箭头（`:24`）区分"送走"，洗澡关没有同等处理——卡片里三只干净小熊和"洗干净多少个"并排，照着数就是错的。建议给 stage3 的参照加"明天再洗"的标记（如打叉/月亮图标）或改画 `8-b` 只目标量，与 truck 关的 `t.answer` 口径统一。

**3. 接苹果期间每帧重建整幅 SVG，并每颗苹果写一次 IndexedDB**
`paint()`（`:35`）用 `innerHTML=reference()+scene()` 整体替换，tick 每帧调用；同时 `operation()`（`:20`）内 `persist()` 会 `structuredClone` 整个 state 入库（`store.js:27`）。iPad 上 60fps 全量重排加连续落盘，容易掉帧并让 `pointermove` 延迟。建议把下落苹果拆成独立 `<g>`，tick 只更新它的 `transform`；接到苹果时合并保存（如 300ms 节流或仅在 `up`/`hide` 时落盘）。

另两处可顺带收口：`:70` 的 `changed` 把 `truckX` 计入，纯拖车也会发 exploration 事件并播 `pop`；`:51` 的 `if(held)return` 使先落下的手掌长期占用指针，后到的手指完全无响应，可考虑对未命中任何 `data-hit` 的旧指针让位。