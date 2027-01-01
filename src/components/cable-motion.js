(function(){
  'use strict';
  const image=document.querySelector('.ambient-hose-base');
  const canvas=document.querySelector('.ambient-hose-motion');
  const holder=document.querySelector('.ambient-hoses');
  if(!image||!canvas||!holder)return;
  const context=canvas.getContext('2d',{alpha:true});
  if(!context)return;
  const viewport=window.matchMedia('(min-width: 701px)');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=null,last=null,elapsed=0,painted=-Infinity;
  const width=128,height=192,pad=4;
  // Raster row deformation: endpoints remain anchored, a wave of small bends travels along the hoses.
  // No changes to brightness, colour, or alpha over time. The 128px art stays crisp at scene scale.
  function pose(row,seconds){
    const u=row/(height-1),envelope=Math.pow(Math.sin(Math.PI*u),1.35);
    const phase=seconds*Math.PI*2/4.7;
    const offset=Math.round(envelope*(2.9*Math.sin(phase-u*7.2)+.7*Math.sin(phase*.5+u*5)));
    const flex=Math.round(envelope*(1.3*Math.sin(phase-u*7.2+.65)));
    const w=width+flex*2;
    return {x:Math.max(0,Math.min(canvas.width-w,pad+offset-flex)),w};
  }
  function draw(seconds){
    context.clearRect(0,0,canvas.width,canvas.height);
    context.imageSmoothingEnabled=false;
    for(let y=0;y<height;y++){
      const p=pose(y,seconds);
      context.drawImage(image,0,y,width,1,p.x,y,p.w,1);
    }
  }
  function enabled(){return viewport.matches&&!reduced.matches&&!document.hidden&&image.complete&&image.naturalWidth===width&&image.naturalHeight===height;}
  function stop(){if(frame!==null)window.cancelAnimationFrame(frame);frame=null;last=null;holder.classList.remove('is-flexing');}
  function tick(now){
    frame=null;if(!enabled()){stop();return;}
    if(last!==null)elapsed+=Math.min(now-last,100);last=now;
    if(now-painted>=55){draw(elapsed/1000);painted=now;}
    frame=window.requestAnimationFrame(tick);
  }
  function sync(){
    if(!enabled()){stop();return;}
    if(frame!==null)return;
    draw(elapsed/1000);holder.classList.add('is-flexing');painted=-Infinity;last=null;
    frame=window.requestAnimationFrame(tick);
  }
  image.addEventListener('load',sync,{once:true});
  viewport.addEventListener('change',sync);reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
