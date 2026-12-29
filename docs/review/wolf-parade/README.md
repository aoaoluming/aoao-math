# 第 40 关起的四种炸狼守护战

2026-12-29。第 7 章第 35 关「算术守菜园」仍是原来的拉环投弹。第 8 章起，在每章最后一张金卡上找新图。也可以点「地图 → 守护战」。按章节玩时，前面四张卡片不必先做完。有旧进度的卡先完成旧局，新局再换。

[分镜与评审](decisions.md) · [逐章结果](chapters.json) · [触摸、兼容与语音](checks.json)

| 从哪一关开始 | 关卡里会发生什么 | 怎么试 |
| --- | --- | --- |
| [40 僵尸狼来了](screens/40-entry.png) | 第一波每条横路一只。第二波每路两三只，始终沿原路往左走 | [拖到一行](screens/40-drag.png)，也能直接点狼。[等到门口](screens/40-gate.png)，小兔藏在栅栏后 |
| [45 炸弹鸟拆狼堡](../wolf-range/README.md) | 从窄溪、风车台地到雪山高坡，三座越来越远 | 看山谷自己估距离，拉住小鸟往左下拉，松手发射。无虚线或落点预告。[先打底下](../wolf-range/screens/boom-3.png)，楼上会落地，狼飞到另一边 |
| [50 海盗狼抢滩](screens/50-loaded.png) | 三艘船从远海晃向沙滩，第二拨换远近 | 拖蓝色水花弹到船上，或直接点船。[船被掀翻](screens/50-impact.png)，黑脸狼套着泳圈 |
| [55 气球狼空降](screens/55-loaded.png) | 三只气球狼从天上飘落，第二拨换先后 | 左右移动小炮，[瞄准线对着气球](screens/55-drag.png)时松手。直接点狼或气球也行 |

![第 40 关的第二波，三队狼分路往左走](screens/40-second.png)

从第 40 关起每 20 关再遇到同一类场景。僵尸狼、狼堡和海盗各 11 场，气球 10 场。题目继续取自本章练习，保留重听和点数。[出题时全场暂停](screens/40-question.png)，[答对才拿到一发](screens/40-loaded.png)。拖回去可以改主意，松在空处仍保留这发。选中有狼的一行会[整排炸飞](screens/40-blast-3.png)，再[坐下来抖灰](screens/40-land-3.png)。一直等也只会走到门前。答错才会少一根场内粮。想用熟悉的拉环，出题时点左边的「经典投弹」，也可点「换回来」。经典模式仍沿用投偏后要再答一题的规则。

## 验证记录

以下为四种玩法刚加入时的历史记录。狼堡后续取消了点楼层发射。打空会把同一只鸟送回弹弓。见[大地图与估距](../wolf-range/README.md)和[普通话还原](../wolf-fort-voice/README.md)。

- Windows，Node 24.14.0。450 项 Node 测试，覆盖后 43 场共 344 套题、非递减投中进度、弹药、四粮失败、旧档、恢复和奖励。逐帧抽查每只僵尸狼只沿自己的横线向左或原地停住。早期题库生成、学习记录和经济沿用原入口。
- 用隔离游客档跑过 50 场守护战的胜利路径，共 315 次提交。另有 15 场走错答、失败与重开。再开过目录版全部 250 张卡，确认插图、读档和回家。此轮全目录回放在最后的触摸层修复前启动。最终 4174 预览另走四种场景各六发，WebKit 另用纯触摸点按各六发。旧第 35 关及重复投弹在逻辑和原版流程里单独验证。
- 在 1024×650、1024×768、1133×744、1180×820、1194×834、1366×1024 检查题板和拿弹状态。每个引擎 48 个布局。所查顶栏按钮和答案卡短边最小 52 CSS 像素。最小比例 0.9111，三行有效高度各约 128 CSS 像素。单独实触偏移、长按、换目标、拖回、打空行、后台恢复、重听、偷粮和刷新。Chromium 用触摸流检查取消和双指，Windows WebKit 支持触摸轻点，连续拖动由鼠标模拟。
- 两个引擎都用临时账号在设备一清中路并答对第二题，到设备二打开同一局。中路清空，另两队与一颗待发弹还在。核对两次学习提交、相同题目、花房与钱包。用合成档案分别验证旧版第 40 关已装弹、写入中断、重复结算、回到原题和旧版第 35 关。旧档脚本原先断言通关后整个宠物数据不变。大花房上线后会写种子，现同时核对原宠物字段和按两张收据重建的完整花房。
- 目录版与单文件均已构建，单文件内 1,510 段音频逐项比对。Chromium 从本地文件断网走过四种新场景，固定触摸层后再测横向的第 40 关与纵向的第 55 关。[外部复核范围](decisions.md)说明看图及技术报告的缺口。没有发布站点。真实 iPad 手感、外放和孩子是否想再玩需要家长观察。

## 复跑入口

在仓库根目录执行。传给 test-checkpoints.py 的数字是章号，传给 test-wolf-parade.py 的是存储 ID。所有浏览器测试只用临时档案。

```powershell
npm test
npm run build
node scripts/release.mjs
node scripts/check-release.mjs
python -B -X utf8 scripts/test-checkpoints.py test-results/parade/all
python -B -X utf8 scripts/test-load-cards.py test-results/parade/cards chromium
python -B -X utf8 scripts/test-guard-mode.py test-results/parade/modes
python -B -X utf8 scripts/test-wolf-parade.py test-results/parade/gestures --edges
python -B -X utf8 scripts/test-wolf-parade.py test-results/parade/webkit --webkit --edges
python -B -X utf8 scripts/test-wolf-parade.py test-results/parade/webkit-taps --webkit --tap-only
python -B -X utf8 scripts/test-wolf-parade.py test-results/parade/offline --offline
python -B -X utf8 scripts/test-course-resume.py test-results/parade/legacy
python -B -X utf8 scripts/test-checkpoint-recovery.py test-results/parade/recovery
python -B -X utf8 scripts/test-checkpoint-recovery.py test-results/parade/recovery-webkit webkit
python -B -X utf8 scripts/test-accounts.py chromium
python -B -X utf8 scripts/test-accounts.py webkit
python -B -X utf8 scripts/check-voice-clips.py test-results/parade/audio
```

已在本机启动 4174 预览时，还可以运行 `python -B -X utf8 scripts/test-wolf-parade.py test-results/parade/live --preview`。
