const defaults={Master:65,Music:18,Effects:70,Interface:35,Countdown:45,Typing:0};
export const volumes={...defaults,...JSON.parse(localStorage.vrMix||'{}')};
let context,beat=0;
export function unlock(){
 if(!window.AudioContext)return;
 if(!context){
  context=new AudioContext();
  setInterval(()=>{
   if(document.hidden)return;
   const root=[110,146.83,130.81,98][Math.floor(beat++/4)%4];
   play([root,root*1.5,root*2],'Music',2.5);
  },2100);
 }
 if(context.state==='suspended')context.resume();
}
export function play(notes,group='Effects',length=.26){
 if(!context||!volumes[group]||!volumes.Master)return;
 notes.forEach((hz,i)=>{
  const t=context.currentTime+i*length*.38;
  const osc=context.createOscillator(),gain=context.createGain();
  osc.frequency.value=hz;
  osc.connect(gain).connect(context.destination);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(volumes[group]*volumes.Master/70000,t+length*.12);
  gain.gain.exponentialRampToValueAtTime(.0001,t+length);
  osc.start(t);osc.stop(t+length);
 });
}
export function settings(parent){
 parent.innerHTML='<h2>Sound & motion</h2>'+Object.entries(volumes).map(([group,v])=>'<label class="mix">'+group+'<input type="range" min="0" max="100" value="'+v+'" data-mix="'+group+'"></label>').join('')+'<label><input type="checkbox" id="motion" '+(document.body.classList.contains('low')?'checked':'')+'> Reduce motion</label>';
 parent.oninput=e=>{
  const key=e.target.dataset.mix;
  if(key){volumes[key]=Number(e.target.value);localStorage.vrMix=JSON.stringify(volumes)}
  else{document.body.classList.toggle('low',e.target.checked);localStorage.vrMotion=e.target.checked?'1':'0'}
 };
}
