const signs={
 watch:"M2 13a10 10 0 0 0 20 0 10 10 0 1 0-20 0Zm10-5v5l4 2M10 1h4",
 film:'M3 4h18v16H3zM3 8h18M3 16h18M7.5 4v4m4.5-4v4m4.5-4v4m-9 8v4m4.5-4v4m4.5-4v4M10.5 10v4l3-2z',
 left:'M21 12H3m7-7-7 7 7 7',
 right:'M2 12h19m-7-7 7 7-7 7',
 down:'M5 9l7 7 7-7',
 x:'M5 5l14 14M5 19 19 5',
 music:'M3 10v4m4.5-8v12M12 3v18m4.5-14v10M21 9v6',
 mute:'M3 10v4m4.5-6v8M12 5v14m4-9 5 5m-5 0 5-5',
 book:'M12 6.3C9.9 4 6.3 3.4 2 4.4v14.1q6-1.7 10 1.8 4-3.5 10-1.8V4.4c-4.3-1-7.9-.4-10 1.9Zm0 .4v13M6 8.4l2 .2M6 12l2 .2m8-3.6 2-.2M16 12.2l2-.2',
 full:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',
 collapse:'M3 9h6V3M21 9h-6V3M3 15h6v6M21 15h-6v6',
 rail:'M6 16a2 2 0 0 1-2-2V6c0-2 1-3 3-3h10q3 0 3 3v8a2 2 0 0 1-2 2ZM5 6.5h14m-7 0v4M5 11h14M8 14h.5M16 14h-.5M8 16l-4 5M16 16l4 5M6 19h12',
 song:'M9 17V6l11-3v12M9 9l11-3M9 17a3.3 2.6-20 1 1-6.2 2A3.3 2.6-20 1 1 9 17Zm11-2a3.3 2.6-20 1 1-6.2 2 3.3 2.6-20 1 1 6.2-2Z',
 sun:'M16.7 12A4.7 4.7 0 1 1 7.3 12a4.7 4.7 0 0 1 9.4 0ZM12 1v3.4M12 19.6V23M1 12h3.4M19.6 12H23M4.22 4.22l2.4 2.4m10.76 10.76 2.4 2.4M4.22 19.78l2.4-2.4M17.38 6.62l2.4-2.4',
 moon:'M10 2.5A9.6 9.6 0 1 0 21.5 14 8.55 8.55 0 0 1 10 2.5ZM17.5 2v6.8m-3.4-3.4h6.8',
 compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16.5 7.5l-6.2 2.8-2.8 6.2 6.2-2.8ZM12 1v4m0 14v4M1 12h4m14 0h4',
 view:'M2 9V4h6M16 4h6v5M2 15v5h6m8 0h6v-5M5.5 12Q12 3.1 18.5 12 12 20.9 5.5 12Zm8.3 0a1.8 1.8 0 1 0-3.6 0 1.8 1.8 0 1 0 3.6 0Z',
 undo:'M3.5 5v6h6M4 10A8 8 0 1 1 6 18.2',
 hint:'M8.75 16v-1.52c0-1.4-3.08-3-3.08-6.23A6.24 6.24 0 0 1 12 2a6.24 6.24 0 0 1 6.33 6.25c0 3.23-3.08 4.83-3.08 6.23V16M9 18h6m-5 3h4M12 15V9m-2-.5 2 2 2-2',
 hand:'M3 15c4 0 4-3 8-3 2.5 0 3 .5 3.5 2.7l-4.5.9m4.5-.9 5.5-2.4c2-.5 3 .7 1.4 2.4l-6 4.3a6 6 0 0 1-4 1L3 18.6ZM12 1v8.2M8 5h8M3 7v4m-2-2h4m15-5v4m-2-2h4',
 record:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 pause:'M6.5 4h3v16h-3zM15 4h3v16h-3z',play:'M7 3v18l13-9Z',stop:'M5 5h14v14H5Z',
 save:'M12 2v14m-6-6 6 6 6-6M3 15v6h18v-6',
 skip:'M5 5l8 7-8 7m8-14 8 7-8 7',
 pen:'M4 15 17 2l5 5L9 20l-7 2Zm10-10 5 5M4 15l5 5M15 21h7',
 mail:'M2 5h20v14H2ZM2 6l10 7 10-7M2 18l7-7m6 0 7 7',
 orbit:'M17.7 10.2a6 6 0 0 1-9.3 6.56M6.4 13.4a6 6 0 0 1 9.5-6.2m3-1.4c4.4-.72 4.04 2.49 1.1 5.12-3.5 3.2-11.86 7.97-16.46 7.51-3.97-.4-1.54-4.63 1.16-6.73m13.87-5.82 1.1-2.28m-1.1 2.28 2.09.97',
 explode:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 camera:'M2 7h5l2-3h6l2 3h5v13H2Zm14.5 6a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0Zm2.1-3.2h.2',
 flip:'M3 10C4 4 13 1 20 7l1-4m-1 4-5-.1M21 14c-1 6-10 9-17 3l-1 4m1-4 5 .1',
 star:'M12 2Q11.2 11.2 2 12q9.2.8 10 10 .8-9.2 10-10Q12.8 11.2 12 2Z'
};
export function glyph(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.56" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true"><path d="'+(signs[name]||signs.star)+'"/></svg>'}
export function emboss(){
 const mark='<svg viewBox="0 0 78 52" fill="none" stroke="currentColor" stroke-width="1.44" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 26a21 21 0 1 1 40 1M11 33l4.1-1 5.4.2 7.5 1.5 5-.6 6.9-.5 7.4.7L54 33M4 40q7-4 16.7-1.2c5.3 1.3 8.2.9 13.2-1.1 4.8-1.9 9.5-1 13.4.6 6.7 2.7 15.6-2.7 20-.4M18 45c6 0 9.1-3.7 15.7-1.9s11.3 2 15.3.4"/><path fill="currentColor" stroke="none" d="M1 29.4C8 17 23 18 34 22.9c8.6 3.9 15 4 24.9-4.1C52.6 16 51.8 11 52 8c5.7.4 9.4 3.7 10.3 7.9C65 9.8 68.2 7.5 76.7 8.5c-2 8.3-9 9.7-13.6 10.2-7.2 9.3-17.8 13.8-25.8 12.2L22.6 29.5c-4.9-.5-8 .8-12.2 1.1C7 31 4.2 30.2 1 29.4Zm11-3.1a1.27 1.27 0 1 0 .01-.01" fill-rule="evenodd"/><path stroke-width="1.78" d="M32.6 6v10m-5-5h10M24 11v4m-2-2h4m14-3v4m-2-2h4"/></svg>';
 document.getElementById('emblem').innerHTML=mark;
 for(let i of document.querySelectorAll('i[data-i]'))i.innerHTML=glyph(i.dataset.i)
}
