# 来月团团的花房做客

2026-12-31。用两个不同的游戏账号登录同一个家庭服务，点首页的「大花房」，再点顶部[两只小兔](screens/inside.jpg)。[好友门口](screens/friends.jpg)会显示其余已启用的账号。头像颜色与小图案固定，水滴表示有花要喝水，向日葵表示有花开了。

![小花去 yoyo 家，可以帮忙浇水或从自己家挑花来送](screens/visit.jpg)

## 浇水、采摘和送礼

- 点水滴浇一盆，点左下角水壶[浇这一间](screens/water.jpg)。换间点屋顶，右上角小屋回自己花房。朋友家的盆不能挪动、购买或播种。
- 点成熟花[打开看](screens/pick.jpg)，想保留就关掉。拖到自己头像下的橙色篮子，或先点花再点篮子，就能摘走。对方的盆空出来，收成按品种只给摘花的人一次。
- 点底部礼盒，从自己家所有房间挑已经开好的花。拖一朵进盒里就送一朵。也能分几页点选，点亮边的花或右边的小减号撤下，点礼盒送一整束。六朵以内全部展示，更多时可以点加数字逐组查看。礼盒里有选择时，拖动只加入选择，仍需点礼盒才会送出。[小横屏选四朵](screens/many-760x360.jpg)

![跨页挑好五朵，确认前每朵都能取回](screens/choosing-five.jpg)

## 收到的是谁送的花

[首页礼盒](screens/two-families.jpg)和花房顶栏都能打开。多个送花人分[不同头像](screens/separate-boxes.jpg)。同一个人的五朵只报一次[总数](screens/five.jpg)，自己点一朵，听花名、看盒盖跳开。单人单朵直接开盒。点花能重看，点头像能重听。点「放进花盆」后，拖到底座或点一个亮起来的空盆。随后能[连续摆同一束](screens/carry-next.jpg)。点向下箭头放回礼盒，[满架](screens/full-760x360.jpg)也不会漏收。

![妈妈送你一朵月亮花](screens/mom-moon.jpg)

摆好后看[六朵花的不同署名](screens/six-signed.jpg)。换盆跟着走，点[花盆大图](screens/signed.jpg)也能认出头像。只有放上花架后，才进入普通的采收或转送流程。[账号显示 yoyo](screens/yoyo-sends.jpg)，语音读「呦呦」。[晓晓旁白的试听与设置](../../validation-audio/README.md#2026-12-31-妈妈送你一朵月亮花)

| 动作 | 试听 |
| --- | --- |
| 送一朵 | [妈妈送你一朵月亮花！](../../../assets/audio/6d490c11bf010ec2.mp3) |
| 送一束 | [爸爸送你五朵花！](../../../assets/audio/23514f6ff51e3abd.mp3) |
| 摘花 | [妈妈来摘了一朵月亮花！](../../../assets/audio/f74873cf0bd327a7.mp3) |
| 别名 | [呦呦送你一朵玫瑰！](../../../assets/audio/47bb9d11330e2e76.mp3) |

## 跨天合并

如果小花三天分别浇 6、8、6 次，主人一直没打开来访记录，首次点开只倒一次水，显示[浇水 20 次](screens/days-20.jpg)。主人看完以后小花再浇 3 次，下次就只显示[新增的 3 次](screens/days-3.jpg)。数字是成功的操作次数。一次浇整间时，另标注实际浇到的盆数。每一株每天仍只能喝一次水。主人查看记录不会再浇一次。

![小花跨多次帮忙浇水和摘花，两个动作各演一次](screens/report.jpg)

同一位朋友的水壶和篮子只各演一次，错开约 0.67 秒，可以分别点小画重看。其他来访者需要孩子自己换页。摘花 1 到 2 朵可听到具体品种，多朵报总数和代表花名，点[花篮](screens/six.jpg)查看[全部品种](screens/types.jpg)，再点品种能听名字。[妈妈摘走月亮花](screens/mom-picks.jpg)

## 最近八条来访

在好友页点[来过我家](screens/revisit.jpg)，从最近的一批往前翻。同一人可以有好几页。新来访只展示还没看过的内容。比如看完妈妈浇水 20 次之后，妈妈又来摘了月亮花，这次只演摘花。妈妈帮你浇水时你刚好在看上一张小画，新浇的这次会留到下一张。

![妈妈的来访和第 1 / 8 页](screens/latest-eight.jpg)

每个账号的浇水和摘花记录合计最多 8 条，已读和未读共用。每位朋友的未读操作合成一条，跨天也合并。按每批最后一次操作排序。增加第 9 条时移除最早的一条，即使它还没被打开。礼盒另放，收到的花会一直留到孩子自己摆好。清理旧画面不会撤销浇水、恢复被摘掉的花或改变胡萝卜余额。

## 开发与验证

[设计分镜、Neon 轮次和改动](decisions.md) · [检查数据](checks.json) · [收成和冲突](../../economy.md#2026-12-31-好友花房) · [家庭服务和网关](../../DEPLOYMENT.md#好友花房版本的更新范围)

- 只加一个登录玩家接口 `POST /api/friends`。`server/friends.mjs` 管身份、好友、互动收据和重复请求。花房规则与可读花架在 `server/garden-visits.mjs`。通过 `garden.view` 看花，`garden.water`、`garden.pick`、`garden.give` 发起动作。服务器独立计算日期、成熟、空位和收成。请求不接收另一位玩家的完整存档。新玩法可以定义自己的动作前缀、可见字段和对双方产生的变更。喂养和对战未开放。
- 互动、进度变化和淘汰旧记录在同一个 SQLite 事务内提交。整束先校验全部植株。每个发送账号只保留最近 8 个请求标识。`interactions` 只留来访汇总，`friend_progress` 暂存尚未进入设备存档的变化。服务器与客户端按 `friendCursor` 补齐变化，按植株 ID 匹配。设备提交已包含变化的存档后，服务端清理相应的待同步内容。若旧备份早于已确认的进度，会要求核对两份进度。
- [保留上限测试](../../../tests/visit-retention.test.mjs)覆盖旧版迁移、抢先到达的新来访、多个访客、重启、事务回滚、收成与礼盒。连续查看 256 批并存档后，实查为 8 条来访汇总、8 个重试标识、0 项待同步变化。Chromium 和 WebKit 用临时账号点开 10 批、翻完 8 页，页面刷新后没有自动重演，30 盆花都已浇水。
- 483 项 Node 测试通过。用独立浏览器和临时 SQLite 账号走完串门、一次送五朵、妈妈单送、同束连摆、回赠、采收、重听和断网。用测试进程日期及临时浏览器时钟验证跨天，另一个登录设备也能区分已看与新来访。捕获到一次 `one-pour` 和一次 `one-pick`。手动再看浇水不重演摘花。未用实际家庭进度。
- 检查两个引擎的七种横屏，从 760 × 360 到 1366 × 1024。Chromium 通过触摸检查拖偏、指尖在礼盒外 14 像素松手、慢拖、取消、丢失捕获、第二指、长按、切后台和连点四次。Windows WebKit 使用触摸点击和鼠标拖动，缺少 Web Audio。两个引擎均在接收时中止写入，刷新恢复并成功摆花。断网测试第一版让后台同步抢先取消了过期的送花选项，复测保留断网直到再次选择，才恢复连接验证不重复送。静态版和单文件版保留游客玩法，离线版实触无网络请求。
- 爸爸、妈妈和呦呦的 73 种送花与采摘均有随包录音。超过两朵时按人汇总，2～20、50 和 100 有专门的报数，其他较大数量可用「好多」并保留屏幕上的准确数字。其他账号名只交给设备本地的普通话音色，设备未提供时播放通用旁白，头像仍保留原名。测试中的设备语音是静音替身，尚未在真 iPad 外放或与孩子实际试玩。站点未部署。

### 复跑

项目根目录，Node 24、项目依赖、Python Playwright 和已安装的两个引擎。运行时不需要配音服务。两组好友脚本自己建立并移除临时服务，不需要预览或家庭账号。

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
python -B -X utf8 scripts/test-flower-visits.py chromium test-results/flower-visits/replay-chromium retention,bunch,days,play,voice,reports,safety,fault,layout
python -B -X utf8 scripts/test-flower-visits.py webkit test-results/flower-visits/replay-webkit retention,bunch,days,play,voice,reports,safety,fault,layout
python -B -X utf8 scripts/test-accounts.py chromium
python -B -X utf8 scripts/test-accounts.py webkit
python -B -X utf8 scripts/test-nursery-houses.py test-results/flower-visits/offline walk,compact,speech chromium file
python -B -X utf8 scripts/test-nursery-play.py test-results/flower-visits/web-play planting,wishes,tour,safety,failures,audio chromium release/web/
python -B -X utf8 scripts/test-nursery-houses.py test-results/flower-visits/rooms walk,compact,speech webkit release/web/
python -B -X utf8 scripts/check-voice-clips.py test-results/flower-visits/voice-check
python -B -X utf8 scripts/test-prompt-playback.py test-results/flower-visits/voice-chromium chromium
python -B -X utf8 scripts/test-prompt-playback.py test-results/flower-visits/voice-webkit webkit
```
