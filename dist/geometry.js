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
// Original planar outline recipes: indices are one-based connector numbers.
// Order is intentionally not always ascending: the stable intermediate poses were checked.
const outline=(name,joints,order,quarter=0,category='Geometry')=>({name,category,kind:joints.length>7?'Advanced':'Beginner',code:pattern(joints.map(j=>[j,2])),order:order.map(j=>j-1),yaw:Math.PI*3/4+quarter*Math.PI/2,pitch:0});
const presets=[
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
function solutionOrder(code){const match=presets.find(p=>p.code.every((v,i)=>v===code[i]));return match?.order?.slice()??code.flatMap((v,i)=>v?[i]:[])}
if(typeof module!=='undefined')module.exports={model,collisions,presets,zero,pattern,overlap,solutionOrder};
