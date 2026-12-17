/* Original geometric model. Unit square connector faces and right-isosceles triangular prisms. */
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,s)=>a.map(x=>x*s), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>Math.hypot(...a), unit=a=>mul(a,1/norm(a));
const faces=[[0,2,1],[3,4,5],[0,1,4,3],[0,3,5,2],[1,2,5,4]];
const base=Array.from({length:72},(_,i)=>{
 const k=Math.floor(i/2), s=i%2?-1:1, x=-k,y=k+(i%2);
 return {v:[[x,y,0],[x+s,y,0],[x,y+s,0],[x,y,1],[x+s,y,1],[x,y+s,1]],pivot:i%2?[x-.5,y,.5]:[x,y+.5,.5],axis:i%2?[0,1,0]:[-1,0,0]};
});
function turn(v,a,theta){a=unit(a);const c=Math.cos(theta),s=Math.sin(theta);return add(add(mul(v,c),mul(cross(a,v),s)),mul(a,dot(a,v)*(1-c)))}
function model(code){
 let basis=[[1,0,0],[0,1,0],[0,0,1]], t=[0,0,0]; const rotate=v=>[0,1,2].map(j=>basis.reduce((sum,b,i)=>sum+b[j]*v[i],0)), transform=v=>add(rotate(v),t);
 return base.map((p,i)=>{
  const v=p.v.map(transform), pivot=transform(p.pivot), axis=rotate(p.axis), center=mul(v.reduce(add,[0,0,0]),1/6);
  const e=[sub(v[1],v[0]),sub(v[2],v[0]),sub(v[2],v[1]),sub(v[3],v[0])].map(unit);
  const n=[e[0],e[1],e[3],unit(cross(e[2],e[3]))];
  const bounds=[0,1,2].map(j=>[Math.min(...v.map(q=>q[j])),Math.max(...v.map(q=>q[j]))]);
  const a=code[i]*Math.PI/2;
  if(a){basis=basis.map(b=>turn(b,axis,a));t=add(pivot,turn(sub(t,pivot),axis,a));}
  return {v,pivot,axis,center,e,n,bounds,i};
 });
}
function overlap(a,b){
 const eps=1e-6;
 if(a.bounds.some(([lo,hi],i)=>hi<=b.bounds[i][0]+eps||b.bounds[i][1]<=lo+eps))return false;
 const axes=[...a.n,...b.n];for(const x of a.e)for(const y of b.e){const c=cross(x,y);if(norm(c)>eps)axes.push(unit(c))}
 return axes.every(ax=>{const p=a.v.map(v=>dot(v,ax)),q=b.v.map(v=>dot(v,ax));return Math.min(Math.max(...p),Math.max(...q))-Math.max(Math.min(...p),Math.min(...q))>eps;});
}
function collisions(parts){let pairs=[];for(let i=0;i<parts.length;i++)for(let j=i+2;j<parts.length;j++)if(overlap(parts[i],parts[j]))pairs.push([i+1,j+1]);return pairs;}
const zero=()=>Array(71).fill(0);
function pattern(entries){const c=zero();for(const [j,t] of entries)c[j-1]=t;return c}
// Original planar outline recipes: indices are one-based connector numbers.
// Order is intentionally not always ascending: the stable intermediate poses were checked.
const outline=(name,joints,order,quarter=0,category='Geometry')=>({name,category,kind:joints.length>7?'Advanced':'Beginner',code:pattern(joints.map(j=>[j,2])),order:order.map(j=>j-1),yaw:Math.PI*3/4+quarter*Math.PI/2,pitch:0});
// Original volumetric designs; sampled motion is separate from stable pose validity.
const presets=[
 // Additional independently designed outlines and open three-dimensional coils.
 {"name":"Flower pot outline","code":[0,0,0,0,0,0,0,0,0,0,2,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,2,0,2,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],"moves":[[57,-2],[45,-2],[43,-2],[38,-2],[17,-2],[14,-2],[10,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[57,45,43,38,17,14,10]},
 {"name":"Frying pan outline","code":[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],"moves":[[59,-2],[53,-2],[42,-2],[16,-2],[10,-2],[27,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[59,53,42,16,10,27]},
 {"name":"Hammer outline","code":[0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"moves":[[55,-2],[49,-2],[42,-2],[20,-2],[12,-2],[25,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[55,49,42,20,12,25]},
 {"name":"Pencil holder outline","code":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"moves":[[51,-2],[36,-2],[15,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[51,36,15]},
 {"name":"Suitcase outline","code":[0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,2,0,0,0,2,0,0,0,0,0,0,2,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"moves":[[51,-2],[40,-2],[32,-2],[21,-2],[17,-2],[28,-2],[11,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[51,40,32,21,17,28,11]},
 {"name":"Throne outline","code":[0,0,0,0,0,0,2,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,2,0,0,0,0,2,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],"moves":[[63,-2],[55,-2],[51,-2],[46,-2],[36,-2],[30,-2],[10,-2],[6,-2],[23,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[63,55,51,46,36,30,10,6,23]},
 {"name":"Trophy cup outline","code":[0,2,0,0,0,2,0,0,2,0,2,0,0,0,0,0,2,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,2,0,0,0,0,0,2,0,2,0,0,2,0,0,0,2,0,0,2,0,0,0,0,0,0,0],"moves":[[63,-2],[60,-2],[56,-2],[53,-2],[51,-2],[45,-2],[41,-2],[38,-2],[20,-2],[16,-2],[23,-2],[5,-2],[8,-2],[10,-2],[1,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[63,60,56,53,51,45,41,38,20,16,23,5,8,10,1]},
 {"name":"Tuning fork outline","code":[0,0,0,0,0,0,2,0,0,0,2,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,0,0,0,0,2,0,0,0,0,2,0,0,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,2,0,0,0,0,0,0,0,0,0],"moves":[[61,-2],[57,-2],[46,-2],[37,-2],[43,-2],[32,-2],[24,-2],[10,-2],[6,-2],[21,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[61,57,46,37,43,32,24,10,6,21]},
 {"name":"Twin towers outline","code":[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"moves":[[54,-2],[51,-2],[35,-2],[32,-2],[18,-2],[13,-2]],"category":"Objects","kind":"Motion sampled","motionSampled":true,"yaw":0.7853981633974483,"pitch":0,"order":[54,51,35,32,18,13]},
 {"name":"Open lantern coil","code":[3,0,3,3,0,3,3,0,3,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,0],"moves":[[67,-1],[65,-1],[62,-1],[60,-1],[57,-1],[55,-1],[52,-1],[50,-1],[47,-1],[45,-1],[38,-1],[36,-1],[29,-1],[27,-1],[20,-1],[18,-1],[11,-1],[9,-1],[8,-1],[6,-1],[5,-1],[3,-1],[2,-1],[0,-1]],"category":"3D geometry","kind":"Motion sampled","motionSampled":true,"yaw":0.7,"pitch":0.5,"order":[67,65,62,60,57,55,52,50,47,45,38,36,29,27,20,18,11,9,8,6,5,3,2,0]},
 {"name":"Open pencil-holder coil","code":[0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0,0,0,0,3,0,3,0],"moves":[[69,-1],[67,-1],[62,-1],[60,-1],[55,-1],[53,-1],[48,-1],[46,-1],[41,-1],[39,-1],[34,-1],[32,-1],[27,-1],[25,-1],[20,-1],[18,-1],[13,-1],[11,-1],[6,-1],[4,-1]],"category":"3D geometry","kind":"Motion sampled","motionSampled":true,"yaw":0.7,"pitch":0.5,"order":[69,67,62,60,55,53,48,46,41,39,34,32,27,25,20,18,13,11,6,4]},
 {"name":"Open vase coil","code":[0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,3,0,3,3,0,3,3,0,3,3,0,3,0,0,0],"moves":[[67,-1],[65,-1],[64,-1],[62,-1],[61,-1],[59,-1],[58,-1],[56,-1],[55,-1],[53,-1],[46,-1],[44,-1],[37,-1],[35,-1],[28,-1],[26,-1],[19,-1],[17,-1],[14,-1],[12,-1],[9,-1],[7,-1],[4,-1],[2,-1]],"category":"3D geometry","kind":"Motion sampled","motionSampled":true,"yaw":0.7,"pitch":0.5,"order":[67,65,64,62,61,59,58,56,55,53,46,44,37,35,28,26,19,17,14,12,9,7,4,2]},
 {"code":[0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,0,0,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,3,0,3,3,0,3,3,0,3,3,0,3,0,0,0],"moves":[[67,-1],[65,-1],[64,-1],[62,-1],[61,-1],[59,-1],[58,-1],[56,-1],[55,-1],[53,-1],[50,-1],[48,-1],[45,-1],[43,-1],[40,-1],[38,-1],[35,-1],[33,-1],[26,-1],[24,-1],[17,-1],[15,-1],[8,-1],[6,-1]],"name":"Three-tier square spiral","category":"3D geometry","kind":"Motion sampled","motionSampled":true,"yaw":0.7,"pitch":0.5,"order":[67,65,64,62,61,59,58,56,55,53,50,48,45,43,40,38,35,33,26,24,17,15,8,6]},
 {"code":[1,3,3,1,3,1,1,3,1,3,3,1,3,1,1,3,1,3,3,0,0,0,0,0,0,2,3,1,3,3,1,3,1,1,3,1,3,3,1,3,1,1,3,1,3,3,0,0,0,0,0,0,1,1,3,1,3,3,1,3,1,1,3,1,3,3,1,3,1,1,3],"moves":[[0,1],[1,-1],[2,-1],[3,1],[4,-1],[6,1],[5,1],[7,-1],[8,1],[10,-1],[9,-1],[11,1],[12,-1],[14,1],[15,-1],[16,1],[13,1],[18,-1],[17,-1],[26,-1],[25,-2],[27,1],[29,-1],[28,-1],[30,1],[31,-1],[33,1],[32,1],[34,-1],[35,1],[37,-1],[36,-1],[38,1],[39,-1],[41,1],[42,-1],[43,1],[45,-1],[40,1],[44,-1],[52,1],[53,1],[54,-1],[55,1],[57,-1],[58,1],[56,-1],[59,-1],[61,1],[60,1],[62,-1],[65,-1],[63,1],[66,1],[67,-1],[64,-1],[69,1],[68,1],[70,-1]],"name":"Three open ball clusters","category":"3D geometry","kind":"Motion sampled","motionSampled":true,"yaw":0.7,"pitch":0.5,"order":[0,1,2,3,4,6,5,7,8,10,9,11,12,14,15,16,13,18,17,26,25,27,29,28,30,31,33,32,34,35,37,36,38,39,41,42,43,45,40,44,52,53,54,55,57,58,56,59,61,60,62,65,63,66,67,64,69,68,70]},
 {"name":"Quarter-turn zigzag","category":"3D geometry","kind":"Motion sampled","code":[0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,0],"order":[1,4,6,8,11,13,15,18,20,22,25,27,29,32,34,36,39,41,43,46,48,50,53,55,57,60,62,64,67,69],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Folded ribbon lattice","category":"3D geometry","kind":"Motion sampled","code":[2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2,0,1,2,0,0,0,2],"order":[0,2,3,7,9,10,14,16,17,21,23,24,28,30,31,35,37,38,42,44,45,49,51,52,56,58,59,63,65,66,70],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Interleaved staircase","category":"3D geometry","kind":"Motion sampled","code":[0,0,0,3,1,1,0,0,0,3,0,2,3,0,0,0,0,3,1,1,0,0,0,3,0,2,3,0,0,0,0,3,1,1,0,0,0,3,0,2,3,0,0,0,0,3,1,1,0,0,0,3,0,2,3,0,0,0,0,3,1,1,0,0,0,3,0,2,3,0,0],"order":[68,67,65,61,60,59,54,53,51,47,46,45,40,39,37,33,32,31,26,25,23,19,18,17,12,11,9,5,4,3],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Twisted column","category":"3D geometry","kind":"Motion sampled","code":[0,3,0,0,2,3,3,0,1,3,0,3,0,3,0,0,2,3,3,0,1,3,0,3,0,3,0,0,2,3,3,0,1,3,0,3,0,3,0,0,2,3,3,0,1,3,0,3,0,3,0,0,2,3,3,0,1,3,0,3,0,3,0,0,2,3,3,0,1,3,0],"order":[69,68,66,65,64,61,59,57,56,54,53,52,49,47,45,44,42,41,40,37,35,33,32,30,29,28,25,23,21,20,18,17,16,13,11,9,8,6,5,4,1],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Layered helical column","category":"3D geometry","kind":"Motion sampled","code":[1,0,1,2,0,0,2,0,0,1,0,1,2,0,0,2,0,0,1,0,1,2,0,0,2,0,0,1,0,1,2,0,0,2,0,0,1,0,1,2,0,0,2,0,0,1,0,1,2,0,0,2,0,0,1,0,1,2,0,0,2,0,0,1,0,1,2,0,0,2,0],"order":[0,2,3,6,9,11,12,15,18,20,21,24,27,29,30,33,36,38,39,42,45,47,48,51,54,56,57,60,63,65,66,69],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Offset wave","category":"3D geometry","kind":"Motion sampled","code":[3,0,0,3,0,0,2,0,2,1,0,0,2,3,0,0,3,0,0,2,0,2,1,0,0,2,3,0,0,3,0,0,2,0,2,1,0,0,2,3,0,0,3,0,0,2,0,2,1,0,0,2,3,0,0,3,0,0,2,0,2,1,0,0,2,3,0,0,3,0,0],"order":[68,65,64,61,60,58,55,52,51,48,47,45,42,39,38,35,34,32,29,26,25,22,21,19,16,13,12,9,8,6,3,0],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Square spring","category":"3D geometry","kind":"Motion sampled","code":[0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0,3,0,3,0,0],"order":[1,3,6,8,11,13,16,18,21,23,26,28,31,33,36,38,41,43,46,48,51,53,56,58,61,63,66,68],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Diagonal folded column","category":"3D geometry","kind":"Motion sampled","code":[0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0,2,1,0,0,0],"order":[67,66,62,61,57,56,52,51,47,46,42,41,37,36,32,31,27,26,22,21,17,16,12,11,7,6,2,1],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Open 3D wave","category":"3D geometry","kind":"Motion sampled","code":[3,0,1,0,0,0,0,1,0,0,2,3,0,1,0,0,0,0,1,0,0,2,3,0,1,0,0,0,0,1,0,0,2,3,0,1,0,0,0,0,1,0,0,2,3,0,1,0,0,0,0,1,0,0,2,3,0,1,0,0,0,0,1,0,0,2,3,0,1,0,0],"order":[68,66,65,62,57,55,54,51,46,44,43,40,35,33,32,29,24,22,21,18,13,11,10,7,2,0],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Raised zigzag","category":"3D geometry","kind":"Motion sampled","code":[0,1,0,0,0,0,2,0,0,2,1,0,0,0,1,0,0,0,0,2,0,0,2,1,0,0,0,1,0,0,0,0,2,0,0,2,1,0,0,0,1,0,0,0,0,2,0,0,2,1,0,0,0,1,0,0,0,0,2,0,0,2,1,0,0,0,1,0,0,0,0],"order":[66,62,61,58,53,49,48,45,40,36,35,32,27,23,22,19,14,10,9,6,1],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Triangular twist ladder","category":"3D geometry","kind":"Motion sampled","code":[0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3,0,0,2,0,3,3],"order":[1,3,4,7,9,10,13,15,16,19,21,22,25,27,28,31,33,34,37,39,40,43,45,46,49,51,52,55,57,58,61,63,64,67,69,70],"motionSampled":true,"yaw":0.7,"pitch":0.5},
 {"name":"Compact toy pistol (gun)","category":"Compact 3D","kind":"Motion sampled","code":[2,0,0,2,3,1,1,2,3,0,2,0,1,3,1,2,1,1,1,0,1,0,2,0,3,1,1,0,3,1,3,2,0,3,0,0,1,2,0,3,1,3,3,1,2,0,3,1,2,0,0,3,2,0,1,3,0,3,2,0,3,1,2,0,1,3,0,3,2,3,1],"order":[30,31,36,43,33,40,46,29,47,44,26,54,25,51,52,42,22,48,37,28,39,41,6,20,17,13,5,10,4,0,8,7,57,12,3,14,16,60,58,15,18,61,24,69,55,67,68,62,64,65,70],"motionSampled":true,"yaw":0,"pitch":0.45},
 {"name":"Compact camel","category":"Compact 3D","kind":"Experimental 3D","code":[0,0,0,2,1,1,1,3,1,2,0,1,0,0,3,3,2,0,1,2,3,0,2,0,3,1,0,1,2,3,2,1,0,1,0,2,0,3,1,0,2,0,2,0,2,3,2,1,2,0,2,0,1,0,1,2,3,2,1,1,1,0,0,2,3,1,3,2,0,2,1],"order":[33,27,38,37,30,29,31,40,48,20,44,35,45,56,22,42,25,24,55,46,47,11,58,19,14,28,18,50,57,15,16,52,60,7,54,8,5,6,59,63,70,3,67,65,4,9,64,66,69],"motionSampled":false,"yaw":0,"pitch":0.45},
 {"name":"Rounded block","category":"Compact 3D","kind":"Experimental 3D","code":[2,3,1,0,2,0,3,1,0,0,3,2,0,2,0,1,3,2,0,0,3,0,2,3,1,3,0,1,3,1,0,0,3,3,0,3,3,0,2,1,2,1,2,3,0,3,1,0,3,3,2,1,0,0,2,0,1,1,3,1,0,3,1,3,0,2,0,2,2,0,0],"order":[35,42,32,40,25,24,39,36,50,27,29,48,46,23,41,28,51,38,43,16,57,45,22,20,54,33,56,49,11,62,7,17,58,59,13,15,0,67,65,10,6,63,68,2,1,4,61],"motionSampled":false,"yaw":0.65,"pitch":0.45},
 {"name":"Compact brick","category":"Compact 3D","kind":"Experimental 3D","code":[0,2,1,3,0,2,0,2,1,3,0,2,0,1,3,3,3,3,2,0,2,3,2,1,2,0,0,3,1,2,0,0,2,3,3,1,3,3,2,1,2,0,1,0,2,1,3,1,2,0,1,0,2,2,0,3,3,0,2,0,3,2,3,2,0,2,2,0,2,0,3],"order":[38,37,34,40,29,28,32,36,22,35,20,33,27,42,50,52,39,46,48,23,45,44,21,60,15,14,16,56,58,63,18,24,9,13,55,17,47,53,61,7,66,8,62,1,2,68,3,11,5,70,65],"motionSampled":false,"yaw":0.65,"pitch":0.45},
 {"name":"Compact rocket","category":"Compact 3D","kind":"Experimental 3D","code":[3,3,3,0,3,2,1,2,3,3,1,1,2,3,2,0,0,1,1,3,1,1,3,1,2,0,2,1,2,3,0,3,3,2,3,1,0,3,1,0,1,3,1,0,0,3,2,0,0,2,1,2,3,0,1,3,3,2,1,0,2,3,2,1,0,1,3,0,3,0,2],"order":[32,22,40,35,34,27,31,38,20,42,33,49,24,51,21,45,29,52,18,19,10,37,50,26,41,56,23,9,54,28,46,11,55,17,14,57,58,12,65,13,60,8,6,63,4,0,66,5,7,68,62,70,2,61,1],"motionSampled":false,"yaw":0,"pitch":0.45},
 {"name":"Compact dog","category":"Compact 3D","kind":"Experimental 3D","code":[0,0,0,1,2,1,0,1,0,2,0,3,0,1,2,3,0,2,0,0,0,1,2,1,3,1,2,0,2,0,2,3,0,0,2,2,0,3,1,0,0,0,0,3,0,2,3,3,1,0,0,0,2,1,1,3,1,2,0,0,2,3,0,0,1,2,1,1,1,1,2],"order":[35,34,28,37,38,47,22,31,43,55,45,21,26,24,46,48,25,30,15,14,23,53,11,52,57,7,56,54,65,9,3,61,13,60,5,4,70,67,69,66,17,68,64],"motionSampled":false,"yaw":0,"pitch":0.45},
 outline("Toy pistol (gun) outline",[24, 29, 43, 51, 58, 66, 68],[24, 68, 29, 66, 43, 58, 51],0,"Objects"),
 outline("Camel outline",[4, 8, 10, 15, 19, 22, 26, 31, 34, 36, 42, 46, 50, 53, 55, 60, 64, 67, 69],[4, 69, 8, 67, 10, 64, 15, 60, 19, 55, 22, 53, 26, 50, 31, 46, 36, 42, 34],-1,"Animals"),
 outline("Giraffe outline",[4, 12, 22, 27, 30, 32, 42, 44, 50, 53, 57, 60, 64, 67],[4, 67, 12, 64, 22, 60, 30, 57, 32, 53, 27, 50, 42, 44],-1,"Animals"),
 outline("Dog outline",[6, 9, 13, 20, 24, 27, 31, 35, 38, 42, 48, 51, 53, 58, 62, 65, 69],[6, 69, 9, 65, 13, 62, 20, 58, 24, 53, 27, 51, 31, 48, 35, 42, 38],-1,"Animals"),
 outline("Duck outline",[4, 10, 16, 21, 23, 27, 30, 34, 39, 45, 48, 52, 54, 65, 67, 69],[4, 69, 10, 67, 16, 65, 21, 54, 23, 52, 27, 48, 34, 30, 39, 45],-1,"Animals"),
 outline("Elephant outline",[6, 17, 19, 23, 32, 35, 38, 40, 43, 46, 50, 53, 57, 60, 66, 69],[6, 69, 17, 66, 19, 60, 23, 57, 32, 50, 38, 46, 40, 43, 35, 53],-1,"Animals"),
 outline("Rabbit outline",[6, 8, 14, 17, 23, 26, 34, 37, 43, 47, 52, 54, 58, 63, 67],[6, 67, 8, 63, 14, 58, 17, 54, 23, 52, 26, 47, 34, 43, 37],-1,"Animals"),
 outline("Turtle outline",[4, 8, 12, 21, 25, 29, 33, 37, 40, 46, 48, 51, 53, 60, 64, 67, 69],[4, 69, 8, 67, 12, 64, 21, 60, 25, 53, 29, 51, 33, 48, 37, 46, 40],-1,"Animals"),
 outline("Car outline",[6, 10, 14, 23, 27, 33, 38, 42, 48, 51, 55, 60, 64, 67],[6, 67, 10, 64, 14, 60, 23, 55, 27, 51, 33, 48, 38, 42],-1,"Vehicles"),
 outline("Truck outline",[12, 25, 31, 35, 44, 46, 48, 51, 55, 62, 64, 69],[12, 69, 25, 64, 31, 62, 35, 55, 44, 51, 46, 48],-1,"Vehicles"),
 outline("Airplane outline",[2, 8, 14, 17, 25, 30, 32, 35, 40, 43, 45, 50, 58, 61, 67],[2, 67, 8, 61, 14, 58, 17, 50, 25, 45, 43, 40, 30, 32, 35],0,"Vehicles"),
 outline("Rocket outline",[6, 10, 18, 20, 24, 27, 31, 35, 43, 45, 52, 57, 61, 66, 70],[6, 70, 10, 66, 18, 61, 20, 57, 24, 52, 27, 45, 31, 43, 35],-1,"Vehicles"),
 outline("Sailboat outline",[5, 19, 22, 24, 26, 30, 32, 36, 38, 40, 44, 47, 51, 53, 64, 66, 70],[5, 70, 19, 66, 22, 64, 24, 53, 26, 51, 30, 47, 32, 44, 38, 40, 36],0,"Vehicles"),
 outline("Robot outline",[5, 9, 14, 18, 24, 33, 39, 41, 48, 52, 56, 59, 63, 66, 70],[5, 70, 9, 66, 14, 63, 18, 59, 24, 56, 33, 52, 39, 48, 41],-1,"Objects"),
 outline("Crown outline",[10, 13, 17, 20, 26, 31, 37, 40, 44, 47, 56],[10, 56, 13, 44, 17, 40, 20, 47, 26, 37, 31],-1,"Objects"),
 outline("Tree outline",[5, 13, 16, 20, 24, 28, 32, 39, 43, 45, 51, 53, 58, 66, 70],[5, 70, 13, 66, 16, 58, 20, 53, 24, 51, 28, 45, 32, 43, 39],-1,"Objects"),
 outline("Dinosaur outline",[4, 7, 9, 16, 22, 27, 30, 34, 40, 42, 48, 51, 55, 58, 62, 65, 69],[4, 69, 7, 65, 9, 62, 16, 58, 22, 55, 27, 51, 40, 48, 34, 42, 30],-1,"Animals"),
 outline("Butterfly outline",[8, 13, 19, 22, 26, 33, 40, 42, 48, 51, 55, 58, 62, 65, 69],[8, 69, 13, 65, 19, 62, 22, 58, 26, 55, 33, 51, 40, 48, 42],-1,"Animals"),
 outline("Square frame",[18, 37, 56],[18, 56, 37],0),
 outline("Rectangle frame",[26, 37, 62],[26, 62, 37],0),
 outline("Pixel heart",[3, 7, 12, 21, 25, 29, 31, 35, 38, 42, 46, 50, 52, 61, 66, 70],[3, 70, 7, 66, 12, 61, 21, 52, 25, 50, 29, 46, 31, 42, 35, 38],0,"Objects"),
 outline("Fish outline",[9, 14, 18, 28, 30, 34, 39, 45, 47, 55, 61, 66],[9, 66, 14, 61, 18, 55, 28, 47, 30, 45, 34, 39],1,"Animals"),
 outline("House outline",[19, 30, 34, 36, 40, 44, 49, 51, 55, 59, 63],[19, 63, 30, 59, 34, 55, 36, 51, 40, 49, 44],0,"Objects"),
 outline("Arrow outline",[12, 20, 27, 31, 33, 40, 44, 46, 55, 59],[12, 59, 20, 55, 27, 46, 31, 44, 33, 40],0,"Objects"),
 outline("Letter U",[25, 46],[25, 46],1),
 outline("Letter L",[47],[47],1),
 outline("Letter S",[17, 28, 44, 55],[17, 55, 28, 44],2),
 outline("Square spiral",[15, 26, 39, 48, 59, 66],[15, 66, 26, 59, 48, 39],0),
 outline("Lightning bolt",[12, 24, 32, 41, 56, 66],[12, 66, 24, 56, 32, 41],0,"Objects"),
 outline("Key outline",[9, 20, 29, 39, 55, 60, 65, 67],[9, 67, 20, 65, 39, 60, 29, 55],0,"Objects"),

 {name:"Straight snake",kind:"Starter",code:zero()},
 {name:"Single elbow",kind:"Beginner",code:pattern([[36,2]])},
 {name:"Twisted ribbon",kind:"Beginner",code:pattern([[12,1],[24,3],[36,1],[48,3],[60,1]])},
 {name:"Zigzag",kind:"Intermediate",code:pattern([[12,2],[24,2],[36,2],[48,2],[60,2]])},
 {name:"Three-dimensional wave",kind:"Intermediate",code:pattern([[12,1],[20,1],[28,3],[36,3],[44,1],[52,1],[60,3]])},
 {name:"Staircase",kind:"Intermediate",code:pattern([[10,1],[18,3],[26,1],[34,3],[42,1],[50,3],[58,1],[66,3]])}
];
// Independently checked original recipes; not matched to playlist videos.
const sampledNames=new Set(["Quarter-turn zigzag", "Folded ribbon lattice", "Interleaved staircase", "Twisted column", "Layered helical column", "Offset wave", "Square spring", "Diagonal folded column", "Open 3D wave", "Raised zigzag", "Triangular twist ladder", "Compact toy pistol (gun)", "Toy pistol (gun) outline", "Giraffe outline", "Dog outline", "Duck outline", "Turtle outline", "Car outline", "Rocket outline", "Sailboat outline", "Robot outline", "Tree outline", "Square frame", "Rectangle frame", "Pixel heart", "Fish outline", "House outline", "Arrow outline", "Letter U", "Letter L", "Letter S", "Square spiral", "Lightning bolt", "Key outline", "Straight snake", "Single elbow", "Twisted ribbon", "Zigzag", "Three-dimensional wave", "Staircase", "Camel outline", "Rabbit outline", "Truck outline", "Crown outline", "Butterfly outline"]);
const revisedMoves={"Camel outline":[[21,-2],[66,-2],[52,-2],[68,-2],[25,-2],[35,-2],[33,-2],[30,-2],[3,-2],[54,-2],[45,-2],[59,-2],[49,-2],[41,-2],[7,-2],[14,-2],[18,-2],[63,-2],[9,-2]],"Rabbit outline":[[46,-2],[51,-2],[53,-2],[16,-2],[22,-2],[66,-2],[57,-2],[25,-2],[7,-2],[13,-2],[33,-2],[42,-2],[62,-2],[36,-2],[5,-2]],"Truck outline":[[47,-2],[24,-2],[68,-2],[61,-2],[63,-2],[11,-2],[50,-2],[45,-2],[54,-2],[43,-2],[30,-2],[34,-2]],"Crown outline":[[19,-2],[16,-2],[46,-2],[43,-2],[39,-2],[25,-2],[12,-2],[36,-2],[9,-2],[30,-2],[55,-2]],"Butterfly outline":[[21,-2],[61,-2],[39,-2],[41,-2],[32,-2],[57,-2],[68,-2],[50,-2],[7,-2],[12,-2],[54,-2],[25,-2],[47,-2],[18,-2],[64,-2]]};
for(const p of presets){if(sampledNames.has(p.name)){p.motionSampled=true;p.kind="Motion sampled";}if(revisedMoves[p.name])p.moves=revisedMoves[p.name];}
function solutionOrder(code){const match=presets.find(p=>p.code.every((v,i)=>v===code[i]));return match?.order?.slice()??code.flatMap((v,i)=>v?[i]:[])}
// Signed, zero-based quarter turns allow repeated joints and temporary detours.
const mod4=v=>((v%4)+4)%4;
function recipeMoves(code){
 const p=presets.find(p=>p.code.every((v,i)=>v===code[i]));
 return p?.moves?.map(m=>m.slice())??solutionOrder(code).map(j=>[j,code[j]===3?-1:code[j]]);
}
function applyMove(code,move){
 const [j,d]=move;if(!Number.isInteger(j)||j<0||j>=71||![-2,-1,1,2].includes(d))throw Error('Invalid signed joint turn');
 const next=code.slice();next[j]=mod4(next[j]+d);return next;
}
function verifyMoves(moves){
 if(!Array.isArray(moves)||moves.length>300)throw Error('Use at most 300 ordered turns');
 let state=zero();
 for(let n=0;n<moves.length;n++){
  const [j,d]=moves[n],next=applyMove(state,moves[n]);
  const samples=6*Math.abs(d);
  for(let i=1;i<=samples;i++){const pose=state.slice();pose[j]+=d*i/samples;const cl=collisions(model(pose));if(cl.length)return {ok:false,step:n+1,joint:j+1,angle:d*i/samples*90,pairs:cl};}
  state=next;
 }
 return {ok:true,code:state};
}
// Joint notation: 1..71, or piece notation: 2..72 (moving piece).
// Directions use this simulator's right-hand convention, not an assumed wiki viewpoint.
function parseRecipe(text,numbering='joint'){
 if(!['joint','piece'].includes(numbering))throw Error('Unknown numbering convention');
 const tokens=text.trim().split(/[ ,;\s]+/).filter(Boolean);
 if(!tokens.length||tokens.length>300)throw Error('Enter 1 to 300 turns');
 return tokens.map((token,i)=>{
  const m=/^(\d{1,2})(\+2|-2|\+|-|x)$/i.exec(token);
  if(!m)throw Error('Invalid turn '+(i+1)+': '+token);
  const j=Number(m[1])-(numbering==='piece'?2:1);
  if(j<0||j>=71)throw Error('Number out of range at turn '+(i+1));
  return [j,{'+':1,'-':-1,'+2':2,'-2':-2,x:2}[m[2].toLowerCase()]];
 });
}
function formatRecipe(moves){return moves.map(([j,d])=>(j+1)+({'1':'+','-1':'-','2':'+2','-2':'-2'}[d])).join(' ')}
if(typeof module!=='undefined')module.exports={model,collisions,presets,zero,pattern,overlap,solutionOrder,recipeMoves,applyMove,verifyMoves,parseRecipe,formatRecipe};
