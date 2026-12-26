
'use strict';
const $=id=>document.getElementById(id);
const strings={
 possibleQr:'Возможный QR-код|Possible QR code',
 possibleSign:'Возможная табличка|Possible street sign',ocrSign:'Адрес (OCR)|Address (OCR)',
 local:'Обработка на устройстве|On-device processing',title:'Скройте личные данные на фото|Hide personal details in photos',sub:'Проверьте снимок перед публикацией. Найдите чувствительные данные, скройте их и удалите метаданные.|Review your photo before sharing. Find and hide sensitive details, then remove metadata.',
 drop:'Перетащите фотографию сюда|Drop a photo here',formats:'JPG, PNG или WebP · до 25 МБ и 24 Мп|JPG, PNG or WebP · up to 25 MB and 24 MP',choose:'Выбрать фото|Choose photo',
 f1:'Объекты и лица|Objects and faces',p1:'Номера машин, карты, документы, адресные таблички и лица.|Plates, cards, documents, street signs and faces.',
 barcode:'Штрихкод|Barcode',f2:'Текст и коды|Text and codes',p2:'Телефоны, почта, QR-коды и штрихкоды.|Phone numbers, email, QR codes and barcodes.',
 f3:'Геолокация и EXIF|Location and EXIF',p3:'Координаты, дата съёмки и сведения об устройстве.|Coordinates, capture date and camera information.',
 offline:'Фотографии остаются на вашем устройстве|Photos stay on your device',working:'Анализ фотографии|Analyzing photo',yolo:'YOLO · поиск объектов|YOLO · scanning objects',face:'Лицо|Face',qr:'QR-код|QR code',ocr:'Распознавание текста|Text recognition',meta:'Метаданные|Metadata',
 plate:'Автономер|License plate',card:'Банковская карта|Bank card',document:'Документ|Document',address:'Адресная табличка|Street sign',email:'Электронная почта|Email',phone:'Телефон|Phone',text:'Текст|Text',custom:'Вручную|Manual',
 replace:'Другое фото|New photo',save:'Скачать PNG|Download PNG',original:'Оригинал|Original',after:'Результат|Result',compare:'Сравнить|Compare',manual:'Выделить область|Draw region',outline:'Рамки|Boxes',report:'Отчёт о конфиденциальности|Privacy report',exif:'Данные оригинала|Original metadata',areas:'Области|Regions',read:'Распознанный текст|Detected text',clean:'При скачивании EXIF и GPS удаляются автоматически.|EXIF and GPS are removed automatically on download.',
 how:'Как пользоваться|How it works',instructions:'Загрузите фото. Включённые области скрываются в результате. Нажмите на рамку или название для выбора. Чтобы закрыть пропущенную деталь, нажмите «Выделить область» и проведите по снимку. В режиме сравнения слева виден оригинал, справа — результат.|Load a photo. Enabled regions are masked in the result. Select a box or its name to inspect it. Use Draw region and drag to mask missed details. Compare shows the original on the left and the result on the right.',
 limits:'Проверьте результат вручную. Модель может ошибаться, особенно на мелких объектах. Для карт и документов используйте заливку. Экспорт создаёт новый PNG без исходных метаданных. Оригинал не изменится.|Review the result yourself. The model may miss small objects. Use solid fill for cards and documents. Export creates a new PNG without source metadata. Your original stays unchanged.',
 gpuHelp:'Нажмите CPU или GPU вверху, чтобы изменить режим для следующего снимка. GPU использует WebGPU при наличии поддержки и может перейти на CPU. Для работы без сети все модели включены в комплект.|Click CPU or GPU to switch processing for the next image. GPU uses WebGPU when available and can fall back to CPU. All models are included for offline use.',
 theme:'Сменить тему|Toggle theme',help:'Справка|Help',close:'Закрыть фото|Close photo',gpu:'Сменить процессор для следующего снимка|Switch device for next photo',
 blur:'Размытие|Blur',pixel:'Пикселизация|Pixelate',solid:'Сплошная заливка|Solid fill',remove:'Удалить область|Delete region',none:'Нет обнаружений. Проверьте фото вручную.|No detections. Review manually.',all:'Выбрать все|Select all',clear:'Снять все|Clear all',draw:'Проведите по фото, чтобы создать маску|Drag on the image to create a mask',cancel:'Отмена|Cancel',
 objects:'Найдено|Detected',duration:'Время|Time',seconds:' с| s',yes:'Есть|Present',no:'Нет|None',unknown:'Неизвестно|Unknown',risk:'Обнаружены GPS-координаты в оригинале.|The original contains GPS coordinates.',verify:'Проверьте весь кадр вручную. Возможны пропуски.|Review the entire photo. Detections can be missed.',visible:'Отключено масок|Disabled masks',weak:'Размытие и пикселизация могут оставить детали различимыми. Для важных данных выберите заливку.|Blur and pixelation may leave details visible. Use solid fill for sensitive information.',failed:'Проверка не выполнена|Check failed',bad:'Не удалось открыть фото. Выберите исправный JPG, PNG или WebP до 25 МБ, 24 Мп и 8192 пикселей по стороне.|Cannot open this file. Choose a valid JPG, PNG or WebP up to 25 MB, 24 MP and 8192 pixels per side.',exportError:'Не удалось создать PNG. Попробуйте снимок меньшего размера.|PNG export failed. Try a smaller image.',change:'Добавить маску|Add mask',left:'Оригинал слева|Original on left',confirm:'Некоторые области отключены или проверены не все модули. Скачать результат?|Some masks are disabled or checks failed. Download anyway?',noText:'Нет распознанных строк|No recognized lines',privacy:'Маски|Masks'
};
let lang=settings.getItem('lang')||'ru',light=settings.getItem('light')==='yes',gpu=settings.getItem('gpu')==='yes';
const T=k=>(strings[k]||k).split('|')[lang==='ru'?0:1]||k;
const paths={upload:'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',down:'M12 3v13m-6-6 6 6 6-6M4 16v5h16v-5',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',text:'M3 8V4h18v4M12 4v16m-4 0h8',scan:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M3 12h18',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',plus:'M4 12h16M12 4v16',x:'M5 5l14 14m0-14L5 19',report:'M5 3h14v18H5ZM9 8h6m-6 4h6m-6 4h3'};
function icon(el,key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');
  svg.innerHTML='<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="'+paths[key]+'"/>';el.prepend(svg)
}
let im=null,report=null,regions=[],chosen=-1,mode='after',drawing=false,drag=null,working=false;
function labels(){
  document.documentElement.lang=lang;document.documentElement.classList.toggle('light',light);
  $('theme').dataset.i=light?'moon':'sun';
  for(const el of document.querySelectorAll('[data-t],[data-i]')){
    el.textContent=el.dataset.t?T(el.dataset.t):'';if(el.dataset.i)icon(el,el.dataset.i)
  }
  for(const id of ['theme','help','close','gpu','dismiss','split'])$(id).setAttribute('aria-label',$(id).title=T(id==='dismiss'?'cancel':id==='split'?'compare':id));
  $('language').textContent=lang==='ru'?'EN':'RU';$('gpu').textContent=gpu?'GPU':'CPU';
  if(report)refresh();
}
$('theme').onclick=()=>{light=!light;settings.setItem('light',light?'yes':'no');labels()};
$('language').onclick=()=>{lang=lang==='ru'?'en':'ru';settings.setItem('lang',lang);labels()};
$('gpu').onclick=async()=>{if(working)return;gpu=!gpu;settings.setItem('gpu',gpu?'yes':'no');const old=nets['PrivacyLens_v2.onnx'];delete nets['PrivacyLens_v2.onnx'];if(old)await old.release().catch(()=>{});labels()};
$('help').onclick=()=>$('modal').showModal();$('dismiss').onclick=()=>$('modal').close();
function screen(name){for(const id of ['home','busy','editor'])$(id).hidden=id!==name}
function error(key){$('error').hidden=!key;$('error').textContent=key?T(key):''}
function reset(){
  im?.close();im=null;ocrWorker?.terminate();ocrWorker=null;report=null;regions=[];chosen=-1;drag=null;drawing=false;mode='after';
  $('view').width=1;$('view').height=1;$('split').value=50;$('outline').checked=true;
  for(const id of ['marks','list','name','details','lines','warnings','stats','size','step'])$(id).replaceChildren();
  $('ocr').open=$('exif').open=false;error();screen('home');
}
function region(b){return {...b,kind:b.kind==='qr'&&!b.decoded?'possibleQr':b.kind,on:true,effect:b.kind==='face'?'blur':'solid'}}
async function loadPhoto(f){
  if(working||!f)return;
  working=true;error();let next;
  try{
    if(f.size>25000000||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error();
    next=await createImageBitmap(f,{imageOrientation:'from-image'});
    if(next.width*next.height>24000000||Math.max(next.width,next.height)>8192)throw Error();
    reset();im=next;screen('busy');$('name').textContent=f.name;
    report=await analyze(im,f,k=>$('step').textContent=T(k));
    regions=report.boxes.map(region);chosen=regions.length?0:-1;
    $('size').textContent=im.width+' × '+im.height+' px   ·   PrivacyLens v2 · YOLO11n   ·   '+report.device;
    screen('editor');refresh()
  }catch(e){if(next===im)reset();else next?.close();error('bad');console.warn(e.message)}
  finally{working=false}
}
$('close').onclick=reset;$('choose').onclick=$('replace').onclick=()=>$('file').click();
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';loadPhoto(f)};
window.ondragover=e=>{e.preventDefault();$('drop').classList.add('drag')};
window.ondragleave=()=>$('drop').classList.remove('drag');
window.ondrop=e=>{e.preventDefault();$('drop').classList.remove('drag');loadPhoto(e.dataTransfer.files[0])};
window.onpaste=e=>{if(e.clipboardData.files[0])loadPhoto(e.clipboardData.files[0])};
function bounds(r,W,H){
  const margin=r.kind==='custom'?0:r.kind==='face'?.16:.065;
  const x=Math.max(0,Math.floor((r.x-r.w*margin)*W)),y=Math.max(0,Math.floor((r.y-r.h*margin)*H));
  return [x,y,Math.min(W,Math.ceil((r.x+r.w*(1+margin))*W))-x,Math.min(H,Math.ceil((r.y+r.h*(1+margin))*H))-y];
}
function paint(c,preview){
  const W=c.width,H=c.height,ctx=c.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.drawImage(im,0,0,W,H);
  if(preview&&mode==='original')return;
  ctx.save();
  if(preview&&mode==='compare'){let split=W*$('split').value/100;ctx.beginPath();ctx.rect(split,0,W,H);ctx.clip()}
  for(const r of regions.filter(r=>r.on).sort((a,b)=>(a.effect==='solid')-(b.effect==='solid'))){
    const [x,y,w,h]=bounds(r,W,H);if(!w||!h)continue;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if(r.effect==='solid'){ctx.fillStyle='#080b12';ctx.fillRect(x,y,w,h)}
    else{
      const k=Math.max(4,Math.max(w,h)/(r.effect==='blur'?18:10)),tiny=canvas(Math.max(1,Math.round(w/k)),Math.max(1,Math.round(h/k)));
      const tc=tiny.getContext('2d');tc.drawImage(c,x,y,w,h,0,0,tiny.width,tiny.height);
      ctx.imageSmoothingEnabled=r.effect==='blur';ctx.drawImage(tiny,0,0,tiny.width,tiny.height,x,y,w,h);
      if(r.effect==='blur'&&'filter' in ctx){
        ctx.filter='blur('+Math.max(2,Math.round(k*.9))+'px)';ctx.drawImage(tiny,x-k,y-k,w+2*k,h+2*k)
      }
    }
    ctx.restore()
  }
  ctx.restore();
  if(preview&&mode==='compare'){ctx.fillStyle='white';ctx.fillRect(W*$('split').value/100,0,Math.max(2,W/550),H)}
}
function exportBlob(){const out=canvas(im.width,im.height);paint(out,false);return new Promise((ok,no)=>out.toBlob(b=>b?ok(b):no(Error()),'image/png'))}
$('save').onclick=async()=>{
  if((regions.some(r=>!r.on)||report.errors.length)&&!confirm(T('confirm')))return;
  try{const b=await exportBlob(),link=document.createElement('a');link.download='PrivacyLens.png';link.href=URL.createObjectURL(b);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
  catch{error('exportError')}
};

function el(parent,tag,text,cls){
 const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;
}
function draw(){
 if(!im||!report)return;
 const compare=mode==='compare',c=$('view'),max=Math.min(1,1800/Math.max(im.width,im.height));
 const width=Math.min($('stage').clientWidth-28,Math.max(300,innerHeight*.63)*im.width/im.height);
 $('frame').style.width=Math.max(1,width)+'px';
 c.width=Math.max(1,Math.round(im.width*max));c.height=Math.max(1,Math.round(im.height*max));
 paint(c,true);
 for(const id of ['compare','after','original'])$(id).classList.toggle('on',id===mode);
 $('manual').classList.toggle('on',drawing);$('manual').textContent=T(drawing?'cancel':'manual');icon($('manual'),drawing?'x':'plus');
 $('split').hidden=$('divider').hidden=!compare;$('divider').style.left=$('split').value+'%';
 $('outline').parentElement.hidden=compare;
 $('hint').textContent=drawing?T('draw'):compare?T('left')+' '+$('split').value+'%':T('privacy')+' '+regions.filter(r=>r.on).length+' / '+regions.length;
 const marks=$('marks');marks.replaceChildren();marks.className=compare?'sliding':drawing?'drawing':'';
 if(!compare&&$('outline').checked&&!drawing)regions.forEach((r,i)=>{
   const box=el(marks,'button',null,'box'+(r.on?'':' off')+(chosen===i?' active':''));
   box.title=(i+1)+' · '+T(r.kind);box.setAttribute('aria-label',box.title);place(box,r);el(box,'span',i+1);
   box.onclick=()=>{chosen=i;refresh();$('list').children[i].scrollIntoView({block:'nearest'})};
 });
}
function place(box,r){Object.assign(box.style,{left:100*r.x+'%',top:100*r.y+'%',width:100*r.w+'%',height:100*r.h+'%'})}
window.onresize=draw;
for(const m of ['original','after','compare'])$(m).onclick=()=>{drawing=false;mode=m;draw()};
$('outline').onchange=draw;$('split').oninput=draw;
$('manual').onclick=()=>{drawing=!drawing;mode='after';draw()};
const surface=$('marks');
function point(e){
 const b=surface.getBoundingClientRect(),clamp=x=>Math.max(0,Math.min(x,1));
 return {x:clamp((e.clientX-b.left)/b.width),y:clamp((e.clientY-b.top)/b.height)};
}
surface.onpointerdown=e=>{
 if(!(drawing||mode==='compare')||!e.isPrimary||e.button!==0)return;
 surface.setPointerCapture(e.pointerId);drag=point(e);
 if(drawing){drag.el=el(surface,'div',null,'box');place(drag.el,{...drag,w:0,h:0})}
 else surface.onpointermove(e);
};
surface.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 const p=point(e);
 if(mode==='compare'){$('split').value=p.x*100;draw();return}
 drag.region={kind:'custom',x:Math.min(drag.x,p.x),y:Math.min(drag.y,p.y),w:Math.abs(drag.x-p.x),h:Math.abs(drag.y-p.y)};
 place(drag.el,drag.region)
};
surface.onpointerup=e=>{
 if(!drag||!e.isPrimary)return;
 surface.onpointermove(e);
 const r=drag.region;drag=null;
 if(r&&r.w*im.width>=2&&r.h*im.height>=2){regions.push(region(r));chosen=regions.length-1;drawing=false;$('outline').checked=true;refresh()}
 else draw();
};
surface.onpointercancel=()=>{drag=null;draw()};
window.onkeydown=e=>{if(e.key==='Escape'&&drawing){drag=null;drawing=false;draw()}};
$('all').onclick=()=>{const enable=regions.some(b=>!b.on);for(const r of regions)r.on=enable;refresh()};
function refresh(){
 draw();const list=$('list');list.replaceChildren();
 $('all').hidden=!regions.length;$('all').textContent=T(regions.every(r=>r.on)?'clear':'all');
 if(!regions.length)el(list,'p',T('none'));
 regions.forEach((r,i)=>{
  const area=el(list,'div',null,'area'+(chosen===i?' active':'')),row=el(area,'div',null,'row');
  const check=el(row,'input');check.type='checkbox';check.checked=r.on;check.setAttribute('aria-label',T(r.kind)+' '+(i+1));check.onchange=()=>{r.on=check.checked;chosen=i;refresh()};
  const label=el(row,'button',(i+1)+'. '+T(r.kind));label.onclick=()=>{chosen=i;mode='original';$('outline').checked=true;drawing=false;refresh();$('stage').scrollIntoView({block:'nearest'})};
  if(r.score!=null)el(row,'small',Math.round(r.score*100)+'%');
  if(r.kind==='custom'||r.added){const del=el(row,'button','×','flat');del.title=T('remove');del.onclick=()=>{regions.splice(i,1);chosen=-1;refresh()} }
  const style=el(area,'select');style.setAttribute('aria-label',T('privacy')+' '+(i+1));
  for(const s of ['solid','pixel','blur'])el(style,'option',T(s)).value=s;
  style.value=r.effect;style.disabled=!r.on;style.onchange=()=>{r.effect=style.value;chosen=i;mode='after';drawing=false;refresh()};
 });
 const {metadata:m,boxes,errors,texts,time}=report,gps=m.gps;
 $('stats').replaceChildren();const uncertain=errors.includes('meta');
 for(const [k,v] of [[T('objects'),boxes.length],['GPS',uncertain||(!gps&&m.unreadXmp)?'-':T(gps?'yes':'no')],[T('meta'),uncertain?'-':m.count],[T('duration'),time.toFixed(2)+T('seconds')]]){
   const item=el($('stats'),'p',k);el(item,'strong',v)
 }
 const warning=$('warnings');warning.replaceChildren();
 if(boxes.some(b=>b.kind==='qr'&&!b.decoded))el(warning,'div',lang==='ru'?'Сканер не прочитал возможный QR-код. Проверьте маску вручную.':'A possible QR code could not be decoded. Check the mask.');
 if(m.unreadXmp)el(warning,'div',lang==='ru'?'Найден блок XMP. Координаты внутри него не проверены.':'XMP found. Location inside XMP was not checked.');
 if(boxes.some(z=>z.kind==='possibleSign'))el(warning,'div',lang==='ru'?'Проверьте границы таблички. Область найдена по цвету, форме и контрасту текста.':'Check sign boundaries. Suggested by color, shape and text contrast.');
 const kinds=[...new Set(boxes.map(r=>T(r.kind)))];if(kinds.length)el(warning,'p',kinds.join(' · '));
 if(errors.length)el(warning,'div',T('failed')+' — '+errors.map(T).join(', '));
 if(gps)el(warning,'div',T('risk'));if(boxes.some(b=>b.score!=null&&b.score<.55))el(warning,'div',lang==='ru'?'Есть области с низкой уверенностью. Проверьте их границы.':'Low-confidence regions found. Check their boundaries.');
 if(regions.some(r=>!r.on))el(warning,'div',T('visible')+' · '+regions.filter(r=>!r.on).length);
 if(regions.some(r=>r.on&&r.effect!=='solid'))el(warning,'div',T('weak'));
 el(warning,'p',T('verify'));
 $('exif').hidden=!m.count;$('details').textContent=(gps?'GPS '+gps.join(', ')+'\n':'')+m.info.map(([k,v])=>k+'   '+v).join('\n');
 $('lines').replaceChildren();if(!texts.length)el($('lines'),'p',T('noText'));
 for(const b of texts){
  const button=el($('lines'),'button',b.text);button.title=T('change');
  el(button,'span','+');button.onclick=()=>{
    let i=regions.findIndex(r=>r.text===b.text&&r.x===b.x&&r.y===b.y);
    if(i===-1){regions.push({...region(b),added:true});i=regions.length-1}
    regions[i].on=true;chosen=i;mode='after';refresh()
  }
 }
}
labels();



// Orthographic pixel globe. Land polygons in longitude / latitude.
(()=>{
const c=document.getElementById('earth'),ctx=c.getContext('2d'),map=document.createElement('canvas');
map.width=720;map.height=360;
const g=map.getContext('2d');
for(const land of [
[-17,15,-9,29,-5,36,11,37,12,32,23,33,33,31,43,12,52,11,42,-2,40,-14,34,-23,27,-34,18,-35,12,-18,9,3,-5,5,-15,11],
[-9,36,-10,44,-2,44,-5,48,9,55,12,58,24,55,30,61,24,65,41,68,64,69,75,73,100,77,145,72,177,65,145,45,120,26,105,6,93,22,78,7,67,24,55,26,57,20,44,13,35,32,27,37,41,42,33,46,22,39,20,35,13,45,14,38,7,44,2,43,-1,37],
[5,58,12,65,23,71,31,70,25,64,17,56,12,57],[-6,50,-7,57,-4,59,2,52],[-11,51,-10,55,-6,55,-6,52],
[-74,78,-55,82,-23,83,-12,75,-23,67,-44,59,-53,67],[-24,64,-20,67,-13,66,-15,63],
[-169,65,-147,71,-105,73,-80,80,-61,71,-77,60,-53,49,-73,41,-81,25,-95,29,-87,15,-77,9,-91,14,-113,23,-125,45,-150,60],
[-81,9,-65,11,-49,1,-35,-6,-48,-27,-69,-55,-76,-11], [44,-25,49,-14,51,-18,47,-25]
]){
 g.beginPath();for(let i=0;i<land.length;i+=2)g.lineTo(360+2*land[i],180-2*land[i+1]);g.fill()
}
for(const land of [[111,-22,115,-35,129,-31,143,-39,153,-27,146,-17,142,-10,137,-18,130,-12],[130,31,142,46,145,43,135,32],[96,5,106,-6,118,-9,115,-6],[109,6,118,7,116,-4,110,-3],[166,-46,177,-37,175,-42]]){
 g.beginPath();for(let i=0;i<land.length;i+=2)g.lineTo(360+2*land[i],180-2*land[i+1]);g.fill()
}
const mask=g.getImageData(0,0,720,360).data;
const {sin,cos,sqrt,asin,atan2,floor}=Math;
const hash=(x,y)=>{let n=sin(x*21.37+y*74.41)*43758;return n-floor(n)};
function noise(x,y){
 const a=floor(x),b=floor(y),u=x-a,v=y-b;
 return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v
}
const seas=['#131937','#16355a','#18547a','#24729a','#328eac','#52b2c3','#8ed8cc'],fields=['#17372f','#245238','#357044','#528f42','#7cb853','#a4d972','#daeda1'],clouds=['#28435b','#426876','#6b9398','#9abcb3','#d0dfc8','#f4f2d8','#fff5dc'];
const world=[],sky=new Uint8Array(720*360),colors=[...seas,...fields,...clouds,'#ffefd0','#dcebb3'];
const palette=colors.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)));
const frame=ctx.createImageData(142,142);
for(let y=0;y<360;y+=2)for(let x=0;x<720;x+=2){
 const u=x/2,v=y/2+sin(x/19+y/30)*4+sin(y/10+x/32)*2;
 const value=noise(u/12,v/4)*.52+noise(u/4,v/2)*.28+noise(u/21,y/19)*.14+hash(u,y)*.06;
 sky[y*720+x]=sky[y*720+x+1]=sky[y*720+720+x]=sky[y*720+721+x]=value>.657?1:0
}
for(let y=0;y<142;y++)for(let x=0;x<142;x++){
 const a=(x-70.5)/70,b=(70.5-y)/70,r=a*a+b*b;if(r>1)continue;
 const z=sqrt(1-r),d=.36,l=atan2(a,z*cos(d)-b*sin(d))*57.3-8,t=asin(b*cos(d)+z*sin(d))*57.3;
 const lon=l+(noise(x/3,y/3)-.5)*5,lat=t+(hash(x,y)-.5)*2;
 const n=noise(x/9,y/8)*.55+noise(x/4,y/3)*.35+hash(x,y)*.1;
 const light=.64*a+.56*b+.39*z;
 const j=Math.max(0,Math.min(6,floor(1.95+light*3.1+(n-.5)*4)));
 world.push({i:(y*142+x)*4,u:floor(1080+2*lon)%720,v:720*Math.min(359,Math.max(0,floor(180-2*lat))),j,ice:t>73,rim:r>.957&&light>.16?21:r>.92&&light>.34?22:0})
}
function render(ms){
 const dx=floor(ms/80),air=floor(ms/62),d=frame.data;
 for(const p of world){
  const land=mask[4*(p.v+(p.u+dx)%720)+3]>100;
  const cloud=p.ice||sky[p.v+(p.u+air)%720];
  const rgb=palette[p.rim||(cloud?14+Math.min(6,p.j+1):p.j+(land?7:0))];
  d[p.i]=rgb[0];d[p.i+1]=rgb[1];d[p.i+2]=rgb[2];d[p.i+3]=255
 }
 ctx.putImageData(frame,0,0)
}
const home=$('home'),pause=$('motion'),media=matchMedia('(prefers-reduced-motion: reduce)');
let stopped=settings.getItem('paused')==='yes'||media.matches,elapsed=0,last=0,raf=0;
function tick(now){
 if(now-last>=62){elapsed+=Math.min(125,now-last);last=now;render(elapsed)}
 raf=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(raf);
 document.documentElement.classList.toggle('still',stopped);
 pause.textContent=stopped?'▶':'Ⅱ';
 pause.title=lang==='ru'?(stopped?'Включить анимацию':'Остановить анимацию'):(stopped?'Play animations':'Pause animations');
 pause.setAttribute('aria-label',pause.title);
 if(!stopped&&!document.hidden&&!home.hidden){last=performance.now();raf=requestAnimationFrame(tick)}
}
pause.onclick=()=>{stopped=!stopped;settings.setItem('paused',stopped?'yes':'no');sync()};
media.onchange=e=>{stopped=e.matches;sync()};
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
render(0);sync();
document.querySelector('.orbit').addEventListener('pointerdown',e=>{
 if(stopped)return;
 const root=e.currentTarget,rect=root.getBoundingClientRect();
 for(let i=0;i<16;i++){
  const dot=document.createElement('i'),angle=i*Math.PI/8,r=35+(i%3)*15;
  dot.className='spark';dot.style.left=(e.clientX-rect.left)+'px';dot.style.top=(e.clientY-rect.top)+'px';
  dot.style.setProperty('--dx',Math.round(cos(angle)*r)+'px');dot.style.setProperty('--dy',Math.round(sin(angle)*r)+'px');
  root.append(dot);setTimeout(()=>dot.remove(),660)
 }
});
})();
