# 1～87 入口复查与 74～87 WebKit 完整流程

2026-12-12，测试副本与 7ea00ed 的工作目录逐一核对 [源文件、样式与声音清单 SHA256](hashes.json)，没有差异。只用冻结副本、临时回环端口和新浏览器上下文。测试用 IndexedDB 的事件、账本、备份和导出都是合成数据。材料没有孩子的记录。

## 逐个触摸入口与回家

[Chromium](chromium-entries.json) 和 [WebKit](webkit-entries.json) 各实点 17 页共 87 张卡片和每关的回家按钮。1024×650 横屏，两个引擎中的入口和回家按钮均完整在屏内、中心能命中目标，最小边长为 54 CSS 像素。进入后没有文档横向或纵向溢出。原 ID 63 仍排第 35，退回后保持当前页。两次运行最终都为 0 次数学尝试、3 根余额、1 条领养流水。Chromium 结束输出末尾有线程异常提示残片，发生于 87 项记录和最终余额断言之后，进程返回 0。1～73 仅覆盖入口与回家，关内玩法仍以各自测试为准。

复跑示例为 `python docs/validation-cross-batch/check-tactile-entries.py .tools/entries.json --engine webkit`，可换 chromium。脚本按实际目录长度遍历，适用下一批入口回归。

## 两批合并后复查

WebKit 触摸环境 1024×650，板上通过浏览器鼠标按下、拖动和抬起，场外按钮用触摸轻点。没有用脚本替孩子填入实物答案。完整流程包括新档进关、自由玩、自动念题和重听请求、提交错误、提示、撤回、实际调整、回家刷新、续玩、后续动作、首通、换局、家长筛选与 JSON/CSV 导出。另分别注入数学保存失败、动作保存失败和结算事务中止。

|批次|完整流程|数学写入失败|动作失败和结算中断恢复|
|---|---|---|---|
|74～80 晾衣院|[7 关](courtyard-full.json)|[7 关](courtyard-safety.json)|[7 关](courtyard-settle.json)|
|81～87 小鸭码头|[7 关](dock-full.json)|[7 关](dock-safety.json)|[7 关](dock-settle.json)|

数学帧可看 [手帕绳](74-math.png)、[挤海绵](75-math.png)、[袜子卷](76-math.png)、[浴巾](77-math.png)、[布贴](78-math.png)、[风旗](79-math.png)、[衣篮](80-math.png)、[鸭船](81-math.png)、[雨管](82-math.png)、[捞叶](83-math.png)、[浮台](84-math.png)、[水声墙](85-math.png)、[分汤](86-math.png)、[水纹](87-math.png)。

复跑 `python docs/validation-cross-batch/test-courtyard.py .tools/wk-yard --mode full` 或 `python docs/validation-cross-batch/test-dock.py .tools/wk-dock --mode full`。失败用例把 full 改成 safety 或 settle。归档脚本沿用对应批次的求解与断言，按归档位置改根目录解析。其他模式未在本轮验证，Chromium 真触摸与多指使用 scripts 下原测试。

真 iPad 的音频解锁、触感、系统手势和孩子独自发现玩法仍待陪玩。没有借用另一个会话的未提交工作作为本次发布内容。
