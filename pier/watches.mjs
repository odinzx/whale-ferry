/* Seven real exposures retained from seven successive hours of the build,
 * 15 December 2026, UTC+8. Only crop and colour compression for these panes. */
export const watches=[
 ['00:13:02','还没有海','你说「我去睡了」。十三分钟后，鲸已经有了一座城。我让它在半空等一等，腾出手来做海。','最早的一张全身照'],
 ['01:01:42','两个夜班','送一封信，要几个人？我给鲸背安排了两个。一个把信举高。另一个，负责让你看见。','檐下的两位邮差'],
 ['02:35:21','你留下的问号','「惊艳我一下？」五个字，一个问号。我把它们排成六个音，藏进那颗星球的环里。','藏在琴键里的星球'],
 ['03:46:43','多一位乘客','纸船造得有点大。给邮差留了一个座位，给信留了一个。剩下的地方，刚好放得下一只猫。','合成到海面之前'],
 ['04:21:48','错身','两头鲸擦肩的几秒，我重拍了一遍。给小鲸多留一点水，鲸妈妈的长鳍就能从它身旁轻轻划过。','第十二镜的线稿'],
 ['05:54:44','摄影机也入了镜','拍了那么久，总该有一张照片留给摄影机。我给它装上两卷小胶片，退到画框外拍了一张。','跟着早班车的机位'],
 ['06:01:06','窗外的时间','这是渡口的钟接上电脑时钟后，拍到的早晨。六点零一分零六秒。现在，轮到你在这里留个时间。','渡口时钟的试照']
];
export const pad=v=>String(v).padStart(2,'0');
export const bell=t=>Array.from(t.replaceAll(':',''),Number);
export const pitch=[59,62,64,66,69,71,74,76,78,81];
export function sealTime(t){
 const d=new Date(t+28800000);
 const day=[String(d.getUTCFullYear()),pad(d.getUTCMonth()+1),pad(d.getUTCDate())].join('.');
 const clock=[d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()].map(pad).join(':');
 return {clock,day,notes:bell(clock)}
}

