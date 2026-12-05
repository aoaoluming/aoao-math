## 技术审查（只读 math-studio.js / bonus.js / app.js 片段 / style.css 尾部）

先说结论：拖影与吸附的 `lightLift` 补偿本身是一致的——ghost（`math-studio.js:426`）、`lightTarget`（`:326`）、`studioGuide`（`:458-459`）三处都减/加了同一个 22px，这条修复成立。问题集中在**未参与补偿的那几个矩形判定**和**松手阈值的死区**。

### 1. 取下灯泡的判定区没做 lightLift 补偿，与拖影不一致
`releaseStudio` 里 `within(p, 176, 347, 398, 160)`（`math-studio.js:553`）用的是手指原始坐标，而孩子看到的灯泡在手指上方 22px；取下判定还排在吸附判定之前。
复现：横屏按住已插灯泡，把灯泡**看起来**停在灯架上沿之上（灯泡 y≈360，手指 y≈382），灯泡被静默取回灯架。反之灯泡压在灯架里、手指落在 y>507 时不算取回。
同类问题：`lightTarget` 的纵向容差写死 76（`:332`），而高亮落点圈 r=39、插座热区半高 45。灯泡离插座两圈远仍会吸附并亮圈，视觉上"没对准却跳过去了"。建议纵向容差与 39/45 对齐，并让取下区走同一个 `y - lightLift`。

### 2. 松手阈值死区：11px 与 20/24px 之间什么都不发生
`movePlayroom` 把 `moved` 定在 >11px（`playroom-play.js:31`），但：
- 拉绳：`!moved || p.y - h.start.y > 20`（`math-studio.js:542`）
- 布帘：`!moved || Math.abs(p.y - h.start.y) >= 24`（`:469`）

复现：手指在拉绳上下移 15px 后松手 → `moved=true` 但位移不够 → 返回 null，`bonus.js:504` 只播 "return"，灯不切换、无语音、无手势提示。布帘同理（12–23px）。四岁孩子的小幅拉拽几乎都落在这个区间，表现为"按了没反应"。两处阈值应 ≤ moved 阈值，或 moved 后按方向判定。

### 3. 轻点灯架上的灯泡完全没有反馈
`releaseStudio` 对 `light-stock` 且 `!moved` 直接 `return null`（`:551`），而 `bonus.js:503` 的点按描圈白名单里有 `light-socket`、没有 `light-stock`。
复现：点一下灯架里的星形/圆形灯泡，不拖 → 无音效、无描圈、无旁白。首次尝试最可能的动作是"先点一下看看"，此处是纯静默。建议把 `light-stock` 加入白名单，或点按时给一次"按住拖到灯线上"的手势提示。

### 4. 非自由关：误碰拉绳即刻提交，记一次失败尝试
`if (role === "light-pull" && (!moved || p.y - h.start.y > 20)) { if (!d.free) return { submit: true }; }`（`:542-543`）。拉绳热区是 `pull = {882, 395}` 外扩 92×90，即 x≈836–928、y≈350–440 —— 正是横屏握持 iPad 时右手拇指根部压到的位置。
复现：横屏单手持握，拇指擦到屏幕右中部 → `down` 命中 `light-pull` → 抬手 `!moved` → `submit()` → `d.attempts++`、写 attempt 日志、播放重试语音。孩子没做任何操作就被判了一次错。建议非自由关的提交只认下拉手势（和自由关一致），或缩小拉绳热区、远离右侧握持带。

### 关于"误碰第二指"与"长按全选"
这两条当前实现是**成立的**，列出来供回归时核对：
- 第二指：`down` 有 `!e.isPrimary || e.button !== 0 || held` 三重闸（`bonus.js:395`），`move/up/cancel` 全部按 `held.id !== e.pointerId` 过滤，`setPointerCapture` + `lostpointercapture → cancel` 成对。第二指在拖拽中落下不会劫持，也不会触发 cancel。
- 长按全选：`style.css:5212-5216` 对 `[data-play-surface]` 及其后代关了 `-webkit-touch-callout`/`user-select`，`app.js:36-44` 再对 `selectstart/dragstart/contextmenu` 做 preventDefault。
- 父母选择例外也在位：`app.js:143/413` 在 `view === "parent"` 时摘掉 `data-play-surface`，`style.css:5223-5227` 另外对 `input/textarea/select/[contenteditable]` 恢复 `user-select:text` 和 callout——家长备注（`parentNote`）可正常选中复制。

### 缺少的实机条件（未验证项）
以上四条均为代码路径推导，没有真机/模拟器执行。要定稿需要：
1. iPad Safari 实机横屏，确认 `setPointerCapture` 下第二指与系统边缘手势的实际交互；
2. 真实触摸点与 `point()` 缩放换算（`bonus.js:372-387`）的实测偏差，#1 的 22px 偏移在高 DPR 下的可感程度；
3. 第 4 条需要实机握持姿势验证拇指落点是否真在 x≈836–928 带内；
4. 仓库内 `scripts/test-ipad-light-tolerance.py` 是未跟踪的新文件，我未读取/未运行——如果它正是这次容差验证脚本，其输出应优先于我的推导。

未修改任何文件。