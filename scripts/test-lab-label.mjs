import fs from 'node:fs/promises';import vm from 'node:vm';import assert from 'node:assert/strict';
for(const route of ['', 'mobile/']){
 const html=await fs.readFile(new URL('../dist/'+route+'index.html',import.meta.url),'utf8');
 assert(html.includes('class="navmor-menu-label lab-node-label" data-label="ЛАБОРАТОРИЯ" aria-hidden="true"'));
 assert(html.includes('color: #d8a866'));assert(html.includes('navmor-text-cursor 0.62s steps(1, end) infinite'));
 const script=html.match(/<script>(\(function\(\)\{const viewport=[\s\S]*?)<\/script>/)[1];
 let now=0,id=0,queue=new Map(),events={},classes=new Set();const label={textContent:'',dataset:{label:'ЛАБОРАТОРИЯ'},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)}};
 const lab={addEventListener:(k,fn)=>events[k]=fn},viewport={matches:true,addEventListener(){}},reduced={matches:false};
 const win={matchMedia:q=>q.includes('min-width:')?viewport:q.includes('prefers-reduced')?reduced:{matches:true},addEventListener(){},setTimeout(fn,delay){queue.set(++id,{fn,at:now+delay});return id},clearTimeout(i){queue.delete(i)}};
 const eye={closest:()=>null,querySelector:s=>s==='.navmor-lab-node'?lab:s==='.lab-node-label'?label:null,querySelectorAll:()=>[]};
 const document={getElementById:()=>eye,readyState:'loading',addEventListener(){}};
 vm.runInNewContext(script,{window:win,document,requestAnimationFrame:()=>1});
 function advance(ms){const end=now+ms;while(true){const p=[...queue.entries()].sort((a,b)=>a[1].at-b[1].at)[0];if(!p||p[1].at>end)break;now=p[1].at;queue.delete(p[0]);p[1].fn();}now=end;}
 events.mouseenter();assert(classes.has('is-visible'));assert.equal(label.textContent,'');advance(100);assert.equal(label.textContent,'Л');advance(82*2);assert.equal(label.textContent,'ЛАБ');advance(1000);assert.equal(label.textContent,'ЛАБОРАТОРИЯ');
 events.focus();events.mouseleave();advance(1000);assert.equal(label.textContent,'ЛАБОРАТОРИЯ');events.blur();advance(450);assert.equal(label.textContent,'ЛАБОРАТОРИ');advance(32*12);assert.equal(label.textContent,'');assert(!classes.has('is-visible'));
 events.mouseenter();advance(100);events.mouseleave();events.mouseenter();advance(1000);assert.equal(label.textContent,'ЛАБОРАТОРИЯ');events.mouseleave();advance(1000);assert.equal(label.textContent,'');
 reduced.matches=true;events.focus();assert.equal(label.textContent,'ЛАБОРАТОРИЯ');events.blur();assert.equal(label.textContent,'');assert(!classes.has('is-visible'));
}
const css=await fs.readFile(new URL('../dist/site.css',import.meta.url),'utf8');assert(css.includes('.navmor-lab-node .lab-node-label'));assert(!css.includes('color:#d4efaa'));console.log('PASS: identical terminal style, timed typing/erasing, hover/focus interlock, fast reentry, reduced motion on both home routes.');
