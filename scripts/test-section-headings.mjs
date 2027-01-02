import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const site=JSON.parse(await fs.readFile('src/content/site.json','utf8')),inner=[...site.navigation.filter(x=>x.route),...site.lore];
for(const {route,title} of inner){
 const h=await fs.readFile('dist/'+route+'/index.html','utf8');
 assert.equal((h.match(/<h1(?:\s|>)/g)||[]).length,1,route+' H1 count');
 assert.equal((h.match(/<nav class="breadcrumbs"/g)||[]).length,1,route+' breadcrumbs count');
 assert(h.includes('<body class="section-page">'),route);
 const head=h.match(/<main id="main-content"><div class="page-heading">([\s\S]*?)<\/div>/)?.[1];
 assert(head,route);assert(/^<nav class="breadcrumbs"[\s\S]+<\/nav><h1 class="page-title">[^<]+<\/h1>$/.test(head),route);
 const pageTitle=head.match(/<h1 class="page-title">([^<]+)<\/h1>/)[1];
 assert.equal(pageTitle,pageTitle.toLocaleUpperCase('ru-RU'),route);
 assert(!h.includes('class="back-link"'),route);
 assert(!h.includes('class="module-intro"'),route);
}
for(const route of ['', 'mobile/']){const h=await fs.readFile('dist/'+route+'index.html','utf8');assert(!h.includes('class="page-heading"'));assert(!h.includes('class="section-page"'));assert(h.includes('site.css?v=unified-nav2')&&h.includes('scene.css?v=10-width2'))}
const css=await fs.readFile('src/components/site.css','utf8');
assert(css.includes('.section-page .page-heading .breadcrumbs{max-width:none;margin:0;padding:0;text-align:left}'));assert(css.includes('var(--navmor-font);letter-spacing:.045em;text-transform:uppercase;text-align:left'));
console.log('PASS: all 11 inner routes share one breadcrumb + one uppercase monospace H1 preceding content; Home and mobile unchanged.');
