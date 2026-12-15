const fs=require('fs'),assert=require('node:assert/strict');
const core=fs.readFileSync('src/route-core.js','utf8');
eval(core+`
const assert=require('node:assert/strict');let checks=0;
function test(n,f){f();checks++;console.log('PASS '+n)}
const sample=JSON.parse(require('fs').readFileSync('maps/mount-nebo.geojson','utf8'));
test('GeoJSON projection matches 15.78 km road length',()=>{
 let t=RouteBuilder.parse(JSON.stringify(sample),'Mount Nebo.geojson')[0],m=RouteBuilder.build(t);
 assert.equal(t.points.length,418);assert(Math.abs(t.sourceDistance-15780)<100);assert(Math.abs(m.length-15780)<150);
 assert(m.providedHeights===418);assert(Math.abs(m.path[0][1]-102)<1);assert(Math.abs(m.path.at(-1)[1]-506)<1);assert.equal(m.path.length,Math.ceil(m.length/4)+1);
});
test('Latitude CSV with headers and elevation',()=>{
 let a=RouteBuilder.parse('latitude,longitude,elevation\\n-27,152,100\\n-27.001,152.001,110')[0],b=RouteBuilder.build(a);
 assert(b.length>140&&b.length<160);assert.equal(b.heightKnown,true);assert(b.ascent>9);assert.equal(b.path[0][0],0);assert.equal(b.path[0][2],0);
});
test('Raw coordinates and fixed GeoJSON order',()=>{
 assert.equal(RouteBuilder.parse('-27 152\\n-27.001 152.001')[0].points[0][0],-27);
 assert.equal(RouteBuilder.parse('152 -27\\n152.001 -27.001','r','lonlat')[0].points[0][0],-27);
 assert.equal(RouteBuilder.parse(JSON.stringify({type:'LineString',coordinates:[[152,-27],[152.001,-27.001]]}),'r','latlon')[0].points[0][0],-27);
});
test('Array-of-object routes',()=>{
 assert.equal(RouteBuilder.parse('[{"lat":-27,"lng":152},{"lat":-27.001,"lng":152.001}]')[0].points.length,2)
});
test('Elevation interpolation and no-data fallback',()=>{
 let a=RouteBuilder.collect([[0,0,100],[0,.001,null],[0,.002,140]],'a','latlon'),m=RouteBuilder.build(a,{smoothing:0});
 assert(m.heightKnown);assert(m.warnings.some(s=>s.includes('missing')));assert(m.ascent>39);
 let b=RouteBuilder.build(RouteBuilder.parse('0,0\\n0,.002')[0]);assert(!b.heightKnown);assert(b.path.every(p=>p[1]===0))
});
test('Zero elevations retained',()=>{
 let m=RouteBuilder.build(RouteBuilder.collect([[0,0,0],[0,.002,0]],'Zero','latlon'));assert(m.heightKnown);assert.equal(m.maxElevation,0)
});
test('Reversing and round-trip preserve direction and distance',()=>{
 let t=RouteBuilder.parse(JSON.stringify(sample),'a')[0],m=RouteBuilder.build(t,{reverse:true}),raw=RouteBuilder.geojson(m),m2=RouteBuilder.build(RouteBuilder.parse(JSON.stringify(raw))[0]);
 assert.equal(raw.geometry.coordinates[0][0],t.points.at(-1)[1]);assert(Math.abs(m.length-m2.length)<.01);assert.equal(m.id,m2.id)
});
test('Multiple tracks retained independently',()=>{
 let v={type:'FeatureCollection',features:[{type:'Feature',properties:{name:'North'},geometry:{type:'LineString',coordinates:[[0,0],[.002,0]]}},{type:'Feature',properties:{name:'South'},geometry:{type:'MultiLineString',coordinates:[[[1,1],[1.002,1]],[[2,2],[2.002,2]]]}}]};
 let t=RouteBuilder.parse(JSON.stringify(v));assert.equal(t.length,3);assert.equal(t[0].name,'North')
});
test('Metric scale at the equator and high latitudes',()=>{
 let e=RouteBuilder.build(RouteBuilder.collect([[0,0],[0,.01]],'eq','latlon'),{smoothing:0}),h=RouteBuilder.build(RouteBuilder.collect([[60,0],[60,.01]],'hi','latlon'),{smoothing:0});
 assert(Math.abs(e.length-1111.95)<1);assert(Math.abs(h.length-555.98)<1);
 for(let m of [e,h])assert(Math.abs(Math.hypot(...[0,2].map(i=>m.path.at(-1)[i]-m.path[0][i]))-m.length)<.02)
});
test('Antimeridian creates a short continuous route',()=>{
 let m=RouteBuilder.build(RouteBuilder.collect([[10,179.999],[10,-179.999]],'date','latlon'),{smoothing:0});assert(m.length>200&&m.length<230)
});
test('Route identity separates stored best times',()=>{
 let a=RouteBuilder.build(RouteBuilder.collect([[0,0],[0,.01]],'a','latlon')),b=RouteBuilder.build(RouteBuilder.collect([[0,0],[.01,0]],'b','latlon'));
 assert.notEqual(a.id,b.id)
});
test('Input validation does not silently skip bad positions',()=>{
 for(let x of ['{bad','latitude,longitude\\nno,no\\n0,1','0,0\\n0,0','https://maps.google.com/route','1,2','0,0\\n91,1'])assert.throws(()=>RouteBuilder.build(RouteBuilder.parse(x)[0]));
 assert.throws(()=>RouteBuilder.build(RouteBuilder.collect([[0,0],[0,2]],'too long','latlon')));
 assert.throws(()=>RouteBuilder.build(RouteBuilder.collect([[0,0],[0,.00001]],'too short','latlon')));
});
test('Duplicates removed and endpoints preserved',()=>{
 let t=RouteBuilder.collect([[0,0,10],[0,0,10],[0,.002,20]],'a','latlon'),m=RouteBuilder.build(t);
 assert.equal(t.points.length,2);assert.equal(m.path[0][1],10);assert.equal(m.path.at(-1)[1],20);
});
test('Unescaped user names remain data',()=>{
 let n='<img src=x onerror=alert(1)>',j={type:'Feature',properties:{name:n},geometry:{type:'LineString',coordinates:[[0,0],[.002,0]]}};
 assert.equal(RouteBuilder.parse(JSON.stringify(j))[0].name,n)
});
console.log('Route conversion checks',checks);
`);

