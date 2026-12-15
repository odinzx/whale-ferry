{
 const b=document.createElement('button');
 b.type='button';b.className='link';b.id='return-to-ferry';b.setAttribute('aria-label','合上手册并返回');
 b.innerHTML='<svg aria-hidden="true"><use href="#i-prev"/></svg><span>返回</span>';
 const onExit=()=>parent.postMessage('whale-book-exit','*');
 b.onclick=onExit;
 document.querySelector('header.mast').prepend(b);
 const c=document.createElement('style');
 c.textContent='#return-to-ferry{color:var(--reddeep);font-weight:600;gap:.4em}#return-to-ferry:after{content:"";border-right:1px solid var(--rule);height:1.15em;margin-left:.92em}#return-to-ferry:focus-visible{outline-offset:-2px} @media(max-width:615px){#return-to-ferry{margin-right:.73em}#return-to-ferry:after{margin-left:.36em}#first{font-size:17px;letter-spacing:.09em}#first img{width:2.19em}.mast #chapters{margin-right:.73em}} @media(max-width:400px){#first img{display:none}#return-to-ferry{margin-right:.63em}.mast #chapters{margin-right:.2em}.mast #wide:after{display:none}}';
 document.head.append(c);
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented&&!e.isComposing&&!document.fullscreenElement&&!document.querySelector('dialog[open]')&&!e.target.closest('input,select,textarea,[contenteditable]')){e.preventDefault();onExit()}
 });
}
