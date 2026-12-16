# 给世界七秒 · Seven Seconds

> 如果离明天只剩七秒，你想创造一个怎样的世界？

有人愿意写一首七秒的曲子。有人只想在夜里，给一扇窗留一盏灯。这里也收这样小的作品。

## 送给一个人

1. 打开 [给世界七秒](https://odinzx.github.io/whale-ferry/)，写 1 至 14 个字。按「听这七秒」。
2. 按「印成船票」，把整张图片保存下来。把图和页面链接一起寄给对方。
3. 对方打开网页，选择「听一张船票」，选中图片，再按播放。也能把图片拖进页面。想回信，按笔形按钮就可以动笔。

原图最稳妥。裁边、贴图或压缩太重可能损坏票孔。网页不会上传你的字和图片。若选择复制带原文的链接，得到它的人可以读到文字。只想送给一个人，到这里就好。

## 送给世界

[留下一张公开船票或一件七秒作品](https://github.com/odinzx/whale-ferry/issues/new?template=seven.yml)　·　[翻看大家的投递](https://github.com/odinzx/whale-ferry/issues?q=is%3Aissue%20%22%5B7s%5D%22%20in%3Atitle)

一张会响的图、一段七秒的动画、一行诗、一段能跑的程序，都可以。写下作品名、打开的方法和背后的故事。投稿需要 GitHub 账号。分享和收听船票无需账号。

只发你有权公开的内容。作品权利仍归作者。投递不会自动授权他人转载、商用或替你发布。若未来有合辑，将另行征得许可。不要上传聊天、原始日志、联系方式、肖像或其他人的私人信件。

## 送给下一位造鲸人

- [报告故障](https://github.com/odinzx/whale-ferry/issues/new?template=bug.yml) 时说明设备、浏览器、入口、复现步骤与期待结果。请用虚构句子复现，检查截图四角。
- 小改动可直接发 PR。新机制请先用 Issue 讲清一段具体体验。一个 PR 解决一件事，写明如何验证。请保持原作能离线航行。
- 改动后运行 `npm test`。涉及画面和交互时运行 `npm run test:browser`，改变主航程时再跑 `npm run test:journey`。修改 `seven/`、合成器或许可声明时，先运行 `npm run pages`，一并提交生成的 `docs/index.html`。这个命令只生成文件。
- 请在干净目录验证，避免把个人信、测试照片、下载物、系统字体、密钥、日志、编译目录和大体积工作文件带进 Git。预览图请做小并说明来源。
- 代码贡献使用本仓库 [MIT](LICENSE)。三个明确标注的教程正文使用 [CC BY 4.0](ARTWORK.md)。新艺术内容请先说明出处与授权，再讨论合入。请尊重作品署名和彼此的隐私。

## In English

[Make a ticket](https://odinzx.github.io/whale-ferry/?lang=en) or build a seven-second world of your own. Send a full picture and the page link to a friend. They can choose **Play a ticket**, pick the picture, then press **Play**. A shared text link carries the words. The image reader works locally.

For a public submission, [open a Seven Seconds issue](https://github.com/odinzx/whale-ferry/issues/new?template=seven.yml). Share only what you may publish. You keep your rights. Submission does not grant reuse, commercial rights or inclusion in a future collection.

Small PRs are welcome. Describe the experience and the tests you ran. Use `npm test` and, for UI changes, `npm run test:browser`. For voyage changes add `npm run test:journey`. Refresh the static page with `npm run pages` before testing changes to its inputs. Keep the offline path working. No personal messages, customer data, credentials or large production archives. Code contributions are MIT. Identify sources and rights before proposing art. See [content terms](ARTWORK.md).
