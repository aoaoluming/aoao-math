已读完全部指定文件（未作任何修改）。下面是技术前审。

## 一、设计层面的结论（先回应"同是喂胡萝卜"）

你否定得对。现在 `partyView()`（app.js:935-939）里 dinner 和 birthday 的唯一差别是 `portion`（2 vs 4）和一顶帽子，手势都是点 `.party-plate` 加一，属于规范 §2.3 要自行筛掉的"点一下等动画 / 单纯增加次数"。新分镜的三个动作恰好分到三类数学关系上，建议锁定这个分工再做小样：

- **晚饭**：划圈搅汤（持续操控、无数学）→ 拖勺分餐（**等量分配**：每位同样勺数，可拿回重分）。
- **生日**：自由摆水果（**自由装饰，不判对错**，只是部分与整体的直观铺垫）→ 确认后划灭烛火（**数数与递减**：还剩几支）。
- **首页泡泡棒**：纯免费娱乐，**不产出胡萝卜、不记 attempt**（规范 §4、§8），只做手势练习和兔子反应。

下面 8 条是实现建议。

---

## 二、8 条实现建议

### 1. `s.party` 加版本与参数快照，旧档走原路径不迁移

`startParty`（model.js:83-102）只存 `{id,kind,served:[0,0,0],finished}`，且 `serveParty` 每次从 `ECONOMY.activities[p.kind].portion` **现读**目标值。一旦你改 portion 语义（勺数/水果数/蜡烛数），**正在进行的旧局会立刻错位甚至永远无法完成**（例如 served=[2,2,2] 而新 portion=3，或新 portion=2 导致 `every(n=>n===target)` 永假，因为旧值 4 既不小于也不等于）。

建议：
- `startParty` 把 `version:2, cost, plan:{portions, fruitMin, candles}` 快照进 `s.party`；此后所有判定只读快照，不读 `ECONOMY`。
- 旧档判据：`!s.party.version`。**保留现有 `partyView`/`serveParty` 作为 legacy 分支**原样渲染，让孩子把这一局分完、拍完照再退出；不做数据改写，也就不会出现迁移失败或重复发奖。新局自动走 v2。
- `memories` 只存 `{id,kind,at,theme}`，v1/v2 共用，相册（app.js:874-885）无需改；但给 v2 的 memory 多存一份 `snapshot`（水果位置/桌布）用于合影复现时不要回读已变的 ECONOMY。
- `validBackup`（model.js:125-142）没校验 `party`，导入旧备份不会被拒——但正因为不校验，**导入时要加一条 party 结构兜底**：`party` 存在但 `kind` 不在 `ECONOMY.activities` 里就当作已结束，避免 `partyView` 里 `a.name` 读 undefined 直接白屏。

### 2. 扣款幂等靠"状态机 + 单次写"，完成幂等靠 `memories` 去重

扣款侧现有防线是够的（`if (s.party && !s.party.finished) return false` + app.js:891 的 `busy` 闸 + 失败时 `persist()` 把 `busy` 永久置 true），**不要再加第二处扣费入口**。要补的是完成侧：

- `serveParty` 现在把 `finished=true` 和 `memories.push` 绑在同一次调用里，看似安全；但 v2 的完成条件会变成"三碗都满 **且** 蜡烛全灭"这类复合判定，并且会从多个交互（拖勺、划蜡烛）触发。请抽一个 `settleParty(s)`：
  ```
  if (p.finished) return false;
  if (!complete(p)) return false;
  p.finished = true;
  if (!s.memories.some(m => m.id === p.id)) s.memories.push({...});
  ```
  以 `p.id` 去重，刷新/重复点击/中断恢复都只会有一张合影。
- 合影按钮（app.js:921-933）目前**找不到 memory 时静默 persist**，且没有 `busy` 保护，连点会重复 persist；v2 顺手补 `bindTap` + 幂等。
- 全程**不要为搅汤/摆水果/吹蜡烛产出或扣除任何胡萝卜**，ledger 只保留 `activity` 那一条。

### 3. 逐操作保存：离散里程碑才写，连续手势只存内存 + 松手/离场 flush

`store.js` 的 `write` 是串行队列 + `structuredClone(state)` 全量快照，`state.events` 还在无限增长。搅汤、拖泡泡、划蜡烛每帧 persist 会把主线程和队列拖垮，还会让 `pet-life.js` 的 `log` 回调（app.js:164-167，**每次 log 都 persist**）在泡泡连点时产生事件风暴。

建议：
- 定义可保存的**离散状态**：`stir`（量化成 0..N 的整数格，跨格才写）、`served[i]`（每勺一次）、`fruits[]`（每次放下/拿回一次）、`candles[]`（每支熄灭一次）。手势进行中只改内存 + DOM。
- `pointerup`/`pointercancel`、`transition()`、`visibilitychange`、`pagehide` 各做一次 flush。
- 泡泡**不要逐个写事件**：按会话聚合（如每 10 秒或离场时写一条 `pet_interact {part:"bubble-wand", count}`），并给 `pet-life.js` 的 `log` 加一个 `{persist:false}` 选项，否则会改坏现有喂食/玩具的记录节奏。
- 刷新续玩必须能还原：搅拌进度、已分勺数、水果位置、已灭蜡烛——分镜第 2 格写的"刷新保留装饰与熄灭状态"就是这条。

### 4. 单指拥有操作、第二指不抢，取消一律恢复

现状不统一，新代码请按最严的来：
- `direct-drag.js:18` 有 `e.isPrimary`；**`pet-toys.js:143` 和 `pet-comfort.js:64` 只判 `held`，没判 `isPrimary`**。第二指在第一指释放后能立刻接管，也会在捕获期间收到 `pointermove`。新玩法统一 `if (held || !e.isPrimary || e.button !== 0 || !canPlay()) return;`。
- 三个新交互都要实现 `pointercancel` + `lostpointercapture` + 窗口级 `pointerup`（参照 `pet-comfort.js:145-148` 的 `endOutside`），**取消语义**：搅汤停在当前进度不回退（已量化的进度属于已完成劳动）、拖勺回到锅边不丢勺（`direct-drag` 的 `else sound.effect("return")` 分支已是这个语义）、划蜡烛已灭的保持灭、泡泡棒回原位。绝不吞掉物件（规范 §6）。
- 互斥链要补全：`pet-life.js:76` 的 `available()` 与 `disabled()`（第 123 行）目前只考虑 `toys` 和 `comfort`，**必须加入 `bubbles.pointerActive()`**，并且在 `mountMoonToys`/`mountMoonComfort` 的 `canPlay` 里反向加上 `!bubbles.pointerActive()`——这是三方互斥，漏一边就会出现"吹泡泡时胡萝卜被拖走"。
- 泡泡棒的 `pointerdown` 必须 `stopPropagation()`：`directDrag` 是挂在整个 `stage` 上的委托（`pet-life.js:118`），泡泡棒落在 stage 内，不拦截会被当成篮子拖拽的起手判定路径干扰。

### 5. 坐标与宽容命中：角度累计、线段穿越、最近中心

三个动作各有一个典型陷阱，都不能靠"指尖精确入框"：

- **搅圈**：复用 `pet-toys.js:130-140` 的 `pointerAngle` 思路，但判定要用 **`((angular - last + 540) % 360) - 180` 的增量累计并 clamp**（第 179 行已有这个写法，照抄），否则跨 ±180° 会瞬间倒转进度。半径给一个**宽环带**（比如锅口半径的 0.35~1.25 倍都算有效划动），中心小圈内不计角度（抖动会放大）。四岁孩子画的是歪椭圆，**不要要求连续圆度**，只累计有效角度总量，停手即停（分镜已写明"不按速度"）。
- **划烛火**：`pointermove` 在快划时采样间隔可达几十像素，必须用**上一采样点到当前点的线段**与每个火焰圆心求距离，距离 < r+宽容 即熄灭（规范 §6"快速线段穿越"）。顺带支持"漏了再划"。
- **点破泡泡**：同样用线段，而不是只认 `pointerup` 那一点；泡泡在飘动，命中要用**事件时刻的实时位置**，不要用上一帧 DOM 的 `getBoundingClientRect`（RAF 与 pointer 事件不同步）。
- **拖勺分餐**：`direct-drag.js:65-68` 用 `elementFromPoint(...).closest(target)` 判落点。三个碗挨着且孩子落点偏移时，顶层元素可能是碗之间的桌布，会判成"无效落点"。建议给 v2 传一个 `resolve` 回调，改成**先 elementFromPoint，失败则在所有 target 中取中心距最近且 ≤ 阈值者**；并保证 `move()` 的 `drop-inviting` 预览与释放判定**走同一个函数**（现在是矩形包含 vs elementFromPoint 两套规则，预览亮了却放不进去是四岁孩子最容易卡的地方）。阈值请按实际 CSS 尺寸实测记录具体 px，不要盲套（规范 §6 末条）。

### 6. 防选与浏览器默认行为：补拖影和新手势区

现有全局防护（app.js:36-44）只在 `[data-play-surface]` 或 `.rotate-device` 内生效。两个缺口：

- **`.direct-drag-ghost` 挂在 `document.body` 上**（direct-drag.js:26），在 play surface 之外，长按它仍可能出系统菜单/图片拖动。请确认其 CSS 有 `pointer-events:none; user-select:none; -webkit-touch-callout:none`——`pointer-events:none` 同时也是 `elementFromPoint` 能命中下方碗的前提，必须有。
- 锅、蛋糕、蜡烛、泡泡棒、泡泡都要 `touch-action:none`（搅圈是大幅度连续移动，最容易被当成滚动/缩放手势抢走），并逐一检查长按、连点、跨文字拖动、多指。`partyView` 里的 `<b>名字</b>`、`<small>0 / 4</small>` 这类文字正在手势路径上，是跨文字拖动触发全选的高发点。
- 家长页（`view === "parent"`）不加 `data-play-surface` 的现状保持不变，别动。
- 真机 Safari 的系统菜单和边缘手势本机测不了，如实列为待真机确认（规范 §7 末条）。

### 7. 离场清理：party 视图需要和 pet/adventure 一样的 destroy 钩子

目前 `transition()`（app.js:130-140）只清 `destroyAdventure` 和 `petLife`；party 视图没有任何生命周期对象，因为它是纯 HTML + 一次性 onclick。新玩法有 RAF（搅拌惯性、泡泡飘动）、定时器、pointer capture、音效，**必须**：

- `mountPartyDinner/mountPartyBirthday` 返回 `{destroy, stop, pointerActive}`，`transition()` 里统一 `destroyParty()`。
- 照 `pet-toys.js:250-253` 加 `visibilitychange` → `stop()`；`destroy` 里 `cancelAnimationFrame`、清 timer、`releasePointerCapture`、`ResizeObserver.disconnect()`、移除 window 级监听。
- 首页泡泡挂在 `.pet-stage` 上，而 `render()` 每次都重建 `app.innerHTML`（第 145 行）——泡泡模块必须由 `mountPet` 持有并在其 `destroy()`（pet-life.js:169-181）里一起销毁，否则会泄漏 RAF 和孤儿 DOM。注意 `bindAdventureLinks` 的分页（第 530-535 行）**刻意只替换 `.adventure` 以保留兔子**，泡泡要能在这条路径上存活，别把它绑死在整页 render 上。
- 泡泡的音效要限频（规范 §6："音效轻柔限频，读题优先"）；`direct-drag.js:42` 的 `sound.effect("slide")` 是**每个 move 事件都调一次**的，别照抄这个写法到搅汤上。

### 8. 引导、可发现性与"确认后才吹蜡烛"

- 三个新手势（划圈、拖勺、划过火焰、摇棒）都是首次出现，各自需要实物+小手+短句普通话示范，且**开始操作后立即让开**、停顿或取消后温和重现（规范 §5）。分镜里"演示手随时重看"要做成常驻小按钮。
- 生日的"摆好后自己拉铃开始"是**关键设计**：装饰阶段完全自由可反悔，拉铃才进入蜡烛阶段。请确保拉铃是**可撤回的**（还能回去加水果）或至少在拉铃前有一次温和确认——四岁孩子误触拉铃会直接损失自由玩的乐趣。拉铃状态要写进 `s.party.stage` 并参与续玩还原。
- 蜡烛**不用麦克风**（分镜已明确，正确：iPad 权限弹窗 + 四岁 + 不识字 = 必卡）。
- 不提前欢呼：三碗分完/蜡烛全灭之前不要播放庆祝音或点亮合影按钮（规范 §4 末条）。

---

## 三、本次应特别回归的风险（按优先级）

1. **旧 party 存档**：带 `party` 且 `!finished` 的真实存档进首页 → 点"继续兔子聚会" → 必须能用 legacy 路径分完、拍照、回家，`memories` 不丢、不重复。这是最容易出事的一条，`serveParty` 现读 `ECONOMY.portion` 的实现决定了**只要你动 portion 就会炸**。
2. **扣款/完成幂等**：邀请按钮连点、扣款后刷新、分到一半刷新、合影按钮连点、`persist()` 失败后的 `busy=true` 锁态 —— 核对 `ledger` 里 `activity` 只有一条、`memories` 只有一张。
3. **首页三方手势互斥**：喂胡萝卜拖拽 ×（风车/毛线球）×（窗帘）×（泡泡棒）两两并发，含第二指介入、拖到一半切后台、拖出 stage 松手。`pet-life.js:76/123` 的 `available()`/`disabled()` 和 `pet-toys`/`pet-comfort` 的 `canPlay` 四处条件要一起改，漏一处就出现物件被吞或双重动画。
4. **`mountPet` 生命周期**：首页分页（只替换 `.adventure`）、喂食动画进行中切走（`eat` 的 `done` 回调里 `petLife !== pet` 的守卫，app.js:604）、`bindTap` 的 500ms click 抑制与泡泡点击的相互干扰。
5. **存档写入体积与频率**：加入水果坐标、泡泡事件后，`state.events` + 全量 `structuredClone` 的写入耗时；用真实规模存档测一次，确认搅汤/连点不会把 `write` 队列堆积到几百毫秒。
6. **导入/导出与家长页**：`validBackup` 不校验 party，v2 结构进出一轮要无损；家长页的输入、选择、复制、导出不能被新的防选规则误伤（规范 §7）。
7. **既有 32 关与 adventure 回归**：本次动的是 `direct-drag.js`（若按建议 5 改落点解析，**全项目拖拽都受影响**）和 `model.js`——这两个文件的改动必须回归现有拖拽关卡，而不只是测 party。如果想把风险控住，建议 `direct-drag` 走**新增可选参数、默认行为不变**的方式。
8. **声音**：本机 WebKit 无 Web Audio，搅汤/泡泡/吹灭的音效和限频**不能宣称通过**，列为待真机确认。

---

按规范 §9，这份是 Claude 侧技术前审。接下来该用 `agent-test-invocation` 指定 `gemini-4-neon` 拿这张 storyboard.svg 做纯体验设计报告，两边意见合并、记录取舍后再动手；我这边建议的实施顺序是 **泡泡棒（最独立、免费、不碰经济）→ 晚饭（验证搅圈 + 拖勺两种新手势）→ 生日（依赖前两者的宽容命中基建）**。需要我把其中某一项展开成更细的模块接口草案吗？