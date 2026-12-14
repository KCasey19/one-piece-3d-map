const canvas=document.querySelector('#atlas'),ctx=canvas.getContext('2d'), skyCanvas=document.querySelector('#sky')
const {sin,cos,asin,atan2,sqrt,abs,max,min,PI,pow}=Math, D=PI/180,TAU=2*PI
const clamp=(x,l,h)=>max(l,min(x,h)),mix=(a,b,t)=>a+(b-a)*t, wrap=x=>((x+540)%360+360)%360-180
const unit=(a,b,v)=>clamp((v-a)/(b-a),0,1)
const smooth=(a,b,v)=>{let x=unit(a,b,v);return x*x*(3-2*x)}
function random(seed){return ()=>{seed=seed*16807%2147483647;return seed/2147483647}}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Center the initial view between the first and last surface stops in Paradise.
const paradiseCenter=(byId.whisky.lon+byId.marineford.lon)/2
const homeView={lon:paradiseCenter,lat:0,zoom:0}
const map={...homeView,shift:0,lift:0}, settings={route:true,terrain:true,labels:true,belts:true,grid:true,regions:true,islets:true,clouds:true}
const art=[],assets={},ready=[],loadedImages=new Set()
let width,height,r0,r,ox,oy,st,ct,small,pixel,minZoom,marked=null,frame,hit=[],landmarks=[],worldScale
const crops=[
 [[1,5,404,389],[416,36,409,362],[834,40,417,336],[4,404,392,380],[406,414,422,380],[837,410,408,381],[4,804,391,406],[397,807,438,395],[842,806,405,403]],
 [[6,39,401,354],[420,43,391,346],[829,20,418,365],[1,427,406,373],[412,409,418,384],[838,427,409,368],[3,809,417,399],[426,812,390,388],[849,807,401,397]],
 [[8,42,397,351],[423,12,389,376],[847,4,403,391],[12,417,395,382],[414,415,403,387],[843,416,407,382],[6,836,394,367],[410,824,418,389],[840,821,405,384]],
 [[4,52,406,341],[420,24,407,371],[842,57,400,333],[6,446,406,351],[420,455,412,347],[860,430,382,371],[6,846,399,347],[420,848,409,344],[844,838,402,360]],null,
 [[4,16,623,420],[629,22,620,419],[0,446,625,450],[630,446,624,450],[0,914,625,301],[630,916,624,299]],
 [[20,30,388,355],[420,44,403,340],[837,28,403,361],[3,431,406,362],[413,421,411,364],[828,415,420,380],[5,807,401,394],[418,830,404,370],[829,821,417,386]],
 [[5,41,400,344],[418,30,408,354],[834,15,420,382],[2,413,411,389],[416,417,410,391],[830,417,422,391],[8,843,399,373],[414,828,410,390],[830,831,422,385]]
]
;['paradise','east','new','blue','sea','air','northern','southern','land','shores','land-base'].forEach((name,i)=>{
 const im=new Image();assets[name]=im
 ready.push(new Promise(resolve=>{
  im.onload=()=>{if(crops[i])crops[i].forEach(([x,y,w,h],k)=>{
   const c=surface(w,h),p=c.getContext('2d');p.drawImage(im,x,y,w,h,0,0,w,h);art[9*i+k]=c
  });loadedImages.add(name);redraw();resolve()};im.onerror=resolve
 }))
 const ext=name==='sea'?'.jpg':name==='shores'?'.png':'.webp'
 const revision=['land','land-base','shores'].includes(name)?'?v=6':''
 im.src='images/'+name+ext+revision
})
const islets=[]
for(let roll=random(741),i=0;i<300;i++){
 const lon=roll()*360-180,lat=asin(roll()*2-1)/D
 if(abs(sin((lon-58)*D)*cos(lat*D))<.165||abs(abs(lat)-24.5)<4.5||locations.some(p=>Math.hypot(wrap(lon-p.lon)*cos(lat*D),lat-p.lat)<(p.size/34+2)))continue
 islets.push({lon,lat,size:roll()*31+14,art:[31,31,31,27,33,35,2,31][i%8],minor:true})
}
function resize(){
 width=innerWidth;height=innerHeight;small=width<=720;pixel=min(devicePixelRatio||1,2)
 for(const c of [canvas,skyCanvas]){c.width=width*pixel;c.height=height*pixel;c.getContext('2d').setTransform(pixel,0,0,pixel,0,0)}
 r0=small?max(width*.92,height*.81):clamp(width*.648,height*.99,height*1.085)
 minZoom=.404*min(width,height)/r0
 // Fit both ends of Paradise on wide screens, keeping landmarks legible on phones.
 const atHome=map.lon===homeView.lon&&map.lat===homeView.lat&&map.zoom===homeView.zoom
 homeView.zoom=small?.72:clamp(width*.44/r0,.6,.68)
 map.zoom=atHome?homeView.zoom:max(minZoom,map.zoom)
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
 const k=smooth(minZoom,1,map.zoom),center=height*mix(.527,small?.51:.492,k)-map.lift
 ox=width*.5+map.shift
 const offset=clamp(r0-height*(small?.31:.355),0,r*.74)*k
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
// The relief and the lower-resolution selection map share the same projection.
// The left edge of both charts runs through Reverse Mountain at longitude -122.
const landKeys=["","rubeck","swallow","minion","spider","notice","flevance","lvneel","kuen","shells","orange","kumate","foosha","syrup","arlong","cozia","oykot","loguetown","sixis","shimotsuki","ilusia","kano","toroa","las-camp","ohara","briss","centaurea","baterilla","sorbet","black-drum","torino","karate","whisky","garden","drum","alabasta","jaya","long-ring","sabaody","punk","dressrosa","cake","wano","egghead","elbaf","hachinosu","mainland"]
const countrySet=new Set(landKeys.slice(1,-1))
let shorePixels,renderTerrain,renderBase
let useCanvas=false
// naturalWidth becomes available before a browser can draw the pixels.
// Never cache a texture or hit mask until its image has fired load.
function landVisible(){
 return settings.terrain&&(loadedImages.has('land')||loadedImages.has('land-base'))
}
function chartPixels(img,w=img.width,h=img.height){
 const c=surface(w,h),p=c.getContext('2d',{willReadFrequently:true})
 p.drawImage(img,0,0,w,h)
 const data=p.getImageData(0,0,c.width,c.height).data
 c.width=c.height=1
 return data
}
function terrainKey(lon,lat){
 if(!landVisible()||!loadedImages.has('shores'))return ''
 if(!shorePixels)shorePixels=chartPixels(assets.shores)
 const x=Math.floor((lon+482)/360*1024)&1023,y=clamp(Math.floor((90-lat)/180*512),0,511)
 return landKeys[shorePixels[(y*1024+x)*4]]||''
}
function landAt(x,y){
 if(!settings.terrain||(x-ox)**2+(y-oy)**2>=r*r)return ''
 const geo=unproject(x,y),id=terrainKey(geo.lon,geo.lat)
 return byId[id]?id:''
}
function hardwareTerrain(img){
 if(typeof WebGLRenderingContext==='undefined')return null
 const layer=surface(2,2)
 const gpu=layer.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false})
 if(!gpu||gpu.getParameter(gpu.MAX_TEXTURE_SIZE)<img.width)return null
 const program=gpu.createProgram()
 function shader(kind,code){
  const sh=gpu.createShader(kind)
  gpu.shaderSource(sh,code);gpu.compileShader(sh)
  if(!gpu.getShaderParameter(sh,gpu.COMPILE_STATUS))throw Error(gpu.getShaderInfoLog(sh))
  gpu.attachShader(program,sh);gpu.deleteShader(sh)
 }
 shader(gpu.VERTEX_SHADER,`
  attribute vec2 corner;
  void main(){ gl_Position=vec4(corner,0.,1.); }
 `)
 shader(gpu.FRAGMENT_SHADER,`
  precision highp float;
  uniform sampler2D land;
  uniform vec3 center;
  uniform vec3 rotation;
  void main(){
    vec2 plane=(gl_FragCoord.xy-center.xy)/center.z;
    float depth=1.-dot(plane,plane);
    float z=sqrt(max(0.,depth));
    float y=clamp(plane.y*rotation.y+z*rotation.x,-1.,1.);
    float lng=atan(plane.x,z*rotation.y-plane.y*rotation.x);
    vec2 uv=vec2(lng*0.1591549431+rotation.z,0.5-asin(y)*0.3183098862);
    gl_FragColor=texture2D(land,uv)*smoothstep(0.0,0.006,depth);
  }
 `)
 gpu.linkProgram(program)
 if(!gpu.getProgramParameter(program,gpu.LINK_STATUS))return null
 gpu.useProgram(program)
 gpu.bindBuffer(gpu.ARRAY_BUFFER,gpu.createBuffer())
 gpu.bufferData(gpu.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gpu.STATIC_DRAW)
 const pos=gpu.getAttribLocation(program,'corner')
 gpu.enableVertexAttribArray(pos);gpu.vertexAttribPointer(pos,2,gpu.FLOAT,false,0,0)
 const center=gpu.getUniformLocation(program,'center'),rotation=gpu.getUniformLocation(program,'rotation')
 gpu.bindTexture(gpu.TEXTURE_2D,gpu.createTexture())
 gpu.pixelStorei(gpu.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
 gpu.texImage2D(gpu.TEXTURE_2D,0,gpu.RGBA,gpu.RGBA,gpu.UNSIGNED_BYTE,img)
 gpu.texParameteri(gpu.TEXTURE_2D,gpu.TEXTURE_WRAP_S,gpu.REPEAT)
 gpu.texParameteri(gpu.TEXTURE_2D,gpu.TEXTURE_WRAP_T,gpu.CLAMP_TO_EDGE)
 gpu.texParameteri(gpu.TEXTURE_2D,gpu.TEXTURE_MIN_FILTER,gpu.LINEAR_MIPMAP_LINEAR)
 gpu.texParameteri(gpu.TEXTURE_2D,gpu.TEXTURE_MAG_FILTER,gpu.LINEAR)
 gpu.generateMipmap(gpu.TEXTURE_2D)
 // Check an inland point on Flevance once, before relying on this WebGL
 // context. Some devices accept the upload but produce a transparent layer.
 const probe=new Uint8Array(4)
 gpu.uniform3f(center,.5,.5,512)
 gpu.uniform3f(rotation,sin(48*D),cos(48*D),(164+122)/360)
 gpu.drawArrays(gpu.TRIANGLES,0,3)
 gpu.readPixels(0,0,1,1,gpu.RGBA,gpu.UNSIGNED_BYTE,probe)
 if(gpu.getError()!==gpu.NO_ERROR||probe[3]<128)return null
 layer.addEventListener('webglcontextlost',e=>{e.preventDefault();useCanvas=true;renderTerrain=null;redraw()})
 return ()=>{
  const scale=min(pixel,1.5)
  const w=Math.round(width*scale),h=Math.round(height*scale)
  if(layer.width!==w||layer.height!==h){
    layer.width=w;layer.height=h;gpu.viewport(0,0,w,h)
  }
  gpu.uniform3f(center,ox*scale,h-oy*scale,r*scale)
  gpu.uniform3f(rotation,st,ct,(map.lon+122)/360)
  gpu.drawArrays(gpu.TRIANGLES,0,3)
  ctx.drawImage(layer,0,0,width,height)
 }
}
// Canvas-only renderer for devices without WebGL. Interpolate short spans away
// from the poles and horizon, where the orthographic projection changes slowly.
function softwareTerrain(img){
 const layer=surface(1,1),p=layer.getContext('2d')
 // Smooth the small relief map once before projecting it onto the globe.
 const cols=max(img.width,2048),rows=cols/2,ang=cols/TAU
 const src=new Uint32Array(chartPixels(img,cols,rows).buffer)
 let pixels,dest
 return ()=>{
  const scale=min(1,Math.sqrt(1450000/(width*height)))
  const w=Math.round(width*scale),h=Math.round(height*scale)
  if(layer.width!==w||layer.height!==h){
   layer.width=w;layer.height=h
   pixels=p.createImageData(w,h);dest=new Uint32Array(pixels.data.buffer)
  }
  dest.fill(0)
  const radius=r*scale,cx=ox*scale-.5,cy=oy*scale-.5,invr=1/radius,start=(map.lon+122)*cols/360
  let u,v,dist
  for(let y=max(0,Math.ceil(cy-radius));y<min(h,cy+radius);y++){
   const ty=(cy-y)*invr,sq=1-ty*ty,reach=radius*sqrt(sq)
   let x=max(0,Math.ceil(cx-reach)),end=min(w,Math.floor(cx+reach)+1)
   const sample=col=>{
    const tx=(col-cx)*invr,tz=sqrt(max(0,sq-tx*tx))
    const s=clamp(ty*ct+tz*st,-1,1)
    u=start+ang*atan2(tx,tz*ct-ty*st)
    v=rows/2-ang*asin(s)
    dist=min(tz,1-abs(s))
   }
   sample(x)
   while(x<end){
    const span=min(end-x,dist<.035?1:dist<.16?3:8)
    const a=u,b=v
    sample(x+span)
    let du=u-a
    if(du>cols/2)du-=cols
    if(du< -cols/2)du+=cols
    du/=span
    const dv=(v-b)/span
    for(let i=0;i<span;i++){
     const source=(Math.floor(a+du*i)&(cols-1))+cols*clamp(Math.floor(b+dv*i),0,rows-1)
     dest[x+y*w+i]=src[source]
    }
    x+=span
   }
  }
  p.putImageData(pixels,0,0)
  ctx.drawImage(layer,0,0,width,height)
 }
}
function drawLand(){
 if(!landVisible())return
 if(loadedImages.has('land')){
  if(!renderTerrain&&!useCanvas){
   try{renderTerrain=hardwareTerrain(assets.land)}catch{useCanvas=true}
  }
  try{
   renderTerrain??=softwareTerrain(assets.land)
   renderTerrain()
   renderBase=null
   return
  }catch{
   // Stay on the smaller map if the device cannot allocate full relief.
   loadedImages.delete('land')
   renderTerrain=null
  }
 }
 if(loadedImages.has('land-base')){
  renderBase??=softwareTerrain(assets['land-base'])
  renderBase()
 }
}
function hasLand(item){return landVisible()&&countrySet.has(item.id)}

let seaPattern
function ocean(){
 const halo=ctx.createRadialGradient(ox,oy,r-1.7,ox,oy,r+min(125,r*.19))
 ;['#77eaffed','#1d97f596','#0a66ce59','#09429825','#12346500'].forEach((c,i)=>halo.addColorStop([0,.08,.29,.62,1][i],c))
 circle(ox,oy,r+130,halo)
 ctx.save()
 circle(ox,oy,r,'#06477e');ctx.clip()
 if(loadedImages.has('sea')){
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
 if(settings.belts){calmBand(1);calmBand(-1)}
 ctx.restore()
}

// Fill visible strips between the two parallels. Clipping each short section at
// the limb keeps the belts continuous while rotating across the date line.
function calmBand(sign){
 const south=sign===1?21:-28,north=south+7
 function band(lo,hi,tint){
  ctx.beginPath()
  let a=project(map.lon-180,lo),b=project(map.lon-180,hi)
  for(let j=1;j<=480;j++){
   const lon=map.lon-180+j*.75,c=project(lon,lo),d=project(lon,hi)
   if(max(a.z,b.z,c.z,d.z)>0){
    const points=[a,b,d,c]
    let prev=c,first=true
    function vertex(x,y){
     if(first)ctx.moveTo(x,y)
     else ctx.lineTo(x,y)
     first=false
    }
    for(const v of points){
     if((prev.z>0)!==(v.z>0)){
      const f=prev.z/(prev.z-v.z)
      vertex(mix(prev.x,v.x,f),mix(prev.y,v.y,f))
     }
     if(v.z>0)vertex(v.x,v.y)
     prev=v
    }
    ctx.closePath()
   }
   a=c;b=d
  }
  ctx.fillStyle=tint;ctx.fill()
 }
 band(south,north,'#04c9bd91')
 for(const lat of [south,north]){
  const delta=lat===north?-.35:.35
  ctx.beginPath();pathLine(lon=>project(lon+map.lon,lat),-180,180,.75)
  ctx.strokeStyle='#003f55c4';ctx.lineWidth=clamp(r*.005,2,6);ctx.stroke()
  ctx.strokeStyle='#83ffe6';ctx.lineWidth=clamp(r*.0019,1,2.1);ctx.stroke()
  if(r>420){
   ctx.beginPath();pathLine(lon=>project(lon+map.lon,lat+delta),-180,180,.75)
   ctx.lineWidth=clamp(r*.001,.6,1.4);ctx.strokeStyle='#91ffe9a6';ctx.stroke()
  }
 }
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
// Offset across a great circle, so the continent keeps its breadth at both poles.
const mesas=[]
function onRidge(deg,offset){
 const a=deg*D,b=offset*D
 return {lon:wrap(58+atan2(sin(b),cos(a)*cos(b))/D),lat:asin(sin(a)*cos(b))/D}
}
for(let i=0,roll=random(1871);i<360;i+=1.95){
 const middle=.57*sin(i*.42)+.41*cos(i*.16)
 const extent=4.5+.6*sin(i*.31)+.62*cos(i*.44)+roll()*.84+2.1*(1-smooth(0,18,abs(i-180)))
 for(const side of (abs(i-180)<19?[-1,-.49,0,.49,1]:[-1,0,1])){
  const next=i+roll()*1.05,off=middle+side*extent+(roll()-.5)*.85
  const w=.112+roll()*.048
  mesas.push({...onRidge(next,off),w,h:w*(.64+.14*roll()),image:45+(roll()>.5?0:1),flip:roll()>.5?-1:1,side})
 }
}
// Coordinates run from the shared summit to the water. Only the eastern
// outlet flows in this order. All four intakes are outside the ±28° belts.
const canals={
 north:[-15.5,32.5],east:[15.5,32.5],
 west:[-15.5,-32.5],south:[15.5,-32.5],
 paradise:[18,0]
}
function canalPoint(key,t){
 const [dx,dy]=canals[key]
 return project(byId.reverse.lon+dx*t,byId.reverse.lat+dy*t,.007*(1-t))
}

// Extend the cliffs under the channels across the Calm Belts. The banks
// taper back into the main spine just before the four mouths reach the sea.
function bankWidth(latitude){
 return 4.8+8.2*smooth(8,28,latitude)*(1-smooth(28,32,latitude))
}
for(let roll=random(2191),lat=13;lat<=29;lat+=1.55){
 const edge=bankWidth(lat)-2.25
 for(const x of [-1,1])for(const y of [-1,1]){
  for(let step=edge;step>5;step-=3.1){
   const point=onRidge(180+y*(lat+roll()*.6),x*(step+roll()*.45))
   const w=.12+roll()*.025
   mesas.push({...point,w,h:w*.64,image:roll()>.5?45:46,flip:roll()>.5?1:-1,side:step===edge?x:0})
  }
 }
}
const canalSegments=[]
function drawCanals(){
 ctx.save()
 ctx.lineCap='round';ctx.lineJoin='round'
 const breadth=clamp(.019*r,4,50)
 for(const key of Object.keys(canals)){
  const point=t=>canalPoint(key,t),start=point(0),end=point(1)
  if(max(start.z,end.z)<-.06)continue
  ctx.beginPath()
  let last
  for(let n=0;n<=64;n++){
   const p=point(n/64)
   if(p.z>0){
    if(last?.z>0){
     ctx.lineTo(p.x,p.y)
     canalSegments.push([last,p])
    }else ctx.moveTo(p.x,p.y)
   }
   last=p
  }
  // Cut a deep blue channel into the cliffs with bright shallow margins.
  for(const [w,c,fade] of [[1.42,'#632923',.86],[1.16,'#abfff4',.9],[.95,'#19becb',.93],[.71,'#0867a5',.95]]){
   const gradient=ctx.createLinearGradient(start.x,start.y,end.x,end.y)
   gradient.addColorStop(0,c);gradient.addColorStop(fade,c);gradient.addColorStop(1,c+'00')
   ctx.strokeStyle=gradient;ctx.lineWidth=breadth*w;ctx.stroke()
  }
  if(r<120)continue
  const out=key==='paradise'
  for(const t of out?[.6,.81]:[.36,.57,.78,.92]){
   const p=point(t),q=point(t+(out?.015:-.015))
   if(p.z<.12)continue
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(atan2(q.y-p.y,q.x-p.x))
   const d=clamp(breadth*.44,2.2,10)
   ctx.beginPath();ctx.moveTo(-d*.54,-d);ctx.lineTo(d*.54,0);ctx.lineTo(-d*.54,d)
   ctx.strokeStyle='#003661b0';ctx.lineWidth=d*.48+1.5;ctx.stroke()
   ctx.strokeStyle='#e1fffa';ctx.lineWidth=d*.48;ctx.stroke()
   ctx.restore()
  }
 }
 ctx.restore()
}
function onCanal(x,y){
 const radius=clamp(r*.012,6,34)
 return canalSegments.some(([a,b])=>{
  const dx=b.x-a.x,dy=b.y-a.y
  const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
  return (x-a.x-dx*t)**2+(y-a.y-dy*t)**2<=radius**2
 })
}
function redLine(){
 canalSegments.length=0
 // Project the underlying plateau at its real width, including near the limb.
 ctx.save()
 ctx.beginPath();ctx.arc(ox,oy,r,0,TAU);ctx.clip()
 ctx.beginPath()
 function edge(a,offset){
  const pt=onRidge(a,offset*bankWidth(abs(a-180)))
  return project(pt.lon,pt.lat)
 }
 let a=edge(0,-1),b=edge(0,1)
 for(let i=1;i<=360;i++){
  const c=edge(i,-1),d=edge(i,1)
  if(min(a.z,b.z,c.z,d.z)>.015){
   ctx.moveTo(a.x,a.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.lineTo(b.x,b.y);ctx.closePath()
  }
  a=c;b=d
 }
 ctx.fillStyle='#963e2a';ctx.fill()
 ctx.restore()
 if(!art[45])return
 const visible=[]
 for(const m of mesas){
  const p=project(m.lon,m.lat,.006)
  if(p.z>-.024&&p.x>-r*.1&&p.x<width+r*.1&&p.y>-r*.09&&p.y<height+r*.09)visible.push({...p,m})
 }
 visible.sort((a,b)=>a.y-b.y)
 for(let {x,y,m,z} of visible)if(m.side&&z>.25)glow(x,y,r*m.w*.69,r*m.w*.44,['#1df7f787','#19cabf24','#05daed00'])
 for(let {x,y,m,z} of visible){
  const w=r*m.w*(.60+.4*smooth(.04,.68,z)),h=r*m.h*(.55+.45*smooth(.03,.52,z))
  ctx.save();ctx.translate(x,y);ctx.scale(m.flip,1)
  ctx.drawImage(art[m.image],-w/2,-h*.55,w,h)
  ctx.restore()
 }
 drawCanals()
}
const curves={arlong:9,garden:6,drum:-3.2,alabasta:5.4,jaya:2.8,skypiea:3.6,'long-ring':-3.4,'water-7':2.7,enies:-6,thriller:3.4,sabaody:6,amazon:-4,impel:-3,marineford:1}
function voyagePoint(a,b,t){
 // Use the same projected channels for the gold route and the currents.
 if(b.id==='reverse'){
  const entry=12/68
  if(t>=entry)return canalPoint(a.zone,(1-t)/(1-entry))
  const [dx,lat]=canals[a.zone],u=t/entry
  return project(a.lon+wrap(b.lon+dx-a.lon)*u,mix(a.lat,b.lat+lat,u)-Math.sign(lat)*.75*sin(PI*u))
 }
 if(a.id==='reverse'){
  const exit=36/68
  if(t<=exit)return canalPoint('paradise',t/exit)
  const u=(t-exit)/(1-exit)
  return project(mix(a.lon+canals.paradise[0],b.lon,u),mix(a.lat,b.lat,smooth(0,1,u)))
 }
 const dx=wrap(b.lon-a.lon),dy=b.lat-a.lat,len=Math.hypot(dx,dy),bend=(curves[a.id]??(len*.14))*sin(PI*t)
 return project(a.lon+dx*t-dy/len*bend,a.lat+dy*t+dx/len*bend)
}
let shipPoint
function voyage(){
 ctx.save();ctx.beginPath()
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i]
  pathLine(t=>{const p=voyagePoint(a,b,t);p.z-=.12;return p},0,1,1/68)
 }
 const dash=clamp(7*worldScale,3,8);ctx.setLineDash([dash,dash]);ctx.lineCap='round'
 ctx.lineWidth=4;ctx.strokeStyle='#3e251669';ctx.stroke()
 ctx.lineWidth=clamp(2.65*worldScale,1.3,2.35);ctx.strokeStyle='#ffd880';ctx.shadowColor='#ffbb3c83';ctx.shadowBlur=5;ctx.stroke()
 ctx.restore()
 shipPoint=voyagePoint(byId.alabasta,byId.jaya,.46)
}
function localFont(serif){
 if(lang===0)return serif?'Cinzel, Georgia, serif':'Inter, sans-serif'
 const face=serif?'Serif':'Sans',locale=lang===1?'TC':'JP'
 return (serif?'Cinzel':'Inter')+', "Noto '+face+' CJK '+locale+'", "Noto '+face+' '+locale+'", '+(serif?'serif':'sans-serif')
}
function seaTitle(str,lon,lat,size,opacity,angle=0){
 let {x,y,z}=project(lon,lat)
 const alpha=smooth(.23,.41,z)*smooth(.33,.61,worldScale)*(1-smooth(1.52,2.4,worldScale))
 if(!alpha||x<0||x>width||y<90||y>height-18)return
 const fontSize=clamp(size*worldScale,small?14:16,size*1.35)
 const gap=fontSize*(lang===0?.34:.5)
 ctx.save();ctx.globalAlpha=opacity*alpha
 ctx.translate(x,y);ctx.rotate(angle)
 ctx.font='700 '+fontSize+'px '+localFont(true);ctx.fillStyle='#cbedfa';ctx.textBaseline='middle'
 ctx.shadowColor='#01223b';ctx.shadowBlur=7;ctx.shadowOffsetY=2
 const title=[...str.toUpperCase()]
 let len=title.reduce((n,l)=>n+ctx.measureText(l).width,0)+gap*(title.length-1)
 const bounds={x:x-len*.5-5,y:y-fontSize*.6,w:len+10,h:fontSize*1.25}
 if(bounds.x<0||bounds.x+bounds.w>width||landmarks.some(p=>intersection(bounds,{x:p.x-p.w/2,y:p.y-p.h*.77,w:p.w,h:p.h+27}))){ctx.restore();return}
 let x0=-len/2
 for(let l of title){
  let s=ctx.measureText(l).width
  ctx.save();ctx.translate(x0+s/2,(x0+s/2)**2/(r*3.3));ctx.rotate((x0+s/2)/(r*1.65));ctx.fillText(l,0,0);ctx.restore();x0+=s+gap
 }
 ctx.restore()
}
function regions(){
 ctx.textAlign='center'
 for(let [t,x,y,s,a,angle] of [['gl',paradiseCenter,13,30,.96],['new',111,16,27,.75],['east',-12,36,30,.79],['south',-22,-39,29,.8],['west',145,-39,29,.78],['north',145,32.6,29,.78]])seaTitle(seas[t][lang],x,y,s,a,angle)
}
function pond(p){
 let {x,y,w,h,z,id}=p,roll=random(821)
 if(id==='marijoa'||id==='reverse')return
 if(hasLand(p.item)){glow(x,y+w*.02,w*.60,w*.21,['#172617b5','#152f3000']);return}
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
 if(z<.065)return null
 let size=item.size*worldScale*(minor?.89:1)*(1-.38*smooth(1,3.75,map.zoom))*(1-.1*smooth(.77,.3,z))
 if(minor&&map.zoom<.58)return null
 if(hasLand(item))size*=.85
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
// Name the seas at their respective canal mouths when facing the crossing.
// The regular regional titles are on the far sides of the four oceans.
let crossingInset=0
function crossingNames(occupied){
 if(r<120||abs(wrap(map.lon-byId.reverse.lon))>27||abs(map.lat)>27)return
 const focus=marked==='reverse'
 const fs=clamp(r*.026,width<900?12:14,19)
 ctx.save()
 ctx.font='700 '+fs+'px '+localFont(true)
 ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.letterSpacing=(lang===0?.095:.17)*fs+'px'
 ctx.lineJoin='round';ctx.lineWidth=3
 ctx.strokeStyle='#032640cd';ctx.fillStyle='#d3f9ff'
 ctx.shadowColor='#001624';ctx.shadowBlur=6
 for(const [key,[dx,lat]] of Object.entries(canals)){
  const end=canalPoint(key,1)
  if(end.z<.18)continue
  const text=seas[key][lang].toUpperCase(),w=ctx.measureText(text).width+10
  const anchor=end.x+Math.sign(dx)*(w/2+fs*.62)
  const toolbar=end.y>height-350&&!(small&&focus)
  const right=width-(toolbar?(small?66:88):5)
  const left=focus&&!small?crossingInset:5
  if(end.x<left||end.x>right)continue
  const x=clamp(anchor,left+w/2,right-w/2)
  const offset=abs(x-anchor)>fs?-fs*1.36:fs*.43
  const y=end.y+(lat?Math.sign(lat)*offset:max(36,fs*2.05))
  if(y<(small?126:92)||y>height-14)continue
  const box={x:x-w/2,y:y-fs*.75,w,h:fs*1.5}
  if(occupied.some(b=>intersection(b,box)))continue
  ctx.strokeText(text,x,y);ctx.fillText(text,x,y)
  occupied.push(box)
 }
 ctx.restore()
}
// Fit type to the projected tangent, with the island names taking priority.
function territoryNames(occupied){
 const blocked=occupied.concat(landmarks.map(p=>({x:p.x-p.w*.5,y:p.y-p.h*.78,w:p.w,h:p.h})))
 const artSize=clamp(worldScale*23,12,25)
 const margin=small?123:89
 const title=(key,at,angle,fs)=>{
  const {x,y,z}=at
  if(z<.145||x<0||x>width||y<margin||y>height-21)return false
  ctx.font='700 '+fs+'px '+localFont(true)
  const letters=[...seas[key][lang].toUpperCase()]
  const sizes=letters.map(l=>ctx.measureText(l).width)
  const gap=fs*(lang===0?(r<390?.135:.22):.35)
  const len=sizes.reduce((a,b)=>a+b)+gap*(letters.length-1)
  const a=abs(cos(angle)),b=abs(sin(angle)),w=a*len+b*fs+15,h=b*len+a*fs+8
  const box={x:x-w*.5,y:y-h*.5,w,h}
  if(box.x<6||box.x+w>width-6||box.y<margin-10||box.y+h>height-12)return false
  if(box.y+h>height-355&&box.x+w>width-(small?66:97))return false
  if(box.y+h>height-90&&box.x<(small?243:290))return false
  if(box.y+h>height-57&&width>1070&&abs(width/2-x)<w/2+160)return false
  if(blocked.some(p=>intersection(box,p)))return false
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle);ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.lineJoin='round';ctx.lineWidth=2.4
  const sea=key==='belt'
  ctx.strokeStyle=sea?'#003d4f94':'#501916a8'
  ctx.shadowBlur=5;ctx.shadowColor=sea?'#003249':'#391320';ctx.shadowOffsetY=1
  ctx.fillStyle=sea?'#e4fff7':'#fff0c4'
  let left=-len*.5
  for(let i=0;i<letters.length;i++){
    const u=left+sizes[i]/2
    ctx.save();ctx.translate(u,sea?-st*u*u/(2*r*.92):0);ctx.rotate(sea?-st*u/(r*.92):0)
    ctx.strokeText(letters[i],0,0);ctx.fillText(letters[i],0,0);ctx.restore()
    left+=sizes[i]+gap
  }
  ctx.restore();blocked.push(box)
  return true
 }
 if(settings.belts&&r>142){
  for(const lat of [24.5,-24.5]){
   // Try neighboring longitudes when a place or the Red Line blocks the middle.
   for(let n=0;n<91;n++){
    const lon=map.lon+(n%2===0?1:-1)*Math.ceil(n/2)
    const nearMountain=abs(wrap(lon-byId.reverse.lon))<90
    const gap=nearMountain?.248+(r<390?50:62)/r:.16+70/r
    if(abs(sin((lon-58)*D)*cos(lat*D))<gap)continue
    const p=project(lon,lat),next=project(lon+.05,lat)
    const angle=atan2(next.y-p.y,next.x-p.x)
    if(abs(angle)>1.1||p.z<.17)continue
    if(title('belt',p,angle,artSize))break
   }
  }
 }
 if(r>280)for(let lon of [58,-122]){
  for(const lat of [-16,19,-33,34,46,-47,57,-58,66,-66]){
    const p=project(lon,lat,.01),q=project(lon,lat+1,.01)
    if(p.z<.31)continue
    let angle=atan2(q.y-p.y,q.x-p.x)
    if(title('red',p,angle,artSize))break
  }
 }
}

function label(p,occupied,images){
 const {x,y,w,h,z,item,id}=p,active=marked===id,over=hovered===id
 const text=item.names[lang],s=clamp(16*pow(worldScale,.29),small?12:13,21)+(over||active?1:0)
 ctx.font='600 '+s+'px '+localFont(false)
 const l=ctx.measureText(text).width,f=clamp(x,l*.5+14,width-l*.5-14)
 let ly=y+.22*h+s*.81+4
 const box={x:f-l*.5-9,y:ly-s*.74,w:l+18,h:s*1.56}
 if(x<0||x>width||y<0||y>height||(!active&&!over&&x>width-(small?61:93)&&ly>height-370))return
 if(!active&&!over&&(z<.26||w<39||occupied.some(q=>intersection(box,q))||images.some(q=>q.id!==id&&intersection(box,q))))return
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
 drawLand()
 redLine()
 if(settings.islets)for(let it of islets){if(terrainKey(it.lon,it.lat))continue;let p=makeIsland(it);if(p)island(p)}
 if(settings.clouds)weather()
 landmarks=locations.map(makeIsland).filter(Boolean).sort((a,b)=>a.y-b.y)
 if(settings.regions)regions()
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
 const v=ctx.createLinearGradient(0,height*.76,0,height)
 v.addColorStop(0,'#01112200');v.addColorStop(1,'#010d209e')
 ctx.fillStyle=v;ctx.fillRect(0,height*.76,width,height*.25)
 const occupied=[]
 if(settings.regions)crossingNames(occupied)
 for(let p of landmarks.slice().sort((a,b)=>b.w-a.w)){
   if(settings.labels||marked===p.id||hovered===p.id)label(p,occupied,images)
 }
 if(settings.regions)territoryNames(occupied)
}

