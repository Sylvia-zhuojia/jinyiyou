# 网页版开发说明

[项目首页](../README.md) · [关卡指南](PLAY.md) · [资料核对表](../非遗项目与文献核对表.md)

## 启动与检查

使用 Node.js 22.12 或更新版本。在仓库根目录执行 `npm ci`，运行 `npm run dev` 开发，或用以下命令生成离线文件并检查。

```sh
npm run build
npm run check
npm run preview
```

用浏览器直接打开 `dist/index.html` 即可离线玩。应用不依赖游戏服务器。外链与网络分享预览图需要联网。部分浏览器会限制本地文件的持久存储，推荐在固定的 HTTPS 站点保存集章进度。

要用局域网手机访问构建结果，可运行 `node phone.mjs`，手机与电脑连接同一可信网络，按终端提示访问。按 Ctrl+C 结束。普通 HTTP 环境可能无法开启体感。

## 代码从哪里读

| 位置 | 负责内容 |
| --- | --- |
| [main.js](../main.js) | 入口、地址片段、按关卡选择玩法、答题和落印 |
| [catalog.js](../catalog.js) · [discover.js](../discover.js) · [festivals.js](../festivals.js) | 7 款主题游戏、25 款挑战和 6 款地方专题 |
| [games](../games/) · [woodprint.js](../woodprint.js) · [festival-bayi.js](../festival-bayi.js) | 各类关卡的输入、渲染和过关判断 |
| [picks-data.js](../picks-data.js) · [rounds.js](../rounds.js) | 推荐关、六组连玩路线和关末题 |
| [atlas.js](../atlas.js) · [candidates.js](../candidates.js) · [official-records.json](../official-records.json) | 地市画册、候选项目和名录资料 |
| [journal.js](../journal.js) · [seal-scenes.js](../seal-scenes.js) · [ceremony.js](../ceremony.js) | 集章本、章心与落印动画 |
| [art/glaze](../art/glaze/) · [art/paint](../art/paint/) | 游戏图标与绘制素材 |
| [tests](../tests/) | 数据检查、输入、视口、渲染和关卡回归 |

从 `#silk/5` 这样的地址进入指定关卡。项目 ID 同时用于链接和本地记录，修改时要兼顾旧地址和旧存档。新增内容需同步更新资料、图标、关卡、问答、章面、推荐关和相应的测试计数。

## 做一次浏览器回归

先构建，再执行 `npx playwright install chromium` 和 `npm test`。测试会启动本地浏览器，部分脚本会优先使用本机 Chrome。也可按问题单独运行。

```sh
node tests/woodprint.mjs
node tests/ceremony.mjs
node tests/atlas.mjs
node tests/audit-levels.mjs
```

场景载入检查只确认界面能打开。关卡操作、得分与动效需要专项测试。传感器依赖设备和浏览器权限，模拟视口不能验证手持体感。

## 网页发布结构

主分支保存网页源代码和文档。线上站点从 `gh-pages` 分支根目录读取构建后的 `index.html`、分享预览图 `share.jpg` 和 `.nojekyll`。更新发布时先构建和检查，再把 `dist/index.html` 及 `docs/media/share.jpg` 复制到站点分支根目录。若部署到其他域名，请同步修改网页头部的分享图地址和文档链接，并重新生成二维码。
