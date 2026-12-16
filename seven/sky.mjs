import {random,star} from '../app/instruments/brass.mjs';
import {offset,beat,count,duration} from './score.mjs';

const {sin,cos,exp,PI} = Math;
const tau=PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
/* The route is in coordinates of the original poster. The lantern, the
 * ship's clock and the far edge of the moon remain registered as it scales. */
const arc=[
  [444,790],[514,720],[618,684],[725,697],[828,728],[943,757],[1067,743],
  [1194,698],[1307,632],[1392,527],[1428,408],[1386,308],[1266,219],[1040,165],[806,190]
];
export function night(canvas, getState) {
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,last=-100,scale=1;
  const rng=random(6307);
  const dust=Array.from({length:145},()=>[rng()*1600,rng()*750,rng()**3*1.87+.31,rng()*tau,rng()*.78+.3]);
  const sparks=Array.from({length:38},()=>[rng(),rng()*2-1,rng()*2-1,rng()+.35]);
  const shine=(u,v,r,alpha,color='255,208,110')=>{
    if(alpha<.002||r<=0)return;
    const gradient=ctx.createRadialGradient(u,v,0,u,v,r);
    gradient.addColorStop(0,'rgba('+color+','+alpha+')');
    gradient.addColorStop(.2,'rgba('+color+','+alpha*.46+')');
    gradient.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=gradient;ctx.fillRect(u-r,v-r,r*2,r*2);
  };
  const sparkle=(u,v,r,opacity=1)=>{
    ctx.globalAlpha=clamp(opacity);
    star(ctx,u,v,r,'#ffeac0',0,4,.19);
    ctx.globalAlpha=1;
  };
  function draw(ms){
    if(document.hidden)return;
    const { elapsed, keys, captions }=getState();
    const playing=elapsed>=0;
    if(!calm.matches||playing)frame=requestAnimationFrame(draw);
    if(!calm.matches && ms-last<(playing?16:36))return;
    last=ms;
    const t=calm.matches?0:ms*.001;
    ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,1600,1000);
    ctx.globalCompositeOperation='lighter';
    for(const [x,y,r,phase,v] of dust) {
      const light=.55+.45*sin(.8*t*v+phase);
      sparkle(x,y,r*(light+1),.18+.6*light);
    }
    shine(1255,244,283,.065+sin(t*.6)*.025);
    shine(444,790,57,.4+.12*cos(t*3));
    shine(807,188,74,.21+.053*sin(2*t));
    for(let i=0;i<30;i++){
      const y=810+6*i,x=442+Math.sin(t*1.8+i*1.789)*24;
      ctx.fillStyle='rgba(253,176,79,'+(.14*(1-i/31)*(.5+.5*Math.cos(3*t+i)))+')';
      ctx.fillRect(x-7,y,13+40*(i/30),1.8);
    }
    if(playing){
      const steps=(elapsed-offset)/beat;
      const residual=clamp((duration-elapsed)/1.5);
      const positions=arc.map(([u,v],i)=>[u,v+(i?(5-keys[i-1])*6.1:0)]);
      ctx.lineCap='round';
      for(let i=0;i<count;i++){
        const at=clamp(steps-i+1),[x,y]=positions[i],[u,v]=positions[i+1];
        if(at<=0)continue;
        const a=x+(u-x)*at,b=y+(v-y)*at;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=1.5;
        ctx.strokeStyle='rgba(249,211,142,'+.62*residual+')';ctx.stroke();
        const dt=elapsed-(offset+i*beat);
        if(dt<0){shine(a,b,35,.49);sparkle(a,b,8);continue}
        if(!keys[i])continue;
        const power=exp(-2.8*dt)*residual;
        shine(u,v,55+38*power,power*.57+.19*residual);
        sparkle(u,v,7+power*16,.93*residual);
        if(!calm.matches&&dt<1.36&&captions?.[i]){
          // The type lifts away. A rest leaves an empty stretch of sky.
          ctx.save();
          ctx.globalCompositeOperation='source-over';
          ctx.font='600 '+Math.min(52,Math.max(29,29500/canvas.clientWidth))+'px "Songti SC",STSong,serif';
          ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.globalAlpha=clamp((1.32-dt)*1.22)*clamp(dt*9);
          ctx.shadowColor='#07162c';ctx.shadowBlur=6*scale;
          ctx.fillStyle='#fff7db';
          const row=v-39-52*Math.sqrt(dt);
          ctx.fillText(captions[i],u,row,78);
          ctx.restore();
        }
        if(!calm.matches&&dt<1.4)for(const [q,dx,dy,r] of sparks){
          const a=(1-exp(-2.4*dt))*q*85;
          sparkle(u+dx*a,v+dy*a+dt*dt*9,2.7*r,clamp(1-dt/1.4)*residual);
        }
      }
      const dawn=clamp((elapsed-4.36)/1.68)*clamp((7-elapsed)/.88);
      shine(1020,773,765,dawn*.47,'252,137,88');
      shine(1261,212,450,dawn*.4);
    }
  }
  function redraw() {
    cancelAnimationFrame(frame);last=-100;
    const w=canvas.getBoundingClientRect().width;
    scale=Math.max(.25, Math.min(1.5, Math.ceil(w*Math.min(devicePixelRatio||1,2)/8)/200));
    canvas.width=Math.round(1600*scale);canvas.height=Math.round(1000*scale);
    draw(performance.now());
  }
  document.addEventListener('visibilitychange',redraw);
  calm.addEventListener?.('change',redraw);
  new ResizeObserver(redraw).observe(canvas);
  redraw();
  return redraw;
}
