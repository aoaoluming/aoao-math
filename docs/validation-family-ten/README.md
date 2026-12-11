# 64～73十个家庭游戏验证（2026-12-11）

本轮全部使用全新隔离浏览器上下文、合成IndexedDB/内存草稿，没有打开或清理真实孩子浏览器数据。Chromium使用默认已安装路径；WebKit使用项目`.tools/pw-browsers`。实际触摸来自CDP Input.dispatchTouchEvent或引擎原生touchscreen.tap，未用鼠标点击充当触控。

## 结果与范围

|证据|结果与实际覆盖|
|---|---|
|[Node完整输出](node-tests.txt)|88项通过：题目数学、随机换题、JSON恢复、实体操作边界、局部计数、首通/复玩幂等/每日8、全部820本地语音映射；既有宠物/生日/衣柜/狼/旧关逻辑回归|
|[小样首轮](prototype-round1/results.json)、[小样二轮](prototype-round2/results.json)|64/68/70取消回退、持续操控、双向摇柄/轴心死区/停手、数学后新道具|
|[十关内存流程](round1/results.json)|全部十关两段free→math→action→done，明确错答后调整再确认、完整动作和结尾；仅合成内存，不代替正式奖励检查|
|[正式第一轮](production-round2/results.json)、[正式修改后](production-round3/results.json)|全部十关真实触摸两段完整流程，每题先错后改；刷新保留同题与已摆实物；完成首通4只一笔，旧35完成键保留。目录各含入口/自由玩/数学/错误恢复/新道具/动作完成/结尾/首页新图|
|[安全](safety/results.json)|十关数学取消/多指不提交、已摆实物轻点只数不撤、拖回调整；显式答题写盘失败不能经后台保存绕过，无新增attempt/奖励，刷新原题恢复|
|[最终四屏Chromium](final-layout/chromium-results.json)、[WebKit](final-layout/webkit-results.json)|各80状态：十关自由/数学×1024×650、1024×768、1180×820、1366×1024；无横溢出、防选择、被检查操作目标≥44px，实际触摸，无页面异常|
|[最后画面定点](final-details/results.json)|66上下风带、67父女避板/盘与平分确认、69更清楚的光束跟随；最后新图与真实触摸|
|[最后细节Chromium](final-details-layout/chromium-results.json)、[WebKit](final-details-layout/webkit-results.json)|末三关改图后每引擎24状态重新核实四横屏/触摸目标|
|[两构建全十关](build/results.json)|dist/release共20项，真实拖物解题→数量改变现场→回家；最终末三关另[6项定点](final-build/results.json)。构建语法有效，打包820音频|
|[家长](parent/results.json)|73关筛选选项、十新关逐个筛选、学习JSON完整levelCatalog、CSV显示编号；旧稳定35导出仍35、显示36；导出文件全是合成测试数据|
|[新35回归](garden35-regression/results.json)|每投一题、四粮失败0/六中胜利、取消/拖出不提交、刷新保弹/题、只一笔奖励及原35键保留|
|[旧狼连续炸](../validation-garden-challenge/old-wolves-regression/results.json)|33/34/42答题后重复命中/恢复移动/刷新再投/主动继续，不多记学习/流水；是本轮真实回归，不拿旧报告充新评审|
|[重启预览](preview/results.json)|http://localhost:4174返回200，全73首页卡片可达；月团团/生日会入口保留，新73触摸进入/返回。仅重启本会话拥有的serve.mjs，未杀其他Node|

新画面用于[Neon实际评审](../review/family-ten-20261211/README.md)，原型与全十关共三轮真实修改/触摸/新图复评；不读代码/CSS/测试。末轮静态无新明显问题。Claude模型权限403，没有有效技术批准。

## 复跑

从项目根目录执行（默认源预览4174；脚本输出目录参数需明确）：

```powershell
npm test
python scripts/test-family-prototypes.py docs/validation-family-ten/prototype-rerun
python scripts/test-family-ten.py docs/validation-family-ten/memory-rerun
python scripts/test-family-production.py docs/validation-family-ten/production-rerun
python scripts/test-family-safety.py docs/validation-family-ten/safety-rerun
python scripts/test-family-layout.py docs/validation-family-ten/layout-rerun chromium
$env:PLAYWRIGHT_BROWSERS_PATH='D:/work/aoao-math/.tools/pw-browsers'
python scripts/test-family-layout.py docs/validation-family-ten/layout-rerun webkit
python scripts/test-family-final-details.py docs/validation-family-ten/details-rerun
npm run build
node scripts/release.mjs
node scripts/check-release.mjs
python scripts/test-family-build.py docs/validation-family-ten/build-rerun
python scripts/test-family-parent.py docs/validation-family-ten/parent-rerun
python scripts/test-family-preview.py
```

layout可加第四实参`66,67,69`定点检查；build可加第三实参同样过滤。原型HTML仅内存合成演示，不保存真实数据，也不替代正式入口。音频生成脚本为`scripts/family-games-audio.py`，沿用项目既有edge-tts，不覆写旧映射/文件。

## 尚未验收

真实iPad的手掌遮挡、系统边缘手势/长按菜单、实际跟手度与节奏；普通话/音效真实听感、木琴音色/音量；四岁孩子无成人提示能否发现入口及是否愿意重玩，均待家庭实测。Windows WebKit不提供WebAudio，只核实无音效能力时触摸正常，不能声称声音通过。合成/文件存在、自动化和模型看图均不是耳听或孩子兴趣证据。此轮没有NAS部署。
