let state={},keys=new Set(),touch=new Set(),count=0,notification='',notice=0,lastgamepad=[],downKeys={},joy={axis:0,gas:0,brake:0};
const has=k=>keys.has(k)||touch.has(k);
function clearInput(){keys.clear();touch.clear();document.querySelectorAll('.press').forEach(e=>e.classList.remove('press'));joy={axis:0,gas:0,brake:0}}
function gamepad(){
 if(!navigator.getGamepads)return;
 let pad;try{pad=Array.from(navigator.getGamepads()).find(p=>p?.connected)}catch{}if(!pad){joy.axis=joy.gas=joy.brake=0;return}
 let btn=i=>pad.buttons[i]?.value||0,axis=pad.axes[0]||0;
 joy.axis=abs(axis)<.1?0:Math.sign(axis)*(abs(axis)-.1)/.9;joy.gas=max(btn(7),btn(0));joy.brake=max(btn(6),btn(1));
 for(let i of [9,3,2,0]){let rising=btn(i)>.5&&!lastgamepad[i];lastgamepad[i]=btn(i)>.5;if(!rising)continue;
  if(i===9)togglePause();if(i===3&&mode==='drive')view();if(i===2&&mode==='drive')recover();if(i===0&&mode==='menu')start()
 }
}
function reset(){
 [begin,end]=stages[stage].map(i=>gates[i]);
 state={s:begin,x:-1.65,v:0,dir:0,steer:0,omega:0,lat:0,long:0,spin:0,gas:0,brake:0,gear:1,rpm:920,slip:0,time:0,hits:0,penalty:0,cool:0,checkpoint:stages[stage][0]+1,split:0,peak:0,high:0,off:false,flash:0};
}
function note(s,d=2){notice=d;notification=s}
function recover(){
 if(mode!=='drive'||state.time===0)return;
 Object.assign(state,{v:0,dir:0,omega:0,x:-1.65,lat:0,long:0,slip:0,steer:0,gas:0,brake:0,gear:1,cool:1});
 state.penalty+=3;note('Recovered   +3 s')
}
function advance(dt,throttle,braking,stick){
 let q=state;
 q.time+=dt;q.flash=max(0,q.flash-dt);q.cool=max(0,q.cool-dt);
 q.gas=mix(q.gas,braking?0:throttle,1-exp(-dt*10));q.brake=mix(q.brake,braking,1-exp(-dt*17));
 q.steer=mix(q.steer,stick,1-exp(-dt*(stick?7.6:11)));
 let {s,x,v,dir}=q,k=bend(s),slope=grade(s),mu=(wet?.66:1)*(abs(x)>3.26?.71:1),limits=9.2*mu;
 let demand=q.gas*min(5.65,102/max(1,v))-(q.brake*10.5);
 let drive=clamp(demand,-limits*.94,limits*.67);
 let reserve=sqrt(max(.001,limits*limits-drive*drive));
 let drag=(.115+.00046*v*v+(q.gas<.1?.38:0)+(abs(x)>3.35?2.05:0));
 let acceleration=drive-drag-9.81*slope;
 if(v<.02&&q.gas<.05)acceleration=min(0,acceleration);
 q.v=clamp(v+acceleration*dt,0,61);
 let along=v*cos(dir)/max(.77,1-k*x);
 let preview=bend(s+min(6,.16*v));
 let user=q.steer*min(.171*v,1.14,11.75/max(v,1));
 let support=assist?(.55*preview*along-clamp((x+1.25)*.068,-.215,.22)*(1-abs(q.steer))):0;
 let damping=assist?1.72:.82;
 let requested=(user+support-damping*dir)*min(1,v*.45);
 let yawCap=min(1.22,reserve/max(v,.1),v*.195);
 let target=clamp(requested,-yawCap,yawCap);
 q.omega=mix(q.omega,target,1-exp(-dt*11));
 q.omega=clamp(q.omega,-yawCap,yawCap);
 q.slip=mix(q.slip,clamp((abs(requested)*v-reserve)*.18,0,1),dt*9);
 q.dir=clamp(dir+(q.omega-k*along)*dt,-1.03,1.03);
 q.x+=v*sin(q.dir)*dt;q.s=min(end,s+along*dt);q.spin=(q.spin+v*dt/.344)%TAU;
 q.lat=mix(q.lat,q.omega*v/9.81,dt*11);q.long=mix(q.long,(q.v-v)/dt/9.81,dt*10);
 q.peak=max(q.peak,abs(q.lat));q.high=max(q.high,q.v);
 if(abs(q.x)>3.71){
  let side=Math.sign(q.x);q.x=side*3.59;
  if(q.cool===0){q.v*=clamp(.68-abs(q.dir)*.6,.24,.63);q.penalty+=2;q.hits++;q.cool=1.2;q.flash=.32;note('Barrier contact   +2 s',1.25);impact()}
  q.dir=-side*.116;q.omega=-side*.24;q.steer*=.28
 }
 let gears=[0,58,93,134,175,207,247],speed=q.v*3.6;
 if(speed>gears[q.gear]*.965&&q.gear<6)q.gear++;if(q.gear>1&&speed<gears[q.gear-1]*.76)q.gear--;
 q.rpm=mix(q.rpm,max(915+q.gas*980,6800*speed/gears[q.gear]),min(1,dt*12));
 if(q.s>=end){finish();return}
 if(q.s>=gates[q.checkpoint]){note(places[q.checkpoint]+'   '+format(q.time+q.penalty));q.checkpoint++;q.split=q.time;chime()}
}
function format(t){return String(floor(round(t*100)/6000)).padStart(2,'0')+':'+((round(t*100)%6000)/100).toFixed(2).padStart(5,'0')}
function tick(dt){
 if(mode!=='drive')return;
 if(count>0){let prev=Math.ceil(count);count=max(0,count-dt);if(Math.ceil(count)!==prev)chime(count?460:930);if(!count)note('GO',.68);return}
 notice=max(0,notice-dt);
 let throttle=max(joy.gas,has('w')||has('arrowup')?1:0),brake=max(joy.brake,has('s')||has('arrowdown')||has(' ')?1:0),turn=((has('a')||has('arrowleft'))?-1:0)+((has('d')||has('arrowright'))?1:0);
 for(;dt>1e-8&&mode==='drive';dt-=1/120)advance(min(1/120,dt),throttle,brake,turn||joy.axis)
}
let ac,bus,motor,tones=[],skid,wind,thump;
function soundOn(){
 if(mute)return;
 try{
 if(ac){if(ac.state==='suspended')ac.resume();return}
 ac=new (window.AudioContext||window.webkitAudioContext)();
 const gain=(parent,v)=>{let g=ac.createGain();g.gain.value=v;g.connect(parent);return g};
 bus=gain(ac.destination,.42);motor=gain(bus,0);
 let low=ac.createBiquadFilter();low.frequency.value=510;low.connect(motor);
 for(let [r,vol,t] of [[.5,.19,'triangle'],[1,.48,'sawtooth'],[1.018,.16,'sawtooth'],[2,.21,'triangle'],[3,.08,'sine']]){
  let o=ac.createOscillator();o.type=t;o.frequency.value=30*r;o.connect(gain(low,vol));o.start();tones.push([o,r])
 }
 const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 function air(freq,q){let n=ac.createBufferSource();n.buffer=buf;n.loop=true;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;let g=gain(bus,0);filter.connect(g);n.connect(filter);n.start();return g.gain}
 wind=air(640,.67);skid=air(1430,10);thump=air(105,.65)
 }catch{ac=null}
}
function impact(){if(ac&&thump){thump.setValueAtTime(1.4,ac.currentTime);thump.setTargetAtTime(0,ac.currentTime,.093)}}
function chime(f=760){if(!ac||mute)return;let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.18;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.24);o.connect(g);g.connect(bus);o.start();o.stop(ac.currentTime+.25)}
function updateAudio(){
 if(!ac||!bus)return;
 const playing=mode==='drive'&&!mute,now=ac.currentTime,t=(g,v)=>g.setTargetAtTime(v,now,.055);
 t(bus.gain,mute?0:.48);t(motor.gain,playing?.14+state.gas*.31+state.rpm/46000:0);
 t(wind,playing?state.v*.0029+(wet?.037:0):0);t(skid,playing?state.slip*.29:0);
 if(playing)for(let [o,r] of tones)t(o.frequency,max(27,state.rpm/30)*r)
}
