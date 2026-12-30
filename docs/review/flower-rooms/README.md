# 花房扩建和分间浇水

首页点「大花房」。**最后一间买齐 32 个花盆**，顶部才会多出一座带加号的房子。盆里还没有花也算。每间新房 **128 根胡萝卜**，可以再买三间，连原来的共四间。

![第三间有 32 个盆。顶部可以花 128 根买第四间，第一、二间还有水滴](screens/all-bloom.jpg)

## 给孩子试一试

1. [最后一个盆](screens/one-left.jpg)买好后，即使[32 个盆都空着](screens/empty-full.jpg)，也能点上面带加号的小屋。打开只看价格，按叉叉就能退回。
2. [确认页](screens/price.jpg)画出了八个空花盆，以及买前、买后会有多少胡萝卜。按对勾才付款。图中从 161 根变成 33 根。小兔今天没吃饭时要留两根，[有 128 根但只够拿出 126 根](screens/short.jpg)时不能买。喂饱后只需有 128 根。
3. [新房](screens/fourth.jpg)打开就有八个空盆。后面的木座可以继续添盆。上面的彩色数字屋顶换房间，下面的左右箭头翻种子。种子袋、花图鉴和胡萝卜钱包共用。刚买房不会再送花和种子。
4. 看看[两间都缺水](screens/both-dry.jpg)时屋顶的小水滴。点一次水壶，[只有当前这一间会喝饱](screens/only-two.jpg)。[切回第一间](screens/back-one.jpg)，再点一次水壶，或只碰一盆带水滴的花。当天反复点不会多长一天。

![只给第三间浇过水，其他三间仍有水滴。水壶上的小屋也标着 3](screens/third-only.jpg)

32 个盆里有 8 个起始盆。第 9～16 个每个 2 根，第 17～24 个每个 4 根，第 25～32 个每个 6 根。四间都买齐最多 128 盆。想把 73 种花果各留一盆，只需把第三间添到第 9 盆。[价格与累计开销](../../economy.md#2026-12-30-花房扩建)

## 验证记录

2026-12-30。基于 d497a13。图中用的是隔离进度，个别档案预先放入测试余额和满架植株。未碰真实儿童数据，也未部署网站。[分镜、历次意见和取舍](decisions.md) · [售价调整后复评](play-5.md) · [检查汇总](checks.json) · [儿童观察点](../child-iteration-log.md)

- 按最新房价检查 31 盆、32 个空盆、手里不够钱、确认和取消。从 8 个起始盆实际点按到 128 盆。三笔房费加 96 笔盆费一共 768 根。四间全满后没有第五间入口。每个花房内的播种、移盆、撤回、浇水和采收只处理当前 32 个位置。
- 同一位置放不同的花，检查一键浇、单盆浇、连续点、跨天、日期回退和只在一间开花。换房不扣钱，切换后再切回来还能撤回各自的未浇种子。检查 128 株同品种和 73 种同时保留。旧档中的显式零、剩余抽取、花龄、图鉴和已有金额都在。
- 触摸取消、手指移开、第二根手指触碰其他屋顶、长按、丢失捕获、切后台、跨午夜确认、连续点五次确认和快速切换 30 次。没有额外扣款、浇水或数学尝试。中止买房或浇水的存储事务后，余额、进度、紧急备份和重新打开的结果都与写入前相同。
- Chromium 和 Windows WebKit 分别检查七种横屏，范围为 760 × 360 至 1366 × 1024。最短可见按钮边长 44 CSS 像素，回家与第一间至少隔开 23.5 像素。前者使用连续触摸，后者用轻触和鼠标拖动。临时账号买房并只浇第二间，再从另一个隔离浏览器上下文登录，核对两间植株、共用种子、余额和唯一房费。家长页输入、选择、复制事件和导出照旧。
- 本机 4174 预览、网页目录和离线单文件均实触买房和浇水。单文件无网络请求。普通话使用项目原有晓晓旁白。Windows WebKit 缺 Web Audio。真实 iPad 上的误触、外放、手指遮挡和孩子能否自行补浇仍待陪玩。

### 复跑

需 Node 24、项目依赖、Python Playwright、默认 Chromium 及项目 .tools/pw-browsers 中的 WebKit。预览另在 4174 运行，账号脚本自行启动临时服务。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
python -B -X utf8 scripts/test-nursery-houses.py test-results/rooms/release-chromium walk,bloom,compact,midnight,speech,layout,failures,safety,all chromium release/web/
python -B -X utf8 scripts/test-nursery-houses.py test-results/rooms/release-webkit walk,compact,bloom,layout,midnight,speech,failures webkit release/web/
python -B -X utf8 scripts/test-nursery-houses.py test-results/rooms/offline walk,compact,speech chromium file
python -B -X utf8 scripts/test-nursery-houses.py test-results/rooms/preview walk,bloom chromium preview
python -B -X utf8 scripts/test-nursery-play.py test-results/rooms/regression tour,planting,wishes,safety,failures,audio chromium release/web/
python -B -X utf8 scripts/check-voice-clips.py test-results/rooms/all-voices
python -B -X utf8 scripts/test-accounts.py chromium
python -B -X utf8 scripts/test-accounts.py webkit
```
