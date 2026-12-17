const assert=require('node:assert/strict');
const {model,collisions,presets,zero,pattern,solutionOrder,recipeMoves,verifyMoves,parseRecipe,formatRecipe,applyMove}=require('../dist/geometry.js');
assert.equal(model(zero()).length,72);
assert.equal(presets.length,67);assert.equal(new Set(presets.map(p=>p.name)).size,67);assert(presets.some(p=>p.name==='Camel outline'));assert(presets.some(p=>p.name==='Toy pistol (gun) outline'));
for(const p of presets){
 assert.equal(p.code.length,71);assert(p.code.every(v=>Number.isInteger(v)&&v>=0&&v<=3));
 assert.deepEqual(collisions(model(p.code)),[],p.name);
 const sequence=solutionOrder(p.code), turns=p.code.flatMap((v,i)=>v?[i]:[]);
 assert.deepEqual([...sequence].sort((a,b)=>a-b),turns,p.name+' exact recipe coverage');
 const working=zero();for(const j of sequence){working[j]=p.code[j];assert.deepEqual(collisions(model(working)),[],p.name+' step '+(j+1))}
 assert.deepEqual(working,p.code,p.name+' exact final pose');
}
const compact=presets.filter(p=>p.category==='Compact 3D');assert.equal(compact.length,6);
const sampled=presets.filter(p=>p.motionSampled);assert.equal(sampled.length,59);
for(const p of sampled){const result=verifyMoves(recipeMoves(p.code));assert(result.ok,p.name+" sampled");assert.deepEqual(result.code,p.code);}
for(const p of [...compact,...presets.filter(p=>p.category==="3D geometry")]){
 const parts=model(p.code);
 const dims=[0,1,2].map(k=>Math.max(...parts.map(x=>x.bounds[k][1]))-Math.min(...parts.map(x=>x.bounds[k][0])));
 assert(dims.every(d=>d>1.5),p.name+' genuinely volumetric');
 assert(p.code.some(v=>v===1||v===3),p.name+' quarter turns');
}
assert.equal(compact.filter(p=>p.motionSampled).length,1);
const near=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))<1e-8;
for(let j=1;j<=71;j++){for(let t=0;t<4;t++){const p=model(pattern([[j,t]]));const a=p[j-1],b=p[j]; const shared=a.v.filter(v=>b.v.some(w=>near(v,w)));assert.equal(shared.length,4,'shared square joint '+j+' '+t);assert(near(a.center,model(zero())[j-1].center));}}
const c=zero();c.splice(0,12,1,3,1,0,3,0,0,3,2,3,1,2);assert(collisions(model(c)).some(p=>p[0]===8&&p[1]===14),'must detect known intersecting prisms');
assert.deepEqual(collisions(model(zero())),[]);
console.log('PASS: 72 prisms, 284 joint face alignment cases, 67 preset final and intermediate stable-pose collision checks, positive collision detection');

const repeated=parseRecipe('1+ 1- 71-2 71+2');assert.deepEqual(repeated,[[0,1],[0,-1],[70,-2],[70,2]]);assert.equal(formatRecipe(repeated),'1+ 1- 71-2 71+2');assert.deepEqual(parseRecipe('2+ 72x','piece'),[[0,1],[70,2]]);assert.deepEqual(verifyMoves(repeated),{ok:true,code:zero()});
for(const bad of ['','0+','72+','1','12R2','5+3','1+ '.repeat(301)])assert.throws(()=>parseRecipe(bad));
assert.throws(()=>applyMove(zero(),[71,1]));
assert.equal(verifyMoves(recipeMoves(presets.find(p=>p.name==='Compact camel').code)).ok,false);
console.log('PASS: 59 motion-sampled recipes, ordered parsing, repeated turns, signed 180°, invalid input and rejected motion');

const {tutorials,originalAlternatives,reviewedReferenceRecipes,tutorialCoverage}=require('../dist/tutorials.js');
const ids=new Set(tutorials.map(t=>t.id));assert.equal(ids.size,174);assert.equal(Object.keys(originalAlternatives).length,40);
for(const [id,name] of Object.entries(originalAlternatives)){const t=tutorials.find(t=>t.id===id);assert(t&&(t.kind==='single'||t.kind==='slow'));assert(presets.some(p=>p.name===name&&p.motionSampled),name+' playable alternative');}
assert.equal(new Set(reviewedReferenceRecipes.map(r=>r.videoId)).size,reviewedReferenceRecipes.length);
for(const r of reviewedReferenceRecipes){const t=tutorials.find(t=>t.id===r.videoId);assert(t&&(t.kind==='single'||t.kind==='slow'));assert(typeof r.evidence==='string'&&r.evidence.trim());assert(typeof r.review==='string'&&r.review.trim());assert.match(r.targetCode,/^[0-3]{71}$/);const v=verifyMoves(parseRecipe(r.turns));assert(v.ok,r.videoId);assert.equal(v.code.join(''),r.targetCode);}
assert.equal(tutorials.filter(t=>tutorialCoverage(t).status==='unsupported').length,4);
assert.equal(tutorials.filter(t=>tutorialCoverage(t).status==='reviewed').length,reviewedReferenceRecipes.length);
const triple=presets.find(p=>p.name==='Three open ball clusters'),ps=model(triple.code);assert.equal(triple.moves.length,59);for(const [start,end] of [[0,20],[26,46],[52,72]]){const group=ps.slice(start,end);for(let k=0;k<3;k++){const width=Math.max(...group.map(p=>p.bounds[k][1]))-Math.min(...group.map(p=>p.bounds[k][0]));assert(Math.abs(width-3)<1e-6,'open ball cluster dimensions')}}
console.log('PASS: tutorial reference coverage, playable alternatives, reviewed recipe schema and three 20-piece spherical clusters');
const {planFold}=require('../scripts/plan-fold.cjs');const planned=planFold(triple.code,{attempts:2});assert(planned.ok);assert.deepEqual(verifyMoves(planned.moves).code,triple.code);assert.equal(planFold(c).ok,false);assert.throws(()=>planFold([0]));assert.deepEqual(planFold(zero()),{ok:true,moves:[]});console.log('PASS: bounded reverse folding planner, exact target, overlap rejection');

const cake=presets.find(p=>p.name==='Three-tier square spiral'),cakeParts=model(cake.code);
assert.equal(cake.moves.length,24);
for(const [start,end,width] of [[0,36,9],[36,56,5],[56,68,3]]){const group=cakeParts.slice(start,end);for(let k=0;k<2;k++){const extent=Math.max(...group.map(p=>p.bounds[k][1]))-Math.min(...group.map(p=>p.bounds[k][0]));assert(Math.abs(extent-width)<1e-6,'three-tier horizontal extent')}}
assert.equal(new Set(presets.map(p=>p.code.join(''))).size,presets.length);
console.log('PASS: independent three-tier coil dimensions and unique poses');
