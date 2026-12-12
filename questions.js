import {random,shuffle} from './engine.js';
export const levels=['Easy','Medium','Hard','Expert','Singularity'];
export const seconds=[45,35,25,20,15];
export const rarity=['Common','Uncommon','Rare','Epic','Legendary','Mythic','One in a Million'];
export const points=[150,300,500,700,880,970,1000];
// Each line contains two related prompts and two answer pools. The second pool
// also answers the broad prompt. Aliases share one canonical rarity.
const catalog=`
Wearables|an electronic device a person can wear|an electronic device worn on the head|smartwatch/smart watch/apple watch/galaxy watch/wrist computer/tiny wrist computer,fitness tracker/fitbit/fitness band,smart ring/oura ring,heart rate monitor,smart belt,smart shoes,smart jacket,smart socks,smart insoles,wearable air purifier|headphones,earbuds/airpods/earphones,headset,hearing aid,smart glasses/computer glasses,VR headset/virtual reality headset,headlamp,action camera/helmet camera,smart helmet,brainwave headband/EEG headband
School|something you carry to class|something used to mark paper|book,bag,eraser,water bottle,ruler,calculator,compass,protractor,sharpener,notebook|pen,pencil,marker,crayon,highlighter,sketch pen,paintbrush,fountain pen,charcoal,stamp
Food|a food you can eat with your hands|a fruit you can peel|pizza,burger,sandwich,samosa,biscuit,fries,toast,taco,pakora,pretzel|banana,orange,apple,mango,pear,peach,kiwi,lychee,tangerine,pomelo
Travel|something you might pack for a trip|something worn on your feet|phone,passport,wallet,shirt,charger,towel,adapter,headphones,neck pillow,guidebook|shoes,socks,sandals,boots,slippers,sneakers,flip flops,loafers,moccasins,insoles
Kitchen|a kitchen item|a tool used to mix ingredients|plate,cup,knife,pan,pot,kettle,oven,bowl,grater,colander|spoon,fork,whisk,mixer,blender,spatula,beater,chopsticks,paddle,dough hook
Music|a musical instrument|an instrument with strings|drum,flute,trumpet,saxophone,clarinet,tabla,harmonica,tuba,oboe,bassoon|guitar,violin,piano,bass,cello,harp,sitar,banjo,ukulele,mandolin
Wildlife|an animal|an animal that can fly|dog,cat,lion,tiger,elephant,cow,horse,goat,fox,otter|bird,eagle,parrot,bat,crow,pigeon,owl,butterfly,dragonfly,kingfisher
Ocean|something found in the sea|a marine animal with fins|water,salt,sand,shell,coral,crab,octopus,seaweed,plankton,anemone|fish,shark,dolphin,whale,tuna,salmon,swordfish,marlin,barracuda,manta ray
Sports|a competitive sport|a sport played with a ball|swimming,running,cycling,boxing,rowing,skating,wrestling,diving,gymnastics,surfing|football/soccer,cricket,basketball,tennis,volleyball,golf,hockey,baseball,rugby,squash
Screens|an electronic device|a device you can take photos with|radio,speaker,television/tv,monitor,printer,router,keyboard,calculator,projector,modem|phone/smartphone/mobile phone,camera,tablet,laptop,iphone,webcam,drone,gopro,dslr,dashcam
Workshop|something in a toolbox|a tool that measures something|hammer,screwdriver,pliers,wrench,saw,drill,nail,screw,clamp,file|ruler,tape measure/measuring tape,level,square,scale,caliper,micrometer,protractor,multimeter,feeler gauge
Garden|something in a garden|a flowering garden plant|tree,grass,soil,water,stone,bench,pot,fence,shovel,sprinkler|rose,sunflower,lily,tulip,daisy,jasmine,orchid,marigold,hibiscus,lavender
Wardrobe|something you wear|something worn on your head|shirt,jeans,dress,shoes,watch,socks,jacket,belt,gloves,scarf|hat,cap,helmet,crown,beanie,turban,headband,tiara,beret,visor
Transport|a way to travel|a vehicle that travels on water|car,bus,train,bike/bicycle,plane,truck,metro,taxi,scooter,tram|boat,ship,ferry,yacht,canoe,kayak,submarine,raft,gondola,hovercraft
Cinema|something at a cinema|a snack sold at a movie theatre|screen,chair/seat,ticket,light,speaker,curtain,poster,projector,usher,aisle|popcorn,chips,fries,pizza,burger,nachos,chocolate,samosa,pretzel,hot dog
Breakfast|a breakfast item|a drink served with breakfast|bread,egg,toast,cereal,idli,dosa,pancake,waffle,poha,upma|water,milk,tea,coffee,juice,chai,smoothie,lassi,cocoa,buttermilk
Art|an art supply|something used to add colour|paper,canvas,pencil,eraser,glue,ruler,easel,stencil,sketchbook,palette|paint,crayon,marker,ink,chalk,pastel,watercolour/watercolor,dye,colour pencil/colored pencil,gouache
Weather|something you see in the sky|something you might see during a storm|sun,moon,star,bird,plane,kite,balloon,drone,satellite,comet|cloud,rain,lightning,snow,hail,fog,mist,tornado,sleet,waterspout
City|a place in a city|a place where people buy things|park,school,hospital,station,library,bridge,museum,university,stadium,courthouse|shop/store,mall,market,bakery,supermarket,pharmacy,bookshop,kiosk,boutique,florist
Camping|something you take camping|a portable source of light|tent,bag,water,food,rope,blanket,boots,compass,mat,hammock|torch/flashlight,phone,candle,lamp,lantern,headlamp,glow stick,fairy lights,penlight,solar light
Office|an office item|something used to hold papers together|desk,chair,computer,pen,printer,monitor,calendar,scanner,keyboard,whiteboard|stapler,clip,paper clip/paperclip,folder,file,glue,tape,binder,rubber band,staple
Pets|a pet|a pet that can live in a tank|dog,cat,rabbit,parrot,hamster,mouse,guinea pig,ferret,canary,budgie|fish,goldfish,turtle,frog,snail,gecko,betta,guppy,shrimp,axolotl
Celebrations|something at a birthday party|a party decoration|cake,food,gift/present,candle,music,drink,game,guest,friend,invitation|balloon,flower,light,banner,ribbon,confetti,streamer,garland,bunting,lantern
India|an Indian city|a coastal Indian city|Delhi,Hyderabad,Bengaluru/Bangalore,Pune,Jaipur,Agra,Lucknow,Bhopal,Indore,Mysuru/Mysore|Mumbai,Chennai,Kochi/Cochin,Visakhapatnam/Vizag,Surat,Panaji,Mangaluru/Mangalore,Puri,Kozhikode/Calicut,Thiruvananthapuram/Trivandrum
Games|something found in a video game|something a game character might collect|level,score,player,map,boss,menu,portal,checkpoint,quest,dialogue|coin,star,key,heart,gem,ring,crystal,token,badge,artifact/artefact
Recycling|something you could reuse|something you could turn into a plant pot|paper,bag,book,cloth,towel,newspaper,envelope,ribbon,carton,cardboard|bottle,can,cup,box,jar,bucket,mug,tin,boot,tyre/tire
Bathroom|something in a bathroom|a bathroom item you use to clean yourself|mirror,sink,tap,towel,shower,toilet,bucket,drain,shelf,bath mat|soap,water,shampoo,toothbrush,toothpaste,sponge,body wash,face wash,loofah,washcloth
Jobs|a profession|a profession that often involves outdoor work|teacher,doctor,engineer,nurse,chef,lawyer,accountant,dentist,librarian,designer|farmer,driver,gardener,builder,photographer,fisherman,coach,surveyor,ranger,geologist
Noise|something that makes a sound|something that rings|car,dog,cat,drum,radio,fan,train,bird,thunder,waterfall|phone,bell,alarm/alarm clock/sleep destroyer,doorbell,clock,timer,school bell,bicycle bell,triangle,gong
Library|something in a library|a type of reading material|chair,table,shelf,computer,desk,light,card,librarian,bookmark,printer|book,newspaper,magazine,novel,comic,dictionary,textbook,journal,atlas,encyclopedia/encyclopaedia
Adventure|something found on a hiking trail|a natural feature you could hike past|sign,path,bench,bridge,gate,marker,steps,railing,bin,campsite|tree,rock,river,hill,mountain,stream,lake,waterfall,cliff,cave
Materials|a material objects are made from|a metal|wood,plastic,glass,paper,rubber,leather,stone,clay,ceramic,concrete|iron,gold,silver,copper,steel,aluminium/aluminum,zinc,tin,nickel,titanium
Movement|something that moves|something that spins|car,person,train,animal,river,plane,boat,cloud,bird,elevator|fan,wheel,ball,top,coin,earth,drill,turbine,propeller,carousel
Storage|something used for storage|a container you can carry in one hand|cupboard,shelf,drawer,wardrobe,fridge,cabinet,trunk,locker,chest,bookcase|bag,box,bottle,cup,jar,can,tin,basket,pouch,lunchbox
Sweet treats|something sweet|a dessert usually served cold|sugar,honey,cake,candy,chocolate,cookie,donut/doughnut,jalebi,brownie,caramel|ice cream/icecream,pudding,kulfi,sorbet,gelato,cheesecake,mousse,sundae,popsicle,parfait
Station|something seen at a railway station|something a train passenger carries|train,track,platform,clock,bench,sign,signal,rail,engine,porter|ticket,bag,phone,water,wallet,suitcase,backpack,food,newspaper,earphones
Photography|something you might photograph|a natural subject for a photograph|person,car,building,food,bridge,friend,street,house,bike,monument|sunset,flower,mountain,tree,sky,moon,bird,beach,rainbow,waterfall
Farm|something found on a farm|an animal kept on a farm|tractor,field,hay,soil,water,fence,barn,seed,plough/plow,scarecrow|cow,horse,chicken,pig,goat,sheep,duck,buffalo,donkey,goose
Shapes|something round|a round object that can roll on the ground|clock,plate,mirror,button,watch,ring,moon,sun,disc,coaster|ball,wheel,tyre/tire,coin,marble,orange,hoop,barrel,can,cylinder
Rain|something useful on a rainy day|something worn to stay dry|umbrella,towel,bag,car,shelter,roof,heater,mat,wiper,canopy|raincoat/rain coat,boots,jacket,hat,hood,poncho,windbreaker,wellies,gumboots,galoshes
Sleep|something found in a bedroom|something you could rest your head on|bed,table,clock,lamp,wardrobe,mirror,curtain,fan,drawer,carpet|pillow/head cloud,cushion,blanket,mattress,arm,towel,jacket,bolster,quilt,sweater
`.trim().split('\n');
const clean=s=>s.normalize('NFKC').trim().toLowerCase().replace(/^((a|the|an) )/,'').replace(/[^a-z0-9]/g,'');
const letters=s=>clean(s.split('/')[0]);
const scenarios={
 Wearables:'Name an electronic device a person can wear.',
 School:'A penguin just enrolled in your class. What goes in its school bag?',
 Food:'There are no forks or spoons at the picnic. What can you eat with your hands?',
 Travel:'Your luggage can talk. What does it complain you keep packing?',
 Kitchen:'The kitchen is haunted. What just flew out of the cupboard?',
 Music:'Your cat started a rock band. What instrument are you playing?',
 Wildlife:'Name an animal that might appear in a nature documentary.',
 Ocean:'A mermaid sneezed. What might come floating out of the sea?',
 Sports:'Choose a sport for a new school tournament.',
 Screens:'Which electronic device could you find in a tech store?',
 Workshop:'A robot is fixing its own squeaky knees. What is in its toolbox?',
 Garden:'What could you see on a walk through a garden?',
 Wardrobe:'Name something you could wear in a group photo.',
 Transport:'How could you travel from one town to another?',
 Cinema:'What might you see inside a cinema?',
 Breakfast:'You wake up hungry. What is on the breakfast table?',
 Art:'What would you borrow from an artist’s studio?',
 Weather:'Look up outdoors. What could be in the sky?',
 City:'Name a place you might pass on a city walk.',
 Camping:'What would you bring for a night at a campsite?',
 Office:'The office hamster needs a desk. What should go on it?',
 Pets:'Which animal might someone keep as a pet?',
 Celebrations:'Someone is throwing a birthday party. What might be there?',
 India:'Pick an Indian city for a weekend trip.',
 Games:'Name something you might encounter in a video game.',
 Recycling:'What might you rescue from a recycling pile to use again?',
 Bathroom:'A raccoon just raided your bathroom. What did it steal?',
 Jobs:'Name a job someone could dress up as for career day.',
 Noise:'What could make a noise outside your window or inside your room?',
 Library:'What might you see in a library besides the people reading?',
 Adventure:'What could you pass while hiking a nature trail?',
 Materials:'Name a material a designer could use to make an object.',
 Movement:'What could appear blurred in a photo because it moves?',
 Storage:'You need to put something away. What could you store it in?',
 'Sweet treats':'A dragon demands dessert. What will save the village?',
 Station:'Your train is running late. What can you see at the station?',
 Photography:'Name a subject for a photo you might take on holiday.',
 Farm:'What might you see while visiting a farm?',
 Shapes:'Look around for something round. What comes to mind?',
 Rain:'It starts pouring on your walk home. What would help?',
 Sleep:'A vampire wants a bedroom makeover. What do you put in there?'
};
export function makePrompt(line,level){
 const [category,broad,narrow,first,second]=line.split('|');
 const extra=second.split(',');
 const pool=level===1||level===4?extra:first.split(',').flatMap((x,i)=>[x,extra[i]]);
 let condition='',allowed=pool;
 if(level===2||level===4){
  const size=pool.map(x=>letters(x).length).sort((a,b)=>b-a)[level===4?4:8];
  condition=' with at least '+size+' letters';
  allowed=pool.filter(x=>letters(x).length>=size);
 }
 if(level===3){
  const counts=[...'abcdefghijklmnopqrstuvwxyz'].map(c=>[c,pool.filter(x=>letters(x).includes(c))]);
  const [letter,items]=counts.sort((a,b)=>Math.abs(a[1].length-6)-Math.abs(b[1].length-6))[0];
  condition=' containing the letter '+letter.toUpperCase();
  allowed=items;
 }
 const answers=allowed.map((s,i)=>{
  const aliases=s.split('/').filter(alias=>{
   if(level===3)return clean(alias).includes(condition.at(-1).toLowerCase());
   return !condition||clean(alias).length>=Number(condition.match(/\d+/)[0])
  });
  return {aliases,tier:Math.round(6*i/(allowed.length-1))};
 });
 const prompt=[1,4].includes(level)?narrow:broad;
 const text=level===0?scenarios[category]:'Name '+prompt+condition+'.';
 return {category,text,answers,condition};
}
export const banks=levels.map((_,i)=>catalog.map(line=>makePrompt(line,i)));
export function questions(seed,level=0,count=8){return shuffle(banks[level],random('open2/'+seed+'/'+level)).slice(0,count)}
function near(a,b){
 if(a.length<5||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.slice(i+(a.length>b.length?1:0))===b.slice(i+(b.length>a.length?1:0));
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
export function grade(prompt,value){
 if(typeof value!=='string'||value.length>100||/[^a-zA-Z .’'\-]/.test(value))return null;
 const v=clean(value);
 const min=prompt.condition.match(/at least (\d+)/);
 const required=prompt.condition.match(/letter ([A-Z])/);
 if((min&&v.length<Number(min[1]))||(required&&!v.includes(required[1].toLowerCase())))return null;
 if(!v)return null;
 const all=prompt.answers.flatMap(item=>item.aliases.map(alias=>({item,key:clean(alias)})));
 const hit=all.find(x=>x.key===v)||all.find(x=>[x.key+'s',x.key+'es',x.key.replace(/y$/,'ies')].includes(v))||all.find(x=>x.key.length>=7&&v.length>=7&&near(x.key,v));
 if(!hit)return null;
 const {aliases,tier}=hit.item;
 return {name:aliases[0],tier,score:points[tier],rarity:rarity[tier]};
}
