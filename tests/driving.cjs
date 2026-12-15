let fs=require('fs'),code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
let store={},elements={},fn=()=>{},innerWidth=1366,innerHeight=768,window={},localStorage={setItem:(k,v)=>store[k]=v,getItem:(k)=>store[k]},navigator={},requestAnimationFrame=fn,matchMedia=()=>({matches:false}),addEventListener=fn;
class HTMLElement{}
let passthrough=new Proxy({createLinearGradient:()=>({addColorStop:fn})},{get:(t,k)=>t[k]||fn}),get=k=>elements[k]??=(Object.assign(new HTMLElement(),{append:fn,replaceChildren:fn,querySelector:()=>get('node'),textContent:'null',style:{},classList:{remove:fn,add:fn},setAttribute:fn,addEventListener:fn,getContext:(k)=>k==='2d'?passthrough:null}));
let document={createElement:()=>get('node'),addEventListener:fn,body:{},getElementById:get,querySelector:get,querySelectorAll:()=>[]};
eval(code+`
let runs=0;
for(let sel=0;sel<5;sel++)for(let flag of [true,false])for(let help of [true,false]){
 stage=sel;wet=flag;assist=help;mute=true;menu();showMap();start();count=0;
 let q=state,dist=end-begin,tx=begin;
 let testClock=0;while(mode==='drive'&&q.time<1300){
 let k=bend(q.s+q.v*.3),avg=max(...[0,.35,.69,1,1.6,2.1].map(t=>abs(bend(q.s+q.v*t)))),target=min(32,sqrt((wet?3.9:5.7)/(avg+.00001)));
 let input=clamp(((assist?.48:1)*k*q.v*q.v-2.5*(q.x+1.35)-14*q.dir)/11,-1,1);
 advance(1/60,q.v<target?1:0,q.v>target+1?.68:0,input);
 if(q.s>tx){drawBasic(testClock);drawHUD();tx+=500;testClock++}
 }
 if(mode!=='finish'||q.s!==end||!(readKey(keyBest())>0)||!Number.isFinite(q.peak))throw Error('Failed stage '+sel);
 runs++;if(sel==0)console.log('Full run',wet,assist,'time',round(q.time),'hits',q.hits,'PB saved',!!readKey(keyBest()))
}
console.log('Complete stages',runs,'distinct records',Object.keys(store).length);
stage=0;wet=false;assist=true;menu();start();count=0;keys.add('w');for(let k=0;k<500;k++)tick(.016);keys.clear();keys.add('d');for(let k=0;k<280;k++)tick(.016);
if(!state.hits)throw Error('no collisions');togglePause();if(mode!=='pause')throw Error('pause');togglePause();recover();if(state.v!==0||state.penalty<5)throw Error('reset');
console.log('Collision, pause, reset passed');
for(let revers of [false,true]){
 let route=RouteBuilder.build(RouteBuilder.parse(JSON.stringify(DEFAULT_ROUTE_DATA),'nebo')[0],{reverse:revers,smoothing:8});
 applyRoute(route);const id=keyBest();start();count=0;let q=state;
 while(mode==='drive'&&q.time<1300){
  const avg=max(...[0,.35,.7,1.2,1.8,2.3].map(t=>abs(bend(q.s+q.v*t))));
  const target=min(25,sqrt(4/(avg+.00001)));
  const turn=clamp((.45*bend(q.s+q.v*.3)*q.v*q.v-2.5*(q.x+1.35)-14*q.dir)/11,-1,1);
  advance(1/60,q.v<target?1:0,q.v>target+1?.7:0,turn)
 }
 if(mode!=='finish'||!readKey(id))throw Error('Imported route did not complete');
 console.log('Imported route finished',revers?'reverse':'forward',q.time.toFixed(1),LEN.toFixed(1),q.hits);
}
applyRoute(null);if(!activeRoute.nebo||LEN!==15780)throw Error('Default map restore');
console.log('Default map restored');

`);
