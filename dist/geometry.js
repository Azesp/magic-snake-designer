/* Original geometric model. Unit square connector faces and right-isosceles triangular prisms. */
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,s)=>a.map(x=>x*s), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>Math.hypot(...a), unit=a=>mul(a,1/norm(a));
const faces=[[0,2,1],[3,4,5],[0,1,4,3],[0,3,5,2],[1,2,5,4]];
const base=Array.from({length:72},(_,i)=>{
 const k=Math.floor(i/2), s=i%2?-1:1, x=-k,y=k+(i%2);
 return {v:[[x,y,0],[x+s,y,0],[x,y+s,0],[x,y,1],[x+s,y,1],[x,y+s,1]],pivot:i%2?[x-.5,y,.5]:[x,y+.5,.5],axis:i%2?[0,1,0]:[-1,0,0]};
});
function turn(v,a,theta){const c=Math.cos(theta),s=Math.sin(theta);return add(add(mul(v,c),mul(cross(a,v),s)),mul(a,dot(a,v)*(1-c)))}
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
const presets=[
 {name:"Straight snake",kind:"Starter",code:zero()},
 {name:"Single elbow",kind:"Beginner",code:pattern([[36,2]])},
 {name:"Twisted ribbon",kind:"Beginner",code:pattern([[12,1],[24,3],[36,1],[48,3],[60,1]])},
 {name:"Zigzag",kind:"Intermediate",code:pattern([[12,2],[24,2],[36,2],[48,2],[60,2]])},
 {name:"Three-dimensional wave",kind:"Intermediate",code:pattern([[12,1],[20,1],[28,3],[36,3],[44,1],[52,1],[60,3]])},
 {name:"Staircase",kind:"Intermediate",code:pattern([[10,1],[18,3],[26,1],[34,3],[42,1],[50,3],[58,1],[66,3]])}
];
if(typeof module!=='undefined')module.exports={model,collisions,presets,zero,pattern,overlap};
