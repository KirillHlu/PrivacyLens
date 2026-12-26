'use strict';
const assets = window.PL_FILES || {};
const settings = {
  getItem(key){try{return localStorage.getItem('pl:'+key)}catch{return null}},
  setItem(key,value){try{localStorage.setItem('pl:'+key,value)}catch{}}
};
function bytes(name) {
  const b=atob(assets[name]), a=new Uint8Array(b.length);
  for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
  return a;
}
const fileURL=(name,type='text/javascript')=>assets[name]?URL.createObjectURL(new Blob([bytes(name)],{type})):new URL('assets/'+name,location.href).href;
const netFile=name=>assets[name]?bytes(name):fileURL(name);
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths={mjs:fileURL('ort-wasm-simd-threaded.jsep.mjs'),wasm:fileURL('ort-wasm-simd-threaded.jsep.wasm','application/wasm')};
const threshold=0.3053053053053053;
const classes=['plate','card','document','address','qr','barcode'];
const nets={};
let device='CPU';
function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function fit(im,max) {
  const scale=Math.min(max/Math.max(im.width,im.height),1);
  const c=canvas(Math.max(1,Math.round(im.width*scale)),Math.max(1,Math.round(im.height*scale)));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;
}
function iou(a,b){
  const size=r=>r.w*r.h;
  let common=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
  return common/(size(a)+size(b)-common);
}
function nms(list,limit){
  const kept=[];
  for(const a of list.sort((a,b)=>b.score-a.score)){
    const same=kept.find(b=>a.kind===b.kind&&iou(a,b)>(a.kind==='plate'&&a.score<.55&&b.score<.55 ? .55 : limit));
    if(!same)kept.push(a);
    else if(a.kind==='plate'&&a.score<.55&&same.score<.55){
      // Keep the entire ambiguous region covered even for nested plate proposals.
      const x=Math.min(a.x,same.x),y=Math.min(a.y,same.y);
      same.w=Math.max(a.x+a.w,same.x+same.w)-x;
      same.h=Math.max(a.y+a.h,same.y+same.h)-y;
      same.x=x;same.y=y;
    }
    if(kept.length>=300)break;
  }
  return kept;
}
async function neural(im,face=false){
  const side=640,N=side*side,c=canvas(side,side),ctx=c.getContext('2d');
  const ratio=side/Math.max(im.width,im.height),w=Math.max(1,Math.round(im.width*ratio)),h=Math.max(1,Math.round(im.height*ratio)),left=(side-w)>>1,top=(side-h)>>1;
  ctx.fillStyle=face?'black':'#727272';ctx.fillRect(0,0,side,side);ctx.drawImage(im,left,top,w,h);
  const data=ctx.getImageData(0,0,side,side).data,buf=new Float32Array(3*N);
  for(let j=0;j<N;j++)for(let k=0;k<3;k++)buf[k*N+j]=face?data[4*j+2-k]:data[4*j+k]/255;
  const path=face?'face.onnx':'PrivacyLens_v2.onnx';
  const predict=async gpu=>{
    if(!nets[path]){
      nets[path]=await ort.InferenceSession.create(netFile(path),{executionProviders:gpu?['webgpu','wasm']:['wasm']});
      if(!face)device=gpu?'WebGPU + CPU':'CPU';
    }
    const model=nets[path];return model.run({[model.inputNames[0]]:new ort.Tensor('float32',buf,[1,3,side,side])});
  };
  let out;
  const gpu=!face&&navigator.gpu&&settings.getItem('gpu')==='yes';
  try{out=await predict(gpu)}catch(e){
    if(!gpu)throw e;
    if(nets[path])await nets[path].release().catch(()=>{});
    delete nets[path];out=await predict(false);
  }
  const found=[];
  function put(kind,score,cx,cy,bw,bh){
    const x=Math.max(0,(cx-bw/2-left)/w),y=Math.max(0,(cy-bh/2-top)/h);
    const x2=Math.min(1,(cx+bw/2-left)/w),y2=Math.min(1,(cy+bh/2-top)/h);
    if(x2>x&&y2>y)found.push({kind,score,x,y,w:x2-x,h:y2-y});
  }
  if(!face){
    const tensor=Object.values(out)[0],p=tensor.data,n=tensor.dims[2];
    if(n!==8400||tensor.dims[1]!==4+classes.length)throw Error('YOLO shape');
    for(let i=0;i<n;i++){
      let k=0;for(let j=1;j<classes.length;j++)if(p[(4+j)*n+i]>p[(4+k)*n+i])k=j;
      const s=p[(4+k)*n+i];if(s>=threshold)put(classes[k],s,p[i],p[n+i],p[2*n+i],p[3*n+i]);
    }
  }else for(const stride of [8,16,32]){
    const cls=out['cls_'+stride].data,obj=out['obj_'+stride].data,b=out['bbox_'+stride].data,cols=side/stride;
    for(let i=0;i<cls.length;i++){
      let s=Math.sqrt(Math.max(0,cls[i]*obj[i]));if(s<.68)continue;
      put('face',s,(i%cols+b[i*4])*stride,(Math.floor(i/cols)+b[i*4+1])*stride,Math.exp(b[i*4+2])*stride,Math.exp(b[i*4+3])*stride);
    }
  }
  return nms(found,face ? .3 : .7);
}
function mergeQr(boxes,decoded){
  for(const a of decoded){
    a.decoded=true;
    const same=boxes.find(b=>b.kind==='qr'&&iou(a,b)>.25);
    if(!same){boxes.push(a);continue}
    same.decoded=true;
    const right=Math.max(same.x+same.w,a.x+a.w),bottom=Math.max(same.y+same.h,a.y+a.h);
    same.x=Math.min(same.x,a.x);same.y=Math.min(same.y,a.y);
    same.w=right-same.x;same.h=bottom-same.y;
  }
}
function qr(im){
  const c=fit(im,1800),ctx=c.getContext('2d',{willReadFrequently:true}),out=[];
  for(let i=0;i<16;i++){
    const q=jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height);
    if(!q)break;
    const points=Object.entries(q.location).filter(([k])=>k.endsWith('Corner')).map(x=>x[1]);
    let xs=points.map(p=>p.x),ys=points.map(p=>p.y),x=Math.max(0,Math.min(...xs)),y=Math.max(0,Math.min(...ys)),w=Math.min(c.width,Math.max(...xs))-x,h=Math.min(c.height,Math.max(...ys))-y;
    ctx.fillStyle='white';ctx.fillRect(x,y,w,h);
    out.push({kind:'qr',x:x/c.width,y:y/c.height,w:w/c.width,h:h/c.height});
  }
  return out;
}
let ocrWorker;
async function ocr(im){
  if(!ocrWorker){
    const corePath=assets['face.onnx']?'embedded.js':fileURL('tesseract-core-simd-lstm.wasm.js');
    let workerPath;
    if(assets['face.onnx']){
      const langs={};for(const l of ['eng','rus'])langs[l+'.traineddata.gz']='data:application/octet-stream;base64,'+assets[l+'.traineddata.gz'];
      const shim='const languages='+JSON.stringify(langs)+';const get=self.fetch.bind(self);self.fetch=(url,...args)=>get(languages[String(url).split("/").pop()]||url,...args);\n';
      workerPath=URL.createObjectURL(new Blob([shim,bytes('tesseract-core-simd-lstm.wasm.js'),'\n;',bytes('worker.min.js')],{type:'text/javascript'}));
    }else workerPath=fileURL('worker.min.js');
    try{
    ocrWorker=await Tesseract.createWorker('eng+rus',1,{workerPath,workerBlobURL:false,corePath,cacheMethod:'none',langPath:assets['face.onnx']?'local':new URL('assets',location.href).href,errorHandler:e=>console.warn('OCR module failed')});
    }finally{if(assets['face.onnx'])URL.revokeObjectURL(workerPath)}
    await ocrWorker.setParameters({tessedit_pageseg_mode:'11'});
  }
  const c=fit(im,2200),{data}=await ocrWorker.recognize(c),boxes=[],texts=[];
  for(const line of data.lines||[]){
    const txt=line.text.trim();if(!txt)continue;
    let kind=/[\w.+-]+\s*@\s*[\w.-]+\s*\.\s*[a-z]{2,}/i.test(txt)?'email':/(?:\+?\d[\s().-]*){7,15}/.test(txt)?'phone':null;
    if(kind==='phone'&&txt.replace(/\D/g,'').length>15)kind='text';
    const {x0,y0,x1,y1}=line.bbox;
    const box={kind:kind||'text',score:Math.max(0,line.confidence)/100,x:x0/c.width,y:y0/c.height,w:(x1-x0)/c.width,h:(y1-y0)/c.height,text:txt};
    texts.push(box);if(kind&&kind!=='text')boxes.push(box);
  }
  return {texts,boxes};
}
// A visual suggestion, never a neural confidence estimate.
function signCandidates(data,w,h){
  const mask=new Uint8Array(w*h),queue=new Int32Array(w*h),out=[];
  for(let i=0;i<mask.length;i++){
    const r=data[i*4],g=data[i*4+1],b=data[i*4+2];
    mask[i]=data[i*4+3]>180&&b>78&&b>g*1.17&&b-r>45&&g>r+9;
  }
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue;
    let l=w,t=h,r=0,b=0,n=1;
    queue[0]=i;mask[i]=0;
    for(let j=0;j<n;j++){
      const p=queue[j],x=p%w,y=Math.floor(p/w);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      for(const q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]){
        if(mask[q]){mask[q]=0;queue[n++]=q}
      }
    }
    const W=r-l+1,H=b-t+1;
    if(W<48||H<12||W/H<1.6||W/H>9||n<W*H*.55)continue;
    let rows=0,light=0;
    for(let y=t+Math.floor(H*.15);y<=b-H*.15;y++){
      let runs=0,prev=false;
      for(let x=l;x<=r;x++){
        const k=4*(y*w+x),bright=data[k]>100&&data[k+1]>148&&data[k+2]>165;
        if(bright){light++;if(!prev)runs++}
        prev=bright;
      }
      if(runs>=5)rows++;
    }
    if(rows<H*.1||light<W*H*.024||light>W*H*.36)continue;
    const pad=Math.ceil(H*.15),x=Math.max(0,l-pad),y=Math.max(0,t-pad);
    out.push({kind:'possibleSign',x:x/w,y:y/h,w:(Math.min(w,r+1+pad)-x)/w,h:(Math.min(h,b+1+pad)-y)/h});
  }
  return out.sort((a,b)=>b.w*b.h-a.w*a.h).slice(0,12);
}
function addAddresses(boxes,texts,visual){
  const street=/(?:^|\s)(?:ул(?:ица)?\.?|пр-т|проспект|пер(?:еулок)?\.?|наб(?:ережная)?\.?|шоссе)\s*[а-яё]{3,}|[а-яё]{3,}\s+(?:улица|проспект|переулок)|\b\d+\s+[\w ]+\s+(?:street|st|avenue|ave|road|rd)\b/iu;
  for(const a of [...visual,...texts.filter(z=>street.test(z.text)).map(z=>({...z,kind:'ocrSign'}))]){
    const same=boxes.find(z=>['address','possibleSign','ocrSign'].includes(z.kind)&&iou(a,z)>.16);
    if(!same){boxes.push(a);continue}
    const right=Math.max(same.x+same.w,a.x+a.w),bottom=Math.max(same.y+same.h,a.y+a.h);
    same.x=Math.min(same.x,a.x);same.y=Math.min(same.y,a.y);
    same.w=right-same.x;same.h=bottom-same.y;
  }
}
async function meta(file){
  const tag=(a,i)=>String.fromCharCode(...a.subarray(i,i+4));
  const head=new Uint8Array(await file.slice(0,12).arrayBuffer());
  let m={};
  if(tag(head,0)==='RIFF'&&tag(head,8)==='WEBP'){
    const a=new Uint8Array(await file.arrayBuffer()),dv=new DataView(a.buffer);
    const end=dv.getUint32(4,true)+8;
    if(end>a.length||end<20)throw Error('WebP size');
    for(let i=12;i<end;){
      if(i+8>end)throw Error('WebP header');
      const type=tag(a,i),len=dv.getUint32(i+4,true),start=i+8;
      i=start+len+(len&1);
      if(i>end)throw Error('WebP chunk');
      if(type==='EXIF'){
        const offset=tag(a,start)==='Exif'?6:0;
        const fields=await exifr.parse(a.slice(start+offset,start+len),{tiff:true,exif:true,gps:true,silentErrors:false});
        if(!fields)throw Error('WebP EXIF');
        Object.assign(m,fields);
      }
      if(type==='XMP '||type==='ICCP')m[type.trim()]=len+' B';
    }
  }else m=await exifr.parse(file,{tiff:true,exif:true,gps:true,iptc:true,xmp:true,icc:true,translateValues:true})||{};
  const gps=Number.isFinite(m.latitude)&&Number.isFinite(m.longitude)?[m.latitude,m.longitude]:null;
  const info=Object.entries(m).filter(([k,v])=>v!=null&&(typeof v!=='object'||v instanceof Date)).map(([k,v])=>[k,String(v).slice(0,180)]);
  return {gps,info,count:Object.keys(m).length,unreadXmp:typeof m.XMP==='string'&&tag(head,8)==='WEBP'};
}
async function analyze(im,file,progress){
  let start=performance.now(),boxes=[],errors=[],texts=[],metadata={count:0,info:[]};
  for(let [key,fn] of Object.entries({yolo:()=>neural(im),face:()=>neural(im,true),qr:()=>qr(im),meta:()=>meta(file),ocr:()=>ocr(im)})){
    progress(key);await new Promise(r=>setTimeout(r,25));
    try{
      let timer;
      const v=await Promise.race([fn(),new Promise((_,no)=>timer=setTimeout(()=>no(Error('timeout')),key==='ocr'?60000:30000))]).finally(()=>clearTimeout(timer));
      if(key==='meta')metadata=v;
      else if(key==='qr')mergeQr(boxes,v);
      else if(key==='ocr'){texts=v.texts;boxes.push(...v.boxes)}
      else boxes.push(...v);
    }catch(e){console.warn(key,e.message);errors.push(key);if(key==='ocr'){ocrWorker?.terminate();ocrWorker=null}}
  }
  try{
    const c=fit(im,1440);
    addAddresses(boxes,texts,signCandidates(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width,c.height));
  }catch(e){errors.push('possibleSign')}
  return {boxes,texts,errors,metadata,device,time:(performance.now()-start)/1000};
}

