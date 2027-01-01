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
function nav(route,base){return '<header class="site-header"><a class="brand-lockup" href="'+base+'" aria-label="НавьМор — главная"><img src="'+base+'assets/images/brand/emblem.jpg" width="48" height="48" alt=""><b>NAV’MOR</b></a><nav class="site-nav" aria-label="Разделы сайта">'+site.navigation.map(n=>'<a href="'+esc(url(n.route,base))+'"'+((n.route===route||route==='mobile'&&!n.route)?' aria-current="page"':'')+'>'+esc(n.title)+'</a>').join('')+'</nav><a class="header-cta" href="'+esc(site.links.telegram)+'" target="_blank" rel="noopener noreferrer">Дневник ↗</a></header>'}
function footer(base){return '<footer class="site-footer"><div class="footer-inner"><small>© НавьМор · Все права принадлежат владельцу</small></div></footer>'}
function breadcrumbs(route,title,base){if(!route||route==='mobile')return '';return '<nav class="breadcrumbs" aria-label="Хлебные крошки"><ol><li><a href="'+base+'">Главная</a></li>'+(route.startsWith('lore-')?'<li><a href="'+base+'about/">Лор</a></li>':'')+'<li aria-current="page">'+esc(title)+'</li></ol></nav>'}
function page(route,title,body){const base=route?'../':'./';return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#110f0d"><meta name="navmor-pages-base" content="'+base+'"><meta name="navmor-routes" content="'+esc(JSON.stringify(routes))+'"><title>'+esc(title)+' | НавьМор — тестовая сборка</title><link rel="icon" href="'+base+'assets/images/brand/emblem.jpg"><link rel="stylesheet" href="'+base+'site.css'+((!route||route==='mobile')?'?v=painted-motion4':'?v=ambient-type3')+'"></head><body><a class="skip-link" href="#main-content">К содержанию</a>'+nav(route,base)+'<main id="main-content">'+breadcrumbs(route,title,base)+body+'</main>'+footer(base)+'<script src="'+base+'embed-bridge.js"></script><script src="'+base+'module-bridge.js'+(route==='labbunker'?'?v=2':'')+'"></script>'+((!route||route==='mobile')?'<script src="'+base+'cable-motion.js?v=1"></script>':'')+'</body></html>'}
async function put(route,title,body){const dir=path.join(dest,route);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),page(route,title,body));}
let home=await read('src/fragments/home.html');
// On the staging site, keep the built-in static mobile fallback instead of redirecting off the preview.
const redirect=/<script>\s*\(function\(\)\{[\s\S]*?window\.location\.href\s*=\s*"https:\/\/navmor\.ru\/mobile";[\s\S]*?<\/script>/;
if(!redirect.test(home))throw Error('Missing expected mobile redirect');
home=localize(home.replace(redirect,''),'./');
for(const [oldRoute,newRoute] of [['/about','about'],['/soundtrack','soundtrack'],['https://navmor.ru/contacts','contacts'],['/polden-game','polden-game']]){
 const old='data-url="'+oldRoute+'"';if(!home.includes(old))throw Error('Missing hotspot '+oldRoute);home=home.replace(old,'data-url="'+url(newRoute,'./')+'"');
}
home=home.replaceAll('window.location.href = url;', 'window.navmorNavigate(url);').replace('Открыть раздел «Что такое НавьМор»','Открыть саундтрек').replace('Открыть раздел «Тестировать игру»','Открыть консоль излучателя');
const labNodeMarker=/<\/div>\s*<!-- =========================================\s*СТАТИЧНАЯ ВЕРСИЯ ДЛЯ ТЕЛЕФОНА/;
if(!labNodeMarker.test(home))throw Error('Missing end of interactive scene');
// New raster inserts preserve the author's full background and pupil.
const flask=await read('src/components/lab-vessel.html');
const eyelids=await read('src/components/eye-lids.html');
const ambient=await read('src/components/scene-ambient.html');
home=home.replace(labNodeMarker,m=>ambient+eyelids+flask+m);
// An iframe can start at a narrow width, then grow after layout. Bind once when the desktop viewport is ready.
home=home.replace(/<script>\s*\(function \(\) \{([\s\S]*?)\}\)\(\);\s*<\/script>/,(_,body)=>{
 const gate=/const isPhone =\s*window\.matchMedia\(\s*'\(max-width: 700px\)'\s*\)\.matches;\s*if \(isPhone\) return;/;
 if(!gate.test(body))throw Error('Missing original scene viewport guard');
 body=body.replace(gate,'').replace('const idleHintMinDelay = 500;', 'const idleHintMinDelay = 8500;').replace('const idleHintMaxDelay = 3;', 'const idleHintMaxDelay = 17000;').replace('if (pupil) {',"if (pupil && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {");
 return '<script>(function(){const viewport=window.matchMedia("(min-width: 701px)");let started=false;function start(){if(started||!viewport.matches)return;started=true;'+body+'}viewport.addEventListener("change",start);window.addEventListener("resize",start);window.addEventListener("load",start,{once:true});start();})();</script>';
});

function homeIntro(){return '<section class="site-card home-intro"><p class="site-kicker">ПОЛУКООПЕРАТИВНАЯ НАСТОЛЬНАЯ ИГРА / DARK BIO-TECH</p><h1>НавьМор</h1><p class="lede">Мир, в котором Сеть стала живой, а человек уже не может быть уверен, кем он остался. Собирайте фрагменты кода, выживайте вместе и решайте, чему доверять.</p><p class="development-label"><span></span> Игра в разработке · настольная и будущая цифровая версии</p></section>'}
const scene='<section class="scene-shell" aria-label="Интерактивные терминалы"><div class="scene-caption"><span><i></i> СЕТЬ / ВХОДНОЙ УЗЕЛ</span><span class="desktop-hint">Найдите пять терминалов на сцене</span><span class="mobile-hint">Выберите узел в меню</span></div>'+home+'</section>';
await put('','Главная',scene+homeIntro());
await put('mobile','НавьМор',scene.replaceAll('="./','="../')+homeIntro());
let lore=localize(await read('src/fragments/lore-heroes.html'),'../');
for(const hero of site.lore){const old='href="/'+hero.route+'"';if(!lore.includes(old)&&hero.route!=='lore-set-nav-navmor')throw Error('Missing lore route '+hero.route);lore=lore.replace(old,'href="'+url(hero.route,'../')+'"');}
function cover(a){return a.blocks.find(b=>b.kind==='image')?.src}
await put('about','Лор','<div class="scene-shell lore-fresco"><div class="scene-caption"><span><i></i> АРХИВ / ПЯТЬ ГЕРОЕВ</span><span>Выберите силуэт</span></div>'+lore+'</div><section class="site-card lore-index"><p class="site-kicker">АРХИВ СЕТИ / ЛОР</p><h1>Мир и герои НавьМора</h1><p>Записи из мира, поглощённого Сетью.</p><div class="lore-cards">'+articles.map((a,i)=>'<a class="lore-card" href="../'+esc(a.route)+'/"><img src="../'+esc(cover(a))+'" alt="'+esc(site.lore[i].title)+'" loading="lazy"><div><span class="site-kicker">'+(i===5?'ИСТОРИЯ СЕТИ':'ГЕРОЙ · '+String(i+1).padStart(2,'0'))+'</span><h2>'+esc(site.lore[i].title)+'</h2><span>Читать историю →</span></div></a>').join('')+'</div></section>');
function imageBlock(src,caption,alt){return '<figure class="lore-figure"><img src="../'+esc(src)+'" alt="'+esc(alt||caption||'Иллюстрация НавьМора')+'" loading="lazy" decoding="async">'+(caption?'<figcaption>'+esc(caption)+'</figcaption>':'')+'</figure>'}
function renderArticle(a){return a.blocks.map(b=>b.kind==='text'?b.text.split(/\n\n+/).map(p=>'<p>'+esc(p).replaceAll('\n','<br>')+'</p>').join(''):b.kind==='image'?imageBlock(b.src,b.caption,a.title):b.kind==='gallery'?'<div class="lore-gallery">'+b.images.map(s=>imageBlock(s,'','Иллюстрация Сети')).join('')+'</div>':(()=>{throw Error('Unknown lore block')})()).join('')}
for(const a of articles)await put(a.route,a.title,'<article class="site-card article"><a class="back-link" href="../about/">← Все истории</a><p class="site-kicker">АРХИВ СЕТИ / ЛОР</p><h1>'+esc(a.title)+'</h1>'+renderArticle(a)+'<div class="article-related"><h2>Другие истории</h2><ul class="site-list">'+site.lore.filter(x=>x.route!==a.route).map(h=>'<li><a href="../'+esc(h.route)+'/">'+esc(h.title)+'</a></li>').join('')+'</ul></div></article>');
await put('contacts','Контакты','<section class="site-card"><h1>Контакты</h1><p>«НавьМор» сейчас находится в разработке.</p><p>За ходом разработки и анонсами тестирования можно следить в официальном Telegram-канале.</p><ul class="site-list">'+[['Telegram','telegram'],['Instagram','instagram'],['Threads','threads']].map(([n,k])=>'<li><a href="'+esc(site.links[k])+'" target="_blank" rel="noopener noreferrer">'+n+'</a></li>').join('')+'</ul></section>');
await put('labbunker','Лаборатория','<section class="site-card module-intro"><p class="site-kicker">ИИ-ЛАБОРАТОРИЯ / ОТКРЫТЫЙ КОНТУР</p><h1>Лаборатория</h1><p>Публичная витрина бункера и подтверждённый снимок разработки. Никаких инструментов управления.</p></section><iframe id="navmor-bunker-frame" class="site-frame" src="'+esc(site.links.bunker+'?layout=3')+'" title="ИИ-лаборатория НавьМора" sandbox="allow-scripts allow-same-origin"></iframe>');
const credits=JSON.parse(await read('src/content/emitter-credits.json'));
const external=(u,label)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const audioFrame=(id,src,title)=>'<iframe id="'+id+'" class="module-frame audio-module" src="'+esc(src)+'" title="'+esc(title)+'" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>';
await put('soundtrack','Саундтрек','<section class="site-card module-intro"><p class="site-kicker">АУДИО / АРХИВ</p><h1>Саундтрек</h1><p>Звуковой мир НавьМора. Выберите композицию в оригинальном аудиоархиве.</p></section><div class="module-wrap">'+audioFrame('navmor-audio-frame',site.links.soundtrack+'?v=mono1','НавьМор — аудиоархив')+audioFrame('navmor-resources-frame',new URL('credits.html',site.links.soundtrack).href+'?v=mono1','НавьМор — ресурсы и атрибуции')+'</div>');
await put('polden-game','Консоль излучателя','<section class="site-card module-intro"><p class="site-kicker">ПОЛДЕНЬ / ИНТЕРАКТИВНАЯ СЦЕНА</p><h1>Консоль излучателя</h1><p>Интерактивный фрагмент мира НавьМора.</p></section><div class="module-wrap"><iframe class="module-frame emitter-module" src="'+esc(site.links.emitter+'?v=mono1')+'" title="Полдень — интерактивная сцена" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" allowfullscreen></iframe></div><section class="site-card"><p class="site-kicker">AUDIO / ATTRIBUTIONS</p><h2>Ресурсы системы</h2><details><summary>Атрибуции использованных аудиоматериалов ('+credits.length+')</summary><div class="credits-grid">'+credits.map(c=>'<div class="credit"><b>'+esc(c.title)+'</b><p>'+esc(c.credit)+'</p><div>'+c.links.map(x=>external(x.url,x.label)).join(' · ')+'</div></div>').join('')+'</div></details></section>');
await fs.cp(path.join(root,'assets'),path.join(dest,'assets'),{recursive:true});await fs.copyFile(path.join(root,'src/components/site.css'),path.join(dest,'site.css'));await fs.copyFile(path.join(root,'src/components/embed-bridge.js'),path.join(dest,'embed-bridge.js'));await fs.copyFile(path.join(root,'src/components/module-bridge.js'),path.join(dest,'module-bridge.js'));await fs.copyFile(path.join(root,'src/components/cable-motion.js'),path.join(dest,'cable-motion.js'));await fs.writeFile(path.join(dest,'.nojekyll'),'');console.log('Built '+routes.length+' staging routes; six source articles and local images.');
