// Route conversion uses metres and WGS84 longitude/latitude positions.
const RouteBuilder=(()=>{
 const R=6371008.8,rad=Math.PI/180,limit=200000,cap=100000,ok=Number.isFinite;
 const num=v=>v===null||v===undefined||String(v).trim()===''?null:Number(v);
 const norm=v=>((v+180)%360+360)%360-180;
 const cleanName=(v,fallback='Imported route')=>String(v??fallback).replace(/[\u0000-\u001f]/g,' ').trim().slice(0,90)||fallback;
 const gap=(a,b)=>{
  let x=(b[0]-a[0])*rad,z=norm(b[1]-a[1])*rad,p=a[0]*rad,q=b[0]*rad;
  return 2*R*Math.asin(Math.min(1,Math.sqrt(Math.sin(x/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(z/2)**2)))
 };
 function coordinate(lat,lon,ele,i){
  lat=num(lat);lon=num(lon);ele=num(ele);
  if(!ok(lat)||!ok(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Invalid latitude or longitude at point '+i+'. Check the coordinate order and use decimal degrees.');
  if(ele!==null&&(!ok(ele)||ele< -12000||ele>10000))throw Error('Invalid elevation at point '+i+'. Elevations must be metres above sea level.');
  return [lat,lon,ele]
 }
 function collect(coords,name,order='lonlat',extra={}){
  if(!Array.isArray(coords)||coords.length<2)return null;
  if(coords.length>cap)throw Error('This track has more than 100,000 points. Simplify the GPS track before importing.');
  let pts=coords.map((p,i)=>{
   if(Array.isArray(p))return coordinate(p[order==='lonlat'?1:0],p[order==='lonlat'?0:1],p[2],i+1);
   if(p&&typeof p==='object')return coordinate(p.lat??p.latitude,p.lon??p.lng??p.longitude,p.ele??p.elevation??p.altitude??p.alt,i+1);
   throw Error('Point '+(i+1)+' needs a latitude and longitude.')
  });
  let meters=0,out=[];
  for(let p of pts)if(!out.length||gap(out[out.length-1],p)>.025){if(out.length)meters+=gap(out[out.length-1],p);out.push(p)}
  if(out.length<2)throw Error('The route needs at least two different positions.');
  if(extra.elevationSamplesMetres&&out.every(p=>p[2]===null)){
   let h=extra.elevationSamplesMetres;
   if(Array.isArray(h)&&h.length>=2&&h.every(x=>typeof x==='number'&&ok(x)&&x>=-12000&&x<=10000)){
    let d=0;out.forEach((p,i)=>{if(i)d+=gap(out[i-1],p);let t=d/meters*(h.length-1),j=Math.min(h.length-2,Math.floor(t));p[2]=h[j]+(h[j+1]-h[j])*(t-j)})
   }
  }
  return {name:cleanName(name),points:out,sourceDistance:meters,attribution:cleanName(extra.attribution??'', '')}
 }
 function json(obj,filename,order){
  let found=[],count=0;
  function add(c,n,o='lonlat',e={}){let a=collect(c,n,o,e);if(a)found.push(a)}
  function visit(v,name,properties={},depth=0){
   if(depth>15)throw Error('This JSON structure is too deeply nested.');
   if(++count>cap)throw Error('This file contains too many features.');
   if(!v||typeof v!=='object')return;
   if(Array.isArray(v)){add(v,name,order);return}
   let label=cleanName(v.properties?.name??v.name??name),p=v.properties??properties;
   switch(v.type){
    case 'FeatureCollection':if(Array.isArray(v.features))v.features.forEach((f,i)=>visit(f,label+' '+(i+1),{},depth+1));return;
    case 'Feature':visit(v.geometry,label,p,depth+1);return;
    case 'GeometryCollection':if(Array.isArray(v.geometries))v.geometries.forEach((g,i)=>visit(g,label+' '+(i+1),p,depth+1));return;
    case 'LineString':add(v.coordinates,label,'lonlat',p);return;
    case 'MultiLineString':if(Array.isArray(v.coordinates))v.coordinates.forEach((c,i)=>add(c,label+' / segment '+(i+1),'lonlat',p));return;
    case 'Polygon':case 'MultiPolygon':return;
   }
   if(v.geometry?.type){visit(v.geometry,label,p,depth+1);return}
   if(Array.isArray(v.routes)){v.routes.forEach((r,i)=>visit(r,label+' '+(i+1),{},depth+1));return}
   if(Array.isArray(v.coordinates)){add(v.coordinates,label,order,p);return}
   for(let field of ['points','path','track'])if(Array.isArray(v[field])){add(v[field],label,order,p);return}
  }
  visit(obj,filename);
  if(!found.length)throw Error('No route line found. Use a GeoJSON LineString, a GPX track or a list of GPS positions.');
  if(found.length>200)throw Error('This file has more than 200 route segments. Export one track first.');
  return found
 }
 function xml(text,filename){
  if(typeof DOMParser==='undefined')throw Error('XML files need a browser with DOMParser support.');
  if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('Use a GPX or KML file without a document type declaration.');
  let doc=new DOMParser().parseFromString(text,'application/xml'),all=(e,n)=>Array.from(e.getElementsByTagNameNS('*',n));
  if(all(doc,'parsererror').length)throw Error('This XML file is incomplete or malformed.');
  let found=[],root=doc.documentElement.localName,read=(el,n)=>all(el,n)[0]?.textContent;
  let add=(pts,name)=>{let a=collect(pts,name,'latlon');if(a)found.push(a)};
  if(root==='gpx'){
   all(doc,'trk').forEach((trk,i)=>all(trk,'trkseg').forEach((seg,j)=>{
    let pts=all(seg,'trkpt').map(p=>[p.getAttribute('lat'),p.getAttribute('lon'),read(p,'ele')]);
    add(pts,(read(trk,'name')||filename)+(all(trk,'trkseg').length>1?' / segment '+(j+1):''))
   }));
   all(doc,'rte').forEach((rte,i)=>add(all(rte,'rtept').map(p=>[p.getAttribute('lat'),p.getAttribute('lon'),read(p,'ele')]),read(rte,'name')||filename));
  }else if(root==='kml'){
   let marks=all(doc,'Placemark');if(!marks.length)marks=[doc.documentElement];
   marks.forEach((p,i)=>{
    let name=read(p,'name')||filename;
    all(p,'LineString').forEach((line,j)=>{
     let val=read(line,'coordinates');
     if(val)add(val.trim().split(/\s+/).map(s=>{let [lon,lat,h]=s.split(',');return[lat,lon,h]}),name);
    });
    all(p,'Track').forEach(t=>add(all(t,'coord').map(e=>{let [lon,lat,h]=e.textContent.trim().split(/\s+/);return[lat,lon,h]}),name))
   })
  }else throw Error('This XML is not a GPX or KML route.');
  if(!found.length)throw Error('No track positions found. Export a GPX track or a KML LineString.');
  return found
 }
 function csv(text,filename,order){
  let lines=text.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
  if(lines.length<2)throw Error('Paste one position per line, with at least two different positions.');
  if(lines.length>cap+1)throw Error('This track has more than 100,000 positions.');
  let delim=lines[0].includes(';')?';':lines[0].includes(',')?',':null,rows=lines.map(s=>(delim?s.split(delim):s.split(/\s+/)).map(v=>v.trim().replace(/^["']|["']$/g,''))),first=rows[0];
  let header=first.some(s=>/[a-z]/i.test(s)&&!/^[-+]?\d*(?:\.\d*)?[eE][-+]?\d+$/.test(s));
  let lat,lon,h;
  if(header){
   let cols=first.map(s=>s.toLowerCase().replace(/[^a-z]/g,''));
   lat=cols.findIndex(s=>['lat','latitude'].includes(s));lon=cols.findIndex(s=>['lng','lon','long','longitude'].includes(s));h=cols.findIndex(s=>['ele','elevation','elevationm','alt','altitude','altitudem','height'].includes(s));rows.shift();
   if(lat<0||lon<0)throw Error('CSV headers need latitude and longitude columns. An elevation column in metres is optional.');
  }else{lat=order==='lonlat'?1:0;lon=1-lat;h=2}
  if(rows.length<2)throw Error('The route needs at least two different positions after its header.');
  return [collect(rows.map((r,i)=>[r[lat],r[lon],h<0?null:r[h]]),filename,'latlon')]
 }
 function parse(text,name='Imported route',order='latlon'){
  text=String(text).replace(/^\uFEFF/,'').trim();name=cleanName(name.replace(/\.[^.]+$/,''));if(!text)throw Error('Choose a route file or paste the route positions.');
  if(text.length>12*1024*1024)throw Error('Choose a route file smaller than 12 MB.');
  if(/^https?:\/\//i.test(text))throw Error('Paste the route coordinates or upload a GPX or GeoJSON export. A map link only contains locations, so it cannot supply the road shape offline.');
  if(text[0]==='{ '||text[0]==='{'||text[0]==='['){
   let obj;try{obj=JSON.parse(text)}catch{throw Error('The JSON is incomplete or malformed. Paste the entire route file.')}
   return json(obj,name,order)
  }
  if(text.startsWith('<'))return xml(text,name);
  return csv(text,name,order)
 }
 function project(points){
  let lat=points.reduce((a,p)=>a+p[0],0)/points.length*rad,lon=points[0][1]*rad,sl=Math.sin(lat),cl=Math.cos(lat);
  const raw=p=>{
   let ph=p[0]*rad,dl=norm(p[1]-lon/rad)*rad,sp=Math.sin(ph),cp=Math.cos(ph),c=Math.acos(Math.max(-1,Math.min(1,sl*sp+cl*cp*Math.cos(dl)))),k=c<1e-9?1:c/Math.sin(c);
   return [R*k*cp*Math.sin(dl),p[2],-R*k*(cl*sp-sl*cp*Math.cos(dl))]
  };
  let o=raw(points[0]);return points.map(p=>{let v=raw(p);return[v[0]-o[0],v[1],v[2]-o[2]]})
 }
 function cumulative(pts){
  let d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2]));return d
 }
 function interpolate(pts,d,s){
  let lo=0,hi=d.length-1;
  while(lo<hi){let m=(lo+hi)>>1;if(d[m]<s)lo=m+1;else hi=m}
  let j=Math.max(1,lo),i=j-1,t=Math.max(0,Math.min(1,(s-d[i])/(d[j]-d[i]||1)));
  return pts[i].map((v,k)=>v+(pts[j][k]-v)*t)
 }
 function build(track,options={}){
  let points=track.points.map(p=>p.slice());if(options.reverse)points.reverse();
  if(points.length<2)throw Error('A route needs at least two positions.');
  let dsum=0,longest=0;
  for(let i=1;i<points.length;i++){let v=gap(points[i-1],points[i]);dsum+=v;longest=Math.max(v,longest)}
  if(dsum<40)throw Error('This route is shorter than 40 m. Add more of the road before converting it.');
  if(dsum>limit)throw Error('This route is longer than 200 km. Export a shorter section for this game.');
  let supplied=points.reduce((n,p)=>n+(p[2]!==null),0),warnings=[],heightKnown=supplied>0;
  let world=project(points),dist=cumulative(world),total=dist[dist.length-1];
  if(supplied===0){world.forEach(p=>p[1]=0);warnings.push('No elevation in this route. The road will be flat. Import GPX with elevation for hills.')}
  else if(supplied<points.length){
   let known=[];world.forEach((p,i)=>{if(p[1]!==null)known.push(i)});
   let j=0;
   world.forEach((p,i)=>{
    if(p[1]!==null)return;
    while(j<known.length-1&&known[j+1]<i)j++;
    let a=known[j],b=known[Math.min(j+1,known.length-1)];
    p[1]=i<a?world[a][1]:world[a][1]+(world[b][1]-world[a][1])*Math.min(1,(dist[i]-dist[a])/(dist[b]-dist[a]||1))
   });
   warnings.push('Some elevations are missing. Heights between supplied samples are interpolated.')
  }
  if(longest>300)warnings.push('Positions are up to '+Math.round(longest)+' m apart. Add more GPS points to capture the bends accurately.');
  let n=Math.ceil(total/4),dense=Array.from({length:n+1},(_,i)=>interpolate(world,dist,total*i/n)),originalDense=dense;
  let smooth=Math.max(0,Math.min(16,Number(options.smoothing??8)));
  if(smooth>0){
   let sigma=smooth/4,m=Math.ceil(sigma*2.5),w=Array.from({length:2*m+1},(_,j)=>Math.exp(-.5*((j-m)/sigma)**2)),sum=w.reduce((a,b)=>a+b,0);
   dense=dense.map((p,i)=>{
    if(i===0||i===n)return p.slice();
    let v=[0,0,0];for(let j=-m;j<=m;j++){let q=dense[Math.max(0,Math.min(n,i+j))],a=w[j+m]/sum;for(let k=0;k<3;k++)v[k]+=q[k]*a}
    // Keep imported elevation samples separate from horizontal smoothing.
    v[1]=p[1];return v
   })
  }
  let arc=cumulative(dense),len=arc.at(-1),count=Math.max(10,Math.ceil(len/4)),step=len/count;
  if(len<40)throw Error('The route is too short after smoothing. Use a longer track or reduce smoothing.');
  let result=Array.from({length:count+1},(_,i)=>interpolate(dense,arc,step*i));
  let maxGrade=0,ascent=0,descent=0,low=Infinity,high=-Infinity;
  result.forEach((p,i)=>{low=Math.min(low,p[1]);high=Math.max(high,p[1]);if(i){let dy=p[1]-result[i-1][1];maxGrade=Math.max(maxGrade,Math.abs(dy)/step);if(dy>0)ascent+=dy;else descent-=dy}});
  if(maxGrade>.3)warnings.push('Some gradients exceed 30%. Check the elevation data if the road looks unusually steep.');
  if(Math.abs(len-dsum)/dsum>.03)warnings.push('Smoothing changes the length by '+(100*Math.abs(len-dsum)/dsum).toFixed(1)+'%. Lower smoothing to follow the original trace more closely.');
  let hash=2166136261;for(let p of result){for(let x of p){hash=Math.imul(hash^(Math.round(x*100)),16777619)>>>0}}
  return {id:'gps-'+hash.toString(16),name:cleanName(options.name??track.name),path:result.map(p=>p.map(v=>Math.round(v*1000)/1000)),length:len,step,sourceDistance:dsum,sourcePoints:points.length,smoothing:smooth,reverse:!!options.reverse,heightKnown,providedHeights:supplied,ascent,descent,minElevation:low,maxElevation:high,maxGrade,longestGap:longest,warnings,points,attribution:track.attribution||'User-imported GPS route'}
 }
 function geojson(map){
  return {type:'Feature',properties:{name:map.name,attribution:map.attribution,game:'Ridge Run',smoothingMetres:map.smoothing},geometry:{type:'LineString',coordinates:map.points.map(([lat,lon,ele])=>ele===null?[lon,lat]:[lon,lat,ele])}}
 }
 return {parse,build,gap,geojson,collect,cumulative,interpolate,cleanName}
})();
