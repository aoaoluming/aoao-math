已按授权范围只读核查了 `src/wolf-play.js`、`src/story-math.js`、`src/story-math-art.js`、`src/effect-voice.js`、`src/audio.js`、`scripts/test-wolf-impact.py`（辅助读了 `src/story-math-model.js` 的 `flightPoint/launchTarget/segmentNear` 以手算弹道）。未修改文件、未委派。以下 5 项均以当前文件为准，按严重性排序；括号内为可复现的判据。

---

## 1. 命中判定圆与画出来的狼不一致：头、耳朵、帽子、爪子打不中（最严重，直接解释"无命中声、无反馈、打腿没反应"）

**根因（两处偏差叠加）**

- 渲染时狼身的 pivot 带 -20 的偏移：`wolf-play.js:58` `transform="translate(${pose.x} ${pose.y-20})"`，身体组再叠加 `translate(recoil+shake, -lift+16sit)`（`wolf-play.js:49`）。所以画面基准线在 `pose.y-20`。
- 判定却按 `pose.y` 取：`story-math.js:158` `y: p.y - r.lift + (r.sit?16:0)`，没有 -20。
- 判定形状是**圆**，半径取 `Math.min(rx,ry)=76`（`wolf-play.js:15`），而狼的绘制纵向范围是局部 `-144`（帽顶）到 `+137`（爪底），即画面 `pose.y-164 … pose.y+117`；判定圆只覆盖 `pose.y±76`，折算到局部坐标是 `-56 … +96`。

**可复现后果**：眼睛中线（局部 -49，见 `wolf-play.js:50`）以上全部落在判定圆外——整块额头、耳朵（-91…-126）、帽子（-99…-144）；爪子下缘（+96…+137）也在圆外。孩子对着狼的头部或爪子投，弹道穿过图形但 `hit=false`，只会走 `throw_retry`→`carrot-thud`，永远没有 Boom、没有 `data-wolf-soot`、没有 `data-wolf-leg` 的受击位移。

**修法**：让判定复用渲染的同一组常量。

```js
// wolf-play.js
export const WOLF_PIVOT_Y = -20;                 // wolfArt 里 translate 的同一个值
export const WOLF_HIT = { rx: 80, ry: 138 };     // 覆盖局部 -158…+118，贴合 -144…+137

export function movingWolfHit(a, b, oldTarget, target) {
  const u = { x: a.x-oldTarget.x, y: a.y-oldTarget.y },
        v = { x: b.x-target.x,  y: b.y-target.y },
        dx = v.x-u.x, dy = v.y-u.y,
        t = Math.max(0, Math.min(1, -(u.x*dx+u.y*dy)/(dx*dx+dy*dy||1))),
        nx = (u.x+t*dx)/target.rx, ny = (u.y+t*dy)/target.ry;   // 椭圆而非圆
  return nx*nx + ny*ny <= 1;
}
```

`story-math.js:158` 改为 `y: p.y + WOLF_PIVOT_Y - r.lift + (r.sit?16:0)`，`wolfArt` 的 `translate(pose.x, pose.y-20)` 同时改用 `WOLF_PIVOT_Y`，避免两处再漂开。落地后实测：aim 约 13…38 都能命中（现在是约 20…32）。

**同一根因的非阻断项（35 吊篮）**：`launchTarget(35)` 给 `{y:355或245, ry:60}`，`story-math-art.js:248` 画的篮子占 `target.y-13…+54`、兔子占 `target.y-110…-10`，圆心仍在 `target.y`、半径 `min(74,60)=60`，兔子头部 50px 打不中。隔离性本身成立：`isWolfLaunch` 排除 35（`wolf-play.js:2`），35 不产生 `impact`、不播 `carrot-boom`（走 `story-math.js:449` 的 `sparkle`），不渲染 `wolfArt/wolfBlast`——但判定偏移需要一并修，建议 35 也改成椭圆 `{rx:70, ry:82}` 并下沉 20。

---

## 2. 34 的木箱：碰撞盒比画面大 10–13px，且把合法 aim 窗口压到约 2–3°

**根因**

- 画面：`story-math-art.js:245` `rect x=505 y=330 width=82 height=130`（505–587 × 330–460）。
- 判定：`story-math.js:561` `{x:495,y:320,w:105,h:150}`（495–600 × 320–470）——左/上各外扩 10，右 13、下 10。贴着箱子边缘飞过的胡萝卜会被判"被挡"，而画面上明显没碰到。

**手算弹道（`story-math-model.js:218-229` 的 `flightPoint`，狼在 x=795, y=365）**：`aim=30` 时胡萝卜在 x=495 处 y≈370（落在箱子 y 区间 320–470 内）→ 必然 `blocked`；要越过箱顶需 `y(600)<320`，即 `aim≥31`；而命中要求到 x=795 时 `|y-365|≤76`，`aim=34` 时 y≈286.6（偏离 78.4，已经在判定圆外，且还要看狼当时摆到 749 还是 841）。净结果：**34 的合法 aim ≈ 31–33°**，即 `d.aim` 只允许 2–3° 的窗口 = 13.6 板单位 ≈ 手机上 4–5 CSS px 的下拉距离（`aim` 映射见 `story-math.js:390`，k=板宽/1000）。这是"投了十几根都没命中"的直接来源；修掉第 1 项后窗口会放宽到 31–40，但箱子这 10/13px 的画判不一致仍需单独修。

**修法**：`segmentBox` 直接复用画面矩形，把箱子的几何抽成一处常量（如 `story-math-art.js` 导出 `CRATE_34 = {x:505,y:330,w:82,h:130}`），`story-math.js:561` 改用它；并在 `scripts/test-wolf-impact.py` 里加一条 aim 扫描断言（例如 `aim` 26…38 中至少 6 个值能命中），防止以后再被弹道挤掉窗口。

---

## 3. 离场/切后台会整根丢弃飞行中的胡萝卜：无 Boom、无 thud、`shots` 却已 +1

**根因**：`story-math.js:714-729` 的 `suspend` 无条件 `flight = null` 并 `impact = null`，同时 `clearTimeout(afterImpactTimer)`、`sound.stop()`。而 `up()` 在起手时已经 `d.shots++`（`story-math.js:483`）。切后台（`visibilitychange`/`pagehide`）时若弹道在飞：`finishAction` 永不执行 → `d.hit` 不置位、`d.lastMiss` 不置位、`missPause` 不设、Boom/thud 都不播；回到前台后 action 阶段仍卡在 `!ad().hit`，孩子会连续再投，如果每次都在飞时被系统切走就完全看不到任何命中反馈。这也解释了"偶发无声"。

另外 `impact = null` 时没有做 `wolfOffset` 补偿（对比正常结束路径 `story-math.js:535` 的 `wolfOffset = impact.origin.x - wolfPose(wolfTime,0).x`），所以在 2.1s 翻飞中切走再回来，狼会从受击点直接跳到振荡器当前位置（最大约 46px）。

**修法**：`suspend` 里不要丢 `flight`，先结算再丢弃：

```js
if (flight?.kind === "launch") {
  const p = flightPoint(flight.aim, flight.time),
        target = isWolfLaunch(run.level,q()) ? wolfTarget() : launchTarget(run.level, s.episode, q());
  // 复用 tick 里同一段落地判定并调用 finishAction(...)
}
if (impact) { wolfOffset = impact.origin.x - wolfPose(wolfTime, 0).x; impact = null; }
```

若不想在后台结算，至少保留 `flight`（`tick` 的 `!document.hidden` 守卫本来就会暂停推进），回来时继续飞，而不是静默吞掉。

---

## 4. 只点不拖也算完成一次投掷：free 阶段可零投掷过关，永远不会听到 Boom

**根因**：`story-math.js:482` 只对 `h.moved` 的 aim 起弹道；否则落进 `story-math.js:503-509` 的兜底分支，对 `role === "aim"` 也执行 `finishAction(h.role)`。于是 tap 胡萝卜圈（`ring("aim",220,390)`，命中区 172–268 × 342–438，`story-math-art.js:212`）会：`d.operations++`、写一条 `action:"aim"` 的 `exploration` 事件（`hit:false, shots:0`），并在 free 阶段让 `ad().operations===1` 成立 → 触发 `speak(lines.freeNext)`，`data-story-next` 变 `story-ready`（`story-math.js:146-149`）。孩子可以一次都没投就进入数学环节，也不会有任何命中音效。

**修法**：

```js
if (h.role === "aim") {
  if (!h.moved) { guide(0); paint(); return; }   // 点一下只给示范提示，不计操作
  d.shots++; /* …原弹道代码… */
}
```

同时建议 free 阶段用"至少一次真实起手"而不是 `operations>0` 作为放行条件，避免后续再被其他 role 的误触绕过。

---

## 5. Boom 的自动路径是安全的，但存在三条会把 0.62s 爆音截断/吞掉的真实路径；重复命中不累积，但受击基点会跳

**核实结论（先给不成立的）**：`impactFeedback`（`story-math.js:160-171`）的顺序是先 `sound.stop()` 再 `effect("carrot-boom")`，自动台词延后 750ms 播；Boom 时长 0.62s（`effect-voice.js:5`），`source.stop(at+.62+.01)`（`effect-voice.js:127`）——留有约 120ms 余量，**自动台词不会截断 Boom**，测试脚本 `test-wolf-impact.py:56` 的断言方向也对。

**真实存在的问题**

1. **用户在 0.62s 内点"继续/重听"会截断**：`next()` → `show()` → `speak(line())`（`story-math.js:711`），`data-story-repeat` → `speak(line())`（`story-math.js:666`），都会进 `sound.say` → `stop()` → `stopEffects()`（`audio.js:41-51,156-157`），把正在播的 `AudioBufferSourceNode.stop()` 掉。命中后按钮立刻可用，孩子点一下就没声了。
2. **0.62s 内再次起手也会截断**：`up()` 的 `sound.stop()`（`story-math.js:493`）作用在 `playingEffects` 全量集合上，不区分语音和音效。
3. **300ms 冷却会吞掉第二次 Boom**：`effectSpecs["carrot-boom"].cooldown = 300`，`audio.js:98` 直接 `return false`；free 阶段连续两次命中（间隔 <300ms）第二次完全无声，但视觉会重启（见下）。

**修法**：给 `audio.js` 加"只停语音、不停音效"的入口（`stopSpeech()` 只做 `current.pause()/speechSynthesis.cancel()/duckEffects()`，不动 `playingEffects`），`say()` 内部改用它；`impactFeedback` 保留 `sound.stop()` 以清掉残留台词。`cooldown` 对 `carrot-boom` 降到 120ms 或按 `playingEffects` 里现有 Boom 是否仍在播来自行判定。

**重复命中（明确结论：不会无限叠高，但会跳）**：第二次命中时 `story-math.js:571-573` 用 `wolfBase()`（受击期间返回 `impact.origin`，y 固定）取 origin，却把 `y` 覆盖成 `target.y = p.y - r.lift`——即把"被炸飞到半空"的基点当成新地面。于是第二次 Boom 会让狼的基础高度整体上移最多 82px（`wolfReaction` 的 `lift` 峰值）并保持到 2.1s，随后 `impact=null` 时 `wolfBase()` 回到 `wolfPose` 的固定 y=365，**在恢复那一刻向下猛跳 82px**；x 方向则把 `recoil+shake`（≤ 约 36px）写进 `wolfOffset`，靠 `exp(-dt*5)` 在约 0.4s 内滑回。累积不会发生（y 不回写持久状态），但观感上是"越打越高然后掉下来"。

**修法**：新 `impact.origin` 只从"未被抬升的基础姿态"生成：

```js
const base = isWolfLaunch(run.level,q()) ? wolfPose(wolfTime, 0) : null;
impact = { age: 0,
           origin: { ...(base || {}), x: target.x - wolfReaction(0).recoil, y: 365 },
           point: { x: p.x, y: p.y } };
```

或更简单：`if (impact) { /* 受击 2.1s 内忽略再次命中，只保留计时 */ }`，避免同一段动画被重置（顺带也解决 300ms 冷却下的"视觉重启但无声"）。

---

**未发现问题的两项（按要求核对）**：数学/奖励链路与狼的反应互不影响——`finishAction` 在 `["throw_hit","throw_retry"]` 分支 `return`（`story-math.js:443-448`），跳过 `sparkle`，`operations`、`events`、`balance`、`complete()` 均不读取 `impact/wolfTime/dodge`；`show()` 首行 `clear()`（`story-math.js:625-646,648`）会把 `impact/wolfTime/wolfOffset/dodge/missPause` 全部归零，切到数学场景后不渲染狼。35 关的渲染与音效隔离成立（见第 1 项末尾），仅判定偏移同源。运动目标与渲染的**时间一致性**本身没问题：`oldWolfTarget` 在 `wolfTime += dt` 之前取、`target` 在之后取，正好对上本帧末 `paint()` 用的 `wolfBase()`，`movingWolfHit` 做的是相对位移的连续扫掠，不存在穿模漏判——问题全部出在空间基准（-20、圆 vs 椭圆、箱子尺寸）上。
