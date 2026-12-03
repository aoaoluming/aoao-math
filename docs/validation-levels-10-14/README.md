# 第 10～14 关验证记录

第 10～14 关在隔离 Chromium 用 CDP 触摸完成两道题及自由玩。每题先错后改，共 20 次明确提交和 10 次正确，五关首通合计 20 根胡萝卜。触摸检查涵盖道具换篮、换盆与回收，装载、停车、倾倒与收回，滚印与换盘，升降台到站交接及取消时原状保留。

- touch-results.json 保存完整触摸、同题刷新/回家续玩、两指取消、明确错误反馈、本地读题请求与奖励检查。
- chromium-layout.json、webkit-layout.json 分别验证五关各两道题在 1024×768、1180×820、1366×1024、1024×650 下的控件范围、重听和正式提交，并量出水泵与题卡的留白。
- previous-9-15.json 保存共用流程中巴士和磁钓的完整回归。parent-results.json 保存 15 关筛选、导出、导入合成存档。build-results.json 保存 dist 与单文件 release 实触入口。
- 26 项 Node 测试覆盖变题、可逆动作守恒、到站卸货、压出批次及每日复玩总预算。316 条普通话录音已打包。

复跑时在隔离浏览器打开 http://localhost:4174。Chromium 触摸用 python scripts/test-workshop-touch.py <输出目录>。布局用 python scripts/test-bonus-layout.py chromium <输出目录> 10 11 12 13 14。WebKit 使用项目 .tools/pw-browsers 并将 chromium 改为 webkit。真实 Safari 音频听感、跟手和手指遮挡，孩子自主发现、理解与重玩仍待实机观察。
