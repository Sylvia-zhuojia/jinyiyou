[![JinYiYou · Explore Shanxi through play](docs/media/jinyiyou.jpg)](https://sylvia-zhuojia.github.io/jinyiyou/)

# JinYiYou · Play your way through Shanxi

**[Play in your browser](https://sylvia-zhuojia.github.io/jinyiyou/) · [Pick a challenge](https://sylvia-zhuojia.github.io/jinyiyou/#picks) · [Download for offline play](https://github.com/Sylvia-zhuojia/jinyiyou/releases/latest) · [简体中文](README.md)**

How much can you learn from a single drum? In Jiangzhou drum music, the same instrument can sound different depending on where you strike it. In the fifth challenge the trick is knowing when to leave a beat silent.

Tap a porcelain miniature inside **晋**, the character used as shorthand for Shanxi province in northern China. Explore **38 mini-games, 190 levels and 11 cities** on a phone or computer. The game and its learning notes are in Simplified Chinese. No account is required.

| [Steady a festival cart](https://sylvia-zhuojia.github.io/jinyiyou/#cart/3) | [Layer silk petals](https://sylvia-zhuojia.github.io/jinyiyou/#silk/5) | [Guide a river lantern](https://sylvia-zhuojia.github.io/jinyiyou/#sx15106/5) |
|:---:|:---:|:---:|
| ![The festival procession in Pingshun](docs/media/cart-3.jpg) | ![Shangdang silk relief](docs/media/silk-5.jpg) | ![The lantern festival in Hequ](docs/media/sx15106-5.jpg) |

## Try a craft

Start with [Gaoping appliqué](https://sylvia-zhuojia.github.io/jinyiyou/#embroidery/2). Cut out three kinds of cloth pieces. Place the leaves first, then the petals. The centre covers the seams. What keeps everything in place? Answer the question to earn a stamp, then try stitching the edges in the next level.

- **玩法** opens instructions. **非遗手记** explains the tradition, the sources and what the game simplifies.
- **关末一问** is the question after the challenge. You can retry. **下一关** starts the next level.
- **集章本** is your stamp book. Replay a stamp or save a souvenir card. Progress stays in the current browser and site. Offline files keep separate saves.

The [illustrated catalogue](https://sylvia-zhuojia.github.io/jinyiyou/#folio) contains 186 records, including the 38 playable entries and 148 previews. Of these, 182 reference China's national intangible cultural heritage database and four draw on local reporting. Locations with separate listings are counted individually. The challenges use simplified illustrations, practice rhythms and synthesised sound. They have not been certified by heritage practitioners.

## Run the web edition

Use Node.js 22.12+ and npm. A modern browser with WebGL 2 is recommended.

```sh
git clone https://github.com/Sylvia-zhuojia/jinyiyou.git
cd jinyiyou
npm ci
npm run dev
```

Run `npm run build` to create a self-contained `dist/index.html`, then `npm run check` to verify the question bank, catalogue and embedded icons. Reading linked sources requires internet access.

[Play guide](docs/PLAY.md) · [Heritage records and sources](晋艺游-186条名录与来源.csv) · [Press kit](docs/PRESS.md) · [Third-party notices](THIRD_PARTY_NOTICES.txt)

The original web source and artwork are publicly viewable. No separate open-source licence has been granted for them.
