export const games=[
 ['Ghost Grid','Memory','Recall the hidden tiles.','Memorize the glowing cells. When they disappear, mark the same cells and submit.','#b98af9'],
 ['Echo Sequence','Memory','Repeat the signal sequence.','Watch five numbered signals. Repeat them in order using the pads or keys 1–4.','#70e0c9'],
 ['Pattern Breach','Logic','Find the next letter.','Study the repeating pattern and type the missing letter.','#edbb70'],
 ['Snack Attack','Focus','Feed the alien. Dodge the socks.','Tap the falling snack before it lands. Avoid the laundry! Use keys 1–3 or tap a lane.','#f790a8'],
 ['Pie Duel','Words','Turn words into flying pies.','Type unique words from the letters to launch pies at the rival chef. Longer words score more. Keep going until the bell!','#8ab7ff'],
 ['Word Rift','Words','Form words from letters.','Find as many distinct words as possible. Use each letter tile once per word.','#dca0f0']
];
export function random(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6D2B79F5;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
export function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function daily(date){const r=random('vr1/'+date);let a=shuffle([0,1,2,3,4,5],r),b=shuffle([0,1,2,3,4,5],r);if(a[5]===b[0])[b[0],b[1]]=[b[1],b[0]];return a.concat(b.slice(0,4))}
export function gridScore(target,picks){let hits=picks.filter(x=>target.includes(x)).length;return Math.max(0,Math.round(1000*(2*hits-picks.length)/target.length))}
export const packs=[
 ['stream','stream master tamers maters teams meats mates steam tamer tears rates stare tares taser smear mares reams seam team meat mate tame east eats teas seat rate tear tare star rats arts tars arm arms ram rams mat mats sat set sea eat tea ate era are ear ears eras met rest stem mars smart art tar rat'],
 ['planet','planet plane plant panel plate petal pleat leant leapt leap pale peal plea pane plan pant lane lean late tale teal neat ante tape peat pate lent pent net ten ant tan pan pen pet let pea eat tea ate pat tap lap pal ale ape nap apt'],
 ['stones','stones tones onset nests stone notes snot snots tone note toes tens nest nets sets sons toss sent son set toe net ten ton tons one ones eon eons sot sots nose noses']
];

packs.push(
 ['garden','garden danger gander anger range grand grade gear drag rang read dear dare near earn dean age end ear are and rag red den nag ran'],
 ['castle','castle least stale tales steal slate scale lace seal sale east eats seat late tale last case salt cast cats act cat ate tea sea set let sat ace'],
 ['listen','listen silent tinsel enlist inlets lines tiles inlet list nest sent tile line site lens lies ties let ten tin net sit set lie sin its lit tie'],
 ['orange','orange range anger organ groan gone gear near earn rang rage gore ogre age ago one ore ear are ran nor nag rag'],
 ['silver','silver lives liver sliver evil live rise veil vile lies sire lie sir isle leis'],
 ['spring','spring rings grips grin spin sing sign pigs pins snip ring grip pig pin rip sin sip rig gin'],
 ['plates','plates petals pastel pleats plate pleat least tales stale steal slate step petal pale tape late salt seat sale leap pest pat tap sat sea tea eat pet set let']
);
export function rackFor(seed,index,level){
 const [rack,words]=shuffle(packs,random(seed+'/racks'))[index%packs.length];
 const valid=new Set(words.split(' ').filter(word=>{
  let left=rack;
  for(const c of word){if(!left.includes(c))return false;left=left.replace(c,'')}
  return word.length>=(level>2?4:3)
 }));
 return {rack,valid};
}
export function wordPoints(words){
 return Math.min(1000,words.reduce((n,w)=>n+30*w.length,0));
}
export function puzzle(game,seed,index,level){
 const r=random(seed+'/'+index),num=n=>Math.floor(r()*n);
 if(game===0)return shuffle([...Array((level+3)**2).keys()],r).slice(0,[3,5,8,12,16][level]);
 if(game===1)return Array.from({length:[3,5,8,11,15][level]},()=>num(4));
 if(game===2){
  const a=1+num(9),step=2+num(6),letters=shuffle(['A','K','P','Z'],r);
  const term=j=>[letters[j%3],a+j*step,a+Math.floor(j/2)*(step+1)+(j%2)*step,a+j*(j+1)/2*step,String.fromCharCode(65+a+2*j)+(a+step*j*j)][level];
  return {text:Array.from({length:6},(_,j)=>term(j)).join(' · '),answer:String(term(6)).toLowerCase()};
 }
 if(game===3)return Array.from({length:10},()=>num(3));
 return rackFor(seed,index,level);
}
export function evaluate(game,seed,index,level,input){
 const task=puzzle(game,seed,index,level);
 if(game===0||game===1){
  if(!Array.isArray(input)||input.length>49||!input.every(Number.isInteger))return 0;
  if(game===0)return gridScore(task,[...new Set(input)]);
  let n=0;while(n<task.length&&task[n]===input[n])n++;
  return Math.round(1000*n/task.length);
 }
 if(game===3)return Array.isArray(input)?task.reduce((score,lane,i)=>score+(input[i]===lane?100:0),0):0;
 if(game===4)return Array.isArray(input)?wordPoints([...new Set(input)].filter(w=>task.valid.has(w))):0;
 if(game===5){
  if(!Array.isArray(input)||input.length>1000)return 0;
  const words=new Set(packs.flatMap(([,list])=>list.split(' ')));
  return wordPoints([...new Set(input)].filter(w=>words.has(w)&&w.length>=(level>2?4:3)));
 }
 return typeof input==='string'&&input.trim().toLowerCase()===task.answer?1000:0;
}
