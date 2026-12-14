const canvas=document.querySelector('#atlas'),ctx=canvas.getContext('2d'), skyCanvas=document.querySelector('#sky')
const {sin,cos,asin,atan2,sqrt,abs,max,min,PI,pow}=Math, D=PI/180,TAU=2*PI
const clamp=(x,l,h)=>max(l,min(x,h)),mix=(a,b,t)=>a+(b-a)*t, wrap=x=>((x+540)%360+360)%360-180
const unit=(a,b,v)=>clamp((v-a)/(b-a),0,1)
const smooth=(a,b,v)=>{let x=unit(a,b,v);return x*x*(3-2*x)}
function random(seed){return ()=>{seed=seed*16807%2147483647;return seed/2147483647}}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const map={lon:0,lat:0,zoom:1,shift:0,lift:0}, settings={route:true,labels:true,grid:true,regions:true,islets:true,clouds:true}
const art=[],assets={}, ready=[]
let width,height,r0,r,ox,oy,st,ct,small,pixel,minZoom,marked=null,frame,hit=[],landmarks=[],worldScale
const crops=[
 [[1,5,404,389],[416,36,409,362],[834,40,417,336],[4,404,392,380],[406,414,422,380],[837,410,408,381],[4,804,391,406],[397,807,438,395],[842,806,405,403]],
 [[6,39,401,354],[420,43,391,346],[829,20,418,365],[1,427,406,373],[412,409,418,384],[838,427,409,368],[3,809,417,399],[426,812,390,388],[849,807,401,397]],
 [[8,42,397,351],[423,12,389,376],[847,4,403,391],[12,417,395,382],[414,415,403,387],[843,416,407,382],[6,836,394,367],[410,824,418,389],[840,821,405,384]],
 [[4,52,406,341],[420,24,407,371],[842,57,400,333],[6,446,406,351],[420,455,412,347],[860,430,382,371],[6,846,399,347],[420,848,409,344],[844,838,402,360]],null,
 [[4,16,623,420],[629,22,620,419],[0,446,625,450],[630,446,624,450],[0,914,625,301],[630,916,624,299]]
]
;['paradise','east','new','blue','sea','air'].forEach((name,i)=>{
 const im=new Image();assets[name]=im
 ready.push(new Promise(resolve=>{
  im.onload=()=>{if(i!==4)crops[i].forEach(([x,y,w,h],k)=>{
   const c=surface(w,h),p=c.getContext('2d');p.drawImage(im,x,y,w,h,0,0,w,h);art[9*i+k]=c
  });redraw();resolve()};im.onerror=resolve
 }))
 im.src='images/'+name+(i===4?'.jpg':'.webp')
})
const islets=[]
for(let roll=random(741),i=0;i<300;i++){
 const lon=roll()*360-180,lat=asin(roll()*2-1)/D
 if(abs(wrap(lon-58))%180<4||locations.some(p=>Math.hypot(wrap(lon-p.lon)*cos(lat*D),lat-p.lat)<(p.size/34+2)))continue
 islets.push({lon,lat,size:roll()*31+14,art:[31,31,31,27,33,35,2,31][i%8],minor:true})
}
function resize(){
 width=innerWidth;height=innerHeight;small=width<=720;pixel=min(devicePixelRatio||1,2)
 for(const c of [canvas,skyCanvas]){c.width=width*pixel;c.height=height*pixel;c.getContext('2d').setTransform(pixel,0,0,pixel,0,0)}
 r0=small?max(width*.92,height*.81):clamp(width*.798,height*1.04,height*1.31)
 minZoom=.404*min(width,height)/r0
 map.zoom=max(minZoom,map.zoom)
 drawSky();redraw()
}
function drawSky(){
 const c=skyCanvas.getContext('2d'),g=c.createLinearGradient(0,0,0,height),roll=random(688)
 g.addColorStop(0,'#040c1a');g.addColorStop(.5,'#08213d');g.addColorStop(1,'#030a15')
 c.fillStyle=g;c.fillRect(0,0,width,height)
 for(let i=0;i<width*height/364;i++){
  const x=roll()*width,y=roll()*height,l=roll(),s=.3+pow(l,8)*1.2
  if(l>.982){const a=c.createRadialGradient(x,y,0,x,y,s*5);a.addColorStop(0,'#9acbff49');a.addColorStop(1,'#478bff00');c.fillStyle=a;c.fillRect(x-s*6,y-s*6,s*12,s*12)}
  c.beginPath();c.arc(x,y,s*.78,0,TAU);c.fillStyle='rgba(209,228,255,'+(.28+roll()*.69)+')';c.fill()
  if(l>.997){c.fillRect(x-3*s,y-.3,6*s,.6);c.fillRect(x-.3,y-3*s,.6,6*s)}
 }
}
function camera(){
 r=r0*map.zoom
 const k=smooth(minZoom,1,map.zoom),center=height*mix(.527,small?.535:.555,k)-map.lift
 ox=width*.5+map.shift
 const offset=clamp(r0-height*(small?.34:.412),0,r*.74)*k
 oy=center+offset
 const lat=clamp(map.lat*D-asin(offset/r),-PI/2,PI/2)
 st=sin(lat);ct=cos(lat)
 worldScale=r/1140
}
function project(lon,lat,alt=0){
 let a=(lon-map.lon)*D,b=lat*D,p=cos(b),x=sin(a)*p,y=sin(b),z=cos(a)*p,d=r*(1+alt)
 return {x:ox+x*d,y:oy-(y*ct-z*st)*d,z:z*ct+y*st}
}
function unproject(x,y){
 const X=(x-ox)/r,Y=(oy-y)/r,Z=sqrt(max(0,1-X*X-Y*Y))
 return {lon:wrap(map.lon+atan2(X,Z*ct-Y*st)/D),lat:asin(clamp(Y*ct+Z*st,-1,1))/D}
}
function redraw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
function circle(x,y,s,fill,stroke,lw=1){
 ctx.beginPath();ctx.arc(x,y,s,0,TAU)
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
}
function glow(x,y,w,h,stops){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h)
 const g=ctx.createRadialGradient(0,0,0,0,0,1)
 for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i])
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
let seaPattern
function ocean(){
 const halo=ctx.createRadialGradient(ox,oy,r-1.7,ox,oy,r+min(125,r*.19))
 ;['#77eaffed','#1d97f596','#0a66ce59','#09429825','#12346500'].forEach((c,i)=>halo.addColorStop([0,.08,.29,.62,1][i],c))
 circle(ox,oy,r+130,halo)
 ctx.save()
 circle(ox,oy,r,'#06477e');ctx.clip()
 if(assets.sea.naturalWidth){
  if(!seaPattern) seaPattern=ctx.createPattern(assets.sea,'repeat')
  const size=r*TAU/7
  const offset=ox-r*map.lon*D
  ctx.save();ctx.translate(offset,oy+r*map.lat*D);ctx.scale(size/2048,size/2048)
  ctx.fillStyle=seaPattern;ctx.fillRect(-24000,-24000,48000,48000);ctx.restore()
 }
 const g=ctx.createRadialGradient(ox,oy,0,ox,oy,r);
 for(const [s,c] of [[0,'#00112d91'],[.35,'#001d4156'],[.7,'#003b6e00'],[.86,'#138fc612'],[.948,'#20b7eb37'],[.985,'#62d3f498'],[.998,'#98eefddd'],[1,'#dcfbff']])g.addColorStop(s,c)
 circle(ox,oy,r,g)
 glow(ox-.06*r,oy-r*.83,r*.59,r*.49,['#32c4ff2e','#0f99ff00'])
 if(settings.grid){
  ctx.beginPath()
  for(let lat=-80;lat<=80;lat+=10)pathLine(lon=>project(lon,lat),-180,180,1.25)
  for(let lon=-180;lon<180;lon+=10)pathLine(lat=>project(lon,lat),-90,90,1.25)
  ctx.lineWidth=1;ctx.strokeStyle='#97e4fa31';ctx.stroke()
 }
 for(const lat of [-28,-21,21,28]){
   ctx.beginPath();pathLine(lon=>project(lon,lat),-180,180,1)
   ctx.lineWidth=max(4,r*.021);ctx.strokeStyle='#33efdc0b';ctx.stroke()
   ctx.lineWidth=1;ctx.strokeStyle='#98ffe540';ctx.setLineDash([9,7]);ctx.stroke();ctx.setLineDash([])
 }
 ctx.restore()
}

const cloudBanks=[]
for(let roll=random(731),i=0;i<320;i++){
 const lon=roll()*360-180,lat=asin(roll()*2-1)/D
 cloudBanks.push({lon,lat,size:roll()*.116+.025,type:47+i%4,f:roll()})
}
function weather(){
 if(!art[47])return
 ctx.save()
 for(let {lon,lat,size,type,f} of cloudBanks){
  let {x,y,z}=project(lon,lat,.009)
  if(z<-.062||z>.57)continue
  const w=size*r*(.7+z),h=w*(type<49?.34:.245)
  if(x<-w||x>width+w||y<-h||y>height+h)continue
  ctx.globalAlpha=(1-smooth(.2,.56,z))*(.41+f*.45)*smooth(-.06,.022,z)
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(atan2(x-ox,oy-y))
  ctx.drawImage(art[type],-w/2,-h*.5,w,h)
  if(f>.65)ctx.drawImage(art[49],-w*.85,-.2*h,w*.57,h*.67)
  ctx.restore()
 }
 ctx.restore()
}
function pathLine(fn,a,b,inc){
 let last=false
 for(let i=a;i<=b+.001;i+=inc){
  const p=fn(i);if(p.z>0){if(last)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)}
  last=p.z>0
 }
}
const ridge=[]
for(let i=0,roll=random(7287);i<=720;i++){
 let a=i*.5,v=(2.4+.54*sin(2*a)+.4*cos(.5*a)+roll()*.28),c=.5*sin(a*.48)+.39*cos(a*.23)
 ridge.push([a,c,v,roll(),roll(),roll()])
}

const mesas=[]
for(let i=0,roll=random(1871);i<360;i+=1.32){
 let lon=i<180?58:-122,lat=i<180?i-90:270-i
 const w=.087+roll()*.039,off=roll()-.5
 mesas.push({lon:lon+off/max(.03,cos(lat*D))*1.63,lat,w,h:w*(.56+.17*roll()),image:45+(roll()>.56?0:1),flip:roll()>.5?-1:1})
}
function redLine(){
 if(art[45]){
  const faces=mesas.map(m=>({...project(m.lon,m.lat,.009),m})).filter(p=>p.z>-.032&&p.x>=-r*.09&&p.x<=width+r*.09&&p.y>=-r*.08&&p.y<=height+r*.08).sort((a,b)=>a.y-b.y)
  for(let {x,y,m,z} of faces)if(z>.28)glow(x,y,r*m.w*.69,r*m.w*.41,['#1df7f78a','#19cabf3b','#05daed00'])
  for(let {x,y,m,z} of faces){
   const w=r*m.w*(.6+.4*smooth(.04,.68,z)),h=r*m.h*(.49+.51*smooth(.03,.52,z))
   ctx.save();ctx.translate(x,y);ctx.scale(m.flip,1)
   ctx.drawImage(art[m.image],-w/2,-h*.55,w,h)
   ctx.restore()
  }
  return
 }

 // The ridge crosses both poles. Project the coastline, cliffs, and plateau independently.
 const arr=ridge.map(([a,c,v,u,f,o])=>{
   let ll=a<=180?58:-122,b=a<=180?a-90:270-a,k=1/max(.03,cos(b*D))
   let p=(x,h=0)=>project(ll+x*k,b,h)
   return {geo:[p(c-v-.76),p(c-v),p(c-v*.94,.013+u*.008),p(c-v*.57,.021+o*.012),p(c+v*.56,.019+u*.012),p(c+v*.94,.014+f*.007),p(c+v),p(c+v+.7)],u,f,o}
 })
 const face=['#41dfe45c','#883327','#c35c34','#cf693b','#ac4329','#672327','#49f3f751']
 const visible=arr.slice(1).map((p,i)=>[p,arr[i]]).filter(([p])=>p.geo[3].z>0).sort((a,b)=>a[0].geo[3].z-b[0].geo[3].z)
 for(let [{geo:v,u,f},{geo:w}] of visible){
  if(v.every(p=>p.x<0||p.y<0||p.x>width||p.y>height))continue
  let a=v[1].z>w[1].z
  let left=v[2].z>v[5].z
  for(let i of left?[6,5,4,3,2,0,1]:[0,1,2,3,4,6,5]){
   ctx.beginPath();ctx.moveTo(v[i].x,v[i].y)
   for(let p of [v[i+1],w[i+1],w[i]])ctx.lineTo(p.x,p.y)
   ctx.closePath();ctx.strokeStyle=ctx.fillStyle=face[i];ctx.lineWidth=.7;ctx.fill();ctx.stroke()
   if(i>0&&i<6){ctx.fillStyle=(i%2?u:f)>.52?'#ffd77b3a':'#29061c38';ctx.fill()}
  }
 }
}
const curves={garden:6,drum:-3.2,alabasta:5.4,jaya:2.8,skypiea:-3.8,'long-ring':-3.4,'water-7':2.7,enies:-6,thriller:3.4,sabaody:6,amazon:-4,impel:-3,marineford:1}
function voyagePoint(a,b,t){
 const dx=wrap(b.lon-a.lon),dy=b.lat-a.lat,len=Math.hypot(dx,dy),bend=(curves[a.id]??(len*.14))*sin(PI*t)
 return project(a.lon+dx*t-dy/len*bend,a.lat+dy*t+dx/len*bend)
}
let shipPoint
function voyage(){
 ctx.save();ctx.beginPath()
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i]
  pathLine(t=>voyagePoint(a,b,t),0,1,1/68)
 }
 const dash=clamp(7*worldScale,3,8);ctx.setLineDash([dash,dash]);ctx.lineCap='round'
 ctx.lineWidth=4;ctx.strokeStyle='#3e251669';ctx.stroke()
 ctx.lineWidth=clamp(2.65*worldScale,1.3,2.35);ctx.strokeStyle='#ffd880';ctx.shadowColor='#ffbb3c83';ctx.shadowBlur=5;ctx.stroke()
 ctx.restore()
 shipPoint=voyagePoint(byId.alabasta,byId.jaya,.46)
}
function seaTitle(str,lon,lat,size,opacity,angle=0){
 let {x,y,z}=project(lon,lat)
 const alpha=smooth(.23,.41,z)*smooth(.33,.61,worldScale)*(1-smooth(1.52,2.4,worldScale))
 if(!alpha||x<0||x>width)return
 const fontSize=clamp(size*worldScale,small?14:16,size*1.35)
 const gap=fontSize*(lang===0?.34:.5)
 ctx.save();ctx.globalAlpha=opacity*alpha
 ctx.translate(x,y);ctx.rotate(angle)
 ctx.font='700 '+fontSize+'px Cinzel, Georgia, serif';ctx.fillStyle='#cbedfa';ctx.textBaseline='middle'
 ctx.shadowColor='#01223b';ctx.shadowBlur=7;ctx.shadowOffsetY=2
 const title=[...str.toUpperCase()]
 let len=title.reduce((n,l)=>n+ctx.measureText(l).width,0)+gap*(title.length-1)
 let x0=-len/2
 for(let l of title){
  let s=ctx.measureText(l).width
  ctx.save();ctx.translate(x0+s/2,(x0+s/2)**2/(r*3.3));ctx.rotate((x0+s/2)/(r*1.65));ctx.fillText(l,0,0);ctx.restore();x0+=s+gap
 }
 ctx.restore()
}
function regions(){
 ctx.textAlign='center'
 for(let [t,x,y,s,a,angle] of [['gl',.6,18,28,.85],['gl',-66,0,26,.73],['new',111,16,27,.75],['east',-9,35,30,.79],['south',-22,-39,29,.8],['west',140,-42,29,.78],['north',138,39,29,.78],['belt',-16,-24,18,.7],['belt',69,24,18,.7],['belt',-87,24,18,.7],['red',58,39,19,.78,-PI/2]])seaTitle(seas[t][lang],x,y,s,a,angle)
}
function pond(p){
 let {x,y,w,h,z,id}=p,roll=random(821)
 if(id==='skypiea'){glow(x+8,y+w*.13,w*.61,w*.24,['#07264cb6','#07264c00']);return}
 glow(x,y,w*.86,w*.40,['#60f2ff','#1eeadaaf','#03cfd93b','#03aae000'])
 glow(x+w*.05,y+h*.045,w*.52,w*.218,['#022344','#04264b8c','#05214700'])
 ctx.save();ctx.translate(x,y);ctx.scale(1,.48)
 for(let i=0;i<25;i++){
  let a=roll()*TAU,d=w*(.45+roll()*.16)
  ctx.beginPath();ctx.arc(0,0,d,a,a+roll()*.68)
  ctx.lineWidth=roll()*1.55+.5;ctx.strokeStyle='rgba(130,255,255,'+roll()*.48+')';ctx.stroke()
 }
 ctx.restore()
}
function makeIsland(item){
 let {x,y,z}=project(item.lon,item.lat),{id,minor}=item
 if(z<.045)return null
 let size=item.size*worldScale*(minor?.89:1)*(1-.38*smooth(1,3.75,map.zoom))*(1-.1*smooth(.77,.3,z))
 if(minor&&map.zoom<.58)return null
 let w=size*smooth(0,.3,z),h=w*(id==='drum'||id==='skypiea'?.91:minor?.49:.75)
 if(x<-w||y<-h||x>width+w||y>height+h||w<4)return null
 return {x,y,z,w,h,id,item}
}
function island(p){
 const {x,y,w,h,item,id}=p,img=art[item.art]
 let top=y-h*.78
 if(!img)return
 if(item.minor){ctx.globalAlpha=.83;glow(x,y,w*.94,w*.48,['#12fffda6','#03cfd900'])}
 ctx.drawImage(img,x-w/2,top,w,h)
 ctx.globalAlpha=1
}
function intersection(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h}
function label(p,occupied,images){
 const {x,y,w,h,z,item,id}=p,active=marked===id,over=hovered===id
 const text=item.names[lang],s=clamp(16*pow(worldScale,.29),small?12:13,21)+(over||active?1:0)
 ctx.font='600 '+s+'px Inter, sans-serif'
 const l=ctx.measureText(text).width,f=clamp(x,l*.5+14,width-l*.5-14)
 let ly=y+.22*h+s*.81+4
 const box={x:f-l*.5-9,y:ly-s*.74,w:l+18,h:s*1.56}
 if(x<0||x>width||y<0||y>height||(!active&&!over&&x>width-(small?61:93)&&ly>height-370))return
 if(!active&&!over&&(z<.23||w<39||occupied.some(q=>intersection(box,q))||images.some(q=>q.id!==id&&intersection(box,q))))return
 if(!active&&!over&&(ly<92||ly>height-20))return
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
 ctx.shadowColor='#001124';ctx.shadowBlur=7;ctx.shadowOffsetY=2
 ctx.strokeStyle='#01172bb5';ctx.lineWidth=3.6;ctx.strokeText(text,f,ly)
 ctx.fillStyle=over||active?'#ffda83':'#fffefa';ctx.fillText(text,f,ly);ctx.restore()
 occupied.push(box);hit.push({...box,id})
}
let hovered=''
function draw(){
 camera();ctx.clearRect(0,0,width,height);hit=[]
 ocean()
 redLine()
 if(settings.islets)for(let it of islets){let p=makeIsland(it);if(p)island(p)}
 if(settings.clouds)weather()
 if(settings.regions)regions()
 landmarks=locations.map(makeIsland).filter(Boolean).sort((a,b)=>a.y-b.y)
 for(let p of landmarks)pond(p)
 if(settings.route)voyage()
 const images=[]
 for(let p of landmarks){
   const {x,y,w,h,id}=p
   if(marked===id||hovered===id){
    glow(x,y,w*.84,w*.46,['#ffde8c92','#ffc85100'])
    ctx.save();ctx.strokeStyle='#ffdc85';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,w*.6,w*.29,0,0,TAU);ctx.stroke();ctx.restore()
   }
   island(p)
   const box={x:x-w*.47,y:y-.747*h,w:w*.94,h:h*.97,id}
   images.push(box);hit.push(box)
 }
 if(settings.route&&shipPoint?.z>.33&&art[17]){
   const {x,y}=shipPoint,s=clamp(worldScale*81,22,152)
   if(x>0&&y>0&&x<width&&y<height){
    ctx.save();ctx.translate(x,y+3);ctx.scale(-1,1)
    ctx.drawImage(art[17],-s/2,-s*.88,s,s*.91);ctx.restore()
   }
 }
 const occupied=[]
 for(let p of landmarks.slice().sort((a,b)=>b.w-a.w)){
   if(settings.labels||marked===p.id||hovered===p.id)label(p,occupied,images)
 }
 const v=ctx.createLinearGradient(0,height*.76,0,height)
 v.addColorStop(0,'#01112200');v.addColorStop(1,'#010d209e')
 ctx.fillStyle=v;ctx.fillRect(0,height*.76,width,height*.25)
}

