const $=q=>document.querySelector(q)
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
 save:'<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.7L5 21Z"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a2.8 2.8 0 1 1 4.1 2.55c-.9.5-1.3 1-1.3 2.1m0 3.1h.01" />',
 down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>',check:'<path d="m4 12 5 5L20 6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',
 layers:'<path d="m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 target:'<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="2.6"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>',
 boat:'<path d="M2 20q2 2 5 0 2 2 5 0 2 2 5 0 2 2 5 0M3 15l3 3h11l4-4-9 1ZM11 12V2L3 12Zm3-8v8h6a14 14 0 0 0-6-8Z"/>',
 hand:'<path d="M8 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7a7 7 0 0 1-7 7H13c-3 0-5-1-7-4l-3-5c-1-2 1-3 2-2l3 3Z"/>',
 mouse:'<rect x="5.5" y="1.5" width="13" height="21" rx="6.5"/><path d="M12 6v4"/>',
 share:'<path d="m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3m-4 4-2 2a5 5 0 0 1-7-7l3-3"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/>'
}
function icon(name,s=21,filled=false){return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="'+(name==='boat'?1.5:1.8)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(filled?'currentColor':'none')+'">'+icons[name]+'</svg>'}
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon,({boat:27,up:16,down:16,plus:23,minus:23,layers:24,target:23})[el.dataset.icon])
const langs=['English','繁體中文','日本語']
function read(key,d){try{return JSON.parse(localStorage.getItem('logpose3.'+key))??d}catch{return d}}
function write(key,v){try{localStorage.setItem('logpose3.'+key,JSON.stringify(v))}catch{}}
let lang=read('lang',0),saved=new Set(read('saved',[]).filter(id=>byId[id]))
Object.assign(settings,read('settings',{}))
// Restore land once for existing maps, preserving other saved layer choices.
if(!read('landRestored',false)){
 settings.terrain=true
 write('landRestored',true)
}
const L=(...a)=>a[lang]
const words={
  subtitle:['World Atlas','世界地圖','世界地図'],query:['Search islands, seas, and more…','搜尋島嶼、海域與地點…','島や海域、地名を検索…'],
  bookmarks:['Saved places','已儲存的地點','保存した場所'],brand:['Reset view','重設地圖','初期表示に戻す'],help:['Atlas guide','地圖指南','地図ガイド'],clear:['Clear search','清除搜尋','検索をクリア'],
  language:['Language','語言','言語'],north:['View full globe','查看全球','地球全体を表示'],home:['Recenter map','回到初始位置','初期位置に戻す'],layers:['Map layers','地圖圖層','地図のレイヤー'],
  plus:['Zoom in','放大','拡大'],minus:['Zoom out','縮小','縮小'],route:['Straw Hat Route','草帽一行人航線','麦わらの一味の航路'],labels:['Place names','地名','地名'],terrain:['Landmasses','陸地地形','陸地の地形'],belts:seas.belt,grid:['Map grid','經緯網','緯度・経度'],regions:['Sea names','海域名稱','海域名'],clouds:['Clouds','雲層','雲'],islets:['Small islets','小島','小さな島々'],
  close:['Close','關閉','閉じる'],save:['Save','儲存','保存'],saved:['Saved','已儲存','保存済み'],copy:['Copy link','複製連結','リンクをコピー'],copied:['Link copied','連結已複製','コピーしました'],
  prev:['Previous stop','上一站','前の場所'],next:['Next stop','下一站','次の場所'],none:['No places found. Try another name or sea.','找不到地點，請試試其他名稱或海域。','見つかりません。別の地名や海域名でお試しください。'],
  empty:['Select an island and tap Save to keep it here.','選取島嶼並按下「儲存」，即可在這裡找到它。','島を選んで「保存」を押すと、ここに表示されます。'],
  find:['Explore locations','探索地點','場所を探す'],results:['Search results','搜尋結果','検索結果'],atlas:['Interactive globe','互動式地球儀','3D地球儀'],
  drag:['Drag to rotate','拖曳旋轉','ドラッグで回転'],wheel:['Scroll to zoom','捲動縮放','スクロールで拡大・縮小']
}
const t=k=>words[k][lang],nameOf=p=>p.names[lang],area=p=>(p.island?p.island[lang]+' · ':'')+seas[p.zone][lang],panel=$('#panel'),q=$('#query'),searchMenu=$('#searchMenu')
let mode='',results=[],cursor=-1,flyId=0,notice
const btnClose='<button class="icon" data-action="close">'+icon('close',19)+'</button>'
function labelButton(e,s){e.setAttribute('aria-label',s);e.title=s}
function translate(){
 document.documentElement.lang=['en','zh-Hant','ja'][lang]
 document.title='One Piece '+t('subtitle')
 for(let id of ['brand','language','bookmarks','help','home','north','layers','plus','minus','clear','atlas'])labelButton($('#'+id),t(id))
 $('#subtitle').textContent=t('subtitle').toUpperCase()
 $('#language span').textContent=langs[lang]
 $('#routeButton span').textContent=t('route')
 labelButton($('#routeSwitch'),t('route'))
 q.placeholder=t('query');q.setAttribute('aria-label',t('query'))
 $('#hint').innerHTML='<span>'+icon('hand',17)+t('drag')+'</span><b>·</b><span>'+icon('mouse',17)+t('wheel')+'</span>'
 $('#languageMenu').innerHTML=langs.map((s,i)=>'<button class="choice '+(i===lang?'gold':'')+'" data-lang="'+i+'">'+s+(i===lang?icon('check',18):'')+'</button>').join('')
 updateLayers();renderPanel();redraw()
}
function updateLayers(){
 $('#routeSwitch').setAttribute('aria-checked',settings.route)
 $('#layerMenu').innerHTML='<div class="kicker">'+t('layers')+'</div>'+Object.keys(settings).map(k=>'<button class="choice" role="switch" aria-checked="'+settings[k]+'" data-layer="'+k+'">'+t(k)+'<span class="switch" aria-checked="'+settings[k]+'"></span></button>').join('')
 write('settings',settings);redraw()
}
function toggle(k){settings[k]=!settings[k];updateLayers()}
function dismiss(keep){
 for(let [control,menu] of [['language','languageMenu'],['layers','layerMenu'],['query','searchMenu']]){
  if(menu===keep)continue
  $('#'+menu).hidden=true;$('#'+control).setAttribute('aria-expanded','false')
  $('#'+control).classList.remove('active')
 }
 if(!keep||keep!=='searchMenu'){q.blur();q.value='';queryClear()}
}
function popup(key){
 const el=$('#'+key+'Menu'),open=el.hidden
 dismiss()
 if(open){el.hidden=false;$('#'+(key==='layer'?'layers':key)).classList.add('active');$('#'+(key==='layer'?'layers':key)).setAttribute('aria-expanded','true')}
}
function queryClear(){$('#clear').hidden=!q.value;$('kbd').hidden=!!q.value}
function thumbnail(p,css='thumb'){
 if(!art[p.art])return '<span class="'+css+'"></span>'
 if(css==='thumb'&&!p.preview){
  const c=surface(112,100)
  c.getContext('2d').drawImage(art[p.art],0,0,112,100)
  p.preview=c.toDataURL('image/webp',.86)
 }
 const src=css==='thumb'?p.preview:(p.img??=art[p.art].toDataURL('image/webp',.88))
 return '<img alt="" class="'+css+'" src="'+src+'">'
}
function row(p,idx){
 return '<button class="result" data-id="'+p.id+'">'+(idx==null?'':'<span class="step">'+(idx+1)+'</span>')+thumbnail(p)+'<span>'+nameOf(p)+'<small>'+area(p)+'</small></span></button>'
}
function normalize(s){return s.toLowerCase().normalize('NFKC').replace(/[\s\-・.,’']/g,'')}
const regionViews={
 get belt(){return [homeView.lon,homeView.lat,homeView.zoom]},
 red:[-122,0,1],east:[-39,44,.82],north:[153,47,.83],south:[-46,-46,.8],west:[154,-45,.79]
}
function viewRegion(key){
 const [lon,lat,zoom]=regionViews[key]
 dismiss();closePanel(false);hideHint()
 if(key==='belt'&&!settings.belts)toggle('belts')
 if(key==='red')viewCrossing(false)
 else fly(lon,lat,zoom)
}
function regionButton(key){
 return '<button class="jump" data-region="'+key+'">'+icon('globe',16)+seas[key][lang]+'</button>'
}
function search(){
 dismiss('searchMenu');queryClear()
 const word=normalize(q.value)
 results=locations.map(p=>{
  const names=normalize(p.names.join(' ')),aliases=normalize(p.aliases),region=normalize(seas[p.zone].join(' ')+(['paradise','new'].includes(p.zone)?seas.gl.join(' '):''))
  return {p,score:names.startsWith(word)?4:names.includes(word)?3:aliases.includes(word)?2:region.includes(word)?1:0}
 }).filter(v=>v.score).sort((a,b)=>b.score-a.score).map(v=>v.p)
 cursor=-1
 const zones=Object.keys(regionViews).filter(k=>!word||seas[k].some(n=>normalize(n).includes(word)))
 const links=zones.length?'<div class="quick">'+zones.map(regionButton).join('')+'</div>':''
 const first=zones.find(k=>seas[k].some(name=>normalize(name)===word))
 searchMenu.dataset.first=first||(!results.length&&zones[0])||''
 q.setAttribute('aria-expanded','true')
 searchMenu.innerHTML=links+'<div class="kicker">'+(word?t('results'):t('find'))+' · '+results.length+'</div>'+(results.map(p=>row(p)).join('')||'<p class="empty">'+t('none')+'</p>')
 searchMenu.scrollTop=0;searchMenu.hidden=false
}
q.oninput=search;q.onfocus=search;q.onclick=()=>{if(searchMenu.hidden)search()}
q.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Enter'&&cursor<0&&searchMenu.dataset.first){viewRegion(searchMenu.dataset.first);return}
 if(e.key==='Enter'&&results.length){choose(results[max(0,cursor)]);return}
 if(['ArrowDown','ArrowUp'].includes(e.key)&&results.length){
  e.preventDefault();cursor=(cursor+(e.key==='ArrowDown'?1:cursor<0?0:-1)+results.length)%results.length
  searchMenu.querySelectorAll('.result').forEach((el,i)=>{el.classList.toggle('current',cursor===i);if(cursor===i)el.scrollIntoView({block:'nearest'})})
 }
}
function fly(lon,lat,zoom,shift=0,lift=0){
 stopFly();const from={...map},dx=wrap(lon-map.lon),start=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?0:clamp(abs(dx)*6+420,430,1100)
 function tick(now){
  let f=dur?smooth(0,dur,now-start):1
  map.lon=wrap(from.lon+dx*f);map.lat=mix(from.lat,lat,f)
  map.zoom=max(minZoom,mix(from.zoom,zoom,f)-sin(f*PI)*min(.55,abs(dx)*.007))
  map.shift=mix(from.shift,shift,f);map.lift=mix(from.lift,lift,f)
  draw()
  if(f<1)flyId=requestAnimationFrame(tick);else{flyId=0;syncZoom()}
 }
 flyId=requestAnimationFrame(tick)
}
function stopFly(){cancelAnimationFrame(flyId);flyId=0}
function closePanel(move=true){
 const focused=marked
 mode='';marked=null;renderPanel()
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 if(focused&&move)fly(map.lon,map.lat,map.zoom)
}
// Leave room for the four entrances, the header and the open place card.
function viewCrossing(withPanel){
 const card=withPanel?panel.getBoundingClientRect():null
 const top=small?126:98,bottom=small&&withPanel?(card.top||height*.53)-8:height-92
 crossingInset=withPanel&&!small?card.right+8:0
 const right=small&&withPanel?width:width-(small?66:88)
 const shift=withPanel?(crossingInset+right-width)/2:0
 const radius=min((bottom-top)*.795,(right-crossingInset)*1.15)
 const zoom=clamp(radius/r0,minZoom,.81)
 const center=height*mix(.527,small?.51:.492,smooth(minZoom,1,zoom))
 fly(byId.reverse.lon,0,zoom,shift,center-(top+bottom)/2)
}
function choose(p){
 if(!p)return
 dismiss();mode='detail';marked=p.id;renderPanel()
 history.replaceState(null,'','#'+marked)
 if(p.id==='reverse'){hideHint();viewCrossing(true);return}
 fly(p.lon,p.lat,small?2.05:2.15,small?0:min(197,width*.19),small?height*.15:0)
}
function showList(kind){
 dismiss()
 if(mode===kind){closePanel();return}
 closePanel();mode=kind;renderPanel()
}
function save(p){
 if(saved.has(p.id))saved.delete(p.id);else saved.add(p.id)
 write('saved',[...saved])
 const top=panel.scrollTop;renderPanel();panel.scrollTop=top
}
function renderPanel(){
 panel.className='glass '+mode;panel.hidden=!mode
 document.body.classList.toggle('hasPanel',!!mode)
 $('#bookmarks').classList.toggle('active',mode==='bookmarks')
 $('#routeButton').classList.toggle('gold',mode==='route')
 $('#routeButton i:last-child').innerHTML=icon(mode==='route'?'down':'up',16)
 if(!mode){panel.innerHTML='';redraw();return}
 if(mode!=='detail'){
 const content=mode==='route'?route.map(row).join(''):[...saved].map(id=>'<div class="pinrow">'+row(byId[id])+'<button class="icon gold" aria-label="'+t('saved')+'" data-remove="'+id+'">'+icon('save',18,true)+'</button></div>').join('')
 panel.innerHTML='<div class="panelTop"><h2>'+t(mode)+'</h2>'+btnClose+'</div><div class="list">'+(content||'<p class="empty">'+t('empty')+'</p>')+'</div>'
 }else{
 const p=byId[marked],i=route.indexOf(p),on=saved.has(p.id)
 const zone=(['paradise','new'].includes(p.zone)?seas.gl[lang]+' · ':'')+area(p)
 const ch=p.chapters?'<div class="meta">'+icon('book',17)+L('Manga · Ch. '+p.chapters,'漫畫 · 第 '+p.chapters+' 話','原作 · 第'+p.chapters+'話')+'</div>':''
 panel.innerHTML='<div class="scene">'+thumbnail(p,'hero')+btnClose+'</div><div class="copy"><div class="mobclose">'+btnClose+'</div><div class="kicker">'+zone+'</div><h1>'+nameOf(p)+'</h1><p>'+p.desc[lang]+'</p>'+ch+
 '<div class="actions"><button class="primary" data-action="save">'+icon('save',18,on)+t(on?'saved':'save')+'</button><button data-action="copy">'+icon('share',18)+t('copy')+'</button></div>'+
 (i===-1?'':'<div class="steps"><button data-action="prev" '+(i===0?'disabled':'')+'>'+t('prev')+'</button><button class="gold" data-action="list">'+(i+1)+' / '+route.length+'</button><button data-action="next" '+(i===route.length-1?'disabled':'')+'>'+t('next')+'</button></div>')+'</div>'
 }
 panel.scrollTop=0;panel.querySelectorAll('[data-action="close"]').forEach(el=>labelButton(el,t('close')))
}
function toast(text){clearTimeout(notice);$('#toast').textContent=text;$('#toast').hidden=false;notice=setTimeout(()=>$('#toast').hidden=true,1900)}
async function copyLink(){
 try{await navigator.clipboard.writeText(location.href);toast(t('copied'))}
 catch{const field=document.createElement('input');field.value=location.href;field.readOnly=true;$('.copy').append(field);field.select();if(document.execCommand('copy')){field.remove();toast(t('copied'))}}
}
function guide(){
 dismiss()
 $('#guide').innerHTML='<div class="panelTop"><h2>'+t('help')+'</h2>'+btnClose+'</div><div class="copy">'+[
 L('Drag the globe to rotate it. Scroll or pinch to zoom. Select an island to read its story, save it, or copy a direct link.','拖曳地球儀來旋轉，捲動或用兩指縮放。選取島嶼即可閱讀介紹、儲存地點或複製連結。','ドラッグで回転し、スクロールやピンチで拡大・縮小できます。島を選ぶと解説を読んだり、保存やリンクのコピーができます。'),
 L('The compass shows the whole globe. Use the target to return to the Grand Line. Press / to search in any of the three languages, and Esc to close a panel.','點擊指南針查看全球，點擊定位圖示返回偉大航道。按 / 可使用三種語言搜尋，按 Esc 關閉面板。','コンパスで地球全体を表示し、照準ボタンで偉大なる航路に戻れます。/ キーで3言語の検索を開始し、Esc キーで画面を閉じます。'),
 L('Open the Straw Hat Route to browse major stops in story order, including Luffy’s solo journey. The switch hides the gold trail. Saves and settings stay in this browser.','開啟草帽一行人航線，依劇情順序瀏覽主要停靠點，包含魯夫的個人旅程。使用開關隱藏金色航線。儲存的地點與設定保留在此瀏覽器。','麦わらの一味の航路を開くと、ルフィの単独行動を含む主な寄港地を物語順にたどれます。スイッチで金色の航路を非表示にできます。保存先はこのブラウザです。'),
 L('Unofficial fan atlas. Island artwork, positions, sizes and sailing paths are illustrative. Chapter numbers refer to the manga. Later locations may contain spoilers.','非官方粉絲地圖。島嶼插圖、位置、大小與航線僅供示意。話數依原作漫畫標示，後期地點可能涉及劇透。','非公式のファン地図です。島の絵・位置・大きさ・航路はイメージです。話数は原作漫画に基づきます。後半の地名にはネタバレが含まれます。')
 ].map(s=>'<p>'+s+'</p>').join('')+'</div>'
 labelButton($('#guide button'),t('close'));$('#guide').showModal()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.region){viewRegion(d.region);return}
 if(d.lang!=null){lang=Number(d.lang);write('lang',lang);dismiss();translate();return}
 if(d.layer){toggle(d.layer);return}
 if(d.id){choose(byId[d.id]);return}
 if(d.remove){save(byId[d.remove]);return}
 switch(d.action||b.id){
 case 'clear':q.value='';q.focus();search();break
 case 'language':popup('language');break
 case 'layers':popup('layer');break
 case 'home':case 'brand':reset();break
 case 'north':dismiss();closePanel(false);fly(map.lon,0,minZoom);break
 case 'help':guide();break
 case 'bookmarks':showList('bookmarks');break
 case 'routeSwitch':toggle('route');break
 case 'list':case 'routeButton':showList('route');break
 case 'plus':case 'minus':zoomBy(b.id==='plus'?1.32:1/1.32);break
 case 'prev':case 'next':choose(route[route.indexOf(byId[marked])+(d.action==='next'?1:-1)]);break
 case 'copy':copyLink();break
 case 'save':save(byId[marked]);break
 case 'close':if($('#guide').open)$('#guide').close();else closePanel();break
 }
})

function reset(){dismiss();closePanel(false);fly(homeView.lon,homeView.lat,homeView.zoom)}
function syncZoom(){$('#plus').disabled=map.zoom>=4;$('#minus').disabled=map.zoom<=minZoom+.0001}
function snap(){map.lat=clamp(map.lat,-88+asin((oy-(height*mix(.527,small?.51:.492,smooth(minZoom,1,map.zoom))-map.lift))/r)/D,88);map.lon=wrap(map.lon)}
function zoomBy(f,x,y){
 stopFly();camera()
 let focus=x!=null&&Math.hypot(x-ox,y-oy)<r*.98
 const before=focus?unproject(x,y):null
 map.zoom=clamp(map.zoom*f,minZoom,4);camera()
 if(focus&&Math.hypot(x-ox,y-oy)<r*.99){
  const after=unproject(x,y)
  map.lon+=wrap(before.lon-after.lon);map.lat+=before.lat-after.lat
 }
 snap();syncZoom();redraw();hideHint()
}
function hideHint(){$('#hint').style.opacity='0'}
const pointers=new Map()
let origin,distance
function targetAt(x,y){return hit.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)?.id||(onCanal(x,y)?'reverse':landAt(x,y))}
function pinch(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function updateHover(id){if(id!==hovered){hovered=id;canvas.style.cursor=id?'pointer':'grab';redraw()}}
canvas.onpointerdown=e=>{
 if(e.button!==0)return
 const x=e.clientX,y=e.clientY
 const open=document.querySelector('.floating:not([hidden])')
 dismiss();stopFly();canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x,y});origin={x,y,moved:!!open||pointers.size>1}
 if(pointers.size===2)distance=pinch()
}
canvas.onpointermove=e=>{
 const x=e.clientX,y=e.clientY,last=pointers.get(e.pointerId)
 if(!last){if(e.pointerType==='mouse')updateHover(targetAt(x,y));return}
 pointers.set(e.pointerId,{x,y})
 if(pointers.size===2){
   const d=pinch(),[a,b]=pointers.values()
   if(d>3&&distance>3)zoomBy(d/distance,(a.x+b.x)/2,(a.y+b.y)/2)
   distance=d;return
 }
 if(!origin.moved&&Math.hypot(origin.x-x,origin.y-y)<4)return
 origin.moved=true;updateHover('');hideHint()
 const v=1/(r*D)
 map.lon-=(x-last.x)*v/max(.42,cos(map.lat*D))
 map.lat+=(y-last.y)*v/max(.6,ct)
 snap();redraw()
}
canvas.onpointerleave=()=>updateHover('')
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(!origin||origin.moved)return
 const id=targetAt(e.clientX,e.clientY)
 if(id){updateHover('');choose(byId[id])}else if(mode)closePanel()
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{
 e.preventDefault()
 zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?14:1)*.00165,-.48,.48)),e.clientX,e.clientY)
}
canvas.ondblclick=e=>{if(!targetAt(e.clientX,e.clientY))zoomBy(1.55,e.clientX,e.clientY)}
document.addEventListener('pointerdown',e=>{
 if(e.target===canvas)return
 if(!e.target.closest('#searchArea, #language, #languageMenu, #layers, #layerMenu'))dismiss()
})
document.addEventListener('keydown',e=>{
 if($('#guide').open||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Escape'){if(document.querySelector('.floating:not([hidden])'))dismiss();else closePanel();return}
 if(e.target===q)return
 if(e.key==='/'){e.preventDefault();q.focus()}
 if(e.key==='+'||e.key==='=')zoomBy(1.25)
 if(e.key==='-')zoomBy(.8)
 if(e.key==='Home')reset()
 if(e.key.startsWith('Arrow')){
   e.preventDefault();stopFly()
   const d=5/map.zoom
   map.lon+=e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0
   map.lat+=e.key==='ArrowUp'?d:e.key==='ArrowDown'?-d:0
   snap();redraw()
 }
})
window.onresize=()=>{resize();syncZoom();if(marked)choose(byId[marked])}
window.onhashchange=()=>{const p=byId[location.hash.slice(1)];if(p?.names)choose(p);else closePanel()}
translate();resize();syncZoom()
Promise.all(ready).then(()=>{redraw();if(location.hash&&Object.hasOwn(byId,location.hash.slice(1)))window.onhashchange();else renderPanel()})
document.fonts.load('600 16px Inter').then(redraw)
document.fonts.load('700 20px Cinzel').then(redraw)

