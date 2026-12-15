let hero=12452;const chunkSize=120,cache=new Map(),rental=new Map();
const greens=[0x426344,0x294b3d,0x486947,0x41654a,0x76904c,0x5f7c43,0x85995a,0x325946].map(rgb),leaves=[0x7eac53,0x639442,0x98ad48,0xc2af5f,0x7e9445,0x446642].map(rgb);
function crown(m,p,w,h,d,t,sides=6){
 let base=between(0,TAU),u=plus(p,UP,h),b=plus(p,UP,-h*.8),ring=[],top=[];
 for(let i=0;i<sides;i++){
  let a=base+i*TAU/sides,v=between(.78,1.15),x=w*cos(a)*v,z=d*sin(a)*v;
  ring.push(add(p,[x,between(-.36,.15)*h,z]));top.push(add(p,[x*.72,between(.41,.78)*h,z*.72]))
 }
 for(let i=0;i<sides;i++){
  let j=(i+1)%sides,c=between(.82,1.15);
  m.tri(b,ring[j],ring[i],mul(t,c*.62));m.quad(ring[i],ring[j],top[j],top[i],mul(t,c*.9));m.tri(u,top[i],top[j],mul(t,c*1.34))
 }
}
function gum(m,p,h){
 let col=pick(greens),x=between(-.12,.12)*h,z=between(-.12,.12)*h,middle=add(p,[x*.45,h*.53,z*.5]),trunk=rgb(pick([0xb8ab8b,0x827565,0xbeb29b,0x8e826e,0x706459]));
 m.beam(plus(p,UP,-1),middle,.023*h,trunk);
 for(let i=0;i<3;i++){
  let a=2.1*i+x,h1=between(.79,1.07)*h,tip=add(p,[x+.175*h*cos(a),h1,z+.21*h*sin(a)]);
  m.beam(middle,tip,h*.011,trunk);crown(m,tip,h*between(.18,.31),h*between(.135,.24),h*.22,mul(col,between(.82,1.14)),5)
 }
}
function bank(s,side){
 let v=side*(.68*sin(.0076*s)+.64*sin(.019*s+2)+.25);
 if(s>hero-145&&s<hero+200)v=side*1.4;
 if(s<275)v=-.38;
 if(s>LEN-400)v=-.75;
 return clamp(v,-1,1)
}
function groundHeight(s,x){let v=bank(s,Math.sign(x)),d=max(0,abs(x)-4.85);return -.035+d*(v>0?v*.74:v*.69)+.057*d*sin(s*.13+x)}
function terrain(s,x){return at(s,x,groundHeight(s,x))}
function sign(m,s,side,i){
 let x=side*5.14,w=i===9?.85:1.56,h=i===9?.56:.97;
 m.beam(at(s,x,-.43),at(s,x,1.37),.11,steel);
 let face=(u,y)=>at(s,x+u,1.37+y);
 m.label(face(-w,h),face(w,h),face(w,0),face(-w,0),i,i===9&&bend(s+12)<0)
}
function gate(m,s,finish){
 for(let side of [-1,1]){
  m.beam(at(s,4.6*side,-.12),at(s,4.6*side,5.6),.27,black);
  for(let j=0;j<4;j++)m.beam(at(s,4.6*side,.45+j*.62),at(s,4.6*side,.77+j*.62),.285,rgb(0xc8f44b));
 }
 let p=(x,y)=>at(s,x,y);
 if(finish)m.label(p(-4.75,5.66),p(4.75,5.66),p(4.75,3.75),p(-4.75,3.75),7);
 else m.uv(p(-4.75,5.66),p(4.75,5.66),p(4.75,3.75),p(-4.75,3.75),3,.003,.785,.997,.997);
 for(let i=-10;i<10;i++)for(let j=0;j<2;j++)m.quad(at(s+j*.39,i*.39,.019),at(s+j*.39,(i+1)*.39,.019),at(s+(j+1)*.39,(i+1)*.39,.019),at(s+(j+1)*.39,i*.39,.019),(i+j)%2?white:black)
}
function chunk(num){
 if(cache.has(num))return cache.get(num);
 let m=new Mesh(),start=num*chunkSize,stop=start+chunkSize;seed=(num*7617+13405)>>>0;
 for(let s=start;s<stop;s+=4){
  let n=s+4;
  m.uv(at(s,-4.29),at(s,4.29),at(n,4.29),at(n,-4.29),0,-4.29,s,4.29,n,rgb(0x494c52));
  if(s%16===0)m.beam(at(s-.086,0,.012),at(s+.086,0,.012),.095,rgb(0xffcb55),2,.028);
  for(let side of [-1,1]){
   let v=bank(s,side),inner=abs(bend(s))*side,far=24;
   let last=4.22;
   for(let d of [4.9,6.1,9,15,far]){
    let t=d==4.9?0x998476:d==6.1?0xb1a368:v>.6&&d>=9?0x8a7259:v>.25?0x858749:0x798c46;
    m.quad(terrain(s,last*side),terrain(n,last*side),terrain(n,d*side),terrain(s,d*side),mul(rgb(t),between(.91,1.06)),1);
    last=d
   }
   m.quad(terrain(s,far*side),terrain(n,far*side),at(n,side*42,-26),at(s,side*42,-26),rgb(0x496642),1);
   let onRail=bank(s-s%32,side)<-.34;
   if(onRail){
    let x=4.57*side;
    m.beam(at(s,x,-.19),at(s,x,.79),.12,steel);
    m.beam(at(s,x,.6),at(n,x,.6),.135,rgb(0x99a4a4),2,.285);
    m.beam(at(s,x,.78),at(n,x,.78),.15,rgb(0xe1ded1),2,.05);
    m.beam(at(s,x-side*.074,.59),at(n,x-side*.074,.59),.033,rgb(0x485462),2,.059)
   }
   if(s%20===0){
    let x=side*(onRail?4.64:4.49);m.beam(at(s,x,-.12),at(s,x,1.12),.118,rgb(0xeeeada));m.beam(at(s,x,.83),at(s,x,1),.127,rgb(side<0?0xf73622:0x191e25));
   }
   if(s%12===0&&abs(bend(s+10))>.012&&side*bend(s+10)<0)sign(m,s,side,9);
   let clearing=v<-.63&&sin(s*.028)>-.61||s>LEN-260||abs(s-hero)<150&&side<0;
   if(abs(s-hero)>18&&s>24&&!clearing&&rand()<.59)gum(m,terrain(s,side*between(6.3,14.5)),between(8,19));
   if(!clearing&&rand()<.55)gum(m,terrain(s,side*between(16,21)),between(11,23));
   if(abs(s-hero)>9&&rand()<.82){
    let size=between(.48,1.75);
    crown(m,terrain(s,side*between(6.55,9)),size*1.26,size*between(.58,1.5),size*1.5,v>.5&&rand()<.6?rgb(pick([0x7b7164,0xa58c73,0x867462])):pick(greens),5)
   }
   for(let i=0;i<7;i++){
    let t=s+4*rand(),x=side*between(4.88,6.65),p=terrain(t,x),h=between(.19,.72),col=pick(leaves);
    for(let j=-1;j<=1;j++)m.tri(add(p,[-.14,-.06,.15]),add(p,[.13,-.05,-.1]),add(p,[h*j*.49,h*rand()+.1,between(-.22,.22)]),col)
   }
  }
 }
 for(let [s,i] of [[min(35,LEN*.1),6],...gates.slice(1,4).map((g,i)=>[max(0,g-min(90,LEN*.05)),i+1]),[max(0,LEN-min(140,LEN*.1)),4]])if(s>=start&&s<stop)sign(m,s,-1,i);
 let mesh=m.upload();cache.set(num,mesh);return mesh
}
function road(s){
 let i=floor(s/chunkSize);
 for(let [k,v] of cache)if(k<i-2||k>i+5){gl.deleteBuffer(v.buf);cache.delete(k)}
 for(let j=i-1;j<=i+4;j++)draw(chunk(j));
 for(let [k,v] of rental)if(abs(k-s)<360)draw(v)
}
function banners(){for(let v of rental.values())gl.deleteBuffer(v.buf);rental.clear();for(let s of gates){if(s<=begin||s>end)continue;let m=new Mesh();gate(m,s,s===end);rental.set(s,m.upload())}}
