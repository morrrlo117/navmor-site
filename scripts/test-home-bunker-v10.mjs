import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';import vm from 'node:vm';
import {W,H,config} from '../assets/home-bunker/scene-config.js';
const source=await fs.readFile('assets/home-bunker/scene.js','utf8');
const css=await fs.readFile('assets/home-bunker/scene.css','utf8');
const gallery=await fs.readFile('assets/home-bunker/gallery.js','utf8');
for (const route of ['','mobile/']) {
 const base=route?'../':'./',html=await fs.readFile('dist/'+route+'index.html','utf8');
 for(const id of ['lore','audio','contacts','lab','emitter','gallery']){
  const [x,y,w,h]=config[id].hit;assert(x>=0&&y>=0&&x+w<=W&&y+h<=H);
  assert.equal((html.match(new RegExp('data-node="'+id+'"','g'))||[]).length,2);
 }
 for(const r of ['about','soundtrack','contacts','labbunker','polden-game'])assert.equal((html.match(new RegExp('href="'+base.replaceAll('.','\\.')+r+'/"','g'))||[]).length,2);
 assert(html.includes('content="'+base+'"'));assert(html.includes(base+'embed-bridge.js'));assert(html.includes('id="gallery"'));
 assert(!html.includes('krokoziabina.chatgpt.site')&&!html.includes('target="_blank" rel="noopener">Лор'));
 for(const m of html.matchAll(/(?:src|href)="(\.\.?\/[^"]+)"/g)){const rel=m[1].split('?',1)[0];await fs.access(path.resolve('dist',route,rel.endsWith('/')?rel+'index.html':rel))}
}
for (const asset of ['door-open.webp','hanging-hoses-v4.webp','hoses.webp','lore.webp','plate-gallery-v6.webp','plate-skull-lit-v6.webp','plate-tunnel-v7.webp','plate-weathered-v4.webp','plate-wirehead-v10.webp','rotor-pixel-v2.webp','gallery/frame-1.webp','gallery/frame-2.webp','gallery/frame-3.webp','gallery/frame-4.webp']) {
 const [a,b]=await Promise.all([fs.readFile('assets/home-bunker/assets/'+asset),fs.readFile('dist/assets/home-bunker/assets/'+asset)]);assert(a.equals(b)&&a.length>10000);
}
assert(config.gallery.cells.length===6&&config.tunnelScreens.length===8);
assert(source.includes('new URL(src,import.meta.url).href'));assert(gallery.includes('galleryImage.src=assetUrl(f.src)'));assert(source.includes('a.src=assetUrl(src)'));assert(gallery.includes('im.src=assetUrl(f.src)'));
assert(source.includes('localizedWireHeadPatch(assets.wireHeadArt)')&&source.includes('localizedTunnelPatch(assets.tunnelArt)')&&source.includes('g.lineWidth=1.85+rand()*.85')&&source.includes('skullSpray'));
assert(source.includes('projectedShadow(sh,C.floor,[835,655],[830,470],rot+.24,.43)')&&!source.includes('projectedShadow(sh,C.rightWall'));
assert(source.includes('clip(g,C.lab.lampFixture)')&&gallery.includes('galleryDialog.showModal()')&&source.includes('document.hidden')&&!source.includes('fetch('));
assert(css.includes('aspect-ratio:1672/941')&&css.includes('width:var(--navmor-scene-width,83.333333%);max-width:var(--navmor-scene-max-width,1366.666667px)')&&css.includes('#scene[data-loading="true"] .fallback,'));
console.log('PASS: public v10 geometry, exact images, all 6 controls, both route bases, static isolation, mobile embed and animated effects.');
