/* Height messages of the public, user-owned modules. */
(()=>{
'use strict';
const known={'navmor-audio-height':'navmor-audio-frame','navmor-resources-height':'navmor-resources-frame','navmor-bunker-height':'navmor-bunker-frame'};
window.addEventListener('message',e=>{
 if(e.origin!=='https://morrrlo117.github.io'||!e.data||typeof e.data!=='object')return;
 const id=known[e.data.type];if(!id)return;
 const frame=document.getElementById(id);if(!frame||e.source!==frame.contentWindow)return;
 const h=Number(e.data.height),min=id==='navmor-resources-frame'?72:200;if(Number.isFinite(h)&&h>=min&&h<=25000)frame.style.height=Math.ceil(h)+'px';
});
const bunker=document.getElementById('navmor-bunker-frame');
if(bunker){const request=()=>bunker.contentWindow?.postMessage?.({type:'navmor-bunker-height-request'},'https://morrrlo117.github.io');bunker.addEventListener?.('load',request);request()}
})();
