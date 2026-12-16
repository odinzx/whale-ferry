# 五分钟，写一封会响的信

[返回首页](../README.md)　·　[第一张船票](SCORE.md)　·　[制作细节](../制作手册.md)　·　[English quick start](../README.en.md)

如果只想寄一张船票，[在浏览器里写](https://odinzx.github.io/whale-ferry/) 就可以。下面从代码开始。

## 01　先听见一封信

安装 Node.js 22.13 以上版本和 npm。第一次安装依赖需要网络或已有缓存。以下命令在终端运行。

```sh
git clone https://github.com/odinzx/whale-ferry.git
cd whale-ferry
npm ci --ignore-scripts --no-audit --no-fund
npm run letter
```

双击 `output/Letter.html`，上紧发条。接着把 [examples/letter.json](../examples/letter.json) 复制到仓库内新建的 `private/` 文件夹，取名 `my-letter.json`。这个目录已在 Git 忽略清单里。

```json
{
  "to": "坐夜班车的人",
  "from": "站台上的我",
  "line": "车开走以后，\n我又在原地站了一会儿。"
}
```

```sh
npm run letter -- private/my-letter.json
```

再打开 `output/Letter.html`。收信人、署名和正文已经换了。把它另存成一个新名字，下一次构建会重写这个输出。只需发送这一份 HTML。文件里的信件可以被读到，没有加密，请自己选择收件人。

- 收信人和署名各 1 至 10 个字，正文 1 至 36 个字，最多三行。换行也占一格。
- 默认由 [compose](../parcel/stock.mjs) 把文字编成 16 格的六簧乐谱。换字试试。若两次恰好同音，多换几个字。
- 想亲自谱曲，在 JSON 里再加一个字段 `"score": [1,0,4,0,8,0,2,0,5,0,16,0,32,0,8,0]`。每格 0 至 63，零是休止，5 是 1 和 4 同响。至少一格有声音。发条信的滚筒与七秒船票有各自的节拍。
- 不运行代码也可以在《鲸渡》里写信。署名、正文、乐谱与导出文件都留在本机。

## 02　运行整座城

```sh
npm run build
npm start
```

| 输出 | 打开方式 | 依赖 |
| --- | --- | --- |
| `output/Whale.html` | [本机渡口](http://127.0.0.1:4173/) 或双击 | 约 42 MB。夜航、三道机关、演奏与回信可离线。高清藏品、原片和源码有明确的外部链接，点击才访问 |
| `output/Letter.html` | [发条信](http://127.0.0.1:4173/Letter.html) 或双击 | 约 2.3 MB，独立运行 |
| `output/Seven.html` | [七秒船票](http://127.0.0.1:4173/Seven.html) 或双击 | 约 0.6 MB。文字、图片和音频在本地处理。网址加 `?lang=en` 进入英文界面 |

服务只监听本机回环地址。端口占用时用 `PORT=4174 npm start`，按 Control-C 停止。`npm run dev` 会构建一次并启动服务。改源码后重新构建并刷新。`npm run seven` 只构建七秒船票。`npm run pages` 把同样的单文件写到 `docs/index.html`，网站还使用同目录的分享封面。

运行时无需外部脚本或远程字体。打包用 esbuild 与 Three.js，图像与实验用 sharp、@napi-rs/canvas，浏览器检查用 Playwright 和本机 Chrome。版本固定在 [package-lock.json](../package-lock.json)。`private: true` 防止将整个项目误发到 npm。

## 03　把电影和藏品也放回去

先下载 [v1.0.0 的 Whale-Ferry.html](https://github.com/odinzx/whale-ferry/releases/download/v1.0.0/Whale-Ferry.html)，约 185 MB。建议放在仓库外，保留其原始字节。从项目根目录运行，路径换成下载位置。

```sh
npm run restore -- "/path/to/Whale-Ferry.html"
npm run edition
npm run test:edition
```

最后一条需要本机 Chrome 和第 02 步的普通构建。前两条不用浏览器。

1. [还原脚本](../open/edition.cjs) 验证完整 HTML 所属版本，只读取数据，不运行文件中的脚本。它从共用的镜头、书页和贴图还原手册，再拆出影片、印样、音轨和模型拼接数据，按 [115 项 SHA-256](../share/assets.json) 核对，放在 `private/art-v1/`。若旧文件不同，脚本会停止。
2. [装配脚本](../share/make.cjs) 从当前源码和这些素材重新装配。`output/Whale-Ferry.html` 可以整份带走。`output/Whale-Book.html` 是独立手册，重混电影时可选取还原的原片。
3. 交付用原始字节保存在 `private/build/`，对外的 v1.0.0 文件额外携带代码许可和艺术授权链接。只有固定发行版适合作为 `restore` 的输入。自行修改的版本请另存，不要冒充原作。

这条路径复用发行版的影片、图版和音频。若要从几何、镜头和乐谱重新拍摄全部 2,304 帧，另看[制作手册](../制作手册.md)。完整重渲染需要 Blender、编译器和大量磁盘空间。拍摄底片、个人特别版装配、原始日志和旧制作压缩包没有纳入发布。

### 换七个字，重剪首发短片

还原素材后，安装带 libx264 和 AAC 编码器的 FFmpeg。系统需要能显示所选文字的字体。可用 `FFMPEG` 指定可执行文件。

```sh
npm run trailer -- "你看海上有座城"
```

打开 `output/Seven-Seconds.mp4`。七个非空白字，七个镜头。文字决定每个音和下方字幕。镜头顺序固定，按音符时间剪接，最后留出尾音。更改 [open/trailer.mjs](../open/trailer.mjs) 里的 `starts` 可换取景，索引从 0 开始。结果沿用[原作内容授权](../ARTWORK.md)。

## 04　验证自己的改动

| 命令 | 检查内容 |
| --- | --- |
| `npm test` | 重建三个入口，检查两套齿轮、铁轨、六种关卡顺序、乐谱、图片读回、发条信和静态发布文件 |
| `npm run test:clearance -- --compare` | 在临时目录重建两套几何和逐帧姿态，先复现碰撞，再检查修正后的六组场景 |
| `npm run test:browser` | 桌面本机 HTTP 与断网触屏，漫游、发条信和七秒船票往返，普通版的影视与珍藏入口 |
| `npm run test:journey` | 桌面、触屏、无 WebGL 三次完整航程。每次导出两张 PNG 与一份 WAV |
| `npm run test:edition` | 另需第 03 步。核对完整版原片起播、七章翻页、五份藏品的内容摘要 |
| `npm run check` | 依次运行 `npm test`、`test:browser` 和 `test:journey` |

首发在 macOS、Node 24.20.0、npm 11.19.0 与本机 Google Chrome 下完成上述本地验证。浏览器自动化使用独立环境。图像、下载样品和检查记录留在被忽略的目录。`npm run test:imprint` 是历史特别版装配检查，要求独立的私有工程，不属于公开版验收。

如要复查 [GitHub Release](https://github.com/odinzx/whale-ferry/releases/tag/v1.0.0) 的文件，把需要的附件和 `SHA256SUMS.txt` 放在一起。macOS 可执行 `shasum -a 256 Whale-Ferry.html` 与清单比对。若下载了清单内所有文件，可执行 `shasum -a 256 -c SHA256SUMS.txt`。GitHub 自动生成的源码压缩包不在附件清单内。

## 05　常见问题

- **打开只有一段文字或空白**　先将 HTML 完整保存到本机，再用允许 JavaScript 的浏览器打开。聊天工具的文件预览可能不执行脚本。
- **没有 WebGL**　主航程有静帧回退。手册中的实时片场和部分三维视图仍需图形支持。制片依赖浏览器编码器，USDZ 的运动和 AR 展示依赖查看器。
- **读票失败**　用「给世界七秒」导出的完整图片，尽量保留原尺寸。主作品「这一夜」里的日期票和纸上回信使用另一套孔位。
- **测试提示页面未更新**　修改船票代码后先运行 `npm run pages`。不要直接修改构建出来的长行。
- **下一步**　补齐 iOS Safari、安卓微信与低内存设备的真实测试，记录离线打开、保存到相册和返回页面后的状态。欢迎[提交设备反馈](https://github.com/odinzx/whale-ferry/issues/new?template=bug.yml)。

[文字与配图授权 / Credits and terms](../ARTWORK.md)
