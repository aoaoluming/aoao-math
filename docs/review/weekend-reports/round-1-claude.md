读完 weekend.js / weekend-model.js / adventure-model.js / economy.js / app.js / model.js / store.js 与 round1 全部截图，本轮新发现 6 条：

**1. 随机题实际只有 2–3 套（严重）**
`weekend-model.js:12` `b=1+(variant*3+index)%3`，`3*variant%3` 恒为 0，b 退化成 `1+index%3`；a 周期为 3。8 个 variant 最多产生 3 套题；L7 更只有 2 套（`answer=2+variant%2`，`initial=bowls*answer`，:17）。`adventure-model.js:30` 的 signature 去重只排除上一次，重玩必然高频撞题。建议改成 `b=1+(variant+2*index)%3` 之类让 b 真正随 variant 变。

**2. 顶部参照物的"数量语义"三关三义**
`weekend.js:25` truck 画 `t.answer`（目标量），catch 第3关画 `t.a`（已有量，目标 total 没画），`:24` rope 画 `t.b`（要送走的量，而答案是 `initial-b`），`:25` wash 第3关同样画 `t.b`。同一张卡片孩子按图点数，L8/L5 会直接数成错误答案。建议统一为"目标留存量"或给送走/留下加不同图形标记。

**3. 无效触摸也计入操作与日志**
`weekend.js:70` `up()` 末尾无条件 `operation(t.type)`：空白处轻点、L7 按压不足 180ms（`:67` 的 `performance.now()-h.time>=180`）、载重已满的点击，都会播 `pop`、`d().operations++`、写 exploration 事件并 `persist()`。孩子得到"有反应"的假反馈，家长端操作数也被灌水。建议以状态是否真变化为准。

**4. cancel 回滚与已落盘日志不一致**
`weekend.js:72` 用 pointerdown 时的 `structuredClone` 整体覆盖 draft；而 `tick`（`:73`）在拖篮子期间可能已 `count++` 并 `operation('catch_apple')` 写入事件。系统取消指针后苹果数退回，日志里却留着接到的记录；且 cancel 分支未调 `persist()`，刷新后又回到更旧的已存状态。建议 cancel 只还原被该指针修改的字段并补一次保存。

**5. hintLevel 恒 0 污染家长指标**
`weekend.js:42` 写死 `hintLevel:0`（4–8 关无提示通道），而 `app.js:403` 以 `attemptNumber===1 && hintLevel===0` 定义"无提示首次正确率"。新五关会无条件计入该分母/分子，抬高比率，"提示后完成"永远为 0，和 1–3 关不可比。建议记录 `hintAvailable:false` 并在统计中分列。

**6. 画面遮挡与供料视觉不符**
L6 供料箱 `x25–155,y310–475`（`weekend.js:30`）与 `.weekend-dad{left:1%}`、`.weekend-child{left:12%}`（`style.css:4875-4876`）重叠，`level-6-math.png` 中积木被两只狗挡住大半；同处供料箱只画 3 块（`[0,1,2].map`），逻辑上限却是 `v.load<6`（`:63`）。另 L8 参照画在 `translate(690 70)` 无底板（`:24`），与其它关 `.quantity-reference` 卡片风格不一致，截图里像一只飞出画面的小熊。建议把角色移到右下或供料箱右移，并让供料堆数量跟随 `6-v.load`。

奖励链路（`model.js:60` settled 幂等 + `economy.js:11` 已补 4–8 关档位）与刷新续玩（`app.js:231` 复用未结算 run、`w.drafts` 持久化）本轮未见新问题。