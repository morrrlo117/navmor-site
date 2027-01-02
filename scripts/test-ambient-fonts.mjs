import fs from 'node:fs/promises';import vm from 'node:vm';import assert from 'node:assert/strict';
const read=p=>fs.readFile(new URL('../'+p,import.meta.url),'utf8');const site=JSON.parse(await read('src/content/site.json'));const css=await read('dist/site.css');assert(css.includes('--navmor-font:ui-monospace'));assert(!/Georgia|system-ui|Arial|sans-serif/.test(css));assert(css.includes('navmorFanTurn 3.8s linear infinite'));assert(!css.includes('navmorHoseFlow'));assert(!css.includes('ambient-hose-flow'));assert(css.includes('ambient-hose-motion'));assert(css.includes('navmorSkullPulse 2.55s'));assert(css.includes('prefers-reduced-motion'));
for(const route of [...site.navigation.map(n=>n.route),'mobile',...site.lore.map(h=>h.route)]){const html=await read('dist/'+(route?route+'/':'')+'index.html');assert(html.includes('site.css?v='+(!route||route==='mobile'?'unified-nav2':'sections-head1')));if(!route||route==='mobile')assert(html.includes('scene.css?v=10-width2'));assert(!html.includes('НАВЬМОР / ПРОЕКТ'));assert(!html.includes('class="footer-links"'));assert(!/font-family:\s*(Georgia|Arial|system-ui|"Courier New")/.test(html));}
const scene=await read('assets/home-bunker/scene.js'),style=await read('assets/home-bunker/scene.css');
assert(style.includes('--font:var(--navmor-font)')&&css.includes('prefers-reduced-motion'));
for(const feature of ['water(ctx,t)','lightAndShadow(ctx,t,phase)','tunnelDetails(ctx,t)','skullStream(ctx,t)','skull(ctx,t)','hoses(ctx,t)','drips(ctx,t)','fog(ctx,t)','lamp(ctx,t,ease(state.door))'])assert(scene.includes(feature));
assert(scene.includes("projectedShadow(sh,C.floor,[835,655],[830,470],rot+.24,.43)"));
assert(!scene.includes('projectedShadow(sh,C.leftWall')&&!scene.includes('projectedShadow(sh,C.rightWall'));
assert(scene.includes("document.hidden")&&scene.includes("prefers-reduced-motion"));
console.log('PASS: monospace all routes, approved v10 ambient layers and reduced-motion behavior.');
