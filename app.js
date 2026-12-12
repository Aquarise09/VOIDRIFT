import {combined} from './records.js';
import {session,save,request} from './online.js';
import {play,unlock,settings} from './audio.js';
import {questions,grade,levels,seconds,rarity,points} from './questions.js';
import {games,random,shuffle,gridScore,puzzle,wordPoints} from './engine.js';
const app=document.querySelector('#app'),dlg=document.querySelector('#modal'),content=document.querySelector('#dialogContent');
let view='home',filter='All games',run,round,phase='',alarm=[],records=[],db,saveQueue=Promise.resolve(),storeOk=true;
const today=()=>new Date().toISOString().slice(0,10);
function stop(){alarm.forEach(clearTimeout);alarm=[]}
function later(fn,ms){alarm.push(setTimeout(fn,ms))}
function beep(){play([520,710])}
let level=Number(localStorage.vrDifficulty||0);
let selectedGame=null;
function choose(game){
 stop();run=null;view='choose';phase='';selectedGame=game;
 const title=game===null?'Daily Rift':games[game][0];
 app.innerHTML=`<section class="panel"><div class="eyebrow">Solo · 8 rounds</div><h1>${title}</h1>
 <p>${game===null?'Type one answer per prompt. Rarer entries in the curated answer bank earn more points.':'Choose your challenge.'}</p>
 <div class="levels">${levels.map((name,i)=>button('level-'+i,name+'<small>'+detail(game,i)+'</small>','secondary '+(level===i?'picked':''))).join('')}</div>
 <div class="actions">${button('launch','Play '+levels[level])}${button('home','Back','secondary')}</div></section>`;
 window.scrollTo(0,0)
}
function detail(game,i){
 if(game===null)return seconds[i]+'s · '+['Everyday prompts','Specific categories','Minimum length','Required letter','Combined rules'][i];
 return [(3+i)+' × '+(3+i)+' grid',[3,5,8,11,15][i]+' signals',['Letter loops','Number steps','Alternating steps','Growing gaps','Letter & number'][i],(1.7-i*.25).toFixed(2)+'s per snack',(seconds[i]+5)+'s food fight',(seconds[i]+20)+'s · Unlimited words'][game]
}
const ready=new Promise(resolve=>{try{const req=indexedDB.open('voidrift-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('runs',{keyPath:'key'});req.onsuccess=()=>{db=req.result;const q=db.transaction('runs').objectStore('runs').getAll();q.onsuccess=()=>{records=q.result;resolve()};q.onerror=()=>{storeOk=false;resolve()}};req.onerror=()=>{storeOk=false;resolve()}}catch{storeOk=false;resolve()}});
async function persist(row){await ready;if(records.some(x=>x.key===row.key))return;records.push(row);if(db)await new Promise(resolve=>{let tx=db.transaction('runs','readwrite');tx.objectStore('runs').add(row);tx.oncomplete=resolve;tx.onabort=()=>{if(tx.error?.name!=='ConstraintError')storeOk=false;resolve()}})}
document.body.classList.toggle('low',localStorage.vrMotion==='1');
function nav(active){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.act===active))}
function button(action,label,type='primary'){return '<button class="'+type+'" data-act="'+action+'">'+label+'</button>'}
function home(arcade=false){stop();run=null;view='home';phase='';nav(arcade?'arcade':'home');app.innerHTML=(arcade?'':`<section class="hero"><div class="eyebrow"><i class="dot"></i> DAILY CHALLENGE</div><h1>THE DAILY RIFT</h1><p>Eight questions. Type each answer.<br>Surprise the cosmic judge. The weirder the fit, the bigger the score.</p>${button('daily','<span aria-hidden="true">▶</span> Enter Daily Rift')} ${button('online','Online multiplayer','secondary')} ${button('local','Pass & play','secondary')}${localStorage.vrExtra?button('resume-extra','Resume bonus','secondary'):''}<span class="stats">◷ &nbsp; ${today()} &nbsp; / &nbsp; 8 QUESTIONS</span></section>`)+`<section class="library" style="${arcade?'margin-top:36px':''}"><div class="libraryhead"><div><div class="tiny">FREE PLAY</div><h2>ARCADE LIBRARY</h2></div><span class="counter" id="count"></span></div><div class="filters">${['All games','Memory','Logic','Focus','Words'].map(s=>button('filter-'+s,s,'chip'+(filter===s?' active':''))).join('')}</div><div class="cards" id="cards"></div></section>`;cards()}
function gameArt(i,intro=false){
 if(i===3||i===4)return '<div aria-hidden="true" class="cover cover'+i+'">'+(i===3?'<span>🍕</span>👾<span>🧦</span>':'🧑‍🚀<span>🥧</span>👨‍🍳')+'</div>';
 return '<img class="'+(intro?'introart':'')+'" src="art/game'+i+'.webp" alt="">'
}
function cards(){let list=games.map((g,i)=>({g,i})).filter(({g})=>filter==='All games'||g[1]===filter);document.querySelector('#count').textContent=String(list.length).padStart(2,'0')+' GAMES';document.querySelector('#cards').innerHTML=list.map(({g,i})=>`<button class="card" data-act="game-${i}" style="--c:${g[4]}"><div class="art">${gameArt(i)}<span class="num">VR / 0${i+1}</span></div><div class="info"><div class="tag">${g[1]}</div><div class="cardrow"><h3>${g[0]}</h3><span class="play" aria-hidden="true">▶</span></div><span class="desc">${g[2]}</span></div></button>`).join('')}
function start(i,match=null){stop();if(match)level=match.level??0;let d=today(),key=crypto.randomUUID();run={name:profile.name,inputs:[],details:[],match,key:match?session.code:key,date:d,practice:i===null&&records.some(x=>x.player===profile.id&&x.label==='Daily Rift'&&x.date===d&&x.level===level),daily:i===null,list:i===null?questions(match?session.code:d,level):Array(8).fill(i),scores:match?match.players[session.seat].scores.slice():[],index:0};run.index=run.scores.length;if(run.index===8){standings();return}intro();window.scrollTo(0,0)}
function shell(body){document.body.style.setProperty('--sky',run.index*32+'deg');const idx=run.index,id=run.list[idx],g=games[id];view='game';nav(run.daily?'':'arcade');app.innerHTML=`<section class="panel"><div class="sectiontop"><span class="eyebrow">${run.local?'PILOT '+(run.player+1)+' · '+(idx+1)+'/8':run.daily?(run.match?'OPEN RIFT':run.practice?'DAILY PRACTICE':'DAILY RIFT')+' · QUESTION '+(idx+1)+'/'+run.list.length:'ROUND '+(idx+1)+' / 8'}</span><b class="points">${sum(run.scores).toLocaleString()} pts</b>${button('exit','Exit','link')}</div>${'<div class="progress">'+run.list.map((_,i)=>'<i class="'+(i<run.scores.length?'lit':'')+'"></i>').join('')+'</div>'}<div class="tiny">${levels[level]} · ${['Orbit','Lunar region','Asteroid field','Distant worlds','Nebula','Collapsing star','Event horizon','Singularity'][idx]}</div><h1>${run.daily?id.category:g[0]}</h1><div id="board">${body}</div></section>`}
function intro(){stop();window.scrollTo(0,0);phase='intro';let id=run.list[run.index];if(run.daily){
 phase='playing';round={id:'quiz',prompt:id,started:performance.now()};
 shell(`<div class="question">${id.text}</div><form class="answer"><input type="text" aria-label="Your answer" placeholder="Type your answer" maxlength="100" autocomplete="off" required><button class="primary">Submit</button></form><div class="actions">${button('skip','Skip question','secondary')}</div>`);
 board().querySelector('input').focus();play([294,440]);deadline(seconds[level]);return}
shell(`${gameArt(id,true)}<p>${instructions(id)}</p><div class="actions">${button('begin','Start round')}</div>`)}
const board=()=>document.querySelector('#board');
function instructions(id){
 return ['Memorize '+[3,5,8,12,16][level]+' marked tiles. Select their positions once they disappear.',
 'Repeat '+[3,5,8,11,15][level]+' signals in order using the pads or keys 1–4.',
 'Find the rule and type the missing term.',games[3][3],games[4][3],
 'Find as many words as you can. Use each tile once per word. Minimum length: '+(level>2?4:3)+'.'][id]
}
function tiles(n,cls=''){return '<div class="tiles '+cls+'">'+Array.from({length:n},(_,i)=>`<button class="tile" aria-label="Tile ${i+1}" data-act="tile-${i}">${n===4?i+1:''}</button>`).join('')+'</div>'}
function slot(i){return document.querySelector('[data-act="tile-'+i+'"]')}
function deadline(seconds){const end=performance.now()+1000*seconds;let previous;let div=document.createElement('div');div.className='tiny clock';board().prepend(div);function tick(){let s=Math.ceil((end-performance.now())/1000);if(s!==previous&&s>0&&s<=5)play([680],'Countdown',.09);previous=s;div.textContent=Math.max(0,s)+' seconds left';div.style.setProperty('--remain',Math.max(0,s/seconds*100)+'%');if(s<=0){if(run.daily)answerPrompt('','Time elapsed.');else finish(partial(),'Time elapsed.');return}later(tick,Math.min(250,s*1000))}tick()}
function partial(){switch(round.id){case 0:return gridScore(round.target,round.picks);case 1:return Math.round(1000*round.picks.length/round.target.length);case 4:case 5:return wordPoints(round.words);default:return 0}}
function begin(){if(phase!=='intro')return;stop();let id=run.list[run.index],r=random((run.daily?'vr1/'+run.date:run.key)+'/'+run.index);round={id,r,started:performance.now(),picks:[],words:[],correct:0};phase='playing';let b=board(),num=n=>Math.floor(r()*n);
if(id===0){
 const width=3+level,count=[3,5,8,12,16][level];
 round.target=shuffle([...Array(width*width).keys()],r).slice(0,count);
 const draw=label=>{b.innerHTML='<p>'+label+'</p>'+tiles(width*width);b.querySelector('.tiles').style.gridTemplateColumns='repeat('+width+',1fr)'};
 draw('Remember '+count+' tiles.');phase='reveal';
 round.target.forEach(i=>{slot(i).classList.add('on');slot(i).textContent='◆'});
 later(()=>{phase='playing';draw('Mark the '+count+' tiles.');b.insertAdjacentHTML('beforeend',button('submit','Submit pattern'));deadline(seconds[level])},3000+level*400)
}
if(id===1){round.target=Array.from({length:[3,5,8,11,15][level]},()=>num(4));b.innerHTML='<p class="feedback">Watch the numbered pads.</p>'+tiles(4,'echo');phase='reveal';round.target.forEach((i,j)=>{later(()=>{slot(i).classList.add('on');slot(i).textContent='◆ '+(i+1);beep()},400+j*700);later(()=>{slot(i).classList.remove('on');slot(i).textContent=i+1},850+j*700)});later(()=>{phase='playing';document.querySelector('.feedback').textContent='Your turn. Repeat the signals.';deadline(seconds[level])},400+round.target.length*700)}
if(id===2){
 const task=puzzle(id,run.key,run.index,level);
 round.answers=task.answer;
 b.innerHTML='<p>'+'Type the next term.'+'</p><div class="prompt">'+task.text+' ?'+'</div><form><input type="text" aria-label="Answer" autocomplete="off" maxlength="30" required> <button class="primary">Submit</button></form>';
 deadline(seconds[level]);b.querySelector('input').focus()
}
if(id===3)return snacks();
if(id===4)return duel();
if(id===5){
 const {rack,valid}=puzzle(id,run.key,run.index,level);
 round.valid=valid;round.rackNumber=0;
 b.innerHTML='<p>Enter as many unique words as you can. Minimum '+(level>2?4:3)+' letters. Earn 30 points per letter up to 1,000.</p><div class="prompt">'+shuffle([...rack.toUpperCase()],r).join(' ')+'</div><form><input type="text" maxlength="6" autocomplete="off" aria-label="Your word"> <button class="primary">Add word</button></form><p class="feedback" aria-live="polite"></p><p id="found"></p>'+button('new-letters','New letters','secondary')+' '+button('submit','Finish round','secondary');
 deadline(seconds[level]+20);b.querySelector('input').focus()
}}
async function finish(score,msg){stop();if(['result','saving'].includes(phase))return;
const input=[4,5].includes(round.id)?round.words:[0,1,3].includes(round.id)?round.picks:round.response??'';
if(run.match){const current=run;phase='saving';board().textContent='Saving round…';try{const updated=await request('score',{index:run.index,input,answer:round.response||''});if(current!==run)return;run.match=updated;score=updated.players[session.seat].scores[run.index]}catch{if(current!==run)return;phase='retry';board().innerHTML='<p>Could not sync this round.</p>'+button('retry-save','Retry');board().querySelector('button').onclick=()=>finish(score,msg);return}}
phase='result';score=Math.max(0,Math.min(1000,score));run.scores.push(score);
run.inputs?.push(input);run.details.push({typed:round.raw??round.response??round.words?.join(', ')??'',status:round.reason||'',name:round.hit?.name||'',tier:round.hit?.tier,elapsed:Math.round(performance.now()-round.started)});
play(score?[330,440,554,660,830,990,1320].slice(0,2+(round.hit?.tier??0)):[165,130]);let id=round.id;const last=run.index===run.list.length-1;if(last&&!run.match&&!run.local){run.sync=postScore(run);let rec={player:profile.id,name:run.name,key:run.key,practice:run.practice,date:run.date,at:Date.now(),label:run.daily?'Daily Rift':games[id][0],level,details:run.details,scores:[...run.scores],total:run.scores.reduce((a,b)=>a+b,0)};saveQueue=saveQueue.then(()=>persist(rec))}
if(last&&run.match)saveMatch('online-'+session.code+'-'+session.seat,run.name,run.daily?'Open Rift':games[id][0],run.scores);
if(run.local){localNext();return}
let reveal='';if(id===0){reveal='<div class="tiles" style="grid-template-columns:repeat('+(level+3)+',1fr)">'+Array.from({length:(level+3)**2},(_,i)=>{let a=round.target.includes(i),b=round.picks.includes(i);return '<div style="display:grid;place-items:center" class="tile '+(a&&b?'right':a?'miss':b?'wrong':'')+'">'+(a&&b?'✓':a?'◇':b?'×':'')+'</div>'}).join('')+'</div><small>✓ Correct · ◇ Missed · × Extra</small>'}
shell('<div class="tiny">Round result</div><h2 class="points">'+score.toLocaleString()+ ' points this round</h2><p>Total: '+sum(run.scores).toLocaleString()+' / 8,000</p>'+(run.match?table(run.match):'')+'<p>'+msg+'</p>'+(round.response&&!round.hit&&run.daily?button('report','Flag missing answer','link'):'')+reveal+'<div class="actions">'+button('next',run.local?'Continue':last?'View final results':'Next round')+'</div>')}
function recap(){
 const best=run.details.filter(d=>d.name).sort((a,b)=>b.tier-a.tier)[0];
 const average=sum(run.details.map(x=>x.elapsed))/8000;
 return '<div class="feedback">'+(best?'Rarest answer · '+best.name+' · ':'')+average.toFixed(1)+'s average</div>'
}
function summary(){if(run.local){localNext();return}if(run.match){standings();return}phase='summary';play([330,415,494,660,830], 'Effects',.45);let total=run.scores.reduce((a,b)=>a+b,0);app.innerHTML='<section class="panel"><div class="portal" aria-hidden="true"></div><div class="eyebrow">'+(run.practice?'PRACTICE COMPLETE':run.daily?'DAILY RIFT COMPLETE':'ARCADE COMPLETE')+'</div><h1>Rift stabilized</h1><h2 class="points">'+total.toLocaleString()+' / 8,000</h2><p>'+escapeText(run.name)+' · '+levels[level]+' · '+['Void Initiate','Explorer','Rift Scout','Rift Walker','Cosmic Navigator','Void Master','Dimension Lord','Cosmic Ascendant','Singularity'][Math.floor(total/1000)]+'</p><p>Best round: '+(run.scores.indexOf(Math.max(...run.scores))+1)+' · Scoring rounds: '+run.scores.filter(Boolean).length+'/8</p><p>Personal best: '+Math.max(total,...records.filter(r=>r.player===profile.id&&r.level===level&&r.scores.length===8&&r.label===(run.daily?'Daily Rift':games[run.list[0]][0])).map(r=>r.total)).toLocaleString()+' points</p>'+recap()+review(run)+'<div id="sync"></div><div class="actions">'+button('rank-game','Leaderboard','secondary')+button(run.daily?'daily':'game-'+run.list[0],'Play again')+button('home','Command center','secondary')+button('records','View records','secondary')+'</div></section>';syncNotice(run);window.scrollTo(0,0)}
function saveMatch(key,name,label,scores){
 const rec={key,name,label,level,date:today(),at:Date.now(),scores:[...scores],total:sum(scores)};
 saveQueue=saveQueue.then(()=>persist(rec))
}
async function historyPage(){
 stop();run=null;view='records';phase='';nav('records');await ready;await saveQueue;
 if(view!=='records')return;
 if(db&&storeOk){
  const saved=await new Promise(resolve=>{
   const req=db.transaction('runs').objectStore('runs').getAll();
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve([])
  });
  records=[...new Map([...saved,...records].map(x=>[x.key,x])).values()]
 }
 if(view!=='records')return;
 const rows=combined(records);
 app.innerHTML='<section class="panel"><div class="eyebrow">Explorer log</div><h1>Records</h1>'+
 '<div class="recordtotal"><small>Combined score · This device</small><h2>'+sum(rows.map(x=>x.total)).toLocaleString()+' pts</h2></div>'+
 (storeOk?'':'<p>Storage unavailable. Results are temporary.</p>')+
 (rows.map(x=>'<div class="roundline"><div><strong>'+escapeText(x.label)+'</strong><small>'+escapeText(x.name||'Earlier play')+' · '+x.date+(x.level==null?'':' · '+levels[x.level])+'</small><small>'+x.count+' rounds'+(x.legacy?' · grouped by day':x.practice?' · practice':'')+'</small></div><b>'+x.total.toLocaleString()+' pts</b></div>').join('')||'<p>Finish a match to save your total.</p>')+
 '<div class="actions">'+button('ranks','Leaderboard')+button('home','Command center','secondary')+'</div></section>'
}
function act(a){
if(a==='profile')return editPlayer();
if(a==='ranks'){if(view==='game'&&phase!=='summary'&&!confirm('Leave this run?'))return;return leaderboard()}
if(a==='rank-game')return leaderboard(run.daily?-1:run.list[0],level);
if(a==='bonus')return payBonus();
if(a==='resume-extra')return resumeExtra();
if(a==='new-letters'&&phase==='playing'&&round.id===5){
 const next=puzzle(5,run.key,run.index+(++round.rackNumber),level);
 round.valid=next.valid;
 document.querySelector('.feedback').textContent='New letters ready.';
 document.querySelector('.prompt').textContent=shuffle([...next.rack.toUpperCase()],round.r).join(' ');
 board().querySelector('input').value='';board().querySelector('input').focus();return
}
if(['daily','online','launch'].includes(a)||a.startsWith('game-')){if(!profile.name)return editPlayer(a)}
if(a==='local'){localSetup();return}if(a==='pass'){localTurn();return}if(a==='online'){lobby();return}if(a==='clear-room'){save(null);lobby();return}if(a==='report'){reportAnswer();return}if(a==='settings'){settings(content);dlg.showModal();return}
if(['home','arcade','records','exit'].includes(a)){if(run&&view==='game'&&phase!=='summary'&&(phase!=='result'||run.index+1<run.list.length)){if(!confirm('Leave this run and return to the menu?'))return}if(a==='records')historyPage();else home(a==='arcade');window.scrollTo(0,0);return}
if(a.startsWith('filter-')){filter=a.slice(7);document.querySelectorAll('.chip').forEach(b=>b.classList.toggle('active',b.dataset.act===a));cards();return}
if(a.startsWith('game-'))return choose(Number(a.slice(5)));
if(a==='daily')return choose(null);
if(a.startsWith('level-')){level=Number(a.slice(6));localStorage.vrDifficulty=level;return choose(selectedGame)}
if(a==='launch')return ready.then(()=>start(selectedGame));
if(a==='begin')return begin();if(a==='again')return start(round.id);if(a==='next'&&phase==='result'){if(run.local){localNext();return}if(run.index+1===run.list.length)summary();else{run.index++;intro()}return}
if(phase!=='playing')return;if(a.startsWith('lane-')&&round.id===3)return catchSnack(Number(a.slice(5)));
if(a.startsWith('tile-')){let i=Number(a.slice(5));if(round.id===0){let j=round.picks.indexOf(i);if(j<0)round.picks.push(i);else round.picks.splice(j,1);slot(i).classList.toggle('on',j<0);slot(i).textContent=j<0?'◆':'';slot(i).setAttribute('aria-pressed',String(j<0))}else if(round.id===1){if(i!==round.target[round.picks.length])return finish(partial(),'The sequence was '+round.target.map(x=>x+1).join(' · ')+'.');round.picks.push(i);beep();document.querySelector('.feedback').textContent='Entered '+round.picks.map(x=>x+1).join(' · ');if(round.picks.length===round.target.length)finish(1000,'All signals matched.')}return}
if(a==='skip'&&run.daily)return answerPrompt('','Skipped.');if(a==='submit')finish(partial(),[4,5].includes(round.id)?'Words recovered: '+(round.words.join(', ')||'none')+'.':'Your selection is shown below.');if(a.startsWith('symbol-'))finish(a.slice(7)===round.answer?1000:0,'The group '+round.rule+' repeats. The next symbol is '+round.answer+'.')}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)});
document.addEventListener('submit',e=>{e.preventDefault();if(phase!=='playing')return;let input=e.target.querySelector('input'),v=input.value.trim().toLowerCase();if(!v)return;if(run.daily){round.raw=input.value;return answerPrompt(v)}if(round.id===2){round.response=v;round.raw=input.value;const ok=v===round.answers;return finish(ok?1000:0,(ok?'Correct. ':'Answer: ')+round.answers+'.')}else if([4,5].includes(round.id)){let msg;if(round.words.includes(v))msg='Already found.';else if(!round.valid.has(v))msg='Try another word from this word pack.';else{round.words.push(v);msg=round.id===4?toss(v):'Word recovered.';beep()}document.querySelector('.feedback').textContent=msg;document.querySelector('.sectiontop .points').textContent=(sum(run.scores)+partial()).toLocaleString()+' pts';document.querySelector('#found').textContent=round.words.length+' words · '+partial()+' pts · '+round.words.join(' · ');input.value='';input.focus()}});
document.addEventListener('keydown',e=>{if(dlg.open||view!=='game'||e.repeat)return;if(round?.id===3&&phase==='playing'&&/^[1-3]$/.test(e.key))catchSnack(Number(e.key)-1);if(round?.id===1&&phase==='playing'&&/^[1-4]$/.test(e.key))act('tile-'+(Number(e.key)-1))});
document.querySelector('#closeDialog').onclick=()=>dlg.close();document.addEventListener('click',e=>{unlock();if(e.target.closest('button'))play([370],'Interface',.08)},true);
document.addEventListener('input',e=>{if(e.target.type==='text')play([600],'Typing',.055)});
function answerPrompt(value,reason=''){
 round.response=value;round.reason=reason;
 const hit=grade(round.prompt,value);round.hit=hit;
 const example=round.prompt.answers[0].aliases[0];
 const msg=hit?'<span class="rarity tier'+hit.tier+'">'+hit.rarity+'</span> '+hit.name:
 (reason||'Outside this answer bank.')+' Example: '+example+'.';
 finish(hit?.score||0,msg)
}
function sum(scores){return scores.reduce((a,b)=>a+b,0)}
function table(match){return match.players.map((p,i)=>({...p,seat:i})).sort((a,b)=>sum(b.scores)-sum(a.scores)).map(p=>'<div class="row"><span>'+p.name+(p.seat===session.seat?' (you)':'')+' · '+p.scores.length+'/8</span><b>'+sum(p.scores).toLocaleString()+' pts</b></div>').join('')}
function onlinePanel(title,body){app.innerHTML='<section class="panel"><div class="eyebrow">ONLINE MULTIPLAYER · 2–8 PLAYERS</div><h1>'+title+'</h1>'+body+'<p id="network" role="status"></p></section>'}
function lobby(){stop();run=null;view='lobby';nav('');phase='';
 if(session?.code){waiting();return}
 onlinePanel('Challenge a friend','<p>Choose a game and share the room code with friends. All pilots get the same eight rounds.</p><label>Game <select id="roomGame"><option value="-1">Open Rift</option>'+games.map((g,i)=>'<option value="'+i+'">'+g[0]+'</option>').join('')+'</select></label><label>Difficulty <select id="roomLevel">'+levels.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label><label>Players <select id="capacity">'+[2,3,4,5,6,7,8].map(n=>'<option>'+n+'</option>').join('')+'</select></label><div class="actions">'+button('create-room','Create room')+'</div><hr><label>Room code <input id="roomCode" type="text" maxlength="8" autocomplete="off"></label><div class="actions">'+button('join-room','Join room','secondary')+'</div>');
 for(const action of ['create','join'])document.querySelector('[data-act="'+action+'-room"]').onclick=async()=>{
 const box=document.querySelector('#roomCode'),code=box.value.trim().toUpperCase();if(action==='join'&&!/^[0-9A-F]{8}$/.test(code)){document.querySelector('#network').textContent='Enter the eight-character room code.';return}
 const game=Number(document.querySelector('#roomGame').value);document.querySelectorAll('.panel button').forEach(b=>b.disabled=true);
 save({token:crypto.randomUUID(),seat:action==='create'?0:1,code});try{const data=await request(action,{name:profile.name,player:profile.id,game,level:Number(document.querySelector('#roomLevel').value),capacity:Number(document.querySelector('#capacity').value)});save({...session,seat:data.seat,code:data.code||code});if(view==='lobby')waiting()}catch(err){save(null);if(view==='lobby'){lobby();document.querySelector('#network').textContent=err.message}}};
}
function waiting(){const code=session.code;onlinePanel('Room '+code,'<p>Share this code with your friends. Open Online multiplayer and choose Join room.</p><p>Waiting for players…</p>'+button('clear-room','Forget room','secondary'));
 async function poll(){if(view!=='lobby'||session?.code!==code)return;try{const data=await request('poll');if(view!=='lobby'||session?.code!==code)return;document.querySelector('#network').textContent=data.players.length+' / '+data.capacity+' ready · '+levels[data.level];if(data.started){start(data.game===-1?null:data.game,data);return}}catch(err){if(view==='lobby'&&document.querySelector('#network'))document.querySelector('#network').textContent=err.message}if(view==='lobby')later(poll,2200)}poll()}
function standings(){stop();view='standings';phase='summary';const code=session.code;
 async function poll(){if(view!=='standings'||session?.code!==code)return;let data;try{data=await request('poll')}catch{if(view==='standings'){onlinePanel('Reconnecting','<p>Retrieving scores…</p>');later(poll,2200)}return}
 if(view!=='standings')return;const complete=data.players.every(p=>p.scores.length===8);const highest=Math.max(...data.players.map(p=>sum(p.scores)));
 const leaders=data.players.filter(p=>sum(p.scores)===highest).map(p=>p.name);
 const winner=leaders.length===1?leaders[0]+' wins':'Shared victory';
 if(complete)play([330,494,660,880]);
 onlinePanel(complete?winner:'Waiting for opponent',(complete?'<p>'+leaders.join(' · ')+' · '+highest+' points</p>':'')+table(data)+(complete?'<div class="actions">'+button('clear-room','New match')+'</div>':'<p>Standings update as your opponent finishes.</p>'));if(!complete)later(poll,2200)}poll()}

function localSetup(){
 stop();run=null;phase='';view='choose';
 app.innerHTML='<section class="panel"><div class="eyebrow">One device · Open Rift</div><h1>Pass & play</h1><p>Everyone answers the same prompt in secret. Pass the device after each answer. Results appear once everyone has played.</p><label>Players <select id="seats">'+[2,3,4,5,6,7,8].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Difficulty <select id="localLevel">'+levels.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label><div class="actions">'+button('start-local','Start match')+'</div></section>';
 const seats=document.querySelector('#seats');
 const names=document.createElement('div');seats.parentElement.after(names);
 function fields(){names.innerHTML=Array.from({length:+seats.value},(_,i)=>'<label>Player '+(i+1)+' <input type="text" maxlength="18" value="'+(i===0&&profile.name?escapeText(profile.name):'Pilot '+(i+1))+'"></label>').join('')+'<p role="status"></p>'}
 fields();seats.onchange=fields;
 document.querySelector('[data-act="start-local"]').onclick=()=>{
  level=Number(document.querySelector('#localLevel').value);
  const players=[...names.querySelectorAll('input')].map(el=>({name:el.value.trim(),scores:[],details:[]}));
  if(players.some(p=>!isName(p.name))||new Set(players.map(p=>p.name.toLowerCase())).size<players.length){names.querySelector('p').textContent='Choose distinct names using letters, numbers, spaces, _ or -.';return}
  run={local:true,players,daily:true,list:questions(crypto.randomUUID(),level),player:0,index:0};
  handoff()
 }
}
function handoff(){
 view='game';phase='pass';
 app.innerHTML='<section class="panel"><div class="eyebrow">Round '+(run.index+1)+' / 8</div><h1>Pass to '+run.players[run.player].name+'</h1>'+button('pass','Ready')+'</section>'
}
function localTurn(){run.scores=run.players[run.player].scores;run.details=run.players[run.player].details;intro()}
function localNext(){
 if(++run.player<run.players.length){handoff();return}
 const sorted=[...run.players].sort((a,b)=>sum(b.scores)-sum(a.scores));
 const leaders=sorted.filter(p=>sum(p.scores)===sum(sorted[0].scores));
 const final=run.index===7;
 if(final)for(const player of sorted)saveMatch(crypto.randomUUID(),player.name,'Pass & play',player.scores);
 phase=final?'summary':'between';
 app.innerHTML='<section class="panel"><div class="eyebrow">Round '+(run.index+1)+' / 8</div><h1>'+(final?(leaders.length===1?leaders[0].name+' wins':'Shared victory'):'Standings')+'</h1>'+sorted.map(p=>'<div class="row"><span>'+p.name+' · '+(p.details.at(-1).name||'—')+' +'+p.scores.at(-1)+'</span><b>'+sum(p.scores)+'</b></div>').join('')+'<div class="actions">'+(final?button('local','New match'):button('continue-local','Next round'))+'</div></section>';
 if(!final)document.querySelector('[data-act="continue-local"]').onclick=()=>{run.player=0;run.index++;handoff()};
}
function reportAnswer(){
 const reports=JSON.parse(localStorage.vrReports||'[]');
 reports.push({prompt:round.prompt.text,answer:round.response});
 localStorage.vrReports=JSON.stringify(reports.slice(-100));
 const btn=document.querySelector('[data-act="report"]');btn.disabled=true;btn.textContent='Flag saved on this device'
}

const profile=JSON.parse(localStorage.vrPlayer||'null')||{id:crypto.randomUUID(),name:''};
const isName=name=>/^[\p{L}\p{N}][\p{L}\p{N} _-]{0,17}$/u.test(name);
function escapeText(value){
 const el=document.createElement('span');
 el.textContent=String(value);
 return el.innerHTML.replaceAll('"','&quot;')
}
async function scoresApi(action,data={}){
 const response=await fetch('/api/scores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,player:profile.id,...data})});
 const answer=await response.json();
 if(!response.ok)throw Error(answer.error);
 return answer;
}
function updateProfile(){
 document.querySelector('.profile').textContent=profile.name||'Set name';
 localStorage.vrPlayer=JSON.stringify(profile);
}
function editPlayer(next){
 content.oninput=null;
 content.innerHTML='<h2>Player name</h2><p>Choose a nickname for matches and leaderboards. Use up to 18 letters, numbers, spaces, hyphens or underscores.</p><form id="nickname"><input type="text" maxlength="18" required aria-label="Player name" autocomplete="off"><p role="status"></p><button class="primary">Save name</button></form>';
 const form=content.querySelector('form'),field=form.querySelector('input');
 field.value=profile.name;
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  const name=field.value.trim();
  if(!isName(name)){form.querySelector('p').textContent='Start with a letter or number and check the characters.';return}
  profile.name=name;updateProfile();
  if(run&&!run.match)run.name=name;
  dlg.close();
  scoresApi('rename',{name}).then(()=>{if(view==='ranks')document.querySelector('#rankGame')?.dispatchEvent(new Event('change'))}).catch(()=>{});
  if(next)act(next)
 };
 dlg.showModal();field.focus()
}
function submitData(match){
 return {game:match.daily?-1:match.list[0],level:match.level,seed:match.key,day:match.date,name:match.name,inputs:match.inputs,practice:match.practice}
}
async function postScore(match){
 match.level=level;
 try{return await scoresApi('submit',submitData(match))}catch{return null}
}
function review(match){
 return '<div class="breakdown"><h2>Round review</h2>'+match.list.map((prompt,i)=>{
 const d=match.details[i];
 const answer=match.daily?d.typed:match.list[0]===3?(match.scores[i]/100)+' snacks caught':d.typed;
 const tag=match.daily?(d.tier!=null?rarity[d.tier]:d.status||'Unrecognized'):'';
 return '<div class="roundline"><div><small>'+(i+1)+' · '+escapeText(match.daily?prompt.text:games[prompt][0])+'</small><div>'+escapeText(answer||(!match.daily?'Round '+(i+1):'—'))+'</div><span class="rarity tier'+(d.tier??0)+'">'+escapeText(tag)+'</span></div><b>+'+match.scores[i]+'</b></div>'+(match.daily?answerList(prompt):'')
 }).join('')+'</div>'
}
async function syncNotice(match){
 const data=await match.sync;
 const el=document.querySelector('#sync');if(!el||run!==match)return;
 el.textContent=data?(match.practice?'Practice · first Daily score retained.':'Score checked · best result kept for this difficulty.'):'Saved locally. Leaderboard sync failed.';
 if(!data){
  const retry=document.createElement('button');retry.className='link';retry.textContent='Retry';retry.onclick=()=>{match.sync=postScore(match);syncNotice(match)};el.append(retry)
 }
 if(match.daily){
  const extra=document.createElement('div');extra.className='extra';
  extra.innerHTML='<b>Five bonus rounds · ₹25</b><p>Extend this solo run to 13 rounds. Rankings use the first eight.</p>'+(data?.checkout?button('bonus','Continue for ₹25'):'<small>Checkout unavailable</small>');
  el.append(extra);
 }
}
async function leaderboard(game=-1,difficulty=level){
 stop();view='ranks';phase='';run=null;nav('ranks');window.scrollTo(0,0);
 app.innerHTML='<section class="panel ranks"><div class="eyebrow">Eight-round bests</div><h1>Leaderboard</h1><div class="rankfilters"><label>Game<select id="rankGame">'+['Daily Rift',...games.map(g=>g[0])].map((name,i)=>'<option value="'+(i-1)+'">'+name+'</option>').join('')+'</select></label><label>Difficulty<select id="rankLevel">'+levels.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label></div><div class="rankrow tiny"><span>Rank</span><span>Player</span><span>Score</span></div><div id="leaders" aria-live="polite">Loading scores…</div><div class="actions">'+button(game===-1?'daily':'game-'+game,'Play this game')+button('profile','Edit name','secondary')+'</div></section>';
 const g=document.querySelector('#rankGame'),l=document.querySelector('#rankLevel'),el=document.querySelector('#leaders');
 g.value=game;l.value=difficulty;
 g.onchange=l.onchange=()=>leaderboard(+g.value,+l.value);
 el.parentElement.querySelector('.primary').onclick=()=>{level=difficulty};
 try{
  const {rows}=await scoresApi('board',{game,level:difficulty});
  let rank=0;
  el.innerHTML=rows.map((row,i)=>{
   if(i===0||rows[i-1].score!==row.score)rank=i+1;
   return '<div class="rankrow '+(row.mine?'mine':'')+'"><strong class="place place'+rank+'">'+rank+'</strong><span>'+escapeText(row.name)+(row.mine?' · You':'')+'</span><b>'+row.score.toLocaleString()+'</b></div>'
  }).join('')||'<p>No scores yet. Finish eight rounds to claim the first spot.</p>';
 }catch{el.textContent='Could not load rankings. Try again shortly.'}
}
async function payBonus(){
 const match=run;
 const el=document.querySelector('.extra');
 const message=document.createElement('p');el.append(message);
 const control=el.querySelector('button');control.disabled=true;
 try{
  const data=await scoresApi('order',submitData(match));
  if(data.scores)return beginExtra(match,data);
  if(!window.Razorpay)await new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
  });
  new window.Razorpay({key:data.key,amount:2500,currency:'INR',order_id:data.order,name:'VOIDRIFT',description:'Five solo bonus rounds',modal:{ondismiss:()=>control.disabled=false},handler:async result=>{
   localStorage.vrExtra=JSON.stringify({key:match.key,date:match.date,level:match.level,payment:result.razorpay_payment_id});
   const confirm=async()=>{
    try{const verified=await scoresApi('confirm',{seed:match.key,payment:result.razorpay_payment_id});beginExtra(match,verified)}
    catch{message.textContent='Waiting for confirmation.';control.textContent='Retry verification';control.disabled=false;control.removeAttribute('data-act');control.onclick=confirm}
   };await confirm()
  }}).open()
 }catch{control.disabled=false;message.textContent='Checkout unavailable. Please retry later.'}
}
function beginExtra(match,data){
 stop();view='bonus';phase='bonus';
 const index=data.scores.length,total=data.base+sum(data.scores);
 if(index===5){localStorage.removeItem('vrExtra');
  app.innerHTML='<section class="panel"><h1>Extended score</h1><h2>'+total.toLocaleString()+' / 13,000</h2><p>Standard score '+data.base+' · Bonus '+sum(data.scores)+'</p>'+button('home','Command center')+'</section>';return
 }
 const prompt=questions(match.date,match.level,13)[8+index];
 app.innerHTML='<section class="panel"><div class="eyebrow">Bonus '+(index+1)+' / 5 · '+total+' points</div><div class="question">'+prompt.text+'</div><form><input type="text" maxlength="100" aria-label="Bonus answer"> <button class="primary">Submit</button></form><p role="status"></p></section>';
 const form=app.querySelector('form');form.querySelector('input').focus();
 form.onsubmit=async e=>{
  e.preventDefault();e.stopPropagation();form.querySelector('button').disabled=true;
  try{const saved=await scoresApi('extra',{seed:match.key,index,answer:form.querySelector('input').value});if(view==='bonus')beginExtra(match,saved)}
  catch{form.querySelector('button').disabled=false;app.querySelector('[role=status]').textContent='Could not save. Retry this answer.'}
 }
}
updateProfile();
home();

async function resumeExtra(){
 const match=JSON.parse(localStorage.vrExtra);
 try{
  const data=await scoresApi('confirm',{seed:match.key,payment:match.payment});
  beginExtra(match,data);
 }catch{alert('Payment verification pending. Please retry later.')}
}

function snacks(){
 round.lanes=puzzle(3,run.key,run.index,level);
 round.speed=1700-level*250;
 board().innerHTML='<div class="snackfield"></div><p class="feedback" aria-live="polite">Feed me! I skipped breakfast.</p>';
 dropSnack()
}
function dropSnack(){
 const n=round.picks.length;
 if(n===10){
  const hits=round.picks.filter((x,i)=>x===round.lanes[i]).length;
  return finish(hits*100,hits+' snacks caught. '+(hits===10?'Clean plate club!':'The alien has requested dessert.'))
 }
 const snack=['🍕','🍔','🍩','🌮','🍪','🍓','🥨','🧁'][run.index];
 round.locked=false;
 document.querySelector('.snackfield').innerHTML='<div class="eyebrow">Drop '+(n+1)+' / 10</div><div class="lanes">'+[0,1,2].map(i=>button('lane-'+i,'<span class="drop" style="--speed:'+round.speed+'ms">'+(round.lanes[n]===i?snack:'🧦')+'</span><small>'+(i+1)+'</small>','lane')).join('')+'</div><div class="alien">👾</div>';
 later(()=>catchSnack(-1),round.speed)
}
function catchSnack(lane){
 if(round.locked)return;
 stop();round.locked=true;
 const ok=lane===round.lanes[round.picks.length];
 round.picks.push(lane);
 const hits=round.picks.filter((x,i)=>x===round.lanes[i]).length;
 document.querySelector('.sectiontop .points').textContent=(sum(run.scores)+hits*100).toLocaleString()+' pts';
 document.querySelector('.feedback').textContent=(ok?'Yum!':lane===-1?'Snack escaped!':'That tastes like feet!')+' · '+hits*100+' pts';
 document.querySelector('.alien').textContent=ok?'😋':'🤢';
 play(ok?[380,710]:[210,110]);later(dropSnack,300)
}
function duel(){
 const {rack,valid}=puzzle(4,run.key,run.index,level);
 round.valid=valid;
 board().innerHTML='<div class="arena"><div>🧑‍🚀</div><span class="pie">🥧</span><div class="chef">👨‍🍳</div></div><p class="feedback" aria-live="polite">Chef Crumble challenges you!</p><div class="rack">'+shuffle([...rack.toUpperCase()],round.r).join(' ')+'</div><p>Use '+(level>2?4:3)+' or more letters. Each new word launches a pie.</p><form class="answer"><input type="text" maxlength="6" aria-label="Pie word" autocomplete="off"><button class="primary">Launch pie</button></form><p id="found"></p>'+button('submit','Finish round','secondary');
 deadline(seconds[level]+5);board().querySelector('input').focus()
}
function toss(word){
 const pie=document.querySelector('.pie'),chef=document.querySelector('.chef');
 if(!document.body.classList.contains('low')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  pie.animate([{left:'12%',top:'50%',opacity:1},{left:'46%',top:'3%',opacity:1},{left:'82%',top:'45%',opacity:1,transform:'rotate(360deg)'}],{duration:390});
  chef.animate([{transform:'rotate(0)'},{transform:'rotate(35deg)'},{transform:'rotate(0)'}],{delay:350,duration:300})
 }
 later(()=>{chef.textContent='🤡';play([230,120]);later(()=>chef.textContent='👨‍🍳',430)},360);
 return ['Right in the moustache!','Extra cream, chef?','A delicious disaster!','My soufflé!'][round.words.length%4]+' · '+word.toUpperCase()
}
function answerList(prompt){
 return '<details class="answers" data-prompt="'+escapeText(prompt.text)+'"><summary>Explore '+prompt.answers.length+' answers</summary><div class="filters">'+['All',...rarity].map((name,i)=>{
 const count=prompt.answers.filter(a=>i===0||a.tier===i-1).length;
 return count?'<button type="button" class="chip '+(i?'':'active')+'" data-tier="'+(i-1)+'">'+name+' '+count+'</button>':''
 }).join('')+'</div><input type="search" aria-label="Search answers" placeholder="Search answers"><div class="answerrows">'+prompt.answers.map(a=>'<div data-rank="'+a.tier+'" class="row"><span>'+escapeText(a.aliases[0])+' <small class="tier'+a.tier+'">'+rarity[a.tier]+'</small></span><b>+'+points[a.tier]+'</b></div>').join('')+'</div><p hidden>No matching answers.</p></details>'
}
function filterAnswers(box){
 const tier=Number(box.querySelector('.active').dataset.tier);
 const term=box.querySelector('input').value.trim().toLowerCase();
 let visible=0;
 for(const row of box.querySelectorAll('[data-rank]')){
  row.hidden=(tier!==-1&&+row.dataset.rank!==tier)||!row.querySelector('span').firstChild.textContent.toLowerCase().includes(term);
  if(!row.hidden)visible++
 }
 box.querySelector('p').hidden=visible>0
}
app.addEventListener('click',e=>{
 const chip=e.target.closest('[data-tier]');if(!chip)return;
 const box=chip.closest('details');box.querySelector('.active').classList.remove('active');chip.classList.add('active');filterAnswers(box)
});
app.addEventListener('input',e=>{if(e.target.type==='search')filterAnswers(e.target.closest('details'))})
app.addEventListener('toggle',async e=>{
 const box=e.target;
 if(!box.matches('details.answers')||!box.open||box.dataset.loaded)return;
 box.dataset.loaded='yes';
 try{
  const {counts}=await scoresApi('counts',{prompt:box.dataset.prompt});
  for(const row of box.querySelectorAll('[data-rank]')){
   const name=row.querySelector('span').firstChild.textContent.trim();
   const others=counts[name]||0;
   const note=document.createElement('small');
   note.textContent=' · '+others+' other '+(others===1?'player':'players');
   row.querySelector('span').append(note)
  }
 }catch{delete box.dataset.loaded}
},true);
