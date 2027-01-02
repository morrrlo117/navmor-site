import {W,H,config as C} from './scene-config.js?v=10';
import {planeTransform,insidePolygon,fanPoint} from './projection.js?v=10';
const $=s=>document.querySelector(s), canvas=$('#world'),ctx=canvas.getContext('2d',{alpha:false}), scene=$('#scene');
const D=2*Math.PI,BLADES=C.fan.bladeCount, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t, ease=x=>x*x*(3-2*x);
const pMix=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const fixed=(seed)=>{let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)};
const rnd=fixed(307);
const assetUrl=src=>new URL(src,import.meta.url).href;
const img=src=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=assetUrl(src)});
function poly(g,p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
function quadPoint(q,u,v){return pMix(pMix(q[0],q[1],u),pMix(q[3],q[2],u),v)}
function qRect(q,u0,v0,u1,v1){return [quadPoint(q,u0,v0),quadPoint(q,u1,v0),quadPoint(q,u1,v1),quadPoint(q,u0,v1)]}
function triangle(g,src,s,d){const [a,b,c]=s, [A,B,E]=d;const det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(det)<.001)return;
 const x=(B[0]-A[0])*(c[1]-a[1])-(E[0]-A[0])*(b[1]-a[1]), y=(B[1]-A[1])*(c[1]-a[1])-(E[1]-A[1])*(b[1]-a[1]);
 const z=(E[0]-A[0])*(b[0]-a[0])-(B[0]-A[0])*(c[0]-a[0]), w=(E[1]-A[1])*(b[0]-a[0])-(B[1]-A[1])*(c[0]-a[0]);
 g.save();poly(g,d);g.clip();g.transform(x/det,y/det,z/det,w/det,A[0]-(x*a[0]+z*a[1])/det,A[1]-(y*a[0]+w*a[1])/det);g.drawImage(src,0,0);g.restore();
}
function mapQuad(g,src,from,to){triangle(g,src,[from[0],from[1],from[2]],[to[0],to[1],to[2]]);triangle(g,src,[from[0],from[2],from[3]],[to[0],to[2],to[3]])}
const rect=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
function drawQuad(g,src,to){mapQuad(g,src,rect(src.width,src.height),to)}
function make(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function glow(g,x,y,r,color,alpha=1){g.save();g.globalAlpha*=alpha;const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function lamp(g,t,lab){
 const [x,y]=C.lab.lamp;let flicker=.86+.11*Math.sin(t*2.7);const phase=t%11.8;
 if(phase>8.6&&phase<9.5)flicker=.15+.75*Math.abs(Math.sin(t*37));
 // The fixture is a self-emissive foreground layer; first restore it from the exact
 // approved artwork AFTER the rotating shade and atmosphere. Shadow cannot hit its bulb.
 g.save();clip(g,C.lab.lampFixture);g.imageSmoothingEnabled=false;g.drawImage(assets.art,0,0,W,H);
 if(flicker<.45){g.fillStyle='rgba(12,9,5,.65)';g.globalAlpha=1-flicker;g.fillRect(1148,215,132,74);}g.restore();
 glow(g,x,y,98,'rgba(239,155,66,.22)',flicker);
 if(lab>.01)glow(g,1234,495,120,'rgba(89,149,100,.18)',lab);
 if(qaEnabled)scene.dataset.lampFlicker=flicker.toFixed(3);
}
const assets={};
scene.dataset.loading='true';
const qa=new URLSearchParams(location.search), qaEnabled=qa.get('qa')==='1';
const state={active:null,previewTouch:null,paused:matchMedia('(prefers-reduced-motion: reduce)').matches||(qaEnabled&&qa.get('freeze')==='1'),t:qaEnabled?clamp(Number(qa.get('t'))||0,0,600):0,door:0,charge:0,loreBoost:0,radio:0,galleryBoost:0,galleryShown:0,phase:0,frames:0,eyeReveal:false};
const act=id=>{state.active=id;document.querySelectorAll('[data-node]').forEach(a=>a.classList.toggle('active',a.dataset.node===id));};
document.querySelectorAll('[data-node]').forEach(a=>{let id=a.dataset.node;if(a.classList.contains('node')){const [x,y,w,h]=C[id].hit;Object.assign(a.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});a.addEventListener('click',e=>{if(id!=='gallery'&&matchMedia('(pointer:coarse)').matches&&state.previewTouch!==id){e.preventDefault();state.previewTouch=id;act(id)}})}
 a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')act(id)});a.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&state.active===id)act(null)});a.addEventListener('focus',()=>act(id));a.addEventListener('blur',()=>{if(state.active===id)act(null)});
});
const galleryDialog=$('#gallery'),galleryImage=$('#gallery-image'),galleryCaption=$('#gallery-caption'),galleryCount=$('#gallery-count'),galleryThumbs=$('#gallery-thumbs');
const galleryFrames=[
 {src:'assets/gallery/frame-1.webp',caption:'Пустошь'},
 {src:'assets/gallery/frame-2.webp',caption:'Заброшенный узел'},
 {src:'assets/gallery/frame-3.webp',caption:'Создание Сети'},
 {src:'assets/gallery/frame-4.webp',caption:'Герой в броне'}
];
let galleryIndex=0,returnFocus=null;
function setGallery(index){
 galleryIndex=(index+galleryFrames.length)%galleryFrames.length;
 const f=galleryFrames[galleryIndex];galleryImage.src=assetUrl(f.src);galleryImage.alt=f.caption;galleryCaption.textContent=f.caption;
 galleryCount.textContent=String(galleryIndex+1).padStart(2,'0')+' / '+String(galleryFrames.length).padStart(2,'0');
 galleryThumbs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===galleryIndex)));
}
galleryFrames.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',f.caption);const im=document.createElement('img');im.src=assetUrl(f.src);im.alt='';b.append(im);b.addEventListener('click',()=>setGallery(i));galleryThumbs.append(b)});
function openGallery(e){returnFocus=e.currentTarget;setGallery(state.galleryShown);act(null);galleryDialog.showModal();$('#gallery-close').focus()}
document.querySelectorAll('[data-node="gallery"]').forEach(b=>b.addEventListener('click',openGallery));
$('#gallery-close').addEventListener('click',()=>galleryDialog.close());$('#gallery-prev').addEventListener('click',()=>setGallery(galleryIndex-1));$('#gallery-next').addEventListener('click',()=>setGallery(galleryIndex+1));
galleryDialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();setGallery(galleryIndex-1)}if(e.key==='ArrowRight'){e.preventDefault();setGallery(galleryIndex+1)}});
galleryDialog.addEventListener('close',()=>{if(returnFocus)returnFocus.focus();returnFocus=null;act(null)});
galleryDialog.addEventListener('click',e=>{if(e.target===galleryDialog){const r=galleryDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)galleryDialog.close()}});
const mot=$('#motion');function updatePause(){mot.textContent=state.paused?'Продолжить анимацию':'Пауза анимации';mot.setAttribute('aria-pressed',String(state.paused))}
mot.addEventListener('click',()=>{state.paused=!state.paused;updatePause()});updatePause();
const screen=make(256,224), sg=screen.getContext('2d');const scope=make(144,80), og=scope.getContext('2d');const gauge=make(150,44), gg=gauge.getContext('2d');
const shadows=make(836,471), sh=shadows.getContext('2d');
const puddleLayers=C.puddles.map(p=>{
 const xs=p.poly.map(p=>p[0]),ys=p.poly.map(p=>p[1]),x=Math.floor(Math.min(...xs)),y=Math.floor(Math.min(...ys)),w=Math.ceil(Math.max(...xs))-x,h=Math.ceil(Math.max(...ys))-y;
 return {...p,x,y,w,h,buffer:make(w,h),particles:Array.from({length:5},()=>({u:rnd(),v:rnd(),phase:rnd()*D}))};
});
const rotorDisc=make(256,256), rd=rotorDisc.getContext('2d'), rotorDepth=make(256,256), rz=rotorDepth.getContext('2d');
const fogBuffer=make(200,76), fg=fogBuffer.getContext('2d'), fogImage=fg.createImageData(200,76);
const fogHash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
const smooth=x=>x*x*(3-2*x);
function noise(x,y){const X=Math.floor(x),Y=Math.floor(y),u=smooth(x-X),v=smooth(y-Y);return mix(mix(fogHash(X,Y),fogHash(X+1,Y),u),mix(fogHash(X,Y+1),fogHash(X+1,Y+1),u),v)}
let lastFog=-100;
const doorPlane=planeTransform(C.lab.quad);let doorRaster;

const dripAnchors=[[379,85],[462,191],[514,155],[565,116],[619,220],[668,168],[714,210],[759,142],[802,226],[852,159],[893,219],[941,170],[987,213],[1034,168],[1088,208],[1120,127],[1392,131],[1468,189],[1520,260],[311,362],[421,294],[1095,330],[1433,351],[477,420]];
const droplets=dripAnchors.map(([x,y],i)=>({x,y,phase:rnd()*9,period:3.4+rnd()*5.8,speed:30+rnd()*45,fall:Math.min(810-y,190+rnd()*330),w:.6+rnd()*.65}));
function clip(g,q){poly(g,q);g.clip()}
function projectedShadow(g,surface,center,extent,phase,opacity){
  // The same angular position as the physical rotor is projected onto different room planes.
  g.save();clip(g,surface);g.globalAlpha=opacity;g.fillStyle='#070604';g.filter='blur(4px)';
  for(let i=0;i<BLADES;i++){
    const a=phase+i*D/BLADES-Math.PI/2, tip=angle=>[center[0]+extent[0]*Math.cos(angle),center[1]+extent[1]*Math.sin(angle)];
    const p0=tip(a-.067),p1=tip(a+.067);
    const inner=[center[0]+extent[0]*.05*Math.cos(a),center[1]+extent[1]*.05*Math.sin(a)];
    poly(g,[inner,p0,p1]);g.fill();
  }g.restore();
}
function sweepLongShadow(g,surface,rot){
 // The lamp lies high in the shaft; blade shadows slide diagonally down the masonry
 // in the same angular phase as the visible tip. Gradient perpendicular to the blade
 // shadow makes the entire long band coherent, rather than a tiny fading patch.
 const cycle=((rot/(D/BLADES))%1+1)%1,slope=.69,norm=Math.hypot(slope,1),nx=-slope/norm,ny=1/norm,half=32;
 g.save();clip(g,surface);g.filter='blur(5px)';
 for(let i=-1;i<=1;i++){const y=65+(cycle+i)*330,x=930;
  const grad=g.createLinearGradient(x-nx*half,y-ny*half,x+nx*half,y+ny*half);
  grad.addColorStop(0,'rgba(5,4,3,0)');grad.addColorStop(.24,'rgba(5,4,3,.33)');grad.addColorStop(.76,'rgba(5,4,3,.33)');grad.addColorStop(1,'rgba(5,4,3,0)');
  g.fillStyle=grad;const endX=1490,endY=y+(endX-x)*slope;poly(g,[[x-nx*half,y-ny*half],[x+nx*half,y+ny*half],[endX+nx*half,endY+ny*half],[endX-nx*half,endY-ny*half]]);g.fill();
 }g.restore();
}
function lightAndShadow(g,t,rot){
  // Restore the original rotating floor shadows exactly, keeping only the broad wall bands.
  // No duplicate radial wall or volumetric shafts; emissive lamp remains independent.
  sh.setTransform(.5,0,0,.5,0,0);sh.clearRect(0,0,W,H);
  projectedShadow(sh,C.floor,[835,655],[830,470],rot+.24,.43);
  sweepLongShadow(sh,C.rightWall,rot);
  g.save();g.drawImage(shadows,0,0,W,H);g.restore();
}
function rotor(g,phase){
 // Vast rotor sits far ABOVE the visible aperture. Only the outermost blade fragment
 // can sweep through a narrow, rear-lit sector of the deep shaft. No motor or center.
 const f=C.fan;
 rd.setTransform(1,0,0,1,128,128);rd.clearRect(-128,-128,256,256);rd.imageSmoothingEnabled=false;
 for(let i=0;i<BLADES;i++){rd.save();rd.rotate(phase+i*D/BLADES);
  // A narrow tapered blade, not a wide rotor face. Actual painted metal texture,
  // clipped to the silhouette so the tip casts its own small passing shadow.
  poly(rd,[[-5,-21],[-9,-72],[-11,-122],[8,-124],[12,-80],[6,-26]]);rd.clip();
  rd.drawImage(assets.rotor,76,0,90,120,-16,-124,32,105);rd.restore();
 }rd.setTransform(1,0,0,1,0,0);
 rz.clearRect(0,0,256,256);rz.globalCompositeOperation='source-over';rz.drawImage(rotorDisc,0,0);rz.globalCompositeOperation='source-in';rz.fillStyle='#110e0a';rz.fillRect(0,0,256,256);rz.globalCompositeOperation='source-over';
 g.save();clip(g,f.sector);g.imageSmoothingEnabled=true;g.filter='blur(.5px)';g.globalAlpha=.96;
 for(let row=0;row<256;row+=4){const y0=row/128-1,y1=Math.min(256,row+4)/128-1,ym=(y0+y1)/2;
  const L=fanPoint(-1,ym,f),R=fanPoint(1,ym,f),Y0=fanPoint(0,y0,f)[1],Y1=fanPoint(0,y1,f)[1];
  if(Y1<f.sectorTop||Y0>f.sectorBottom)continue;
  g.drawImage(rotorDepth,0,row,256,Math.min(4,256-row),L[0],Y0,R[0]-L[0],Y1-Y0+.6);
  g.globalAlpha=.13;g.drawImage(rotorDisc,0,row,256,Math.min(4,256-row),L[0],Y0,R[0]-L[0],Y1-Y0+.6);g.globalAlpha=.96;
 }g.restore();
}
function water(g,t){
 // Limit image refraction to six actual pools; the broken concrete, cables and bones
 // never enter the displacement layer. Alpha is feathered towards each pool boundary.
 for(const p of puddleLayers){const b=p.buffer.getContext('2d');b.clearRect(0,0,p.w,p.h);b.save();
   for(let y=0;y<p.h;y+=2){const yy=p.y+y,dx=(p.center[1]>800?2.45:1)*(.81*Math.sin(yy*.20-t*2.4)+.74*Math.sin(yy*.48+t*1.35));const sx=(p.x-3)/W*assets.plate.width,sy=yy/H*assets.plate.height;const sw=(p.w+6)/W*assets.plate.width,sh=2/H*assets.plate.height;b.drawImage(assets.plate,sx,sy,sw,sh,-3+dx,y,p.w+6,2.4)}
   b.globalCompositeOperation='destination-in';b.translate(p.center[0]-p.x,p.center[1]-p.y);b.scale(p.radius[0],p.radius[1]);const a=b.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,'rgba(255,255,255,.92)');a.addColorStop(.63,'rgba(255,255,255,.67)');a.addColorStop(1,'transparent');b.fillStyle=a;b.fillRect(-1,-1,2,2);b.restore();
   g.save();clip(g,p.poly);g.drawImage(p.buffer,p.x,p.y);g.globalCompositeOperation='screen';
   for(const k of p.particles){const x=p.x+p.w*(.18+.64*k.u)+Math.sin(t*.7+k.phase)*2,y=p.y+p.h*(.19+.62*k.v);const a=.08+.15*(.5+.5*Math.sin(t*1.45+k.phase))**3;g.strokeStyle='rgba(194,130,61,'+a+')';g.lineWidth=.55;g.beginPath();g.moveTo(x-3,y);g.quadraticCurveTo(x,y+.8*Math.sin(t+k.phase),x+4,y);g.stroke()}
   if(p.center[1]>800){for(let j=0;j<3;j++){const v=((t*.48+j/3)%1),r=4+v*29,fade=(1-v)*Math.sin(Math.PI*v);g.strokeStyle='rgba(225,172,102,'+(.28*fade)+')';g.lineWidth=.7;g.beginPath();g.ellipse(p.center[0]-5,p.center[1]+1,r,r*.18,0,0,D);g.stroke();}}
   g.restore();
 }
}
function fog(g,t){
 // Advected, continuous fractal density in a low floor layer. The flow grows wider
 // as it approaches the camera, with no rectangular edge or white smoke bubbles.
 if(t-lastFog>.09||lastFog<0){lastFog=t;const d=fogImage.data,w=fogImage.width,h=fogImage.height;
  for(let y=0;y<h;y++){const v=y/(h-1),spread=.16+.72*v;const top=.08+.18*v;
   for(let x=0;x<w;x++){const u=x/(w-1),side=(u-.51)/spread,edge=Math.max(0,1-Math.abs(side))**1.8;
    const band=Math.sin(Math.PI*clamp((v-top)/(1-top)))**1.1;
    const n=.62*noise(u*8+v*1.2-t*.16,v*5-t*.12)+.26*noise(u*18+t*.07,v*10-t*.24)+.12*noise(u*37-t*.11,v*20-t*.30);
    const density=clamp((n-.20)*2.25)*edge*band;const i=(y*w+x)*4;d[i]=159;d[i+1]=155;d[i+2]=137;d[i+3]=Math.round(density*(147+24*Math.sin(t*.15+v*4)));
   }
  }fg.putImageData(fogImage,0,0);
 }
 g.save();clip(g,C.fog.clip);g.globalAlpha=.91;g.imageSmoothingEnabled=true;g.drawImage(fogBuffer,...C.fog.bounds);g.restore();
 g.save();clip(g,[[582,597],[1014,590],[1051,663],[925,811],[590,833],[523,756]]);g.globalAlpha=.31;g.drawImage(fogBuffer,475+Math.sin(t*.14)*24,590,700,245);g.restore();
}
function lore(g,t){
 let n=Math.floor(t/5.8)%6;const active=state.active==='lore';if(active)n=Math.floor(t/3.2)%6;const cycle=t%(active?3.2:5.8);if(qaEnabled)scene.dataset.loreFrame=String(n+1);
 sg.fillStyle='#0c0906';sg.fillRect(0,0,256,224);const sw=assets.lore.width/3,hh=assets.lore.height/2;
 sg.globalAlpha=.91;sg.drawImage(assets.lore,(n%3)*sw,Math.floor(n/3)*hh,sw,hh,68,16,188,198);sg.globalAlpha=1;
 // Restore the original amber diagnostic sidebar and the denser in-world screen composition.
 sg.fillStyle='#1b1108';sg.fillRect(0,0,66,224);
 sg.fillStyle='#b67a38';sg.font='8px monospace';sg.fillText('НАВЬ / 03',4,13);sg.fillText('АРХИВ',4,25);sg.fillText('ОБЪЕКТ '+String(n+1).padStart(2,'0'),4,38);
 for(let i=0;i<11;i++){const y=53+i*12;sg.fillStyle=i%3===0?'#ab7134':'#705026';sg.fillText((i%2?'RX':'TX')+' '+String((n*19+i*7)%91).padStart(2,'0'),4,y);sg.fillRect(44,y-5,6+(i*13+n*5)%17,2)}
 sg.strokeStyle='#65401c';sg.lineWidth=1;sg.beginPath();sg.moveTo(67,7);sg.lineTo(67,217);sg.stroke();
 
 const glitch=cycle<.23||Math.sin(t*1.43)>.991;
 const rand=fixed(Math.floor(t*13)+190);
 for(let i=0;i<(glitch?45:9);i++){const y=rand()*224;sg.fillStyle='rgba(222,144,63,'+(rand()*(glitch?.29:.09))+')';sg.fillRect(rand()*55,y,40+rand()*200,1+rand()*2)}
 sg.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<224;y+=4)sg.fillRect(0,y,256,1);
 sg.fillStyle='#b7844c';sg.font='9px monospace';sg.fillText('TRACE 0'+(n+1),74,11);sg.fillText('▲  SIGNAL '+(active?'LOCK':'WEAK'),74,215);
 const q=C.lore.quad;g.save();clip(g,q);g.globalAlpha=.88+state.loreBoost*.12;drawQuad(g,screen,q);g.restore();glow(g,260,250,134,'rgba(180,103,39,.08)',.25+state.loreBoost*.75);
}
function audio(g,t){
 const a=state.active==='audio'?1:0;og.fillStyle='#130b05';og.fillRect(0,0,144,80);og.strokeStyle='#67401d';og.lineWidth=.6;og.beginPath();og.moveTo(0,40);og.lineTo(144,40);og.stroke();
 const rand=fixed(Math.floor(t*12)+31);og.strokeStyle=a?'#f4b65b':'#d18b3b';og.lineWidth=1.2;og.shadowColor='#e39a4e';og.shadowBlur=a?5:3;og.beginPath();for(let x=0;x<144;x++){const q=x/144,env=.17+1.10*Math.abs(Math.sin(q*9+t*.52))*Math.abs(Math.cos(q*4.3-t*.9)),y=40+Math.sin(x*.65-t*13)*env*(7+8*a)+Math.sin(x*2.1+t*14)*env*7+(rand()-.5)*(6+8*a);if(x===0)og.moveTo(x,y);else og.lineTo(x,y)}og.stroke();og.shadowBlur=0;og.fillStyle='#9e6637';og.font='8px monospace';og.fillText('FM / 03',4,10);og.fillText(a?'SIGNAL LOCK':'RECEIVE',17,73);og.fillStyle='#e3a051';og.beginPath();og.arc(7,70,2.4,0,D);og.fill();g.save();clip(g,C.audio.quad);drawQuad(g,scope,C.audio.quad);g.restore();
}
const miniDisplay=make(96,65),md=miniDisplay.getContext('2d');
function galleryTerminal(g,t){
 const cycle=7.6,idx=Math.floor(t/cycle)%galleryFrames.length,local=t%cycle;state.galleryShown=idx;
 // Six distinct physical monitors in one bank. They cycle their own archive images
 // with asynchronous scanlines; no image crosses the metal bezels.
 C.gallery.cells.forEach((q,i)=>{
  const frame=(idx+i)%galleryFrames.length,image=assets.gallery[frame];md.fillStyle='#100c08';md.fillRect(0,0,96,65);
  const k=Math.max(94/image.width,63/image.height),dw=image.width*k,dh=image.height*k;
  md.save();md.beginPath();md.rect(1,1,94,63);md.clip();md.globalAlpha=(.69+state.galleryBoost*.25)*(.88+.12*Math.sin(t*.8+i*1.41));md.drawImage(image,48-dw/2,32.5-dh/2,dw,dh);md.restore();
  md.fillStyle='rgba(0,0,0,.24)';for(let y=0;y<65;y+=3)md.fillRect(0,y,96,1);
  md.fillStyle='rgba(249,183,98,'+(.10+state.galleryBoost*.13)+')';md.fillRect(0,(local*21+i*12)%65,96,1.3);
  if((Math.floor(t*2+i*11)%23)===0){md.fillStyle='#a56c36';md.fillRect(5,16+i%3*9,70,1.3)}
  g.save();clip(g,q);drawQuad(g,miniDisplay,q);g.restore();
 });
 glow(g,1498,223,81,'rgba(188,108,38,.079)',.35+state.galleryBoost*.65);
 if(qaEnabled){scene.dataset.galleryFrame=String(idx+1);scene.dataset.galleryScreens=String(C.gallery.cells.length)}
}
function contacts(g,t){const amp=.35+state.radio*.65;const [x,y]=C.contacts.led;glow(g,x,y,12,'rgba(237,142,56,.5)',amp*(.3+.7*Math.abs(Math.sin(t*(state.radio>0.3?8:1.9)))));g.save();g.translate(463,644);g.rotate((Math.sin(t*4.8)*.16+Math.sin(t*1.2)*.21)*state.radio);g.lineWidth=1.3;g.strokeStyle='rgba(62,23,9,.85)';g.beginPath();g.moveTo(0,0);g.lineTo(10,-11);g.stroke();g.restore()}
function buildDoorRaster(){
 const q=C.lab.quad,xx=q.map(p=>p[0]),yy=q.map(p=>p[1]);
 const x=Math.floor(Math.min(...xx)),y=Math.floor(Math.min(...yy)),w=Math.ceil(Math.max(...xx))-x+1,h=Math.ceil(Math.max(...yy))-y+1;
 const full=make(W,H),g=full.getContext('2d',{willReadFrequently:true});g.drawImage(assets.art,0,0,W,H);const closed=g.getImageData(0,0,W,H).data;g.clearRect(0,0,W,H);g.drawImage(assets.open,0,0,W,H);const open=g.getImageData(0,0,W,H).data;
 const canvas=make(w,h),context=canvas.getContext('2d'),frame=context.createImageData(w,h),u=new Float32Array(w*h),v=new Float32Array(w*h),valid=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=x+i+.5,Y=y+j+.5,n=j*w+i,[a,b]=doorPlane.inverse(X,Y);if(a>=0&&a<=1&&b>=0&&b<=1&&insidePolygon(X,Y,C.lab.occlusion)){u[n]=a;v[n]=b;valid[n]=1}}
 return {x,y,w,h,closed,open,canvas,context,frame,u,v,valid,last:-1};
}
function sample(data,x,y,out,i){
 const X=clamp(x-.5,0,W-2),Y=clamp(y-.5,0,H-2),xi=Math.floor(X),yi=Math.floor(Y),fx=X-xi,fy=Y-yi,n=(yi*W+xi)*4,m=n+W*4;
 for(let c=0;c<3;c++)out[i+c]=mix(mix(data[n+c],data[n+4+c],fx),mix(data[m+c],data[m+4+c],fx),fy);
 out[i+3]=255;
}
function door(g,t){
 const p=ease(state.door);
 if(p>.002){const d=doorRaster,move=clamp(p*1.005);
  if(Math.abs(d.last-move)>.001||d.last<0){const out=d.frame.data;
   for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const n=j*d.w+i,k=n*4;if(!d.valid[n]){out[k+3]=0;continue}const u=d.u[n],v=d.v[n];
    if(u<move){sample(d.open,d.x+i+.5,d.y+j+.5,out,k);if(move-u<.024){const shadow=.64+.36*clamp((move-u)/.024);for(let c=0;c<3;c++)out[k+c]*=shadow}}
    else{const [sx,sy]=doorPlane.project(u-move,v);sample(d.closed,sx,sy,out,k);}
   }d.context.putImageData(d.frame,0,0);d.last=move;
  }
  g.save();g.drawImage(d.canvas,d.x,d.y);clip(g,C.lab.occlusion);const green=.55+.23*Math.sin(t*3.1)+.09*Math.sin(t*10.4);glow(g,1250,473,150,'rgba(83,165,101,.15)',p*green);g.restore()
 }
}
function emitter(g,t){gg.fillStyle='#100c08';gg.fillRect(0,0,150,44);for(let n=0;n<9;n++){const val=clamp(state.charge*9-n);gg.fillStyle=n===0?'#674522':'#2d2418';gg.fillRect(5+n*16,6,12,32);if(val>.001){gg.fillStyle='rgba(244,161,53,'+(.42+val*.56)+')';gg.shadowColor='#ffad3e';gg.shadowBlur=6;gg.fillRect(5+n*16,6,12,32);gg.shadowBlur=0}}
 g.save();clip(g,C.emitter.quad);drawQuad(g,gauge,C.emitter.quad);g.restore();if(state.charge>.01)glow(g,1310,750,72,'rgba(229,115,31,.18)',state.charge);
}
function eyes(g,t){
 const [cx,cy]=C.eyes;const phase=t%9.6;
 const blink=phase>6.70&&phase<7.16?Math.max(0,1-Math.sin((phase-6.70)/.46*Math.PI)**.72):1;
 const intensity=(.84+.08*Math.sin(t*.81))*blink;state.eyeReveal=false;
 const points=[[-6,0,2.1],[6,0,1.9]];
 for(const [x,y,r] of points){glow(g,cx+x,cy+y,4.2,'rgba(231,228,209,.27)',intensity);g.fillStyle='rgba(242,242,230,'+intensity+')';g.fillRect(cx+x-r/2,cy+y-r/2,r,r)}
 if(qaEnabled)scene.dataset.eyeBlink=blink.toFixed(3);
}
function skull(g,t){
 const pulse=.03+.94*(.5+.5*Math.sin(t*D/10-Math.PI/2))**2.0;
 g.save();g.globalAlpha=pulse;g.drawImage(assets.skullLit,0,0,W,H);g.restore();
 if(qaEnabled)scene.dataset.skullPulse=pulse.toFixed(3);
}
function skullStream(g,t){
 const {start,impact}=C.skullStream,[sx,sy]=start,[ex,ey]=impact;
 // Soft, irregular, separated water packets, with gravity stretching them.
 const px=f=>mix(sx,ex,f)+Math.sin(f*13+t*3.1)*(1.05+.75*f)*Math.sin(Math.PI*f);
 g.save();g.lineCap='round';
 const packets=13,impacts=[];
 for(let i=0;i<packets;i++){
   const rand=fixed(702+i*31),offset=(i+rand()*.45)/packets;
   const a=((t*.83+offset)%1),f=a*a,y=mix(sy,ey,f),x=px(f);
   const length=5+rand()*5+f*13,alpha=(.25+rand()*.29)*(.64+.36*Math.sin(Math.PI*a));
   const tail=Math.min(1,f+length/(ey-sy)),yy=mix(sy,ey,tail);
   const grad=g.createLinearGradient(x,y,px(tail),yy);
   grad.addColorStop(0,'rgba(169,145,111,0)');grad.addColorStop(.33,'rgba(193,166,123,'+alpha+')');grad.addColorStop(1,'rgba(222,192,145,'+(alpha*.78)+')');
   g.strokeStyle=grad;g.lineWidth=1.85+rand()*.85;g.beginPath();g.moveTo(x,y);g.lineTo(px(tail),yy);g.stroke();
   // A narrow intermittent glint inside the translucent body, rather than a solid beam.
   if(i%3!==0){g.strokeStyle='rgba(236,212,172,'+(alpha*.55)+')';g.lineWidth=.75;g.beginPath();g.moveTo(x+.3,y+length*.32);g.lineTo(px(tail)+.25,yy);g.stroke()}
   // Each packet wraps at the crown; elapsed time since wrap drives the spray.
   if(a/.83<.42)impacts.push({i,age:a/.83});
 }
 // Short ballistic sprays scatter outwards from the crown. Individual droplets
 // follow a small arc; intensity fades naturally and overlaps incoming packets.
 let sprayCount=0;
 for(const {i,age} of impacts){
   const rand=fixed(1199+i*53);
   for(let j=0;j<7;j++){
     const dt=age-j*.012;if(dt<0||dt>.35)continue;
     const dir=(j+i)%2?-1:1,vel=22+rand()*35,vy=28+rand()*34;
     const x=ex+(rand()-.5)*3+dir*vel*dt,y=ey-vy*dt+135*dt*dt;
     const fade=(1-dt/.35),size=.75+rand()*.95;
     g.strokeStyle='rgba(229,196,151,'+(.73*fade)+')';g.lineWidth=size;g.beginPath();g.moveTo(x,y);g.lineTo(x+dir*vel*.033,y+(-vy+270*dt)*.033);g.stroke();sprayCount++;
   }
 }
 const shine=.35+.15*Math.sin(t*8);glow(g,ex,ey,5,'rgba(213,172,110,.25)',shine);
 // Water runs across the existing crown, lit by the overhead shaft.
 g.strokeStyle='rgba(204,171,123,.27)';g.lineWidth=1.25;g.beginPath();g.moveTo(ex,ey);g.quadraticCurveTo(ex-8,ey+7,ex-12,ey+14);g.stroke();g.restore();
 if(qaEnabled){scene.dataset.skullStream='active';scene.dataset.skullSpray=String(sprayCount)}
}
function hanging(g,s,x,y,w,h,t,amp,phase,alpha=1,flip=false){
 g.save();g.globalAlpha=alpha;if(flip){g.translate(2*x+w,0);g.scale(-1,1)}
 for(let row=0;row<s.height;row+=5){const f=row/s.height;const swing=Math.sin(t*.77+phase-f*2.2)*amp*Math.sin(Math.PI*f*.94);const dy=Math.sin(t*.58+phase-f*1.7)*amp*.25*Math.sin(Math.PI*f);
  g.drawImage(s,0,row,s.width,Math.min(5,s.height-row),x+swing,y+row/s.height*h+dy,w,5/s.height*h+.8);
 }g.restore();
}
function hoses(g,t){
 const s=assets.hose,w=300,h=w*s.height/s.width;hanging(g,s,1280,-h*.53,w,h,t,7,0,.91);
 const q=assets.longHose;
 // Anchored at ceiling, gently swaying at walls, never obscuring the five controls or the lit door.
 hanging(g,q,1575,-70,112,737,t,7,1.4,.91);
}
function drips(g,t){
 g.save();for(const p of droplets){const dt=(t+p.phase)%p.period;const y=p.y+dt*p.speed+dt*dt*105;
  if(y>p.y+p.fall){const impact=(Math.sqrt(p.speed*p.speed+420*p.fall)-p.speed)/210,age=dt-impact;if(age>=0&&age<.35&&p.y+p.fall>557){g.strokeStyle='rgba(166,127,82,'+(.18*(1-age/.35))+')';g.lineWidth=.5;g.beginPath();g.ellipse(p.x,p.y+p.fall,2+age*15,.6+age*3,0,0,D);g.stroke()}continue}
  const alpha=.24+.24*Math.sin(Math.PI*clamp((y-p.y)/p.fall)),len=3+Math.min(10,dt*7);g.strokeStyle='rgba(220,178,119,'+alpha+')';g.lineWidth=p.w;g.beginPath();g.moveTo(p.x,y);g.lineTo(p.x+.6,y+len);g.stroke();
 }g.restore();
}
const patina=make(380,214),pg=patina.getContext('2d');
function buildPatina(){const im=pg.createImageData(patina.width,patina.height),rand=fixed(4231);for(let i=0;i<im.data.length;i+=4){const x=(i/4)%patina.width,y=Math.floor(i/4/patina.width),edge=Math.hypot((x-190)/190,(y-107)/107),n=rand();im.data[i]=n>.55?183:27;im.data[i+1]=n>.55?152:24;im.data[i+2]=n>.55?106:19;im.data[i+3]=Math.round((n>.55?5:12)+Math.max(0,edge-.5)*8)}pg.putImageData(im,0,0)}
function weathering(g){g.save();g.imageSmoothingEnabled=false;g.globalCompositeOperation='soft-light';g.globalAlpha=.50;g.drawImage(patina,0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;const vignette=g.createRadialGradient(840,450,250,840,470,930);vignette.addColorStop(0,'rgba(35,32,23,0)');vignette.addColorStop(.7,'rgba(25,23,16,.035)');vignette.addColorStop(1,'rgba(12,13,9,.18)');g.fillStyle=vignette;g.fillRect(0,0,W,H);g.restore()}
function render(dt){
 const t=state.t, active=state.active, step=clamp(dt,0,.12);
 state.door=clamp(state.door+(active==='lab'?1:-1)*step/1.45);
 state.charge=clamp(state.charge+(active==='emitter'?1:-1)*step/(active==='emitter'?3.2:1.1));
 if(state.paused){state.door=qaEnabled&&qa.has('door')?clamp(Number(qa.get('door'))||0):(active==='lab'?1:0);state.charge=active==='emitter'?1:0;}
 state.loreBoost=mix(state.loreBoost,active==='lore'?1:0,clamp(dt*4));
 state.radio=mix(state.radio,active==='contacts'?1:0,clamp(dt*4));
 state.galleryBoost=mix(state.galleryBoost,active==='gallery'?1:0,clamp(dt*3));
 const phase=t*D/48+.28;state.phase=phase;
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(assets.plate,0,0,W,H);
 water(ctx,t);tunnelDetails(ctx,t);lightAndShadow(ctx,t,phase);fog(ctx,t);eyes(ctx,t);lore(ctx,t);audio(ctx,t);galleryTerminal(ctx,t);contacts(ctx,t);door(ctx,t);emitter(ctx,t);rotor(ctx,phase);drips(ctx,t);skullStream(ctx,t);skull(ctx,t);hoses(ctx,t);weathering(ctx);lamp(ctx,t,ease(state.door));state.frames++;
 if(qaEnabled){scene.dataset.frames=state.frames;scene.dataset.time=t.toFixed(2);scene.dataset.phase=phase.toFixed(3);scene.dataset.door=state.door.toFixed(3);scene.dataset.charge=state.charge.toFixed(3);scene.dataset.eyes=String(state.eyeReveal);}
}
let last=performance.now(),lastDraw=last,previousActive=null;function loop(now){const dt=Math.min(.12,(now-last)/1000);last=now;if(!document.hidden&&!galleryDialog.open){if(!state.paused)state.t+=dt; if(now-lastDraw>=30&&(!state.paused||previousActive!==state.active)){const drawDt=Math.min(.12,(now-lastDraw)/1000);lastDraw=now;render(state.paused?0:drawDt);previousActive=state.active;}}else{lastDraw=now;}requestAnimationFrame(loop)}
function localizedArtPatch(source,box,blur=5){
 const layer=make(W,H),g=layer.getContext('2d');g.drawImage(source,0,0,W,H);
 const mask=make(W,H),m=mask.getContext('2d');m.filter='blur('+blur+'px)';m.fillStyle='#fff';m.fillRect(...box);
 g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);return layer;
}
function tunnelDetails(g,t){
 // Dim screen phosphors in the deep tunnel, each asynchronously flickering.
 C.tunnelScreens.forEach((q,i)=>{
  const phase=(t*(.82+i*.07)+i*2.71)%6.4,fade=.07+.17*(.5+.5*Math.sin(t*1.4+i*2.4));
  g.save();clip(g,q);g.fillStyle='rgba(8,7,5,'+(phase<.26?.84:fade)+')';g.fillRect(0,0,W,H);
  if(phase>.26){const c=q[0],d=q[2],y=mix(c[1],d[1],(t*.38+i*.19)%1);g.fillStyle='rgba(203,149,76,.14)';g.fillRect(c[0],y,d[0]-c[0]+3,.8);}
  g.restore();
 });
 if(qaEnabled)scene.dataset.tunnelScreens=String(C.tunnelScreens.length);
}
function localizedTunnelPatch(source){
  const layer=make(W,H),g=layer.getContext('2d');g.drawImage(source,0,0,W,H);
  const mask=make(W,H),m=mask.getContext('2d');m.filter='blur(8px)';m.fillStyle='#fff';
  // Walls only, and the small skull behind the radio. Keep original floor, radio,
  // laboratory doorway, gallery bank and shaft. The dark vanishing point is unchanged.
  poly(m,[[460,267],[542,259],[630,287],[805,312],[928,285],[1050,272],[1088,339],[1075,507],[1040,569],[969,574],[900,561],[688,561],[555,572],[496,541],[461,487],[438,379]]);m.fill();
  poly(m,[[485,543],[528,541],[549,554],[563,579],[540,596],[512,581],[495,577]]);m.fill();
  g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);return layer;
}
function localizedWireHeadPatch(source){
  const layer=make(W,H),g=layer.getContext('2d');g.drawImage(source,0,0,W,H);
  const mask=make(W,H),m=mask.getContext('2d');m.filter='blur(4px)';m.fillStyle='#fff';
  // Keep the existing torso and wall screens; only replace the head and upward cable path.
  poly(m,[[980,231],[1008,231],[1041,269],[1053,306],[1060,354],[1049,399],[1049,438],[1014,445],[1005,427],[1006,393],[1011,359],[1001,322],[993,286]]);m.fill();
  g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);return layer;
}
function buildSkullLight(source){
 const layer=make(W,H),g=layer.getContext('2d');g.drawImage(source,0,0,W,H);
 const mask=make(W,H),m=mask.getContext('2d'),c=C.skullGlow;m.translate(...c.center);m.scale(...c.radii);
 const grad=m.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'#fff');grad.addColorStop(.67,'#fff');grad.addColorStop(1,'transparent');m.fillStyle=grad;m.fillRect(-1,-1,2,2);
 g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);return layer;
}
async function boot(){
 [assets.art,assets.rotor,assets.lore,assets.open,assets.hose,assets.longHose,assets.galleryArt,assets.skullArt,assets.tunnelArt,assets.wireHeadArt]=await Promise.all(['plate-weathered-v4.webp','rotor-pixel-v2.webp','lore.webp','door-open.webp','hoses.webp','hanging-hoses-v4.webp','plate-gallery-v6.webp','plate-skull-lit-v6.webp','plate-tunnel-v7.webp','plate-wirehead-v10.webp'].map(n=>img('assets/'+n)));
 assets.gallery=await Promise.all(galleryFrames.map(f=>img(f.src)));
 const stable=make(W,H),g=stable.getContext('2d');g.drawImage(assets.art,0,0,W,H);g.drawImage(localizedTunnelPatch(assets.tunnelArt),0,0);g.drawImage(localizedWireHeadPatch(assets.wireHeadArt),0,0);g.drawImage(localizedArtPatch(assets.galleryArt,[1366,109,265,231],7),0,0);assets.plate=stable;
 assets.skullLit=buildSkullLight(assets.skullArt);buildPatina();doorRaster=buildDoorRaster();
 render(0);delete scene.dataset.loading;scene.dataset.ready='true';document.querySelector('.fallback').setAttribute('aria-hidden','true');requestAnimationFrame(loop);
}
boot().catch(e=>{delete scene.dataset.loading;scene.dataset.error=String(e);canvas.style.display='none'});
// Deterministic inspection for local QA only; no application data or network access.
if(qaEnabled)window.navmorPreviewQA={state,config:C,seek(t){state.t=t;render(0)},activate(id){act(id)},pause(){state.paused=true;updatePause()},render};
