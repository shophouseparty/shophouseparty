'use strict';
const ETSY='https://www.etsy.com/shop/ShopHouseparty';
const grid=document.querySelector('#product-grid');
const bundleGrid=document.querySelector('#bundle-grid');
const search=document.querySelector('#search');
const family=document.querySelector('#family');
const count=document.querySelector('#result-count');
const more=document.querySelector('#load-more');
const empty=document.querySelector('#empty-state');
const currentShopFilter=document.querySelector('#current-shop-filter');
const currentShopFilterText=document.querySelector('#current-shop-filter-text');
const dialog=document.querySelector('#detail-dialog');
const dialogContent=document.querySelector('#dialog-content');
const dialogPurchaseLink=document.querySelector('#dialog-purchase-link');
let products=[],bundles=[],section='All',occasionChoice='All',limit=12,returnFocus=null;
let previewIds=[],activeBundleIds=[];
const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const productById=id=>products.find(item=>item.id===id);
const featureOrder=['D03','G02','BD01','M05','B01','M07','P08','A03','G01','M08','DN03','A02'];
// December 10 founder-approved source: G04, M01 and A04 are excluded; review-only safe gallery substitutions G02, M07 and A02.
const initialGalleryLimit=()=>section==='All'&&occasionChoice==='All'&&family.value==='All'&&!search.value.trim()?featureOrder.filter(id=>products.some(p=>p.id===id&&!p.custom)).length:12;
const prettyNames={D08:'Pink Cocktail Collage',P01:'Pizza Eyes',A05:'Pink Disco Collage',BD05:'Pink Birthday Collage',DN05:'Pink Dinner Collage',M05:'Retro Popcorn Balcony',A02:'Green Ransom Note',BD01:'Disco Birthday',D02:'Orange Twist Eyes',D03:'Lime Cocktail Eyes',A01:'Disco Ball Eyes'};
const niceName=p=>prettyNames[p.id]||p.name;
// Final December 10 creative-collection identity overrides obsolete legacy catalog family labels.
const styleFamilies={'Disco Queen':[],'Vintage':[],'Retro':[],'Wildcard':[],'Pink Collage':[]};
const occasionGroups={'Party':['Party'],'Pizza':['Pizza'],'Birthday':['Birthday'],'Drinks':['Drinks'],'Movies':['Movies'],'Games':['Games'],'Dinner':['Dinner']};
const matchesStyle=(product,style)=>style==='All'||product.approvedCollection===style;
const matchesOccasion=(product,occasion)=>occasion==='All'||(occasionGroups[occasion]||[]).includes(product.occasion);
function syncShopTiles(){document.querySelectorAll('[data-shop-occasion]').forEach(btn=>{const active=btn.dataset.shopOccasion===occasionChoice;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active))});document.querySelectorAll('[data-shop-style]').forEach(btn=>{const active=btn.dataset.shopStyle===family.value;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active))})}
function clearSectionTabs(){section='All';document.querySelectorAll('[data-section]').forEach(btn=>{const active=btn.dataset.section==='All';btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active))})}
function goToInvitationEdit(){document.querySelector('#shop').scrollIntoView({behavior:'smooth',block:'start'})}
const colour=p=>p.family==='Pink Collage'?'pink':p.family==='Classic Vintage'?'blue':p.family==='Oxblood Collage'?'red':'green';
function filteredInvitations(){
 const query=search.value.trim().toLowerCase();
 return products.filter(p=>!p.custom&&(section==='All'||p.section===section)&&matchesOccasion(p,occasionChoice)&&matchesStyle(p,family.value)&&[p.name,p.title,p.family,p.approvedCollection,p.occasion,p.section,niceName(p)].join(' ').toLowerCase().includes(query));
}
function renderProducts(){
 const filtered=filteredInvitations();
 const searchTerm=search.value.trim();
 const names=[occasionChoice!=='All'?'Occasion: '+occasionChoice:null,section!=='All'?'Category: '+section:null,family.value!=='All'?'Collection: '+family.value:null,searchTerm?'Search: “'+searchTerm+'”':null].filter(Boolean);
 currentShopFilter.hidden=names.length===0;
 currentShopFilterText.textContent=names.length?'Filtered by '+names.join(' · '):'';
 const shown=filtered.slice(0,limit);
 grid.innerHTML=shown.map(p=>`<article class="product-card"><button class="product-preview" type="button" data-product="${p.id}" aria-label="Preview ${escapeHTML(p.title)}"><img src="${p.image}" alt="${escapeHTML(p.title)}" width="${p.previewSize[0]}" height="${p.previewSize[1]}" loading="lazy"><span class="preview-label">Take a closer look <svg class="arrow-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 16 16 4M4 4h12v12" stroke="currentColor" stroke-width="1.5"/></svg></span></button><div class="product-info"><h3><button class="product-name" type="button" data-product="${p.id}">${escapeHTML(p.title)}</button></h3><div class="product-purchase"><span class="product-price">$5</span><a class="card-link" href="${p.url||ETSY}" target="_blank" rel="noopener">Shop on Etsy</a></div></div></article>`).join('');
 count.textContent=`Showing ${shown.length} of ${filtered.length} ${filtered.length===1?'invitation':'invitations'}${names.length?' matching your filters':''}`;
 more.hidden=filtered.length<=limit;
 if(!more.hidden)more.innerHTML='Show more invitations <span aria-hidden="true">↓</span>';
 empty.hidden=filtered.length!==0;
}
function renderBundles(){
 // Do not feature a bundle when any component is absent from the approved review catalog.\n const ordered=bundles.filter(b=>b.ids.every(id=>productById(id))).sort((a,b)=>(a.id==='BND02'?-1:b.id==='BND02'?1:0));
 bundleGrid.innerHTML=ordered.map(b=>{
  const heroIds=b.id==='BND07'?['D08','P01','BD03','G01','B01','M01','A02','DN05']:b.ids.slice(0,3);
  return `<article class="bundle-card" ${b.id==='BND05'?'id="featured-wildcard-bundle" tabindex="-1"':''}><button type="button" data-bundle="${b.id}" aria-label="Explore ${escapeHTML(b.name)}, ${b.ids.length} designs"><div class="bundle-art">${heroIds.map(id=>{const p=productById(id);return `<img src="${p.image}" alt="${escapeHTML(p.title)}" width="${p.previewSize[0]}" height="${p.previewSize[1]}" loading="lazy">`}).join('')}<span class="bundle-count">${b.ids.length} designs in the collection</span></div><div><h3>${escapeHTML(b.name)} <span aria-hidden="true"><svg class="arrow-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 16 16 4M4 4h12v12" stroke="currentColor" stroke-width="1.5"/></svg></span></h3><p>${escapeHTML(b.line)}</p><p>${b.ids.length} invitations · ${b.formats} · $${b.price} USD</p>${b.id==='BND07'?`<span class="bundle-cta">Explore all ${b.ids.length} designs</span>`:''}</div></button><a class="card-link" href="${b.url}" target="_blank" rel="noopener">${b.url===ETSY?'Explore the Etsy shop':'Shop bundle on Etsy'}</a></article>`;
 }).join('');
}
function openDialog(content,focusClose=true){
 if(!dialog.open){returnFocus=document.activeElement;dialogContent.innerHTML=content;dialog.showModal();document.body.style.overflow='hidden'}else dialogContent.innerHTML=content;
 dialog.scrollTop=0;
 dialogContent.scrollTop=0;
 if(focusClose)dialog.querySelector('.dialog-close').focus({preventScroll:true});
}
function showProduct(id,navigating=false){
 const p=productById(id);if(!p)return;
 if(!previewIds.includes(id))previewIds=products.filter(item=>!item.custom).map(item=>item.id);
 const index=previewIds.indexOf(id);
 const nav=previewIds.length>1?`<nav class="detail-gallery-nav" aria-label="Browse invitations"><button class="detail-gallery-prev" data-preview-step="-1" type="button" aria-label="Previous invitation"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="m14.5 5-7 7 7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="detail-gallery-count" aria-label="Invitation ${index+1} of ${previewIds.length}">${index+1} / ${previewIds.length}</span><button class="detail-gallery-next" data-preview-step="1" type="button" aria-label="Next invitation"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="m9.5 5 7 7-7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></nav>`:'';
 dialog.dataset.productPreview='true';
 dialog.dataset.currentProduct=id;
 dialogPurchaseLink.href=p.url||ETSY;
 openDialog(`<div class="product-detail"><div class="detail-art"><img src="${p.image}" alt="${escapeHTML(p.title)}" width="${p.previewSize[0]}" height="${p.previewSize[1]}">${nav}</div><div class="detail-copy"><p class="eyebrow">Ready to send · $5</p><h2 id="dialog-title">${escapeHTML(p.title)}</h2><p class="detail-text">A very good excuse to come over.<br>Drop the invite into the group chat. Add the where and when in your message. Let your friends take it from there.</p><div class="detail-specs">Group-chat ready. Your invitation arrives as a high-quality 3:4 PNG, designed to enter the group text as is.<br>No physical item or Canva account needed</div><a class="button dark" href="${p.url||ETSY}" target="_blank" rel="noopener">Explore on Etsy <span aria-hidden="true"><svg class="arrow-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 16 16 4M4 4h12v12" stroke="currentColor" stroke-width="1.5"/></svg></span><span class="sr-only"> (opens in a new tab)</span></a><p class="detail-note">Opens the HOUSEPARTY shop. See Etsy for current availability, pricing and included files. This is a preview of the artwork.</p></div></div>`,!navigating);
}
function showBundle(id){
 const b=bundles.find(item=>item.id===id);if(!b)return;
 activeBundleIds=b.ids.filter(productId=>productById(productId));
 delete dialog.dataset.productPreview;
 openDialog(`<div class="bundle-detail"><p class="eyebrow">${b.ids.length} designs · ${escapeHTML(b.formats)}</p><h2 id="dialog-title">${escapeHTML(b.name)}</h2><p>${escapeHTML(b.line)} Every design pictured below is part of this prepared collection.</p><div class="bundle-detail-grid">${b.ids.map(id=>{const p=productById(id);return `<button type="button" class="bundle-item" data-product="${p.id}" aria-label="Preview ${escapeHTML(p.title)}"><img src="${p.image}" alt="${escapeHTML(p.title)}" width="${p.previewSize[0]}" height="${p.previewSize[1]}" loading="lazy"><span>${escapeHTML(p.title)}</span></button>`}).join('')}</div><a class="button dark" href="${b.url||ETSY}" target="_blank" rel="noopener">Explore collections on Etsy <span aria-hidden="true"><svg class="arrow-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 16 16 4M4 4h12v12" stroke="currentColor" stroke-width="1.5"/></svg></span><span class="sr-only"> (opens in a new tab)</span></a><p class="detail-note">Opens the HOUSEPARTY shop. Please check the Etsy listing for current availability, price, delivery format and the final contents.</p></div>`);
}
document.addEventListener('click',event=>{
 const step=event.target.closest('[data-preview-step]');
 if(step&&dialog.open&&dialog.dataset.productPreview==='true'){
  const direction=Number(step.dataset.previewStep);
  const current=previewIds.indexOf(dialog.dataset.currentProduct);
  if(current>=0&&previewIds.length>1){
   const next=(current+direction+previewIds.length)%previewIds.length;
   showProduct(previewIds[next],true);
   dialog.querySelector('[data-preview-step="'+direction+'"]')?.focus({preventScroll:true});
  }
  return;
 }
 const product=event.target.closest('[data-product]');if(product){
  if(grid.contains(product))previewIds=filteredInvitations().map(p=>p.id);
  else if(dialog.contains(product)&&activeBundleIds.includes(product.dataset.product))previewIds=[...activeBundleIds];
  else previewIds=products.filter(p=>!p.custom).map(p=>p.id);
  showProduct(product.dataset.product);return}
 const bundle=event.target.closest('[data-bundle]');if(bundle){showBundle(bundle.dataset.bundle);return}
 const bundleScrollTile=event.target.closest('[data-bundle-scroll]');if(bundleScrollTile){const target=document.querySelector('#featured-wildcard-bundle')||document.querySelector('#bundles');if(target)target.scrollIntoView({behavior:'smooth',block:'start'});return}
 const customizeTile=event.target.closest('[data-customize-tile]');if(customizeTile){document.querySelector('#custom').scrollIntoView({behavior:'smooth',block:'start'});return}
 const occasionTile=event.target.closest('[data-shop-occasion]');if(occasionTile){occasionChoice=occasionTile.dataset.shopOccasion;family.value='All';search.value='';clearSectionTabs();limit=initialGalleryLimit();syncShopTiles();renderProducts();goToInvitationEdit();return}
 const styleTile=event.target.closest('[data-shop-style]');if(styleTile){family.value=styleTile.dataset.shopStyle;occasionChoice='All';search.value='';clearSectionTabs();limit=initialGalleryLimit();syncShopTiles();renderProducts();goToInvitationEdit();return}
 const tab=event.target.closest('[data-section]');if(tab){section=tab.dataset.section;occasionChoice='All';limit=initialGalleryLimit();syncShopTiles();document.querySelectorAll('[data-section]').forEach(button=>{const active=button===tab;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});renderProducts()}
});
search.addEventListener('input',()=>{limit=initialGalleryLimit();renderProducts()});
family.addEventListener('change',()=>{limit=initialGalleryLimit();syncShopTiles();renderProducts()});
more.addEventListener('click',()=>{const previous=grid.children.length;limit+=12;renderProducts();grid.children[previous]?.querySelector('button')?.focus({preventScroll:true})});
document.querySelector('#clear-current-filter').addEventListener('click',()=>{search.value='';family.value='All';occasionChoice='All';clearSectionTabs();limit=initialGalleryLimit();syncShopTiles();renderProducts();goToInvitationEdit()});
document.querySelector('#reset-filters').addEventListener('click',()=>{search.value='';family.value='All';occasionChoice='All';syncShopTiles();document.querySelector('[data-section="All"]').click();search.focus()});
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{document.body.style.overflow='';delete dialog.dataset.currentProduct;returnFocus?.focus({preventScroll:true})});
dialog.addEventListener('keydown',event=>{
 if(dialog.dataset.productPreview!=='true'||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,textarea,select'))return;
 const direction=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
 if(!direction||previewIds.length<2)return;
 event.preventDefault();
 const current=previewIds.indexOf(dialog.dataset.currentProduct);
 if(current>=0){
  showProduct(previewIds[(current+direction+previewIds.length)%previewIds.length],true);
  dialog.querySelector('[data-preview-step="'+direction+'"]')?.focus({preventScroll:true});
 }
});
const menuButton=document.querySelector('.menu-toggle'),nav=document.querySelector('#main-nav');
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menuButton.querySelector('span').textContent=open?'−':'+'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menuButton.setAttribute('aria-expanded','false');nav.classList.remove('open');menuButton.querySelector('span').textContent='+'}));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){menuButton.click();menuButton.focus()}});
fetch('catalog.json').then(response=>{if(!response.ok)throw new Error('Catalogue unavailable');return response.json()}).then(data=>{
 products=data.products.sort((a,b)=>{const ai=featureOrder.indexOf(a.id),bi=featureOrder.indexOf(b.id);return (ai<0?100:ai)-(bi<0?100:bi)});bundles=data.bundles;
 limit=initialGalleryLimit();
 family.innerHTML='<option value="All">All styles</option>'+Object.keys(styleFamilies).map(f=>`<option value="${escapeHTML(f)}">${escapeHTML(f)}</option>`).join('');
 renderProducts();renderBundles();
}).catch(()=>{count.textContent='The catalogue could not load.';grid.innerHTML=`<p>Please refresh to try again, or <a href="${ETSY}">explore the invitations on Etsy</a>.</p>`;more.hidden=true});
