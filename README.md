# 鲸渡 · 夜航邮局第 063 号

子夜前七秒，一头鲸把睡着的城运到明天。此仓库维护《鲸渡》的交互、声音、发条信、七章造鲸手册和首发分享版。后续的两代寄信人特别版，由空间站仓库在首发分享版之上装配。

**已可使用**　离线航行、三件机关、鲸背漫游、演奏、截图、发条信和浏览器内导出。首发分享版含 96 秒影片、手册和藏品，可以单独传送。作品中的原话、信纸、邮编和六音谜面按交付版保留。

**实验功能**　浏览器内制片受设备编解码能力限制。立体物件的查看或 AR 摆放需要支持 USDZ 的系统。写信和制图在本地完成，没有消息投递服务。

## 启动

使用 Node.js 22.13 或以上版本和 npm。已验证 Node.js 24.20.0、npm 11.19.0。安装依赖需要可用的 npm 缓存或网络。运行网页本身不依赖网络。

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm start
```

打开 [本机渡口](http://127.0.0.1:4173/) 或 [发条信样例](http://127.0.0.1:4173/Letter.html)。也可直接打开对应文件。端口可通过 `PORT=4174 npm start` 更改，服务仅监听本机。Ctrl+C 停止。

| 文件 | 状态和所需材料 |
| --- | --- |
| `output/Whale.html` | 原版互动主程序。夜航等可直接用，原片与藏品按同名相对路径读取 |
| `output/Letter.html` | 可独立使用的发条信样例，由原作附带的打包脚本生成 |
| `private/build/Whale-Book.html` | 完整造鲸手册，七章可离线翻阅。手动为正片换混音需要原片 |
| `private/build/Whale-Share.html` | 185,389,279 字节的原版单文件，含影片、手册、海报、壁纸和八音匣 |

`Whale.html` 完整使用时，同目录还需要 `Whale-Film.mp4`、`Whale.usdz`、`Whale-Poster.jpg`、`Whale-Wallpaper.jpg`、`Whale-Book.html` 和 `Whale-Workshop.zip`。最后一项是制作工程。公开环境不能照搬这个目录。需要单文件时选用 `Whale-Share.html`，不用配套发布工程。

## 重建分享版与造鲸手册

工程外的素材目录保存 115 项附件。拿到现成的 `本机素材/whale-ferry` 时，只需在此仓库运行下列命令。它会先校验素材摘要，再打包。不会读取旧 HTML，也不会覆盖原交付。

```sh
npm run share -- "../本机素材/whale-ferry"
```

只有在另行迁移原始交付时，才需要先拆分素材。将示例参数指向含 `发给朋友/鲸渡.html` 和 `Whale-Book.html` 的原始 `outputs` 目录。拆分程序校验原文件，仅提取数据，不会执行输入页面。目标目录须在仓库之外。

```sh
npm run split -- "../../outputs" "../本机素材/whale-ferry"
```

所有导出文件、放映拷贝、制作日志及测试照片均不入库。`forge/negative.bin` 是主程序制作可换乐谱八音匣所需的二进制模板，也是还原原版主程序的必要输入，故随源码保留。

## 寄信人的金底朱印

[打开合写版](https://odinzx.github.io/whale-ferry-pages/)。渡口下方点寄信人可拆信，信里的第二封信通向[合一空间站](https://odinzx.github.io/oneness/)。

《鲸渡》题字旁的月渡印属于原画。寄信人用的金底朱印、信末署名和名片在 `oneness-station` 的 `aria/hexie` 分支统一装配，避免首发分享版带入个人联系信息。在两个仓库并排存放、首发分享版与两代特别版已装配的情况下，运行以下命令可以核对版本、印章和入口。

```sh
npm run test:imprint
```

如需从其他位置读取配套工程，用 `npm run test:imprint -- <配套工程目录>`。测试仅在本地读取，不会导出联系信息。

## 依赖与测试

- 网页打包用 esbuild、Three.js。绘图和验证用 @napi-rs/canvas、sharp、Playwright，版本见 `package-lock.json`。浏览器验证调用本机 Google Chrome，无须登录。
- 网页开发不需要 Blender 或 FFmpeg。重拍电影、再造模型和音轨时才需要相应的 Blender、C++、Python、FFmpeg 等工具，详见[制作手册](制作手册.md)。Three.js 许可见 [NOTICE.txt](NOTICE.txt)。
- `app/` 和 `engine/` 是交互与几何，`pier/` 是渡口，`parcel/` 是信件。`manual/`、`share/` 负责出版装配，`film/`、`forge/`、`art/`、`tide/` 与 `music/` 保留制作源。

```sh
npm test
npm run test:browser
npm run test:journey
```

**已验证结果**　主程序、造鲸手册和首发单文件与交付物逐字节相同。齿轮相位、铁轨、星环、日光盘和四组音频测试通过。Chrome 在桌面、模拟触屏和无 WebGL 回退模式中均完成整次航行，每条路径均导出明信片、照片和 WAV，未记录外网请求或脚本异常。另验了发条信播放与暂停。

## 已知问题与下一步

首次传送大文件时，聊天软件的静态预览可能不执行脚本。请在支持 JavaScript 的浏览器中打开。模拟触屏不代表真实手机已验收。下一步优先验证 iOS Safari、安卓微信中的大文件打开、相册保存和低内存恢复。当前没有自动发布任务。
