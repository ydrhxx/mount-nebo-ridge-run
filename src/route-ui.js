const DEFAULT_ROUTE_DATA=__DATA__;
let importDraft={text:'',filename:'Imported route',order:'latlon',tracks:[],index:0,map:null,smoothing:8,reverse:false,customName:'',dirty:true};
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function downloadFile(name,body,mime='application/json'){
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type:mime}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function recentRoutes(){return readKey('routes',[]).filter(x=>x&&typeof x.name==='string'&&Array.isArray(x.points)).slice(0,5)}
function saveRecent(map){
 let previous=recentRoutes(),entry={name:map.name,points:map.points,attribution:map.attribution,smoothing:map.smoothing,id:map.id};
 try{localStorage.setItem('nebo1.routes',JSON.stringify([entry,...previous.filter(x=>x.id!==entry.id)].slice(0,5)));return true}catch{return false}
}
function clearRoad(){
 if(gl){for(let m of cache.values())gl.deleteBuffer(m.buf);for(let m of rental.values())gl.deleteBuffer(m.buf)}
 cache.clear();rental.clear()
}
function applyRoute(map){
 clearRoad();stage=0;
 if(map){
  PATH=map.path;STEP=map.step;LEN=map.length;
  activeRoute={...map,nebo:false};hero=clamp(Math.round(LEN*.69/4)*4,20,LEN-20);
  places=['Start','Checkpoint 1','Checkpoint 2','Checkpoint 3','Finish'];
  gates=[0,1,2,3,4].map(i=>i===4?LEN:round((LEN*i/4)/STEP)*STEP)
 }else{
  PATH=NEBO_PATH;STEP=4;LEN=(PATH.length-1)*STEP;
  activeRoute={id:'nebo',nebo:true,name:'Mount Nebo',heightKnown:true};hero=12452;
  places=['Walkabout Creek','Bellbird Grove','Camp Mountain','Winery Bend','Jollys Lookout'];gates=[0,3880,7440,10600,LEN]
 }
 if(gl){if(atlas)gl.deleteTexture(atlas);atlas=texture(1,signs(),'atlas')}
 $('eyebrow').textContent=activeRoute.nebo?'QUEENSLAND / AUSTRALIA':'YOUR ROUTE / GPS IMPORT';
 $('titleFirst').textContent=activeRoute.nebo?'MOUNT':'YOUR';$('titleSecond').textContent=activeRoute.nebo?'NEBO':'ROUTE';
 $('credit').textContent=activeRoute.nebo?'\u00a9 OpenStreetMap contributors \u00b7 Credits':'Imported route \u00b7 Credits';
 document.title=(activeRoute.nebo?'Mount Nebo':activeRoute.name)+' | Ridge Run';
 menu()
}
function showImport(){
 setMode('import');
 let d=importDraft,saved=recentRoutes();
 panel.innerHTML=`<section class="box route-box" aria-labelledby="import-title"><div class="row route-heading"><div><div class="eyebrow">ROUTE BUILDER</div><h2 id="import-title">Drive <em>your route</em></h2></div>${closeBtn}</div>
 <p class="import-intro">Bring a GPS track into Ridge Run. Preview the road, then turn it into a playable map.</p>
 <div class="import-grid"><div class="import-source">
 <label class="file-drop" id="dropZone" for="routeFile"><svg viewBox="0 0 24 24"><path d="M4 16v5h16v-5M12 17V3m-5 5 5-5 5 5"/></svg><strong>Choose a route file</strong><span>or drop it here</span><small>GPX, GeoJSON, KML, JSON or CSV</small><input type="file" id="routeFile" accept=".gpx,.geojson,.geo,.json,.kml,.csv,.txt,application/gpx+xml,application/geo+json,application/json,text/csv"></label>
 <div class="row input-label"><label for="routeText">Or paste a route</label><button class="text-button" id="example">Try Mount Nebo</button></div>
 <textarea spellcheck="false" id="routeText" placeholder="Paste GeoJSON, GPX or one position per line&#10;&#10;latitude,longitude,elevation&#10;-27.44035,152.92697,102&#10;-27.44026,152.92685,104"></textarea>
 <div class="row order-row"><label for="pointOrder">Coordinate list order</label><select id="pointOrder"><option value="latlon">Latitude, longitude</option><option value="lonlat">Longitude, latitude</option></select></div>
 <p class="thin format-hint">GeoJSON and GPX use their own coordinate order. Map links need a GPX or GeoJSON export with the full route.</p>
 <button class="secondary preview-action" id="previewRoute">Preview route</button><div role="alert" id="routeError" class="route-error" hidden></div>
 </div><div class="import-result">
 <div class="preview-frame"><canvas id="routePreview" width="960" height="660" aria-label="Route preview"></canvas><div class="preview-empty" id="previewEmpty"><svg viewBox="0 0 60 60"><path d="M12 44c28 0 0-28 30-28"/><circle cx="12" cy="44" r="5"/><circle cx="42" cy="16" r="5"/></svg><strong>Your road starts here</strong><span>Load a GPS track to see its shape.</span></div></div>
 <div id="previewOptions" hidden>
 <div id="segmentRow" class="field"><label for="routeSegment">Track in this file</label><select id="routeSegment"></select></div>
 <div class="field"><label for="routeTitle">Map name</label><input id="routeTitle" maxlength="90" type="text" placeholder="Name your route"></div>
 <div class="route-stats" id="routeStats"></div>
 <div class="row toggle"><label for="routeSmoothing">Bend smoothing</label><select id="routeSmoothing"><option value="0">Off</option><option value="8">Gentle</option><option value="16">Medium</option></select></div>
 <label class="reverse-row"><input type="checkbox" id="routeReverse">Reverse the driving direction</label>
 <div id="routeWarnings" class="route-warnings"></div>
 <p class="thin conversion-note">Scale uses metres. Forest and barriers are generated around your route.</p>
 <button class="go convert-action" id="convertRoute">Create game map</button>
 </div>
 </div></div>
 <div class="route-shelf"><div class="row"><strong>Your maps</strong><span class="thin">Saved in this browser</span></div><div class="saved-routes"><button id="defaultRoute" class="saved-route"><svg viewBox="0 0 24 24"><path d="m3 20 7-14 4 8 3-5 5 11z"/></svg><span>Mount Nebo<small>Original map</small></span><span class="route-distance">15.78 km</span></button>
 ${saved.map((r,i)=>'<button class="saved-route" data-saved="'+i+'"><svg viewBox="0 0 24 24"><path d="M5 19c21 0-7-14 14-14"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/></svg><span>'+escapeHTML(r.name)+'<small>Custom map</small></span></button>').join('')}</div><p class="thin">Route processing stays on your device. Export the generated game to share a map.</p></div>
 </section>`;
 $('close').onclick=menu;$('pointOrder').value=d.order;$('routeText').value=d.text;
 const invalidate=()=>{d.dirty=true;d.map=null;$('previewOptions').hidden=true;$('previewEmpty').hidden=false;$('routeError').hidden=true;let c=$('routePreview').getContext('2d');c.clearRect(0,0,960,660)};
 $('routeText').oninput=()=>{d.text=$('routeText').value;d.filename='Imported route';d.customName='';invalidate()};
 $('pointOrder').onchange=()=>{d.order=$('pointOrder').value;invalidate()};
 $('previewRoute').onclick=previewImport;
 $('example').onclick=()=>{d.text=JSON.stringify(DEFAULT_ROUTE_DATA,null,2);d.filename='Mount Nebo';d.customName='Mount Nebo';d.order='latlon';d.reverse=false;d.smoothing=8;d.dirty=true;$('routeText').value=d.text;previewImport()};
 let zone=$('dropZone');
 const file=async f=>{
  if(!f)return;
  try{
   if(f.size>12*1024*1024)throw Error('Choose a route file smaller than 12 MB.');
   let text=await f.text();if(mode!=='import')return;
   d.text=text;d.filename=f.name;d.customName='';d.reverse=false;d.dirty=true;$('routeText').value=d.text;previewImport()
  }catch(e){importError(e.message)}
 };
 $('routeFile').onchange=e=>file(e.target.files[0]);
 zone.ondragover=e=>{e.preventDefault();zone.classList.add('dragging')};
 zone.ondragleave=()=>zone.classList.remove('dragging');zone.ondrop=e=>{e.preventDefault();zone.classList.remove('dragging');file(e.dataTransfer.files[0])};
 $('defaultRoute').onclick=()=>{applyRoute(null);showMap()};
 for(let b of document.querySelectorAll('[data-saved]'))b.onclick=()=>{
  try{let r=saved[+b.dataset.saved],track=RouteBuilder.collect(r.points,r.name,'latlon',{attribution:r.attribution});let map=RouteBuilder.build(track,{smoothing:r.smoothing,name:r.name});applyRoute(map);showMap()}catch(e){importError(e.message)}
 };
 if(d.text&&!d.dirty)previewImport(true)
}
function importError(message){let el=$('routeError');if(!el)return;el.textContent=message;el.hidden=false}
function previewImport(keep=false){
 const d=importDraft;
 try{
  $('routeError').hidden=true;
  if(d.dirty||!d.tracks.length){
   let tracks=RouteBuilder.parse(d.text,d.filename,d.order);d.tracks=tracks;d.index=tracks.reduce((best,x,i)=>x.sourceDistance>tracks[best].sourceDistance?i:best,0);d.customName=tracks[d.index].name
  }
  let track=d.tracks[d.index],map=RouteBuilder.build(track,{smoothing:d.smoothing,reverse:d.reverse,name:d.customName||track.name});
  d.map=map;d.dirty=false;
  $('previewEmpty').hidden=true;$('previewOptions').hidden=false;
  $('segmentRow').hidden=d.tracks.length<2;
  $('routeSegment').innerHTML=d.tracks.map((t,i)=>'<option value="'+i+'">'+escapeHTML(t.name)+' ('+(t.sourceDistance/1000).toFixed(2)+' km)</option>').join('');
  $('routeSegment').value=d.index;
  $('routeSegment').onchange=()=>{d.index=+$('routeSegment').value;d.customName=d.tracks[d.index].name;previewImport(true)};
  $('routeTitle').value=map.name;$('routeTitle').oninput=()=>{d.customName=RouteBuilder.cleanName($('routeTitle').value);d.map.name=d.customName};
  $('routeSmoothing').value=d.smoothing;$('routeReverse').checked=d.reverse;
  $('routeSmoothing').onchange=()=>{d.smoothing=+$('routeSmoothing').value;previewImport(true)};
  $('routeReverse').onchange=()=>{d.reverse=$('routeReverse').checked;previewImport(true)};
  let stats=[['Road length',(map.length/1000).toFixed(2)+' km'],['Climb',map.heightKnown?'+'+round(map.ascent)+' m':'Flat'],['GPS points',map.sourcePoints.toLocaleString()],['Game points',map.path.length.toLocaleString()]];
  $('routeStats').innerHTML=stats.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
  $('routeWarnings').replaceChildren();
  for(let warning of map.warnings){let p=document.createElement('p');p.textContent=warning;$('routeWarnings').append(p)}
  drawRouteMap($('routePreview'),map.path,{heightKnown:map.heightKnown});
  $('convertRoute').onclick=()=>{
   if(!d.map)return;
   let current=d.map,saved=saveRecent(current);applyRoute(current);showMap();
   if(!saved){let p=document.createElement('p');p.className='thin';p.textContent='Map loaded. Browser storage is full or unavailable. Use Export game to keep this map.';panel.querySelector('.box').append(p)}
  }
 }catch(e){d.map=null;$('previewOptions').hidden=true;$('previewEmpty').hidden=false;importError(e.message||'Could not read this route.')}
}
function exportRoute(){
 if(activeRoute.nebo)downloadFile('Mount-Nebo.geojson',JSON.stringify(DEFAULT_ROUTE_DATA,null,2),'application/geo+json');
 else downloadFile(fileSlug(activeRoute.name)+'.geojson',JSON.stringify(RouteBuilder.geojson(activeRoute),null,2),'application/geo+json')
}
function fileSlug(name){return String(name).normalize('NFKD').replace(/[^a-zA-Z0-9-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)||'Custom-Route'}
function exportGame(){
 let root=document.documentElement.cloneNode(true),script=root.querySelector('#ridge-map');
 const embedded=activeRoute.nebo?null:{name:activeRoute.name,points:activeRoute.points,attribution:activeRoute.attribution,smoothing:activeRoute.smoothing};
 script.textContent=JSON.stringify(embedded).replace(/</g,'\\u003c');
 let popup=root.querySelector('#panel');popup.innerHTML='';popup.hidden=true;
 root.querySelector('body').className='';
 downloadFile(fileSlug(activeRoute.name)+'-Ridge-Run.html','<!doctype html>\n'+root.outerHTML,'text/html');
}
function loadEmbedded(){
 try{
  const saved=JSON.parse($('ridge-map').textContent);if(!saved)return;
  const parsed=RouteBuilder.collect(saved.points,saved.name,'latlon',{attribution:saved.attribution});
  const map=RouteBuilder.build(parsed,{name:saved.name,smoothing:saved.smoothing});
  applyRoute(map)
 }catch(e){console.warn('Embedded route could not be loaded.',e.message)}
}
