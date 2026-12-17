const assert=require('node:assert/strict');
const {model,collisions,presets,zero,pattern}=require('../dist/geometry.js');
assert.equal(model(zero()).length,72);
for(const p of presets){assert.equal(p.code.length,71);assert.deepEqual(collisions(model(p.code)),[],p.name);}
const near=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))<1e-8;
for(let j=1;j<=71;j++){for(let t=0;t<4;t++){const p=model(pattern([[j,t]]));const a=p[j-1],b=p[j]; const shared=a.v.filter(v=>b.v.some(w=>near(v,w)));assert.equal(shared.length,4,'shared square joint '+j+' '+t);assert(near(a.center,model(zero())[j-1].center));}}
const c=zero();c.splice(0,12,1,3,1,0,3,0,0,3,2,3,1,2);assert(collisions(model(c)).some(p=>p[0]===8&&p[1]===14),'must detect known intersecting prisms');
assert.deepEqual(collisions(model(zero())),[]);
console.log('PASS: 72 prisms, 284 joint face alignment cases, all preset collision checks, positive collision detection');
