/* Offline authoring helper: find a signed ordered path from a supplied target pose.
 * This bounded reverse search is not a complete solver and does not infer target geometry.
 */
const {model,collisions,applyMove,verifyMoves,formatRecipe}=require('../dist/geometry.js');
function planFold(target,{attempts=8,seed=37}={}){
 if(!Array.isArray(target)||target.length!==71||target.some(v=>!Number.isInteger(v)||v<0||v>3))throw Error('Target must be 71 digits (0–3)');
 if(!Number.isInteger(attempts)||attempts<1||attempts>40)throw Error('Use 1–40 attempts');
 if(collisions(model(target)).length)return {ok:false,reason:'Target overlaps'};
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 const clear=(code,j,d)=>{const n=6*Math.abs(d);for(let k=1;k<=n;k++){const pose=code.slice();pose[j]+=d*k/n;if(collisions(model(pose)).length)return false}return true};
 let best=71;
 for(let a=0;a<attempts;a++){
  let c=target.slice(),reverse=[],remaining=c.flatMap((v,i)=>v?[i]:[]);
  while(remaining.length){
   const ordered=remaining.slice();
   if(a===1)ordered.reverse();
   if(a>1)for(let i=ordered.length-1;i>0;i--){const k=Math.floor(random()*(i+1));[ordered[i],ordered[k]]=[ordered[k],ordered[i]]}
   let chosen;
   for(const j of ordered){for(const d of c[j]===2?[2,-2]:[c[j]===3?1:-1]){if(clear(c,j,d)){chosen=[j,d];break}}if(chosen)break}
   if(!chosen)break;
   const [j,d]=chosen;reverse.push([j,-d]);c=applyMove(c,chosen);remaining=remaining.filter(k=>k!==j);
  }
  best=Math.min(best,remaining.length);
  if(!remaining.length){const moves=reverse.reverse(),result=verifyMoves(moves);if(result.ok&&result.code.every((v,i)=>v===target[i]))return {ok:true,moves};}
 }
 return {ok:false,reason:'No path found within bounded search; additional turns or search may be required',remaining:best};
}
if(require.main===module){
 const input=process.argv[2]||'';
 if(!/^[0-3]{71}$/.test(input)){console.error('Usage: node scripts/plan-fold.cjs <71-digit target>');process.exitCode=2;}
 else{const result=planFold([...input].map(Number));if(result.ok)console.log(formatRecipe(result.moves));else{console.error(result.reason);process.exitCode=1}}
}
module.exports={planFold};
