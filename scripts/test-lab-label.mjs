import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const read=p=>fs.readFile(new URL('../'+p,import.meta.url),'utf8');
for(const route of ['','mobile/']){
 const html=await read('dist/'+route+'index.html');
 assert(/class="node" data-node="lab" href="\.\.?\/labbunker\/" aria-label="Лаборатория: гермодверь"><span>ЛАБОРАТОРИЯ<\/span>/.test(html));
}
const css=await read('assets/home-bunker/scene.css'),js=await read('assets/home-bunker/scene.js');
assert(css.includes('.node.active span,.node:focus-visible span'));
assert(js.includes("active==='lab'?1:-1")&&js.includes('doorPlane.project(u-move,v)'));
assert(js.includes("if(id!=='gallery'&&matchMedia('(pointer:coarse)').matches&&state.previewTouch!==id)"));
assert(js.includes('state.previewTouch=id;act(id)'));
console.log('PASS: new laboratory hotspot, hover/focus, touch preview and projective door preserved.');
