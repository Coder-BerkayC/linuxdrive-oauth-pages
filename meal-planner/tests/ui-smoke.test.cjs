'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const files=Object.fromEntries(['index.html','app.v2.js','engine.v2.js','i18n.v3.js','kitchen.v2.js','energy.v2.js','energy-ui.v2.js','catalog.v2.json'].map(n=>[n,fs.readFileSync(path.join(__dirname,'..',n),'utf8')]));
test('recipe and batch preparation survive language, measure and week changes',async()=>{
 class Element{
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.attrs={};this.className='';this._text='';this._value='';this.events={};this.hidden=false}
  get value(){return this._value} set value(v){this._value=String(v??'')}
  get textContent(){return this._text+this.children.map(x=>x.textContent??'').join('')}
  set textContent(v){this._text=String(v??'');this.children=[]}
  get innerHTML(){return this._text} set innerHTML(v){this._text=String(v);this.children=[]}
  append(...items){for(const x of items){if(x.tagName==='#FRAGMENT')this.append(...x.children);else this.children.push(typeof x==='string'?{textContent:x}:x)}}
  replaceChildren(...items){this.children=[];this._text='';this.append(...items)}
  get classList(){const el=this;return{contains(c){return el.className.split(/\s+/).includes(c)},toggle(c,force){const list=new Set(el.className.split(/\s+/).filter(Boolean));const on=force??!list.has(c);if(on)list.add(c);else list.delete(c);el.className=[...list].join(' ');return on},add(c){this.toggle(c,true)},remove(c){this.toggle(c,false)}}}
  setAttribute(k,v){this.attrs[k]=String(v)} getAttribute(k){return this.attrs[k]??null} hasAttribute(k){return k in this.attrs}
  addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
  fire(k){const e={target:this};if(typeof this['on'+k]==='function')this['on'+k](e);for(const fn of this.events[k]||[])fn(e)}
  closest(){return null}
 }
 const ids={},selectors={},html=files['index.html'];
 for(const m of html.matchAll(/<([a-z][\w-]*)\b[^>]*\bid="([^"]+)"[^>]*>/gi)){const el=ids[m[2]]=new Element(m[1]);el.id=m[2];const c=m[0].match(/\bclass="([^"]+)"/);if(c)el.className=c[1]}
 for(const key of ['tab','area','filter'])selectors['[data-'+key+']']=[...html.matchAll(new RegExp('<button\\b[^>]*data-'+key+'="([^"]+)"[^>]*>','g'))].map(m=>{const el=new Element('button');el.dataset[key]=m[1];return el});
 const walk=el=>[el,...(el.children||[]).flatMap(walk)];
 const document={readyState:'complete',hidden:false,body:new Element('body'),documentElement:new Element('html'),getElementById:id=>ids[id]||null,createElement:tag=>new Element(tag),createTextNode:v=>({textContent:String(v)}),createDocumentFragment:()=>new Element('#fragment'),createTreeWalker:()=>({nextNode:()=>false}),querySelectorAll:s=>s==='[data-session-index]'?walk(ids.energySessions).filter(e=>e.dataset?.sessionIndex!==undefined):(selectors[s]||[]),querySelector:s=>selectors[s]??(selectors[s]=new Element('div')),addEventListener(){}};
 const store=new Map([['mealplanner:v2:kitchenMeasures','true'],['mealplanner:v2:energyProfile',JSON.stringify({age:30,height:180,weight:80,coefficient:'male',activity:'sedentary',deficit:300,sessions:[]})]]);
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 const ctx={},catalog=JSON.parse(files['catalog.v2.json']);
 for(const name of ['engine.v2.js','kitchen.v2.js','i18n.v3.js','energy.v2.js','app.v2.js','energy-ui.v2.js'])new Function('globalThis','document','localStorage','fetch','navigator','window','NodeFilter','confirm','setTimeout',files[name])(ctx,document,storage,async()=>({ok:true,json:async()=>catalog}),{clipboard:{writeText:async()=>{}}},{location:{href:'https://example.test/',replace(){}}},{SHOW_TEXT:4},()=>true,()=>{});
 for(let i=0;i<12;i++)await Promise.resolve();
 const count=()=>ids.recipeList.children.length;
 assert.equal(count(),6);
 const first=()=>walk(ids.recipeList.children[0]);
 first().find(x=>x.classList?.contains('batch-button')).fire('click');
 const list=()=>first().find(x=>x.classList?.contains('batch-list'));
 assert.equal(list().children.length,12);assert.ok(list().textContent.includes('2,8 kg'));assert.ok(list().textContent.includes('350 g'));assert.ok(list().textContent.includes('14 adet'));
 assert.ok(first().some(x=>x.classList?.contains('batch-ingredients-title')&&x.textContent==='Toplu hazırlık malzemeleri'));
 assert.equal(walk(list()).filter(x=>x.classList?.contains('batch-exact-amount')).length,12);
 assert.equal(walk(list()).filter(x=>x.classList?.contains('batch-kitchen-amount')).length,12);
 // All six recipes must show their complete quantity list, including recipes absent from the plan.
 for(let i=1;i<6;i++){
  const card=ids.recipeList.children[i];walk(card).find(x=>x.classList?.contains('batch-button')).fire('click');
  const rows=walk(card).find(x=>x.classList?.contains('batch-list'));
  assert.equal(rows.children.length,catalog.recipes[i].ingredients.length);
  assert.equal(walk(rows).filter(x=>x.classList?.contains('batch-exact-amount')).length,catalog.recipes[i].ingredients.length);
  assert.equal(walk(rows).filter(x=>x.classList?.contains('batch-kitchen-amount')).length,catalog.recipes[i].ingredients.length);
 }
 const input=first().find(x=>x.tagName==='INPUT');input.value='6';input.fire('change');assert.ok(list().textContent.includes('1,2 kg'));
 ids.kitchenToggleRecipes.fire('click');assert.equal(count(),6);assert.ok(list().textContent.includes('150 g'));assert.equal(walk(list()).filter(x=>x.classList?.contains('batch-kitchen-amount')).length,0);
 ids.langToggle.fire('click');assert.equal(ctx.MealI18n.get(),'en');assert.equal(count(),6);assert.ok(ids.recipeList.children[0].textContent.includes('Chicken and rice burrito'));assert.ok(list().textContent.includes('1.2 kg'));assert.ok(first().some(x=>x.classList?.contains('batch-ingredients-title')&&x.textContent==='Total ingredients to prepare'));
 assert.equal(ctx.MealI18n.formatAmount(2800,'g'),'2.8 kg');
 ids.langToggle.fire('click');assert.equal(count(),6);assert.ok(list().textContent.includes('1,2 kg'));
 const monday=ctx.MealPlannerBridge.getMonday();ids.next.fire('click');assert.notEqual(ctx.MealPlannerBridge.getMonday(),monday);assert.equal(count(),6);ids.previous.fire('click');assert.equal(ctx.MealPlannerBridge.getMonday(),monday);assert.equal(count(),6);
 selectors['[data-area]'].find(x=>x.dataset.area==='sport').fire('click');assert.equal(ids.trainingPane.classList.contains('hidden'),false);assert.equal(ids.trainingCards.children.length,6);
 selectors['[data-tab]'].find(x=>x.dataset.tab==='energy').fire('click');assert.equal(ids.energyDayRows.children.length,7);
 const log=walk(ids.energyDayRows.children[0]).find(x=>x.tagName==='INPUT');log.value='2000';log.fire('change');assert.equal(store.get('mealplanner:v2:energyLog:'+monday),'2000');
 selectors['[data-area]'].find(x=>x.dataset.area==='food').fire('click');selectors['[data-tab]'].find(x=>x.dataset.tab==='shopping').fire('click');assert.equal(ids.shopGroups.children.length,6);assert.equal(count(),6);
});
