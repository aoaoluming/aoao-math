# 经典小游戏参考证据（2026-12-02）

本轮先研究可截取的机制，不锁定三关新方案。不声称亲自试玩竞品；下列区分官方说明、已查看展示图、尚未读取视频。目标是借用成熟交互机制，重新制作本项目人物和素材。

## 已核实的官方/开发者来源

1. **Galaga**：Namco 的玩法说明明确为左右移动飞船，并躲避来袭攻击。可以截取“持续移动＋空间躲避”，不需要搬入射击、弹幕或生命制度。
   https://www.namcogames.com/game_detail.php?gid=27
2. **Sago Mini Road Trip**：设计师说明有两种驾驶方式：点两侧加速/刹车，或直接用手指拿起汽车移动；途中有清洗、加油等休息点，没有关卡计时限制。这证明“驾驶＋沿途小活动”已有适龄产品参照，但用户已经拒绝当前只有开停按钮的低参与实现，不应照搬该部分作为答案。
   https://sagomini.com/article/road-trip-letter-to-parents/
3. **Cooking Mama: Let's cook!**：开发者列出切、烤、炖等触摸操作，料理由小游戏组成；失误后仍能做完菜。资料可支持“制作过程拆成不同手势的小段”，不能据此声称已核实某个具体裱花手势。
   https://play.google.com/store/apps/details?id=jp.co.ofcr.cm00
4. **Fruit Ninja**：开发者商店说明是划动屏幕切水果。可截取“手指划过→物体沿切口分开”的短反馈；炸弹、漏切失败与高速连击不是本项目必须保留的机制。
   https://play.google.com/store/apps/details?gl=GB&hl=en-GB&id=com.halfbrick.fruitninjafree
5. **Cut the Rope**：开发者列为物理谜题，割绳让糖落到角色嘴里。可截取单根绳、明确落点的因果片段；多绳时序和复杂机关应另外评估。
   https://www.zeptolab.com/games/cut-the-rope
6. **Angry Birds 2**：Rovio 官方以弹弓为核心。可研究“拉开→松手→飞行/碰撞”，不必保留长关卡或复杂建筑。
   https://www.rovio.com/games/angry-birds-2/
7. **Bubble Witch 3**：King 新手指南说明同色泡泡匹配机制。可以比较“瞄准、发射、成组消除”的片段；不能直接把完整消除规则当作适合四岁儿童的结论。
   https://community.king.com/en/bubble-witch-saga/discussion/246620/bubble-witch-3-saga-beginners-guide
8. **Sago Mini Trucks & Diggers**：官方有驾驶、操作工程车、建造房屋；设计说明提到将土弹进卡车、运送、检查是否够填满结构。适合拆成装载、倾倒、填充的动作。
   https://sagomini.com/apps/trucks-and-diggers/
   https://sagomini.com/article/learning-through-play-build-real-world-skills-with-sago-mini-world/
9. **洪恩识字**：开发者商店介绍按字形、字义设计多种互动。已看官方商店展示图：不同场景呈现不同活动，不能凭拼贴图推断其完整手势或成功判定。
   https://play.google.com/store/apps/details?hl=zh-CN&id=com.hongen.app.word
10. **宝宝巴士汉字**：官方介绍有拆礼物、汉字配对等互动；开发者商店说明按字形字义制作小游戏、引导书写，并让完成练习带来角色收集结果。
    https://www.babybus.com/product/app/detail?id=529
    https://play.google.com/store/apps/details?hl=zh&id=com.sinyee.babybus.homeland.global

## 已查看的图片

存于 `D:/work/aoao-math-review-runs/references-20261202/`，仅供评审，不是游戏素材。

- `babybus-play.jpg`：开发者商店宣传图，中间明确画出烧烤食物、刷子、触摸手；两侧有雨和牛的场景。**能看到工具与作用对象**；不能由静态图确认刷子的完整操作算法。
- `ihuman-modes.jpg`：官方商店宣传拼贴，包含不同场景和操作对象。
- `ihuman-interactions.jpg`：官方商店宣传图，能看到俯视场景与舞台动作场景。不能据此宣称试玩了赛车或舞蹈。
- `ihuman-play.jpg`：实际为成语宣传图，非本轮核心玩法证据，避免误用。
- `babybus-hd.jpg`：官方展示图，偏整体产品介绍。

公开实录线索：宝宝巴士汉字第 1–5 课 https://www.bilibili.com/video/BV1Bx421y7om/ ，目前页面与公开 API 未成功读取，不虚构视频内容或时间戳。洪恩官方公开视频 https://www.youtube.com/watch?v=Cy9tWdONeg0 的可访问描述是帮助小熊选食物；尚未查看视频画面。

## 对照当前实现的事实

用户明确认可巴士拼装方向，但否定符号代替零件、依赖文字及点选的实现。当前 `buildBus()` 的零件确实是 ▰ / ◉ / ★；`driveBus()` 只是切换自动行驶/停车，不能左右躲障碍；`decorateCake()` 只是贴符号，没有挤、抹、切等制作过程。数学仍大量弹出独立面板。测试通过只能证明流程与数据正确，不能证明儿童理解与趣味。

本轮候选片段应写明：原玩法中的动作、截取范围、四岁改法、触摸与可见后果、可以如何复玩、与数学的自然连接，以及不能退化成什么。不要现在再拼出一整套未经验证的三关。
