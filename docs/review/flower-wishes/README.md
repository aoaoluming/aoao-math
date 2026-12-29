# 月团团的心愿花果

[成长图](screens/growth.png) · [开花的花架](screens/day-5.png) · [最初六种的分镜](plan.svg) · [两轮设计讨论](discussion.md) · [收成与掉落](../../economy.md#2026-12-29-心愿花果) · [测试结果](checks.json)

![打开花图鉴能直接玩十二种新花果](screens/wish-page.png)

## 今天就想摸一摸月亮

首页点「大花房」，再点右上角「花图鉴」。第一页的十二张图都能点。先听名字，再碰一碰放大的花。想看别的，按「回图鉴」。哪怕家里没有空盆，也能随时玩。

| 点哪一盆 | 碰一碰会怎样 | 浇水天数 | 采收的胡萝卜 |
| --- | --- | ---: | ---: |
| [彩虹花](screens/rainbow.png) | 花心开出一道有白云的彩虹。星光从一头跑到另一头 | 3 | 2 |
| [月亮花](screens/moon.png) | 花瓣捧着一弯睡着的月亮。月亮轻轻摇，星星轮流眨眼 | 3 | 2 |
| [香蕉](screens/banana.png) | 小香蕉排队弯腰 | 4 | 2 |
| [苹果](screens/apple.png) | 树上的红苹果轮流跳起来 | 4 | 2 |
| [草莓](screens/strawberry.png) | 绿帽子摇一摇，果子上的小黄点依次变亮 | 2 | 1 |
| [葡萄](screens/grape.png) | 藤架上的一串葡萄轻轻摆动，果粒一颗接一颗弹起来 | 5 | 3 |
| [泡泡花](screens/popped.png) | 一大两小三颗泡泡可以分开戳。哪颗破了，花托就补哪颗 | 2 | 1 |
| [风车花](screens/pinwheel.png) | 四片彩纸叶转两圈，越转越慢。再点，接着当前的角度转 | 3 | 2 |
| [小伞花](screens/umbrella.png) | 点一下[收伞](screens/folded.png)，再点撑开，两滴水从伞沿滚下 | 4 | 2 |
| [灯笼花](screens/lantern.png) | 亮起暖光。枝下的灯笼先摆，穗子跟着晃 | 4 | 2 |
| [纸船花](screens/boat.png) | 种下就换水盆。两片叶子托起小船，碰一下，船头翘起，水纹漾开 | 3 | 2 |
| [冰淇淋花](screens/candies-1.png) | 换口味时添一颗糖。数到[五颗](screens/candies-5.png)后，糖一起跳舞、变色。关掉特写可以重新数 | 5 | 3 |

冰淇淋从草莓味开始，接着是香草、芒果、薄荷、巧克力，再回到草莓。手指停下来会念出最后挑的口味。关掉特写、切到后台或回家会取消等待中的播报。

## 自己种一盆

[种子盘](screens/packets-0.png)每页最多六包。彩虹、月亮和四种水果在一组，[六种会动的花](screens/packets-1.png)在另一组。左右箭头翻页。刚闯关拿到一包时，[带星星的新种子](screens/earned.png)排到最前面。点袋再点空盆，或直接把袋子拖进盆里。没浇水前放错了可以撤回。

新开档、以前的档案各送一套十二包，每个品种一包，只送一次。仍有八个起始盆，三株体验花占了三个盆，可以分批种。按左下水壶一起浇，隔天再来，漏一天也没关系。水滴标记可浇，小月亮表示今天浇过了。图里的「第几天」指实际浇过几天。

![十二种植物从种下到成熟的五天对照，每行最后一盆是成熟状态](screens/growth.png)

这张表用游戏里的种子袋和每一步的花盆画面排成，共 54 个生长状态。成熟后图鉴[亮起对勾](screens/all-twelve.png)。想多看几天，关掉大图就好。点成熟花盆里的[小篮子](screens/ripe-rainbow.png)才采收，胡萝卜进原来的钱包。十二种各采一次合计 24 根，空盆和图鉴都留下来。图鉴预览不会送作物、记答题或提前点亮收藏。

## 试玩中改了什么

- [初稿](screens/early-pop.png)把泡泡戳破后容易看到一根悬空的细茎。后来用粉色花托接住新泡泡。以静止的圆来判定落点，重叠区先响应最上面那一颗。三个泡泡有各自的恢复时间。
- 葡萄缩回小图的边界，灯笼增加弯枝和穗子，方便在小花架上和苹果区分。小屏图鉴用左右排图和文字，检查了 [760 × 360](screens/compact.png) 的触摸区域。
- 种完第一袋后，原来下一页的小花会跑到前一页。现在三类种子分组翻页，先拿走彩虹花，泡泡花仍在原来那一组。拿回种子后跳到它所在的一页。闯关刚得的种子仍优先显示。
- 连点风车只保留一次转动。小伞在合起时收掉尚未落完的水滴。两种浏览器的动画速度不同，检查灯笼和水滴时等画面真正出现再采集。
- 一次升级先在副本里预览。打开图鉴、触摸、取消拖动不会改旧档。成功种植、养护或成功关卡结算时保存版本 2。保留原花盆、原种子数、已开图鉴、当天的掉落和未抽完的种子。后续整轮抽取是 60 种不放回。[模拟结果](economy.json)

## 2026-12-29 本机验收

- Windows，Node 24.14.0。442 项测试通过，其中大花房 18 项。构建、目录版和离线单文件校验通过。对照原语音清单保留 1,466 条，新增 33 条，1,499 条均通过解码检查。[声音记录](../../validation-audio/README.md)
- 用打包后的网页在 Chromium 和 Windows WebKit 各走一遍图鉴预览、旧档赠种、撤回、种十二盆、五次浇水、重复浇水、刷新、逐盆保留、逐盆采收和余额复核。测试使用临时游客档案，扩盆时给模拟档案补了胡萝卜。在浏览器内推进日期，未改系统时钟。
- 两种浏览器各测六种横屏，开局 45 个可见按钮最短边均不小于 44 CSS 像素，中心可点。Chromium 离线单文件在两种尺寸下无外部请求。两个引擎分别通过临时账号切换及恢复彩虹花、荷花的测试。连换四次口味只播放巧克力味，下一次回到草莓味。换完立即关图或触发页面离开事件，未再收到口味音频。
- Chromium 用触摸输入从头玩前三关，第一关掉了铁线莲，回房后种下并刷新。另用合成档案检查 32 盆、60 种、40 次接续拨风车、8 次开合伞、口味轮换、减少动态效果、多指、拖出、取消、丢失捕获、跨午夜、日期回退、写入失败和恢复。
- 两轮设计讨论只用文字分镜。实装画面由本机走查，未做外部看图复评或 Claude 代码复核。Windows WebKit 用触摸点按和鼠标拖动，缺 Web Audio。没有真 iPad、真人外放听感或新版儿童试玩结论。未发布站点。

## 在仓库根目录复跑

先安装项目开发依赖、Python Playwright 和仓库约定的两个浏览器。前三关脚本需要本机预览在 4174 端口运行。离线包须先生成。账号测试自己创建临时数据库。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
node scripts/seed-balance.mjs
python -X utf8 scripts/check-voice-clips.py test-results/wishes/voice
python -X utf8 scripts/test-nursery-play.py test-results/wishes/release-cr wishes,rapid,safety,failures,audio,fill chromium release/web/
python -X utf8 scripts/test-nursery-play.py test-results/wishes/release-wk wishes webkit release/web/
python -X utf8 scripts/test-nursery-play.py test-results/wishes/flavors-chromium flavors chromium release/web/
python -X utf8 scripts/test-nursery-play.py test-results/wishes/flavors-webkit flavors webkit release/web/
python -X utf8 scripts/test-nursery.py test-results/wishes/release-chrome-layout chromium 6 release/web/
python -X utf8 scripts/test-nursery.py test-results/wishes/webkit-layout webkit 6 release/web/
python -X utf8 scripts/test-nursery.py test-results/wishes/offline chromium 2 file
python -X utf8 scripts/test-adventure-full-touch.py test-results/wishes/adventure
python -X utf8 scripts/test-accounts.py chromium
python -X utf8 scripts/test-accounts.py webkit
```
