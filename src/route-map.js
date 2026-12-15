function drawRouteMap(canvas,path,opts={}){
 const c=canvas.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,480,340);c.lineJoin=c.lineCap='round';
 c.fillStyle='#0c1b22';c.fillRect(0,0,480,340);
 for(let x=0;x<480;x+=24)line(c,[[x,0],[x,340]],'#95b8ad0e',1);
 for(let y=0;y<340;y+=24)line(c,[[0,y],[480,y]],'#95b8ad0e',1);
 let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity,low=Infinity,high=-Infinity;
 path.forEach(([x,y,z])=>{xmin=min(xmin,x);xmax=max(xmax,x);zmin=min(zmin,z);zmax=max(zmax,z);low=min(low,y);high=max(high,y)});
 let ratio=min(396/max(50,xmax-xmin),178/max(50,zmax-zmin));
 let tr=p=>[240+(p[0]-(xmin+xmax)/2)*ratio,126+(p[2]-(zmin+zmax)/2)*ratio];
 let a=opts.from??0,b=opts.to??path.length-1,skip=max(1,floor(path.length/4000)),sample=[];
 for(let i=0;i<path.length;i+=skip)sample.push(path[i]);sample.push(path.at(-1));
 line(c,sample.map(tr),'#6d8588',3);line(c,path.slice(a,b+1).filter((_,i)=>i%skip===0).map(tr),lime,3.5);
 let [sx,sy]=tr(path[a]),[ex,ey]=tr(path[b]),loop=hypot(sx-ex,sy-ey)<15;
 circle(c,sx,sy,6,lime,true);circle(c,sx,sy,2.3,'#0b1a1f',true);circle(c,ex,ey,5,'#f0f8ed',true);circle(c,ex,ey,2,'#10212a',true);
 const label=(s,x,y)=>ink(c,0,clamp(x,50,430),clamp(y,20,232),s,11,'#e4ede5','center');
 label(opts.startLabel||'START',sx,sy+18);label(opts.endLabel||'FINISH',ex,ey-(loop?20:-18));
 if(opts.markers)for(let s of opts.markers){let [x,y]=tr(path[clamp(round(s/STEP),0,path.length-1)]);circle(c,x,y,3.6,'#a4b7ac',true)}
 ink(c,0,451,25,'N',12,'#91a8a4','center');line(c,[[451,48],[451,34]],'#91a8a4',1);line(c,[[448,38],[451,34],[454,38]],'#91a8a4',1);
 const h=path.map((p,k)=>[22+436*k/(path.length-1),311-(p[1]-low)/max(10,high-low)*43]);
 line(c,h.filter((_,i)=>i%skip===0),'#728b8b',1.5);
 let hp=h.slice(a,b+1).filter((_,i)=>i%skip===0);line(c,hp,lime,2);
 c.lineTo(h[b][0],322);c.lineTo(h[a][0],322);c.closePath();c.fillStyle='#d4fc4c14';c.fill();
 ink(c,0,22,250,opts.heightKnown===false?'FLAT ELEVATION':'ELEVATION',11,'#96afaa');
 ink(c,0,458,250,opts.heightKnown===false?'No height data':round(low)+' to '+round(high)+' m',12,'#c4d6cc','right')
}
function mapDraw(){
 let [a,b]=stages[stage],i=round(gates[a]/STEP),j=round(gates[b]/STEP);
 drawRouteMap($('profile'),PATH,{from:i,to:j,heightKnown:activeRoute.heightKnown,startLabel:stage?'START':activeRoute.nebo?'WALKABOUT CREEK':'START',endLabel:activeRoute.nebo&&b===4?'JOLLYS LOOKOUT':'FINISH',markers:gates.slice(a+1,b)})
}
