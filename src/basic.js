// Canvas renderer for computers without hardware-accelerated WebGL.
function useBasic(){gl=null;world.hidden=true}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();useBasic()});
function drawBasic(t){
 const c=ui,menu=['menu','map','credits'].includes(mode),s=menu?hero:state.s,a=angle(s)+(menu?0:state.dir*.76),g=grade(s),view=menu?0:cam;
 let distance=[7.2,.1,11][view],height=[2.8,1.36,4.2][view],p=at(s,menu?0:state.x),f=min(H*.92,W*.88),horizon=H*(menu?.435:.385),cx=W*(menu&&W>H?.67:.5),cs=cos(a),sn=sin(a);
 const poly=(color,...pts)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 let sky=c.createLinearGradient(0,0,0,H*.56);
 sky.addColorStop(0,wet?'#455970':'#508bbc');sky.addColorStop(1,wet?'#aac0c2':'#ffeed6');c.fillStyle=sky;c.fillRect(0,0,W,H);
 for(let i=0;i<4;i++){
  let pts=[];for(let j=-2;j<=112;j++){let x=j*W/110,z=x/W*9+wrap(a)*3+i*55;
   pts.push([x,horizon+H*(-.139+i*.061+.07*sin(z)+.027*cos(z*2.14)+.01*cos(z*7)+.002*cos(z*31))])}
  poly(['#aebfb6','#839f9b','#526e70','#304d4f'][i],...pts,[W,H],[0,H])
 }
 function screen(k,l){
  let [x,y,z]=sub(at(k,l),p),d=x*sn-z*cs,scale=f/max(d+distance,.1);
  return [cx+(x*cs+z*sn)*scale,horizon+(height-y+g*d)*scale,scale,d+distance]
 }
 let start=4*floor((s-distance)/4),endDraw=start+236;
 for(let k=start+8;k<endDraw;k+=4)if(abs(wrap(angle(k)-a))>1.26){endDraw=k;break}
 for(let k=endDraw;k>=start;k-=4){
  let far=screen(k+4,0),near=screen(k,0);if(far[3]<.1)continue;
  function strip(x,b,t){poly(t,screen(k,x),screen(k+4,x),screen(k+4,b),screen(k,b))}
  let shade=sin(k*.23)+sin(k*.73)>.55;
  let left=screen(k,-4.3),right=screen(k,4.3);
  poly(shade?'#577349':'#76854b',[0,left[1]],left,screen(k+4,-4.3),[0,far[1]]);
  poly(shade?'#678346':'#91a054',[W,right[1]],right,screen(k+4,4.3),[W,far[1]]);
  strip(-4.3,4.3,shade?'#3d434a':'#53575b');
  for(let side of [-1,1]){
   strip(.08*side,.18*side,'#fff8d9');strip(3.83*side,3.95*side,'#e1ebe8');
   if(k%16===0){
    let [x,y,r]=screen(k,side*4.48);c.fillStyle='#f4f6ea';c.fillRect(x,y-r,.12*r,r);c.fillStyle='#ef5a37';c.fillRect(x,y-r,.12*r,r*.21)
   }
   if(sin(k*6.773*side)>.1&&k>s+1){
    let [x,y,r]=screen(k,(8+sin(k*.1)*2)*side),b=r*(6+2*cos(k*.86));
    if(x<-b||x>W+b)continue;
    c.fillStyle='#625441';c.fillRect(x-r*.14,y-b,.28*r,b);circle(c,x,y-b,b*.45,shade?'#315342':'#56784c',true);circle(c,x+.23*b,y-b*1.22,b*.29,'#678b4d',true)
   }
  }
  if(k<=end&&k+4>end){let [x,y,r]=screen(k,0);c.fillStyle=lime;c.fillRect(x-4.6*r,y-5.55*r,9.2*r,1.44*r);ink(c,0,x,y-4.8*r,'FINISH',r,'#091a21','center')}
 }
 if(view==1){poly('#8ec4e7',[0,H],[0,H*.94],[W*.5,H*.91],[W,H*.94],[W,H]);return}
 c.save();let scale=menu?min(W/500,H/355):min(W/480,H/689)*(view==2?.65:1);
 c.translate(cx,H*(menu?(W>H?.64:.735):.67));c.scale(scale,scale);c.rotate((menu?0:state.lat)*.036);
 c.fillStyle='#05141e66';c.beginPath();c.ellipse(0,57,131,25,0,0,TAU);c.fill();
 for(let d of [-1,1]){c.fillStyle='#151b1f';c.fillRect(d*89-14,-6,28,71);c.fillRect(d*111-11,-35,22,14)}
 poly('#9ed6f5',[-106,39],[-106,-15],[-77,-81],[77,-81],[106,-15],[106,39],[89,54],[-89,54]);
 poly('#172939',[-92,-16],[-71,-74],[71,-74],[92,-16]);c.fillStyle='#142029';c.fillRect(-91,-87,182,10);c.fillRect(-97,34,194,20);c.fillStyle='#ff3a37';c.fillRect(-91,49,182,3);
 poly('#111920',[-105,-12],[105,-12],[82,10],[59,-3],[-59,-3],[-82,10]);
 line(c,[[-105,-8],[-80,5],[-60,-6],[60,-6],[80,5],[105,-8]],state.brake?'#ff9372':'#ed2543',5);c.fillStyle=lime;c.fillRect(-27,10,54,18);ink(c,0,0,20,'NEBO 20',11,'#121b23','center');
 circle(c,66,48,9,'#b8bdbc',true);circle(c,66,48,6,'#101b22',true);c.restore()
}

