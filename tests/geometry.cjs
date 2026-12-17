const assert=require('node:assert/strict');
const {model,collisions,presets,zero,pattern,solutionOrder,recipeMoves,verifyMoves,parseRecipe,formatRecipe,applyMove}=require('../dist/geometry.js');
assert.equal(model(zero()).length,72);
assert.equal(presets.length,53);assert.equal(new Set(presets.map(p=>p.name)).size,53);assert(presets.some(p=>p.name==='Camel outline'));assert(presets.some(p=>p.name==='Toy pistol (gun) outline'));
for(const p of presets){
 assert.equal(p.code.length,71);assert(p.code.every(v=>Number.isInteger(v)&&v>=0&&v<=3));
 assert.deepEqual(collisions(model(p.code)),[],p.name);
 const sequence=solutionOrder(p.code), turns=p.code.flatMap((v,i)=>v?[i]:[]);
 assert.deepEqual([...sequence].sort((a,b)=>a-b),turns,p.name+' exact recipe coverage');
 const working=zero();for(const j of sequence){working[j]=p.code[j];assert.deepEqual(collisions(model(working)),[],p.name+' step '+(j+1))}
 assert.deepEqual(working,p.code,p.name+' exact final pose');
}
const compact=presets.filter(p=>p.category==='Compact 3D');assert.equal(compact.length,6);
const sampled=presets.filter(p=>p.motionSampled);assert.equal(sampled.length,45);
for(const p of sampled){const result=verifyMoves(recipeMoves(p.code));assert(result.ok,p.name+" sampled");assert.deepEqual(result.code,p.code);}
for(const p of [...compact,...presets.filter(p=>p.category==="3D geometry")]){
 const parts=model(p.code);
 const dims=[0,1,2].map(k=>Math.max(...parts.map(x=>x.bounds[k][1]))-Math.min(...parts.map(x=>x.bounds[k][0])));
 assert(dims.every(d=>d>1.5),p.name+' genuinely volumetric');
 assert(p.code.some(v=>v===1||v===3),p.name+' quarter turns');
 if(p.motionSampled){const state=zero();for(const j of p.order){const delta=p.code[j]===3?-1:p.code[j];for(let i=1;i<=Math.abs(delta)*6;i++){state[j]=delta*i/(Math.abs(delta)*6);assert.deepEqual(collisions(model(state)),[],p.name+' sampled turn '+(j+1));}state[j]=p.code[j];}}
}
assert.equal(compact.filter(p=>p.motionSampled).length,1);
const near=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))<1e-8;
for(let j=1;j<=71;j++){for(let t=0;t<4;t++){const p=model(pattern([[j,t]]));const a=p[j-1],b=p[j]; const shared=a.v.filter(v=>b.v.some(w=>near(v,w)));assert.equal(shared.length,4,'shared square joint '+j+' '+t);assert(near(a.center,model(zero())[j-1].center));}}
const c=zero();c.splice(0,12,1,3,1,0,3,0,0,3,2,3,1,2);assert(collisions(model(c)).some(p=>p[0]===8&&p[1]===14),'must detect known intersecting prisms');
assert.deepEqual(collisions(model(zero())),[]);
console.log('PASS: 72 prisms, 284 joint face alignment cases, 53 preset final and intermediate stable-pose collision checks, positive collision detection');

const repeated=parseRecipe('1+ 1- 71-2 71+2');assert.deepEqual(repeated,[[0,1],[0,-1],[70,-2],[70,2]]);assert.equal(formatRecipe(repeated),'1+ 1- 71-2 71+2');assert.deepEqual(parseRecipe('2+ 72x','piece'),[[0,1],[70,2]]);assert.deepEqual(verifyMoves(repeated),{ok:true,code:zero()});
for(const bad of ['','0+','72+','1','12R2','5+3','1+ '.repeat(301)])assert.throws(()=>parseRecipe(bad));
assert.throws(()=>applyMove(zero(),[71,1]));
assert.equal(verifyMoves(recipeMoves(presets.find(p=>p.name==='Compact camel').code)).ok,false);
console.log('PASS: 45 motion-sampled recipes, ordered parsing, repeated turns, signed 180°, invalid input and rejected motion');
