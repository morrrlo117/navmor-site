/* NAVMOR public page bridge. It sends only a same-site route or content height. */
(()=>{
'use strict';
const allowedParents=new Set(['https://navmor.ru','https://www.navmor.ru']);
let parentOrigin=null;
try{const ref=new URL(document.referrer);if(allowedParents.has(ref.origin)&&window.parent!==window)parentOrigin=ref.origin}catch{}
const routeBase=new URL(document.querySelector('meta[name=navmor-pages-base]').content,location.href);
const allowedRoutes=new Set(JSON.parse(document.querySelector('meta[name=navmor-routes]').content));
function resolve(target){
 let u;try{u=new URL(target,location.href)}catch{return null}
 if(u.origin!==routeBase.origin||!u.pathname.startsWith(routeBase.pathname)||u.search||u.hash)return null;
 const suffix=u.pathname.slice(routeBase.pathname.length).replace(/\/$/,'');
 return allowedRoutes.has(suffix)?(suffix?'/'+suffix:'/'):null;
}
window.navmorNavigate=target=>{
 const route=resolve(target);if(!route)return;
 if(parentOrigin)window.parent.postMessage({type:'navmor:navigate',path:route},parentOrigin);
 else location.assign(new URL(target,location.href));
};
document.addEventListener('click',event=>{
 const a=event.target.closest?.('a[href]');if(!a||!parentOrigin||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const route=resolve(a.getAttribute('href'));if(route){event.preventDefault();window.parent.postMessage({type:'navmor:navigate',path:route},parentOrigin);}
});
if(!parentOrigin)return;
document.documentElement?.classList.add('navmor-embedded');
let prev=0;
function height(){const h=Math.ceil(document.body.getBoundingClientRect().height);if(h>=320&&h<=30000&&h!==prev){prev=h;window.parent.postMessage({type:'navmor:height',height:h},parentOrigin)}}
const observer=new ResizeObserver(height);observer.observe(document.body);window.addEventListener('load',height);height();
})();
