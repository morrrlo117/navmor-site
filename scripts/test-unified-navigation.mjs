import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const site=JSON.parse(await fs.readFile('src/content/site.json','utf8'));
const routes=[...site.navigation.map(n=>n.route),'mobile',...site.lore.map(h=>h.route)];
let reference=null;
for(const route of routes){
 const base=route?'../':'./',html=await fs.readFile('dist/'+(route?route+'/':'')+'index.html','utf8');
 const header=html.match(/<header class="site-header">[\s\S]*?<\/header>/)?.[0];
 assert(header,route);assert(header.includes('<span class="brand-wordmark">НАВЬМОР</span>'),route);assert(!header.includes('brand/emblem.jpg')&&!header.includes('NAV’MOR'),route);const normalized=header.replaceAll(base,'@@/').replaceAll(' aria-current="page"','');
 reference??=normalized;assert.equal(normalized,reference,route+' inconsistent header');
 const crumbs=html.match(/<nav class="breadcrumbs" aria-label="Хлебные крошки">[\s\S]*?<\/nav>/)?.[0];assert(crumbs,route);
 assert.equal((crumbs.match(/aria-current="page"/g)||[]).length,1);
 if(!route||route==='mobile')assert(crumbs.includes('<li aria-current="page">Главная</li>'));
 else assert(crumbs.includes('href="'+base+'">Главная</a>'));
 if(route.startsWith('lore-'))assert(crumbs.includes('href="'+base+'about/">Лор</a>'));
 assert(html.includes('site.css?v=wordmark1'));
 assert.equal((html.match(/<dialog id="gallery"/g)||[]).length,1);
 assert.equal((header.match(/class="nav-gallery"/g)||[]).length,1);
 if(route&&route!=='mobile')assert(html.includes('gallery-standalone.js?v=1'));
}
const css=await fs.readFile('assets/home-bunker/scene.css','utf8');const common=await fs.readFile('src/components/site.css','utf8');assert(common.includes('--navmor-scene-width:83.333333%;--navmor-scene-max-width:1366.666667px'));assert(common.includes('.scene-shell{width:var(--navmor-scene-width,83.333333%);max-width:var(--navmor-scene-max-width,1366.666667px)'));assert(css.includes('width:var(--navmor-scene-width,83.333333%);max-width:var(--navmor-scene-max-width,1366.666667px);margin:0 auto;padding:12px 0 24px'));assert(css.includes('.home-scene-wrap{padding:10px 0 18px}'));assert(common.includes('@media (max-width:780px){:root{--navmor-scene-width:calc(100% - 24px)}}'));assert(css.includes('aspect-ratio:1672/941'));assert(!css.includes('100svh')&&!css.includes('aspect-ratio:auto')&&!css.includes('width:clamp(100%'));
console.log('PASS: identical generated menu and gallery on all 13 routes; one breadcrumb trail per route; fixed original aspect and exact Lore container width at desktop and mobile.');
