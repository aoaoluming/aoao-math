## 门禁结论：**原三项阻碍全部解除，可进入真机试玩**（建议先改下方一行）

### 上轮三项核对
- **气筒**：`story-math.js:357-358` 已先 `clamp(p.y,210,365)` 再累加 `pumpTravel`，越界后差值恒为 0，微动不再充气。解除。
- **渡船**：`:348-352` 两叶 <70 判 `d.bump`，`story-math-art.js:289` 加 `story-boat-bump` 摇摆，乘客数仍取 `q.answer` 未减。解除。
- **41 提示框**：`story-math-art.js:174` equal 用 40/55/770/275，覆盖点心盒(45..205, 63..323)与两车厢(250..800, 77..293)，且不含正确数量。解除。

### Neon 改动核查（几何已逐项算过）
- 直接拖星：`storyItem` 统一带 `data-story="count"`，但 `down()` 在数学期优先 `closest('[data-story="snack"],[data-story="align"]')`、动作期白名单仅七个控件（`:304-309`），星星落在 align 组内→按把手处理，`count` 不会抢走投掷/船/缆车等命中。`count` 已并入 `commitMath` 点数标记白名单（`:287`）。
- 滑轨与把手：`first=115+rowOffset`，offset ∈[-55,140]，右端把手 `last+65` 最大 545、最小 230，热区 `(right-1)*75+150` 宽 ≥225，全程在 tray(65..840) 内；`storyGuide` 手势坐标与把手同式（art:432-437），不脱靶。
- 分袋问号：`right∈[2,4] < left∈[6,9]` 恒成立，第二框 `394..784`、顶线 `70..82+left*78≤784`，均在 tray(45..865) 内，未溢出。
- 结算/恢复链路未改动，仍是 round2 验证过的形态（`persist` 前置 `failed/dead`、`complete` 失败回滚 `action`），results.json 新增的 pump 与直接拖星两条边界已覆盖。

### P1（唯一，非阻断，一行修）
**渡船碰叶音效按帧触发（`story-math.js:350-352`）**：`if (d.bump) sound.effect("return")` 写在 `pointermove` 内，慢拖经过叶子时每帧一次（~60/s）连续轰响；且 `d.bump` 随 `ad()` 持久化，离叶后不复位，刷新后船壳保持摇摆态。
最小修法：改为边沿触发并复位——`const b = …some(…); if (b && !d.bump) sound.effect("return"); d.bump = b;`。

无 P0。其余（align 手势、packing 定时器、取消/多指/捕获）本轮未见回归。