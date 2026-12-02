# 部署到 Linux / 飞牛 NAS

本项目是纯静态网页。推荐从 GitHub 拉取源码，用仓库自带的 Docker Compose 部署。容器内只有 Nginx，不需要 Node.js、Python、数据库或在线大模型服务；普通话配音随源码一起部署。

仓库：https://github.com/aoaoluming/aoao-math ，部署分支 `main`。

## 一、准备

- NAS 已开启 Docker，终端可执行 `docker compose version`；也可使用飞牛 Docker 的 Compose 项目管理界面。
- 找一个长期保存项目的目录。以下命令用 `~/apps` 举例，也可换成 NAS 数据盘上的目录。
- 当前仓库为家庭自用项目。若仓库为私有，NAS 需有读取权限：推荐在 GitHub 仓库 Settings → Deploy keys 配置只读 SSH 部署密钥，再使用 SSH 地址克隆。不要把令牌写入 compose.yaml、网页或提交到仓库。
- 宿主机端口 `8088` 未占用。游戏使用独立端口，不替换 NAS 管理页面 https://aoaoluming.fnos.net/ 。

## 二、首次部署（终端）

以下命令在 **NAS 的 Linux 终端**执行，不是在 Windows 项目终端执行。

```bash
mkdir -p ~/apps
cd ~/apps
git clone git@github.com:aoaoluming/aoao-math.git
cd aoao-math
git switch main
docker compose up -d --build
docker compose ps
```

如果 NAS 已配置 HTTPS Git 凭据，也可用 `git clone https://github.com/aoaoluming/aoao-math.git` 代替 SSH 克隆。

容器端口绑定 `0.0.0.0:8088`，允许从 NAS 的局域网网卡访问；浏览器中填写 **NAS 实际局域网 IP**，打开 `http://NAS的局域网IP:8088/`。`0.0.0.0` 是监听地址，不是浏览器访问地址。容器会按 `restart: unless-stopped` 策略在 NAS 重启后恢复运行。

仓库现有 compose.yaml：

```yaml
services:
  aoao-math:
    build: .
    ports:
      - "0.0.0.0:8088:80"
    restart: unless-stopped
```

若 8088 已占用，将宿主机端口改成其他空闲端口，例如 `"0.0.0.0:8090:80"`，然后重新执行 `docker compose up -d --build`。右侧容器端口仍保持 80。

## 三、用飞牛图形界面部署

1. 把仓库文件下载或同步到 NAS 的项目目录，保持 index.html、style.css、src/、assets/、Dockerfile、nginx.conf 和 compose.yaml 的相对位置。
2. 在 Docker 的 Compose 项目管理中创建项目，选择该目录里的 compose.yaml，项目工作目录设为仓库根目录。
3. 构建并启动项目，检查端口映射是宿主机 8088 → 容器 80。
4. 使用浏览器打开 `http://NAS的局域网IP:8088/`。

如果使用“从 Git 仓库部署”的工具，仓库分支选择 `main`，构建上下文 `.`，Dockerfile 路径 `Dockerfile`，Compose 路径 `compose.yaml`。私有仓库的读取凭据在部署工具中配置。

本仓库没有配置 NAS 自动拉取或 webhook；**GitHub 推送后，NAS 不会仅凭此 Compose 文件自动更新**。需要手动更新，或由你使用的部署工具触发重新拉取和构建。

## 四、固定 HTTPS 地址（推荐）

可为游戏分配一个独立域名或子域名，然后在 NAS 的反向代理中配置：

- 来源：游戏专用域名，HTTPS，使用该域名的证书。
- 目标：HTTP，填写 **NAS 实际局域网 IP**，端口 8088。代理所在主机或容器须能访问这个地址。
- 转发路径：根路径 `/`；不需要 WebSocket。

先确认所选域名确实有 DNS 解析和证书，再使用它。已有的 `aoaoluming.fnos.net` 是 NAS 管理入口，不要直接覆盖其代理规则。只在家里使用也可以保留局域网 IP＋端口访问。

同一台 iPad 尽量始终从同一个地址打开游戏。HTTP/HTTPS、域名、IP、端口的任何变化，都会被浏览器视为不同存档位置。

## 五、更新版本

更新前，在游戏的家长入口导出一份完整备份；记录当前代码提交号，方便回退。

```bash
cd ~/apps/aoao-math
git rev-parse --short HEAD
git switch main
git pull --ff-only origin main
docker compose up -d --build
docker compose ps
```

随后刷新 iPad 页面。源码是构建时复制进镜像的，所以只执行 `docker compose restart` 不会更新游戏代码，必须带 `--build` 重建。

如果 `git pull --ff-only` 提示本地修改或分支分叉，先核对修改内容；不要直接用强制覆盖命令丢弃 NAS 上的配置。改过宿主机端口的 compose.yaml 也属于本地修改。

### 回退到已验证版本

```bash
git log --oneline -8
git switch --detach 已验证的提交号
docker compose up -d --build
```

需要恢复跟随最新版时，再执行 `git switch main`、`git pull --ff-only origin main` 和重建命令。回退代码不等于回退浏览器存档；使用旧版本前先保留备份，不要清除网站数据。

## 六、存档和学习记录

- 数据存放在 **iPad 当前浏览器的 IndexedDB**，不是 NAS 容器。现在没有跨设备自动同步。
- 代码更新、重建容器通常不会清除同一地址下的浏览器存档；清除网站数据、换浏览器或换地址则不会自动带上原记录。
- 家长入口输入“家长”，可导出 JSON、CSV 和完整备份。备份应单独保存，不上传到源码仓库。
- 从 Windows 本地预览迁移到 NAS：先在旧地址导出完整备份，再在 NAS 游戏地址的家长入口导入。导入前保留目标地址已有备份。
- 不需要为容器挂载“存档卷”；挂载 Nginx 目录不能备份孩子的浏览器数据。

## 七、部署后验收和排查

先将下面的 `NAS_IP` 替换为 NAS 的实际局域网 IP。HTTP 检查命令也可在局域网内另一台电脑执行：

```bash
docker compose ps
docker compose logs --tail=80 aoao-math
NAS_IP="你的NAS局域网IP"
curl -I "http://${NAS_IP}:8088/"
curl -I "http://${NAS_IP}:8088/assets/audio/manifest.json"
```

网页和音频清单应返回 HTTP 200。再在 iPad 上检查：

1. 横屏打开，点“开始玩”后能听到普通话；Safari/iPad 浏览器需要用户操作解锁声音。
2. 第二关能拖动零件和控制巴士；第三关能抹奶油、切水果、拖水果。
3. 中途回首页或刷新，关卡进度仍在；喂食与通关奖励没有重复扣发。
4. 家长入口能导出备份；切到后台再回来能继续。

常见情况：

| 现象 | 检查 |
| --- | --- |
| NAS 本机能打开，iPad 打不开 | iPad 与 NAS 网络互通、防火墙、宿主机端口映射；访问地址必须是 NAS 的局域网 IP |
| 更新后仍是旧画面 | 确认拉到了新提交、执行了 `--build`、访问的是正确端口/代理目标；刷新页面，不要为此清存档 |
| 图片或声音 404 | src/、assets/ 是否完整；反向代理路径是否正确；浏览器网络面板检查具体资源 |
| 没声音 | 点击页面解锁音频、检查游戏静音开关和设备音量；确认 MP3 请求成功 |
| 进度像被清空 | 是否换了域名、协议、端口或浏览器；先回旧地址检查，必要时导出再导入 |

## 八、没有 Docker 时

把 index.html、style.css、src/ 和 assets/ 原样放入现有静态站点目录即可。开发机也可执行 `npm ci`、`npm run build`，将 dist/ 的内容部署到静态服务器。不要只上传 index.html 而遗漏依赖。

如需单文件版，在开发机运行：

```bash
npm ci
node scripts/release.mjs
node scripts/check-release.mjs
```

生成的 release/index.html 内含程序、样式和音频，可作为单页静态站点部署。dist/ 和 release/ 是本地产物，不随 Git 提交；NAS 使用上面的 Docker 源码部署不需要先生成它们。

本说明提供可执行部署步骤；仓库提交完成不代表已经登录 NAS 或完成 NAS 部署。
