# 月团团的大花房 · 六十四种新花

从首页点「大花房」，再点右上方「花图鉴」。[底部一排小花书签](screens/album-1024-0.png)能直接换页。左边六个保留旧顺序，右边六个绿色底的书签分别是樱花、桂花、康乃馨、油菜花、君子兰和三角梅。

![六十四种新花的盆栽实绘](screens/all.png)

## 先看花，再选种子

1. 点樱花书签，打开[枝头春花](screens/album-1024-6.png)。可以先让孩子随便选一朵听名字。樱花花瓣尖上有小缺口，杏花下面露出红萼，仔细看看桃花旁边的叶子有多长。
2. 点[种一盆](screens/tulip-1024.png)会回到对应的种子盘。[挑好的种子袋和空盆都亮起来](screens/selected.png)。再点一个空盆，或把种子拖进去。浇水前可按弯箭头拿回。没有空盆、种子已经用完，也能继续翻图鉴、看大图、摸花和重听。
3. 一次浇水只浇正在看的房间。不同的花要浇 2～5 天。看看[从种子到开花](screens/growth.png)的变化。想留花就关掉特写，点篮子才采收。小蜜蜂会拜访樱花、油菜花等花朵，碰一碰芝麻花和凌霄花会响起小铃声。
4. 完整账号版可以[送一朵樱花](screens/cherry-gift.jpg)，摆好后还会[留下送花人的标记](screens/cherry-signed.jpg)。[来访画面](screens/cherry-picked.jpg)会告诉孩子谁来摘了什么。未录的名字沿用原来的通用提示。离线单文件和静态目录玩的是游客版。

大花房现有 112 种普通花、12 种心愿花果和 13 种数字花，共 **137 种**。每份新旧进度都有这 64 个新品种各一包。图鉴可以分批收齐。四间最多摆 128 盆，不必为腾位置拿掉喜欢的花。下图使用合成进度，把全部新花种在两间已购满花盆的房间里。

[前 32 盆](screens/room-1-day-5.png) · [后 32 盆](screens/room-2-day-5.png) · [收进图鉴](screens/all-grown.png) · [最小横屏书签](screens/album-760-8.png) · [小屏选种](screens/passionflower-760.png)

## 重画的三款和原有叶片

![郁金香、荷包牡丹、帝王花的花头和叶片改前改后](screens/three.png)

原有 48 种逐一核查了茎叶，保留其余 45 种的花头。可以从[叶片前后对照](screens/leaves.png)看红三叶的浅色折纹、仙客来的银斑，比较荷花与睡莲的叶缘。想把更多花放在一起看，有[全部旧花](screens/originals.png)、[开花前的旧花](screens/original-buds.png)和[开花前的新花](screens/buds.png)。每个品种的画法和新花名单见[逐项核查表](foliage.md)。

## 核验边界

2026-12-31，Node 24.14.0。画册由实际游戏绘图生成，触摸画面来自隔离浏览器，日期和余额用合成进度控制。没有读取真实玩家存档、改变系统时钟或调整系统音量。前后对照用 0bb0251 的绘图与本轮版分别生成。

- [检查汇总](checks.json) · [美术与触摸迭代](decisions.md) · [赠种与采收](../../economy.md#2026-12-31-六十四种常见花) · [普通话录音](../../validation-audio/README.md#2026-12-31-六十四种常见花)
- Chromium 和 Windows WebKit 各查 6 种横屏，最短按钮边长 44 CSS 像素。每种新花都从图鉴选中，放入空盆，逐日浇水，刷新后核对花龄、余量与采收。旧档先不落盘，成功操作后保留原物品、礼物和掉落状态。Chromium 另查拖动偏移、快慢、多指、取消、中断回滚、重试、连点和防选择。Windows WebKit 用触摸点按，拖动以鼠标模拟，没有 Web Audio。
- 112 种普通花合计 504 个生长画面。逐个检查花架及大图，再加花头、带叶图鉴和袋子，每种浏览器各 1,344 个 SVG。使用带留白的两倍画布测绘制结果。没有空图、数值错误或越界笔画。另用旧版模块比对 48 种原有花头，变更集合正好是郁金香、荷包牡丹和帝王花。
- 504 项 Node 测试通过。Chromium 用 32 盆分五批种齐 137 种，按房间分别浇水，买到 128 个盆并复查重复扣费。并行执行多组浏览器时，回图鉴、试穿、购房截图曾同时超时。保留原判定和时限，逐组复跑通过。另查首屏按需加载、好友花束、旧花房、数字花与心愿花果。两套浏览器均用临时账号在旧档收取樱花，换设备核对署名和收成。
- 文字讨论只涉及植物常识。自动审批未放行内部游戏截图与分镜，未获得外部模型的游戏画面复评或 Claude 技术报告。iPad 真机的花叶辨认、连点手感、外放和孩子重玩意愿还要[陪玩观察](../child-iteration-log.md)。

## 复跑

在项目根目录执行。浏览器脚本需要 Python Playwright、默认 Chromium 和项目 `.tools/pw-browsers` 中的 WebKit。前后对照需本地有 0bb0251。preview 使用已启动的 4174 服务，其余浏览器脚本使用隔离的回环服务或离线包。建议逐组执行，避免多个浏览器同时截图影响触摸计时。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
node scripts/seed-balance.mjs
python -B -X utf8 scripts/check-voice-clips.py test-results/garden/voices
python -B -X utf8 scripts/flower-sheets.py test-results/garden/proof all
python -B -X utf8 scripts/flower-sheets.py test-results/garden/compare compare
python -B -X utf8 scripts/flower-sheets.py test-results/garden/edge-chrome audit chromium
python -B -X utf8 scripts/flower-sheets.py test-results/garden/edge-webkit audit webkit
python -B -X utf8 scripts/test-nursery-botany.py test-results/garden/chrome chromium layout,migration,growth release/web/
python -B -X utf8 scripts/test-nursery-botany.py test-results/garden/webkit webkit layout,migration,growth release/web/
python -B -X utf8 scripts/test-nursery-botany.py test-results/garden/offline chromium tour file
python -B -X utf8 scripts/test-nursery-botany.py test-results/garden/preview chromium tour preview
python -B -X utf8 scripts/test-flower-visits.py chromium test-results/garden/friends botanical,voice,bunch
python -B -X utf8 scripts/test-flower-visits.py webkit test-results/garden/friends-webkit botanical
python -B -X utf8 scripts/test-nursery-play.py test-results/garden/regression wishes,rapid,flavors,safety,failures,audio,layout,tour,numbers,planting,pond,readout,migration chromium release/web/
python -B -X utf8 scripts/test-nursery-play.py test-results/garden/crops fill chromium release/web/
python -B -X utf8 scripts/test-nursery-houses.py test-results/garden/houses walk,bloom,all,safety chromium release/web/
python -B -X utf8 scripts/test-accounts.py chromium
python -B -X utf8 scripts/test-accounts.py webkit
python -B -X utf8 scripts/test-room-loading.py test-results/garden/loading chromium
```
