# 复核：四处可定位问题 + 一项待测

**1. 数学分餐：落点取"第一个命中"而非最上层 —— direct-drag.js:21**
`move` 给每个命中矩形都加 `drop-inviting`，`end` 用 `[...querySelectorAll(target)].find(...)` 取 **DOM 顺序第一个**。`.shared-tray[data-bowl=tray]` 在 markup 中排在 `.bowl-row` 之前（adventure.js:447）。若两者矩形在 iPad 横屏下有任何重叠，松手在碗上会被判成"放回托盘"，孩子看到的是份额倒退。属真实逻辑缺陷；是否实际重叠取决于 style.css，本轮不在只读范围 → **待测**。
验证：F12 平板触摸，把一份从托盘拖到最上排碗的上边缘松手，看 `drag_transfer` 的 `to` 是不是 `tray`。
改法：`find` 改为按 `getBoundingClientRect` 与释放点距离最小者，或只对最后一个命中项保留 class。

**2. 胡萝卜篮：触摸点按完全无响应 —— pet-life.js:93-94**
`basket.onclick` 加了 `e.detail===0` 守卫（只走键盘/AT），而喂食只有 `directDrag` 的"松手在兔子上"一条路径。手指轻点篮子：`down` 起拖 → 在篮子上松手 → `dest` 不是 `.rabbit-button` → 什么都不发生，无声音无动画。四岁最常见的就是先点一下试试。
改法：`end` 里若未移动且落在篮子内，视作点按喂一次（复用 `drop` 回调）。
**双扣待测**：`down` 的 `preventDefault` 是否在所有浏览器都抑制后续 click。若某浏览器发出 `detail===0` 的 click，拖喂成功后会再 `onFeed()` 一次 = 多扣一根。验证：拖喂一次后看 `carrot` 余额与 `pet_interact/feed` 日志条数是否为 1。

**3. 撤销仍是 `pop()`，与新的"重摆/回收"不匹配 —— kitchen.js:87**
`k.fruit[h.existing]=placed`（:194）会把被移动的水果写回**原下标**，而 `↶` 删的永远是数组末尾。孩子移动第 1 颗后按撤销，消失的是最后摆的那颗。此项本轮未改。
改法：记录 `lastRemoved`/`lastAction`，撤销优先还原它。

**4. 回弹 ghost 可能跨场景残留 —— food-play.js:39-40**
回弹走 `animate` + `finished.finally(remove)`，此时 `held` 已置 null，所以 `foodDrag` 的 cleanup（:45）清不掉它。若在 180ms 内切场景，`position:fixed` 的鱼食盒会压在新场景上。
改法：把 ghost 存入模块级集合，cleanup 时统一移除。

**5. 轻微残留 —— adventure.js:174**
`const p=activePointer;` 之后 `p` 未再使用（拖尾阈值已移除），是改动留下的死变量；无运行影响。

**未发现**：多指遗留（kitchen/food/direct-drag 的 `held?.id!==e.pointerId` 守卫与 `pointercancel` 路径均正确）、地图 `a.mapPosition` 提前落盘、拖起原水果重影（:367 已按 `held.existing` 跳过）。

以上为静态代码推演，非真实试玩。