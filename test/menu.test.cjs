const test=require('node:test');
const assert=require('node:assert/strict');
const {safeCart, lines, subtotal, orderLink}=require('../dist/menu.js');
test('four flavors and two presentations; totals correctly',()=>{
 const cart={'chipotle:cuarto':2,'ajo:kilo':1,'queso-de-bola:cuarto':1};
 assert.equal(subtotal(cart),350);
 assert.equal(lines(cart).length,3);
});
test('empty order does not generate a message',()=>assert.equal(orderLink({}),null));
test('bad persisted quantities are ignored',()=>{
 assert.deepEqual(safeCart({'ajo:kilo':1,'xcatik:kilo':31,'ajo:cuarto':-1,'chipotle:kilo':'2','foo':3}),{'ajo:kilo':1});
});
test('the WhatsApp message has the correct recipient, variants, subtotal, and note',()=>{
 const url=new URL(orderLink({'ajo:kilo':1,'xcatik:cuarto':2},'Para el sábado & domingo\nPor favor'));
 assert.equal(url.origin,'https://wa.me');
 assert.equal(url.pathname,'/529995432893');
 const msg=url.searchParams.get('text');
 assert.match(msg,/1 × Ajo \(1 kg\).*\$200/);
 assert.match(msg,/2 × Xcatik \(250 g\).*\$100/);
 assert.match(msg,/Subtotal de dips: \$300 MXN/);
 assert.match(msg,/Para el sábado & domingo Por favor/);
});
test('all flavors have a description and the page links to the supplied Google Maps location',()=>{
 const {MENU}=require('../dist/menu.js');
 const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../dist/index.html'),'utf8');
 assert.equal(MENU.length,4);
 assert.ok(MENU.every(x=>x.description.length>20));
 assert.match(html,/id="nosotros"/);
 assert.match(html,/https:\/\/maps\.app\.goo\.gl\/yQMqtVP6XbgCKgcY7/);
});
