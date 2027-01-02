import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = f=>fs.readFile(path.join(root,f),'utf8');
const site=JSON.parse(await read('src/content/site.json'));
const routes=[...site.navigation.map(x=>x.route),'mobile',...site.lore.map(x=>x.route)];
const imageMap=JSON.parse(await read('docs/image-manifest.json'));
function localize(fragment,base){for(const x of imageMap)fragment=fragment.replaceAll(x.originalUrl,base+x.file);return fragment;}
async function readArticle(h){return JSON.parse(await read('src/content/articles/'+h.route+'.json'));}
const articles=await Promise.all(site.lore.map(readArticle));
const dest=path.join(root,'dist');await fs.mkdir(dest,{recursive:true});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=(route,base)=>base+(route?route+'/':'');
const sceneNode={'about':'lore','soundtrack':'audio','polden-game':'emitter','labbunker':'lab','contacts':'contacts'};
function nav(route,base){return '<header class="site-header"><a class="brand-lockup" href="'+base+'" aria-label="НавьМор — главная"><img src="'+base+'assets/images/brand/emblem.jpg" width="48" height="48" alt=""><b>NAV’MOR</b></a><nav class="site-nav" aria-label="Разделы сайта">'+site.navigation.map(n=>'<a'+(sceneNode[n.route]?' data-node="'+sceneNode[n.route]+'"':'')+' href="'+esc(url(n.route,base))+'"'+((n.route===route||route==='mobile'&&!n.route)?' aria-current="page"':'')+'>'+esc(n.title)+'</a>').join('')+'<button type="button" class="nav-gallery" data-node="gallery" aria-haspopup="dialog">Галерея</button></nav><a class="header-cta" href="'+esc(site.links.telegram)+'" target="_blank" rel="noopener noreferrer">Дневник ↗</a></header>'}
function footer(base){return '<footer class="site-footer"><div class="footer-inner"><small>© НавьМор · Все права принадлежат владельцу</small></div></footer>'}
function breadcrumbs(route,title,base){if(!route||route==='mobile')return '<nav class="breadcrumbs" aria-label="Хлебные крошки"><ol><li aria-current="page">Главная</li></ol></nav>';return '<nav class="breadcrumbs" aria-label="Хлебные крошки"><ol><li><a href="'+base+'">Главная</a></li>'+(route.startsWith('lore-')?'<li><a href="'+base+'about/">Лор</a></li>':'')+'<li aria-current="page">'+esc(title)+'</li></ol></nav>'}
function pageHeading(route,title,base){return '<div class="page-heading">'+breadcrumbs(route,title,base)+'<h1 class="page-title">'+esc(title.toLocaleUpperCase('ru-RU'))+'</h1></div>';}
const galleryTemplate=await read('src/components/gallery.html');
const gallery=(base)=>galleryTemplate.replaceAll('{{base}}',base);
function page(route,title,body){const base=route?'../':'./';return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#110f0d"><meta name="navmor-pages-base" content="'+base+'"><meta name="navmor-routes" content="'+esc(JSON.stringify(routes))+'"><title>'+esc(title)+' | НавьМор — тестовая сборка</title><link rel="icon" href="'+base+'assets/images/brand/emblem.jpg"><link rel="stylesheet" href="'+base+'site.css?v=sections-head1'+'"></head><body class="section-page"><a class="skip-link" href="#main-content">К содержанию</a>'+nav(route,base)+'<main id="main-content">'+pageHeading(route,title,base)+body+'</main>'+footer(base)+gallery(base)+'<script src="'+base+'embed-bridge.js"></script><script src="'+base+'module-bridge.js'+(route==='labbunker'?'?v=2':'')+'"></script>'+'<script type="module" src="'+base+'assets/home-bunker/gallery-standalone.js?v=1"></script>'+'</body></html>'}
async function put(route,title,body){const dir=path.join(dest,route);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),page(route,title,body));}
// The owner-approved v10 homepage replaces both public entry routes.
const homeTemplate=await read('src/fragments/home-bunker-v10.html');
async function putHome(route){
 const base=route?'../':'./',dir=path.join(dest,route);
 await fs.mkdir(dir,{recursive:true});
 const html=homeTemplate.replaceAll('{{base}}',base).replaceAll('{{routes}}',esc(JSON.stringify(routes))).replace('{{header}}',nav(route,base)).replace('{{breadcrumbs}}',breadcrumbs(route,'Главная',base)).replace('{{footer}}',footer(base)).replace('{{gallery}}',gallery(base));
 if(html.includes('{{'))throw Error('Unresolved home template placeholder');
 await fs.writeFile(path.join(dir,'index.html'),html);
}
await putHome('');
await putHome('mobile');
let lore=localize(await read('src/fragments/lore-heroes.html'),'../');
for(const hero of site.lore){const old='href="/'+hero.route+'"';if(!lore.includes(old)&&hero.route!=='lore-set-nav-navmor')throw Error('Missing lore route '+hero.route);lore=lore.replace(old,'href="'+url(hero.route,'../')+'"');}
function cover(a){return a.blocks.find(b=>b.kind==='image')?.src}
await put('about','Лор','<div class="scene-shell lore-fresco">'+lore+'</div><section class="site-card lore-index"><p>Записи из мира, поглощённого Сетью.</p><div class="lore-cards">'+articles.map((a,i)=>'<a class="lore-card" href="../'+esc(a.route)+'/"><img src="../'+esc(cover(a))+'" alt="'+esc(site.lore[i].title)+'" loading="lazy"><div><span class="site-kicker">'+(i===5?'ИСТОРИЯ СЕТИ':'ГЕРОЙ · '+String(i+1).padStart(2,'0'))+'</span><h2>'+esc(site.lore[i].title)+'</h2><span>Читать историю →</span></div></a>').join('')+'</div></section>');
function imageBlock(src,caption,alt){return '<figure class="lore-figure"><img src="../'+esc(src)+'" alt="'+esc(alt||caption||'Иллюстрация НавьМора')+'" loading="lazy" decoding="async">'+(caption?'<figcaption>'+esc(caption)+'</figcaption>':'')+'</figure>'}
function renderArticle(a){return a.blocks.map(b=>b.kind==='text'?b.text.split(/\n\n+/).map(p=>'<p>'+esc(p).replaceAll('\n','<br>')+'</p>').join(''):b.kind==='image'?imageBlock(b.src,b.caption,a.title):b.kind==='gallery'?'<div class="lore-gallery">'+b.images.map(s=>imageBlock(s,'','Иллюстрация Сети')).join('')+'</div>':(()=>{throw Error('Unknown lore block')})()).join('')}
for(const a of articles)await put(a.route,a.title,'<article class="site-card article">'+renderArticle(a)+'<div class="article-related"><h2>Другие истории</h2><ul class="site-list">'+site.lore.filter(x=>x.route!==a.route).map(h=>'<li><a href="../'+esc(h.route)+'/">'+esc(h.title)+'</a></li>').join('')+'</ul></div></article>');
await put('contacts','Контакты','<section class="site-card"><p>«НавьМор» сейчас находится в разработке.</p><p>За ходом разработки и анонсами тестирования можно следить в официальном Telegram-канале.</p><ul class="site-list">'+[['Telegram','telegram'],['Instagram','instagram'],['Threads','threads']].map(([n,k])=>'<li><a href="'+esc(site.links[k])+'" target="_blank" rel="noopener noreferrer">'+n+'</a></li>').join('')+'</ul></section>');
await put('labbunker','Лаборатория','<iframe id="navmor-bunker-frame" class="site-frame" src="'+esc(site.links.bunker+'?layout=3')+'" title="ИИ-лаборатория НавьМора" sandbox="allow-scripts allow-same-origin"></iframe>');
const credits=JSON.parse(await read('src/content/emitter-credits.json'));
const external=(u,label)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const audioFrame=(id,src,title)=>'<iframe id="'+id+'" class="module-frame audio-module" src="'+esc(src)+'" title="'+esc(title)+'" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>';
await put('soundtrack','Саундтрек','<div class="module-wrap">'+audioFrame('navmor-audio-frame',site.links.soundtrack+'?v=mono1','НавьМор — аудиоархив')+audioFrame('navmor-resources-frame',new URL('credits.html',site.links.soundtrack).href+'?v=mono1','НавьМор — ресурсы и атрибуции')+'</div>');
await put('polden-game','Консоль излучателя','<div class="module-wrap"><iframe class="module-frame emitter-module" src="'+esc(site.links.emitter+'?v=mono1')+'" title="Полдень — интерактивная сцена" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" allowfullscreen></iframe></div><section class="site-card"><p class="site-kicker">AUDIO / ATTRIBUTIONS</p><h2>Ресурсы системы</h2><details><summary>Атрибуции использованных аудиоматериалов ('+credits.length+')</summary><div class="credits-grid">'+credits.map(c=>'<div class="credit"><b>'+esc(c.title)+'</b><p>'+esc(c.credit)+'</p><div>'+c.links.map(x=>external(x.url,x.label)).join(' · ')+'</div></div>').join('')+'</div></details></section>');
await fs.cp(path.join(root,'assets'),path.join(dest,'assets'),{recursive:true});await fs.copyFile(path.join(root,'src/components/site.css'),path.join(dest,'site.css'));await fs.copyFile(path.join(root,'src/components/embed-bridge.js'),path.join(dest,'embed-bridge.js'));await fs.copyFile(path.join(root,'src/components/module-bridge.js'),path.join(dest,'module-bridge.js'));await fs.copyFile(path.join(root,'src/components/cable-motion.js'),path.join(dest,'cable-motion.js'));await fs.writeFile(path.join(dest,'.nojekyll'),'');console.log('Built '+routes.length+' staging routes; six source articles and local images.');
