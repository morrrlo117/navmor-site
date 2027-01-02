const $=s=>document.querySelector(s);
const assetUrl=src=>new URL(src,import.meta.url).href;
// Original four frames are retained for the animated monitor and as an offline fallback.
export const galleryFrames=[
 {src:'assets/gallery/frame-1.webp',caption:'Пустошь'},
 {src:'assets/gallery/frame-2.webp',caption:'Заброшенный узел'},
 {src:'assets/gallery/frame-3.webp',caption:'Создание Сети'},
 {src:'assets/gallery/frame-4.webp',caption:'Герой в броне'}
];
export const GALLERY_API='https://api.github.com/repos/morrrlo117/navmor-site/contents/gallery?ref=main';
const RAW='https://raw.githubusercontent.com/morrrlo117/navmor-site/main/gallery/';
const CACHE_KEY='navmor-gallery-v2',TTL=120000,MAX_BYTES=25*1024*1024;
const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'});
const supported=/\.(?:png|jpe?g|webp|gif|avif)$/i;
function validEntry(x){
 return x?.type==='file'&&typeof x.name==='string'&&x.name.length<=240&&!/[\/\\\x00-\x1f]/.test(x.name)&&supported.test(x.name)&&x.path==='gallery/'+x.name&&Number.isSafeInteger(x.size)&&x.size>0&&x.size<=MAX_BYTES&&/^[a-f0-9]{40}$/i.test(x.sha||'');
}
function cleanEntries(data){
 if(!Array.isArray(data))return [];
 const seen=new Set(),out=[];
 for(const x of data.slice(0,1000))if(validEntry(x)&&!seen.has(x.name)){seen.add(x.name);out.push({type:'file',name:x.name,path:x.path,size:x.size,sha:x.sha});}
 return out.sort((a,b)=>collator.compare(a.name,b.name)||a.name.localeCompare(b.name));
}
export function parseGalleryListing(data){
 return cleanEntries(data).map(x=>({src:RAW+encodeURIComponent(x.name)+'?v='+x.sha,caption:x.name.replace(supported,'').replace(/^\d+[-_. ]*/,'').replace(/[_-]+/g,' ').trim()||'Артбук'}));
}
function browserStorage(){try{return globalThis.sessionStorage}catch{return null}}
export function createGalleryCatalog({fetcher=globalThis.fetch,storage=browserStorage(),clock=Date.now}={}){
 let cached=null,pending=null,retryAfter=0;
 try{const c=JSON.parse(storage?.getItem(CACHE_KEY)||'null');if(c&&Array.isArray(c.entries)&&Number.isFinite(c.at)&&c.at<=clock()){cached={at:c.at,entries:cleanEntries(c.entries)};}}catch{}
 return async function load(){
  const now=clock();if(cached&&now-cached.at<TTL)return parseGalleryListing(cached.entries);
  if(pending)return pending;
  if(now<retryAfter||typeof fetcher!=='function')return parseGalleryListing(cached?.entries||[]);
  retryAfter=now+TTL;
  pending=(async()=>{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
   try{
    const response=await fetcher(GALLERY_API,{credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer',signal:controller.signal,headers:{Accept:'application/vnd.github+json'}});
    if(!response.ok)throw Error('catalog unavailable');const supplied=await response.json();if(!Array.isArray(supplied))throw Error('invalid catalog');
    cached={at:clock(),entries:cleanEntries(supplied)};
    try{storage?.setItem(CACHE_KEY,JSON.stringify(cached))}catch{}
    return parseGalleryListing(cached.entries);
   }catch{return parseGalleryListing(cached?.entries||[])}finally{clearTimeout(timer);pending=null}
  })();
  return pending;
 };
}
export function mountGallery({getInitialIndex=()=>0,onOpen=()=>{},onClose=()=>{}}={}){
 const galleryDialog=$('#gallery'),galleryImage=$('#gallery-image'),galleryCaption=$('#gallery-caption'),galleryCount=$('#gallery-count'),galleryThumbs=$('#gallery-thumbs');
 const loadCatalog=createGalleryCatalog();
 let frames=galleryFrames.slice(),galleryIndex=0,returnFocus=null,request=0;
 function setGallery(index){
  galleryIndex=(index%frames.length+frames.length)%frames.length;
  const f=frames[galleryIndex];galleryImage.src=assetUrl(f.src);galleryImage.alt=f.caption;galleryCaption.textContent=f.caption;
  galleryCount.textContent=String(galleryIndex+1).padStart(2,'0')+' / '+String(frames.length).padStart(2,'0');
  galleryThumbs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===galleryIndex)));
  // Keep the active thumbnail inside the horizontal strip, not at an offscreen position.
  const active=galleryThumbs.children[galleryIndex];if(active){const left=active.offsetLeft-galleryThumbs.offsetLeft;if(left<galleryThumbs.scrollLeft||left+active.offsetWidth>galleryThumbs.scrollLeft+galleryThumbs.clientWidth)galleryThumbs.scrollLeft=Math.max(0,left-galleryThumbs.clientWidth/2+active.offsetWidth/2);}
 }
 function renderThumbs(){
  galleryThumbs.replaceChildren();
  frames.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',f.caption);const im=document.createElement('img');im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';im.src=assetUrl(f.src);im.alt='';b.append(im);b.addEventListener('click',()=>setGallery(i));galleryThumbs.append(b)});
 }
 function applyCatalog(catalog){
  const next=catalog.length?catalog:galleryFrames,current=frames[galleryIndex];
  if(frames.length===next.length&&frames.every((f,i)=>f.src===next[i].src&&f.caption===next[i].caption))return;
  frames=next.slice();let i=frames.findIndex(f=>f.src===current?.src||f.caption===current?.caption);if(i<0)i=Math.min(galleryIndex,frames.length-1);renderThumbs();if(galleryDialog.open)setGallery(i);else galleryIndex=i;
 }
 galleryImage.referrerPolicy='no-referrer';galleryImage.addEventListener('error',()=>{const fallback=assetUrl(galleryFrames[0].src);if(galleryImage.src!==fallback){galleryImage.src=fallback;galleryCaption.textContent=frames[galleryIndex].caption+' · временно недоступно'}});
 renderThumbs();setGallery(0);
 function openGallery(e){returnFocus=e.currentTarget;setGallery(Math.min(getInitialIndex(),frames.length-1));onOpen();galleryDialog.showModal();$('#gallery-close').focus();const token=++request;void loadCatalog().then(c=>{if(token===request)applyCatalog(c)})}
 document.querySelectorAll('[data-node="gallery"]').forEach(b=>b.addEventListener('click',openGallery));
 $('#gallery-close').addEventListener('click',()=>galleryDialog.close());$('#gallery-prev').addEventListener('click',()=>setGallery(galleryIndex-1));$('#gallery-next').addEventListener('click',()=>setGallery(galleryIndex+1));
 galleryDialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();setGallery(galleryIndex-1)}if(e.key==='ArrowRight'){e.preventDefault();setGallery(galleryIndex+1)}});
 galleryDialog.addEventListener('close',()=>{if(returnFocus)returnFocus.focus();returnFocus=null;onClose()});
 galleryDialog.addEventListener('click',e=>{if(e.target===galleryDialog){const r=galleryDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)galleryDialog.close()}});
 return galleryDialog;
}
