# 月团团的大花房

[满架画面](screens/full.png) · [家长反馈与两版分镜](design.md) · [数值设计](../../economy.md#2026-12-28-月团团的大花房) · [模拟结果](economy.json) · [验证汇总](checks.json)

![32 盆开在两架花架上](screens/full.png)

## 从哪里玩

[首页](screens/home.png)点「兔子聚会」右边的绿色大花房。下方「花房」仍进[露珠玩具](screens/old.png)。两边不共用花、水滴或进度。

1. [第一次进门](screens/entry.png)有八盆。向日葵已经开花，黄蒲公英和玫瑰还在长。先把荷花拖进有土的空盆，也可以点袋再点盆。[花盆会换成水盆](screens/pond.png)。点加号或没有盆的木座先看[购买页](screens/pot.png)，不够当天口粮就不能确认。总共能添 24 个永久花盆。
2. 点左下角水壶，[整架一起浇](screens/splash.png)。也可以只点一盆。第一次浇之前按弯箭头或把花盆拖回种子盘能拿回花种。拖盆换位置，不增加浇水次数。浇过的花有小月亮，明天再来。漏浇、隔天、离场都不会失去进度。[第一天的幼苗](screens/young.png) · [小横屏](screens/compact.png)
3. 点开花朵看会收几根胡萝卜。可以吹[蒲公英](screens/dandelion.png)、看看[采蜜](screens/sunflower.png)、轻碰[荷包牡丹](screens/hearts.png)和[荷花水面](screens/lotus.png)。想留下就关掉。点篮子才采收，花盆空出来，钱进原来的库存。图鉴的标记仍在。未开过的花也能在[图鉴](screens/album.png)看预览、听名字，预览不能采收。
4. 闯关时可能找到一包新种子。[第一关](screens/drop.png)实际掉了水仙花，[回花房](screens/found.png)放在第一包，带星光。没有空盆也会保留。确认过[守住菜园](screens/won.png)、[守护失败](screens/lost.png)和[夜游结算](screens/night.png)。旧关的数学记录和胡萝卜不会因采收改变。

## 本机走查与修正

| 首次看到的问题 | 改动与结果 |
| --- | --- |
| [第一版实装](screens/first-design.png)的空木墙占满画面，空木座和有盆的位置不容易分清。760×360 加上工具后槽位高 41.5 像素 | 改成透光的分层花架、有木纹的托座和带土的实体花盆。点种子后空盆亮起来，小手有起终点。六种横屏下 42 个初始按钮中心均可命中，最小边 44 CSS 像素 |
| 手指连点右下木座会碰到下一页的确认 | 弹层的购买和采收按钮放到原落点的另一侧。测试 5 个空位的原位连点，再拖出购买按钮、取消、重复确认，只有一次扣费。移到右下的荷花也逐项检查 |
| 幼苗过于相似，改叶形后一株仙人掌在中途绘制失败 | 调整长叶、锯齿、心形、浮叶和花苞。修正进度变量，逐一检查 48 种的全部生长阶段，再实种到图鉴全部点亮。水生植物采收后恢复空陶盆 |
| [放得过大的蜜蜂](screens/initial-bee.png)遮住采收区，WebKit 有时只显示花盆价格数字 | 单独限制蜂的大小、位置和振翅时间，给价格图标留固定宽度。两种浏览器复测，检查飞行中间帧、数字旁的胡萝卜和确认页上逐根可数的价格 |
| 花名和整条采收提示单播都在，连播却缺分句 | 为两句提示各补两条分句。逐个花名检查与提示拼接，再实际点种子和蒲公英，检测完整播放次序、重听和静音。[语音验证](../../validation-audio/README.md) |

这几轮是本机读图、代码检查与隔离触摸。自动审批在执行前拒绝把未公开的分镜交给外部 Neon，未向其他外部模型发送材料。没有外部报告、会话 ID 或可计入的模型轮次。[边界说明](design.md)

## 验收范围

- Windows，Node 24.14.0。438 项 Node 测试通过，包括 14 项大花房测试。实际结算走过全部 250 个存储 ID，累计首通 1,002 根，复玩共 8 根。前三关用空白游客实触，第一包花种种下并在刷新后核对。另玩首章、原算术守菜园和末章守护战，以及三关夜游。没有逐一手玩 250 关。
- Chromium、Windows WebKit 在 1024×650、760×360、1180×820、1024×768、1366×1024 和 844×390 试过入口、种植、采收、买盆与图鉴。满架用额外 100 根胡萝卜和每种 1 包花种的隔离测试档，仍在界面逐个买、种、浇和收。推进的是临时浏览器日期。共花 96 根，第一批 32 盆成熟后采收 68 根，空盆再种其余 16 种，遍历四页全部 48 个花名。[WebKit 画面](screens/full-wk.png)
- 拖动以松手所在的格子为准，间隙取最近格，容差为 18 像素、格高 24%、格宽 22% 的最小值。1180×820 实测指尖在上边界外 9 像素时袋子可放下，中线过道退回。Chromium 用 CDP 触摸测快慢拖、偏移、抖动、停顿、丢失捕获、多指、长按、全选、切后台和恢复。Windows WebKit 点击用触摸，连续拖动用鼠标。没有声称模拟到系统级边缘手势。
- 同一天反复浇、上海午夜、缺席多天、时钟回退、重种、新旧花房往返，以及种植、浇水、购买、采收四个环节的 [IndexedDB 写入中断](screens/storage.png) 都核验过。页面冻结时仍可导出备份，刷新恢复最后一次成功写入。账号另开临时数据库并换新浏览器上下文登录，核对荷花、最后一个盆、余额、围巾、原来的两块分水板、家长导出和同步冲突。
- 网页首屏保留两个脚本，进大花房再取花形和控制逻辑。新生成的单文件在 Chromium 断网后从磁盘重新打开，1024×650 与 760×360 走完种花、采收、购盆和图鉴，HTTP 请求为零。两种发行格式逐一比对 1,466 条 MP3。没有部署到外网。本次没有真实 iPad 或儿童参与，Windows WebKit 缺少 Web Audio。手感、发音和重玩意愿见[后续观察](../child-iteration-log.md)。

## 复跑

在项目根目录使用 Node 24 和已安装的 Playwright Python。前三关脚本使用 4174，需先在另一个终端设置 `$env:PORT='4174'` 并运行 `npm start`。其余核心试玩用各自的回环端口，WebKit 的浏览器目录由项目脚本选择。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
node scripts/seed-balance.mjs
python -X utf8 scripts/test-adventure-full-touch.py test-results/potting/opening
python -X utf8 scripts/test-nursery.py test-results/potting/cr chromium 6 release/web/
python -X utf8 scripts/test-nursery.py test-results/potting/wk webkit 6 release/web/
python -X utf8 scripts/test-nursery.py test-results/potting/offline chromium 2 file
python -X utf8 scripts/test-nursery-play.py test-results/potting/play safety,failures,audio,fill chromium release/web/
python -X utf8 scripts/test-nursery-play.py test-results/potting/play-wk safety,failures,audio,fill webkit release/web/
python -X utf8 scripts/test-accounts.py chromium
python -X utf8 scripts/test-accounts.py webkit
python -X utf8 scripts/test-checkpoints.py test-results/potting/guards --dist 1 7 50
python -X utf8 scripts/test-lantern.py test-results/potting/night --dist --levels 109 151 201
python -X utf8 scripts/test-dew.py test-results/potting/old-flower chromium 1 release/web/
python -X utf8 scripts/test-room-loading.py test-results/potting/room-loading chromium
python -X utf8 scripts/check-voice-clips.py test-results/potting/voice
```
