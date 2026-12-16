# 一张图片怎么唱歌

[给世界七秒](https://odinzx.github.io/whale-ferry/)　·　[拿第一张票做实验](plates/ticket.jpg)　·　[Format in English](#format-in-english)

![演奏中，音符沿着纸船通往城顶的路线亮起](plates/launch.jpg)

船票可以是一张普通的 JPEG。转发时，文件名可以变，图片的附加信息也可以被清除。只要下面那排孔还在，旋律就有机会被读回来。

## 写入

在 [seven/score.mjs](../seven/score.mjs) 中，一行文字先做 NFC 规范化。相邻空白合成一个空格。现代浏览器用 `Intl.Segmenter` 切分字素簇，旧环境退回 Unicode 码点。最多 14 格。每个非空格字素取第一个码点，算出 **1 到 9** 的音级。0 留给休止。

```js
const pitch = ch => ch === ' ' ? 0 : ch.codePointAt(0) % 9 + 1
```

不超过七个字，每个字后留一拍。八至十四个字连续写入。剩下的格子补休止。不同的字可能得到相同音高，无法从音级反推出原文。

每个音格间隔 0.375 秒，第一音在约 0.155 秒处。余下时间留给簧片、低音和混响。整段固定 336,000 个立体声采样帧，48 kHz，输出 16 位 PCM WAV。[听见机械触点和泛音的地方](../pier/sleeper.mjs)

## 印出来

[印票程序](../seven/card.mjs)使用 1,600 × 2,000 像素的画布。票面底部共 **16 列**，中间 14 列是乐谱，两端是校验孔。每列有一个深色孔，越高，音越高。

| 从零开始编号 | 像素坐标或计算式 |
| --- | --- |
| 第 i 列 | `x = 132 + i × 1336 / 15` |
| 音级 k | `y = 1772 − 29 × k` |
| 左端孔 | `(7 + Σ 音级) mod 10` |
| 右端孔 | `(3 + Σ (乐谱列号 + 1) × 音级) mod 10` |

这些校验孔能发现任意一个数字被改写，不能证明作者身份，也不能防止多处改动刚好抵消。票上看得到的文字是公开的。图片没有额外藏入原文、账户、位置或音频数据。

## 读回来

用 [这张 JPEG](plates/ticket.jpg) 试试。下载整张后，去 [给世界七秒](https://odinzx.github.io/whale-ferry/) 点「听一张船票」。读票器会按比例缩放，计算每个位置周围 11 × 11 个像素的亮度。每列最暗的一格要足够黑，第二名要足够亮，还要通过两端校验。裁切、过暗、票孔被遮挡，都会影响结果。建议保留原图，宽度至少 400 像素。

选择图片和拖放都使用本机文件。复制原文链接则会把话写入地址的 `#v1=` 片段。任何拿到链接的人都能读到。导入船票后再复制链接，使用 `#t1=` 和 16 个数字，只保留乐谱。

## 验证

```sh
node tests/seven.mjs
npm run test:seven
```

第一条只需项目依赖。它检验 20 份缩放压缩变体和 584 组坏样本，其中 576 组是逐位改变数字的逻辑测试，另 8 组直接擦掉或改画票孔。第二条还用 Chrome 下载 PNG 与 WAV，把图转为 546 像素宽、质量 53 的 JPEG 后重新读票，再比较同一浏览器前后导出的 WAV。换浏览器或改合成器后，采样结果未必逐位相同。

## Format in English

A 4:5 ticket has 16 columns and 10 possible rows. At 1600 × 2000, column `i` is at `132 + 1336*i/15` and pitch `k` at `1772 - 29*k`. Indices start at zero. The 14 inner digits are rests (0) or pitches (1–9). The first guard is `(7 + sum(d)) % 10`. The last is `(3 + sum((i+1)*d[i])) % 10` with the inner digits indexed from zero.

Each grapheme maps to `firstCodePoint % 9 + 1`. A space is a rest. Up to seven graphemes occupy alternating slots. Longer phrases use consecutive slots. The 14 pulses and their decay make a seven-second stereo recording. The image reader looks only at physical holes. It cannot recover the text. Checksums detect damage, not authenticity. Text links carry the words, and every recipient of the link can read them.

[文字与配图授权 / Credits and terms](../ARTWORK.md)
