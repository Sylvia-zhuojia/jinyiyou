[![晋艺游 · 点开「晋」字，玩转山西非遗](docs/media/jinyiyou.jpg)](https://sylvia-zhuojia.github.io/jinyiyou/)

<div align="center">

**[▶ 在线开玩](https://sylvia-zhuojia.github.io/jinyiyou/)　·　[挑一局](https://sylvia-zhuojia.github.io/jinyiyou/#picks)　·　[翻画册](https://sylvia-zhuojia.github.io/jinyiyou/#folio)　·　[离线下载](https://github.com/Sylvia-zhuojia/jinyiyou/releases/latest)　·　[English](README.en.md)**

</div>

# 晋艺游 · 这一页山西，等你来盖章

绛州鼓乐里，最难的一拍，可能是忍住不敲。

换到长治，一片绸缎转个方向，牡丹就有了明暗。再往北走，到河曲，指尖划过水面，把一盏河灯送进月光里。

**38 款小游戏，190 关，11 座城。** 点开「晋」字里的一枚瓷偶，跟着提示动手。做完这一关，答对和刚才的动作有关的一道题，专属印章就落进你的集章本。手机和电脑都能玩，无需注册。

## 从哪一局开始？

| [长治 · 四景车过坡](https://sylvia-zhuojia.github.io/jinyiyou/#cart/3) | [长治 · 上党堆锦](https://sylvia-zhuojia.github.io/jinyiyou/#silk/5) | [运城 · 绛州鼓乐](https://sylvia-zhuojia.github.io/jinyiyou/#drum/5) | [忻州 · 河曲河灯会](https://sylvia-zhuojia.github.io/jinyiyou/#sx15106/5) |
|:---:|:---:|:---:|:---:|
| [![四景车跟队上坡](docs/media/cart-3.jpg)](https://sylvia-zhuojia.github.io/jinyiyou/#cart/3) | [![挑选绸瓣，调整丝向](docs/media/silk-5.jpg)](https://sylvia-zhuojia.github.io/jinyiyou/#silk/5) | [![绛州鼓乐节奏练习](docs/media/drum-5.jpg)](https://sylvia-zhuojia.github.io/jinyiyou/#drum/5) | [![夜色中拨水引灯](docs/media/sx15106-5.jpg)](https://sylvia-zhuojia.github.io/jinyiyou/#sx15106/5) |
| 稳住方向，别跟丢前队 | 转瓣、叠花、移灯看丝光 | 听五种击法，给休止留一拍 | 拨水引灯，等月光圈亮满 |

想慢慢上手，可以从[孝义皮影第一关](https://sylvia-zhuojia.github.io/jinyiyou/#shadow/1)开始。想连玩三局，打开[挑一局](https://sylvia-zhuojia.github.io/jinyiyou/#picks)，选「赶一场庙会」，从天塔狮舞玩到蒲州梆子，最后去河曲放灯。

[全部 38 款游戏的推荐关和技巧](docs/PLAY.md) · [手机体感与键盘操作](晋艺游-体感与键盘.md) · [宣传海报和游戏截图](docs/PRESS.md)

## 一朵布花，怎样变成一枚章？

在[高平绣活第二关](https://sylvia-zhuojia.github.io/jinyiyou/#embroidery/2)，把叶片和花瓣一片片叠好，最后用花心压住边角。可手一松，布片怎么才能留在底布上？答过这一问，下一关就轮到你沿着轮廓锁边了。

| 把花片贴上绣面 | 回答关末一问 | 回放这枚「六片成朵」 |
|:---:|:---:|:---:|
| ![选花心](docs/media/applique.jpg) | ![高平布贴绣关末题](docs/media/quiz.jpg) | ![网页版实录，印章放大落下再收进手记](docs/media/stamp.webp) |

答错可以看提示再试。每关首次答对时落印，重玩保留首次日期。打开集章本可以回放落印、保存纪念卡。记录留在当前浏览器和站点，换设备或改用离线版不会自动同步。

## 翻到你的家乡

[![三晋非遗画册的十一市目录](docs/media/folio-wide.jpg)](https://sylvia-zhuojia.github.io/jinyiyou/#folio)

画册共 **186 条记录**，其中 38 项可玩，148 条可预览。同名项目按申报地区或单位分别收录，185 条归入十一市，另有 1 条未分市。182 条对应中国非物质文化遗产网的名录记录，另有 4 条根据地方报道收录。

点开「非遗手记」，可以查到画面和玩法参考了什么、哪些地方作了简化。游戏里的高台动作、搭架、窑火控制与节奏练习仅用于互动体验，未经传承人审定。乐句与音效为游戏合成。

[查阅 186 条名录与来源](晋艺游-186条名录与来源.csv) · [项目与文献核对表](非遗项目与文献核对表.md) · [提供勘误或线索](https://github.com/Sylvia-zhuojia/jinyiyou/issues/new)

## 在自己的电脑上运行

这里公开的是《晋艺游》**网页版**。使用 Node.js 22.12+ 和 npm，在终端执行以下命令。

```sh
git clone https://github.com/Sylvia-zhuojia/jinyiyou.git
cd jinyiyou
npm ci
npm run dev
```

打开终端给出的地址。推荐使用支持 WebGL 2 的现代浏览器。触控与鼠标可直接操作，部分关卡支持键盘。体感默认关闭，需要支持传感器的手机、HTTPS 和浏览器授权。

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 生成可直接打开的 `dist/index.html`，画面、音效逻辑和字体随文件携带。查阅外部资料需要联网。 |
| `npm run preview` | 在本地预览上一步的构建结果。 |
| `npm run check` | 构建后检查 190 道题、画册分组和离线图标。 |
| `npx playwright install chromium`，再运行 `npm test` | 构建后执行仓库中的浏览器回归测试。 |

网页版以 Vite、Three.js、Canvas、SVG 和 Web Audio 构建。[开发说明](docs/DEVELOPMENT.md)介绍目录结构、关卡数据和发布步骤。运行时依赖与字体许可见[第三方声明](THIRD_PARTY_NOTICES.txt)。本项目未为原创代码、美术与文案另行授予开源许可。
