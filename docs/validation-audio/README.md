# 动作与月团团音效验证

- tuantuan-listening.wav：摸耳朵、摸脸、摸肚子、咀嚼、满足回应。每项间隔留白。
- actions-listening.wav：拿起、滑动、落下、返回、擦、切、按压。
- 声音为原创合成卡通拟音；由游戏实际effect-voice渲染器导出，没有真人/动物实录素材。
- chromium-results.json：15种波形、兔子触摸、限频/静音/读题优先测试。
- webkit-results.json：Windows测试版无Web Audio，音效未验证；只验证缺失能力时触摸无异常。
- touch：五关真实CDP触摸动作触发音效，撤回/取消/续玩仍正确。
- interaction：旧直接触摸与宠物扣费回归。

波形检查不等于真人实听或真实iPad验收。复跑：python scripts/test-action-audio.py；WebKit须使用项目.tools/pw-browsers路径。试听和实际游戏来自同一代码，但不同随机气息细节可能略有差别。


2026-12-11：64～73新十关新增91条本地普通话，总映射820；六键木琴各有不同合成基频。文件存在/打包与交互验证见../validation-family-ten/README.md，尚无真人实听验收，不把静态Neon意见当声音评价。Windows WebKit仍无Web Audio，未声称音效通过。

## 2026-12-18 月团团散步与玩具

新增 20 条本地普通话，散步 10、滑冰 2、温泉 4、雪兔 4。使用 zh-CN-XiaoxiaoNeural，语速 -12%。正式版共 1012 条映射。新增小鸭短音，沿用静音、同音限频和语音播放时降低音效音量的规则。

在 Chromium 下用与游戏相同的音效渲染器检查 19 种音效，逐条解码 20 个新 MP3，检查起播、非空、峰值和时长。散步、三件玩具、重听、撤回、静音、后台与恢复另用独立触摸存档检查。Windows 测试版 WebKit 能播放经本机 HTTP 提供的独立 MP3，内嵌和 Blob 来源均报媒体错误 4，已分别记录。该环境缺少 Web Audio 接口，无法确认合成音效。仍需要家长在 iPad 上实听音量、普通话断句和快速连踩蘑菇的听感。

[本轮验证和复跑方式](../review/moon-winter/README.md) · [新语音测量](../review/moon-winter/voice-clips.json)

## 2026-12-20 月亮玩具箱

新增 100 条本地普通话，其中翻页 3 条、40 件玩具合计 97 条。共 1,112 条映射。使用本机 Windows Microsoft Huihui Desktop，语速 −1、音调 +1。未替换旧音频，与原晓晓的音色可能有差异。合成脚本 `scripts/moon-fair-audio.py` 只补缺失的词条。演奏时的简短状态文字不会盖过音乐，萤火虫演示结束才念跟点提示。

Chromium 逐条解码新增文件，时长 1.88 到 5.28 秒，最大绝对峰值 0.8442，未测到削波。编曲实测音高依次为 392、523、262、392、523 Hz，另查跟奏顺序、退出和静音。Chromium 与 Windows WebKit 的 HTTP 独立 MP3 各有 100 条开始播放。单文件实际内嵌字节校验通过，Chromium 直接打开时验证了每件新玩具的开场重听。Windows WebKit 缺少 Web Audio，不能据此确认合成音效或真机表现。真人实听待补。[测试入口与范围](../review/moon-fair/README.md) · [测量摘要](../review/moon-fair/checks.json)

## 2026-12-23 衣柜连点和自动测试的沙沙声

家长报告，自动语音测试时有时听起来像收音机受干扰。没有对应的外放录音。这次用临时浏览器静音记录播放事件，分开查原文件、游戏触发顺序与测试输出。

| 检查 | Chromium | Windows WebKit |
| --- | --- | --- |
| 刚领养后连续轮点衣柜第一排所在页的 5 件衣服，共 20 次，每次另等 135 毫秒 | 同句起播 20 次，打断 19 次，打断时播放进度 81～112 毫秒 | 同句起播 20 次，打断 19 次，播放进度 46～96 毫秒 |
| 合并重复提示后，重复上述手势 | 起播 1 次，中断 0 次 | 起播 1 次，中断 0 次 |
| 连换 5 条围巾，另测主动重听 | 自动提示 1 次，重听有效 | 自动提示 1 次，重听有效 |
| 8 条新普通话提示 | HTTP 200，8 条均收到 playing，解码后 4.336～7.158 秒，峰值 0.821～0.834 | HTTP 200，8 条均收到 playing。此环境不提供 Web Audio |

同一句刚起音就被切掉再起播，密集的小段声音可能听成断续的沙沙声。衣柜遇到相同自动提示时让当前一句继续，提示变化、相隔超过 12 秒或主动按喇叭时可再播。抚动衣料用一次短促、柔和的有音高滑音，避免来回摩擦连续出声。Chromium 离线渲染的 20 种音效都通过，衣料短音峰值 0.0225。静音、语音期间压低音效和恢复、快速触发限频均另验。

8 条由本机 Microsoft Huihui Desktop 生成。总计 1120 条普通话。用空白页的 OfflineAudioContext 逐条解码到 48000 Hz，最大绝对峰值 0.98458，没有缺失、无效、空白或达到满幅的样本。这个检查只能缩小排查范围，不能排除个别原音中的底噪、设备缓冲、输出驱动或扬声器问题。

本轮换装、账号、陪玩和专门的语音测试使用 `scripts/quiet_playback.py`。它只在临时测试页面静音媒体并把实时音效接到零增益输出，关闭系统朗读后备路径。保留播放、暂停和结束事件，离线渲染器照常输出样本。家庭存档、游戏音量与系统音量都保持原状。以后新增连点或连续起播脚本，在导航前调用 `quiet_playback(context)`。不要用这些静音结果判断真机外放音质。

静音复查覆盖玩具箱 100 条、20 道故事题的自动朗读和重听、音效打断规则。发现晚餐盛完汤会误播生日会的拆礼物提示，现按场景选用原有录音。用合成存档完成最后一勺汤、吹蜡烛和拉开丝带，三次都核对了画面文字与实际 MP3 请求。

```powershell
python -X utf8 scripts/check-voice-clips.py test-results/voice
python -X utf8 scripts/test-starlight.py test-results/dress-audio chromium --only audio
python -X utf8 scripts/test-starlight.py test-results/dress-audio-webkit webkit --only audio
python -X utf8 scripts/test-action-audio.py chromium test-results/effects
python -X utf8 scripts/test-rabbit-completion-audio.py
```

第一条命令只读本地文件，其余命令使用 4174 本机预览。

另用 `scripts/test-wardrobe-build.py` 分别检查经 HTTP 打开的静态版和单文件版，再直接从磁盘加载 `release/index.html`，拦截网络请求。磁盘版在 Chromium 能播放内嵌语音，Windows WebKit 对同一组操作报 `MEDIA_ERR_SRC_NOT_SUPPORTED`（错误 4），包括按喇叭重听。在这个环境中使用本机 HTTP 预览能播放独立 MP3。此项与快速连点造成的重复起播分开记录。[换装复跑步骤](../review/starlight/README.md) · [逐项结果](../review/starlight/checks.json)
## 2026-12-24 演奏音量

家长说音乐相对引导特别小。对同一套 9 个游戏音和 20 句音乐场景本地普通话做 Web Audio 离线测量，单音窗口 230 毫秒，语音为整句均方根中位数。单音原先比引导低 16.45 dB，同时朗读时低 29.59 dB。演奏单独走增益和软限幅后，分别低 1.48 和 5.22 dB，朗读后回到 1.48 dB 差值。普通动作、动物回应、爆炸与语音没有整体调响。原第 17、73、85、87 关（分章后为第 81、82、22、84 关）和合奏、散步、滑冰、玩具箱共用原素材和音高。

[原始数值](../review/longer-play/audio-before.json) · [调整后数值](../review/longer-play/audio-after.json) · `python -X utf8 scripts/test-instrument-balance.py test-results/balance.json`。另测玩具箱 100 条 MP3、乐器顺序、静音、离场、20 种拟音和炸狼打断策略。测量不代表真实 iPad 的声压或听感，未改设备音量。

## 2026-12-24 七键合奏

逐键单独送入离线混音通道，用正向过零点实测频率。Do、Re、Mi、Fa、Sol、La、Si 分别为 262、294、330、349、392、440、494 Hz，230 毫秒窗口的均方根电平均为 -23.99 dBFS。原有点击防抖不再吞掉快速连续的琴键输入。相同乐器通道的响度和叠加保护保持原设置。Chromium 静音页面中 28 次触摸发声请求与回放 28 次逐项相同。Windows WebKit 仅测界面与交互。[测量数据](../review/duet24/checks.json)和[方法](../review/duet24/README.md)。

## 2026-12-25 普通话读题和重听

原有 1165 条文本和文件映射均保留，新增 199 条，总计 1364 条。新录音使用 Sound 的同一个参考声音，按句切开、修剪首尾、调整电平后编码成 MP3。分开了首次点兔邀请和拖云提示，“贝壳”一词取自同批印章动作录音。部分片段之间可听出音色变化。没有改设备音量。

- 逐关枚举 250 关的 2102 套新局，合计 7178 个题目位置，去重后 801 种正式题干。其中 587 种用整条，104 种用两句，106 种用三句，4 种用四句。检查以游戏实际的 `voicePlan` 结果及文件存在为准。它不代表逐一听过每一种组合。
- 全部 MP3 在 Chromium 离线 48 kHz 下解码成功，无空片、非数值或达到满刻度的采样。新增片段合计约 723 秒，最短 1.824 秒，最长 6.24 秒。全库峰值 0.98458。打包检查比对单文件中每一段音频的字节。
- 整条优先。只有全句齐备才按顺序播放，缺一句就让设备从头读完整文本。文件在途中损坏时会停掉后续分句，尝试整题重读。刷新、连点、切题、静音、转入后台会终止前一段。设备不支持中文朗读时仍能使用本地录音和画面。
- 两个引擎各做 13 项静音媒体检查。Chromium 使用替代的系统语音接口核对中文原文，Windows WebKit 环境缺少系统朗读接口。新局 51 种 `gesture` 文本中的风筝与金池小鱼两条、部分求助及过场、旧存档里未收录的句子仍依赖设备朗读。试听时已排除若干误读。真机扬声器、锁屏恢复和耳机音量仍需实听。

[复核记录与重跑方法](../review/play-deeper/README.md) · [结构化汇总](../review/play-deeper/checks.json)
