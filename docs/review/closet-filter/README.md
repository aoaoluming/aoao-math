# 月团团试衣 · 2026-12-12

用户希望默认只看没买的，通过“我”找回收藏。最初按每类新增 100 款讨论，最终按每类新增 200 款交付。包包只做搭配比较，不计库存。基线 c7a427c。[复现](before/results.json)在草莓裙已购时普通衣架仍含它，试穿蓝围巾后点“我的”仍能直接扣费购买货架外的围巾。

[分镜](plan.svg)及 [Neon 设计](neon-design.md)。采纳实物入口、买完提示收纳、空架引导。初稿初稿图册先用 20 个主题，每格一个图案，实测最小屏触区再决定是否分层。初稿将初稿将原 20 件拆入每类 20 页，每页 1 旧 5 新。每类单独筛选，每次进门默认显示未买款。已买按拥有顺序倒排，每页至多六件。兔身和身上可脱下的搭配始终保留。切换模式、页、类别时清空临时试穿，扣费确认只属于当前试穿物。保留原 ID、穿戴部位、价格、免费试穿、预留口粮与存档保护。

数量以用户后续要求为准。衣服、首饰、鞋分别新增 200 件，共 660 件。每类 40 个主题页，前 20 页带一件原款，后 20 页各 5 件。首饰含 40 顶帽子，占原有头部槽。[扩展分镜](atlas.svg)和[实物图案评审](neon-atlas.md)后采用两屏图册，主题浅底和大翻页钮，帽贴加奶白底并上移。价格沿用 4～5、2～3、3～4。

## 体验与技术复评

[调用台账](runs.md)记录了 Windows 本机 agent-test-invocation 调用的模型回执、精确会话、耗时和读取文件。两次设计讨论和三轮双模型评审分别有有效报告。Neon 只读分镜或合成存档试玩导出的 SVG，逐张核查图形证据。Claude Code 另在隔离目录读取冻结的交互、分页、脚本与结果。运行快照省略动画、伪元素及部分样式，另存 PNG 供人工对照。技术评审没有覆盖绘图源文件，另做逐件试穿和图形边界检查。

1. [首轮体验](neon-r1.md)、[技术](tech-r1.md)、[实触](r1/results.json)。采纳收藏提醒、返回标志和精简翻页。拒绝跨主题补位，以免熊页混入狐狸。bindTap 通过赋值替换回调，未发现叠加监听，仍将“放回”改为只绑定一次，专用于退出试穿。脱下已穿的衣物只点镜下对应的叉。购买只在保存成功后撤掉物件，确认按钮同步锁定，补测放回时原搭配不变。
2. [二轮体验](neon-r2.md)、[技术](tech-r2.md)、[实触](r2/results.json)。PNG 已有星星和返回箭头，CSS 伪元素在矢量快照里丢失，改用独立 SVG，等收纳动画结束再截图。收纳标记保留到查看该类收藏或离开。空架按钮画出双向去处，消除过时的购买提示。统一按款式的固定章节编号跳转，买空的页从浏览顺序跳过，只剩老款时直接画老款。买掉各类第一件后实触核对 40 个图格编号及第一主题。
3. [末轮体验](neon-r3.md)、[技术](tech-r3.md)、[实触](r3/results.json)。未报告明显阻碍。技术意见中“只有购买和脱下会存档”不够准确，免费换穿也保存，但不扣款。末评后把空架按钮内部的 div 改为 span，保持原布局并重测。临时试穿、收藏提醒和图册页不写档。点“我”期间不会出现扣费确认，切换模式或类别时清空试穿。不同种类独立筛选，收藏按原库存写入的先后倒序排列，不依赖旧档是否保留完整账本。

## 图样与覆盖范围

- [图册](r3/atlas.png) · [试帽和耳夹](r3/pair.png) · [我的收藏](r3/owned.png) · [买空后](r3/complete.png) · [空收藏](r3/empty.png)
- [200 件新衣](gallery/clothes.png) · [200 件新首饰](gallery/jewelry.png) · [200 双新鞋](gallery/shoes.png) · [主题穿搭一](gallery/looks-0.png) · [主题穿搭二](gallery/looks-1.png)
- 新款组合了 40 个手绘主题图案、10 种衣服版型、10 种鞋型、10 种帽型和另外四个首饰部位。每主题各有五件新衣、五件新首饰和五双新鞋。每款有独立 ID、名称和图形。每类去色并去掉物件 ID 后仍有 220 份不同几何。小鞋面和耳夹上的图案是否容易分辨，仍需陪玩验证。
- [包包搭配](gallery/bags.png)只在独立展示页用游戏兔身试摆。宽肩带遮住项链、胸针、衣服图案及部分鞋，推荐侧挂小挎包，其次为手提包。没有新增背包槽、库存或消费入口。

## 本机验证

只用新浏览器上下文和合成存档。Chromium 的点击使用 Playwright 触摸，取消、抖动和多指序列使用 CDP。桌面 WebKit 验证布局、试穿购买与返回。无法证明 iPad 真机指腹手感、Safari 系统菜单、声音听感或儿童发现率。

- [逻辑](checks/node.txt)覆盖库存互斥、660 款逐件购买、帽子槽、未知库存、备份、明细和预留口粮。新增 8 条本地普通话，Edge TTS 晓晓，语速 -12%。[金额与保存规则](../../economy.md)。
- [两种横屏逐款试穿](checks/touch-final.json)核对试穿图与确认图的物件 ID、七槽、重穿、失败回滚和泡泡。[Chromium](checks/final.json)和 [WebKit](checks/webkit-final.json)复查切店、试戴、买入、换穿、刷新、跳页、空架和无数学尝试。
- [Chromium 布局](checks/clayout.json)与 [WebKit 布局](checks/wlayout.json)覆盖 1024×650、1024×768、1180×820 和 1366×1024，检查按钮、图册、边缘、无越界。[旧陪玩](checks/companion.json)测了散步、合奏、旧围巾与写失败。
- [打包版](checks/build.json)在 dist 和 release 逐页核对三类全目录、泡泡和第四关入口。[原玩具箱和家长导出](checks/parent.json)覆盖源码、dist、release。预览 127.0.0.1:4174 已核对项目进程后重启。

### 复跑

仓库根目录先执行 npm test、npm run build、node scripts/release.mjs、node scripts/check-release.mjs，并启动 4174 预览。以下命令需要安装对应的 Playwright 浏览器，若 WebKit 在 .tools/pw-browsers 下，运行它前设置 PLAYWRIGHT_BROWSERS_PATH。

```powershell
python -X utf8 scripts/test-wardrobe-touch.py test-results/closet/touch
python -X utf8 scripts/test-wardrobe-build.py test-results/closet/build
python -X utf8 scripts/capture-wardrobe-themes.py test-results/closet/gallery
python -X utf8 scripts/test-pet-companion.py test-results/closet/companion
python -X utf8 scripts/test-moon-box-build.py test-results/closet/parent
foreach ($engine in 'chromium','webkit') {
  python -X utf8 scripts/test-wardrobe-layout.py "test-results/closet/layout-$engine" $engine
  python -X utf8 scripts/test-wardrobe-filter.py "test-results/closet/filter-$engine" $engine
}
```
