# 月团团按需加载验收

2026-12-26。与已经包含花房和新版场景的 `80cb8b8` 比较。家长希望打开游戏时先取眼前要玩的内容。保留原入口、账号服务、关卡顺序、已保存的题目和作品。

## 首页实际下载了什么

新访客进入第一章，欢迎页只请求 HTML、样式、两个脚本和会话检查。没有请求音频索引或 MP3。点「直接开始」播放欢迎语时读取索引和一段录音。静音时不主动取索引。已有进度会按当前页取封面，穿着衣服的兔子还会取装扮绘制模块。不同存档的首屏请求数会有差别。

| 测量项 | 拆分前 | 当前 |
| --- | ---: | ---: |
| 首次加载到欢迎页 | 3,144 ms | 459 ms |
| 首次加载请求数，含会话检查 | 178 | 5 |
| 其中 JavaScript 文件 | 174 | 2 |
| 首次传输，含响应头 | 2,143,660 B | 138,527 B |
| 点开始并播放欢迎语后的累计传输 | 2,183,704 B | 219,944 B |
| 同版本刷新到欢迎页 | 3,043 ms | 287 ms |
| 刷新时实际传输 | 2,143,660 B | 955 B |
| 首次点开花房到画布可见 | 68 ms | 265 ms |
| 退出再进花房到画布可见 | 58 ms | 95 ms |

首次传输减少约 93.5%，欢迎页可见时间缩短约 85.4%。第一次点开花房时另外加载三个脚本，合计约 13 KB，等待增加约 197 ms。同一页退出再进复用原程序，脚本传输为零。第一次进其他房间的成本随玩法而异。

**口径**　Windows 上的 Chromium、Node 24、本机回环。浏览器模拟 60 ms 延迟、每秒下载 1,200,000 字节、上传 600,000 字节。两版本各五个新访客上下文，取中位数。通过浏览器资源计时统计网页请求，等待网络空闲后读传输量，不通过拦截器测速。计时从导航开始到欢迎页挂载后两个动画帧，刷新保留同一上下文的缓存。花房时间从测试发起点按到画布可见。数字来自本机模拟，未计入真实家庭网络、设备负载、域名解析或外网代理的额外延迟。[逐轮数据与核验](checks.json)

## 按需打开的边界

- [首页](screens/home.png)只用构建时生成的菜单信息、初始封面和通用控件。翻到其他章节后，按当前可见的卡片加载图画。翻页后到达的旧图片不会覆盖新页。[分享章节](screens/share.png)
- 进入新关才加载对应操作和出题模块。续玩使用已存问题，启用旧版幕间互动时才取对应程序。花房、积木与画画、衣柜、合奏、玩具箱、散步和泡泡有各自的入口。积木与画画共用工作台，进第二个时直接复用。[花房](screens/flower.png) · [泡泡](screens/bubbles.png) · [保留围巾](screens/worn.png)
- [等待面板](screens/waiting.png)在 320 ms 后出现，可以点图标返回。未下载完不新建进度或扣费。返回、隐藏页面后迟到的结果失效。超过 18 秒或导入出错，显示[返回和重新打开](screens/failed.png)。浏览器可能记住失败过的模块地址，因此由家长决定是否刷新。
- 内容版本目录 `src/packs/<版本>/` 一年内可以复用，版本随模块内容改变。HTML、CSS 和语音索引按 ETag 核对。程序、样式和索引按浏览器能力使用 gzip。API、账号存档和家长资源保留私有的禁止缓存策略。音频继续支持分段读取。两层网关只对公开资源转发限定格式的校验标记。

## 怎么运行

安装项目已有制作工具后运行 `npm start`，本机服务在启动时编译网页。修改代码后需重启本机预览。无制作工具的源码目录仍可启动原生模块，文件数和下载量会不同。完整 Docker 镜像采用两阶段构建，在构建层安装锁文件中的工具，运行层只用 Node 与成品。首次构建需能读取 npm 软件包或已有缓存。

| 输出 | 适用方式 |
| --- | --- |
| 仓库根目录的服务 | 本机预览和原家庭账号版。账号、家长页与游戏同源 |
| `dist/` | `npm run build` 生成的静态目录，包含供诊断用的源模块。浏览器从分包入口开始 |
| `release/web/` | `node scripts/release.mjs` 生成的静态访客站。用 HTTP 提供整个目录。静态容器默认用这一份 |
| `release/index.html` | 离线单文件，含 1,380 段语音。约 68.6 MiB，直接托管这个 HTML 仍会完整下载 |

静态版没有账号。继续使用原来的协议、主机和端口才能读到相应的浏览器存档。发布分包网页应先放新资源，再更新入口，老页面仍在用的版本目录应留到旧会话结束。只公开对应网站目录。发布目录上层可能含家庭配置，不要整体作为网站根目录。

## 验证

- 与上一提交比对 250 关、2,102 套题的 7,178 条题目、6,306 次固定抽样的复玩、250 张默认封面与 1,082 张带旧题的封面。初始状态、题目和生成图形一致。
- Chromium 和 Windows WebKit 各点完 250 个入口、等待插图、创建草稿并从关内回家。另用 Chromium 对 93 关夜游逐关做错后更正、提交、结算、重玩。第 26 和 43 章各连续完成 18 次作答并核对刷新，花房十个花愿再走一轮。
- 合奏保存、画画复用工作台、试衣购买、泡泡购买、穿搭恢复、跨设备同步和离线冲突使用一次性浏览器与独立数据库。模拟关卡迟到、切后台、生日会下载失败、再次点按和重复进入，不多记尝试、不重复扣费。测试仅对隔离上下文静音。
- 424 项 Node 测试、两种构建和两份语音文件核对通过。直接以离线 Chromium 打开单文件，进入花房、花愿、第一关和回家，零 HTTP 请求。独立目录用实际构建出的程序、Node 和临时数据库复现容器运行文件，服务预检通过。本机缺少 Docker 和 Nginx，未构建真实容器、未部署 NAS 或 Pages。Windows WebKit 不具备真 iPad 的音频能力。没有真实儿童或真机测试。

### 常用重跑命令

```powershell
npm.cmd test
npm.cmd run build
node scripts/release.mjs
node scripts/check-release.mjs
python -X utf8 scripts/test-startup.py test-results/speed --runs 5
python -X utf8 scripts/test-load-cards.py test-results/cards chromium
python -X utf8 scripts/test-load-cards.py test-results/cards-wk webkit
python -X utf8 scripts/test-on-demand.py test-results/cancel chromium
python -X utf8 scripts/test-room-loading.py test-results/rooms webkit
python -X utf8 scripts/test-lantern.py test-results/night --dist 109 201
python -X utf8 scripts/test-linked-chapter.py test-results/ch26 --dist
python -X utf8 scripts/test-linked-chapter.py test-results/ch43 --share --dist
python -X utf8 scripts/test-dew-wishes.py test-results/flowers dist/
```

旧版测速可在同机把 `80cb8b8` 的服务代码和公开素材另存到独立目录，给测速脚本传 `--baseline --root <旧版目录>`。脚本使用回环随机端口和临时数据目录，不连接家庭账号库。
