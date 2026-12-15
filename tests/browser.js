(async()=>{
 let prior=localStorage.getItem('nebo1.routes'),log=[],download=downloadFile;
 function pass(name,fn){fn();log.push(name)}
 function check(v,msg){if(!v)throw Error(msg||'assertion failed')}
 const gpx='<?xml version="1.0"?><gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>GPX coast</name><trkseg><trkpt lat="0.00" lon="0.00"><ele>10</ele></trkpt><trkpt lat="0.001" lon="0.001"><ele>20</ele></trkpt><trkpt lat="0.002" lon="0.001"><ele>30</ele></trkpt></trkseg></trk></gpx>';
 try{
  pass('GPX tracks and namespace',()=>{let t=RouteBuilder.parse(gpx);check(t.length===1&&t[0].name==='GPX coast');check(RouteBuilder.build(t[0]).ascent>19)});
  pass('GPX routes with empty elevation',()=>{let t=RouteBuilder.parse('<gpx><rte><name>RTE</name><rtept lat="0" lon="0"><ele/></rtept><rtept lat="0" lon=".002"/></rte></gpx>')[0];check(!RouteBuilder.build(t).heightKnown)});
  pass('Multiple GPX segments stay separate',()=>{
   let str=gpx.replace('</trk>','<trkseg><trkpt lat="-27" lon="152"/><trkpt lat="-27.01" lon="152.01"/></trkseg></trk>');
   check(RouteBuilder.parse(str).length===2)
  });
  pass('KML LineString',()=>{let t=RouteBuilder.parse('<kml xmlns="http://www.opengis.net/kml/2.2"><Placemark><name>Valley</name><LineString><coordinates>152,-27,10 152.001,-27.001,20</coordinates></LineString></Placemark></kml>')[0];check(t.name==='Valley'&&t.points[0][2]===10)});
  pass('KML gx Track',()=>{let t=RouteBuilder.parse('<kml xmlns="http://www.opengis.net/kml/2.2" xmlns:gx="http://www.google.com/kml/ext/2.2"><Placemark><name>GX</name><gx:Track><gx:coord>152 -27 0</gx:coord><gx:coord>152.002 -27 20</gx:coord></gx:Track></Placemark></kml>')[0];check(t.points.length===2&&t.points[1][2]===20)});
  pass('Malformed XML produces an error',()=>{let failed=false;try{RouteBuilder.parse('<gpx><trk></gpx>')}catch{failed=true}check(failed)});
  showImport();
  const file=new File([gpx],'coast.gpx',{type:'application/gpx+xml'});
  await $('routeFile').onchange({target:{files:[file]}});
  pass('File reader generates a preview',()=>{check(importDraft.map?.name==='GPX coast');check(!$('previewOptions').hidden)});
  $('convertRoute').onclick();
  pass('Generated map opens stage selector',()=>{check(mode==='map'&&!activeRoute.nebo);check(LEN>250);check(panel.innerText.includes('Export game'))});
  $('begin').onclick();count=0;
  for(let i=0;i<300;i++)advance(1/120,1,0,0);
  pass('Generated map accepts driving input',()=>check(state.s>0&&Number.isFinite(state.lat)));
  menu();
  const nasty='Road <img src=x onerror=alert(1)> & '+String.fromCharCode(60)+'/script>';
  let map=RouteBuilder.build(RouteBuilder.parse(gpx)[0],{name:nasty});
  applyRoute(map);showMap();
  pass('Uploaded names render as text',()=>{check(panel.querySelectorAll('img,script').length===0);check(panel.innerText.includes(nasty))});
  let exportValue;
  downloadFile=(name,text)=>exportValue=text;
  exportGame();downloadFile=download;
  const doc=new DOMParser().parseFromString(exportValue,'text/html');
  const payload=JSON.parse(doc.querySelector('#ridge-map').textContent);
  pass('Export retains route data and special characters',()=>{check(payload.name===nasty,'Name escaped incorrectly');check(payload.points.length===3)});
  pass('Export retains complete embedded game',()=>{check(doc.querySelector('#playBtn')&&doc.querySelector('#importBtn'));check(exportValue.includes('const RouteBuilder'))});
  applyRoute(null);
  pass('Original Mount Nebo map can be restored',()=>check(activeRoute.nebo&&LEN===15780));
  let view=document.createElement('pre');view.id='qa-result';view.style='position:fixed;inset:0;z-index:100;background:#10212a;color:#d4fc4c;padding:28px;overflow:auto;white-space:pre-wrap;user-select:text;line-height:1.6;font:16px monospace';view.textContent='PASS '+log.length+' browser checks\n\n'+log.join('\n');document.body.append(view)
 }catch(e){let view=document.createElement('pre');view.id='qa-result';view.style='position:fixed;inset:0;z-index:100;background:#10212a;color:#ffa97a;padding:28px;white-space:pre-wrap';view.textContent='FAIL '+e.message+'\nPassed '+log.length+' checks\n'+e.stack;document.body.append(view)}
 finally{downloadFile=download;if(prior===null)localStorage.removeItem('nebo1.routes');else localStorage.setItem('nebo1.routes',prior)}
})();
