/* Approximate Turkish household measures for the selected ingredient.
 * A level teaspoon = 5 ml, dessert spoon = 10 ml, tablespoon = 15 ml,
 * standard water glass = 200 ml. Do not use this for nutritional math.
 */
(function(root){
'use strict';
const quarter=n=>{
  const v=Math.round(n*4)/4;
  if(v<=0)return 'bir tutam';
  const whole=Math.floor(v+1e-8),r=Math.round((v-whole)*4);
  const fractional=['','¼','½','¾'][r]||'';
  return whole?(fractional?whole+' '+fractional:String(whole)):fractional;
};
const amount=(n,unit,detail='')=>quarter(n)+' '+detail+unit;
const volume=(ml,kind,options={})=>{
  const suffix=kind==='dry'?'silme ':'';
  if(ml>=165 && !options.preferSpoons)return amount(ml/200,'su bardağı');
  if(ml>=15)return amount(ml/15,'yemek kaşığı',suffix);
  if(ml>=8)return amount(ml/10,'tatlı kaşığı',suffix);
  if(ml>=1.2)return amount(ml/5,'çay kaşığı',suffix);
  return 'bir tutam';
};
// Level spoon weights vary by ingredient, brand, cut, packing and humidity.
const perSpoon={
 oats:5, rice:12, cheese:7, yogurt:20, plainyogurt:20,
 cumin:5, paprika:7, blackpepper:6,
 chili:5, cinnamon:7, salt:18,
};
function format(id,quantity,unit){
 const n=Number(quantity);if(!Number.isFinite(n)||n<=0)return null;
 if(unit==='ml'){
   if(id==='milk'||id==='proteinmilk'||id==='oliveoil')return {label:'yaklaşık '+volume(n,'liquid'),note:'Standart su bardağı 200 ml'};
   return null;
 }
 if(unit==='adet'){
   const names={tortilla:'büyük lavaş',banana:'orta boy muz',apple:'orta boy elma',egg:'orta boy yumurta',lemon:'orta boy limon'};
   return {label:quarter(n)+' '+(names[id]||'adet'),note:'Sayı zaten tarifteki adet miktarıdır'};
 }
 if(unit!=='g')return null;
 const packShare=(size,pack)=>{
   const pct=Math.round(n/size*100),whole=Math.floor(pct/100),remainder=pct%100;
   const label=whole?(whole+' × '+pack+(remainder?' + %'+remainder+' paket payı':'')):'%'+remainder+' paket payı ('+pack+')';
   return {label:'yaklaşık '+label,note:'Paket boyu değişirse oranı yeniden hesapla'};
 };
 if(id==='chicken'){
   if(n===200)return {label:'1 kg paketin beşte biri',note:'Paketin net miktarına göre eşit paylaştır'};
   return packShare(1000,'1 kg paket');
 }
 if(id==='cecil'){
   if(n===15)return {label:'250 g paketi 16 eşit parçaya ayır, 1 parça',note:'Paket boyu değişirse oranı yeniden hesapla'};
   return packShare(250,'250 g paket');
 }
 if(id==='yogurt'&&n===200)return {label:'500 g kasenin beşte ikisi',note:'Kıvamına ve paket etiketine göre değişir'};
 if(id==='yogurt'&&n>=100)return packShare(500,'500 g kase');
 if(id==='walnut')return {label:'yaklaşık '+Math.max(1,Math.round(n/2))+' yarım ceviz içi',note:'Ceviz büyüklüğüne göre değişir'};
 if(id==='hazelnut')return {label:'yaklaşık '+Math.max(1,Math.round(n/1.35))+' fındık içi',note:'Fındık büyüklüğüne göre değişir'};
 if(id==='whey'&&n===25)return {label:'yaklaşık 30 g ölçeğin 5/6’sı veya 33 g ölçeğin 3/4’ü',note:'Ürün etiketindeki ölçeği kontrol et'};
 if(id==='casein'||id==='whey'){
   return {label:'yaklaşık '+quarter(n/30)+' ürün ölçeği',note:'30 g ölçek varsayımı; BigJoy için 33 veya 35 g olabilir, etiketi kontrol et'};
 }
 if(id==='almond'){
   return {label:'yaklaşık '+Math.round(n/1.2)+' badem',note:'Badem büyüklüğüne göre değişir'};
 }
 if(id==='garlic')return {label:'yaklaşık '+quarter(n/3)+' diş sarımsak',note:'Diş büyüklüğü değişir'};
 if(id==='onion')return {label:'yaklaşık '+quarter(n/100)+' orta boy soğan',note:'Doğranmadan önceki yaklaşık miktar'};
 if(id==='pepper')return {label:'yaklaşık '+quarter(n/120)+' orta boy biber',note:'Biberin türüne ve büyüklüğüne göre değişir'};
 if(id==='tomato')return {label:'yaklaşık '+quarter(n/120)+' orta boy domates',note:'Boyuta göre değişir'};
 if(id==='cucumber')return {label:'yaklaşık '+quarter(n/160)+' orta boy salatalık',note:'Boyuta göre değişir'};
 if(id==='bread')return {label:'yaklaşık '+quarter(n/30)+' dilim ekmek',note:'Dilimin gramajını kontrol et'};
 if(id==='greens')return {label:'yaklaşık '+quarter(n/15)+' avuç yeşillik',note:'Gevşek yerleştirilmiş, doğranmamış yaprak'};
 if(Object.hasOwn(perSpoon,id)){
   const spoonWeight=perSpoon[id];
   const ml=n*15/spoonWeight;
   const text=volume(ml,(id==='yogurt'||id==='plainyogurt')?'liquid':'dry',{preferSpoons:id==='oats'&&n<=80});
   return {label:'yaklaşık '+text,note:id==='cheese'?'Rendelenmiş peynir için':id==='rice'?'Çiğ pirinç için':(id==='yogurt'||id==='plainyogurt')?'Kıvamına göre değişir':'Silme kaşık varsayımı'};
 }
 return null;
}
root.KitchenMeasures={format,quarter,volume,perSpoon};
})(globalThis);
