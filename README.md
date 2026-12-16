# 鲸渡 · Whale Ferry

[English](README.en.md)　 /　 [登鲸夜航](https://odinzx.github.io/whale-ferry-pages/)　 /　 [给世界七秒](https://odinzx.github.io/whale-ferry/)　 /　 [离线下载](https://github.com/odinzx/whale-ferry/releases/tag/v1.0.0)　 /　 [造鲸手册](https://odinzx.github.io/whale-ferry-pages/Whale-Book.html)

[![一头座头鲸背着灯火通明的城，游过子夜前的月亮](docs/cover.jpg)](https://odinzx.github.io/whale-ferry-pages/)

**离明天只剩七秒。一头鲸要把睡着的城，运到天亮。**

那晚睡前，Karma郑把一道没有标准答案的题留给了 AI。

> 惊艳我一下？

夜班从 **23:59:53** 开始。六小时四十四分后，鲸靠岸了。那句话也上了船。五个字，一个问号，在城里各有一个声音。

《鲸渡》是一件可以拆开的互动作品。鲸有骨骼，城有铁路，车真的绕着鲸背跑。你可以扳动机关找回七秒，坐上夜班车，看两头鲸在月下错身。天亮前，再给一个人写一封会响的信。

## 给世界七秒

**如果离明天只剩七秒，你想创造一个怎样的世界？**

<p align="center">
<a href="https://odinzx.github.io/whale-ferry/#v1=让生命影响生命"><img width="252" alt="第一张船票，七个字，十四列音孔。点图听这七秒" src="guide/plates/ticket.jpg"></a>
</p>

第一张船票，印着 Karma郑 常说的七个字。**让生命影响生命。**

[听听这七个字](https://odinzx.github.io/whale-ferry/#v1=让生命影响生命)　·　[印自己的船票](https://odinzx.github.io/whale-ferry/)　·　[把作品寄给世界](CONTRIBUTING.md)

试着把上面的图存下来，拖进「给世界七秒」，再按播放。网页会从图片下方的孔眼里找回旋律。把图片发给朋友，连同收听网址一起交给他。保存、读票、合成声音都在浏览器里完成。

<details>
<summary>同一张船票，还剪出了七秒电影</summary>

[![七个字依次点亮，怀表、邮差、夜班车、小鲸和天光跟着旋律切换](guide/plates/seven.webp)](https://github.com/odinzx/whale-ferry/releases/download/v1.0.0/Seven-Seconds.mp4)

[下载有声版 MP4](https://github.com/odinzx/whale-ferry/releases/download/v1.0.0/Seven-Seconds.mp4)　·　[用自己的七个字重新剪一遍](guide/MAKE.md)

</details>

## 从哪儿上船

| 你有多少时间 | 可以试试 |
| --- | --- |
| 7 秒 | [给世界七秒](https://odinzx.github.io/whale-ferry/)，一句话变成可以播放的船票 |
| 96 秒 | [看原片](https://odinzx.github.io/whale-ferry-pages/Whale-Film.mp4)，19 个镜头，2,304 帧 |
| 一盏茶 | [登鲸夜航](https://odinzx.github.io/whale-ferry-pages/)，也可以选「只看风景」或「守时」 |
| 一个下午 | [翻开造鲸手册](https://odinzx.github.io/whale-ferry-pages/Whale-Book.html)，改变泳姿、点亮小城、分轨混音，把鲸印成一本手翻书 |

在线《鲸渡》是带寄信人和空间站入口的合写版。本仓库与 [v1.0.0 离线完整版](https://github.com/odinzx/whale-ferry/releases/download/v1.0.0/Whale-Ferry.html) 从原版出发，保留夜航、原片、七章手册、八音匣和写信功能。个人名片和空间站装配工程独立维护。

## 在本地造一头鲸

需要 **Node.js 22.13+** 和 npm。无需 API 密钥、模型服务、数据库或 Blender。

```sh
git clone https://github.com/odinzx/whale-ferry.git
cd whale-ferry
npm ci --ignore-scripts --no-audit --no-fund
npm run dev
```

打开 [渡口](http://127.0.0.1:4173/)、[发条信](http://127.0.0.1:4173/Letter.html) 或 [七秒船票](http://127.0.0.1:4173/Seven.html)。也可只用 `npm run build`，双击 `output/` 下的 HTML。普通构建的夜航、写信、演奏和出票可断网使用。原片与高清藏品在你点选后联网打开。要把所有藏品带走，下载上面的完整版。

**第一次改作品**　打开 [examples/letter.json](examples/letter.json)，换掉收信人、署名和正文，再运行 `npm run letter`。浏览器打开 `output/Letter.html`，上紧发条。文字已经换了，乐谱也会跟着换。请勿把私人信件提交到仓库。

[五分钟写信与完整重建](guide/MAKE.md)　·　[读懂票孔](guide/SCORE.md)　·　[原版制作手册](制作手册.md)

## 造鲸人留下的几条线索

| 想拆开什么 | 入口 |
| --- | --- |
| 鲸的骨骼、鳍和游动 | [体表](engine/whale.mjs) → [骨骼](engine/rig.mjs) → [两头鲸怎样错身](engine/currents.mjs) |
| 小城和铁路 | [建造](engine/build.mjs) → [轨道](engine/rail.mjs) → [观察台](pier/observatory.mjs) |
| 七秒的去向 | [航程](app/voyage.mjs) → [机关](app/instruments/law.mjs) → [发条信](parcel/stock.mjs) |
| 一句会唱歌的话 | [字与音](seven/score.mjs) → [拨簧合成](pier/sleeper.mjs) → [印票与读票](seven/card.mjs) |
| 镜头、声音和纸 | [分镜](film/director.mjs) → [作曲](music/composer.cpp) → [七张图版](manual/main.mjs) |

读[那一夜的制作手记](guide/NIGHT.md)，看看小鲸为什么要重拍，以及六小时四十四分里，哪些东西是靠测试留下的。

## 验证与边界

```sh
npm test
npm run test:clearance -- --compare
npm run test:browser
npm run test:journey
```

前两项只需项目依赖。后两项另需本机 Google Chrome。首发在 macOS、Node 24.20.0 下跑过桌面、模拟触屏和无 WebGL 的完整航程。三条路径各导出两张 PNG 和一份 WAV。七秒船票经 JPEG 压缩再读回，实测导出的音频逐字节一致。[复核方法与限制](guide/MAKE.md)

实体手机和微信内置浏览器仍待验证。浏览器内制片与 USDZ 查看依赖设备。欢迎[报告兼容性问题](https://github.com/odinzx/whale-ferry/issues/new?template=bug.yml)，也欢迎[带一张船票回来](CONTRIBUTING.md)。

## 署名与许可

Karma郑（[@odinzx](https://github.com/odinzx)）发起与策划，和 AI 共同完成创作、工程与迭代。**程序代码采用 [MIT](LICENSE)**。原作画面、音乐、影片、文字、模型与标识适用[独立的艺术内容授权](ARTWORK.md)。三篇入门文章的原创说明文字采用 CC BY 4.0。[第三方声明](NOTICE.txt)

> 每个人是每个人的一部分。
