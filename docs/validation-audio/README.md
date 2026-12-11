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
