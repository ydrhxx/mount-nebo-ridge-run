const icons={
 audio:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 muted:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
 cam:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="M7 6l2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>',
 pause:'<path d="M8 5v14m8-14v14" style="stroke-width:4"/>',
 close:'<path d="M5 5l14 14M5 19L19 5"/>'};
function icon(s){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[s]+'</svg>'}
$('screenBtn').innerHTML=icon('expand');$('pauseBtn').innerHTML=icon('pause');$('cameraBtn').innerHTML=icon('cam');
let loaded=false;
const creditInfo=`<p>Road geometry © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> under the <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">Open Database Licence</a>. Route via OSRM (FOSSGIS). Elevations from <a href="https://brouter.de/brouter-web/" target="_blank" rel="noopener">BRouter</a> (CGIAR-CSI SRTM).</p><p>418 road points and 201 elevation samples form a smoothed, 15.78 km course. The finish is at the lookout turn-off. Sector markers are approximate.</p><p>Steering assist helps the car follow the road. Switch it off in Stage map for more control. Stay between the barriers and beat your best time.</p><p>The hot hatch is inspired by a front-wheel-drive i20 N. Scenery, road width and tyre behaviour are stylised for play. Game speeds and G readings cannot predict real driving limits.</p><p class="thin">Original graphics and synthesised audio · Ridge Run 1.1</p>`;
const closeBtn='<button class="icon" id="close" aria-label="Close">'+icon('close')+'</button>';
let readKey=(k,def)=>{try{return JSON.parse(localStorage.getItem('nebo1.'+k))??def}catch{return def}},saveKey=(k,v)=>{try{localStorage.setItem('nebo1.'+k,JSON.stringify(v))}catch{}};
mute=readKey('mute',false);cam=readKey('cam',0);
function soundToggle(initial=false){if(!initial){mute=!mute;saveKey('mute',mute);if(!mute)soundOn()}$('audioBtn').innerHTML=icon(mute?'muted':'audio');$('audioBtn').setAttribute('aria-label',mute?'Unmute':'Mute');updateAudio()}
soundToggle(true);
function keyBest(){return (activeRoute.nebo?'':activeRoute.id+'-')+stage+'-'+(+wet)+'-'+(+assist)}
function nameStage(){let [i,j]=stages[stage];return activeRoute.nebo?places[i]+' to '+places[j]:activeRoute.name+(stage?' / sector '+stage:'')}
function updateFacts(){
 let [a,b]=stages[stage].map(i=>gates[i]),e=round(pos(b)[1]-pos(a)[1]);
 $('routeName').textContent=nameStage();$('facts').innerHTML=((b-a)/1000).toFixed(2)+' km<i></i>'+(e>=0?'+':'')+e+' m<i></i>'+(wet?'Wet':'Dry')+'<i></i>FWD';
}
function setMode(to){
 mode=to;document.body.className=to==='drive'?'drive':'';
 let plain=to==='drive'||to==='menu';panel.hidden=plain;
 $('intro').hidden=to!=='menu';document.querySelector('footer').hidden=to!=='menu';
 document.querySelector('header').hidden=!plain;
 $('veil').className=plain?'':'cover';$('pauseBtn').hidden=$('cameraBtn').hidden=to!=='drive';panel.innerHTML='';clearInput();
 if(to!=='drive')ui.clearRect(0,0,W,H);
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
}
function menu(){setMode('menu');updateFacts();reset();notice=0}
function showMap(){
 setMode('map');
 let names=activeRoute.nebo?['Full climb','Walkabout Creek','Bellbird Grove','Camp Mountain','Winery Bend']:['Full route','Sector 1','Sector 2','Sector 3','Sector 4'],best=readKey(keyBest(),null);
 panel.innerHTML=`<div class="box wide"><div class="row"><h2>Stage <em>map</em></h2>${closeBtn}</div>
 <div class="mapgrid"><div><canvas id="profile" width="960" height="680"></canvas><p class="thin">${activeRoute.nebo?'© OpenStreetMap contributors · BRouter elevations':'Your GPS route · '+(activeRoute.heightKnown?'Imported elevations':'Flat elevation')+''}</p></div>
 <div><div class="column">${stages.map(([a,b],k)=>'<button data-stage="'+k+'" class="sect '+(stage===k?'active':'')+'">'+names[k]+'<span>'+((gates[b]-gates[a])/1000).toFixed(2)+' km</span></button>').join('')}</div>
 <div class="row toggle">Surface <div class="seg"><button id="dry" class="${wet?'':'active'}">Dry</button><button id="wet" class="${wet?'active':''}">Wet</button></div></div>
 <div class="row toggle">Steering assist <div class="seg"><button id="on" class="${assist?'active':''}">On</button><button id="off" class="${assist?'':'active'}">Off</button></div></div></div></div>
 <div class="row btnrow"><div><strong>${escapeHTML(nameStage())}</strong><div class="thin" style="margin-top:5px">${best?'Best time '+format(best):'No time recorded'}</div></div><button class="go" id="begin">Start drive</button></div></div>`;
 mapDraw();$('close').onclick=menu;$('begin').onclick=start;
 let tools=document.createElement('div');tools.className='map-actions';tools.innerHTML='<button class="small" id="anotherRoute">Import route</button><button class="small" id="exportTrack">Export route</button><button class="small" id="exportGame">Export game</button>';panel.querySelector('.box').append(tools);
 $('anotherRoute').onclick=showImport;$('exportTrack').onclick=exportRoute;$('exportGame').onclick=exportGame;
 for(let b of document.querySelectorAll('[data-stage]'))b.onclick=()=>{stage=+b.dataset.stage;showMap()};
 for(let s of ['dry','wet','on','off'])$(s).onclick=()=>{if(s==='on'||s==='off')assist=s==='on';else wet=s==='wet';showMap()}
}
function showInfo(){
 setMode('credits');panel.innerHTML=`<section class="box"><div class="row"><h2>About the <em>drive</em></h2>${closeBtn}</div>${activeRoute.nebo?creditInfo:'<p>This map was generated from your GPS positions. One world unit is one metre. Imported elevation is used where available.</p><p>Forest, road width, barriers and car handling are generated for the game.</p><p>Ridge Run 1.1</p>'}<button class="secondary" id="data">Save route data</button></section>`;
 $('close').onclick=menu;
 $('data').onclick=exportRoute
}
function start(){
 reset();setMode('drive');count=3;notice=0;soundOn();chime(480);if(gl)banners()
}
function view(){cam=(cam+1)%3;saveKey('cam',cam);note(['Chase camera','Bonnet camera','High camera'][cam],1.25)}
function togglePause(){
 if(mode==='pause'){setMode('drive');soundOn();return}
 if(mode!=='drive')return;
 setMode('pause');updateAudio();panel.innerHTML=`<div class="box"><h2>Drive <em>paused</em></h2><p>${escapeHTML(nameStage())}</p><div class="column"><button class="go" id="resume">Resume drive</button><button class="secondary" id="restore">Recover car · +3 s</button><button class="secondary" id="again">Restart stage</button><button class="secondary" id="leave">Main menu</button></div><p class="thin">WASD or arrows to drive · C camera · R recover · Esc pause · M sound · F fullscreen</p><p class="thin">Gamepad · Left stick to steer, RT to accelerate, LT to brake, Y camera, X recover, Menu to pause.</p></div>`;
 $('resume').onclick=togglePause;$('again').onclick=start;$('leave').onclick=menu;$('restore').onclick=()=>{togglePause();recover()}
}
function finish(){
 let q=state,run=q.time+q.penalty,best=readKey(keyBest(),Infinity),pb=run<best;
 if(pb)saveKey(keyBest(),run);
 setMode('finish');chime(1060);panel.innerHTML=`<section class="box"><div class="eyebrow">${pb?'Personal best':'Stage complete'}</div><h2 style="margin-top:10px">${places[stages[stage][1]]}</h2><div class="big">${format(run)}</div>
 <p class="row">Stage distance <strong>${((end-begin)/1000).toFixed(2)} km</strong></p>
 <p class="row">Best time <strong>${format(min(best,run))}</strong></p><p class="row">Time penalties <strong>+${q.penalty} s</strong></p><p class="row">Peak lateral G <strong>${q.peak.toFixed(2)} g</strong></p><p class="row">Barrier contacts <strong>${q.hits}</strong></p><div class="column"><button id="again" class="go">Drive again</button><button id="select" class="secondary">Stage map</button><button class="small" id="leave">Main menu</button></div></section>`;
 $('again').onclick=start;$('select').onclick=showMap;$('leave').onclick=menu
}
async function screen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('screenBtn').hidden=true}}
$('screenBtn').hidden=!document.fullscreenEnabled;
$('importBtn').onclick=showImport;$('playBtn').onclick=start;$('mapBtn').onclick=showMap;$('audioBtn').onclick=()=>soundToggle();$('screenBtn').onclick=screen;$('pauseBtn').onclick=togglePause;$('cameraBtn').onclick=view;$('credit').onclick=showInfo;
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.key.toLowerCase();
 if(e.target.closest?.('input,textarea,select,[contenteditable]'))return;
 if(k.startsWith('arrow')||k===' '&&mode==='drive')e.preventDefault();
 if(e.repeat)return;
 if(k==='escape'||k==='p'){if(mode==='pause'||mode==='drive')togglePause();else if(mode!=='menu')menu();return}
 if(k==='m')soundToggle();if(k==='f')screen();
 if(k==='enter'&&e.target.tagName!=='BUTTON'){
  if(mode==='menu'||mode==='map'||mode==='finish')start();else if(mode==='pause')togglePause();return
 }
 if(mode==='drive'){keys.add(k);if(k==='c')view();if(k==='r')recover()}
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
for(let el of document.querySelectorAll('[data-key]')){
 let k=el.dataset.key;
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);touch.add(k);el.classList.add('press')};
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{touch.delete(k);el.classList.remove('press')};
 el.oncontextmenu=e=>e.preventDefault()
}
addEventListener('blur',()=>{clearInput();if(mode==='drive')togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='drive')togglePause()});
let before=performance.now(),rendered=-1000,lastMode='',pausedAt=0;
function frame(now){
 let dt=clamp((now-before)*.001,0,.1);before=now;gamepad();
 if(mode!=='pause'&&mode!=='finish')clock+=dt;
 tick(dt);updateAudio();
 if(mode==='drive'||now-rendered>1000/(mode==='menu'?28:10)||mode!==lastMode){
  ui.clearRect(0,0,W,H);
  if(gl)render3D(clock);else drawBasic(clock);
  drops(clock);if(mode==='drive')drawHUD();rendered=now;lastMode=mode
 }
 requestAnimationFrame(frame)
}
if(gl){try{initGL();carBuild()}catch(e){console.warn('Switching to standard graphics:',e.message);useBasic()}}
menu();loadEmbedded();requestAnimationFrame(frame);
