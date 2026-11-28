'use strict';
const MENU = [
  {id:'ajo', name:'Ajo', description:'Cremoso y con el sabor clásico del ajo.'},
  {id:'xcatik', name:'Xcatik', description:'Queso crema con el toque del chile xcatik, un sabor muy yucateco.'},
  {id:'chipotle', name:'Chipotle', description:'El ahumado del chipotle y un toque picante en una base cremosa.'},
  {id:'queso-de-bola', name:'Queso de bola', description:'Cremoso, con el sabor característico del queso de bola.'}
];
const SIZES = [{id:'cuarto', name:'250 g', price:50},{id:'kilo', name:'1 kg', price:200}];
const PHONE = '529995432893';
const MAX_PER_ITEM = 30;
const KEY = 'conchy-pedido-v1';
const mxn = n => '$' + new Intl.NumberFormat('es-MX').format(n);
function lines(cart) {
  return MENU.flatMap(product => SIZES.map(size => {
    const key = product.id+':'+size.id;
    return {key,product,size,qty:cart[key]||0};
  })).filter(l => l.qty>0);
}
function safeCart(raw) {
  const cart = {};
  for (const p of MENU) for (const s of SIZES) {
    const key = p.id+':'+s.id;
    const qty = raw?.[key];
    if (Number.isInteger(qty) && qty>=1 && qty<=MAX_PER_ITEM) cart[key]=qty;
  }
  return cart;
}
function subtotal(cart){return lines(cart).reduce((sum,l)=>sum+l.qty*l.size.price,0);}
function orderLink(cart,note='') {
  const items=lines(cart);
  if(!items.length)return null;
  const clean=note.trim().replace(/[\r\n]+/g,' ').slice(0,180);
  const msg=['¡Hola, Doña Conchy! Quiero hacer un pedido:', '',
    ...items.map(({product,size,qty})=>`• ${qty} × ${product.name} (${size.name}) — ${mxn(qty*size.price)}`),
    '',`Subtotal de dips: ${mxn(subtotal(cart))} MXN`,
    ...(clean?[`Fecha o comentario: ${clean}`]:[]),'¿Me confirmas disponibilidad y cómo recibirlo?'].join('\n');
  return 'https://wa.me/'+PHONE+'?text='+encodeURIComponent(msg);
}
if(typeof module!=='undefined')module.exports={MENU,SIZES,safeCart,lines,subtotal,orderLink};
if(typeof document!=='undefined') {
  const $=s=>document.querySelector(s);
  let cart={};
  try{cart=safeCart(JSON.parse(localStorage.getItem(KEY)));}catch{}
  const cartEl=$('#items'), wa=$('#whatsapp'), note=$('#note');
  const menu=$('#catalog');
  const addedTimers=new WeakMap();
  menu.innerHTML=MENU.map(({id,name,description})=>`<article class="card"><img src="fotos/${id}.webp" alt="Dip de ${name} de Doña Conchy" width="500" height="385" loading="lazy"><div class="card-content"><h3>${name}</h3><p class="flavor-description">${description}</p><div class="sizes" role="group" aria-label="Presentación de ${name}">${SIZES.map((s,i)=>`<button type="button" data-size="${s.id}" aria-pressed="${i===0}">${s.name}<small>${mxn(s.price)}</small></button>`).join('')}</div><button type="button" class="button" data-add="${id}" aria-label="Agregar dip de ${name}">Agregar</button></div></article>`).join('');
  const link=()=>{
    const url=orderLink(cart,note.value);
    if(url){wa.href=url;wa.removeAttribute('aria-disabled');}
    else{wa.removeAttribute('href');wa.setAttribute('aria-disabled','true');}
  };
  function render() {
    const items=lines(cart);
    const count=items.reduce((sum,l)=>sum+l.qty,0);
    for(const el of document.querySelectorAll('[data-count]'))el.textContent=count;
    $('#total').textContent=$('#quick-total').textContent=mxn(subtotal(cart));
    $('#quick').hidden=!count;
    cartEl.innerHTML=items.length?items.map(({key,product,size,qty})=>`<div class="line"><div><strong>${product.name}</strong><small>${size.name} · ${mxn(size.price)} c/u</small></div><div class="stepper"><button type="button" data-step="-1" data-key="${key}" aria-label="Quitar uno de ${product.name}, ${size.name}">−</button><output aria-label="Cantidad">${qty}</output><button type="button" data-step="1" data-key="${key}" aria-label="Añadir uno de ${product.name}, ${size.name}" ${qty===MAX_PER_ITEM?'disabled':''}>+</button></div></div>`).join(''):'<p class="cart-empty">Todavía no has agregado ningún dip.</p>';
    link();
  }
  function update(key, delta){
    const next=(cart[key]||0)+delta;
    if(next>MAX_PER_ITEM){$('#status').textContent='Para más unidades de la misma presentación, consúltanos por WhatsApp.';return false;}
    if(next>0)cart[key]=next;else delete cart[key];
    try{if(Object.keys(cart).length)localStorage.setItem(KEY,JSON.stringify(cart));else localStorage.removeItem(KEY);}catch{}
    render();
    $('#status').textContent=delta>0?'Dip agregado. Subtotal '+mxn(subtotal(cart)):'Pedido actualizado. Subtotal '+mxn(subtotal(cart));
    return true;
  }
  function resetAdd(button){
    clearTimeout(addedTimers.get(button));
    addedTimers.delete(button);
    delete button.dataset.added;
    button.textContent='Agregar';
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.size){
      if(b.getAttribute('aria-pressed')==='false')resetAdd(b.closest('.card').querySelector('[data-add]'));
      for(const option of b.parentElement.children)option.setAttribute('aria-pressed',String(option===b));
    }
    if(b.dataset.add){
      if(b.dataset.added==='true')return;
      const size=b.closest('.card').querySelector('[aria-pressed=true]').dataset.size;
      if(update(b.dataset.add+':'+size,1)){
        b.dataset.added='true';
        b.textContent='Agregado ✓';
        addedTimers.set(b,setTimeout(()=>resetAdd(b),900));
      }
    }
    if(b.dataset.step){
      const {key,step}=b.dataset;
      update(key,Number(step));
      (cartEl.querySelector(`[data-key="${key}"][data-step="${step}"]:not([disabled])`) ||
       cartEl.querySelector(`[data-key="${key}"]:not([disabled])`) ||
       cartEl.querySelector('button') ||
       document.querySelector('.top-link')).focus({preventScroll:true});
    }
  });
  note.addEventListener('input',link);
  render();
  if('IntersectionObserver' in window){
    new IntersectionObserver(([e])=>$('#quick').classList.toggle('near-cart',e.isIntersecting),
      {rootMargin:'0px 0px -70px 0px'}).observe($('#cart-title'));
  }
}
