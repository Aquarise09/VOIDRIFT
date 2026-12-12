export function combined(records){
 const groups=new Map();
 for(const item of [...records].sort((a,b)=>b.at-a.at)){
  const count=item.scores?.length||1;
  const legacy=count===1;
  const key=legacy?JSON.stringify([item.date,item.label,item.level,item.name]):item.key;
  if(!groups.has(key))groups.set(key,{...item,legacy,count:0,total:0});
  const group=groups.get(key);
  group.count+=count;
  group.total+=item.scores?.reduce((a,b)=>a+b,0)??item.total??0;
 }
 return [...groups.values()]
}
