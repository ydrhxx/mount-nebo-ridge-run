const $=s=>document.getElementById(s),world=$('world'),hud=$('hud'),ui=hud.getContext('2d'),rain=$('weather').getContext('2d'),panel=$('panel');
const {sin,cos,abs,min,max,sqrt,hypot,PI,floor,round,atan2,exp}=Math, TAU=PI*2, clamp=(x,a,b)=>min(b,max(a,x)),mix=(x,y,t)=>x+(y-x)*t,wrap=x=>atan2(sin(x),cos(x));
const add=(p,q)=>p.map((a,i)=>a+q[i]),sub=(p,q)=>p.map((a,i)=>a-q[i]),mul=(p,v)=>p.map(a=>v*a),plus=(p,q,t)=>p.map((a,i)=>a+q[i]*t),unit=p=>mul(p,1/(hypot(...p)||1)),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
let seed=1926;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(rand()*a.length)],between=(a,b)=>mix(a,b,rand());
const UP=[0,1,0];
let STEP=4,LEN=(PATH.length-1)*STEP,activeRoute={id:'nebo',nebo:true,name:'Mount Nebo',heightKnown:true};
function pos(s){let n=clamp(floor(s/STEP),0,PATH.length-2);return PATH[n].map((v,i)=>mix(v,PATH[n+1][i],s/STEP-n))}
function angle(s,sample=5){let d=sub(pos(s+sample),pos(s-sample));return atan2(d[0],-d[2])}
function grade(s){return (pos(s+8)[1]-pos(s-8)[1])/16}
function bend(s){return wrap(angle(s+6)-angle(s-6))/12}
function at(s,x=0,h=0){let p=pos(s),a=angle(s);p[0]+=x*cos(a);p[2]+=x*sin(a);p[1]+=h;return p}
let places=['Walkabout Creek','Bellbird Grove','Camp Mountain','Winery Bend','Jollys Lookout'],gates=[0,3880,7440,10600,LEN],stages=[[0,4],[0,1],[1,2],[2,3],[3,4]];
let stage=0,wet=false,assist=true,mute=false,cam=0,mode='menu',W,H,DPR,clock=0,begin=0,end=LEN;
let gl=world.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'})||world.getContext('experimental-webgl');
function resize(){W=innerWidth;H=innerHeight;DPR=min(1.8,window.devicePixelRatio||1,2000/max(W,H));for(let c of [world,hud,$('weather')]){c.width=round(W*DPR);c.height=round(H*DPR)}ui.setTransform(DPR,0,0,DPR,0,0);rain.setTransform(DPR,0,0,DPR,0,0);if(gl)gl.viewport(0,0,world.width,world.height)}
addEventListener('resize',resize);resize();
let program,uniforms={},atlas,noise,skyMesh,carMesh,brakeMesh,tyreMesh;
const vert=`precision highp float;
attribute vec3 pt,col,aux;
uniform vec3 eye,right,up,forward,origin,r0,r1,r2;
uniform vec2 proj;
uniform float obj;
varying vec3 vColor,vAux,vPos;
varying float depth;
void main(){
 vAux=aux;vColor=col;
 if(aux.z<-.5){
  gl_Position=vec4(pt.xy,0.99999,1.);
  vPos=forward+right*pt.x/proj.x+up*pt.y/proj.y; depth=1000.;
 }else{
  vec3 p=pt;
  if(obj>.5)p=origin+r0*pt.x+r1*pt.y+r2*pt.z;
  vPos=p;
  p-=eye;
  float d=dot(p,forward);
  depth=d;
  gl_Position=vec4(dot(p,right)*proj.x,dot(p,up)*proj.y,1.00028*d-.16002,d);
 }
}`;
const frag=`precision highp float;
uniform sampler2D noise,atlas;
uniform float wet,time;
uniform vec3 eye,sun;
varying vec3 vColor,vAux,vPos;
varying float depth;
float n(vec2 a){return texture2D(noise,a).g;}
void main(){
 float k=vAux.z;
 vec3 d=normalize(vPos-(k<-.5?vec3(0.):eye));
 float l=max(0.,dot(d,sun));
 vec3 fog=mix(vec3(.89,.837,.692),vec3(.56,.66,.69),wet);
 vec3 c=vColor;
 if(k<-.5){
  float h=d.y;
  vec2 r=d.xz/(length(d.xz)+.0001);
  float a=pow(1.-clamp(h,0.,1.),3.3);
  c=mix(vec3(.12,.47,.715),vec3(.977,.893,.74),a);
  vec2 p=r/(max(.015,h+.026))*.023+vec2(time*.0002,0.);
  float cloud=n(p)*.65+n(p*2.6)*.24+n(p*6.)*.11;
  c=mix(c,vec3(1.,.979,.90),smoothstep(.49,.69,cloud)*.94*smoothstep(.04,.22,h));
  c+=pow(l,14.)*vec3(.34,.18,.06)+pow(l,480.)*vec3(.66,.54,.28)+smoothstep(.9993,.99955,l);
  c=mix(c,vec3(.52,.62,.68)*(.80+.36*cloud),wet);
  for(int i=0;i<5;i++){
   float t=float(i);
   vec2 uv=r*.069+vec2(t*.461,t*.63);
   float skyline=.022-t*.035+n(uv)*.125+n(uv*2.7)*.044+n(uv*7.2)*.013+n(uv*47.)*.004;
   vec3 ridge=mix(vec3(.116,.285,.288),vec3(.69,.768,.742),.97-t*.211);
   ridge=mix(ridge,vec3(.265,.432,.475),wet*.47);
   ridge+=.12*clamp((.055-t*.029-h)*10.,0.,1.)+pow(l,9.)*vec3(.16,.10,.02);
   c=mix(c,ridge,smoothstep(-.001,.001,skyline-h));
  }
 }else{
  vec2 g=vPos.xz;
  if(k<.5){
   vec2 uv=vAux.xy;
   float edge=abs(uv.x);
   float asphalt=texture2D(noise,g*.077).r;
   float fres=pow(1.-clamp(abs(d.y),0.,1.),5.);
   float wear=abs(abs(edge-2.025)-.735);
   c+=vec3(.062*(asphalt-.5)+.052*(n(g*.058)-.5)+.034*(n(g*.009)-.5)+.025*smoothstep(.04,.56,wear));
   c+=.069*smoothstep(3.67,4.28,edge)*vec3(1.,.79,.56);
   float line=max(abs(edge-3.85)-.067,0.);
   float center=abs(edge-.135)-.058;
   float aa=min(.085,.0014*depth);
   float paint=1.-smoothstep(0.,.009+aa,min(line,max(0.,center)));
   c=mix(c,vec3(.93,.918,.832),paint*.94);
   c=mix(c,c*.58+vec3(.265,.327,.364)*fres+vec3(.41)*pow(l,50.)*fres,wet);
  }else if(k<1.5){
   c*=.80+n(g*.078)*.4+.19*(texture2D(noise,g*.053).r-.5);
  }else if(k>2.5&&k<3.5){
   vec4 px=texture2D(atlas,vAux.xy);if(px.a<.43)discard;c=px.rgb;
  }else if(k>3.5&&k<4.5){
   c=mix(c,vec3(.52,.76,.83),.22*n(g*.12)+.12);
  }else if(k>4.5&&k<5.5){
   float f=length(vAux.xy); if(f>1.)discard;
   gl_FragColor=vec4(.035,.049,.065,.88*(1.-smoothstep(.63,1.,f)));return;
  }
  if(k<2.5){
   vec2 sh=g*.016+vPos.y*.003;
   float leaves=.60*n(sh)+.26*n(sh*3.2)+.14*n(sh*10.);
   float shadow=smoothstep(.44,.54,leaves);
   vec3 shade=mix(vec3(.60,.69,.785),vec3(1.1,1.03,.926),shadow);
   c*=mix(shade,vec3(.72,.80,.88),wet);
  }
  float f=1.-exp(-.0021*depth*(1.+wet*.82)-pow(depth/296.,3.6));
  c=mix(c,mix(fog,vec3(.39,.535,.527),.58*smoothstep(110.,315.,depth)),clamp(f,0.,1.));
  c+=pow(l,24.)*vec3(.25,.142,.056)*(1.-wet)*smoothstep(4.,125.,depth);
 }
 gl_FragColor=vec4(c,1.);
}`;
function initGL(){
 program=gl.createProgram();
 for(let [t,s] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  let h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(program,h)
 }
 for(let [i,n] of ['pt','col','aux'].entries()){gl.bindAttribLocation(program,i,n);gl.enableVertexAttribArray(i)}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 for(let key of 'proj eye forward up right obj origin r0 r1 r2 wet time sun noise atlas'.split(' '))uniforms[key]=gl.getUniformLocation(program,key);
 const nc=document.createElement('canvas');nc.width=nc.height=512;let c=nc.getContext('2d'),pixels=c.createImageData(512,512);
 let ar=Array.from({length:4096},rand);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  let i=(x+y*512)*4,s=x>>3,t=y>>3,h=(x%8)/8,v=(y%8)/8,f=(a,b)=>ar[(a&63)+((b&63)<<6)];
  h=h*h*(3-2*h);v=v*v*(3-2*v);
  pixels.data[i]=rand()*255;pixels.data[i+1]=255*mix(mix(f(s,t),f(s+1,t),h),mix(f(s,t+1),f(s+1,t+1),h),v);pixels.data[i+3]=255
 }
 c.putImageData(pixels,0,0);texture(0,nc,'noise');atlas=texture(1,signs(),'atlas');gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 let a=new Mesh();a.quad([-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],white,-1);skyMesh=a.upload();
}
function texture(i,c,k){gl.activeTexture(gl.TEXTURE0+i);let h=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,h);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(uniforms[k],i);return h}
const white=[1,1,1],rgb=s=>[(s>>16&255)/255,(s>>8&255)/255,(s&255)/255],black=rgb(0x11171c),steel=rgb(0xacbac0);
function signs(){
 let cv=document.createElement('canvas');cv.width=cv.height=1024;
 let c=cv.getContext('2d');c.textAlign='center';c.textBaseline='middle';
 for(let [i,name] of [...places,activeRoute.nebo?'McAfees Lookout':'GPS ROUTE',activeRoute.nebo?'MOUNT NEBO':activeRoute.name,'FINISH'].entries()){
  c.save();c.translate(i%2*512,floor(i/2)*160);c.fillStyle=i==7?'#151e23':'#165849';c.fillRect(0,0,512,160);
  c.strokeStyle='#f6ffed';c.lineWidth=5;c.strokeRect(7,7,498,146);c.fillStyle='#fff';c.font='bold 47px Arial';c.fillText(name,256,62,465);
  c.fillStyle='#dbfc5f';c.font='bold 26px Arial';c.fillText(i===7?'R I D G E   R U N':i===6?'D’ A G U I L A R   R A N G E':(activeRoute.nebo?'M O U N T   N E B O   R O A D':'C U S T O M   R O U T E'),256,116);c.restore()
 }
 c.fillStyle='#e2ff4b';c.fillRect(0,640,512,160);c.fillStyle='#121c23';c.font='bold 104px Arial';c.fillText('NEBO  20',256,724,475);
 c.fillStyle='#ffc52c';c.fillRect(512,640,512,160);c.fillStyle='#121925';for(let j=0;j<3;j++){c.save();c.translate(520+j*169,640);c.beginPath();for(let p of [[4,0],[77,0],[159,80],[77,160],[4,160],[82,80]])c.lineTo(...p);c.fill();c.restore()}
 c.fillStyle='#ccfa49';c.fillRect(0,800,1024,224);c.fillStyle='#18242a';c.font='italic bold 160px Arial';c.fillText('RIDGE RUN',512,923,938);
 return cv
}
class Mesh{
 constructor(){this.v=[]}
 point(p,c,k,u=0,v=0){this.v.push(p[0],p[1],p[2],c[0],c[1],c[2],u,v,k)}
 tri(a,b,c,t,k=2){this.point(a,t,k);this.point(b,t,k);this.point(c,t,k)}
 quad(a,b,c,d,t,k=2){this.tri(a,b,c,t,k);this.tri(a,c,d,t,k)}
 uv(a,b,c,d,k,u,v,r,l,t=white){this.point(a,t,k,u,v);this.point(b,t,k,r,v);this.point(c,t,k,r,l);this.point(a,t,k,u,v);this.point(c,t,k,r,l);this.point(d,t,k,u,l)}
 label(a,b,c,d,i,flip=false){let x=i%2*512+2,y=floor(i/2)*160+2;this.uv(a,b,c,d,3,(x+(flip?508:0))/1024,y/1024,(x+(flip?0:508))/1024,(y+156)/1024)}
 beam(a,b,w,t,k=2,w2=w){
  let f=unit(sub(b,a)),r=mul(unit(cross(f,abs(f[1])>.93?[0,0,1]:UP)),w/2),u=mul(unit(cross(r,f)),w2/2);
  let q=[add(r,u),sub(u,r),mul(add(r,u),-1),sub(r,u)],p=q.map(v=>add(a,v)),e=q.map(v=>add(b,v));
  this.quad(...p,t,k);this.quad(...e,t,k);for(let i=0;i<4;i++){let j=(i+1)%4;this.quad(p[i],e[i],e[j],p[j],mul(t,[1.04,.77,.63,.89][i]),k)}
 }
 box(x,y,z,w,h,d,c,k=6){this.beam([x,y,z-d/2],[x,y,z+d/2],w,c,k,h)}
 upload(){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);return {buf,count:this.v.length/9}}
}
function draw(mesh,org,x,y,z){
 if(!mesh)return;
 gl.uniform1f(uniforms.obj,org?1:0);
 if(org){for(let [k,v] of Object.entries({origin:org,r0:x,r1:y,r2:z}))gl.uniform3fv(uniforms[k],v)}
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);for(let i=0;i<3;i++)gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i);gl.drawArrays(gl.TRIANGLES,0,mesh.count)
}
