## 定点审查

读了 `workshop.js:74–150`（down / move / end 及 paint 尾段 `:60–73`）、`weekend.js:339–391`（rope 划绳段）、`math-studio.js:323–340 / 545–566`。未修改文件。

**截图目录 `test-results/ipad-touch/round-3` 在工作区中不存在（glob 无匹配）**，所以这轮没有看任何截图，以下三条全部来自代码路径。如果目录在别处或尚未生成，我可以在它可见后复核。

### 1. 划绳：一次晚事件可以连切多个娃娃（weekend.js:365–381）

方向比 `0.35`（`:367`）只约束斜率，不约束**线段长度**。`forEach` 对 `held.prev → p` 这一整段做插值命中，段内所有 `x = 220 + i*90` 且 y 落在 140–270 的娃娃一次全部置 1。

iPad 上快速横扫时 pointermove 会被合并/延迟，`prev → p` 可能跨 200px 以上，等于一次事件切掉 2–3 个娃娃 —— 孩子感知是"碰了一个，掉了三个"。`held.swipe` 的 170px 轨迹夹断（`:383`）只影响拖影显示，不影响判定。真正的门槛应该是单段长度上限或每段只取最近的一个 `i`。

这也是三条里唯一会改变答案数量的，优先级最高。

### 2. lightTarget 的 radiusX 在插座变多时会相邻重叠（math-studio.js:326）

`radiusX = Math.min(58, 320/(total-1))`，而插座实际间距是 `640/(count-1)`（`socketPoint:309`）——恰好是 radiusX 上限的 2 倍。所以 `total` 较小时 58 被 `min` 钳住，相邻椭圆横向半径之和 116 < 间距 128，安全；但 `total` 增大后 radiusX 跟着缩，比例始终 1:1，**两侧椭圆永远刚好不重叠**——这条设计是自洽的，比我上轮的判断更稳。

存活的是另一半：纵向容差仍写死 `76`（`:333`），与落点高亮圈 r=39、插座热区半高 45 都不一致。灯泡视觉上离插座两圈远时 `distance <= 1` 仍可能成立，吸附发生且亮圈出现，但孩子没有"对准过"的感受。这是误吸附，不是错插座——影响体验不影响正确性。

### 3. 组装成功在 save 之前就触发了 ready()（workshop.js:124–138）

`end` 里顺序是 `state.build.push` → `paint()` → `await save()`。`paint` 尾段（`:65–72`）一旦发现 `state.build` 齐全就 `notified = true` 并调 `ready()`。也就是**关卡完成回调先于持久化**，且 `notified` 是单向闩，`save()` 失败或组件已销毁都无法回退。

多指方面这里是干净的：`down` 有 `held || !e.isPrimary || e.button !== 0` 三重闸（`:76`），`move/end` 按 `held.id !== e.pointerId` 过滤。取消路径也对：`released = e.type === "pointerup"`（`:105`）使 `pointercancel` 必然走 `success = false`，拖影移除、`touched` 类清掉。
但 `held = null`（`:108`）发生在 `await save()` 之前，**await 期间 `down` 的 `held` 闸是开的**：此时第二次按下可以开始新拖拽，与仍在 pending 的 `paint`/`save` 交错。配合 `notified` 的单向性，这是"已报完成但状态未落盘"的窗口。

### 待真机项

- 第 1 条需要实机确认 Safari 的 pointermove 合并步长，这决定一次晚事件实际能跨多少 px。
- 第 3 条的 await 窗口在真机上是否够长到被四岁孩子的连点命中。
- 第 2 条的 76px 容差是否真的可感，需要高 DPR 实拍。
- round-3 截图缺失，上述均未经视觉交叉验证。