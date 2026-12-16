'use strict';
// The light build has no implicit network requests. The archival build and
// all-in-one edition keep their own media paths and byte-for-byte signatures.
const {root,notice} = require('./notice.cjs');
const site = 'https://odinzx.github.io/whale-ferry-pages/';
const links = {source: root};
for (const name of ['Whale.usdz', 'Whale-Poster.jpg', 'Whale-Wallpaper.jpg', 'Whale-Book.html', 'Whale-Film.mp4']) {
  links[name] = site + name;
}

function jacket(html) {
  function replace(before, after) {
    if (!html.includes(before)) throw new Error('Missing shelf element ' + before);
    html = html.replaceAll(before, () => after);
  }
  replace('</head>', notice + `
<style>
  #lostfilm .screen-online{display:block;color:var(--lamp);margin:0 auto 1em;
    font:600 1.1em var(--song);padding:.5em;letter-spacing:.12em}
  #lostfilm .screen-online:hover{text-decoration:underline;text-underline-offset:5px}
  @media(max-height:490px){#lostfilm>i,#lostfilm h2{display:none}#lostfilm{padding-top:2em}}
</style></head>`);
  replace('片场和源码', '源码');
  replace('<span>片场与源码</span><small>ZIP</small>', '<span>造鲸源码</span><small>GitHub</small>');
  replace('请把藏品文件和 Whale.html 放在同一文件夹。', '原件与源码需联网打开。夜航和写信可离线使用。');
  replace('href="Whale.usdz" download', 'href="' + links['Whale.usdz'] + '" rel="noopener noreferrer" target="_blank"');
  replace('rel="noopener" href="Whale-Book.html"', 'rel="noopener noreferrer" href="' + links['Whale-Book.html'] + '"');
  replace('翻开造鲸手册', '在线翻开造鲸手册');
  replace('请把胶片放回放映机', '鲸渡 · 九十六秒的清晨');
  replace('电影文件 <bdi>Whale-Film.mp4</bdi> 和这本航海簿放在同一文件夹里，就能直接放映。也可以从本机选取这部电影。</p>',
    '正片约 60 MB。可以在线打开，也可以选择保存在这台设备上的原片。</p>' +
    '<a class="screen-online" target="_blank" rel="noopener noreferrer" href="' + links['Whale-Film.mp4'] + '">在线放映　↗</a>');
  replace('选取影片', '选取本地影片');
  return html;
}
module.exports = { jacket, links };
