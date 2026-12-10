已按授权范围读取四处：`src/adventure-model.js:33-48`（含 `adventureQuestionVariants`）、`src/weekend-model.js`（level 7 `press`）、`src/story-math-model.js`（`equal` 相关）、`src/adventure.js:473-485,795-801`（第3关点心过渡）。

## 逐项核查

**1. 新局优先换题面 — 相容**
`adventure-model.js:35-47` 的优先级是：先排除上局 variant（35-36），再按 `changedPrompts` → `changedContent` → variant 差异 → 全量兜底。`prompts()` 只比较 `q.prompt`，所以题面不同的候选优先被选中，符合"优先换题面"。`content()` 序列化时剔除 `id/version/variant/layoutKey/course`，即纯编号差异不算"换了内容"，这正是固定指令关要的语义。`Math.min(available.length - 1, ...)`（47）挡住了 `random()` 返回 1 的越界。

**2. 固定指令换实物内容 — 相容**
43+ 关的 `material` 由 `route` 决定、`left/right` 由 variant `v` 推导（`story-math-model.js:67-123`），同一 route 下不同 variant 的 `prompt` 必然不同，所以即使指令句式固定，`changedPrompts` 一层就能命中，不会退到兜底层。

**3. 第42关已选路线续玩 — 相容（模型层）**
`chooseStoryRoute:181-186` 用 `{ ...base.routes[route], routes: base.routes }` 覆写，`routes` 被保留，可反复改选；替换后的题仍带 `variant`，不影响下一局的去重比较。42 关三条路线类型为 `add/sub/missing`（74-75），都不走 `split`，与 `storyMathDraft` 无结构冲突。

**4. 每盘 1～3 块 — 相容**
`weekend-model.js:56-62`：`answer = 1 + ((variant+index)%3)` ∈ {1,2,3}，`bowls = index ? 3 : 2`，`initial = bowls*answer` ≤ 9，`word()` 覆盖到十。`weekendDraft:102` 的 `plates = Array(q.bowls || 2)`、`weekendAnswer:114-116` 返回 `[...d.plates]`、`weekendCorrect:120-122` 校验 `v.length === q.bowls && every === answer`，三者口径一致。两段铺垫文案（`weekendIntros[3]`、`weekendBridges[3]`）描述的 2 盘→3 盘顺序与 `index ? 3 : 2` 吻合。

**5. 缆车总数 4/6/8/10 — 相容**
`equal` 分支 `left = 4 + (i%4)*2` → 4/6/8/10，`answer = left/2` → 2/3/4/5。`storyMathDraft:189` 的 `split = Array(q.left).fill(-1)`，`storyMathAnswer:197-200` 按车厢 0/1 计数，`storyMathCorrect:201-204` 要求两厢都等于 `answer`——因 `2*answer === left`，未分配的珠子必然使某一厢偏小，所以"必须全部分完"是隐含且自洽的。`equal` 的 prompt（140）写死"份点心"，与 `cable` 路线的 `material`（121-122）一致。

## 阻碍

无可复现阻碍。范围内四处的数据生成、draft 结构与判题口径互相自洽，没有发现数量越界、数组长度不匹配或文案与 `bowls`/`left` 取值冲突的情况。

## 未覆盖范围（本次授权外，未读）

- `press`（3 盘）与 `equal`（10 块、每厢 5）的**渲染与拖放上限**：盘位/车厢的实际可容纳数、触摸命中区是否随 `bowls=3`、`left=10` 扩展，位于 weekend/story 的视图代码，未授权读取。
- `chooseStoryRoute` 调用处**是否重建 draft**：切换路线会改变 `q.type` 与 `q.left`，若已摆的 `beads` 未清零会带入新路线判题。模型层保留 `routes` 是正确的，但重建时机在 `adventure.js` 的 42 关流程里，本次只授权读第3关点心过渡文本，未能确认。
- 一处文案（非判题问题）：`adventure.js:801` 第3关过渡说"给大家一样多地分一分"，未点明三个盘子，而同类的 level 7 prompt 明写盘数；仅影响指令清晰度。

关于"用户选 4 判错"：本次未复现，也未定位成因，没有做任何修改。`equal` 在 `left=8` 时 answer 恰为 4，是值得优先排查的组合，但要确认需要读上面列出的渲染/交互代码。