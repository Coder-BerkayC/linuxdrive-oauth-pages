'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
require('../engine.v2.js');
require('../kitchen.v2.js');
const K=globalThis.KitchenMeasures;
test('60 g oats maps to twelve level tablespoons',()=>{
 assert.match(K.format('oats',60,'g').label,/12 silme yemek kaşığı/);
});
test('250 ml milk maps to one and a quarter Turkish water glasses',()=>{
 assert.match(K.format('milk',250,'ml').label,/1 ¼ su bardağı/);
});
test('25 g uncooked rice maps to two level tablespoons',()=>{
 assert.match(K.format('rice',25,'g').label,/2 silme yemek kaşığı/);
});
test('spices display teaspoon estimates',()=>{
 assert.match(K.format('cumin',1,'g').label,/½ silme çay kaşığı/);
});
test('30 g thick yogurt maps to approximate tablespoons',()=>{
 assert.match(K.format('yogurt',30,'g').label,/1 ½ yemek kaşığı/);
});
test('protein powder uses its own scoop, not generic tablespoon density',()=>{
 assert.match(K.format('casein',15,'g').label,/½ ürün ölçeği/);
});
test('ten grams almonds uses pieces',()=>{
 assert.match(K.format('almond',10,'g').label,/8 badem/);
});
test('raw chicken uses package shares rather than volume',()=>{
 assert.match(K.format('chicken',200,'g').label,/beşte biri/);
 assert.match(K.format('chicken',2000,'g').label,/2 × 1 kg paket/);
});
test('count based ingredients have understandable household labels',()=>{
 assert.match(K.format('egg',2,'adet').label,/2 orta boy yumurta/);
});
test('negative and nonfinite inputs do not emit kitchen amounts',()=>{
 assert.equal(K.format('oats',-2,'g'),null);
 assert.equal(K.format('oats',NaN,'g'),null);
});

test('new ingredients have kitchen measures for one serving and batches',()=>{
 assert.match(K.format('cecil',15,'g').label,/16 eşit parçaya/);
 assert.match(K.format('cecil',150,'g').label,/%60/);
 assert.match(K.format('proteinmilk',300,'ml').label,/1 ½ su bardağı/);
 assert.match(K.format('hazelnut',20,'g').label,/15 fındık içi/);
 assert.match(K.format('yogurt',200,'g').label,/beşte ikisi/);
 assert.match(K.format('yogurt',1000,'g').label,/2 × 500 g kase/);
});
test('all catalog ingredients have a nonempty measure for every positive recipe quantity and a five-serving batch',()=>{
 const cfg=require('../catalog.v2.json'), used=new Set();
 for(const r of cfg.recipes)for(const [id,q] of r.ingredients){
   const i=cfg.ingredients.find(v=>v.id===id); used.add(id);
   for(const factor of [0.5,1,5,14])assert.ok(K.format(id,q*factor,i.unit)?.label,id);
 }
 for(const i of cfg.ingredients)assert.ok(K.format(i.id,i.unit==='adet'?1:30,i.unit)?.label,i.id);
});
