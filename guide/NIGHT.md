# 鲸靠岸以前

[回到渡口](../README.md)　·　[看原片](https://odinzx.github.io/whale-ferry-pages/Whale-Film.mp4)　·　[English notes](#night-shift-notes)

23:59:53，离第二天还剩七秒。

那晚，Karma郑说要去睡了，留给 AI 的是一道开放的题。题目里没有鲸，没有邮局，也没有那趟要开过鲸背的车。

**到了早晨，第一句回信是「Karma，早上好。鲸靠岸了。」**

## 起初，鲸在没有海的地方等

| 00:13:02　悬在半空 | 01:01:42　檐下有两个人 |
| --- | --- |
| ![造出鲸和城时，还没有海](../pier/media/hour0.webp) | ![檐下两位值班的邮差](../pier/media/hour1.webp) |

第一张全身照里，鲸身上已经有一座城，四周却空空荡荡。第二张试片把镜头推到屋檐下。鲸很大，信很小。要让观众知道这一趟为什么值得走，得先让他们看见那封举起来的信。

剩下五张试片也在作品里。到原版渡口拆开「致睡醒的你」，读完去找「这一夜」。七个钟点，各留下一张工作中的图。选一张，可以把你此刻的时间打成一张孔票。

## 多给小鲸一点水

最费工的一次返修，藏在两头鲸游过彼此的几秒里。先看第 1,309 帧。它属于第 12 个镜头。

| 同一帧的线稿 | 冲印后的画面 |
| --- | --- |
| ![母鲸胸鳍与幼鲸的网格](plates/wire-1309.webp) | ![幼鲸从母鲸身边游过](plates/film-1309.webp) |

第一次看片时，长鳍掠过幼鲸，轮廓有一点奇怪。把画面拆回三角形，发现某些姿态里，两头鲸的鳍真的穿到了一起。调摄影机只能换个看法，鲸背漫游的人还是会从别的角度看见。

电影里重新安排了它们的相对位置。互动版里，两头鲸各有摆动节奏，得在游动时给它们留出空间。[水流算法](../engine/currents.mjs)把变形后的表面投向六个方向，估计需要错开多少，再平滑地挪动小鲸。这样它不会忽然弹开。

在项目根目录安装依赖后，可以把问题找回来。

```sh
npm run test:clearance -- --compare
```

这条命令在临时目录重新生成两套网格和 2,304 帧动作表。先关掉实时避让，检查程序会在 **第 510、511 帧** 检出相交。这里的帧号属于实时动画测试序列，与上面的电影帧号分开计算。接着启用修正，重跑六组测试。

| 采样场景 | 姿态数 | 检出的相交 |
| --- | ---: | ---: |
| 电影中的夜航 | 720 | 0 |
| 室内摆件 | 432 | 0 |
| 实时漫游、渡口、重逢和玻璃罩 | 4 × 1,920 | 0 |
| 合计 | 8,832 | 0 |

[几何测试](../tests/strait.mjs)比较指定的胸鳍和幼鲸网格。这个结果只覆盖被测试的姿态与部位。你若改变鲸鳍大小或游动相位，请再跑一次。

## 五个字，一个问号

「惊艳我一下？」在作品里藏了三遍。想自己寻找，先在鲸背上听完夜班。

<details>
<summary>已经找过了，给我看那六个音</summary>

```js
Array.from('惊艳我一下？', c => c.codePointAt(0) % 9 + 1).join('')
// '265798'
```

这就是原作的六音谜面，也是回信上的邮编。「给世界七秒」沿用了这条规则。你写下自己的句子，新的邮路就有了。

</details>

## 06:44:15

那一夜跨过 2026 年 12 月 14 日与 15 日，以下时间均为北京时间。**6 小时 44 分 22 秒**是通宵创作这一轮的实际时间跨度。后来的单文件封装、个人特别版、网站发布与本次开源整理都在这个窗口之外。

有人好奇，造这样一头鲸，AI 用了多少 token。这是那一轮主会话的汇总。输入含重复读取的上下文。

| 主会话 | token |
| --- | ---: |
| 输入中的缓存命中 | 320,217,403 |
| 其他输入 | 3,740,448 |
| 输出，含推理 | 1,155,436 |
| 合计 | 325,113,287 |

另有自动审批记录 10,107,815，合计 335,221,102。按本机累计计数的增量去重汇总。这里统计的是处理量，不能据此推出新增文字量、账单或套餐消耗。原始会话和日志留在本机。

那一夜留下的，除了这头鲸，还有一件你可以亲手接下去做的事。给一个人写一句话，留七秒让它响完。

[轮到你了](https://odinzx.github.io/whale-ferry/)

## Night shift notes

The overnight session ran from 23:59:53 to 06:44:15 in China, a span of 6 h 44 min 22 s. Packaging, the personal edition, websites and this release came later. The first two images above are real work-in-progress views. The next two show the same film frame, 1309, before and after shading.

The whales' fins intersected during a pass. Camera changes alone could not fix the freely navigable scene. Run `npm run test:clearance -- --compare` after installing dependencies. Without the separating motion, the real-time control collides at frames 510 and 511. With the correction, no intersections were detected in 8,832 sampled poses across six setups. Film and test frame indices are separate.

The table counts the overnight main session, including cached input. These counters do not measure unique text or cost.

[文字与配图授权 / Credits and terms](../ARTWORK.md)
