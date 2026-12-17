const $=id=>document.getElementById(id), colors=['#fa529d','#fff9ec','#ff9133','#ee4850','#a5dc43','#39b5f5'], colorNames=['pink','white','orange','red','green','blue'];
let code=zero(), selected=0, history=[], future=[], name='Untitled design', parts=model(code), pairs=[], display=parts, showNumbers=true, anim=()=>{};
const camera={yaw:Math.PI*3/4,pitch:.36,zoom:1,focus:false}, guideCam={yaw:Math.PI*3/4,pitch:.55,zoom:1,focus:false};
function shade(hex,l){const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(x=>Math.round(x*l)).join(',')+')'}
function draw(canvas,ps,cam,sel=-1,bad=[],labels=false){
 const rect=canvas.getBoundingClientRect(), w=rect.width,h=rect.height;if(w<1||h<1)return [];
 const dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const u=[Math.cos(cam.yaw),Math.sin(cam.yaw),0], p=[-u[1],u[0],0], v=add(mul(p,Math.cos(cam.pitch)),[0,0,Math.sin(cam.pitch)]), z=cross(u,v), project=a=>[dot(a,u),-dot(a,v),dot(a,z)];
 const projected=ps.map(part=>part.v.map(project));let all=projected.flat();
 if(cam.focus&&sel>=0)all=projected.slice(Math.max(0,sel-4),Math.min(72,sel+6)).flat();
 const bx=[Math.min(...all.map(q=>q[0])),Math.max(...all.map(q=>q[0]))],by=[Math.min(...all.map(q=>q[1])),Math.max(...all.map(q=>q[1]))];
 const scale=Math.min((w-24)/Math.max(2,bx[1]-bx[0]),(h-(h<150?18:82))/Math.max(2,by[1]-by[0]))*cam.zoom, cx=(bx[0]+bx[1])/2,cy=(by[0]+by[1])/2;
 const screen=q=>[(q[0]-cx)*scale+w/2,(q[1]-cy)*scale+h/2,q[2]];
 const screenVertices=projected.map(vs=>vs.map(screen)), list=[], badSet=new Set(bad.flat().map(x=>x-1));
 for(let i=0;i<ps.length;i++)for(const f of faces){const vs=f.map(k=>screenVertices[i][k]), world=f.map(k=>ps[i].v[k]);const n=unit(cross(sub(world[1],world[0]),sub(world[2],world[0])));const front=dot(n,z);if(front<-.00001)continue;list.push({i,vs,depth:vs.reduce((s,v)=>s+v[2],0)/vs.length,lum:.60+.38*Math.max(0,dot(n,unit([-.35,-.25,1])))})}
 list.sort((a,b)=>a.depth-b.depth);
 for(const f of list){ctx.beginPath();f.vs.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=shade(colors[f.i%6],f.lum);ctx.fill();ctx.strokeStyle=badSet.has(f.i)?'#ff566c':f.i===sel||f.i===sel+1&&sel>=0?'#cfff67':'#101827a0';ctx.lineWidth=badSet.has(f.i)||f.i===sel||f.i===sel+1&&sel>=0?1.8:.65;ctx.stroke();}
 if(labels){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 10px system-ui';for(const part of ps){if(scale<18&&part.i!==sel&&part.i!==sel+1&&part.i!==0&&part.i!==71&&part.i%6!==0)continue;const q=screen(project(part.center));if(q[0]<8||q[0]>w-8||q[1]<35||q[1]>h-25)continue;ctx.lineWidth=3;ctx.strokeStyle='#111827';ctx.strokeText(part.i+1,q[0],q[1]);ctx.fillStyle='#f5f7ff';ctx.fillText(part.i+1,q[0],q[1]);}}
 if(sel>=0){const q=screen(project(ps[sel].pivot));ctx.beginPath();ctx.arc(q[0],q[1],5,0,Math.PI*2);ctx.fillStyle='#cfff67';ctx.fill();ctx.strokeStyle='#14200a';ctx.lineWidth=1.5;ctx.stroke();}
 return list;
}
let hit=[];function redraw(){hit=draw($('scene'),display,camera,selected,pairs,showNumbers)}
function update(){parts=model(code);display=parts;pairs=collisions(parts);$('status').textContent=pairs.length?pairs.length+' overlapping pair'+(pairs.length===1?'':'s')+' · '+pairs.slice(0,3).map(p=>p.join(' & ')).join(', '):'✓ No overlapping pieces';$('status').classList.toggle('bad',pairs.length>0);$('designName').textContent=name;$('turnCount').textContent=code.filter(Boolean).length+' of 71 joints twisted';$('code').value=code.join('');$('undo').disabled=!history.length;$('redo').disabled=!future.length;select(selected);try{localStorage.setItem('snake72-draft',JSON.stringify({code,name}))}catch{}}
function select(i){selected=Math.max(0,Math.min(70,i));$('jointCount').textContent=(selected+1)+' / 71';$('jointTitle').textContent='Joint '+(selected+1);$('jointRange').value=selected+1;$('swatches').innerHTML='<i style="background:'+colors[selected%6]+'"></i> Piece '+(selected+1)+' <span>+</span> <i style="background:'+colors[(selected+1)%6]+'"></i> Piece '+(selected+2);$('degree').textContent=code[selected]*90+'°';document.querySelectorAll('[data-pos]').forEach(b=>b.classList.toggle('active',+b.dataset.pos===code[selected]));Array.from($('jointGrid').children).forEach((b,j)=>{b.classList.toggle('selected',j===selected);b.classList.toggle('changed',!!code[j]);b.title='Joint '+(j+1)+': '+code[j]*90+'°'});$('prev').disabled=selected===0;$('next').disabled=selected===70;redraw();}
function state(){return {code:code.slice(),name}}
function restore(s){anim();code=s.code.slice();name=s.name;update()}
function commit(c,n=name){history.push(state());if(history.length>150)history.shift();future=[];restore({code:c,name:n})}
function animate(canvas,cam,start,target,j,duration,cb,finish,signedTurn){let t0=performance.now(),delta=target[j]-start[j],id=0,cancelled=false;if(signedTurn!==undefined)delta=signedTurn;else{if(delta===3)delta=-1;if(delta===-3)delta=1;}function frame(now){if(cancelled)return;const t=Math.min(1,Math.max(0,(now-t0)/duration)),ease=t*t*(3-2*t),a=start.slice();a[j]=start[j]+delta*ease;cb(model(a));if(t<1){id=requestAnimationFrame(frame);return}finish()}id=requestAnimationFrame(frame);return ()=>{cancelled=true;cancelAnimationFrame(id)}}
function twist(n){if(code[selected]===n)return;let before=code.slice(),c=code.slice(),j=selected;c[j]=n;commit(c);anim=animate($('scene'),camera,before,c,j,325,p=>{display=p;redraw()},()=>{display=parts;redraw()})}
for(let j=0;j<71;j++){const b=document.createElement('button');b.textContent=j+1;b.onclick=()=>select(j);$('jointGrid').append(b)}
$('prev').onclick=()=>select(selected-1);$('next').onclick=()=>select(selected+1);$('jointRange').oninput=e=>select(+e.target.value-1);document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>twist(+b.dataset.pos));$('left').onclick=()=>twist((code[selected]+3)%4);$('right').onclick=()=>twist((code[selected]+1)%4);$('undo').onclick=()=>{if(history.length){future.push(state());restore(history.pop())}};$('redo').onclick=()=>{if(future.length){history.push(state());restore(future.pop())}};$('reset').onclick=()=>{commit(zero(),'Untitled design');camera.zoom=1;camera.focus=false;select(0)};
$('fit').onclick=()=>{camera.zoom=1;camera.focus=false;redraw()};$('zoomIn').onclick=()=>{camera.zoom=Math.min(25,camera.zoom*1.3);redraw()};$('zoomOut').onclick=()=>{camera.zoom=Math.max(.3,camera.zoom/1.3);redraw()};$('focus').onclick=()=>{camera.focus=!camera.focus;camera.zoom=1;redraw()};$('top').onclick=()=>{camera.pitch=0;camera.yaw=Math.PI*3/4;redraw();$('top').classList.add('on');$('iso').classList.remove('on')};$('iso').onclick=()=>{camera.pitch=.5;camera.yaw=Math.PI*3/4;redraw();$('iso').classList.add('on');$('top').classList.remove('on')};$('labels').onclick=()=>{showNumbers=!showNumbers;$('labels').classList.toggle('on',showNumbers);redraw()};
function inside(x,y,vs){let yes=false;for(let i=0,j=vs.length-1;i<vs.length;j=i++){const a=vs[i],b=vs[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
function gestures(canvas,cam,render,pick){let points=new Map(), moved=false;canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);if(!points.size)moved=false;points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size>1)moved=true};canvas.onpointermove=e=>{if(!points.has(e.pointerId))return;const old=points.get(e.pointerId),next=[e.clientX,e.clientY];if(points.size===2){const other=[...points.entries()].find(([id])=>id!==e.pointerId)[1];cam.zoom=Math.min(25,Math.max(.3,cam.zoom*norm(sub(next,other))/Math.max(1,norm(sub(old,other)))));moved=true}else{const dx=next[0]-old[0],dy=next[1]-old[1];if(Math.abs(dx)+Math.abs(dy)>2)moved=true;if(moved){cam.yaw+=dx*.008;cam.pitch=Math.max(-1.55,Math.min(1.55,cam.pitch+dy*.008))}}points.set(e.pointerId,next);render()};canvas.onpointerup=e=>{if(!moved&&points.size===1&&pick){const b=canvas.getBoundingClientRect();pick(e.clientX-b.left,e.clientY-b.top)}points.delete(e.pointerId)};canvas.onpointercancel=e=>points.delete(e.pointerId);canvas.onwheel=e=>{e.preventDefault();cam.zoom=Math.max(.3,Math.min(25,cam.zoom*Math.exp(-e.deltaY*.001)));render()}}
gestures($('scene'),camera,redraw,(x,y)=>{const face=hit.slice().reverse().find(f=>inside(x,y,f.vs));if(face)select(face.i)});
const tiles=[];
function presetCamera(p,cam){cam.yaw=p.yaw??Math.PI*3/4;cam.pitch=p.pitch??.5;cam.zoom=1;cam.focus=false}
function choosePreset(p){presetCamera(p,camera);commit(p.code,p.name)}
for(const p of presets){
 const card=document.createElement('div');card.className='preset';
 const load=document.createElement('button');load.className='preset-preview';load.title='Load '+p.name+' in editor';
 const canvas=document.createElement('canvas');const title=document.createElement('strong');title.textContent=p.name;
 const sub=document.createElement('small');const count=p.moves?.length??p.code.filter(Boolean).length;sub.textContent=p.kind+' · '+count+' turn'+(count===1?'':'s');
 load.append(canvas,title,sub);load.onclick=()=>choosePreset(p);
 const solution=document.createElement('button');solution.className='preset-solution';solution.textContent=!p.motionSampled?'Preview steps':'Solution';solution.onclick=()=>{choosePreset(p);openGuide(p)};
 card.append(load,solution);$('presets').append(card);tiles.push([canvas,model(p.code),p,card]);
}
function drawTiles(){tiles.forEach(([c,ps,p,card])=>{if(!card.hidden)draw(c,ps,{yaw:p.yaw??Math.PI*3/4,pitch:p.pitch??.65,zoom:.96,focus:false})})}
function filterShapes(){const q=$('shapeSearch').value.trim().toLowerCase(),category=$('shapeCategory').value||'All';let count=0;for(const [,,p,card] of tiles){const type=p.category??'Starter';const matches=(category==='All'||category===type)&&[p.name,type,p.kind].join(' ').toLowerCase().includes(q);card.hidden=!matches;if(matches)count++}$('shapeResults').textContent=count?count+' of '+tiles.length+' shapes':'No matching shapes. Try another name or category.';drawTiles()}
$('shapeSearch').oninput=filterShapes;$('shapeCategory').onchange=filterShapes;
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
function loadSaves(){try{return JSON.parse(localStorage.getItem('snake72-saves')||'[]').filter(x=>x&&valid(x.code)&&typeof x.name==='string')}catch{return []}}
function valid(c){return Array.isArray(c)&&c.length===71&&c.every(x=>Number.isInteger(x)&&x>=0&&x<=3)}
function renderSaves(){const list=$('savedList');list.replaceChildren();const saves=loadSaves();if(!saves.length){const p=document.createElement('p');p.className='empty';p.textContent='No saved designs yet. Create a shape and save it here.';list.append(p)}saves.forEach((s,i)=>{const row=document.createElement('div'),load=document.createElement('button'),del=document.createElement('button');row.className='saved-item';load.className='load';load.textContent=s.name;load.onclick=()=>commit(s.code,s.name);del.textContent='Delete';del.onclick=()=>{if(confirm('Delete '+s.name+'?')){saves.splice(i,1);try{localStorage.setItem('snake72-saves',JSON.stringify(saves));renderSaves()}catch{toast('Browser storage unavailable')}}};row.append(load,del);list.append(row)})}
$('saveTop').onclick=()=>{$('saveName').value=name==='Untitled design'?'':name;$('saveDialog').showModal()};$('closeSave').onclick=()=>$('saveDialog').close();$('saveForm').onsubmit=e=>{e.preventDefault();const n=$('saveName').value.trim();if(!n)return;const saves=loadSaves();saves.unshift({name:n,code:code.slice()});try{localStorage.setItem('snake72-saves',JSON.stringify(saves));name=n;update();renderSaves();$('saveDialog').close();toast('Design saved')}catch{toast('Browser storage unavailable')}};
$('importBtn').onclick=()=>{$('importCode').value='';$('importError').textContent='';$('importDialog').showModal()};$('closeImport').onclick=()=>$('importDialog').close();$('importForm').onsubmit=e=>{e.preventDefault();const s=$('importCode').value.replace(/\s/g,'');if(!/^[0-3]{71}$/.test(s)){$('importError').textContent='Enter exactly 71 digits from 0 to 3.';return}commit([...s].map(Number),'Imported design');$('importDialog').close()};$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(code.join(''));toast('Shape code copied')}catch{$('code').select();toast('Select and copy the shape code')}};
let target=[],steps=[],step=0,gParts=model(zero()),gAnim=()=>{},playing=false,busy=false,playTimer,guideVerified=false;
function gDraw(){draw($('guideCanvas'),gParts,guideCam,(step?steps[step-1]:steps[0])?.[0]??-1,[],true)}
function stepCode(k){return steps.slice(0,k).reduce(applyMove,zero())}
function instruction(move){const [j,d]=move;return 'Hold piece '+(j+1)+' ('+colorNames[j%6]+'). Rotate piece '+(j+2)+' ('+colorNames[(j+1)%6]+') '+Math.abs(d)*90+'° in the '+(d<0?'negative':'positive')+' direction.'}
function renderRecipe(){
 const preset=presets.find(p=>p.code.every((v,i)=>v===target[i]));
 const list=$('recipeList');list.replaceChildren();let working=zero(),blocked=0;
 for(const [n,move] of steps.entries()){working=applyMove(working,move);const cl=collisions(model(working));if(cl.length)blocked++;
 const li=document.createElement('li');li.textContent='Joint '+(move[0]+1)+': '+instruction(move)+(cl.length?' · Overlap warning':'');li.dataset.step=String(n+1);list.append(li)}
 $('recipeStatus').textContent=steps.length?(blocked?blocked+' intermediate pose(s) overlap. Rearrangement may be necessary.':(guideVerified?'All turns checked at 15° intervals in the simulator. Continuous motion and physical fit are not certified.':preset?.category==='Compact 3D'?'Experimental: stationary poses are overlap-free, but this order has not passed sampled motion checks. Do not force your physical puzzle.':'All listed stable poses are overlap-free in the simulator. Physical motion is not certified.')):'No turns needed. The snake is already straight.';
}
function guideUpdate(){const m=step?steps[step-1]:steps[0],c=stepCode(step),cl=collisions(model(c));$('guideStep').textContent='Step '+step+' of '+steps.length+(cl.length?' · '+cl.length+' overlapping pairs':'');$('progressBar').style.width=(steps.length?step/steps.length*100:100)+'%';$('guideText').textContent=!steps.length?'This design is already straight.':!step?'Start with all 72 pieces straight. Press Next to begin.': 'Joint '+(m[0]+1)+': '+instruction(m)+(step===steps.length?' Shape complete!':'');$('guidePrev').disabled=busy||step===0;$('guideNext').disabled=busy||step===steps.length;$('guidePlay').disabled=!steps.length;$('guidePlay').textContent=playing?'Pause':'Play';Array.from($('recipeList').children).forEach((li,i)=>{li.classList.toggle('complete',i<step);li.classList.toggle('current',i===step-1)});gDraw();}
function stopPlay(){playing=false;clearTimeout(playTimer);guideUpdate()}
function go(k){if(busy||k<0||k>steps.length||k===step)return;const start=stepCode(step),end=stepCode(k),[j,d]=steps[Math.min(step,k)],signed=k>step?d:-d;step=k;busy=true;guideUpdate();gAnim=animate($('guideCanvas'),guideCam,start,end,j,+$('speed').value,p=>{gParts=p;gDraw()},()=>{gParts=model(end);busy=false;guideUpdate();if(playing){if(step===steps.length)stopPlay();else playTimer=setTimeout(()=>go(step+1),250)}},signed)}
function openGuide(p=presets.find(x=>x.code.every((v,i)=>v===code[i])),explicit=null){gAnim();clearTimeout(playTimer);target=code.slice();steps=explicit??recipeMoves(target);guideVerified=!!explicit||!!p?.motionSampled;step=0;busy=false;playing=false;gParts=model(zero());if(p)presetCamera(p,guideCam);else{guideCam.zoom=1;guideCam.focus=false;guideCam.yaw=camera.yaw;guideCam.pitch=camera.pitch}
 $('guideFocus').textContent='Focus joint';$('guideName').textContent=name;$('guide').showModal();renderRecipe();guideUpdate()}
$('instructions').onclick=()=>openGuide();
$('copySteps').onclick=async()=>{const text=[name+' — 72 pieces','Start with the pink end and all joints straight. Right-hand direction along the joint axis.',...steps.map((m,i)=>(i+1)+'. Joint '+(m[0]+1)+': '+instruction(m))].join('\n');try{await navigator.clipboard.writeText(text);$('copySteps').textContent='Copied';setTimeout(()=>$('copySteps').textContent='Copy steps',1800)}catch{$('copySteps').textContent='Copy unavailable — select steps manually'}};
$('guideFocus').onclick=()=>{guideCam.focus=!guideCam.focus;guideCam.zoom=1;$('guideFocus').textContent=guideCam.focus?'Fit entire shape':'Focus joint';gDraw()};$('guideNext').onclick=()=>{stopPlay();go(step+1)};$('guidePrev').onclick=()=>{stopPlay();go(step-1)};$('guidePlay').onclick=()=>{if(playing){stopPlay();return}if(step===steps.length){step=0;gParts=model(zero())}playing=true;guideUpdate();if(!busy)go(step+1)};$('guideStart').onclick=()=>{gAnim();stopPlay();busy=false;step=0;gParts=model(zero());guideUpdate()};$('closeGuide').onclick=()=>$('guide').close();$('guide').onclose=()=>{gAnim();clearTimeout(playTimer);playing=false;busy=false};gestures($('guideCanvas'),guideCam,gDraw);
try{const draft=JSON.parse(localStorage.getItem('snake72-draft'));if(draft&&valid(draft.code)){code=draft.code;name=typeof draft.name==='string'?draft.name:name}}catch{}
renderSaves();update();new ResizeObserver(()=>{redraw();drawTiles();if($('guide').open)gDraw()}).observe($('scene'));filterShapes();

// Catalogue uses public video identifiers, not copied folding methods.
const tutorialPageSize=24;let tutorialPage=0;
function renderTutorials(reset=false){
 if(reset)tutorialPage=0;
 const q=$('tutorialSearch').value.trim().toLowerCase(),type=$('tutorialType').value||'All',status=$('tutorialStatus').value||'All';
 const coverage=tutorials.map(t=>tutorialCoverage(t));$('coverageSummary').textContent=coverage.filter(c=>c.status==='reviewed').length+' of '+coverage.filter(c=>c.status!=='unsupported').length+' exact single-snake solutions reviewed · '+coverage.filter(c=>c.alternative).length+' playable original alternatives · '+coverage.filter(c=>c.status==='unsupported').length+' combined/mixed entries outside the 72-piece editor';
 const filtered=tutorials.filter(t=>(type==='All'||(type==='single'&&(t.kind==='single'||t.kind==='slow'))||(type==='slow'&&t.kind==='slow')||(type==='multi'&&t.kind!=='single'&&t.kind!=='slow'))&&[t.name,t.kind].join(' ').toLowerCase().includes(q)&& (status==='All'||(status==='alternative'?!!tutorialCoverage(t).alternative:tutorialCoverage(t).status===status)));
 const pages=Math.max(1,Math.ceil(filtered.length/tutorialPageSize));tutorialPage=Math.min(tutorialPage,pages-1);
 const grid=$('tutorialGrid');grid.replaceChildren();
 for(const t of filtered.slice(tutorialPage*tutorialPageSize,(tutorialPage+1)*tutorialPageSize)){
  const link=document.createElement('a');link.className='tutorial-link';link.href='https://www.youtube.com/watch?v='+t.id;link.target='_blank';link.rel='noopener noreferrer';
  const title=document.createElement('strong');title.textContent=t.name;const info=document.createElement('span');info.textContent=t.kind==='single'?'72 pieces · Watch ↗':t.kind==='slow'?'72 pieces · Slow tutorial ↗':t.kind+' · Watch ↗';link.append(title,info);
  const c=tutorialCoverage(t),card=document.createElement('div');card.className='tutorial-card';card.append(link);
  const state=document.createElement('span');state.className='tutorial-state';state.textContent=c.status==='reviewed'?'Reviewed reference match':c.status==='unsupported'?'Requires multiple or different puzzle sizes':'Exact solution pending';card.append(state);
  if(c.recipe){const play=document.createElement('button');play.textContent='Play reviewed solution';play.onclick=()=>{try{const r={name:t.name,turns:c.recipe.turns},checked=validateRecipe(r);if(checked.code.join('')!==c.recipe.targetCode)throw Error('Reference target mismatch');playRecipe(r,checked)}catch(e){toast(e.message)}};card.append(play)}
  if(c.alternative){const p=presets.find(p=>p.name===c.alternative&&p.motionSampled);if(p){const play=document.createElement('button');play.textContent='Play original: '+p.name;play.onclick=()=>{choosePreset(p);openGuide(p)};card.append(play)}}
  if(c.status!=='unsupported'){const input=document.createElement('button');input.className='subtle';input.textContent='Import reference sequence';input.onclick=()=>openRecipeImport(t);card.append(input)}
  const personal=loadRecipes().find(r=>r.source===t.id);if(personal){const play=document.createElement('button');play.textContent='Play personal recipe';play.onclick=()=>{try{playRecipe(personal)}catch(e){toast(e.message)}};card.append(play)}
  grid.append(card);
 }
 $('tutorialResults').textContent=filtered.length?filtered.length+' of '+tutorials.length+' videos · Page '+(tutorialPage+1)+' of '+pages:'No matching tutorials.';
 $('tutorialPrev').disabled=tutorialPage===0;$('tutorialNext').disabled=tutorialPage===pages-1;
}
$('tutorialSearch').oninput=()=>renderTutorials(true);$('tutorialType').onchange=()=>renderTutorials(true);$('tutorialStatus').onchange=()=>renderTutorials(true);$('tutorialPrev').onclick=()=>{if(tutorialPage>0)tutorialPage--;renderTutorials()};$('tutorialNext').onclick=()=>{if(!$('tutorialNext').disabled)tutorialPage++;renderTutorials()};renderTutorials();

// Personal recipes are stored separately so a final-pose code never loses its folding order.
function loadRecipes(){
 try{return JSON.parse(localStorage.getItem('snake72-recipes')||'[]').filter(r=>r&&typeof r.name==='string'&&typeof r.turns==='string'&&typeof r.source==='string').slice(0,100)}catch{return []}
}
function validateRecipe(r){
 const moves=parseRecipe(r.turns),result=verifyMoves(moves);
 if(!result.ok)throw Error('Collision at step '+result.step+', joint '+result.joint+' ('+result.angle+'°): pieces '+result.pairs[0].join(' and '));
 return {moves,code:result.code};
}
function playRecipe(r,checked=validateRecipe(r)){
 commit(checked.code,r.name);openGuide(null,checked.moves);
}
function renderSavedRecipes(){
 const list=$('savedRecipes');list.replaceChildren();
 for(const [i,r] of loadRecipes().entries()){
  const row=document.createElement('div');row.className='saved-item';
  const play=document.createElement('button');play.className='load';play.textContent=r.name+' · Play personal recipe';play.onclick=()=>{try{playRecipe(r)}catch(e){toast(e.message)}};
  const copy=document.createElement('button');copy.textContent='Copy notation';copy.onclick=async()=>{try{await navigator.clipboard.writeText(r.turns);toast('Notation copied')}catch{toast('Copy unavailable')}};
  const del=document.createElement('button');del.textContent='Delete';del.onclick=()=>{if(confirm('Delete '+r.name+'?')){try{const all=loadRecipes();all.splice(i,1);localStorage.setItem('snake72-recipes',JSON.stringify(all));renderSavedRecipes();renderTutorials()}catch{toast('Browser storage unavailable')}}};
  row.append(play,copy,del);
  const t=tutorials.find(t=>t.id===r.source);if(t){const a=document.createElement('a');a.href='https://www.youtube.com/watch?v='+t.id;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Reference: '+t.name;row.append(a)}
  list.append(row);
 }
}
for(const t of tutorials.filter(t=>t.kind==='single'||t.kind==='slow')){const option=document.createElement('option');option.value=t.id;option.textContent=t.name;$('recipeSource').append(option)}
function openRecipeImport(t){$('recipeName').value=t?.name??'';$('recipeSource').value=t?.id??'';$('recipeNumbering').value='joint';$('recipeInput').value='';$('recipeError').textContent='';$('recipeDialog').showModal()}
$('recipeImport').onclick=()=>openRecipeImport();
$('closeRecipe').onclick=()=>$('recipeDialog').close();
$('recipeForm').onsubmit=e=>{
 e.preventDefault();
 try{
  const n=$('recipeName').value.trim();if(!n||n.length>100)throw Error('Enter a name (1–100 characters)');
  const source=$('recipeSource').value;if(source&&!tutorials.some(t=>t.id===source&&(t.kind==='single'||t.kind==='slow')))throw Error('Choose a single-snake reference');
  const r={name:n,turns:formatRecipe(parseRecipe($('recipeInput').value,$('recipeNumbering').value)),source};
  const checked=validateRecipe(r),all=loadRecipes();all.unshift(r);
  try{localStorage.setItem('snake72-recipes',JSON.stringify(all.slice(0,100)));renderSavedRecipes();renderTutorials()}catch{toast('Browser storage unavailable; playing without saving')}
  $('recipeDialog').close();playRecipe(r,checked);
 }catch(e){$('recipeError').textContent=e.message}
};
renderSavedRecipes();
