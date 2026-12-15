const lime='#d4fc4c';
function ink(c,s,x,y,text,size=16,color='white',align='left',font='700',face='"Segoe UI",Arial'){
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=font+' '+size+'px '+face;c.fillText(text,x,y)
}
function line(c,pts,color,width){
 c.lineWidth=width;c.strokeStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
}
function circle(c,x,y,r,color,fill=false,w=1){
 c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=color;c.fill()}else{c.lineWidth=w;c.strokeStyle=color;c.stroke()}
}
function drawHUD(){
 let q=state,c=ui,port=W/H<.97,touching=matchMedia('(pointer:coarse),(max-width:760px)').matches,sc=clamp(min(W/1140,H/715),.7,1.52),pad=touching?clamp(64,H*.13,100)+16:0;
 let fade=c.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#071422b5');fade.addColorStop(.23,'#08172200');fade.addColorStop(.66,'#08172200');fade.addColorStop(1,'#081421ac');c.fillStyle=fade;c.fillRect(0,0,W,H);
 if(q.flash>0){c.strokeStyle='rgba(255,80,30,'+q.flash*2+')';c.lineWidth=26;c.strokeRect(0,0,W,H)}
 c.save();c.translate(24*sc,24*sc);c.scale(sc,sc);c.lineJoin='round';c.lineCap='round';
 ink(c,0,0,6,'STAGE TIME',13,lime);ink(c,0,0,37,format(q.time+q.penalty),34,'#fff','left','italic 800','Arial');
 if(q.penalty)ink(c,0,150,39,'+'+q.penalty+' s',16,'#ffac66');
 c.restore();
 let bw=port?W-40:min(440*sc,W*.32),bx=(W-bw)/2,by=port?94:44*sc,pct=(q.s-begin)/(end-begin);
 c.fillStyle='#0c192997';c.fillRect(bx-2,by-2,bw+4,7);
 line(c,[[bx,by+2],[bx+bw,by+2]],'#f7fafc85',3);line(c,[[bx,by+2],[bx+bw*pct,by+2]],lime,4);
 for(let g of gates)if(g>begin&&g<end)circle(c,bx+bw*(g-begin)/(end-begin),by+2,3,'white',true);
 circle(c,bx+bw*pct,by+2,5,lime,true);
 ink(c,0,bx,by-14,places[q.checkpoint],max(13,15*sc),'white');ink(c,0,bx+bw,by-14,((end-q.s)/1000).toFixed(2)+' km',max(13,15*sc),'white','right');
 ink(c,0,bx,by+22,round(pos(q.s)[1])+' m  ALT',max(11,12*sc),'#eef1f5');ink(c,0,bx+bw,by+22,round(pct*100)+'%',max(11,12*sc),lime,'right');
 let radius=port?53:clamp(H*.108,50,99);
 c.save();c.translate(W-radius-18,port?174:70+radius);circle(c,0,0,radius,'#05191fc2',true);circle(c,0,0,radius,'#fcffff66',false,1.4);
 c.save();c.beginPath();c.arc(0,0,radius-2,0,TAU);c.clip();let p=pos(q.s),a=angle(q.s),arr=[];
 for(let s=q.s-134;s<min(q.s+520,end);s+=3){
  let [x,_,z]=sub(pos(s),p);arr.push([(cos(a)*x+sin(a)*z)*radius/161,(cos(a)*z-sin(a)*x)*radius/161+radius*.45])
 }
 c.lineJoin=c.lineCap='round';line(c,arr,'#030d125c',9);line(c,arr,'#e3edec',4);
 if(end-q.s<200){let b=arr.at(-1);circle(c,...b,6,lime,true)}
 c.restore();c.translate(q.x*radius/161,radius*.45);c.rotate(q.dir);c.fillStyle=lime;c.beginPath();c.moveTo(0,-12);c.lineTo(9,10);c.lineTo(0,6);c.lineTo(-9,10);c.closePath();c.fill();c.restore();
 c.save();c.translate(101*sc,H-pad-103*sc);c.scale(sc,sc);
 circle(c,0,0,73,'#071721b0',true);for(let r of [30,60])circle(c,0,0,r,'#e8f1fb75');line(c,[[-67,0],[67,0]],'#fff6',1);line(c,[[0,-67],[0,67]],'#fff6',1);
 circle(c,-q.lat*57,q.long*57,10,'#cafc4944',true);circle(c,-q.lat*57,q.long*57,5,lime,true);
 ink(c,0,0,87,abs(q.lat).toFixed(2)+' g   LAT',15,'white','center');c.restore();
 c.save();c.translate(W-134*sc,H-pad-112*sc);c.scale(sc,sc);
 circle(c,0,0,96,'#08161daa',true);
 for(let i=0;i<55;i++){
  let a=2.77+4.09*i/54,r=i%5?95:89;
  line(c,[[r*cos(a),r*sin(a)],[104*cos(a),104*sin(a)]],i<q.rpm/124?(i>46?'#ff7553':lime):'#edf3ef55',i%5?3:4)
 }
 ink(c,0,-4,-8,String(round(q.v*3.6)),66,'white','center','italic bold','Arial');ink(c,0,0,35,'KM/H',14,'white','center');
 ink(c,0,0,68,'GEAR  '+q.gear,19,lime,'center','italic 800');
 if(q.slip>.38)ink(c,0,0,-62,'SLIP',14,'#ffbb70','center');
 c.restore();
 if(count>0||notice>0){
  let label=count>0?String(Math.ceil(count)):notification,large=count>0||label==='GO';
  c.save();c.shadowBlur=12;c.shadowColor='#05151c';c.shadowOffsetY=2;
  ink(c,0,W/2,large?H*.4:port?H*.365:H*.235,label,large?94*sc:clamp(W*.023,17,30),large?lime:'white','center','italic bold','Arial');c.restore()
 }
}
function drops(t){
 rain.clearRect(0,0,W,H);if(!wet)return;
 rain.fillStyle='#364e6640';rain.fillRect(0,0,W,H);
 rain.strokeStyle='#deebf555';rain.lineWidth=1;rain.beginPath();
 for(let i=0;i<min(480,W*.28);i++){
  let x=((i*199.81+W*32-t*91)%W+W)%W,y=(i*573.4+t*(531+113*sin(i)))%H;rain.moveTo(x,y);rain.lineTo(x-2,y+12+i%13)
 }
 rain.stroke()
}
