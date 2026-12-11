# 大灰狼移动与Boom：隔离触摸验证

所有浏览器均新建独立context和合成存档；未读取/清除真实孩子浏览器数据。Chromium默认已安装浏览器；WebKit使用项目.tools/pw-browsers。无NAS部署。

- `before/`：旧版33/34/42完整触摸，复现旧无腿/只有星星与帽动。
- `round1/`、`round2/`、`round3/`：Neon各轮所看的本轮实际新画面。早期脚本有固定靶/固定角度必投偏假设，角色移动或完整头部命中区加入后不再成立；原失败不计通过。round3包含第二轮视觉修改，最终全流程验证以final-touch为准。
- `final-touch/results.json`：33/34/42真实CDP触摸，迈步、两腿、近弹躲闪、取消不发射、真实投偏再投、Boom/离地翻身/帽飞/坐黑/眨眼/抖灰/恢复；6次Boom音源实际启动且无被自动语音立即截断。无数学attempt或消费。WAV来自同一渲染器，只供试听，不是耳听验收。
- `regression-final/results.json`：33/34/35/42从入口、两段自由玩/正式数学/错答调整/刷新同题/解题后投掷/完成回家；各3次明确答题、首通4根且只一条奖励流水。移动狼允许正常重投同一解题弹药；35兔子吊篮正常完成。
- `lifecycle/results.json`：轻点只示范不计投掷、多指取消、飞行切后台暂停及续飞、坐黑切后台暂停及恢复、连投地面基准不叠高、刷新保留同一题/已解题弹药而不持久化黑灰、回家清场景。无操作失误数学attempt/消费。
- `boundaries/`：Chromium/WebKit各360组实际SVG变换后边界采样（巡逻极值、躲闪、全反应阶段），全部在1000×540内；Chromium最上72.35、最右988.96、最下524.50。四种横屏1024×650、1024×768、1180×820、1366×1024无横溢出，真实触摸回家清理。
- `audio-policy/results.json`：狼语音保留Boom、默认say仍清音、静音/后台停止、限频；不等于声音好听。Windows WebKit无Web Audio，不声称其音效通过。
- `build/results.json`：dist与单文件release导入合成备份、触摸投掷、实际Boom音源、炸飞炸黑自动恢复通过，无pageerror。`build-metadata.json`记录源码SHA256及dist一致性；698条旧本地语音继续打包。
- `node-tests.txt`：67项Node逻辑通过。新增7项覆盖狼路线隔离、慢速范围、运动扫掠、箱子边界、完整头耳脚爪、反应恢复与多站位合法角度窗口，原题目/奖励/衣柜/生日会逻辑继续通过。

复跑：`python -X utf8 scripts/test-wolf-impact.py <目录>`、`test-wolf-lifecycle.py <目录>`、`test-wolf-boundaries.py <目录> [webkit]`、`test-wolf-build.py`、`test-wolf-audio-policy.py`；全故事 `test-story-math-touch.py <目录> 33 34 35 42`。

[视觉/技术意见取舍与精确调用](../review/wolf-impact-20261211/README.md)。真实iPad指腹遮挡、Safari系统菜单/边缘手势、Boom外放实际听感、四岁孩子重玩兴趣仍待实测；不把自动化或模型评审描述成孩子一定喜欢。
