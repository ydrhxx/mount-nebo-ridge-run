let shadowMesh;
function carBuild(){
 const m=new Mesh(),br=new Mesh(),rim=new Mesh(),shadow=new Mesh();
 const blue=rgb(0x96d5f6),light=rgb(0xbde9ff),mid=rgb(0x76b8de),dark=rgb(0x5286a9),deep=rgb(0x365772),glass=rgb(0x142a3f),trim=rgb(0x20252c),red=rgb(0xf12236),rub=rgb(0x11141b),shine=rgb(0xc4d4db);
 const box=(...a)=>m.box(...a),bar=(a,b,r,t)=>m.beam(a,b,r,t,6),polygon=(a,b,c,d,t,k=6)=>m.quad(a,b,c,d,t,k);
 const levels=[
 [.17,.84,1.73,1.86,.14],[.34,.897,1.89,1.98,.145],[.51,.907,1.90,2.03,.136],[.69,.903,1.92,1.964,.15],[.81,.919,1.846,1.949,.146],[.91,.879,1.50,1.96,.135],[1.01,.845,1.118,1.886,.126],[1.394,.681,.363,1.584,.083],[1.456,.654,.236,1.53,.09]];
 let rings=levels.map(([y,w,f,b,r])=>[[-w+r,y,-f],[w-r,y,-f],[w,y,-f+r],[w,y,b-r],[w-r,y,b],[-w+r,y,b],[-w,y,b-r],[-w,y,-f+r]]);
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<8;j++){
  let l=(j+1)%8,u=rings[i],v=rings[i+1],t=[trim,dark,mid,blue,light,mid,glass,black][i];
  if(j==0&&i>=4&&i<=5)t=blue;
  if(i==6&&j%2)t=black;
  polygon(u[j],u[l],v[l],v[j],mul(t,j%2?.85:j==4?.91:1),i==6&&j%2===0?4:6)
 }
 let roof=rings.at(-1);for(let j=0;j<8;j++)m.tri(roof[j],roof[(j+1)%8],[0,1.49,.63],trim,6);
 box(0,.245,.02,1.52,.16,3.66,black);
 for(let side of [-1,1]){
  let p=(w,h,z)=>[w*side,h,z];
  bar(p(.846,1.003,-1.07),p(.69,1.4,-.27),.064,blue);
  bar(p(.85,1.006,1.75),p(.688,1.407,1.497),.091,blue);
  bar(p(.815,1.018,1.831),p(.636,1.397,1.56),.048,mid);
  bar(p(.859,1,.22),p(.693,1.408,.28),.092,black);
  bar(p(.856,1,1.19),p(.693,1.408,1.1),.038,black);
  bar(p(.85,1.005,-1),p(.85,1.005,1.72),.036,black);
  bar(p(.92,.808,-1.43),p(.92,.808,1.53),.015,light);
  for(let z of [-.08,.96])box(.916*side,.823,z,.038,.04,.195,light);
  bar(p(.91,.362,-.85),p(.91,.362,.855),.073,mid);
  bar(p(.927,.208,-.88),p(.927,.208,.88),.052,red);
  bar(p(.914,.278,-.89),p(.914,.278,.86),.087,trim);
  for(let z of [-.86,.205,1.028])bar(p(.913,.364,z),p(.922,.797,z-.05),.009,deep);
  bar(p(.84,1.04,-.77),p(1.005,1.122,-.72),.059,black);
  box(side*1.008,1.122,-.722,.216,.111,.153,trim);box(side*1.015,1.12,-.64,.173,.081,.01,glass);
  for(let z of [-1.27,1.31]){
   const arch=(a,r,w)=>p(w,.346+r*cos(a),z+r*sin(a));
   for(let i=0;i<20;i++){
    let a=-2.03+4.06*i/20,b=a+4.06/20;
    polygon(arch(a,.393,.944),arch(b,.393,.944),arch(b,.464,.919),arch(a,.464,.919),mul(blue,.84+.17*cos(a)));
    polygon(arch(a,.395,.944),arch(b,.395,.944),arch(b,.346,.945),arch(a,.346,.945),rub);
    polygon(arch(a,.348,.945),arch(b,.348,.945),arch(b,.348,.87),arch(a,.348,.87),rub)
   }
  }
  bar(p(.48,1.424,1.37),p(.56,1.505,1.707),.064,black);
  bar(p(.692,1.445,1.565),p(.754,1.525,1.814),.059,trim);
  polygon(p(.8,1.001,1.815),p(.64,1.364,1.58),p(.57,1.364,1.622),p(.72,1.001,1.9),black);
  bar(p(.708,.58,2.006),p(.829,.684,1.909),.023,dark);
  bar(p(.741,.777,1.97),p(.248,.788,1.977),.037,black);
  bar(p(.695,.803,1.975),p(.156,.803,1.973),.019,red);
  polygon(p(.394,.8,1.987),p(.765,.949,1.968),p(.839,.788,1.941),p(.62,.683,1.996),rub);
  bar(p(.401,.799,2.001),p(.765,.926,1.977),.035,red);bar(p(.77,.926,1.977),p(.663,.747,1.995),.04,red);
  bar(p(.66,.744,1.998),p(.477,.818,2.006),.031,red);
  bar(p(.762,.919,1.978),p(.892,.951,1.55),.037,red);
  bar(p(.88,.941,1.53),p(.902,.849,1.819),.05,black);
  bar(p(.91,.868,1.811),p(.805,.89,1.951),.034,red);
  br.beam(p(.411,.803,2.016),p(.764,.933,1.989),.045,rgb(0xff9978),6);
  br.beam(p(.761,.932,1.99),p(.659,.746,2.008),.048,rgb(0xffb1a0),6);
  bar(p(.654,.423,2.026),p(.821,.495,1.958),.051,black);
  bar(p(.651,.429,2.038),p(.798,.489,1.997),.027,red);
  bar(p(.595,.25,1.964),p(.9,.286,1.802),.04,red);
  bar(p(.88,.681,-1.665),p(.672,.633,-1.925),.073,white);
 }
 box(0,1.507,1.636,1.51,.056,.383,black);box(0,1.538,1.785,1.585,.035,.114,trim);
 polygon([-.136,1.506,1.836],[.136,1.506,1.836],[.026,1.412,1.813],[-.026,1.412,1.813],red);
 br.beam([-.113,1.488,1.85],[.113,1.488,1.85],.032,rgb(0xffc4a0),6);
 bar([0,1.451,.99],[0,1.577,1.138],.035,black);
 box(0,1.013,1.896,1.52,.037,.075,light);bar([-.42,1.084,1.854],[.119,1.079,1.868],.021,black);
 box(0,.809,1.97,.91,.039,.033,black);box(0,.81,1.992,.922,.018,.018,red);
 for(let i=0;i<14;i++){
  let badge=i=>[.068*sin(i*TAU/14),.905+.038*cos(i*TAU/14),1.979];
  bar(badge(i),badge(i+1),.012,shine)
 }
 bar([-.033,.889,1.981],[.026,.929,1.981],.014,shine);
 box(0,.562,2.035,.506,.168,.025,black);
 m.label([-.225,.627,2.05],[.225,.627,2.05],[.225,.497,2.05],[-.225,.497,2.05],8);
 box(0,.289,1.96,1.5,.149,.122,trim);
 for(let x of [-.48,-.22,0,.22,.48])box(x,.194,1.93,.035,.156,.23,black);
 box(0,.223,2.029,1.4,.033,.025,red);
 for(let x of [.53,.67]){for(let i=0;i<14;i++){
  let v=(j,r,z)=>[x+r*sin(j*TAU/14),.232+r*cos(j*TAU/14),z];
  polygon(v(i,.065,2.073),v(i+1,.065,2.073),v(i+1,.065,1.95),v(i,.065,1.95),steel);
  polygon(v(i,.065,2.074),v(i+1,.065,2.074),v(i+1,.052,2.074),v(i,.052,2.074),shine);
  m.tri(v(i,.053,2.073),v(i+1,.053,2.073),v(0,0,2.073),black,6)
 }}
 let wheel=(i,r,x)=>[x,r*cos(i*TAU/32),r*sin(i*TAU/32)];
 for(let i=0;i<32;i++){
  for(let [ra,rb,xa,xb,c] of [[.344,.344,-.12,.08,rub],[.344,.325,.08,.11,trim],[.325,.244,.11,.112,rub],[.244,.222,.112,.115,steel],[.222,.178,.1,.1,black],[.178,0,.095,.095,rgb(0x586368)],[.063,0,.126,.126,steel]]){
   rim.quad(wheel(i,ra,xa),wheel(i+1,ra,xa),wheel(i+1,rb,xb),wheel(i,rb,xb),mul(c,.79+.19*cos(i*.19)),6)
  }
 }
 for(let i=0;i<10;i++){let k=i*3.2;rim.beam(wheel(k,.042,.111),wheel(k+.85,.23,.114),.034,trim,6);rim.beam(wheel(k,.056,.131),wheel(k+.85,.219,.132),.011,shine,6)}
 shadow.uv([-1.75,0,-3.28],[1.75,0,-3.28],[1.75,0,3.28],[-1.75,0,3.28],5,-1,-1,1,1);
 shadowMesh=shadow.upload();carMesh=m.upload();brakeMesh=br.upload();tyreMesh=rim.upload();
}
function basis(a,g){
 let x=[cos(a),0,sin(a)],z=unit([-sin(a),-g,cos(a)]);return [x,cross(z,x),z]
}
function carDraw(s,l,a,braking,spin,roll,steer){
 let p=at(s,l,.014),[x,y,z]=basis(a,grade(s)),r=plus(x,y,-roll),u=plus(y,x,roll);
 gl.enable(gl.BLEND);gl.depthMask(false);draw(shadowMesh,p,x,y,z);gl.depthMask(true);gl.disable(gl.BLEND);
 draw(carMesh,p,r,u,z);if(braking)draw(brakeMesh,p,r,u,z);
 for(let side of [-1,1])for(let j of [-1.27,1.31]){
  let origin=plus(plus(plus(p,z,j),y,.346),x,side*.85);
  let sw=j<0?steer*.14:0,ax=plus(mul(x,cos(sw)),z,sin(sw)),az=plus(mul(z,cos(sw)),x,-sin(sw));
  draw(tyreMesh,origin,mul(ax,side),plus(mul(y,cos(spin)),az,-sin(spin)),plus(mul(az,cos(spin)),y,sin(spin)))
 }
}
function render3D(t){
 let menu=mode==='menu'||mode==='map'||mode==='credits',s=menu?hero:state.s,l=menu?.57:state.x,a=angle(s)+(!menu?state.dir:0),g=grade(s),p=at(s,l),F=unit([sin(a),g,-cos(a)]),X=[cos(a),0,sin(a)];
 let eye,look,fov,port=W/H<.97;
 if(menu){
  let yaw=(port?.64:.725)+.038*sin(t*.28),z=port?max(6.35,3.96*H/W):6.08;
  eye=plus(plus(plus(p,F,-z*cos(yaw)),X,z*sin(yaw)),UP,port?2.03:1.45);
  let dir=unit(sub(p,eye)),ax=unit(cross(dir,UP));
  fov=port?1.06:2*Math.atan(.68*H/W);
  look=plus(plus(p,UP,port?.72+.25*z:1.075),ax,port?-.37:-1.48);
 }else{
  let distance=cam===0?6.8:cam===1?-.32:10.5,height=[2.55,1.32,4.32][cam],c=angle(s,10)+state.dir*.78;
  eye=plus(add(p,[0,height,0]),unit([sin(c),g,-cos(c)]),-distance);
  if(cam===1)eye=plus(eye,X,.29);
  look=plus(plus(eye,F,15),UP,cam===1?-1.12:cam===2?-3.96:-2.48);
  let turn=wrap(angle(s+min(24,7+state.v*.49))-a);
  look=plus(look,X,clamp(turn*4.1,-2.8,2.8));fov=(port?1.45:.997)+state.v*.0023;
 }
 let f=unit(sub(look,eye)),x=unit(cross(f,UP)),u=cross(x,f),q=1/Math.tan(fov*.5);
 gl.clearColor(.59,.75,.77,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 for(let [k,v] of Object.entries({eye,right:x,up:u,forward:f,sun:unit([-.83,.194,-.3])}))gl.uniform3fv(uniforms[k],v);
 gl.uniform2f(uniforms.proj,q*H/W,q);gl.uniform1f(uniforms.wet,wet?1:0);gl.uniform1f(uniforms.time,t);
 gl.depthMask(false);draw(skyMesh);gl.depthMask(true);
 road(s);
 if(menu||cam!==1)carDraw(s,l,a,!menu&&state.brake>.05,menu?0:state.spin,menu?0:state.lat*.023,menu?-.38:state.steer);
 else {ui.fillStyle='#8abed9';ui.beginPath();ui.moveTo(0,H);ui.lineTo(0,H*.958);ui.quadraticCurveTo(W*.52,H*.823,W,H*.95);ui.lineTo(W,H);ui.fill();ui.fillStyle='#253642';ui.fillRect(0,H*.972,W,.03*H)}
}
