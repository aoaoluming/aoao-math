## 首轮技术审查报告（33～42，冻结快照三文件）

结论：**有阻碍**。4 个可复现问题，其中 2 个 P0。

---

### P0-1 结算失败后状态被污染，首通奖励永久丢失
位置：`story-math.js:159-170`（`next()`）、`story-math.js:555-567`（`suspend`）、`story-math.js:68-71`（`persist`）。
原因：第二段故事结束时先把 `s.phase = "done"` 写进内存，再 `await complete()`。`complete()` 返回假时只设 `failed = true` 并 return，`s.phase` 不回滚。此时 `failed` 只拦住了 `active()` 路径，而 `visibilitychange`/`pagehide` 的 `suspend()` **不检查 `failed`**，照常 `persist()`，把 `phase:"done"` 落盘。下次进入：`show()` 的 done 分支（`:491`）只渲染结局页，不再调 `complete()`，`run.settled` 仍为 false → 首通 4 胡萝卜再也拿不到；保存失败锁定也被这条旁路绕过。
复现：第二段 `action` 完成后点小脚印，让 `complete()` 返回 false，切后台再回来刷新。
最小修法：`complete()` 失败时回滚 `s.phase = "action"`；并在 `suspend()` 与 `persist()` 入口加 `if (failed) return;`。

### P0-2 40 关（partition）数学图像与答案相矛盾
位置：`story-math-art.js:124-143`（else 兜底分支）、`story-math-model.js:126-127`。
原因：题面是「一共 `left` 颗果子，一袋放了 `right` 颗，另一袋几颗」，答案 `left - right`；但渲染走和 `add` 几乎相同的兜底分支，左盘画 `left` 个、右盘画 `right` 个实物，视觉上是两堆并列（整体被画成了部分）。孩子按图一一点数右盘得 `right`，判定却要 `left-right`，图文判定三方不一致。
最小修法：为 `partition` 单独分支——左盘画 `left` 个代表「一共」，右侧第一袋画 `right` 个、第二袋只保留已有的虚线轮廓（`:143`）作未知量，不再画第二堆实物。

### P1-3 hint 直接把答案画出来
位置：`story-math-art.js:177-178`。
原因：`d.hint` 渲染 `q.answer` 个高亮圆点，数量即正确答案；`equal` 题更是直接给出单侧应放数量。与 `lines.hint`「照着亮起来的物件一个一个核对」的意图不符，`hintLevel:1` 的独立标记因此等价于代答，家长事件里「提示后完成」失去区分度。
最小修法：改为高亮题面实物本身（按 `q.left`/`q.right` 逐个描边），圆点数量不与 `q.answer` 绑定。

### P1-4 跳云垫预览落点与命中判定不一致（38、42）
位置：`story-math.js:332`（`clamp(...,390,875)`）、`:442`（`Math.abs(flight.to-785)<=92`）、`story-math-art.js:302,311`。
原因：目标垫视觉范围 cx 785±105（680～890），预览虚线终点与落点圈直接画在 `d.jumpX`；判定窗口却是 693～877。孩子把圈明确压在垫子左缘（680～693）松手会判失败，松手结果与松手前预览不一致。
最小修法：把判定阈值与视觉半径对齐（`<=105`），或把落点圈半径/垫子视觉宽度收到 ±92。

---

其余重点项抽查未见阻碍：`pointerdown` 的 `isPrimary + button===0` 过滤使多指第二指被忽略；`up`/`cancel` 均校验 `pointerId` 并释放捕获，`lostpointercapture` 复用 `cancel` 时 `held` 已置空不会重入；`pointercancel` 在 `math` 阶段不提交任何珠子/点心移动，`align` 的 `rowOffset` 正确回滚；`flight` 存在时 `next()`/`down()` 均拒绝，动画中断由 `clear()` 统一收尾；`flush()` 的 `clock` 只在 `math() && !solved` 累计，隐藏页置零，时长不会虚高。

一处待确认（不计入上列）：42 关 `chooseStoryRoute` 只改 `run.questions[index]`，挂载时未按 `s.routes` 重放。若 `run.questions` 确实随全量 state 持久化则无事；若刷新后题目由 variant 重新生成，玩家选的 spray/jump 会退回默认 launch。需在 `app.js`/`adventure-model.js` 侧确认，本轮按只读范围未查。