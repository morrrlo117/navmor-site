import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = f=>fs.readFile(path.join(root,f),'utf8');
const site=JSON.parse(await read('src/content/site.json'));
const routes=[...site.navigation.map(x=>x.route),'mobile',...site.lore.map(x=>x.route)];
const dest=path.join(root,'dist');await fs.mkdir(dest,{recursive:true});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=(route,base)=>base+(route?route+'/':'');
function nav(route,base){return '<nav class="site-nav" aria-label="Разделы сайта">'+site.navigation.map(n=>'<a href="'+esc(url(n.route,base))+'"'+(n.route===route?' aria-current="page"':'')+'>'+esc(n.title)+'</a>').join('')+'</nav>'}
function footer(){return '<footer class="site-footer">© NAV’MOR НавьМор · Все права принадлежат владельцу</footer>'}
function page(route,title,body){const base=route?'../':'./';return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="navmor-pages-base" content="'+base+'"><meta name="navmor-routes" content="'+esc(JSON.stringify(routes))+'"><title>'+esc(title)+' | НавьМор — тестовая сборка</title><link rel="stylesheet" href="'+base+'site.css"></head><body>'+nav(route,base)+'<main>'+body+'</main>'+footer()+'<script src="'+base+'embed-bridge.js"></script></body></html>'}
async function put(route,title,body){const dir=path.join(dest,route);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),page(route,title,body));}
let home=await read('src/fragments/home.html');
// On the staging site, keep the built-in static mobile fallback instead of redirecting off the preview.
const redirect=/<script>\s*\(function\(\)\{[\s\S]*?window\.location\.href\s*=\s*"https:\/\/navmor\.ru\/mobile";[\s\S]*?<\/script>/;
if(!redirect.test(home))throw Error('Missing expected mobile redirect');
home=home.replace(redirect,'');
for(const [oldRoute,newRoute] of [['/about','about'],['/soundtrack','soundtrack'],['https://navmor.ru/contacts','contacts'],['/polden-game','polden-game']]){
 const old='data-url="'+oldRoute+'"';if(!home.includes(old))throw Error('Missing hotspot '+oldRoute);home=home.replace(old,'data-url="'+url(newRoute,'./')+'"');
}
home=home.replaceAll('window.location.href = url;', 'window.navmorNavigate(url);');
const intro='<section class="site-card"><h1>НавьМор</h1><p>Хардкорная полукооперативная настольная игра в мрачном мире биотехнологий. Проект в разработке.</p><ul class="site-list"><li><a href="./labbunker/">ИИ-лаборатория</a></li><li><a href="./about/">Открыть лор</a></li><li><a href="'+esc(site.links.telegram)+'" target="_blank" rel="noopener noreferrer">Дневник разработки в Telegram</a></li></ul></section>';
await put('','Главная',home+intro);
await put('mobile','НавьМор',intro.replaceAll('href="./','href="../'));
let lore=await read('src/fragments/lore-heroes.html');
for(const hero of site.lore){const old='href="/'+hero.route+'"';if(!lore.includes(old)&&hero.route!=='lore-set-nav-navmor')throw Error('Missing lore route '+hero.route);lore=lore.replace(old,'href="'+url(hero.route,'../')+'"');}
await put('about','Лор',lore+'<section class="site-card"><h1>Герои НавьМора</h1><ul class="site-list">'+site.lore.map(h=>'<li><a href="../'+esc(h.route)+'/">'+esc(h.title)+'</a></li>').join('')+'</ul></section>');
for(const h of site.lore)await put(h.route,h.title,'<article class="site-card"><h1>'+esc(h.title)+'</h1><p class="site-note">Текст и фотографии ещё не перенесены в тестовую сборку.</p><p><a href="'+esc(new URL(h.route,site.domain))+'" target="_blank" rel="noopener noreferrer">Открыть действующую страницу</a></p></article>');
await put('contacts','Контакты','<section class="site-card"><h1>Контакты</h1><p>«НавьМор» сейчас находится в разработке.</p><p>Если хотите поучаствовать в создании игры, тестировании или других активностях, пишите <a href="'+esc(site.links.developer)+'" target="_blank" rel="noopener noreferrer">разработчику в Telegram</a>.</p><ul class="site-list">'+[['Telegram','telegram'],['Instagram','instagram'],['Threads','threads']].map(([n,k])=>'<li><a href="'+esc(site.links[k])+'" target="_blank" rel="noopener noreferrer">'+n+'</a></li>').join('')+'</ul></section>');
await put('labbunker','Лаборатория','<iframe class="site-frame" src="'+esc(site.links.bunker)+'" title="ИИ-лаборатория НавьМора" sandbox="allow-scripts allow-same-origin"></iframe>');
// Preserve existing user-hosted interactive modules as links; no media is copied or reconstructed.
for(const [route,title,key] of [['soundtrack','Саундтрек','soundtrack'],['polden-game','Консоль излучателя','emitter']])await put(route,title,'<section class="site-card"><h1>'+esc(title)+'</h1><p><a href="'+esc(site.links[key])+'" target="_blank" rel="noopener noreferrer">Открыть действующий модуль</a></p></section>');
await fs.copyFile(path.join(root,'src/components/site.css'),path.join(dest,'site.css'));await fs.copyFile(path.join(root,'src/components/embed-bridge.js'),path.join(dest,'embed-bridge.js'));await fs.writeFile(path.join(dest,'.nojekyll'),'');console.log('Built '+routes.length+' staging routes; lore originals intentionally shown as pending.');
