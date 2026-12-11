## 最终报告（范围：savedParty/openParty、enterSelectedParty、moveGift 调用与取消分支）

### 1) 重复扣费 / 覆盖判定
**未发现重复扣费路径。** 扣费只在 `startParty`（model.js:83-102）发生一次；`openParty` 的恢复分支（party-studio-model.js:42-56）一律返回 `{paid:0}` 且不碰 `balance/ledger`；`fresh=true` 仅在 `found.finished && phase==='done'` 时才进入购买分支；购买失败有完整回退（63-73 行恢复 `party`/`partyShelves` 原引用）。未完成晚饭不会被覆盖：切换时 `old` 先进 `partyShelves[old.kind]`，`savedParty` 优先读 shelf。

**确证问题 1（历史已付生日的装饰会变成不可恢复）**
- 位置：`src/party-studio-model.js:74-77`（归档）与 `:17-37`（memory 重建）。
- 条件：某场生日已完成但**没点过拍照**（`memories` 里只有 `{id,kind,at}`，`fruit/icing/gifts` 只在 `party-play.js:201-207` 的拍照回调里写入）→ 再点“另开一场”。此时旧档从 `partyShelves` 删除、只写进 `s.partyAlbums`，而 `partyAlbums` 全仓无任何读取点（仅在 app.js:901 作为回退字段出现）。`savedParty` 的 memory 回退又只 `.reverse().find()` 取最近一场，所以更早的已付生日即使拍过照也取不回。
- 结果：旧生日恢复成空蛋糕（`fruit/icing/gifts` 为空），用户感知为“付过钱的作品被新场次覆盖”。
- 修法：在 `completeParty` 时把 `play` 快照写进对应 memory（而非只在拍照时写）；并让 `savedParty` 在 memory 之前先查 `s.partyAlbums`（按 memory.id 取），或改为按 id 查找多场而非只取最新一场。

### 2) enterSelectedParty 回退与写盘闸
**在该函数内未发现不一致。** `party/partyShelves/partyAlbums` 用 `structuredClone` 快照、`undefined` 用 `delete` 还原，`balance` 直接还原，`ledger/events` 用 `splice(size)` 截断，且 `event()` 在 `persistCompanionPurchase()` 之前调用、被同一次回退覆盖（app.js:901-910）。写盘闸一致：`persistCompanionPurchase` 内 `busy=true`，`finally` 置 `busy=storageFailed`，失败时保持 `busy=true`，`canPlay:()=>!busy`（app.js:189）阻止玩法继续写。

**确证问题 2（写盘失败后邀请框变成死弹窗）**
- 位置：`src/app.js:905` 与 `:907-910`。
- 条件：`persist()` 失败（`storageFailed`）。第 905 行已把 dialog 所有按钮 `disabled=true`，失败分支直接 `return`，既不 `dialog.remove()`、不恢复按钮、也无 `toast`。弹窗留在屏幕上且全部按钮不可点（只有底层的 saving-error 横幅提示）。
- 修法：失败分支内 `dialog?.querySelectorAll('button').forEach(b=>b.disabled=false)` 并 `toast('存档暂时写不进去，请先导出备份')`，或直接 `dialog?.remove()`。
- 边界（未证实、仅记录）：`openParty` 开头的 `rollDay(s)` 在失败回退中不还原 `state.pet`；因 rollDay 幂等且反映真实日期，本轮不计为问题。

### 3) 礼物守恒与数学日志
**守恒成立，且不产生数学 attempt。** `d.gifts` 以玩具种类为下标、每个种类只存一个位置，`moveGift`（:104-106）在放到兔子 `to` 前先清掉占用同一兔子的其它种类，故“盒内/某兔”互斥，不会复制玩具；礼盒只渲染 `gifts[k]===null` 的玩具（party-studio-art.js:21），兔子只渲染 `findIndex(v===i)`。取消分支安全：`end()` 中 `pointercancel/lostpointercapture` 走 `if(!success){draw();return;}`（party-play.js:459-462），不改 `d`，`draw()` 重建 DOM 清掉 `move()` 里设的 `opacity=".2"`；`down()` 要求 `e.isPrimary && button===0 && held===null`，多指被忽略。日志方面 `commit()` 只发 `log("party_play",…)`（:82），本模块无 `attempt` 事件，家长页统计（app.js:467/531）按 `type==='attempt'` 过滤，不受污染。

**确证问题 3（从合影恢复后礼盒状态自相矛盾）**
- 位置：`src/party-studio-model.js:31-32`（`giftOpen: false` 与 `gifts: 已送出` 并存）。
- 条件：三件礼物已送出并拍照 → 该场不再是当前场/货架场（走 memory 重建分支）→ 重新进入。界面显示礼盒**封着丝带**（art 的 `!d.giftOpen` 分支画出丝带与 `data-play="gift-ribbon"`），而兔子手里已经抱着三件玩具；拉开丝带后是空盒。引导函数 `guide()`（party-play.js:228-232）也会据 `!d.giftOpen` 把手势指到丝带上，指向一个空盒。
- 修法：重建时 `giftOpen: (memory.gifts||[]).some(v=>v!==null)`（或在 `partyPlay` 归一化时同样推导）。

### 验证边界
本轮仅静态阅读上述三处函数及其直接依赖（`model.js:startParty`、`party-model.js`、`party-studio-art.js` 的礼盒/玩具渲染、`direct-drag.js:bindTap`），**未运行** `tests/party-studio.test.mjs` 与 `scripts/test-birthday-studio-touch.py`，未读 Neon 报告、未读真实存档、未改任何文件。问题 1、3 的触发链基于代码路径推导，建议用上述脚本按所述条件各补一条断言复现。网关本轮正常，无 402。
