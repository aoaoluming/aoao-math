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
