# 本轮触摸与画面证据（2026-12-11）

全部为隔离浏览器上下文、合成余额/档案，未读取或清空真实孩子存档。PNG为实际浏览器截图；对应SVG按实屏几何导出绘图元素，供不支持PNG的Neon网关读取，**不是像素级复刻**，省略渐变/阴影。第三批起把重要试玩角标改为真实DOM图形，避免伪元素未导出造成误判。主开发者同步核对PNG。SVG不含程序源码或样式表。

- `before/`：接手时已有散步、三件旧衣、合奏的触摸与购买/失败回退检查。
- `round1/`、`round1-vector/`：首版60款，前一批纯PNG不可供Neon读取；后一批有SVG实际首评材料。
- `catalog1/`：初版60款实际兔身穿戴表，留下问题证据，非最终美术。
- `round2/`、`catalog2/`：第一轮改袖管、鞋型、耳夹/草莓和变形棒头后的新触摸画面。
- `round3/`、`catalog3/`：第二轮改临时衣架放回、7槽、实体碗篮、格纹裁切和三个独立鞋型。两种横屏CDP触摸均通过。
- `round4/`、`catalog4/`：蜜蜂鞋条纹/鞋底与低余额购买锁图标定点触摸复核；最终鞋表使用catalog4，衣服/首饰用catalog3。
- `final-webkit/results.json`：1024×650、1180×820触摸点按、60款浏览与免费预览、7部位购买/恢复、已收藏形状恢复、临时放回不消费、失败回退、无数学attempt。**没有WebKit CDP拖动，也没有声音验收**。
- `final-layout-chromium/results.json`、`final-layout-webkit/results.json`：每引擎4种横屏×12页，主按钮至少44px、无页面溢出；Chromium额外长按/双指取消、防选择与滚动。脱下整槽50×50，临时放回110×46。
- `regression-companion/`、`regression-party/`、`regression-comfort/`：原散步/合奏/旧衣消费、生日会、免费泡泡与顺毛/拉帘/喂食回归；旧陪玩脚本适配直接放回不再重复确认。
- `build/results.json`：最新dist与单文件release各三类20款、花式泡泡入口与旧第4关触摸入口，无pageerror。产物已重建，没有部署到NAS。

逻辑：53项Node测试通过（含旧关数量/随机/奖励、旧档保留、60款去除颜色后无完全重复图形、口粮保护、收藏幂等和备份字段往返）。新衣柜普通话MP3一条，沿用原声音系统，manifest共695条。音频请求/文件检查不是耳听。

运行脚本：`test-wardrobe-touch.py <目录> [webkit]`、`test-wardrobe-layout.py <目录> [webkit]`、`capture-wardrobe-catalog.py <目录> [clothes,jewelry,shoes]`、`capture-wardrobe-final-details.py`、`test-wardrobe-build.py`。Chromium不改默认浏览器路径；WebKit设`PLAYWRIGHT_BROWSERS_PATH=D:/work/aoao-math/.tools/pw-browsers`。

真实iPad/Safari边缘手势、指腹遮挡、持续挥动和泡泡命中、普通话和动物拟音听感、儿童的审美偏好与主动重玩仍待家庭实测。Windows WebKit不提供Web Audio，不能把它的交互通过写作音效通过。
