# 月团团的 13 种数字花

从首页的「大花房」进去，找[顶上那朵彩色的 8](screens/room.png)。点开后可以直接玩全部 13 种。哪怕盆都住满了也能玩。原来的心愿花果还在花图鉴第一页。

![数字花同页展示，前两排是 1 至 9 和 0，第三排是 20、99、100](screens/choose.jpg)

## 带孩子玩

先让孩子自己挑花，听它的数字。点左边的大花会叫醒萤火虫，也可以直接摸右边的虫。摸到睡着的虫再划，会一路点亮。反过来从亮着的虫开始划，能让它们睡着。手指停下来，听听亮了几只。按月亮可以全部哄睡，再从头玩一遍。

| 数字花 | 试一试 |
| --- | --- |
| 1～9 | 例如点 5。[跟着小手](screens/guide.jpg)划一排，或试试[只叫醒两只](screens/fireflies.jpg)，再摸剩下的三只。 |
| 0 | [空空的池塘](screens/still.jpg)里没有萤火虫。划水有[涟漪和一闪而过的鱼影](screens/zero.jpg)，数目仍为零。 |
| 20 | [两排，每排十只](screens/lit-20.png)。五只挤在一起，留一道空隙，再排五只。轻轻往下划就能点亮两排。 |
| 99、100 | [点亮 99](screens/ninety-nine.jpg)后，按池子上面的 100。看看[右下角](screens/hundred.jpg)发生了什么。也能退回去比一比。亮过的排都留着。 |

## 把喜欢的数字留下来

点「种一盆」，回到架子后会看到[已经挑好的种子袋](screens/bag.jpg)。再点带绿框的空盆，也能把袋子直接拖过去。没浇水前可撤回。水壶每天点一次就行。看看[第一次浇水后](screens/flowers-1.png)的叶子和花苞。每种 2～5 个浇水日长成，成熟会[点亮收藏](screens/collected.png)。关掉特写就能继续养在架子上，只有点篮子才采收。花盆和收藏都能留下。

![合成进度在第五次浇水后，原来三株与十三种数字花摆在两架上](screens/flowers-5.png)

新旧进度各送 13 包，每种一包。原来手里有几包、养了多少天都保留。数字花各采收一次共 26 根胡萝卜。数字 100 和 99 一样收 3 根。点亮、哄睡和比较都免费，不记答题。看花时的亮灯状态随特写关闭而清空。[经济与掉落](../../economy.md#2026-12-30-数字花) · [下次陪玩](../child-iteration-log.md)

## 开发验证

2026-12-30，基于 00c4bc9。只使用隔离触摸页面、临时账号库和合成存档。测试中用浏览器的固定日期推进五天，扩盆靠合成进度的余额。全部素材是本轮代码实际画面。未使用孩子的浏览器、存档或照片。

- [分镜与实装复评取舍](decisions.md) · [检查汇总](checks.json) · [配音](../../validation-audio/README.md) · [30 天模拟](economy.json)
- Node 24.14.0 下共 462 项逻辑测试，其中大花房 21 项。目录版与离线单文件检查通过。Chromium 在本机预览和离线包均走过挑花、叫醒、比较和种下 100。离线包 13 种本地读音及报数、静音、切到后台均无网络请求。
- 两种引擎各测六种横屏。最小为 [760 × 360](screens/cards-760-360.png)，最大为 1366 × 1024。可见按钮中心可点，最短边至少 44 CSS 像素。大数的互动单位是一整排，另可点大花逐排唤醒。Chromium 连续触摸覆盖偏移、快慢划、反向、按住、第二指、取消、丢失捕获、防全选和减少动态效果。取消会恢复这次手势以前的亮灯状态。
- 两个浏览器均验证了旧档升级、写入失败重试、全部 13 盆从种下到采收、刷新、旧心愿花果与报数。Chromium 另把 73 种分三批种满图鉴，核对旧版移盆、撤回、连点特写、买盆和采收的失败恢复。前三关走实触通关，首包能在花房种下。
- 临时账号分别在两个引擎种下 100、彩虹和荷花。在新上下文登录，核对花盆、浇水天数、种子余量及账本。家长页输入和选择、复制事件、学习记录筛选与导出一并通过。WebKit 第一次在花房同步后的守护战等待题板超时，截图中已出现新题。单独按原命令重跑通过，未改等待时间或判定。
- 本机 Windows WebKit 用触摸点按和鼠标模拟拖动，没有 Web Audio。Neon 只看隔离画面与说明。Claude 入口没有返回可用的 Claude 技术报告。尚需真 iPad 观察手指遮挡、外放及孩子是否愿意再次比较和种花。

### 复跑

需要项目依赖、Python Playwright、默认 Chromium 和项目 .tools/pw-browsers 中的 WebKit。preview 和前三关使用本机 4174 端口。账号脚本自己建临时数据库。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
node scripts/seed-balance.mjs
python -B -X utf8 scripts/check-voice-clips.py test-results/numbers/voices
python -B -X utf8 scripts/test-nursery-play.py test-results/numbers/final-chromium layout,tour,numbers,planting,pond,readout,migration,fill chromium release/web/
python -B -X utf8 scripts/test-nursery-play.py test-results/numbers/final-webkit layout,readout,migration,numbers,planting,wishes,flavors webkit release/web/
python -B -X utf8 scripts/test-nursery-play.py test-results/numbers/legacy wishes,rapid,flavors,safety,failures,audio chromium release/web/
python -B -X utf8 scripts/test-nursery-play.py test-results/numbers/offline numbers,readout,tour chromium file
python -B -X utf8 scripts/test-nursery-play.py test-results/numbers/preview tour chromium preview
python -B -X utf8 scripts/test-nursery.py test-results/numbers/house-chromium chromium 6 release/web/
python -B -X utf8 scripts/test-nursery.py test-results/numbers/house-webkit webkit 6 release/web/
python -B -X utf8 scripts/test-room-loading.py test-results/numbers/room-load chromium
python -B -X utf8 scripts/test-adventure-full-touch.py test-results/numbers/adventure
python -B -X utf8 scripts/test-accounts.py chromium
python -B -X utf8 scripts/test-accounts.py webkit
```
