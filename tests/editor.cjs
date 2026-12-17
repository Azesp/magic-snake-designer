/* Deterministic DOM/canvas test double: verifies the real event handlers, not browser layout. */
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const html=fs.readFileSync('dist/index.html','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
const {tutorials}=require('../dist/tutorials.js');assert.equal(tutorials.length,174);assert.equal(new Set(tutorials.map(t=>t.id)).size,174);assert(tutorials.every(t=>/^[A-Za-z0-9_-]{11}$/.test(t.id)));assert.equal(tutorials.filter(t=>t.kind==='slow').length,5);assert.equal(tutorials.filter(t=>t.kind.startsWith('combined')||t.kind.startsWith('mixed')).length,4);assert(html.includes('PLjj2iVecye095Db_FhumFIh-K8iu13kiF'));
let frames=new Map(),seq=0,now=0;
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
class El{
 constructor(){this.children=[];this.style={};this.dataset={};this.value='';this.textContent='';this.open=false;this.classes=new Set();this.classList={add:c=>this.classes.add(c),remove:c=>this.classes.delete(c),toggle:(c,v)=>v===undefined?(this.classes.has(c)?this.classes.delete(c):this.classes.add(c)):v?this.classes.add(c):this.classes.delete(c)}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 getBoundingClientRect(){return {width:390,height:340,left:0,top:0}}
 getContext(){return ctx}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 setPointerCapture(){}
 select(){}
}
const els=Object.fromEntries(ids.map(id=>[id,new El()]));
els.speed.value='250';
const buttons=Array.from({length:4},(_,i)=>{const el=new El();el.dataset.pos=String(i);return el});
const storage=new Map();
const sandbox={document:{getElementById:id=>els[id],querySelectorAll:()=>buttons,createElement:()=>new El()},devicePixelRatio:1,
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},navigator:{clipboard:{writeText:async()=>{}}},confirm:()=>true,
 requestAnimationFrame:fn=>{const id=++seq;frames.set(id,fn);return id},cancelAnimationFrame:id=>frames.delete(id),performance:{now:()=>now},setTimeout:()=>0,clearTimeout:()=>{},ResizeObserver:class{observe(){}},console};
vm.createContext(sandbox);
for(const p of ['dist/geometry.js','dist/tutorials.js','dist/app.js'])vm.runInContext(fs.readFileSync(p,'utf8'),sandbox,{filename:p});
const tick=(ms)=>{now+=ms;const next=[...frames.values()];frames.clear();next.forEach(fn=>fn(now))};
const code=()=>els.code.value;
const submit={preventDefault(){}};
assert.equal(code(),'0'.repeat(71));assert.equal(els.jointGrid.children.length,71);assert.equal(els.presets.children.length,67);
els.next.onclick();assert.equal(els.jointTitle.textContent,'Joint 2');
els.right.onclick();tick(100);assert.equal(code()[1],'1');
els.undo.onclick();tick(500);assert.equal(code(),'0'.repeat(71));assert.equal(frames.size,0,'undo cancels active animation');
els.redo.onclick();assert.equal(code()[1],'1');els.left.onclick();tick(500);assert.equal(code()[1],'0');
els.shapeSearch.value='gun';els.shapeSearch.oninput();assert.equal(els.presets.children.filter(x=>!x.hidden).length,2);assert.match(els.shapeResults.textContent,/2 of 67/);
els.presets.children.find(x=>x.children[0].children[1].textContent==='Toy pistol (gun) outline').children[1].onclick();assert.match(els.guideName.textContent,/Toy pistol/);assert.equal(els.recipeList.children.length,7);els.closeGuide.onclick();
els.shapeSearch.value='';els.shapeCategory.value='Animals';els.shapeCategory.onchange();assert.equal(els.presets.children.filter(x=>!x.hidden).length,10);els.presets.children.find(x=>x.children[0].children[1].textContent==='Camel outline').children[1].onclick();assert.match(els.guideName.textContent,/Camel/);assert.equal(els.recipeList.children.length,19);els.closeGuide.onclick();
els.shapeCategory.value='Compact 3D';els.shapeCategory.onchange();assert.equal(els.presets.children.filter(x=>!x.hidden).length,6);els.presets.children.find(x=>x.children[0].children[1].textContent==='Compact toy pistol (gun)').children[1].onclick();assert.equal(els.recipeList.children.length,51);assert.match(els.recipeStatus.textContent,/15° intervals/);els.closeGuide.onclick();els.presets.children.find(x=>x.children[0].children[1].textContent==='Compact camel').children[1].onclick();assert.match(els.recipeStatus.textContent,/Experimental/);els.closeGuide.onclick();els.shapeSearch.value='nonexistent';els.shapeSearch.oninput();assert.match(els.shapeResults.textContent,/No matching shapes/);els.shapeSearch.value='';els.shapeCategory.value='All';els.shapeCategory.onchange();
els.presets.children.find(x=>x.children[0].children[1].textContent==='Pixel heart').children[1].onclick();assert.equal(els.guide.open,true);assert.match(els.guideName.textContent,/Pixel heart/);assert.equal(els.recipeList.children.length,16);assert.match(els.recipeList.children[0].textContent,/Joint 3:/);assert.match(els.recipeList.children[1].textContent,/Joint 70:/);assert.match(els.recipeStatus.textContent,/15° intervals/);els.guideNext.onclick();tick(500);assert.match(els.guideText.textContent,/Joint 3:/);els.guideNext.onclick();tick(500);assert.match(els.guideText.textContent,/Joint 70:/);els.closeGuide.onclick();const preset=code();assert.notEqual(preset,'0'.repeat(71));
els.saveTop.onclick();els.saveName.value='My design';els.saveForm.onsubmit(submit);assert.equal(JSON.parse(storage.get('snake72-saves'))[0].name,'My design');
els.reset.onclick();assert.equal(code(),'0'.repeat(71));els.savedList.children[0].children[0].onclick();assert.equal(code(),preset);
els.importBtn.onclick();els.importCode.value='123';els.importForm.onsubmit(submit);assert.match(els.importError.textContent,/71 digits/);assert.equal(code(),preset);
els.importCode.value='131030032312'+'0'.repeat(59);els.importForm.onsubmit(submit);assert.match(els.status.textContent,/overlapping/);
els.reset.onclick();els.next.onclick();els.right.onclick();tick(500);
els.instructions.onclick();assert.equal(els.guide.open,true);els.guideNext.onclick();tick(500);assert.match(els.guideText.textContent,/Shape complete/);assert.equal(els.guideNext.disabled,true);
els.guidePrev.onclick();tick(500);assert.match(els.guideText.textContent,/Start with all/);
els.guideNext.onclick();tick(100);els.closeGuide.onclick();tick(500);assert.equal(frames.size,0,'closing guide cancels animation');
els.reset.onclick();assert.equal(code(),'0'.repeat(71));
assert.equal(els.tutorialGrid.children.length,24);assert.match(els.tutorialResults.textContent,/174 of 174 videos/);els.tutorialNext.onclick();assert.match(els.tutorialResults.textContent,/Page 2/);els.tutorialSearch.value='camel';els.tutorialSearch.oninput();assert.equal(els.tutorialGrid.children.length,1);assert.equal(els.tutorialGrid.children[0].children[0].href,'https://www.youtube.com/watch?v=p1e8iHRP2SU');els.tutorialSearch.value='';els.tutorialType.value='multi';els.tutorialType.onchange();assert.equal(els.tutorialGrid.children.length,4);els.tutorialType.value='slow';els.tutorialType.onchange();assert.equal(els.tutorialGrid.children.length,5);els.tutorialSearch.value='missingxyz';els.tutorialSearch.oninput();assert.equal(els.tutorialGrid.children.length,0);
console.log('PASS: editor joint controls, undo/redo, animation cancellation, search/category filters, pistol/camel direct ordered solutions, presets, save/load, invalid import, collisions and guide flow');

els.recipeImport.onclick();els.recipeName.value='Personal sequence';els.recipeSource.value='p1e8iHRP2SU';els.recipeInput.value='1+ 1- 71-2 71+2';els.recipeForm.onsubmit(submit);assert.equal(els.guide.open,true);assert.equal(els.recipeList.children.length,4);assert.match(els.recipeStatus.textContent,/15° intervals/);assert.equal(JSON.parse(storage.get('snake72-recipes'))[0].source,'p1e8iHRP2SU');els.guideNext.onclick();tick(500);els.guideNext.onclick();tick(500);els.guideNext.onclick();tick(500);assert.match(els.guideText.textContent,/negative/);els.guidePrev.onclick();tick(500);assert.match(els.guideText.textContent,/Joint 1/);els.closeGuide.onclick();
els.recipeImport.onclick();els.recipeName.value='Invalid';els.recipeInput.value='72+';els.recipeForm.onsubmit(submit);assert.match(els.recipeError.textContent,/out of range/);assert.equal(els.recipeDialog.open,true);els.closeRecipe.onclick();els.savedRecipes.children[0].children[0].onclick();assert.equal(els.guide.open,true);assert.equal(els.recipeList.children.length,4);els.closeGuide.onclick();els.savedRecipes.children[0].children[2].onclick();assert.equal(els.savedRecipes.children.length,0);
console.log('PASS: import, store, reopen, reverse and delete signed personal recipe');

els.tutorialType.value='All';els.tutorialSearch.value='camel';els.tutorialSearch.oninput();let card=els.tutorialGrid.children[0];assert.match(card.children[1].textContent,/Exact solution pending/);assert.match(card.children[2].textContent,/Play original: Camel/);card.children[2].onclick();assert.match(els.guideName.textContent,/Camel outline/);els.closeGuide.onclick();card.children[3].onclick();assert.equal(els.recipeSource.value,'p1e8iHRP2SU');els.closeRecipe.onclick();
els.tutorialSearch.value='';els.tutorialStatus.value='alternative';els.tutorialStatus.onchange();assert.match(els.tutorialResults.textContent,/40 of 174/);els.tutorialStatus.value='reviewed';els.tutorialStatus.onchange();assert.equal(els.tutorialGrid.children.length,0);els.tutorialStatus.value='All';els.tutorialStatus.onchange();assert.match(els.coverageSummary.textContent,/0 of 170 exact single-snake solutions reviewed/);
els.tutorialSearch.value='triple ball';els.tutorialSearch.oninput();els.tutorialGrid.children[0].children[2].onclick();assert.match(els.guideName.textContent,/Three open ball clusters/);assert.equal(els.recipeList.children.length,59);els.closeGuide.onclick();console.log('PASS: tutorial status filter, direct playable alternatives, reference-specific import and open-ball guide');

els.tutorialSearch.value='three-tier cake';els.tutorialSearch.oninput();els.tutorialGrid.children[0].children[2].onclick();assert.match(els.guideName.textContent,/Three-tier square spiral/);assert.equal(els.recipeList.children.length,24);els.closeGuide.onclick();
els.tutorialSearch.value='pencil holder';els.tutorialSearch.oninput();els.tutorialGrid.children[0].children[2].onclick();assert.match(els.guideName.textContent,/Open pencil-holder coil/);assert.equal(els.recipeList.children.length,20);els.closeGuide.onclick();
