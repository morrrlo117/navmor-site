const $=s=>document.querySelector(s);
const assetUrl=src=>new URL(src,import.meta.url).href;
export const galleryFrames=[
 {src:'assets/gallery/frame-1.webp',caption:'Пустошь'},
 {src:'assets/gallery/frame-2.webp',caption:'Заброшенный узел'},
 {src:'assets/gallery/frame-3.webp',caption:'Создание Сети'},
 {src:'assets/gallery/frame-4.webp',caption:'Герой в броне'}
];

export function mountGallery({getInitialIndex=()=>0,onOpen=()=>{},onClose=()=>{}}={}){
const galleryDialog=$('#gallery'),galleryImage=$('#gallery-image'),galleryCaption=$('#gallery-caption'),galleryCount=$('#gallery-count'),galleryThumbs=$('#gallery-thumbs');
let galleryIndex=0,returnFocus=null;
function setGallery(index){
 galleryIndex=(index+galleryFrames.length)%galleryFrames.length;
 const f=galleryFrames[galleryIndex];galleryImage.src=assetUrl(f.src);galleryImage.alt=f.caption;galleryCaption.textContent=f.caption;
 galleryCount.textContent=String(galleryIndex+1).padStart(2,'0')+' / '+String(galleryFrames.length).padStart(2,'0');
 galleryThumbs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===galleryIndex)));
}
galleryFrames.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',f.caption);const im=document.createElement('img');im.src=assetUrl(f.src);im.alt='';b.append(im);b.addEventListener('click',()=>setGallery(i));galleryThumbs.append(b)});
function openGallery(e){returnFocus=e.currentTarget;setGallery(getInitialIndex());onOpen();galleryDialog.showModal();$('#gallery-close').focus()}
document.querySelectorAll('[data-node="gallery"]').forEach(b=>b.addEventListener('click',openGallery));
$('#gallery-close').addEventListener('click',()=>galleryDialog.close());$('#gallery-prev').addEventListener('click',()=>setGallery(galleryIndex-1));$('#gallery-next').addEventListener('click',()=>setGallery(galleryIndex+1));
galleryDialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();setGallery(galleryIndex-1)}if(e.key==='ArrowRight'){e.preventDefault();setGallery(galleryIndex+1)}});
galleryDialog.addEventListener('close',()=>{if(returnFocus)returnFocus.focus();returnFocus=null;onClose()});
galleryDialog.addEventListener('click',e=>{if(e.target===galleryDialog){const r=galleryDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)galleryDialog.close()}});
return galleryDialog;
}
