import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));const dist=path.join(root,'dist');
let routes=['','about','contacts','labbunker','soundtrack','polden-game','mobile','lore-shtopalshik','lore-polden','lore-extractor','lore-integrator','lore-slomshik','lore-set-nav-navmor'];
for(const route of routes){let f=path.join(dist,route,'index.html');const html=await fs.readFile(f,'utf8');assert(html.includes('noindex,nofollow'));assert(html.includes('aria-label="Разделы сайта"'));assert(html.includes('site-footer'));for(const m of html.matchAll(/(?:href|data-url)="(\.\.?\/[^"]*)"/g)){const rel=m[1].split(/[?#]/,1)[0];const p=path.resolve(path.dirname(f),rel.endsWith('/')?'relative-placeholder':rel);const lookup=rel.endsWith('/')?path.resolve(path.dirname(f),rel,'index.html'):p;assert(lookup.startsWith(dist));await fs.access(lookup);}}
const h=await fs.readFile(path.join(dist,'index.html'),'utf8');assert(!h.includes('window.location.href = "https://navmor.ru/mobile"'));assert.equal([...h.matchAll(/class="node" data-node=/g)].length,6);
const l=await fs.readFile(path.join(dist,'about/index.html'),'utf8');assert.equal([...l.matchAll(/data-hero="/g)].length,5);
const b=await fs.readFile(path.join(dist,'labbunker/index.html'),'utf8');assert(b.includes('sandbox="allow-scripts allow-same-origin"'));assert(!b.includes('/api/'));console.log('PASS: 13 route files, relative internal links, six home hotspots, five hero labels, isolated bunker embed.');
