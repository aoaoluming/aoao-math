# 月团团创作室
[分镜](plan.txt) · [设计评审](design.md)

12 月 24 日，先用隔离触摸打开旧箱子、回家和七键房。查阅 [LEGO DUPLO WORLD](https://storytoys.com/apps/lego-duplo-world/) 与 [Tux Paint](https://tuxpaint.org/features/) 的产品页，未实玩这两款。借鉴大块拼搭、自由笔刷与印章，自己绘制素材。三岁可以点点堆塔和盖章，四岁试搭窗和屋顶、画对称翅膀，较大孩子可跨空搭桥、比较接近的音高。
采纳 Neon 的固定入口、预览、拖动门槛、多张纸和可退出的视听匹配。保留家长能读的短标签与原有新旧玩具分页，避免打乱旧档。三种玩法都不出正式题。
补充[合奏分镜反馈](music-design.md)。采纳空谱禁存、点作品直接听并续弹、长按覆盖、高音同色加星。用独立耳朵开关，不把练耳尝试写进作品。

## 实触与取舍
[首页](home.png) · [玩具箱](box.png) · [积木](town.png) · [镜像画](drawing.png) · [刷新续画](restored.png) · [自由弹](free.png) · [比较](compare.png) · [同高](match.png) · [保存](album.png)

Neon 由本机 agent-discuss 调用。以下五轮均 completed，有非空报告，回执 gemini-4-neon。本地 a72f2cb3b348，远端 5d403025-9f91-46f3-b231-8fadb63e6224。使用的材料依次为两份设计和三份按新截图重绘的文字分镜，未把文字评审当作图片直读。

|轮|材料|报告|秒|处理|
|---|---|---|---|---|
|1|[创作](plan.txt)|[建议](design.md)|28.021|吸附、桥、可续画|
|2|[保存](music.txt)|[建议](music-design.md)|20.196|高音标记、长按覆盖|
|3|[比较与小册](hand.txt)|[复评](touch2.md)|24.562|用兔子和琴键图标标明两种音高。空位绿色、替换浅灰。修复箭头偏离气泡。|
|4|[新界面](r4.txt)|[复评](touch4.md)|23.667|清空改扫帚并隔开撤销，长按进度满生效。兔子按钮位置固定。|
|5|[最终操作](last.txt)|[复评](final.md)|14.589|真机继续观察长按、高低 Do、顶栏误触。|

不计入轮次的失败调用：Neon 截图直读 dca2e7ca9f90 / 5ebfa268-ded9-4fcd-b403-87d603708dff，7.47 秒 CLIJSONDecodeError。Claude 技术审查 251e0f99f0b6 / b928ed54-4f49-4f73-a317-117376bbad85，15.564 秒 agent_failed，无有效型号回执。未取得这两份报告。

## 复跑
- npm test，394 项。npm run build，node scripts/release.mjs，node scripts/check-release.mjs，单文件 1165 个内嵌录音。Chromium 另从 dist 和 release 各点进积木、画画、合奏并保存。
- python scripts/test-create.py .tools/create-chromium chromium music 4，另以 webkit 替换 chromium。全新隔离上下文，1024×650、1180×820、844×390、1366×1024。翻页后进入散步、泡泡，搭桥、换纸、刷新、练耳不改自由弹内容、保存后刷新、播放与接弹。Chromium 额外检查拖动取消、镜像连续画、轻点扫帚无损、长按清空和撤销、取消覆盖及完整覆盖。WebKit 走触摸点按。
- python scripts/test-duet.py .tools/create-keys chromium，六档横屏验证连续弹和跟弹。八键实测 262～523 Hz。未测真机和真人听感。项目只保存生成的普通话提示及操作数据，不附带预制曲目。
