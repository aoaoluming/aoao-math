# 炸弹鸟拆狼堡与普通话还原

后续调整见[大地图与远射](../wolf-range/README.md)。当前狼堡已撤下虚线、星标和命中亮边。以下画面与步骤记录当时的第一版弹弓。普通话还原继续生效。

2026-12-29。点「地图 → 守护战」，选第 9 章第 45 关。章节列表里也可以直接点金卡。以后每隔 20 关再见一次狼堡，直到第 245 关，共 11 场。第 35 关原版、排队前进的僵尸狼、海盗船和气球各保留自己的操作。

[分镜](board.txt) · [与 Neon 讨论的取舍及技术复核状态](decisions.md) · [验证汇总](checks.json) · [本机预览六发实测](contacts.json) · [语音说明](../../validation-audio/README.md)

## 自己试一发

1. 答题时场景停住。答对拿到一只炸弹鸟。小手示范往左下拉，按住后就让开。按到鸟身旁边也能抓住，鸟会保持手指最初按的位置。
2. 拉得越远飞得越快。往下压，虚线抬高。放平一点，星标会移到下面。看黄色星标和亮边，手指不松开就能换目标。推回叉口松开可以取消。点狼让它跳一下，再看示范。
3. 松手后皮筋先把小鸟送过叉口。小鸟沿刚才的弧线飞，最先撞到木箱、木板、屋瓦或狼的地方就爆开。打掉底层时，楼上会倾斜着落地。也可以先打上面。三座房子各两层，每一发最多清一层。
4. 拉得太短会[落在草地](screens/miss.png)，飞过头也能再试。鸟自己飞回来，无需重答，不扣守园粮。误触和试射不增加数学作答。重听或退出再进都能继续。

| 一开始 | 压低手指，瞄上方 | 改瞄下面 |
| --- | --- | --- |
| ![弹弓后方留给小手](screens/ready.png) | ![黄色星标与屋檐亮边](screens/high.png) | ![第一处接触是木箱](screens/low.png) |

| 第三座先打下层 | 楼上跟着落下 | 落稳后剩下一只 |
| --- | --- | --- |
| ![下层先向右弹开](screens/boom-3.png) | ![木片在狼身后](screens/follow-3.png) | ![上层落在草地上](screens/land-3.png) |

[松手时皮筋回弹](screens/release.png) · [第三座净空](screens/tower-3.png) · [旧弓位置](screens/old-ready.png) · [旧版向后拉](screens/old-toward-left.png) · [旧版低弧](screens/old-low.png) · [旧版发射](screens/old-flight.png)

## 验证范围

- Node 24，456 项测试通过。11 个狼堡关卡各 8 套题，三座均检查先打上面或先打下面。另独立计算鸟身与嘴尖至建筑和狼的距离，按每秒 520 次采样检查前方障碍。
- 用临时游客存档打通全部 11 场狼堡和第 35、40、50、55 关。15 局胜利路径含 96 次作答，另测 6 场失败重开、经典切换和续玩。新旧档案都沿用原来的关号和奖励。
- 真实游戏内读取绘制鸟身的 SVG 位移。源码、4174 预览、单文件离线版、WebKit 目录版各 6 次命中，共 842 个位置样本。以实际松手点重新计算各位置应有的高度。最大误差为 0.00005 个画面单位。24 次星标、爆点、存档位置一致。边缘抓握、停住微调、拉回的最大位移误差为 0.66 个画面单位以内。这些是坐标检查，未测触屏硬件延迟。
- 两种引擎均检查 6 个横屏大小、4 种场景、题板与拿弹两种状态，各 48 个布局。控件最小短边 52 CSS 像素。Chromium 使用触摸流，含取消、多指、长按和切后台。Windows WebKit 使用触摸轻点和鼠标连续拖动。没有真实儿童或 iPad 测试。
- 恢复早期普通话旁白，保留角色声。检查 1,755 个 MP3 和内嵌文件。核对题干、重听、打空反馈、玩具箱、生日与晚餐的语音选择。冷启动未取音频，进首页后按需取一句。未改设备音量。
- Neon 的一次新设计讨论和三次实装读图均有报告。Claude 模型请求被网关拒绝，技术复核缺失。报告只覆盖各轮实际读取的材料。

## 复跑

从仓库根目录运行。test-checkpoints.py 接收章号。test-fort-sling.py 默认选择第 45 关，对应存储 ID 209。带 --preview 时先启动本机 4174，玩具箱回归同样需要该预览。

```powershell
npm test
npm run build
node scripts/release.mjs
node scripts/check-release.mjs
python -B -X utf8 scripts/test-fort-sling.py test-results/trace-source
python -B -X utf8 scripts/test-fort-sling.py test-results/trace-live --preview
python -B -X utf8 scripts/test-fort-sling.py test-results/trace-webkit --dist --webkit --wide
python -B -X utf8 scripts/test-fort-sling.py test-results/trace-offline --offline --wide
python -B -X utf8 scripts/test-checkpoints.py test-results/forts 9 13 17 21 25 29 33 37 41 45 49 7 8 10 11
python -B -X utf8 scripts/test-wolf-parade.py test-results/edges --edges
python -B -X utf8 scripts/test-wolf-parade.py test-results/webkit-edges --edges --webkit
python -B -X utf8 scripts/test-guard-mode.py test-results/modes
python -B -X utf8 scripts/check-voice-clips.py test-results/voice
python -B -X utf8 scripts/test-prompt-playback.py test-results/voice-chromium chromium
python -B -X utf8 scripts/test-prompt-playback.py test-results/voice-webkit webkit
python -B -X utf8 scripts/test-rabbit-completion-audio.py test-results/party/voice.json
python -B -X utf8 scripts/test-startup.py test-results/startup --runs 2
python -B -X utf8 scripts/test-moon-fair-audio.py test-results/moon-voice chromium
$env:PLAYWRIGHT_BROWSERS_PATH=(Resolve-Path '.tools/pw-browsers').Path
python -B -X utf8 scripts/test-moon-fair-audio.py test-results/moon-voice webkit
```
